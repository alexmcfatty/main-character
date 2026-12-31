import Toybox.Activity;
import Toybox.ActivityRecording;
import Toybox.Application;
import Toybox.Attention;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.Sensor;
import Toybox.System;
import Toybox.Time;
import Toybox.Timer;
import Toybox.WatchUi;

// The gym session as a real activity of our own, because Garmin's Strength screen can't be changed: it buries the set, the rest
// and what's next in a list. This one records a Strength activity and always shows the one thing that matters now.
//   A set:   what to lift, with heart rate and time. LAP when it's done.
//   Resting: a countdown and what's next. It moves on by itself; LAP goes early, a tap adds 30 seconds.
//   UP:      the plain activity screen (time, heart rate, clock). It stays for later sets if that's where you were.
//   DOWN:    the whole program. Pick any exercise to go to it, in any order.
//   START:   pause, change the weight or reps of a set, finish, undo, skip.
//   Hold UP: log a warm-up set. Nobody has to: they're kept apart from the real sets.
// Every set counts as done with the planned weight and reps unless they're changed (SDLift). Saving sends them to the Forge (result).
// An exercise comes from the server as [name, sets, target, load, last time, rest s, hold s, group, sides, note, weight, reps, step, unit, place in the
// day's plan, weight of the bar (0: not a barbell), best estimated max before today] (WK.guide in training/index.html). A weight or reps of 0 means it isn't known.

const E_NAME = 0;
const E_SETS = 1;
const E_GOAL = 2;
const E_LOAD = 3;
const E_LAST = 4;
const E_REST = 5;
const E_HOLD = 6;
const E_GROUP = 7;
const E_SIDES = 8;
const E_NOTE = 9;
const E_KG = 10;
const E_REPS = 11;
const E_STEP = 12;     // 0: nothing to load
const E_UNIT = 13;
const E_PLACE = 14;
const E_BAR = 15;
const E_BEST = 16;

const PH_SET = 0;
const PH_REST = 1;
const PH_END = 2;

function clockOf(sec as Number) as String {
    if (sec < 0) { sec = 0; }
    if (sec >= 3600) { return (sec / 3600) + ":" + ((sec / 60) % 60).format("%02d") + ":" + (sec % 60).format("%02d"); }
    return (sec / 60) + ":" + (sec % 60).format("%02d");
}

// 80, 82.5, 1.25
function kgOf(v as Numeric) as String {
    var c = Math.round(v * 100).toNumber(), f = c % 100;
    return (c / 100) + (f == 0 ? "" : f % 10 == 0 ? "." + (f / 10) : "." + f.format("%02d"));
}

// 6240 -> 6,240
function commas(n as Number) as String { return n >= 1000 ? (n / 1000) + "," + (n % 1000).format("%03d") : n.toString(); }

// ---------- finished sessions on their way to the Forge. They wait here until the phone has passed them on ----------
module SDOut {
    function all() as Array {
        var l = Application.Storage.getValue("out");
        return l instanceof Array ? l as Array : [];
    }
    function put(l as Array) as Void { Application.Storage.setValue("out", l as Array<Application.PropertyValueType>); }
    function add(w as Dictionary) as Void {
        var l = all();
        l.add(w);
        if (l.size() > 5) { l = l.slice(1, null); }
        put(l);
    }
    function drop(e as Object or Null) as Void {
        var l = all(), left = [];
        for (var i = 0; i < l.size(); i++) { if (!(l[i] as Dictionary)["e"].equals(e)) { left.add(l[i]); } }
        put(left);
    }
    function waiting(id as Object or Null) as Boolean {
        var l = all();
        for (var i = 0; i < l.size(); i++) { if ((l[i] as Dictionary)["id"].equals(id)) { return true; } }
        return false;
    }
}

// ---------- the session: which set, what's done, when the rest ends. Knows nothing about screens ----------
class SDGym {
    var name as String;
    var ex as Array;
    var phase as Number = PH_SET;
    var at as Number = 0;                      // the set being done, or the one after this rest
    var done as Array = [];                    // per step: 0 to do, 1 done, 2 skipped
    var restLen as Number = 0;                 // ms
    var lift as Array = [];                    // per step: [weight, reps]
    var warms as Array = [];                   // warm-up sets logged: [place in the day's plan, weight, reps]
    private var _id as String;
    private var _before as Number = 0;         // minutes recorded before the app was closed and opened again
    private var _steps as Array = [];          // [exercise, set, side], in the order they're done
    private var _past as Array = [];           // finished steps, for undo
    private var _since as Number = 0;          // when this set or rest began
    private var _until as Number = 0;          // when the rest ends
    private var _hold as Number or Null = null; // when a timed hold ends, once it's started
    private var _paused as Number or Null = null;
    private var _warned as Boolean = false;
    private var _session as ActivityRecording.Session or Null = null;

    function initialize(id as String, n as String, list as Array) {
        _id = id;
        name = n;
        ex = [];
        for (var q = 0; q < list.size(); q++) {
            var x = (list[q] as Array).slice(0, null);
            // saved by an older version of the app, without weights
            if (x.size() < 15) { x = x.slice(0, 10); x.addAll([0, 0, 0, "kg", q]); }
            while (x.size() < 17) { x.add(0); }
            ex.add(x);
        }
        // lifts in the same group alternate, one set of each per round
        var i = 0;
        while (i < ex.size()) {
            var j = i + 1, e = ex[i] as Array;
            while (j < ex.size() && ((ex[j] as Array)[E_GROUP] as Number) == (e[E_GROUP] as Number)) { j++; }
            for (var s = 1; s <= (e[E_SETS] as Number); s++) {
                for (var k = i; k < j; k++) {
                    var sides = (ex[k] as Array)[E_SIDES] as Number;
                    for (var z = 1; z <= sides; z++) { 
                        _steps.add([k, s, sides > 1 ? z : 0]);
                        done.add(0);
                        lift.add([(ex[k] as Array)[E_KG], ((ex[k] as Array)[E_HOLD] as Number) > 0 ? 0 : (ex[k] as Array)[E_REPS]]);
                    }
                }
            }
            i = j;
        }
    }

    // ---------- recording ----------
    function begin() as Void {
        try { Sensor.setEnabledSensors([Sensor.SENSOR_HEARTRATE]); } catch (e) {}
        _session = ActivityRecording.createSession({
            :name => name.length() > 15 ? name.substring(0, 15) as String : name,
            :sport => Activity.SPORT_TRAINING,
            :subSport => Activity.SUB_SPORT_STRENGTH_TRAINING
        });
        (_session as ActivityRecording.Session).start();
        _since = System.getTimer();
        buzz(1);
    }
    function isPaused() as Boolean { return _paused != null; }
    function pause() as Void {
        if (_paused != null) { return; }
        _paused = System.getTimer();
        if (_session != null) { (_session as ActivityRecording.Session).stop(); }
    }
    function resume() as Void {
        if (_paused == null) { return; }
        var gone = System.getTimer() - (_paused as Number);
        _paused = null;
        _since += gone;
        _until += gone;
        if (_hold != null) { _hold = (_hold as Number) + gone; }
        if (_session != null) { (_session as ActivityRecording.Session).start(); }
    }
    // true once it's safely on the watch. If saving fails the session is still there to try again
    function save() as Boolean {
        var s = _session;
        if (s == null) { return true; }
        var w = result();
        if (s.isRecording()) { s.stop(); }
        if (!s.save()) { return false; }
        over();
        if (count(-1)[0] > 0) { SDOut.add(w); }
        return true;
    }
    // the app is closing: save what's recorded, but remember the place so opening the session again can carry on
    function shut() as Void {
        if (phase == PH_END) { save(); return; }
        var s = _session;
        if (s == null) { return; }
        if (canUndo() || warms.size() > 0) { keep(); }
        if (s.isRecording()) { s.stop(); }
        s.save();
        _session = null;
    }
    function discard() as Void {
        var s = _session;
        if (s != null) {
            if (s.isRecording()) { s.stop(); }
            s.discard();
        }
        over();
    }
    private function over() as Void {
        _session = null;
        Application.Storage.deleteValue("gymrun");
        try { Sensor.setEnabledSensors([] as Array<Sensor.SensorType>); } catch (e) {}
    }

    // ---------- moving through it ----------
    // LAP: whatever comes next
    function next() as Void {
        if (phase == PH_REST) { go(); return; }
        if (phase != PH_SET) { return; }
        if (holdFor() > 0 && _hold == null) {
            _hold = now() + holdFor() * 1000;
            _since = now();
            buzz(1);
            return;
        }
        finish();
    }
    private function finish() as Void {
        var was = _steps[at] as Array, e = ex[was[0] as Number] as Array;
        done[at] = 1;
        _past.add(at);
        _hold = null;
        if (_session != null) { (_session as ActivityRecording.Session).addLap(); }
        var best = isBest(at), n = after(at);
        if (n == null) { phase = PH_END; keep(); buzz(3); return; }
        at = n;
        var to = _steps[at] as Array, rest = e[E_REST] as Number;
        // straight on to the other side
        if (to[0] == was[0] && to[1] == was[1] && to[2] != was[2]) { rest = 0; }
        _since = now();
        _warned = false;
        if (rest > 0) {
            restLen = rest * 1000;
            _until = _since + restLen;
            phase = PH_REST;
        } else { phase = PH_SET; }
        keep();
        buzz(best ? 3 : 1);
    }
    // the rest is over
    private function go() as Void {
        phase = PH_SET;
        _since = now();
        if (_session != null) { (_session as ActivityRecording.Session).addLap(); }
    }
    // the next set still to do, going round to anything left behind
    private function after(i as Number) as Number or Null {
        var n = _steps.size();
        for (var k = 1; k <= n; k++) { var j = (i + k) % n; if (done[j] == 0) { return j; } }
        return null;
    }
    // once a second. True when the screen should change by itself
    function tick() as Boolean {
        if (_paused != null) { return false; }
        if (phase == PH_REST) {
            var left = _until - now();
            if (left <= 0) { go(); buzz(2); return true; }
            if (left <= 10000 && !_warned && restLen > 20000) { _warned = true; buzz(1); }
            else if (left <= 3000) { pulse(); }
        } else if (phase == PH_SET && _hold != null && (_hold as Number) <= now()) {
            finish();
            buzz(2);
            return true;
        } else if (phase == PH_SET && _hold != null && (_hold as Number) - now() <= 3000) { pulse(); }
        return false;
    }
    function moreRest() as Void {
        if (phase != PH_REST) { return; }
        _until += 30000;
        if (_until - now() > restLen) { restLen = _until - now(); }
        _warned = false;
    }
    function jump(e as Number) as Void {
        var found = null;
        for (var pass = 0; pass < 2 && found == null; pass++) {
            for (var i = 0; i < _steps.size(); i++) {
                if ((_steps[i] as Array)[0] != e) { continue; }
                if (pass == 1 && done[i] == 2) { done[i] = 0; }  // skipped before, wanted now
                if (done[i] == 0 && found == null) { found = i; }
            }
        }
        if (found == null || (found == at && phase != PH_END)) { return; }
        at = found;
        _hold = null;
        // resting carries on, with the new exercise next
        if (phase != PH_REST) { phase = PH_SET; _since = now(); }
        keep();
    }
    function skip() as Void {
        if (phase == PH_END) { return; }
        var e = now1();
        for (var i = 0; i < _steps.size(); i++) { if ((_steps[i] as Array)[0] == e && done[i] == 0) { done[i] = 2; } }
        _hold = null;
        var n = after(at);
        if (n == null) { phase = PH_END; } else {
            at = n;
            if (phase == PH_SET) { _since = now(); }
        }
        keep();
    }
    function canUndo() as Boolean { return _past.size() > 0; }
    function undo() as Void {
        if (_past.size() == 0) { return; }
        at = _past[_past.size() - 1] as Number;
        _past = _past.slice(0, _past.size() - 1);
        done[at] = 0;
        _hold = null;
        phase = PH_SET;
        _since = now();
        keep();
    }

    // ---------- what the screens ask ----------
    private function now() as Number { return _paused != null ? _paused as Number : System.getTimer(); }
    function now1() as Number { return (_steps[at] as Array)[0] as Number; }
    function cur() as Array { return ex[now1()] as Array; }
    function setNo() as Number { return (_steps[at] as Array)[1] as Number; }
    function side() as Number { return (_steps[at] as Array)[2] as Number; }
    function holdFor() as Number { return cur()[E_HOLD] as Number; }
    function holding() as Boolean { return _hold != null; }
    function holdLeft() as Number { return _hold == null ? holdFor() : ((_hold as Number) - now() + 999) / 1000; }
    function restLeft() as Number { return (_until - now() + 999) / 1000; }
    function restPart() as Float { return restLen > 0 ? (_until - now()).toFloat() / restLen : 0.0; }
    function setTime() as Number { return (now() - _since) / 1000; }
    // [done, all] for one exercise, or the whole session when e is negative. A set with two sides counts once both are done
    function count(e as Number) as Array {
        var d = 0, all = 0;
        for (var i = 0; i < _steps.size(); i++) {
            var s = _steps[i] as Array;
            if ((e >= 0 && s[0] != e) || s[2] == 1) { continue; }
            all++;
            if (done[i] == 1) { d++; }
        }
        return [d, all];
    }
    function skipped(e as Number) as Boolean {
        for (var i = 0; i < _steps.size(); i++) { if ((_steps[i] as Array)[0] == e && done[i] == 2) { return true; } }
        return false;
    }

    // ---------- weights and reps ----------
    function id() as String { return _id; }
    function exOf(i as Number) as Array { return ex[(_steps[i] as Array)[0] as Number] as Array; }
    function setOf(i as Number) as Number { return (_steps[i] as Array)[1] as Number; }
    function lastSet() as Number or Null { return _past.size() > 0 ? _past[_past.size() - 1] as Number : null; }
    // the set to show for an exercise: the next one still to do, or its last
    function stepFor(e as Number) as Number {
        var f = 0;
        for (var i = 0; i < _steps.size(); i++) {
            if ((_steps[i] as Array)[0] != e) { continue; }
            f = i;
            if (done[i] == 0) { return i; }
        }
        return f;
    }
    function hasReps(i as Number) as Boolean { return (exOf(i)[E_HOLD] as Number) == 0; }
    function hasKg(i as Number) as Boolean { return (exOf(i)[E_STEP] as Numeric) > 0; }
    function canChange(i as Number or Null) as Boolean { return i != null && (hasReps(i) || hasKg(i)); }
    function kg(i as Number) as Numeric { return (lift[i] as Array)[0] as Numeric; }
    function reps(i as Number) as Number { return (lift[i] as Array)[1] as Number; }
    // both sides of a set go together. A new weight is also for the sets still to come
    function setLift(i as Number, k as Numeric, r as Number) as Void {
        var it = _steps[i] as Array, moved = k != kg(i);
        for (var j = 0; j < _steps.size(); j++) {
            var s = _steps[j] as Array;
            if (s[0] != it[0]) { continue; }
            if (s[1] == it[1]) { lift[j] = [k, r]; }
            else if (moved && done[j] == 0) { lift[j] = [k, reps(j)]; }
        }
    }
    // what to load for a set: the plan's own words, unless the weight was changed or the words don't say one
    function loadOf(i as Number) as String {
        var e = exOf(i), t = e[E_LOAD] as String, k = kg(i), num = kgOf(k) + " " + e[E_UNIT];
        if (k != (e[E_KG] as Numeric)) { return k > 0 ? num : "No weight"; }
        if (k == 0) { return t; }
        var c = t.length() > 0 ? t.substring(0, 1) as String : "";
        if (c.equals("+") || c.toNumber() != null) { return t; }
        return t.length() > 0 ? num + ", " + t : num;
    }
    // the reps to do as [figure, label]: ["8", "REPS"], ["12", "REPS A SIDE"], ["Max", "REPS"]
    function figure(i as Number) as Array {
        var t = goalOf(i), c = t.find(" ");
        if (t.length() == 0) { return ["Go", ""]; }
        return c == null || c > 5 ? [t, ""] : [t.substring(0, c), (t.substring(c + 1, t.length()) as String).toUpper()];
    }
    // the rest of what's worth knowing: the plan's words that aren't a weight, and last time
    function extra(i as Number) as String {
        var e = exOf(i), t = e[E_LOAD] as String, last = e[E_LAST] as String, c = t.length() > 0 ? t.substring(0, 1) as String : "";
        if (kg(i) > 0 && (c.equals("+") || c.toNumber() != null)) { t = ""; }
        if (last.length() > 0) { t += (t.length() > 0 ? ", " : "") + last; }
        return t.length() > 0 ? t : e[E_NOTE] as String;
    }
    function goalOf(i as Number) as String {
        var e = exOf(i), r = reps(i);
        return hasReps(i) && r != (e[E_REPS] as Number) && r > 0 ? r + (r == 1 ? " rep" : " reps") : e[E_GOAL] as String;
    }
    function what(i as Number) as String {
        var goal = goalOf(i), load = loadOf(i);
        return goal.length() > 0 && load.length() > 0 ? goal + ", " + load : goal + load;
    }
    // "8 x 80 kg", or nothing when it isn't known
    function didOf(i as Number) as String {
        var k = kg(i), r = reps(i), num = kgOf(k) + " " + exOf(i)[E_UNIT];
        return r > 0 ? (k > 0 ? r + " x " + num : r + (r == 1 ? " rep" : " reps")) : k > 0 && !hasReps(i) ? num : "";
    }
    // ---------- warm-up sets, bests ----------
    function warmed(i as Number) as Number {
        var n = 0;
        for (var k = 0; k < warms.size(); k++) { if ((warms[k] as Array)[0] == exOf(i)[E_PLACE]) { n++; } }
        return n;
    }
    // a starting point for the next warm-up: lighter first, with more reps
    function warmUp(i as Number) as Array {
        var n = warmed(i), step = exOf(i)[E_STEP] as Numeric, f = [0.5, 0.7, 0.85], r = [10, 6, 3];
        if (n > 2) { n = 2; }
        if (step <= 0 || kg(i) <= 0) { return [0, r[n]]; }
        var k = Math.round(kg(i) * (f[n] as Float) / step) * step, bar = exOf(i)[E_BAR] as Numeric;
        return [k < bar ? bar : k, r[n]];
    }
    function addWarm(i as Number, k as Numeric, r as Number) as Void {
        warms.add([exOf(i)[E_PLACE], k, r]);
        _since = now();
        keep();
        buzz(1);
    }
    function dropWarm(i as Number) as Void {
        for (var k = warms.size() - 1; k >= 0; k--) { if ((warms[k] as Array)[0] == exOf(i)[E_PLACE]) { warms.remove(warms[k]); keep(); return; } }
    }
    private function oneRep(i as Number) as Float {
        var r = reps(i), k = kg(i).toFloat();
        return r < 1 || r > 12 ? 0.0 : r == 1 ? k : k * (1 + r / 30.0);
    }
    // the best this lift has ever been, going by weight and reps together, today's earlier sets included
    function isBest(i as Number) as Boolean {
        var top = (exOf(i)[E_BEST] as Numeric).toFloat(), me1 = oneRep(i);
        if (top <= 0 || done[i] != 1 || me1 <= top + 0.1) { return false; }
        for (var j = 0; j < _steps.size(); j++) {
            if (j != i && done[j] == 1 && (_steps[j] as Array)[0] == (_steps[i] as Array)[0]
                && ((_steps[j] as Array)[1] as Number) < setOf(i) && oneRep(j) >= me1) { return false; }
        }
        return true;
    }
    // [sets done, weight moved, exercises with a new best]
    function totals() as Array {
        var v = 0.0, b = 0;
        for (var e = 0; e < ex.size(); e++) {
            var got = 0;
            for (var i = 0; i < _steps.size(); i++) {
                if ((_steps[i] as Array)[0] != e || done[i] != 1) { continue; }
                v += kg(i) * reps(i);
                if (isBest(i)) { got = 1; }
            }
            b += got;
        }
        return [count(-1)[0], v.toNumber(), b];
    }
    private function minutes() as Number {
        var i = Activity.getActivityInfo();
        return _before + (i != null && i.timerTime != null ? ((i.timerTime as Number) + 30000) / 60000 : 0);
    }
    // the session as the Forge wants it. A set with two sides counts once both are done
    private function result() as Dictionary {
        var x = [];
        for (var e = 0; e < ex.size(); e++) {
            var sets = [];
            for (var i = 0; i < _steps.size(); i++) {
                var s = _steps[i] as Array, n = s[1] as Number;
                if (s[0] != e) { continue; }
                if (sets.size() < n) { sets.add([kg(i), reps(i), done[i] == 1 ? 1 : 0]); }
                else if (done[i] != 1) { var half = sets[n - 1] as Array; half[2] = 0; }
            }
            x.add([(ex[e] as Array)[E_PLACE], (ex[e] as Array)[E_NAME], sets]);
        }
        return { "id" => _id, "n" => name, "e" => Time.now().value(), "m" => minutes(), "x" => x, "u" => warms };
    }

    // ---------- if the app closes halfway, it can carry on ----------
    // [session, done, the set we're at, when, the result so far, lifts]
    function keep() as Void {
        Application.Storage.setValue("gymrun", [_id, done, at, Time.now().value(), result(), lift] as Array<Application.PropertyValueType>);
    }
    static function halfDone(id as String, size as Number) as Array or Null {
        var k = Application.Storage.getValue("gymrun");
        if (!(k instanceof Array) || k.size() != 6 || !id.equals(k[0]) || !(k[1] instanceof Array) || !(k[5] instanceof Array)) { return null; }
        if ((k[1] as Array).size() != size || (k[5] as Array).size() != size || Time.now().value() - (k[3] as Number) > 10800) { return null; }
        return k as Array;
    }
    // one that was left halfway and won't be carried on (too long ago, or another session is starting) still counts for what was done
    static function leftOver(id as String or Null) as Void {
        var k = Application.Storage.getValue("gymrun");
        if (!(k instanceof Array) || k.size() != 6 || !(k[4] instanceof Dictionary)) { return; }
        if (Time.now().value() - (k[3] as Number) <= 10800 && (id == null || id.equals(k[0]))) { return; }
        Application.Storage.deleteValue("gymrun");
        if ((k[1] as Array).indexOf(1) >= 0) { SDOut.add(k[4] as Dictionary); }
    }
    function size() as Number { return _steps.size(); }
    function carryOn(k as Array) as Void {
        done = k[1] as Array;
        at = k[2] as Number;
        lift = k[5] as Array;
        _before = (k[4] as Dictionary)["m"] as Number;
        if ((k[4] as Dictionary)["u"] instanceof Array) { warms = (k[4] as Dictionary)["u"] as Array; }
        for (var i = 0; i < done.size(); i++) { if (done[i] == 1) { _past.add(i); } }
        if (done[at] != 0) {
            var n = after(at);
            if (n == null) { phase = PH_END; } else { at = n; }
        }
    }

    // three, two, one: felt without looking
    private function pulse() as Void {
        if (Attention has :vibrate) { try { Attention.vibrate([new Attention.VibeProfile(60, 120)] as Array<Attention.VibeProfile>); } catch (e) {} }
    }
    function buzz(times as Number) as Void {
        if (Attention has :vibrate) {
            var v = [];
            for (var i = 0; i < times; i++) { v.add(new Attention.VibeProfile(100, 350)); v.add(new Attention.VibeProfile(0, 150)); }
            try { Attention.vibrate(v as Array<Attention.VibeProfile>); } catch (e) {}
        }
        if (times > 1) {
            if (Attention has :playTone) { try { Attention.playTone(times > 2 ? Attention.TONE_SUCCESS : Attention.TONE_INTERVAL_ALERT); } catch (e) {} }
            if (Attention has :backlight) { try { Attention.backlight(true); } catch (e) {} }
        }
    }
}

// ---------- the screens ----------
class SDGymView extends WatchUi.View {
    var gym as SDGym;
    private var _plain as Boolean = false;     // on the plain activity screen
    private var _likes as Boolean = false;     // ...which is where they want to be during sets
    private var _timer as Timer.Timer or Null = null;

    function initialize(g as SDGym) { View.initialize(); gym = g; }
    // the clock keeps going under the program and the menu, so a rest still ends on time
    function start() as Void {
        if (_timer != null) { return; }
        _timer = new Timer.Timer();
        (_timer as Timer.Timer).start(method(:onTick), 1000, true);
    }
    function stop() as Void { if (_timer != null) { (_timer as Timer.Timer).stop(); _timer = null; } }
    function onTick() as Void {
        if (gym.tick()) { settle(); }
        WatchUi.requestUpdate();
    }
    // resting always shows the rest; a set shows the screen they last chose for sets
    function settle() as Void { _plain = gym.phase == PH_SET && _likes; }
    function flip() as Void {
        _plain = !_plain;
        if (gym.phase == PH_SET) { _likes = _plain; }
        WatchUi.requestUpdate();
    }
    function onPlain() as Boolean { return _plain; }

    // the button that finishes this: a green mark beside LAP, with a tick or a play sign
    private function lap(dc as Graphics.Dc, inset as Number, go as Boolean) as Void {
        UI.arc(dc, inset, 6, 321, 339, C_GREEN);
        if (go) { UI.shape(dc, [[209, 173], [209, 189], [222, 181]], C_GREEN); } else { UI.tick(dc, 215, 180, 8, 4, C_GREEN); }
    }
    // how far through the session, round the edge
    private function progress(dc as Graphics.Dc) as Void {
        var c = gym.count(-1);
        UI.ring(dc, 4, 2, 1, C_DIM);
        if ((c[1] as Number) > 0) { UI.ring(dc, 4, 6, (c[0] as Number).toFloat() / (c[1] as Number), C_GOLD); }
    }
    // which set: a dot each, or words when there are sides
    private function sets(dc as Graphics.Dc, y as Number) as Void {
        var n = gym.cur()[E_SETS] as Number, at = gym.setNo();
        if (gym.side() > 0 || n > 8) { UI.line(dc, y, [16], true, setLine(), C_GOLD, 14); return; }
        for (var i = 1; n > 1 && i <= n; i++) {
            var x = 130 + (i - (n + 1) / 2.0) * 16;
            if (i == at) { UI.dot(dc, x, y, 5, C_GOLD, false); } else { UI.dot(dc, x, y, 4, i < at ? C_GOLD : C_DIM, true); }
        }
    }
    private function hr() as String {
        var i = Activity.getActivityInfo();
        return i != null && i.currentHeartRate != null ? (i.currentHeartRate as Number).toString() : "--";
    }
    function total() as Number {
        var i = Activity.getActivityInfo();
        return i != null && i.timerTime != null ? (i.timerTime as Number) / 1000 : 0;
    }
    private function setLine() as String {
        var s = gym.side(), n = gym.cur()[E_SETS] as Number, t = n > 1 ? "SET " + gym.setNo() + " OF " + n : "";
        return s == 0 ? t : (t.length() > 0 ? t + ", " : "") + "SIDE " + s;
    }

    function onUpdate(dc as Graphics.Dc) as Void {
        UI.begin(dc);
        if (gym.phase == PH_END) { summary(dc, "All done", total(), gym.totals(), true); UI.pill(dc, 224, "START to save", C_GOLD, 0x000000, true); }
        else if (_plain) { drawPlain(dc); }
        else if (gym.phase == PH_REST) { drawRest(dc); }
        else { drawSet(dc); }
    }

    private function drawSet(dc as Graphics.Dc) as Void {
        var e = gym.cur(), i = gym.at, k = gym.kg(i), hint = "LAP when done";
        progress(dc);
        sets(dc, 32);
        UI.line(dc, 58, [26, 23, 20, 18], true, e[E_NAME] as String, C_WHITE, 14);
        if (gym.holdFor() > 0) {
            UI.fit(dc, 130, 113, [84, 70], true, clockOf(gym.holdLeft()), gym.holding() ? C_GREEN : C_WHITE, UI.px(190));
            UI.line(dc, 164, [17, 15], false, gym.extra(i), C_SOFT, 40);
            if (!gym.holding()) { hint = "LAP to start"; }
        } else {
            // what you're meant to do, as big as it goes
            var f = gym.figure(i);
            if (k > 0) {
                UI.stat(dc, 72, 108, [72, 58, 48, 38], f[0] as String, f[1] as String, C_WHITE, 96);
                UI.stat(dc, 186, 108, [72, 58, 48, 38], kgOf(k), (e[E_UNIT] as String).toUpper(), C_GOLD, 104);
                UI.put(dc, 128, 110, UI.font(24, false, false), "x", C_SOFT);
            } else { UI.stat(dc, 130, 108, [72, 58, 48, 38, 28], f[0] as String, f[1] as String, C_WHITE, 190); }
            UI.fit(dc, 120, 177, [17, 15], false, gym.extra(i), C_SOFT, UI.px(150));
            // nobody has to log these, so it only says how
            if (gym.setNo() == 1) { var w = gym.warmed(i); hint = w > 0 ? w + (w == 1 ? " warm-up logged" : " warm-ups logged") : keys() ? "Hold UP: warm-up" : "Hold: warm-up"; }
        }
        UI.pulse(dc, 86, 207, 24, hr());
        UI.put(dc, 170, 207, UI.font(24, true, false), clockOf(gym.holding() ? total() : gym.setTime()), C_WHITE);
        UI.line(dc, 234, [15], false, hint, C_SOFT, 12);
        lap(dc, 12, gym.holdFor() > 0 && !gym.holding());
    }
    private function keys() as Boolean { return (System.getDeviceSettings().inputButtons & System.BUTTON_INPUT_UP) != 0; }

    private function drawRest(dc as Graphics.Dc) as Void {
        var left = gym.restLeft(), color = left <= 10 ? C_GOLD : C_BLUE, was = gym.lastSet(), i = gym.at, n = gym.cur()[E_SETS] as Number;
        // the ring empties as the rest runs out
        UI.ring(dc, 5, 3, 1, C_DIM);
        UI.ring(dc, 5, 9, gym.restPart(), color);
        UI.pulse(dc, 130, 33, 19, hr());
        UI.fit(dc, 130, 83, [84, 72], true, clockOf(left), C_WHITE, UI.px(200));
        UI.line(dc, 136, [24, 21, 18], true, gym.cur()[E_NAME] as String, C_WHITE, 16);
        var what = gym.what(i), side = gym.side() > 0 ? "Side " + gym.side() + ", " : "", set = n > 1 ? "Set " + gym.setNo() + ": " : "";
        // too long to read at a glance: the reps matter most
        if (dc.getTextWidthInPixels(set + side + what, UI.font(17, false, false)) > UI.room(dc, 161, 17, 18)) { what = gym.goalOf(i); }
        UI.line(dc, 161, [19, 17], false, set + side + what, C_SOFT, 18);
        // what the set just done will be logged as. START or a tap here changes it
        if (was != null && gym.canChange(was)) {
            var did = gym.didOf(was), best = gym.isBest(was), s = did.length() > 0 ? (best ? "Best " : "Did ") + did : "Add your reps";
            UI.pill(dc, 197, s, best ? C_GREEN : C_DIM, best ? 0x000000 : C_WHITE, best);
        }
        UI.line(dc, 229, [15], false, "LAP to go", C_SOFT, 16);
        UI.arc(dc, 17, 6, 321, 339, C_GREEN);
    }

    private function drawPlain(dc as Graphics.Dc) as Void {
        var c = gym.count(-1), t = System.getClockTime(), h = t.hour, rest = gym.phase == PH_REST;
        if (!System.getDeviceSettings().is24Hour) { h = h % 12; if (h == 0) { h = 12; } }
        progress(dc);
        UI.line(dc, 30, [18], false, h + ":" + t.min.format("%02d"), C_SOFT, 14);
        UI.fit(dc, 130, 74, [66, 56], true, clockOf(total()), C_WHITE, UI.px(200));
        UI.rule(dc, 34, 108, 226, 108, 1, C_DIM);
        UI.stat(dc, 76, 134, [44, 38], hr(), "HEART", C_RED, 90);
        UI.stat(dc, 184, 134, [44, 38, 32], clockOf(rest ? gym.restLeft() : gym.holding() ? gym.holdLeft() : gym.setTime()), rest ? "REST" : gym.holding() ? "LEFT" : "THIS SET", rest ? C_BLUE : C_WHITE, 90);
        UI.rule(dc, 130, 116, 130, 168, 1, C_DIM);
        UI.rule(dc, 34, 176, 226, 176, 1, C_DIM);
        UI.line(dc, 192, [20, 18], true, gym.cur()[E_NAME] as String, C_GOLD, 22);
        UI.line(dc, 212, [16], false, gym.what(gym.at), C_SOFT, 22);
        UI.line(dc, 233, [15], false, c[0] + " of " + c[1] + " sets", C_SOFT, 12);
        UI.arc(dc, 12, 6, 321, 339, C_GREEN);
    }

    // the finish: time, sets and weight moved in one row, and any new best
    function summary(dc as Graphics.Dc, title as String, sec as Number, t as Array, ring as Boolean) as Void {
        var v = t[1] as Number, b = t[2] as Number, w = gym.warms.size();
        if (ring) { UI.ring(dc, 4, 6, 1, C_GOLD); }
        UI.dot(dc, 130, 40, 17, C_GREEN, true);
        UI.tick(dc, 130, 40, 8, 4, 0x000000);
        UI.line(dc, 77, [28], true, title, C_WHITE, 12);
        UI.stat(dc, v > 0 ? 54 : 84, 122, [34, 28, 24], clockOf(sec), "TIME", C_WHITE, 72);
        UI.stat(dc, v > 0 ? 130 : 176, 122, [34, 28, 24], (t[0] as Number).toString(), "SETS", C_WHITE, 66);
        if (v > 0) { UI.stat(dc, 206, 122, [34, 28, 24], commas(v), ((gym.ex[0] as Array)[E_UNIT] as String).toUpper(), C_WHITE, 72); }
        var s = b > 0 ? (b == 1 ? "1 new best" : b + " new bests") : "";
        if (w > 0) { s += (b > 0 ? ", " : "") + w + (w == 1 ? " warm-up" : " warm-ups"); }
        UI.line(dc, 181, [19, 17], b > 0, s, b > 0 ? C_GOLD : C_SOFT, 14);
    }

    // the whole program, open at the exercise you're on
    function program() as Void {
        var m = new WatchUi.Menu2({ :title => "Program" });
        for (var i = 0; i < gym.ex.size(); i++) {
            var e = gym.ex[i] as Array, c = gym.count(i), all = (c[0] as Number) >= (c[1] as Number), w = gym.what(gym.stepFor(i));
            m.addItem(new WatchUi.MenuItem(e[E_NAME] as String, (all ? "Done" : gym.skipped(i) ? "Skipped" : c[0] + "/" + c[1]) + (w.length() > 0 ? ", " + w : ""), i, null));
        }
        m.setFocus(gym.now1());
        WatchUi.pushView(m, new SDProgram(self), WatchUi.SLIDE_UP);
    }
    function menu(pausing as Boolean) as Void {
        if (pausing) { gym.pause(); }
        var end = gym.phase == PH_END, m = new WatchUi.Menu2({ :title => pausing ? "Paused" : "Options" }), was = gym.lastSet(), last = null;
        if (gym.canChange(was)) {
            var did = gym.didOf(was as Number);
            last = new WatchUi.MenuItem("Change last set", did.length() > 0 ? did : "Add your reps", :last, null);
        }
        // straight after a set, what you did is the likeliest thing to put right: START twice
        if (last != null && gym.phase == PH_REST) { m.addItem(last); }
        if (end) { m.addItem(new WatchUi.MenuItem("Save", null, :save, null)); }
        else { m.addItem(new WatchUi.MenuItem(pausing ? "Resume" : "Back", null, :resume, null)); }
        if (gym.phase == PH_SET && gym.canChange(gym.at)) { m.addItem(new WatchUi.MenuItem("Change this set", gym.what(gym.at), :this, null)); }
        if (last != null && gym.phase != PH_REST) { m.addItem(last); }
        if (!end && gym.canChange(gym.at)) {
            var w = gym.warmed(gym.at);
            m.addItem(new WatchUi.MenuItem("Log a warm-up set", w > 0 ? w + " so far" : "Only if you want to", :warm, null));
            if (w > 0) { m.addItem(new WatchUi.MenuItem("Remove last warm-up", null, :unwarm, null)); }
        }
        m.addItem(new WatchUi.MenuItem("Program", "See it, or pick an exercise", :program, null));
        if (gym.phase == PH_REST) { m.addItem(new WatchUi.MenuItem("Add 30 s rest", null, :more, null)); }
        if (gym.canUndo()) { m.addItem(new WatchUi.MenuItem("Undo last set", null, :undo, null)); }
        if (!end) {
            if ((gym.cur()[E_NOTE] as String).length() > 0) { m.addItem(new WatchUi.MenuItem("Notes", gym.cur()[E_NAME] as String, :note, null)); }
            m.addItem(new WatchUi.MenuItem("Skip exercise", gym.cur()[E_NAME] as String, :skip, null));
            m.addItem(new WatchUi.MenuItem("Finish and save", null, :save, null));
        }
        m.addItem(new WatchUi.MenuItem("Discard", null, :discard, null));
        WatchUi.pushView(m, new SDGymMenu(self), WatchUi.SLIDE_LEFT);
    }
    // change a set's weight and reps
    function change(i as Number or Null) as Void {
        if (!gym.canChange(i)) { return; }
        var v = new SDLift(self, i as Number, false);
        WatchUi.pushView(v, new SDLiftDelegate(v), WatchUi.SLIDE_UP);
    }
    // a warm-up set for this exercise, starting from a sensible weight
    function warm() as Void {
        if (!gym.canChange(gym.at)) { return; }
        var v = new SDLift(self, gym.at, true);
        WatchUi.pushView(v, new SDLiftDelegate(v), WatchUi.SLIDE_UP);
    }
    function leave() as Void { stop(); getApp0().gym = null; }
}

function getApp0() as SDApp { return Application.getApp() as SDApp; }

class SDGymDelegate extends WatchUi.BehaviorDelegate {
    private var _v as SDGymView;
    function initialize(v as SDGymView) { BehaviorDelegate.initialize(); _v = v; }
    function onNextPage() as Boolean {
        if (_v.onPlain() && _v.gym.phase != PH_END) { _v.flip(); } else { _v.program(); }
        return true;
    }
    function onPreviousPage() as Boolean { if (_v.gym.phase != PH_END) { _v.flip(); } return true; }
    // hold UP: log a warm-up. Where there's nothing to warm up for, the options
    function onMenu() as Boolean {
        if (_v.gym.phase != PH_END && _v.gym.canChange(_v.gym.at)) { _v.warm(); } else { _v.menu(false); }
        return true;
    }
    // buttons and touch mean different things here, so neither of these is handled as a "behaviour": onKey, onTap and onSwipe get them
    function onBack() as Boolean { return false; }
    function onSelect() as Boolean { return false; }
    function onKey(k as WatchUi.KeyEvent) as Boolean {
        var b = k.getKey();
        if (b == WatchUi.KEY_ESC || b == WatchUi.KEY_LAP) {
            _v.gym.next();
            _v.settle();
            WatchUi.requestUpdate();
            return true;
        }
        if (b == WatchUi.KEY_ENTER || b == WatchUi.KEY_START) { _v.menu(true); return true; }
        return false;
    }
    function onTap(t as WatchUi.ClickEvent) as Boolean {
        if (_v.gym.phase == PH_REST && !_v.onPlain()) {
            // the bottom of the screen says what you just did
            if (t.getCoordinates()[1] > System.getDeviceSettings().screenHeight * 0.78 && _v.gym.canChange(_v.gym.lastSet())) { _v.change(_v.gym.lastSet()); }
            else { _v.gym.moreRest(); WatchUi.requestUpdate(); }
        }
        else { _v.program(); }
        return true;
    }
    // a sweaty swipe must never count as a finished set, or leave the workout
    function onSwipe(s as WatchUi.SwipeEvent) as Boolean { return true; }
}

class SDProgram extends WatchUi.Menu2InputDelegate {
    private var _v as SDGymView;
    function initialize(v as SDGymView) { Menu2InputDelegate.initialize(); _v = v; }
    function onSelect(item as WatchUi.MenuItem) as Void {
        _v.gym.jump(item.getId() as Number);
        _v.settle();
        WatchUi.popView(WatchUi.SLIDE_DOWN);
    }
    function onBack() as Void { WatchUi.popView(WatchUi.SLIDE_DOWN); }
}

class SDGymMenu extends WatchUi.Menu2InputDelegate {
    private var _v as SDGymView;
    function initialize(v as SDGymView) { Menu2InputDelegate.initialize(); _v = v; }
    private function close() as Void { _v.gym.resume(); _v.settle(); WatchUi.popView(WatchUi.SLIDE_RIGHT); }
    function onBack() as Void { close(); }
    function onSelect(item as WatchUi.MenuItem) as Void {
        var id = item.getId(), g = _v.gym;
        if (id == :save) {
            var mins = _v.total();
            if (!g.save()) { item.setSubLabel("Didn't save. Try again"); return; }
            _v.leave();
            getApp0().finished();
            WatchUi.popView(WatchUi.SLIDE_IMMEDIATE);
            if ((g.totals()[0] as Number) > 0) { WatchUi.switchToView(new SDSaved(_v, mins), new SDNoteDelegate(), WatchUi.SLIDE_LEFT); }
            else { WatchUi.popView(WatchUi.SLIDE_RIGHT); }
            return;
        }
        if (id == :discard) {
            WatchUi.pushView(new WatchUi.Confirmation("Delete this workout?"), new SDGymDiscard(_v), WatchUi.SLIDE_LEFT);
            return;
        }
        if (id == :undo) { g.undo(); }
        else if (id == :skip) { g.skip(); }
        else if (id == :more) { g.moreRest(); }
        else if (id == :unwarm) { g.dropWarm(g.at); }
        close();
        if (id == :program) { _v.program(); }
        else if (id == :warm) { _v.warm(); }
        else if (id == :note) {
            var n = new SDNote(g.cur()[E_NAME] as String, g.cur()[E_NOTE] as String);
            WatchUi.pushView(n, new SDNoteDelegate(), WatchUi.SLIDE_UP);
        }
        else if (id == :last) { _v.change(g.lastSet()); }
        else if (id == :this) { _v.change(g.at); }
    }
}

// ---------- the plan's note on an exercise, in full. Any button closes it ----------
class SDNote extends WatchUi.View {
    private var _n as String;
    private var _t as String;
    function initialize(n as String, t as String) { View.initialize(); _n = n; _t = t; }
    function onUpdate(dc as Graphics.Dc) as Void {
        UI.begin(dc);
        var sizes = [24, 21, 19, 17, 15], t = null, f = UI.font(15, false, false);
        for (var i = 0; i < 5 && t == null; i++) { f = UI.font(sizes[i], false, false); t = Graphics.fitTextToArea(_t, f, UI.px(196), UI.px(144), i == 4); }
        UI.line(dc, 36, [20, 18], true, _n, C_GOLD, 14);
        UI.rule(dc, 100, 54, 160, 54, 2, C_DIM);
        if (t != null) { UI.put(dc, 130, 138, f, t, C_WHITE); }
    }
}
// ---------- saved: what you did, and whether the Forge has it ----------
class SDSaved extends WatchUi.View {
    private var _v as SDGymView;
    private var _t as Array;
    private var _s as Number;
    function initialize(v as SDGymView, sec as Number) { View.initialize(); _v = v; _s = sec; _t = v.gym.totals(); }
    function onUpdate(dc as Graphics.Dc) as Void {
        UI.begin(dc);
        _v.summary(dc, "Saved", _s, _t, false);
        var wait = SDOut.waiting(_v.gym.id());
        UI.line(dc, 210, [17, 15], false, wait ? (System.getDeviceSettings().phoneConnected ? "Sending..." : "Sends near your phone") : "In your Forge", wait ? C_SOFT : C_GREEN, 14);
        UI.line(dc, 232, [15], false, "Any button closes", C_SOFT, 12);
    }
}
class SDNoteDelegate extends WatchUi.InputDelegate {
    function initialize() { InputDelegate.initialize(); }
    private function close() as Boolean { WatchUi.popView(WatchUi.SLIDE_DOWN); return true; }
    function onKey(k as WatchUi.KeyEvent) as Boolean { return close(); }
    function onTap(t as WatchUi.ClickEvent) as Boolean { return close(); }
    function onSwipe(s as WatchUi.SwipeEvent) as Boolean { return close(); }
}

// ---------- one set's reps and weight ----------
// It opens on what you were meant to do. UP and DOWN (or a swipe) change the lit number, START goes to the other one and then closes, LAP closes. Whatever it
// says is kept. The same screen logs a warm-up set: LAP logs it, holding UP or swiping right leaves without.
class SDLift extends WatchUi.View {
    private var _v as SDGymView;
    private var _i as Number;
    private var _onKg as Boolean;
    private var _was as Boolean;               // it was a new best before it was changed
    private var _warm as Array or Null = null; // logging a warm-up: [weight, reps]
    private var _fast as Number = 0;           // quick presses in a row, the same way
    private var _way as Number = 0;
    private var _when as Number = 0;

    function initialize(v as SDGymView, i as Number, warm as Boolean) {
        View.initialize();
        _v = v; _i = i; _onKg = !v.gym.hasReps(i); _was = v.gym.isBest(i);
        // for a warm-up the weight is what changes most
        if (warm) { _warm = v.gym.warmUp(i); _onKg = v.gym.hasKg(i); }
    }
    private function kg() as Numeric { return _warm != null ? (_warm as Array)[0] as Numeric : _v.gym.kg(_i); }
    private function reps() as Number { return _warm != null ? (_warm as Array)[1] as Number : _v.gym.reps(_i); }
    function both() as Boolean { return _v.gym.hasReps(_i) && _v.gym.hasKg(_i); }
    function add(way as Number) as Void {
        var g = _v.gym, k = kg(), r = reps(), t = System.getTimer();
        _fast = way == _way && t - _when < 450 ? _fast + 1 : 0;
        _way = way;
        _when = t;
        if (_onKg) {
            var step = g.exOf(_i)[E_STEP] as Numeric;
            // from nothing, start near something people lift. A run of quick presses goes faster
            k += way * step * (k == 0 || _fast > 5 ? 4 : 1);
            if (k < 0) { k = 0; }
            if (k > 1000) { k = 1000; }
        } else {
            r = r == 0 && way > 0 ? 8 : r + way;
            if (r < 0) { r = 0; }
            if (r > 200) { r = 200; }
        }
        if (_warm != null) { _warm = [k, r]; } else { g.setLift(_i, k, r); }
        WatchUi.requestUpdate();
    }
    function next() as Void {
        if (both() && _onKg == (_warm != null)) { _onKg = !_onKg; _fast = 0; WatchUi.requestUpdate(); return; }
        close();
    }
    function pick(right as Boolean) as Void { if (both()) { _onKg = right; _fast = 0; WatchUi.requestUpdate(); } }
    // a warm-up nobody wanted after all
    function leave() as Void { if (_warm == null) { close(); return; } WatchUi.popView(WatchUi.SLIDE_DOWN); }
    function close() as Void {
        if (_warm != null) { if (reps() > 0) { _v.gym.addWarm(_i, kg(), reps()); } leave(); return; }
        _v.gym.keep();
        if (!_was && _v.gym.isBest(_i)) { _v.gym.buzz(3); }
        _v.settle();
        WatchUi.popView(WatchUi.SLIDE_DOWN);
    }

    // the lit one is on a gold card, with arrows for UP and DOWN
    private function number(dc as Graphics.Dc, x as Number, label as String, s as String, on as Boolean) as Void {
        UI.box(dc, x - 50, 90, 100, 76, 14, on ? C_GOLD : C_DIM, on);
        UI.fit(dc, x, 121, [58, 50, 42, 34], true, s, on ? 0x000000 : C_WHITE, UI.px(88));
        UI.put(dc, x, 153, UI.font(14, true, false), label, on ? 0x000000 : C_SOFT);
        if (on) {
            UI.shape(dc, [[x, 75], [x - 9, 84], [x + 9, 84]], C_GOLD);
            UI.shape(dc, [[x, 181], [x - 9, 172], [x + 9, 172]], C_GOLD);
        }
    }
    function onUpdate(dc as Graphics.Dc) as Void {
        var g = _v.gym, e = g.exOf(_i), rest = g.phase == PH_REST, n = e[E_SETS] as Number, left = rest ? g.restLeft() : 0;
        UI.begin(dc);
        // a rest keeps counting down up here
        if (rest) { UI.ring(dc, 4, 6, g.restPart(), left <= 10 ? C_GOLD : C_BLUE); }
        var top = _warm != null ? "WARM-UP " + (g.warmed(_i) + 1) : n > 1 ? "SET " + g.setOf(_i) + " OF " + n : "CHANGE";
        UI.line(dc, 30, [16], true, rest ? top + "  " + clockOf(left) : top, _warm != null ? C_GOLD : C_SOFT, 14);
        UI.line(dc, 54, [22, 20, 18], true, e[E_NAME] as String, C_WHITE, 14);
        var unit = (e[E_UNIT] as String).toUpper();
        if (both()) {
            number(dc, 76, "REPS", reps().toString(), !_onKg);
            number(dc, 184, unit, kgOf(kg()), _onKg);
        } else if (_onKg) { number(dc, 130, unit, kgOf(kg()), true); }
        else { number(dc, 130, "REPS", reps().toString(), true); }
        UI.line(dc, 205, [18, 16], true, _warm != null ? "LAP to log it" : "LAP to keep", C_GREEN, 30);
        UI.line(dc, 229, [15], false, _warm != null ? (keysUp() ? "Hold UP to skip" : "Swipe right to skip") : both() ? "START: other number" : "UP and DOWN change it", C_SOFT, 12);
        UI.arc(dc, 12, 6, 321, 339, C_GREEN);
    }
    private function keysUp() as Boolean { return (System.getDeviceSettings().inputButtons & System.BUTTON_INPUT_UP) != 0; }
}
class SDLiftDelegate extends WatchUi.InputDelegate {
    private var _e as SDLift;
    function initialize(e as SDLift) { InputDelegate.initialize(); _e = e; }
    function onKey(k as WatchUi.KeyEvent) as Boolean {
        var b = k.getKey();
        if (b == WatchUi.KEY_UP) { _e.add(1); }
        else if (b == WatchUi.KEY_DOWN) { _e.add(-1); }
        else if (b == WatchUi.KEY_ENTER || b == WatchUi.KEY_START) { _e.next(); }
        else if (b == WatchUi.KEY_ESC || b == WatchUi.KEY_LAP) { _e.close(); }
        else if (b == WatchUi.KEY_MENU) { _e.leave(); }
        return true;
    }
    function onTap(t as WatchUi.ClickEvent) as Boolean {
        var c = t.getCoordinates(), s = System.getDeviceSettings();
        if (c[1] > s.screenHeight * 0.85) { _e.close(); } else { _e.pick(c[0] > s.screenWidth / 2); }
        return true;
    }
    function onSwipe(s as WatchUi.SwipeEvent) as Boolean {
        var d = s.getDirection();
        if (d == WatchUi.SWIPE_UP) { _e.add(1); }
        else if (d == WatchUi.SWIPE_DOWN) { _e.add(-1); }
        else if (d == WatchUi.SWIPE_RIGHT) { _e.leave(); }
        return true;
    }
}

class SDGymDiscard extends WatchUi.ConfirmationDelegate {
    private var _v as SDGymView;
    function initialize(v as SDGymView) { ConfirmationDelegate.initialize(); _v = v; }
    function onResponse(r as WatchUi.Confirm) as Boolean {
        if (r == WatchUi.CONFIRM_YES) {
            _v.gym.discard();
            _v.leave();
            // the watch closes the question itself: close the menu and the workout under it
            WatchUi.popView(WatchUi.SLIDE_IMMEDIATE);
            WatchUi.popView(WatchUi.SLIDE_IMMEDIATE);
        }
        return true;
    }
}

// halfway through this one already, within the last 3 hours
class SDCarryOn extends WatchUi.Menu2InputDelegate {
    private var _g as SDGym;
    private var _k as Array;
    function initialize(g as SDGym, k as Array) { Menu2InputDelegate.initialize(); _g = g; _k = k; }
    function onSelect(item as WatchUi.MenuItem) as Void {
        if (item.getId() == :on) { _g.carryOn(_k); } else { Application.Storage.deleteValue("gymrun"); }
        WatchUi.popView(WatchUi.SLIDE_IMMEDIATE);
        openGym(_g);
    }
}

// what's in the session, before it starts. Picking an exercise starts there
function lookGym(id as String, name as String, list as Array) as Void {
    var g = new SDGym(id, name, list), m = new WatchUi.Menu2({ :title => name });
    m.addItem(new WatchUi.MenuItem("Start", "Or pick where to begin", -1, null));
    for (var i = 0; i < g.ex.size(); i++) {
        var e = g.ex[i] as Array, n = e[E_SETS] as Number, w = g.what(g.stepFor(i));
        m.addItem(new WatchUi.MenuItem(e[E_NAME] as String, (n > 1 ? n + " x " : "") + w, i, null));
    }
    WatchUi.pushView(m, new SDLook(id, name, list), WatchUi.SLIDE_UP);
}
class SDLook extends WatchUi.Menu2InputDelegate {
    private var _id as String;
    private var _n as String;
    private var _l as Array;
    function initialize(id as String, n as String, l as Array) { Menu2InputDelegate.initialize(); _id = id; _n = n; _l = l; }
    function onSelect(item as WatchUi.MenuItem) as Void {
        var i = item.getId() as Number;
        WatchUi.popView(WatchUi.SLIDE_IMMEDIATE);
        startGym(_id, _n, _l, i < 0 ? null : i);
    }
}

// from: the exercise to begin at, or null for the first
function startGym(id as String, name as String, list as Array, from as Number or Null) as Void {
    SDGym.leftOver(id);
    var g = new SDGym(id, name, list), k = SDGym.halfDone(id, g.size());
    if (k == null) {
        if (from != null) { g.jump(from); }
        openGym(g);
        return;
    }
    var m = new WatchUi.Menu2({ :title => "Halfway done" });
    m.addItem(new WatchUi.MenuItem("Carry on", null, :on, null));
    m.addItem(new WatchUi.MenuItem("Start again", null, :fresh, null));
    WatchUi.pushView(m, new SDCarryOn(g, k), WatchUi.SLIDE_LEFT);
}
function openGym(g as SDGym) as Void {
    var v = new SDGymView(g);
    getApp0().gym = g;
    g.begin();
    v.start();
    WatchUi.pushView(v, new SDGymDelegate(v), WatchUi.SLIDE_LEFT);
}
