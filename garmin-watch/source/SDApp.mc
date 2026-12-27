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

// Stay Delusional on the wrist: shows the next week's planned sessions and hands the chosen one to the watch's own activity
// (Run, Bike, Bike Indoor, Pool Swim, Strength). Everything it says about a session comes from the server, so new kinds of
// session don't need a new version of this app.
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
    private var _runs as Array = [];      // [{"i" id, "w" when, "h" headline, "n" name, "k" sport, "o" its colour, "p" what START does, "b" where to look if it can't be opened, "c" choices}]
    private var _at as Number = 0;        // the run on screen
    private var _code as String or Null = null;
    private var _msg as String = "Loading...";
    private var _busy as Boolean = false;
    private var _timer as Timer.Timer or Null = null;
    private var _polls as Number = 0;
    private var _pick as Number = 0;      // the choice being loaded
    private var _again as Boolean = false; // already made room once for this download
    private var _had as Array = [];       // workouts on the watch before a download
    private var _want as Number or Null = null;
    private var _failed as Boolean = false;  // the last run didn't load

    function initialize() {
        View.initialize();
        var l = Application.Storage.getValue("runs");
        if (l instanceof Array) { _runs = l; _msg = ""; }
    }

    function onShow() as Void {
        var w = _want;
        if (w != null) { _want = null; load(w); return; }
        refresh();
    }
    // picked from the menu: load it once this screen is back
    function choose(choice as Number) as Void { _want = choice; }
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
        if (r["o"] instanceof Number) { Y = r["o"] as Number; }  // each sport has its own colour, from the server
        var pic = icon(dc, r["k"], Y);
        line(dc, pic ? 29 : 20, small, r["w"] as String, Y);
        line(dc, pic ? 46 : 42, big, r["h"] as String, W);
        line(dc, pic ? 63 : 60, mid, r["n"] as String, G);
        line(dc, 80, small, _msg.length() > 0 ? _msg : (r["p"] instanceof String ? r["p"] as String : "START to begin"), _msg.length() > 0 ? W : Y);
        // which run of the week this is, down the left edge
        if (_runs.size() > 1) {
            var h = dc.getHeight(), n = _runs.size(), gap = h / 20.0;
            if (gap * n > h * 0.42) { gap = h * 0.42 / n; }
            for (var i = 0; i < n; i++) {
                dc.setColor(i == _at ? Y : Graphics.COLOR_DK_GRAY, Graphics.COLOR_TRANSPARENT);
                dc.fillCircle(12, h / 2 + (i - (n - 1) / 2.0) * gap, i == _at ? 4 : (n > 9 ? 2 : 3));
            }
        }
    }

    // ---------- the sport's symbol, drawn so it's sharp on every screen size and takes the sport's colour ----------
    private function path(dc as Graphics.Dc, p as Array, pen as Float) as Void {
        var u = dc.getHeight() * 0.0078, x = dc.getWidth() / 2, y = dc.getHeight() * 0.148;
        dc.setPenWidth(Math.round(pen * u).toNumber() > 1 ? Math.round(pen * u).toNumber() : 1);
        for (var i = 0; i + 3 < p.size(); i += 2) {
            dc.drawLine(x + p[i] * u, y + p[i + 1] * u, x + p[i + 2] * u, y + p[i + 3] * u);
            if (i > 0) { dc.fillCircle(x + p[i] * u, y + p[i + 1] * u, pen * u / 2); }  // round the corner
        }
    }
    private function dot(dc as Graphics.Dc, cx as Numeric, cy as Numeric, r as Numeric, ring as Boolean) as Void {
        var u = dc.getHeight() * 0.0078, x = dc.getWidth() / 2 + cx * u, y = dc.getHeight() * 0.148 + cy * u;
        if (ring) { dc.setPenWidth(Math.round(1.6 * u).toNumber()); dc.drawCircle(x, y, r * u); } else { dc.fillCircle(x, y, r * u); }
    }
    private function icon(dc as Graphics.Dc, k as Object or Null, color as Number) as Boolean {
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        if (dc has :setAntiAlias) { dc.setAntiAlias(true); }
        if ("run".equals(k)) {
            dot(dc, 3.6, -8, 2.3, false);
            path(dc, [1.6, -4.6, -0.8, 1.4], 3.2);
            path(dc, [1.6, -4.4, 4.6, -1.2, 8, -2.6], 1.9);
            path(dc, [1.6, -4.4, -3.6, -4.4, -5.6, -1], 1.9);
            path(dc, [-0.8, 1.2, 3.6, 3.8, 2.4, 9.4], 2.2);
            path(dc, [-0.8, 1.2, -3, 5.8, -8.6, 5.6], 2.2);
        } else if ("ride".equals(k)) {
            dot(dc, -6.4, 3.4, 4.4, true);
            dot(dc, 6.4, 3.4, 4.4, true);
            path(dc, [-6.4, 3.4, -2.6, -3.2, 4.2, -3.2, 0, 3.4, -6.4, 3.4], 1.5);
            path(dc, [0, 3.4, -3.2, -5.6], 1.5);
            path(dc, [-5.2, -5.8, -1.4, -5.8], 1.8);
            path(dc, [6.4, 3.4, 3.4, -6.4, 6.8, -6.4], 1.5);
        } else if ("swim".equals(k)) {
            dot(dc, 6.2, -2.4, 2.4, false);
            path(dc, [-7.6, 1.6, 1.8, -1.6, -2.2, -6.6, 3.4, -7.4], 2.4);
            path(dc, [-10, 5.4, -7.5, 4, -5, 5.4, -2.5, 4, 0, 5.4, 2.5, 4, 5, 5.4, 7.5, 4, 10, 5.4], 1.5);
            path(dc, [-10, 9, -7.5, 7.6, -5, 9, -2.5, 7.6, 0, 9, 2.5, 7.6, 5, 9, 7.5, 7.6, 10, 9], 1.5);
        } else if ("gym".equals(k)) {
            path(dc, [-10.6, 0, 10.6, 0], 1.9);
            path(dc, [-5.2, -6, -5.2, 6], 2.8);
            path(dc, [5.2, -6, 5.2, 6], 2.8);
            path(dc, [-8.4, -3.8, -8.4, 3.8], 2.2);
            path(dc, [8.4, -3.8, 8.4, 3.8], 2.2);
        } else { return false; }
        return true;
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
        get({ "a" => "list", "r" => "0.3.0", "d" => d.year.format("%04d") + "-" + (d.month as Number).format("%02d") + "-" + d.day.format("%02d") },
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
        say(_runs.size() > 0 ? "" : "Nothing planned\nthis week");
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
        // outside or indoors? 25 m or 50 m pool? Ask before loading
        var r = _runs[_at] as Dictionary, c = r["c"];
        if (c instanceof Array && c.size() > 1) {
            var m = new WatchUi.Menu2({ :title => r["n"] as String });
            for (var i = 0; i < c.size(); i++) { m.addItem(new WatchUi.MenuItem(c[i] as String, null, i, null)); }
            WatchUi.pushView(m, new SDChoice(self), WatchUi.SLIDE_LEFT);
            return;
        }
        load(0);
    }

    function load(choice as Number) as Void {
        if (_busy || _runs.size() == 0) { return; }
        _pick = choice;
        _again = false;
        fetch();
    }
    private function fetch() as Void {
        _busy = true;
        _had = ids();
        say("Loading...");
        get({ "a" => "fit", "i" => (_runs[_at] as Dictionary)["i"], "v" => _pick }, Communications.HTTP_RESPONSE_CONTENT_TYPE_FIT, method(:onRun));
    }

    function onRun(code as Number, data as Dictionary or String or PersistedContent.Iterator or Null) as Void {
        _busy = false;
        if (code == 200) {
            var run = data instanceof PersistedContent.Iterator ? data.next() as PersistedContent.Workout or Null : null;
            if (run == null) { run = added(); }
            if (run != null) { keep(run); open(run); return; }
            if (full()) { makeRoom(); return; }
            // saved, but this watch won't let an app open that kind of session: say where it is
            var b = (_runs[_at] as Dictionary)["b"];
            say(b instanceof String ? b : "Look in Workouts");
            return;
        }
        if (code == Communications.STORAGE_FULL) { makeRoom(); return; }
        if (openSaved(code == 404 ? "Plan changed" : "Didn't load (" + code + ")")) { return; }
        // the plan may have moved, or the watch may have been unlinked: check, but leave the message up
        _failed = true;
        refresh();
    }

    // A Fenix 7 holds about 25 workouts, counting every sport, Garmin's own and other apps'. Close to that, new ones don't save.
    private function full() as Boolean {
        var it = PersistedContent.getWorkouts(), n = 0;
        while (it.next() != null) { n++; }
        return n >= 24;
    }
    // give up our own saved sessions first, then try once more
    private function makeRoom() as Void {
        if (!_again && ids().size() > 0) {
            _again = true;
            Application.Storage.deleteValue("kept");
            clear([]);
            fetch();
            return;
        }
        say("Full: delete a workout");
    }

    private function ids() as Array {
        var it = PersistedContent.getAppWorkouts(), a = [], w = it.next() as PersistedContent.Workout or Null;
        while (w != null) { a.add(w.getId()); w = it.next() as PersistedContent.Workout or Null; }
        return a;
    }
    // some watches save a workout without handing it back: it's the one that wasn't there before
    private function added() as PersistedContent.Workout or Null {
        var it = PersistedContent.getAppWorkouts(), w = it.next() as PersistedContent.Workout or Null;
        while (w != null) {
            if (_had.indexOf(w.getId()) < 0) { return w; }
            w = it.next() as PersistedContent.Workout or Null;
        }
        return null;
    }

    // Which workout on the watch is which session: {session id => [workout id, headline, when saved]}. Watches cut long names short, so names can't be trusted.
    private function kept() as Dictionary {
        var k = Application.Storage.getValue("kept");
        return k instanceof Dictionary ? k as Dictionary : {};
    }

    // The last 7 loaded stay on the watch while they're in the plan, for when the phone isn't there. No more than that: the watch only holds about 25
    private function keep(run as PersistedContent.Workout) as Void {
        var was = kept(), now = {}, r = _runs[_at] as Dictionary, stay = [run.getId()] as Array;
        now[r["i"]] = [run.getId(), r["h"], Time.now().value()];
        for (var n = 0; n < 6; n++) {
            var best = null, id = null;
            for (var i = 0; i < _runs.size(); i++) {
                var x = _runs[i] as Dictionary, k = was[x["i"]] as Array or Null;
                if (k != null && k.size() == 3 && now[x["i"]] == null && k[1].equals(x["h"]) && (best == null || (k[2] as Number) > (best[2] as Number))) { best = k; id = x["i"]; }
            }
            if (best != null) { now[id] = best; stay.add(best[0]); }
        }
        Application.Storage.setValue("kept", now as Dictionary<Application.PropertyKeyType, Application.PropertyValueType>);
        clear(stay);
    }
    // remove our workouts from the watch, except these. Ones from Garmin or other apps are never touched
    private function clear(stay as Array) as Void {
        var it = PersistedContent.getAppWorkouts(), old = [], w = it.next() as PersistedContent.Workout or Null;
        while (w != null) {
            if (stay.indexOf(w.getId()) < 0) { old.add(w); }
            w = it.next() as PersistedContent.Workout or Null;
        }
        for (var i = 0; i < old.size(); i++) {
            try { (old[i] as PersistedContent.Workout).remove(); } catch (e) {}
        }
    }

    // no signal: use the copy already on the watch, but only if it's the session on screen
    private function openSaved(otherwise as String) as Boolean {
        var r = _runs[_at] as Dictionary, k = kept()[r["i"]];
        if (k != null && k[1].equals(r["h"])) {
            var it = PersistedContent.getAppWorkouts(), w = it.next() as PersistedContent.Workout or Null;
            while (w != null) {
                if (w.getId() == k[0]) { open(w); return true; }
                w = it.next() as PersistedContent.Workout or Null;
            }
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

class SDChoice extends WatchUi.Menu2InputDelegate {
    private var _view as SDView;
    function initialize(v as SDView) { Menu2InputDelegate.initialize(); _view = v; }
    function onSelect(item as WatchUi.MenuItem) as Void {
        _view.choose(item.getId() as Number);
        WatchUi.popView(WatchUi.SLIDE_RIGHT);
    }
}

class SDDelegate extends WatchUi.BehaviorDelegate {
    private var _view as SDView;
    function initialize(v as SDView) { BehaviorDelegate.initialize(); _view = v; }
    function onSelect() as Boolean { _view.start(); return true; }
    function onNextPage() as Boolean { _view.move(1); return true; }
    function onPreviousPage() as Boolean { _view.move(-1); return true; }
}
