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

const C_ORANGE = 0xFFAA00;
const C_GREEN = 0x55FF55;
const C_BLUE = 0x00AAFF;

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

// what goes on each side of the bar: "25+5". Empty when the plates can't make it
function sideOf(w as Numeric, bar as Numeric, unit as String) as String {
    if (bar <= 0 || w < bar) { return ""; }
    if (w == bar) { return "Just the bar"; }
    var p = unit.equals("lb") ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25], r = (w - bar) / 2.0, t = "";
    for (var i = 0; i < p.size(); i++) {
        var n = 0, k = kgOf(p[i] as Numeric);
        while (r > (p[i] as Numeric) - 0.001) { n++; r -= p[i] as Numeric; }
        // three or more of the same: "3x25", so the list stays short enough to read
        if (n > 0) { t += (t.length() > 0 ? "+" : "") + (n > 2 ? n + "x" + k : n == 2 ? k + "+" + k : k); }
    }
    return r > 0.01 ? "" : t;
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
        if (canUndo()) { keep(); }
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
    // ---------- plates, warm-ups, bests ----------
    function bar(i as Number) as Numeric { return exOf(i)[E_BAR] as Numeric; }
    function plates(i as Number) as String { return sideOf(kg(i), bar(i), exOf(i)[E_UNIT] as String); }
    function canWarm(i as Number) as Boolean { return bar(i) > 0 && kg(i) > bar(i) * 1.2; }
    // [[weight, reps]] up to the set's weight, the same steps as the Forge's Warm-up button
    function warmUps(i as Number) as Array {
        var w = kg(i), b = bar(i), step = exOf(i)[E_STEP] as Numeric, f = [0.4, 0.6, 0.8, 0.9], r = [8, 5, 3, 1], l = [[b, 10]] as Array;
        for (var k = 0; k < 4; k++) {
            var x = Math.round(w * (f[k] as Float) / step) * step;
            if (x < w && x > ((l[l.size() - 1] as Array)[0] as Numeric)) { l.add([x, r[k]]); }
        }
        return l;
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
        return { "id" => _id, "n" => name, "e" => Time.now().value(), "m" => minutes(), "x" => x };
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

    function text(dc as Graphics.Dc, y as Numeric, fonts as Array, s as String, color as Number) as Void {
        if (s.length() == 0) { return; }
        var h = dc.getHeight(), r = h / 2.0, dy = y * h / 100.0 - r, f = fonts[fonts.size() - 1], room = 2 * Math.sqrt(r * r - dy * dy) - 20;
        if (room > dc.getWidth() - 24) { room = dc.getWidth() - 24; }
        for (var i = 0; i < fonts.size(); i++) {
            // the ends of a tall line sit higher and lower than its middle, where a round screen is narrower
            var half = dc.getFontHeight(fonts[i] as Graphics.FontDefinition) * 0.3, far = dy.abs() + half, fits = far < r ? 2 * Math.sqrt(r * r - far * far) - 16 : 0;
            if (dc.getTextWidthInPixels(s, fonts[i] as Graphics.FontDefinition) <= (fits < room ? fits : room)) { f = fonts[i]; break; }
        }
        var t = s;
        while (t.length() > 4 && dc.getTextWidthInPixels(t, f as Graphics.FontDefinition) > room) { t = t.substring(0, t.length() - 1) as String; }
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(dc.getWidth() / 2, y * h / 100, f as Graphics.FontDefinition, t, Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
    }
    // the first of these that fits whole, in the smallest font. A plate list cut short would be the wrong weight
    function whole(dc as Graphics.Dc, y as Number, inset as Number, a as Array) as String {
        var r = dc.getHeight() / 2.0, far = (y * r / 50 - r).abs() + dc.getFontHeight(Graphics.FONT_XTINY) * 0.35, in = r - inset;
        var room = far < in ? 2 * Math.sqrt(in * in - far * far) : 0;
        for (var i = 0; i < a.size(); i++) { if (dc.getTextWidthInPixels(a[i] as String, Graphics.FONT_XTINY) <= room) { return a[i] as String; } }
        return "";
    }
    // two numbers side by side, each with a small label over it
    private function pair(dc as Graphics.Dc, y as Number, font as Graphics.FontDefinition, a as String, an as String, b as String, bn as String) as Void {
        var w = dc.getWidth(), h = dc.getHeight(), j = Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER;
        dc.setColor(Graphics.COLOR_LT_GRAY, Graphics.COLOR_TRANSPARENT);
        dc.drawText(w * 31 / 100, y * h / 100, Graphics.FONT_XTINY, an, j);
        dc.drawText(w * 69 / 100, y * h / 100, Graphics.FONT_XTINY, bn, j);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        dc.drawText(w * 31 / 100, (y + 11) * h / 100, font, a, j);
        dc.drawText(w * 69 / 100, (y + 11) * h / 100, font, b, j);
    }
    // a green mark beside the LAP button: that's the one to press
    function lapMark(dc as Graphics.Dc, inset as Number) as Void {
        var r = dc.getHeight() / 2;
        dc.setColor(C_GREEN, Graphics.COLOR_TRANSPARENT);
        dc.setPenWidth(6);
        dc.drawArc(dc.getWidth() / 2, r, r - inset, Graphics.ARC_COUNTER_CLOCKWISE, 320, 340);
        dc.setPenWidth(1);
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
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_BLACK);
        dc.clear();
        if (dc has :setAntiAlias) { dc.setAntiAlias(true); }
        if (gym.phase == PH_END) { drawEnd(dc); }
        else if (_plain) { drawPlain(dc); }
        else if (gym.phase == PH_REST) { drawRest(dc); }
        else { drawSet(dc); }
    }

    private function drawSet(dc as Graphics.Dc) as Void {
        var e = gym.cur(), W = Graphics.COLOR_WHITE, G = Graphics.COLOR_LT_GRAY, big = [Graphics.FONT_LARGE, Graphics.FONT_MEDIUM, Graphics.FONT_SMALL, Graphics.FONT_TINY, Graphics.FONT_XTINY];
        var mid = [Graphics.FONT_MEDIUM, Graphics.FONT_SMALL, Graphics.FONT_TINY, Graphics.FONT_XTINY], small = [Graphics.FONT_XTINY];
        text(dc, 11, small, setLine(), C_ORANGE);
        text(dc, 24, mid, e[E_NAME] as String, W);
        var load = gym.loadOf(gym.at), last = e[E_LAST] as String, note = e[E_NOTE] as String, hint = "LAP when done", low = 0;
        if (gym.holdFor() > 0) {
            text(dc, 45, [Graphics.FONT_NUMBER_MEDIUM, Graphics.FONT_NUMBER_MILD, Graphics.FONT_LARGE], clockOf(gym.holdLeft()), gym.holding() ? C_GREEN : W);
            text(dc, 61, small, load.length() > 0 ? load : note, G);
            if (!gym.holding()) { hint = "LAP to start"; }
        } else {
            var goal = gym.goalOf(gym.at);
            // last time beside today's weight, when there's room for both
            if (load.length() > 0 && last.length() > 0 && dc.getTextWidthInPixels(load + ", " + last, Graphics.FONT_XTINY) < dc.getWidth() * 0.86) { load = load + ", " + last; }
            var side = gym.plates(gym.at);
            text(dc, side.length() > 0 ? 39 : 42, big, goal.length() > 0 ? goal : "Go", C_GREEN);
            if (side.length() > 0) {
                text(dc, 52, mid, load, C_ORANGE);
                text(dc, 62, small, side.find("bar") != null ? side : side + " a side", W);
                low = 2;
            } else { text(dc, 57, mid, load.length() > 0 ? load : last.length() > 0 ? last + " " : note, load.length() > 0 ? C_ORANGE : G); }
        }
        pair(dc, 69 + low, Graphics.FONT_SMALL, hr(), "HEART", clockOf(gym.holding() ? total() : gym.setTime()), gym.holding() ? "TOTAL" : "THIS SET");
        text(dc, 92, small, hint, C_GREEN);
        lapMark(dc, 5);
    }

    private function drawRest(dc as Graphics.Dc) as Void {
        var e = gym.cur(), left = gym.restLeft(), color = left <= 10 ? C_ORANGE : C_BLUE, r = dc.getHeight() / 2, part = gym.restPart();
        // the ring empties as the rest runs out
        dc.setPenWidth(9);
        dc.setColor(Graphics.COLOR_DK_GRAY, Graphics.COLOR_TRANSPARENT);
        dc.drawCircle(dc.getWidth() / 2, r, r - 5);
        var deg = (360 * part).toNumber();
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        if (deg >= 360) { dc.drawCircle(dc.getWidth() / 2, r, r - 5); }
        else if (deg > 0) { dc.drawArc(dc.getWidth() / 2, r, r - 5, Graphics.ARC_CLOCKWISE, 90, (450 - deg) % 360); }
        dc.setPenWidth(1);
        var small = [Graphics.FONT_XTINY], mid = [Graphics.FONT_SMALL, Graphics.FONT_TINY, Graphics.FONT_XTINY];
        text(dc, 13, small, "REST, HR " + hr(), color);
        text(dc, 31, [Graphics.FONT_NUMBER_HOT, Graphics.FONT_NUMBER_MEDIUM, Graphics.FONT_NUMBER_MILD], clockOf(left), Graphics.COLOR_WHITE);
        var s = setLine();
        text(dc, 50, small, s.length() > 0 ? "NEXT, " + s : "NEXT", C_ORANGE);
        text(dc, 61, mid, e[E_NAME] as String, Graphics.COLOR_WHITE);
        var todo = gym.what(gym.at), goal = gym.goalOf(gym.at);
        // too long to fit inside the ring: the reps matter most
        if (dc.getTextWidthInPixels(todo, Graphics.FONT_XTINY) > dc.getWidth() * 0.74 && goal.length() > 0) { todo = goal; }
        text(dc, 72, mid, todo, C_GREEN);
        // what the set just done will be logged as. START or a tap here changes it
        var was = gym.lastSet();
        if (was != null && gym.canChange(was)) {
            var did = gym.didOf(was), side = gym.setNo() == 1 || gym.kg(gym.at) != gym.kg(was) ? gym.plates(gym.at) : "";
            // a different weight next: after a few seconds, say what to put on the bar
            if (side.length() > 0 && gym.setTime() > 12) { text(dc, 85, small, whole(dc, 85, 12, side.find("bar") != null ? [side] : ["Load " + side + " a side", side + " a side", side, "Load " + gym.loadOf(gym.at)]), Graphics.COLOR_WHITE); }
            else if (gym.isBest(was)) { text(dc, 85, small, whole(dc, 85, 12, ["NEW BEST " + did, "BEST " + did, "NEW BEST"]), C_GREEN); }
            else { text(dc, 85, small, did.length() > 0 ? "Did " + did : "How many reps?", Graphics.COLOR_LT_GRAY); }
        }
        lapMark(dc, 16);
    }

    private function drawPlain(dc as Graphics.Dc) as Void {
        var e = gym.cur(), c = gym.count(-1), t = System.getClockTime(), h = t.hour, rest = gym.phase == PH_REST;
        if (!System.getDeviceSettings().is24Hour) { h = h % 12; if (h == 0) { h = 12; } }
        text(dc, 11, [Graphics.FONT_XTINY], h + ":" + t.min.format("%02d"), Graphics.COLOR_LT_GRAY);
        text(dc, 29, [Graphics.FONT_NUMBER_MEDIUM, Graphics.FONT_NUMBER_MILD], clockOf(total()), Graphics.COLOR_WHITE);
        pair(dc, 46, Graphics.FONT_LARGE, hr(), "HEART", clockOf(rest ? gym.restLeft() : gym.holding() ? gym.holdLeft() : gym.setTime()), rest ? "REST" : gym.holding() ? "LEFT" : "THIS SET");
        text(dc, 73, [Graphics.FONT_TINY, Graphics.FONT_XTINY], e[E_NAME] as String, C_ORANGE);
        text(dc, 83, [Graphics.FONT_XTINY], gym.what(gym.at), Graphics.COLOR_LT_GRAY);
        text(dc, 93, [Graphics.FONT_XTINY], c[0] + "/" + c[1] + " sets", C_GREEN);
        lapMark(dc, 5);
    }

    private function drawEnd(dc as Graphics.Dc) as Void {
        var t = gym.totals();
        text(dc, 16, [Graphics.FONT_XTINY], "ALL DONE", C_GREEN);
        text(dc, 34, [Graphics.FONT_NUMBER_MEDIUM, Graphics.FONT_NUMBER_MILD], clockOf(total()), Graphics.COLOR_WHITE);
        tally(dc, 52, t);
        text(dc, 84, [Graphics.FONT_TINY, Graphics.FONT_XTINY], "START to save", C_ORANGE);
    }

    // sets, weight moved and new bests, a line each
    function tally(dc as Graphics.Dc, y as Number, t as Array) as Void {
        var f = [Graphics.FONT_SMALL, Graphics.FONT_TINY, Graphics.FONT_XTINY], n = t[0] as Number, b = t[2] as Number;
        text(dc, y, f, n + (n == 1 ? " set" : " sets"), Graphics.COLOR_WHITE);
        if ((t[1] as Number) > 0) { text(dc, y + 10, f, commas(t[1] as Number) + " " + (gym.ex[0] as Array)[E_UNIT] + " lifted", Graphics.COLOR_LT_GRAY); }
        if (b > 0) { text(dc, y + 20, f, b == 1 ? "1 new best" : b + " new bests", C_GREEN); }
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
        if (!end && gym.canWarm(gym.at)) { m.addItem(new WatchUi.MenuItem("Warm-up and plates", gym.cur()[E_NAME] as String, :warm, null)); }
        if (gym.phase == PH_SET && gym.canChange(gym.at)) { m.addItem(new WatchUi.MenuItem("Change this set", gym.what(gym.at), :this, null)); }
        if (last != null && gym.phase != PH_REST) { m.addItem(last); }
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
        var v = new SDLift(self, i as Number);
        WatchUi.pushView(v, new SDLiftDelegate(v), WatchUi.SLIDE_UP);
    }
    function warm() as Void { WatchUi.pushView(new SDWarm(self, gym.at), new SDNoteDelegate(), WatchUi.SLIDE_UP); }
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
    function onMenu() as Boolean { _v.menu(false); return true; }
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
        // the first set of a barbell lift: how to warm up to it, and what to load
        else if (_v.gym.phase == PH_SET && !_v.onPlain() && _v.gym.setNo() == 1 && _v.gym.canWarm(_v.gym.at)) { _v.warm(); }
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
        var w = dc.getWidth(), h = dc.getHeight(), j = Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER, fonts = [Graphics.FONT_SMALL, Graphics.FONT_TINY, Graphics.FONT_XTINY], t = null;
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_BLACK);
        dc.clear();
        var f = fonts[2];
        for (var i = 0; i < 3 && t == null; i++) { f = fonts[i]; t = Graphics.fitTextToArea(_t, f, w * 74 / 100, h * 56 / 100, i == 2); }
        dc.setColor(C_ORANGE, Graphics.COLOR_TRANSPARENT);
        dc.drawText(w / 2, h * 15 / 100, Graphics.FONT_XTINY, _n.length() > 20 ? _n.substring(0, 20) as String : _n, j);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        if (t != null) { dc.drawText(w / 2, h * 52 / 100, f, t, j); }
    }
}
// ---------- warming up to a barbell lift, with what goes on each side ----------
class SDWarm extends WatchUi.View {
    private var _v as SDGymView;
    private var _i as Number;
    function initialize(v as SDGymView, i as Number) { View.initialize(); _v = v; _i = i; }
    private function row(dc as Graphics.Dc, y as Number, a as String, b as String, color as Number) as Void {
        var h = dc.getHeight(), w = dc.getWidth(), j = Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER;
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        // a long plate list moves in from the round edge
        var r = h / 2.0, far = (y * r / 50 - r).abs() + dc.getFontHeight(Graphics.FONT_XTINY) * 0.35, x = w / 2 + Math.sqrt(r * r - far * far) - 4 - dc.getTextWidthInPixels(b, Graphics.FONT_XTINY) / 2;
        dc.drawText(w * 26 / 100, y * h / 100, Graphics.FONT_XTINY, a, j);
        dc.drawText(x < w * 68 / 100 ? x : w * 68 / 100, y * h / 100, Graphics.FONT_XTINY, b, j);
    }
    function onUpdate(dc as Graphics.Dc) as Void {
        var g = _v.gym, e = g.exOf(_i), l = g.warmUps(_i), u = e[E_UNIT] as String, small = [Graphics.FONT_XTINY];
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_BLACK);
        dc.clear();
        _v.text(dc, 12, small, "WARM UP", C_ORANGE);
        _v.text(dc, 23, [Graphics.FONT_SMALL, Graphics.FONT_TINY, Graphics.FONT_XTINY], e[E_NAME] as String, Graphics.COLOR_WHITE);
        row(dc, 35, u.toUpper() + " x REPS", "EACH SIDE", Graphics.COLOR_LT_GRAY);
        for (var i = 0; i < l.size(); i++) {
            var x = l[i] as Array, side = sideOf(x[0] as Numeric, g.bar(_i), u);
            row(dc, 44 + 9 * i, kgOf(x[0] as Numeric) + " x " + x[1], i == 0 ? "Bar" : side, Graphics.COLOR_WHITE);
        }
        var all = g.plates(_i);
        var top = kgOf(g.kg(_i)) + " " + u;
        _v.text(dc, 90, small, _v.whole(dc, 90, 4, all.length() > 0 ? [top + ": " + all, all + " a side", all, top] : [top]), C_GREEN);
    }
}

// ---------- saved: what you did, and whether the Forge has it ----------
class SDSaved extends WatchUi.View {
    private var _v as SDGymView;
    private var _t as Array;
    private var _s as Number;
    function initialize(v as SDGymView, sec as Number) { View.initialize(); _v = v; _s = sec; _t = v.gym.totals(); }
    function onUpdate(dc as Graphics.Dc) as Void {
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_BLACK);
        dc.clear();
        _v.text(dc, 14, [Graphics.FONT_XTINY], "SAVED", C_GREEN);
        _v.text(dc, 31, [Graphics.FONT_NUMBER_MEDIUM, Graphics.FONT_NUMBER_MILD], clockOf(_s), Graphics.COLOR_WHITE);
        _v.tally(dc, 49, _t);
        _v.text(dc, 81, [Graphics.FONT_XTINY], SDOut.waiting(_v.gym.id()) ? (System.getDeviceSettings().phoneConnected ? "Sending..." : "Sends near your phone") : "Sent to the Forge", Graphics.COLOR_LT_GRAY);
        _v.text(dc, 90, [Graphics.FONT_XTINY], "Any button to close", Graphics.COLOR_LT_GRAY);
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
// UP and DOWN (or a swipe) change the green number, START goes to the other one and then closes, LAP closes. Whatever it says is kept.
class SDLift extends WatchUi.View {
    private var _v as SDGymView;
    private var _i as Number;
    private var _onKg as Boolean;
    private var _was as Boolean;               // it was a new best before it was changed
    private var _fast as Number = 0;           // quick presses in a row, the same way
    private var _way as Number = 0;
    private var _when as Number = 0;

    function initialize(v as SDGymView, i as Number) { View.initialize(); _v = v; _i = i; _onKg = !v.gym.hasReps(i); _was = v.gym.isBest(i); }
    function both() as Boolean { return _v.gym.hasReps(_i) && _v.gym.hasKg(_i); }
    function add(way as Number) as Void {
        var g = _v.gym, k = g.kg(_i), r = g.reps(_i), t = System.getTimer();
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
        g.setLift(_i, k, r);
        WatchUi.requestUpdate();
    }
    function next() as Void {
        if (both() && !_onKg) { _onKg = true; _fast = 0; WatchUi.requestUpdate(); return; }
        close();
    }
    function pick(right as Boolean) as Void { if (both()) { _onKg = right; _fast = 0; WatchUi.requestUpdate(); } }
    function close() as Void {
        _v.gym.keep();
        if (!_was && _v.gym.isBest(_i)) { _v.gym.buzz(3); }
        _v.settle();
        WatchUi.popView(WatchUi.SLIDE_DOWN);
    }

    private function number(dc as Graphics.Dc, x as Number, label as String, s as String, on as Boolean) as Void {
        var h = dc.getHeight(), j = Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER, u = h / 100.0, y = 57 * u;
        x = x * dc.getWidth() / 100;
        dc.setColor(on ? C_GREEN : Graphics.COLOR_LT_GRAY, Graphics.COLOR_TRANSPARENT);
        var f = Graphics.FONT_NUMBER_MEDIUM;
        if (dc.getTextWidthInPixels(s, f) > dc.getWidth() * 0.4) { f = Graphics.FONT_NUMBER_MILD; }
        dc.drawText(x, y, f, s, j);
        if (on) {
            dc.fillPolygon([[x, y - 16 * u], [x - 4 * u, y - 12 * u], [x + 4 * u, y - 12 * u]]);
            dc.fillPolygon([[x, y + 16 * u], [x - 4 * u, y + 12 * u], [x + 4 * u, y + 12 * u]]);
        }
        dc.setColor(Graphics.COLOR_LT_GRAY, Graphics.COLOR_TRANSPARENT);
        dc.drawText(x, 36 * u, Graphics.FONT_XTINY, label, j);
    }
    function onUpdate(dc as Graphics.Dc) as Void {
        var g = _v.gym, e = g.exOf(_i), small = [Graphics.FONT_XTINY], rest = g.phase == PH_REST, n = e[E_SETS] as Number;
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_BLACK);
        dc.clear();
        if (dc has :setAntiAlias) { dc.setAntiAlias(true); }
        // a rest keeps counting down up here
        var left = rest ? g.restLeft() : 0;
        _v.text(dc, 12, small, rest ? "REST " + clockOf(left) : n > 1 ? "SET " + g.setOf(_i) + " OF " + n : "CHANGE", rest && left > 10 ? C_BLUE : C_ORANGE);
        _v.text(dc, 24, [Graphics.FONT_SMALL, Graphics.FONT_TINY, Graphics.FONT_XTINY], e[E_NAME] as String, Graphics.COLOR_WHITE);
        var unit = (e[E_UNIT] as String).toUpper();
        if (both()) {
            number(dc, 28, "REPS", g.reps(_i).toString(), !_onKg);
            number(dc, 72, unit, kgOf(g.kg(_i)), _onKg);
        } else if (_onKg) { number(dc, 50, unit, kgOf(g.kg(_i)), true); }
        else { number(dc, 50, "REPS", g.reps(_i).toString(), true); }
        _v.text(dc, 80, small, both() && !_onKg ? "START for weight" : "UP, DOWN to change", Graphics.COLOR_LT_GRAY);
        _v.text(dc, 91, small, "LAP when right", C_GREEN);
        _v.lapMark(dc, 5);
    }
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
        else if (d == WatchUi.SWIPE_RIGHT) { _e.close(); }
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
