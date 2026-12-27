import Toybox.Application;
import Toybox.Communications;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.PersistedContent;
import Toybox.System;
import Toybox.Time;
import Toybox.Timer;
import Toybox.WatchUi;

// Stay Delusional on the wrist: shows the next week's planned runs and hands the chosen one to the watch's own Run activity.
// First open: the watch asks the server for a secret and a short code. Typing the code into the app links the two.
// Server: supabase/functions/watch
const API = "https://dfqnzshyxxysrmofgsfq.supabase.co/functions/v1/watch";

class SDApp extends Application.AppBase {
    function initialize() { AppBase.initialize(); }
    function getInitialView() as [WatchUi.Views] or [WatchUi.Views, WatchUi.InputDelegates] {
        var v = new SDView();
        return [v, new SDDelegate(v)];
    }
}

class SDView extends WatchUi.View {
    private var _runs as Array = [];      // [{"i" id, "w" when, "h" headline, "n" name}]
    private var _at as Number = 0;        // the run on screen
    private var _code as String or Null = null;
    private var _msg as String = "Loading...";
    private var _busy as Boolean = false;
    private var _timer as Timer.Timer or Null = null;
    private var _polls as Number = 0;
    private var _failed as Boolean = false;  // the last run didn't load

    function initialize() {
        View.initialize();
        var l = Application.Storage.getValue("runs");
        if (l instanceof Array) { _runs = l; _msg = ""; }
    }

    function onShow() as Void { refresh(); }
    function onHide() as Void { stopPolling(); }

    // ---------- drawing ----------
    private function line(dc as Graphics.Dc, y as Number, fonts as Array, s as String, color as Number) as Void {
        var h = dc.getHeight(), r = h / 2.0, dy = y * h / 100 - r;
        var room = 2 * Math.sqrt(r * r - dy * dy) - 26, f = fonts[fonts.size() - 1];
        for (var i = 0; i < fonts.size(); i++) {
            if (dc.getTextWidthInPixels(s, fonts[i]) <= room) { f = fonts[i]; break; }
        }
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(dc.getWidth() / 2, y * h / 100, f, s, Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
    }

    function onUpdate(dc as Graphics.Dc) as Void {
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_BLACK);
        dc.clear();
        var big = [Graphics.FONT_LARGE, Graphics.FONT_MEDIUM, Graphics.FONT_SMALL, Graphics.FONT_TINY, Graphics.FONT_XTINY];
        var mid = [Graphics.FONT_SMALL, Graphics.FONT_TINY, Graphics.FONT_XTINY];
        var small = [Graphics.FONT_XTINY];
        var W = Graphics.COLOR_WHITE, Y = Graphics.COLOR_YELLOW, G = Graphics.COLOR_LT_GRAY;
        if (_code != null) {
            line(dc, 20, small, "LINK YOUR WATCH", Y);
            line(dc, 44, [Graphics.FONT_LARGE], (_code as String).substring(0, 3) + " " + (_code as String).substring(3, 6), W);
            line(dc, 65, small, "Type this in the app:", G);
            line(dc, 76, small, "Settings, Connections", G);
            return;
        }
        if (_runs.size() == 0) {
            line(dc, 22, small, "STAY DELUSIONAL", Y);
            var cut = _msg.find("\n");
            if (cut == null) { line(dc, 50, mid, _msg, W); return; }
            line(dc, 44, mid, _msg.substring(0, cut), W);
            line(dc, 58, mid, _msg.substring(cut + 1, _msg.length()), W);
            return;
        }
        var r = _runs[_at] as Dictionary;
        line(dc, 20, small, r["w"] as String, Y);
        line(dc, 42, big, r["h"] as String, W);
        line(dc, 60, mid, r["n"] as String, G);
        line(dc, 80, small, _msg.length() > 0 ? _msg : "START to run it", _msg.length() > 0 ? W : Y);
        // which run of the week this is, down the left edge
        if (_runs.size() > 1) {
            var h = dc.getHeight();
            for (var i = 0; i < _runs.size(); i++) {
                dc.setColor(i == _at ? Y : Graphics.COLOR_DK_GRAY, Graphics.COLOR_TRANSPARENT);
                dc.fillCircle(12, h / 2 + (2 * i - _runs.size() + 1) * h / 40, i == _at ? 4 : 3);
            }
        }
    }

    private function say(m as String) as Void { _msg = m; WatchUi.requestUpdate(); }

    // ---------- talking to the server ----------
    private function get(params as Dictionary, type as Communications.HttpResponseContentType, done as Method) as Void {
        var t = Application.Storage.getValue("token");
        Communications.makeWebRequest(API, params, {
            :method => Communications.HTTP_REQUEST_METHOD_GET,
            :headers => t instanceof String ? { "x-watch-token" => t } : {},
            :responseType => type
        }, done);
    }

    function refresh() as Void {
        if (_busy) { return; }
        if (!System.getDeviceSettings().phoneConnected) {
            if (_runs.size() == 0) { say("Connect your\nphone first"); }
            return;
        }
        _busy = true;
        if (Application.Storage.getValue("token") == null) {
            get({ "a" => "pair" }, Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON, method(:onPair));
            return;
        }
        var d = Time.Gregorian.info(Time.now(), Time.FORMAT_SHORT);
        get({ "a" => "list", "d" => d.year.format("%04d") + "-" + (d.month as Number).format("%02d") + "-" + d.day.format("%02d") },
            Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON, method(:onList));
    }

    function onPair(code as Number, data as Dictionary or String or PersistedContent.Iterator or Null) as Void {
        _busy = false;
        if (code == 200 && data instanceof Dictionary && data["t"] instanceof String && data["c"] instanceof String) {
            Application.Storage.setValue("token", data["t"] as String);
            Application.Storage.setValue("code", data["c"] as String);
            showCode(data["c"] as String);
            return;
        }
        say("Couldn't connect\nError " + code);
    }

    private function showCode(c as String) as Void {
        _code = c;
        if (_timer == null) {
            _polls = 0;
            _timer = new Timer.Timer();
            (_timer as Timer.Timer).start(method(:onPoll), 5000, true);
        }
        WatchUi.requestUpdate();
    }
    private function stopPolling() as Void {
        if (_timer != null) { (_timer as Timer.Timer).stop(); _timer = null; }
    }
    // the code lasts 10 minutes: stop asking a little after that, so a forgotten screen doesn't drain the battery
    function onPoll() as Void {
        _polls++;
        if (_polls > 130) { stopPolling(); _code = null; say("Press START\nfor a new code"); return; }
        refresh();
    }

    function onList(code as Number, data as Dictionary or String or PersistedContent.Iterator or Null) as Void {
        _busy = false;
        if (code != 200 || !(data instanceof Dictionary)) {
            if (_runs.size() == 0 && _code == null) { say("Couldn't connect\nError " + code); }
            return;
        }
        var s = data["s"];
        if ("wait".equals(s)) {
            var c = Application.Storage.getValue("code");
            if (c instanceof String) { showCode(c); return; }
            s = "new";
        }
        if ("new".equals(s)) {
            // not linked any more, or the code ran out: start again with a fresh one
            Application.Storage.deleteValue("token");
            Application.Storage.deleteValue("runs");
            _runs = []; _at = 0; _failed = false; _msg = "Loading...";
            refresh();
            return;
        }
        if (!"ok".equals(s) || !(data["l"] instanceof Array)) { return; }
        stopPolling();
        _code = null;
        Application.Storage.deleteValue("code");
        _runs = data["l"] as Array;
        if (_at >= _runs.size()) { _at = 0; }
        Application.Storage.setValue("runs", _runs as Array<Application.PropertyValueType>);
        if (_failed && _runs.size() > 0) { _failed = false; WatchUi.requestUpdate(); return; }
        _failed = false;
        say(_runs.size() > 0 ? "" : "No runs planned\nthis week");
    }

    // ---------- buttons ----------
    function move(by as Number) as Void {
        if (_runs.size() < 2 || _busy) { return; }
        _at = (_at + by + _runs.size()) % _runs.size();
        say("");
    }

    function start() as Void {
        if (_busy) { return; }
        if (_runs.size() == 0) { if (_code == null) { say("Loading..."); } refresh(); return; }
        if (!System.getDeviceSettings().phoneConnected) { openSaved("Connect your phone"); return; }
        _busy = true;
        say("Loading...");
        get({ "a" => "fit", "i" => (_runs[_at] as Dictionary)["i"] }, Communications.HTTP_RESPONSE_CONTENT_TYPE_FIT, method(:onRun));
    }

    function onRun(code as Number, data as Dictionary or String or PersistedContent.Iterator or Null) as Void {
        _busy = false;
        if (code == 200 && data instanceof PersistedContent.Iterator) {
            var run = data.next() as PersistedContent.Workout or Null;
            if (run != null) { tidy(run); open(run); return; }
        }
        if (openSaved(code == 404 ? "Plan changed" : "Didn't load (" + code + ")")) { return; }
        // the plan may have moved, or the watch may have been unlinked: check, but leave the message up
        _failed = true;
        refresh();
    }

    // only the newest run stays on the watch, so old ones don't fill the workout list
    private function tidy(keep as PersistedContent.Workout) as Void {
        var it = PersistedContent.getAppWorkouts(), old = [], w = it.next() as PersistedContent.Workout or Null;
        while (w != null) {
            if (w.getId() != keep.getId()) { old.add(w); }
            w = it.next() as PersistedContent.Workout or Null;
        }
        for (var i = 0; i < old.size(); i++) {
            try { (old[i] as PersistedContent.Workout).remove(); } catch (e) {}
        }
    }

    // no signal: use the copy already on the watch, but only if it's the run on screen
    private function openSaved(otherwise as String) as Boolean {
        var r = _runs[_at] as Dictionary, name = (r["n"] as String) + " " + (r["h"] as String);
        var it = PersistedContent.getAppWorkouts(), w = it.next() as PersistedContent.Workout or Null;
        while (w != null) {
            if (name.equals(w.getName())) { open(w); return true; }
            w = it.next() as PersistedContent.Workout or Null;
        }
        say(otherwise);
        return false;
    }

    private function open(run as PersistedContent.Workout) as Void {
        say("");
        try { System.exitTo(run.toIntent()); }
        catch (e) { say("Find it in Workouts"); }
    }
}

class SDDelegate extends WatchUi.BehaviorDelegate {
    private var _view as SDView;
    function initialize(v as SDView) { BehaviorDelegate.initialize(); _view = v; }
    function onSelect() as Boolean { _view.start(); return true; }
    function onNextPage() as Boolean { _view.move(1); return true; }
    function onPreviousPage() as Boolean { _view.move(-1); return true; }
}
