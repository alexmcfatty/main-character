import Toybox.Activity;
import Toybox.Application;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;
import Toybox.WatchUi;

// One full screen for runs and rides, inside the watch's own activity, so its GPS, training load and records all still work.
// It shows the step you're on, how much is left, your pace against the target, and what comes next.
// Add it once: hold UP in Run > Run Settings > Data Screens > Add New > Custom Data > 1 field > Connect IQ > SD Coach.
// With no workout loaded it's a plain pace, distance, time and heart rate screen.

class SDCoach extends Application.AppBase {
    function initialize() { AppBase.initialize(); }
    function getInitialView() as [WatchUi.Views] or [WatchUi.Views, WatchUi.InputDelegates] { return [new SDCoachField()]; }
}

class SDCoachField extends WatchUi.DataField {
    private var _d0 as Float = 0.0;            // distance and time when this step began
    private var _t0 as Number = 0;
    private var _dist as Float = 0.0;
    private var _time as Number = 0;           // ms
    private var _speed as Float = 0.0;
    private var _hr as Number or Null = null;
    private var _watts as Number or Null = null;
    private var _ride as Boolean = false;
    private var _step as Activity.WorkoutStepInfo or Null = null;
    private var _next as Activity.WorkoutStepInfo or Null = null;

    function initialize() { DataField.initialize(); }

    function compute(i as Activity.Info) as Void {
        _dist = i.elapsedDistance != null ? i.elapsedDistance as Float : 0.0;
        _time = i.timerTime != null ? i.timerTime as Number : 0;
        // smoothed, because second by second pace jumps about too much to follow
        var s = i.currentSpeed != null ? i.currentSpeed as Float : 0.0;
        _speed = _speed < 0.5 || s < 0.5 ? s : _speed * 0.7 + s * 0.3;
        _hr = i.currentHeartRate;
        _watts = i has :currentPower ? i.currentPower : null;
        if (Activity has :getCurrentWorkoutStep) {
            _step = Activity.getCurrentWorkoutStep();
            _next = Activity.getNextWorkoutStep();
        }
        if (Activity has :getProfileInfo) {
            var p = Activity.getProfileInfo();
            _ride = p != null && p.sport == Activity.SPORT_CYCLING;
        }
    }
    private function mark() as Void {
        var i = Activity.getActivityInfo();
        _d0 = i != null && i.elapsedDistance != null ? i.elapsedDistance as Float : _dist;
        _t0 = i != null && i.timerTime != null ? i.timerTime as Number : _time;
    }
    function onWorkoutStarted() as Void { mark(); }
    function onWorkoutStepComplete() as Void { mark(); }
    function onTimerReset() as Void { _d0 = 0.0; _t0 = 0; _speed = 0.0; }

    // ---------- words ----------
    private function clock(sec as Number) as String {
        if (sec < 0) { sec = 0; }
        return sec >= 3600 ? (sec / 3600) + ":" + ((sec / 60) % 60).format("%02d") + ":" + (sec % 60).format("%02d") : (sec / 60) + ":" + (sec % 60).format("%02d");
    }
    private function pace(v as Float) as String { return v < 0.6 ? "--" : clock(Math.round(1000.0 / v).toNumber()); }
    private function far(m as Float) as String { return m < 0 ? "0 m" : m >= 1000 ? (m / 1000).format("%.2f") + " km" : m.format("%d") + " m"; }
    // the step itself, whether or not it's inside a set
    private function part(x as Activity.WorkoutStepInfo) as Activity.WorkoutStep or Null {
        var s = x.step;
        if (s instanceof Activity.WorkoutIntervalStep) {
            return x.intensity == Activity.WORKOUT_INTENSITY_REST || x.intensity == Activity.WORKOUT_INTENSITY_RECOVERY ? s.restStep : s.activeStep;
        }
        return s as Activity.WorkoutStep or Null;
    }
    private function name(x as Activity.WorkoutStepInfo) as String {
        if (x.name != null && x.name.length() > 0) { return x.name; }
        var k = x.intensity;
        return k == Activity.WORKOUT_INTENSITY_WARMUP ? "Warm up" : k == Activity.WORKOUT_INTENSITY_COOLDOWN ? "Cool down" : k == Activity.WORKOUT_INTENSITY_REST || k == Activity.WORKOUT_INTENSITY_RECOVERY ? "Recover" : "Go";
    }
    private function size(p as Activity.WorkoutStep or Null) as String {
        if (p == null || p.durationValue == null) { return ""; }
        if (p.durationType == Activity.WORKOUT_STEP_DURATION_TIME) { return clock((p.durationValue as Numeric).toNumber()); }
        if (p.durationType == Activity.WORKOUT_STEP_DURATION_DISTANCE) { return far((p.durationValue as Numeric).toFloat()); }
        return "";
    }
    // "HR under 157" in the step's note: 157
    private function capOf(s as String) as Number or Null {
        var i = s.find("HR under ");
        return i == null ? null : (s.substring(i + 9, i + 12) as String).toNumber();
    }
    // the target as [low, high, now, words], higher meaning faster or harder. Null when the step has none
    private function aim(p as Activity.WorkoutStep or Null) as Array or Null {
        if (p == null || p.targetValueLow == null || p.targetValueHigh == null) { return null; }
        var a = (p.targetValueLow as Numeric).toFloat(), b = (p.targetValueHigh as Numeric).toFloat();
        if (a <= 0 || b <= 0) { return null; }
        if (p.targetType == Activity.WORKOUT_STEP_TARGET_SPEED) {
            if (a > 50) { a /= 1000; b /= 1000; }          // a workout file counts in mm/s
            return [a, b, _speed, _ride ? (a * 3.6).format("%.0f") + "-" + (b * 3.6).format("%.0f") + " km/h" : pace(b) + "-" + pace(a)];
        }
        // over 1000 is watts plus 1000. Below that it's a share of FTP, which a data field can't read
        if (p.targetType == Activity.WORKOUT_STEP_TARGET_POWER && _watts != null && a > 1000) {
            return [a - 1000, b - 1000, (_watts as Number).toFloat(), (a - 1000).format("%d") + "-" + (b - 1000).format("%d") + " W"];
        }
        return null;
    }

    // ---------- drawing ----------
    // the colour of a word on black, or its darker twin when the watch is set to a white background
    private function tone(c as Number, dark as Boolean) as Number {
        if (dark) { return c; }
        return c == UI.WHITE ? 0x000000 : c == UI.GRAY ? UI.DIM : c == UI.GREEN ? 0x00AA00 : c == UI.BLUE ? 0x0055AA : c == UI.ORANGE ? 0xAA5500 : c;
    }
    private function big(dc as Graphics.Dc, y as Number, size as Number, s as String, color as Number) as Void { UI.text(dc, 130, y, size, true, s, color, UI.MID, 0); }
    private function two(dc as Graphics.Dc, y as Number, a as String, an as String, ac as Number, b as String, bn as String, bc as Number, dim as Number) as Void {
        UI.text(dc, 80, y, 38, true, a, ac, UI.MID, UI.px(94));
        UI.text(dc, 80, y + 26, 15, false, an, dim, UI.MID, UI.px(90));
        UI.text(dc, 180, y, 38, true, b, bc, UI.MID, UI.px(94));
        UI.text(dc, 180, y + 26, 15, false, bn, dim, UI.MID, UI.px(90));
    }

    function onUpdate(dc as Graphics.Dc) as Void {
        var bg = getBackgroundColor(), dark = bg == Graphics.COLOR_BLACK, ink = tone(UI.WHITE, dark), dim = tone(UI.GRAY, dark);
        var hr = _hr != null ? (_hr as Number).toString() : "--", now = _ride ? (_speed * 3.6).format("%.1f") : pace(_speed), nowName = _ride ? "KM/H" : "PACE /KM", x = _step;
        // squeezed in with other fields: just the one number, in the watch's own type
        if (dc.getHeight() < 180) {
            dc.setColor(ink, bg);
            dc.clear();
            var s = x != null ? left(part(x)) : now, w = dc.getWidth(), h = dc.getHeight();
            dc.setColor(dim, Graphics.COLOR_TRANSPARENT);
            dc.drawText(w / 2, h * 22 / 100, Graphics.FONT_XTINY, x != null ? name(x) : nowName, UI.MID);
            dc.setColor(ink, Graphics.COLOR_TRANSPARENT);
            dc.drawText(w / 2, h * 62 / 100, dc.getTextWidthInPixels(s, Graphics.FONT_LARGE) < w - 8 ? Graphics.FONT_LARGE : Graphics.FONT_SMALL, s, UI.MID);
            return;
        }
        UI.begin(dc, bg);
        if (x == null) {
            UI.text(dc, 130, 34, 20, false, clock(_time / 1000), dim, UI.MID, 0);
            big(dc, 88, 74, now, ink);
            UI.text(dc, 130, 131, 15, false, nowName, dim, UI.MID, 0);
            two(dc, 172, (_dist / 1000).format("%.2f"), "KM", ink, hr, "HEART", ink, dim);
            return;
        }
        var note = x.notes != null ? x.notes as String : "", cap = capOf(note), over = cap != null && _hr != null && (_hr as Number) > (cap as Number), gentle = note.toLower().find("easy") != null;
        var p = part(x), t = aim(p), k = x.intensity, easy = k == Activity.WORKOUT_INTENSITY_REST || k == Activity.WORKOUT_INTENSITY_RECOVERY, head = name(x), s = x.step, c = ink, main = tone(easy ? UI.BLUE : UI.ORANGE, dark);
        if (s instanceof Activity.WorkoutIntervalStep && s.repetitionNumber != null) { head = head + " " + s.repetitionNumber; }
        UI.ring(dc, share(p), 8, main);
        UI.text(dc, 130, 34, 22, true, head, main, UI.MID, 0);
        big(dc, 78, 62, left(p), ink);
        if (t != null) {
            var say = "On pace", v = t[2] as Float;
            c = tone(UI.GREEN, dark);
            if (v < (t[0] as Float) * 0.985) {
                // on an easy run slower is fine
                if (gentle) { say = "Easy, good"; } else { say = "Speed up"; c = main; }
            }
            else if (v > (t[1] as Float) * 1.015) { say = "Ease off"; c = UI.RED; }
            // "HR under 157" in the plan comes before pace
            if (over) { c = UI.RED; }
            UI.text(dc, 130, 121, 20, true, over ? "Ease off, HR under " + cap : say + "  " + t[3], c, UI.MID, 0);
        } else if (over) { UI.text(dc, 130, 121, 20, true, "Ease off, HR under " + cap, UI.RED, UI.MID, 0); }
        else if (note.length() > 0) { UI.text(dc, 130, 121, 17, false, note, dim, UI.MID, 0); }
        two(dc, 157, now, nowName, c, hr, "HEART", over ? UI.RED : ink, dim);
        var n = _next;
        UI.text(dc, 130, 212, 18, false, n != null ? "Next  " + name(n) + " " + size(part(n)) : "Last one", dim, UI.MID, 0);
    }
    // how much of this step is still to go, for the ring. An open step has no end, so its ring stays full
    private function share(p as Activity.WorkoutStep or Null) as Float {
        if (p == null || p.durationValue == null) { return 1.0; }
        var all = (p.durationValue as Numeric).toFloat(), gone = p.durationType == Activity.WORKOUT_STEP_DURATION_TIME ? (_time - _t0) / 1000.0 : p.durationType == Activity.WORKOUT_STEP_DURATION_DISTANCE ? _dist - _d0 : 0.0;
        if (all <= 0) { return 1.0; }
        var r = 1.0 - gone / all;
        return r < 0 ? 0.0 : r > 1 ? 1.0 : r;
    }
    // what's left of this step. An open step has no end, so it counts up until LAP
    private function left(p as Activity.WorkoutStep or Null) as String {
        var gone = (_time - _t0) / 1000;
        if (p != null && p.durationValue != null) {
            if (p.durationType == Activity.WORKOUT_STEP_DURATION_TIME) { return clock((p.durationValue as Numeric).toNumber() - gone); }
            if (p.durationType == Activity.WORKOUT_STEP_DURATION_DISTANCE) {
                var m = (p.durationValue as Numeric).toFloat() - (_dist - _d0);
                return m < 0 ? "0 m" : m >= 1000 ? (m / 1000).format("%.2f") + " km" : m.format("%d") + " m";
            }
        }
        return clock(gone);
    }
}
