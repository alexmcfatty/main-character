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

const GREEN = 0x55FF55;
const ORANGE = 0xFFAA00;
const BLUE = 0x00AAFF;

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
    private function text(dc as Graphics.Dc, y as Numeric, fonts as Array, s as String, color as Number) as Void {
        if (s.length() == 0) { return; }
        var h = dc.getHeight(), w = dc.getWidth(), r = h / 2.0, dy = y * h / 100.0 - r, round = w == h, room = round ? 2 * Math.sqrt(r * r - dy * dy) - 24 : w - 8, f = fonts[fonts.size() - 1];
        for (var i = 0; i < fonts.size(); i++) { if (dc.getTextWidthInPixels(s, fonts[i] as Graphics.FontDefinition) <= room) { f = fonts[i]; break; } }
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(w / 2, y * h / 100, f as Graphics.FontDefinition, s, Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
    }
    private function pair(dc as Graphics.Dc, y as Number, a as String, an as String, ac as Number, b as String, bn as String, bc as Number, dim as Number) as Void {
        var w = dc.getWidth(), h = dc.getHeight(), j = Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER;
        dc.setColor(dim, Graphics.COLOR_TRANSPARENT);
        dc.drawText(w * 30 / 100, y * h / 100, Graphics.FONT_XTINY, an, j);
        dc.drawText(w * 70 / 100, y * h / 100, Graphics.FONT_XTINY, bn, j);
        dc.setColor(ac, Graphics.COLOR_TRANSPARENT);
        dc.drawText(w * 30 / 100, (y + 11) * h / 100, Graphics.FONT_MEDIUM, a, j);
        dc.setColor(bc, Graphics.COLOR_TRANSPARENT);
        dc.drawText(w * 70 / 100, (y + 11) * h / 100, Graphics.FONT_MEDIUM, b, j);
    }

    function onUpdate(dc as Graphics.Dc) as Void {
        var bg = getBackgroundColor(), dark = bg == Graphics.COLOR_BLACK, ink = dark ? Graphics.COLOR_WHITE : Graphics.COLOR_BLACK, dim = dark ? Graphics.COLOR_LT_GRAY : Graphics.COLOR_DK_GRAY;
        dc.setColor(ink, bg);
        dc.clear();
        if (dc has :setAntiAlias) { dc.setAntiAlias(true); }
        var small = [Graphics.FONT_XTINY], mid = [Graphics.FONT_SMALL, Graphics.FONT_TINY, Graphics.FONT_XTINY], num = [Graphics.FONT_NUMBER_MEDIUM, Graphics.FONT_NUMBER_MILD, Graphics.FONT_LARGE, Graphics.FONT_MEDIUM], word = [Graphics.FONT_LARGE, Graphics.FONT_MEDIUM];  // the number fonts have digits only, no letters or dashes
        var hr = _hr != null ? (_hr as Number).toString() : "--", now = _ride ? (_speed * 3.6).format("%.1f") : pace(_speed), nowName = _ride ? "KM/H" : "PACE", x = _step;
        // squeezed in with other fields: just the one number
        if (dc.getHeight() < 180) {
            var s = x != null ? left(part(x)) : now;
            text(dc, 24, small, x != null ? name(x) : nowName, dim);
            text(dc, 62, plain(s) ? num : word, s, ink);
            return;
        }
        if (x == null) {
            text(dc, 13, small, clock(_time / 1000), dim);
            text(dc, 25, small, nowName, dim);
            text(dc, 41, plain(now) ? num : word, now, ink);
            pair(dc, 60, far(_dist), "DISTANCE", ink, hr, "HEART", ink, dim);
            return;
        }
        var note = x.notes != null ? x.notes as String : "", cap = capOf(note), over = cap != null && _hr != null && (_hr as Number) > (cap as Number), hot = ink, gentle = note.toLower().find("easy") != null;
        var p = part(x), t = aim(p), k = x.intensity, easy = k == Activity.WORKOUT_INTENSITY_REST || k == Activity.WORKOUT_INTENSITY_RECOVERY, head = name(x), s = x.step, c = ink;
        if (s instanceof Activity.WorkoutIntervalStep && s.repetitionNumber != null) { head = head + " " + s.repetitionNumber; }
        text(dc, 14, mid, head, easy ? (dark ? BLUE : 0x0055AA) : (dark ? ORANGE : 0xAA5500));
        text(dc, 32, plain(left(p)) ? num : word, left(p), ink);
        if (t != null) {
            var say = "On pace", v = t[2] as Float;
            c = dark ? GREEN : 0x00AA00;
            if (v < (t[0] as Float) * 0.985) {
                // on an easy run slower is fine
                if (gentle) { say = "Easy, good"; } else { say = "Speed up"; c = dark ? ORANGE : 0xAA5500; }
            }
            else if (v > (t[1] as Float) * 1.015) { say = "Ease off"; c = 0xFF0000; }
            // "HR under 157" in the plan comes before pace
            if (over) { c = 0xFF0000; }
            text(dc, 47, small, over ? "Ease off, HR under " + cap : say + "  " + t[3], c);
        } else if (over) { text(dc, 47, small, "Ease off, HR under " + cap, 0xFF0000); }
        else if (note.length() > 0) { text(dc, 47, small, cut(dc, note), dim); }
        if (over) { hot = 0xFF0000; }
        pair(dc, 58, now, nowName, c, hr, "HEART", hot, dim);
        var n = _next;
        text(dc, 83, small, "NEXT", dim);
        text(dc, 91, small, n != null ? (name(n) + " " + size(part(n))) : "Finish", ink);
    }
    private function plain(s as String) as Boolean { return s.find("m") == null && s.find("-") == null; }
    private function cut(dc as Graphics.Dc, s as String) as String {
        while (s.length() > 4 && dc.getTextWidthInPixels(s, Graphics.FONT_XTINY) > dc.getWidth() - 30) { s = s.substring(0, s.length() - 1) as String; }
        return s;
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
