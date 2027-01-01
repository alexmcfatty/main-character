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
//   UP:      before the first set of a weighted lift, log a warm-up set (never needed). Otherwise the plain activity screen (time, heart rate, clock),
//            which stays for later sets if that's where you were.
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

// "8 reps a side" as a number and the words after it
function numberOf(s as String) as Array {
    var i = s.find(" ");
    return i == null || i > 5 ? [s, ""] : [s.substring(0, i), (s.substring(i + 1, s.length()) as String).toUpper()];
}
// a note's first few words. All of it is under START, Notes
function firstBit(s as String) as String {
    if (s.length() < 24) { return s; }
    var a = s.find(","), b = s.find(".");
    if (a == null || (b != null && (b as Number) < (a as Number))) { a = b; }
    return a != null && (a as Number) < 26 ? s.substring(0, a as Number) as String : "";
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
    var warm as Array = [];                    // per exercise: warm-up sets logged, [[weight, reps]]
    private var _id as String;
    private var _before as Number = 0;         // minutes recorded before the app was closed and opened again
    private var _steps as Array = [];          // [exercise, set, side], in the order they're done
    private var _past as Array = [];           // finished steps, for undo. A warm-up set of exercise e is -1 - e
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
            warm.add([]);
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
        var was = _past[_past.size() - 1] as Number;
        _past = _past.slice(0, _past.size() - 1);
        if (was < 0) {
            var l = warm[-1 - was] as Array;
            warm[-1 - was] = l.slice(0, l.size() - 1);
            keep();
            return;
        }
        at = was;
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
    function holdPart() as Float { return holdFor() > 0 && _hold != null ? ((_hold as Number) - now()).toFloat() / (holdFor() * 1000) : 0.0; }
    // "8 x 82.5 kg": the set in as few words as possible
    function shortOf(i as Number) as String {
        var g = goalOf(i), sp = g.find(" "), k = kg(i), a = sp == null ? g : g.substring(0, sp) as String;
        return k > 0 && a.toNumber() != null ? a + " x " + kgOf(k) + " " + exOf(i)[E_UNIT] : g.length() > 0 ? g : loadOf(i);
    }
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
    // a set is its step number, or -1 - e for the last warm-up set of exercise e
    function exOf(i as Number) as Array { return ex[i < 0 ? -1 - i : (_steps[i] as Array)[0] as Number] as Array; }
    private function pair(i as Number) as Array {
        if (i >= 0) { return lift[i] as Array; }
        var l = warm[-1 - i] as Array;
        return l[l.size() - 1] as Array;
    }
    function setOf(i as Number) as Number { return i < 0 ? (warm[-1 - i] as Array).size() : (_steps[i] as Array)[1] as Number; }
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
    function kg(i as Number) as Numeric { return pair(i)[0] as Numeric; }
    function reps(i as Number) as Number { return pair(i)[1] as Number; }
    // both sides of a set go together. A new weight is also for the sets still to come
    function setLift(i as Number, k as Numeric, r as Number) as Void {
        if (i < 0) {
            var l = warm[-1 - i] as Array;
            l[l.size() - 1] = [k, r];
            return;
        }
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
    // ---------- warm-ups, bests ----------
    // only before the first set, and only when it's heavy enough to need one
    function canWarm() as Boolean { return phase == PH_SET && setNo() == 1 && side() < 2 && hasKg(at) && hasReps(at) && kg(at) >= (cur()[E_STEP] as Numeric) * 8 && (count(now1())[0] as Number) == 0; }
    function warms() as Number { return (warm[now1()] as Array).size(); }
    // the next step up to today's weight, the same ones as the Forge's Warm-up button: [weight, reps], or null when the next thing is the set itself
    function nextWarm() as Array or Null {
        if (!canWarm()) { return null; }
        var w = kg(at), bar = cur()[E_BAR] as Numeric, step = cur()[E_STEP] as Numeric, f = [0.4, 0.6, 0.8, 0.9], r = [8, 5, 3, 1], l = warm[now1()] as Array, last = 0;
        if (l.size() > 0) { last = (l[l.size() - 1] as Array)[0] as Numeric; } else if (bar > 0 && bar < w * 0.7) { return [bar, 10]; }
        for (var i = 0; i < 4; i++) {
            var x = Math.round(w * (f[i] as Float) / step) * step;
            if (x < bar) { x = bar; }
            if (x > last && x < w) { return [x, r[i]]; }
        }
        return null;
    }
    function logWarm() as Boolean {
        var w = nextWarm();
        if (w == null) { return false; }
        (warm[now1()] as Array).add(w);
        _past.add(-1 - now1());
        _since = now();
        keep();
        buzz(1);
        return true;
    }
    private function oneRep(i as Number) as Float {
        var r = reps(i), k = kg(i).toFloat();
        return r < 1 || r > 12 ? 0.0 : r == 1 ? k : k * (1 + r / 30.0);
    }
    // the best this lift has ever been, going by weight and reps together, today's earlier sets included
    function isBest(i as Number) as Boolean {
        var top = (exOf(i)[E_BEST] as Numeric).toFloat(), me1 = i < 0 ? 0.0 : oneRep(i);
        if (i < 0 || top <= 0 || done[i] != 1 || me1 <= top + 0.1) { return false; }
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
            var one = [(ex[e] as Array)[E_PLACE], (ex[e] as Array)[E_NAME], sets];
            if ((warm[e] as Array).size() > 0) { one.add(warm[e]); }
            x.add(one);
        }
        return { "id" => _id, "n" => name, "e" => Time.now().value(), "m" => minutes(), "x" => x };
    }

    // ---------- if the app closes halfway, it can carry on ----------
    // [session, done, the set we're at, when, the result so far, lifts, warm-ups]
    function keep() as Void {
        Application.Storage.setValue("gymrun", [_id, done, at, Time.now().value(), result(), lift, warm] as Array<Application.PropertyValueType>);
    }
    static function halfDone(id as String, size as Number) as Array or Null {
        var k = Application.Storage.getValue("gymrun");
        if (!(k instanceof Array) || k.size() != 7 || !id.equals(k[0]) || !(k[1] instanceof Array) || !(k[5] instanceof Array)) { return null; }
        if ((k[1] as Array).size() != size || (k[5] as Array).size() != size || Time.now().value() - (k[3] as Number) > 10800) { return null; }
        return k as Array;
    }
    // one that was left halfway and won't be carried on (too long ago, or another session is starting) still counts for what was done
    static function leftOver(id as String or Null) as Void {
        var k = Application.Storage.getValue("gymrun");
        if (!(k instanceof Array) || k.size() != 7 || !(k[4] instanceof Dictionary)) { return; }
        if (Time.now().value() - (k[3] as Number) <= 10800 && (id == null || id.equals(k[0]))) { return; }
        Application.Storage.deleteValue("gymrun");
        if ((k[1] as Array).indexOf(1) >= 0) { SDOut.add(k[4] as Dictionary); }
    }
    function size() as Number { return _steps.size(); }
    function carryOn(k as Array) as Void {
        done = k[1] as Array;
        at = k[2] as Number;
        lift = k[5] as Array;
        warm = k[6] as Array;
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

    private function hr() as String {
        var i = Activity.getActivityInfo();
        return i != null && i.currentHeartRate != null ? (i.currentHeartRate as Number).toString() : "--";
    }
    function total() as Number {
        var i = Activity.getActivityInfo();
        return i != null && i.timerTime != null ? (i.timerTime as Number) / 1000 : 0;
    }
    private function sideWord() as String { return gym.side() == 0 ? "" : "SIDE " + gym.side() + " OF 2"; }

    function onUpdate(dc as Graphics.Dc) as Void {
        UI.begin(dc, 0);
        if (gym.phase == PH_END) { drawEnd(dc); }
        else if (_plain) { drawPlain(dc); }
        else if (gym.phase == PH_REST) { drawRest(dc); }
        else { drawSet(dc); }
    }

    private function drawSet(dc as Graphics.Dc) as Void {
        var e = gym.cur(), i = gym.at, c = gym.count(-1), n = e[E_SETS] as Number, load = e[E_LOAD] as String, last = e[E_LAST] as String, hold = gym.holdFor() > 0;
        // round the edge: how far through the session you are, or how long is left to hold
        if (gym.holding()) { UI.ring(dc, gym.holdPart(), 8, UI.GREEN); }
        else { UI.ring(dc, (c[0] as Number).toFloat() / ((c[1] as Number) > 0 ? c[1] as Number : 1), 4, UI.ORANGE); }
        if (n > 1) { UI.sets(dc, 28, n, gym.setNo(), UI.ORANGE); }
        var two = gym.side() > 0 ? [e[E_NAME], ""] : UI.wrap(dc, e[E_NAME] as String, 23, true, UI.px(190));
        if ((two[1] as String).length() > 0) {
            UI.text(dc, 130, 48, 21, true, two[0] as String, UI.WHITE, UI.MID, 0);
            UI.text(dc, 130, 69, 21, true, two[1] as String, UI.WHITE, UI.MID, 0);
        } else { UI.text(dc, 130, 53, 27, true, e[E_NAME] as String, UI.WHITE, UI.MID, 0); }
        UI.text(dc, 130, 76, 14, false, sideWord(), UI.ORANGE, UI.MID, 0);
        var g = numberOf(gym.goalOf(i)), k = gym.kg(i);
        if (hold) {
            UI.stat(dc, 130, 114, 60, clockOf(gym.holdLeft()), gym.holding() ? "HOLD" : "READY", gym.holding() ? UI.GREEN : UI.WHITE, 180);
        } else if (k > 0) {
            UI.stat(dc, 72, 114, 60, g[0] as String, (g[1] as String).length() > 0 ? g[1] as String : "REPS", UI.WHITE, gym.nextWarm() != null ? 70 : 84);   // clear of the plus
            UI.text(dc, 122, 116, 24, false, "x", UI.DIM, UI.MID, 0);
            UI.stat(dc, 184, 114, 60, kgOf(k), (e[E_UNIT] as String).toUpper(), UI.WHITE, 96);
        } else {
            UI.stat(dc, 130, 114, 60, (g[0] as String).length() > 0 ? g[0] as String : "Go", g[1] as String, UI.WHITE, 190);
        }
        // one quiet line: the plan's words on the load, or what you did last time
        var more = plainLoad(load) ? "" : load, w = gym.nextWarm();
        if (more.length() == 0 || more.length() + last.length() < 24) { more = more + (more.length() > 0 && last.length() > 0 ? ", " : "") + last; }
        if (w != null) {
            // UP logs it. Going straight to the first set is just as fine
            var s = "Warm-up " + w[1] + " x " + kgOf(w[0] as Numeric), f = UI.font(17, true, false), wide = dc.getTextWidthInPixels(s, f) / UI.k + 26;
            dc.setColor(UI.BLUE, Graphics.COLOR_TRANSPARENT);
            dc.setPenWidth(UI.px(2));
            dc.drawRoundedRectangle(UI.x(130 - wide / 2), UI.px(167), UI.px(wide), UI.px(26), UI.px(13));
            dc.setPenWidth(1);
            UI.text(dc, 130, 180, 17, true, s, UI.BLUE, UI.MID, 0);
            UI.button(dc, 180, UI.BLUE, :plus, 7);
        } else {
            if (gym.canWarm() && gym.warms() > 0) { more = gym.warms() + (gym.warms() == 1 ? " warm-up done" : " warm-ups done"); }
            UI.text(dc, 130, 179, 17, false, more.length() > 0 ? more : hold ? firstBit(e[E_NOTE] as String) : "", UI.GRAY, UI.MID, UI.px(152));
        }
        UI.heart(dc, 96, 213, 22, hr(), UI.WHITE);
        UI.text(dc, 160, 213, 22, true, clockOf(gym.holding() ? total() : gym.setTime()), UI.GRAY, UI.MID, 0);
        UI.button(dc, 330, UI.GREEN, hold && !gym.holding() ? :play : :check, 7);
    }
    // "80 kg" says nothing the big number doesn't
    private function plainLoad(t as String) as Boolean {
        if (t.length() == 0) { return true; }
        var c = t.substring(0, 1) as String;
        return (c.equals("+") || c.toNumber() != null) && t.find(",") == null && t.find("%") == null && t.length() < 9;
    }

    private function drawRest(dc as Graphics.Dc) as Void {
        var e = gym.cur(), left = gym.restLeft(), color = left <= 10 ? UI.ORANGE : UI.BLUE, n = e[E_SETS] as Number, was = gym.lastSet();
        UI.ring(dc, gym.restPart(), 10, color);
        UI.text(dc, 92, 38, 17, true, "REST", color, UI.MID, 0);
        UI.heart(dc, 156, 38, 17, hr(), UI.WHITE);
        UI.text(dc, 130, 85, 76, true, clockOf(left), UI.WHITE, UI.MID, 0);
        UI.text(dc, 130, 132, 15, false, "NEXT" + (n > 1 ? "  SET " + gym.setNo() + " OF " + n : "") + (gym.side() > 0 ? "  SIDE " + gym.side() : ""), UI.GRAY, UI.MID, 0);
        UI.text(dc, 130, 154, 25, true, e[E_NAME] as String, UI.WHITE, UI.MID, UI.px(200));
        var todo = gym.shortOf(gym.at);
        UI.text(dc, 130, 179, 21, true, todo, UI.ORANGE, UI.MID, UI.px(160));
        // what the set just done will be logged as. START twice, or a tap here, changes it
        if (was != null && gym.canChange(was)) {
            var did = gym.didOf(was);
            if (gym.isBest(was)) { UI.text(dc, 130, 209, 17, true, "New best  " + did, UI.GREEN, UI.MID, UI.px(158)); }
            else { UI.text(dc, 130, 209, 16, false, did.length() > 0 ? "Did " + did : "How many reps?", UI.GRAY, UI.MID, UI.px(140)); }
        }
        UI.button(dc, 330, UI.GREEN, :next, 13);
    }

    private function drawPlain(dc as Graphics.Dc) as Void {
        var e = gym.cur(), c = gym.count(-1), t = System.getClockTime(), h = t.hour, rest = gym.phase == PH_REST;
        if (!System.getDeviceSettings().is24Hour) { h = h % 12; if (h == 0) { h = 12; } }
        UI.ring(dc, (c[0] as Number).toFloat() / ((c[1] as Number) > 0 ? c[1] as Number : 1), 4, UI.ORANGE);
        UI.text(dc, 130, 32, 19, false, h + ":" + t.min.format("%02d"), UI.GRAY, UI.MID, 0);
        UI.text(dc, 130, 80, 66, true, clockOf(total()), UI.WHITE, UI.MID, 0);
        UI.stat(dc, 78, 138, 42, hr(), "HEART", UI.WHITE, 80);
        UI.stat(dc, 174, 138, 42, clockOf(rest ? gym.restLeft() : gym.holding() ? gym.holdLeft() : gym.setTime()), rest ? "REST" : gym.holding() ? "HOLD" : "THIS SET", rest ? UI.BLUE : UI.WHITE, 90);
        UI.text(dc, 130, 198, 19, true, e[E_NAME] as String, UI.ORANGE, UI.MID, UI.px(166));
        UI.text(dc, 130, 219, 16, false, c[0] + " of " + c[1] + " sets", UI.GRAY, UI.MID, 0);
        UI.button(dc, 326, UI.GREEN, rest ? :next : :check, 7);
    }

    private function drawEnd(dc as Graphics.Dc) as Void {
        UI.ring(dc, 1.0, 8, UI.GREEN);
        summary(dc, "All done", total(), gym.totals());
        UI.text(dc, 130, 214, 18, true, "START to save", UI.ORANGE, UI.MID, 0);
        UI.button(dc, 30, UI.ORANGE, :check, 11);
    }
    // time, sets, weight moved and new bests
    function summary(dc as Graphics.Dc, title as String, sec as Number, t as Array) as Void {
        var n = t[0] as Number, v = t[1] as Number, b = t[2] as Number;
        UI.text(dc, 130, 42, 23, true, title, UI.GREEN, UI.MID, 0);
        UI.text(dc, 130, 86, 62, true, clockOf(sec), UI.WHITE, UI.MID, UI.px(150));   // clear of the tick
        if (v > 0) {
            UI.stat(dc, 72, 140, 32, n.toString(), n == 1 ? "SET" : "SETS", UI.WHITE, 70);
            UI.stat(dc, 170, 140, 32, commas(v), ((gym.ex[0] as Array)[E_UNIT] as String).toUpper() + " LIFTED", UI.WHITE, 104);
        } else { UI.stat(dc, 130, 140, 32, n.toString(), n == 1 ? "SET" : "SETS", UI.WHITE, 100); }
        if (b > 0) { UI.text(dc, 130, 189, 20, true, b == 1 ? "1 new best" : b + " new bests", UI.GREEN, UI.MID, 0); }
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
            last = new WatchUi.MenuItem((was as Number) < 0 ? "Change warm-up set" : "Change last set", did.length() > 0 ? did : "Add your reps", :last, null);
        }
        // straight after a set, what you did is the likeliest thing to put right: START twice
        if (last != null && gym.phase == PH_REST) { m.addItem(last); }
        if (end) { m.addItem(new WatchUi.MenuItem("Save", null, :save, null)); }
        else { m.addItem(new WatchUi.MenuItem(pausing ? "Resume" : "Back", null, :resume, null)); }
        if (gym.phase == PH_SET && gym.canChange(gym.at)) { m.addItem(new WatchUi.MenuItem("Change this set", gym.what(gym.at), :this, null)); }
        if (last != null && gym.phase != PH_REST) { m.addItem(last); }
        if (gym.nextWarm() != null) { m.addItem(new WatchUi.MenuItem("Activity screen", "Time and heart rate", :plain, null)); }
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
    function onPreviousPage() as Boolean {
        if (_v.gym.phase == PH_END) { return true; }
        if (_v.onPlain() || !_v.gym.logWarm()) { _v.flip(); }
        WatchUi.requestUpdate();
        return true;
    }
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
            if (t.getCoordinates()[1] > System.getDeviceSettings().screenHeight * 0.75 && _v.gym.canChange(_v.gym.lastSet())) { _v.change(_v.gym.lastSet()); }
            else { _v.gym.moreRest(); WatchUi.requestUpdate(); }
        }
        // the warm-up button drawn on the set screen
        else if (!_v.onPlain() && _v.gym.nextWarm() != null && t.getCoordinates()[1] > System.getDeviceSettings().screenHeight * 0.6 && t.getCoordinates()[1] < System.getDeviceSettings().screenHeight * 0.76) {
            _v.gym.logWarm();
            WatchUi.requestUpdate();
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
        close();
        if (id == :program) { _v.program(); }
        else if (id == :plain) { _v.flip(); }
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
        UI.begin(dc, 0);
        UI.text(dc, 130, 40, 18, true, _n, UI.ORANGE, UI.MID, 0);
        var s = [24, 20, 17], t = null, f = UI.font(17, false, false);
        for (var i = 0; i < 3 && t == null; i++) { f = UI.font(s[i] as Number, false, false); t = Graphics.fitTextToArea(_t, f, UI.px(192), UI.px(146), i == 2); }
        dc.setColor(UI.WHITE, Graphics.COLOR_TRANSPARENT);
        if (t != null) { dc.drawText(UI.x(130), UI.px(138), f, t, UI.MID); }
    }
}

// ---------- saved: what you did, and whether the Forge has it ----------
class SDSaved extends WatchUi.View {
    private var _v as SDGymView;
    private var _t as Array;
    private var _s as Number;
    function initialize(v as SDGymView, sec as Number) { View.initialize(); _v = v; _s = sec; _t = v.gym.totals(); }
    function onUpdate(dc as Graphics.Dc) as Void {
        UI.begin(dc, 0);
        var out = SDOut.waiting(_v.gym.id());
        _v.summary(dc, "Saved", _s, _t);
        UI.text(dc, 130, 215, 17, false, !out ? "In the Forge" : System.getDeviceSettings().phoneConnected ? "Sending..." : "Sends near your phone", out ? UI.GRAY : UI.GREEN, UI.MID, 0);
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
            // straight to the number the plan asked for, when there was none to start from
            var goal = numberOf(g.exOf(_i)[E_GOAL] as String)[0] as String, aim = goal.toNumber();
            r = r == 0 && way > 0 ? (aim != null && aim > 0 ? aim : 8) : r + way;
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

    private function number(dc as Graphics.Dc, cx as Number, label as String, s as String, on as Boolean) as Void {
        UI.stat(dc, cx, 128, 64, s, label, on ? UI.ORANGE : UI.GRAY, both() ? 100 : 170);
        if (on) {
            UI.icon(dc, cx, 86, 9, :up, UI.ORANGE);
            UI.icon(dc, cx, 188, 9, :down, UI.ORANGE);
        }
    }
    function onUpdate(dc as Graphics.Dc) as Void {
        var g = _v.gym, e = g.exOf(_i), rest = g.phase == PH_REST, n = e[E_SETS] as Number, unit = (e[E_UNIT] as String).toUpper();
        UI.begin(dc, 0);
        // a rest keeps counting down up here
        if (rest) { UI.ring(dc, g.restPart(), 5, g.restLeft() <= 10 ? UI.ORANGE : UI.BLUE); }
        UI.text(dc, 130, 32, 17, true, rest ? "REST " + clockOf(g.restLeft()) : _i < 0 ? "WARM-UP" : n > 1 ? "SET " + g.setOf(_i) + " OF " + n : "CHANGE", rest ? UI.BLUE : UI.GRAY, UI.MID, 0);
        UI.text(dc, 130, 57, 24, true, e[E_NAME] as String, UI.WHITE, UI.MID, 0);
        if (both()) {
            number(dc, 74, "REPS", g.reps(_i).toString(), !_onKg);
            number(dc, 184, unit, kgOf(g.kg(_i)), _onKg);
        } else if (_onKg) { number(dc, 130, unit, kgOf(g.kg(_i)), true); }
        else { number(dc, 130, "REPS", g.reps(_i).toString(), true); }
        UI.text(dc, 130, 219, 16, false, both() && !_onKg ? "START for " + e[E_UNIT] : "START to save", UI.GRAY, UI.MID, 0);
        UI.button(dc, 30, UI.ORANGE, both() && !_onKg ? :next : :check, 7);
        UI.button(dc, 330, UI.GREEN, :check, 7);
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
