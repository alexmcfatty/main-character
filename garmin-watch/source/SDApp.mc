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

// Stay Delusional on the wrist: a screen per day, yesterday to 6 days ahead, with that day's planned sessions. Opens on today. It hands the chosen one to the watch's own activity
// (Run, Bike, Bike Indoor, Pool Swim). Gym sessions run here instead, on their own screens (SDGym.mc); hold UP on one for Garmin's Strength. Everything it says about a session comes from the server, so new kinds of
// session don't need a new version of this app.
// First open: the watch asks the server for a secret and a short code. Typing the code into the app links the two.
// Server: supabase/functions/watch
const API = "https://dfqnzshyxxysrmofgsfq.supabase.co/functions/v1/watch";

class SDApp extends Application.AppBase {
    var gym as SDGym or Null = null;      // the gym session being recorded
    var view as SDView or Null = null;
    function initialize() { AppBase.initialize(); }
    // a gym session was saved: send it to the Forge and mark it done
    function finished() as Void { if (view != null) { (view as SDView).finished(); } }
    // closed in the middle of a gym session: keep what was recorded
    function onStop(state as Dictionary or Null) as Void {
        if (gym != null) { try { (gym as SDGym).shut(); } catch (e) {} }
    }
    // today at a glance, in the watch's own list of glances
    (:glance)
    function getGlanceView() as [WatchUi.GlanceView] or [WatchUi.GlanceView, WatchUi.GlanceViewDelegate] or Null { return [new SDGlance()]; }
    function getInitialView() as [WatchUi.Views] or [WatchUi.Views, WatchUi.InputDelegates] {
        SDGym.leftOver(null);
        var v = new SDView();
        view = v;
        return [v, new SDDelegate(v)];
    }
}

// Reads the short list SDView keeps for it: [[day, name, headline, 1 when there's nothing left to start, colour]]. A glance has very little memory, so nothing else is loaded
(:glance)
class SDGlance extends WatchUi.GlanceView {
    function initialize() { GlanceView.initialize(); }
    function onUpdate(dc as Graphics.Dc) as Void {
        var l = Application.Storage.getValue("glance"), a = "Stay Delusional", b = "Open to load your plan", color = 0xFFAA00;
        var now = Time.Gregorian.info(Time.now(), Time.FORMAT_SHORT), d = now.year.format("%04d") + "-" + (now.month as Number).format("%02d") + "-" + now.day.format("%02d");
        if (l instanceof Array) {
            var n = 0, left = 0;
            b = "Nothing planned today";
            for (var i = 0; i < l.size(); i++) {
                var x = l[i] as Array;
                if (!d.equals(x[0])) { continue; }
                n++;
                if (x[3] == 1) { if (left == 0) { if ((x[1] as String).length() > 0) { a = "Good work"; b = "Done: " + x[1]; } else { b = x[2] as String; } } continue; }
                left++;
                if (left == 1) { a = x[1] as String; b = x[2] as String; if (x[4] instanceof Number) { color = x[4] as Number; } } else if (left == 2) { b += ", then " + x[1]; }
            }
        }
        var h = dc.getHeight(), j = Graphics.TEXT_JUSTIFY_LEFT | Graphics.TEXT_JUSTIFY_VCENTER;
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.fillRectangle(0, h * 18 / 100, 5, h * 64 / 100);
        dc.setColor(Graphics.COLOR_WHITE, Graphics.COLOR_TRANSPARENT);
        dc.drawText(14, h * 32 / 100, Graphics.FONT_GLANCE, cut(dc, a, Graphics.FONT_GLANCE), j);
        dc.setColor(Graphics.COLOR_LT_GRAY, Graphics.COLOR_TRANSPARENT);
        dc.drawText(14, h * 70 / 100, Graphics.FONT_XTINY, cut(dc, b, Graphics.FONT_XTINY), j);
    }
    private function cut(dc as Graphics.Dc, s as String, f as Graphics.FontDefinition) as String {
        while (s.length() > 4 && dc.getTextWidthInPixels(s, f) > dc.getWidth() - 16) { s = s.substring(0, s.length() - 1) as String; }
        return s;
    }
}

class SDView extends WatchUi.View {
    private var _runs as Array = [];      // [{"i" id, "w" when, "h" headline, "n" name, "k" sport, "o" its colour, "p" what START does, "b" where to look if it can't be opened, "c" choices}]
    private var _at as Number = 0;        // the session picked
    private var _days as Array = [];      // [[title, first session, one past the last, days from today]], worked out from _runs
    private var _moved as Boolean = false; // UP or DOWN was pressed, so a fresh plan doesn't jump back to today
    private var _code as String or Null = null;
    private var _msg as String = "Loading...";
    private var _busy as Boolean = false;      // checking the plan. Never holds up the buttons
    private var _loading as Boolean = false;   // a session is on its way from the phone
    private var _quiet as Boolean = false;     // ...today's, fetched ahead of time so START is instant
    private var _job as Dictionary = {};       // the session being loaded
    private var _after as Array or Null = null; // START pressed on another session while a quiet one was loading: [session, choice]
    private var _tried as String = "";         // the session last fetched ahead of time, so a failure isn't repeated
    private var _fresh as Number or Null = null; // when the plan was last checked
    private var _timer as Timer.Timer or Null = null;
    private var _polls as Number = 0;
    private var _pick as Number = 0;      // the choice being loaded
    private var _again as Boolean = false; // already made room once for this download
    private var _had as Array = [];       // workouts on the watch before a download
    private var _want as Number or Null = null;
    private var _failed as Boolean = false;  // the last run didn't load
    private var _gymFor as Dictionary or Null = null; // the gym session whose exercises are on their way
    private var _gymGo as Boolean = false;   // ...and START was pressed, so open it when they land
    private var _gymLook as Boolean = false; // ...tapped instead: show what's in it first
    private var _gymTried as Array = [];     // versions already asked for, so a failure isn't repeated

    function initialize() {
        View.initialize();
        var l = Application.Storage.getValue("runs");
        if (l instanceof Array) { _runs = l; _msg = ""; if (Application.Storage.getValue("glance") == null) { store(); } group(); _at = home(); }
    }

    // ---------- days ----------
    // The watch names the days itself, so a plan saved yesterday still says the right thing with no phone around
    private function group() as Void {
        var names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        var t = Time.Gregorian.info(Time.now(), Time.FORMAT_SHORT);
        var now = Time.Gregorian.moment({ :year => t.year, :month => t.month as Number, :day => t.day, :hour => 12 }).value();
        var keep = [], days = [], last = null;
        for (var i = 0; i < _runs.size(); i++) {
            var r = _runs[i] as Dictionary, d = r["d"], off = null, title = r["w"] instanceof String ? r["w"] as String : "";
            if (d instanceof String && d.length() == 10) {
                var y = d.substring(0, 4).toNumber(), m = d.substring(5, 7).toNumber(), a = d.substring(8, 10).toNumber();
                if (y != null && m != null && a != null) {
                    off = Math.round((Time.Gregorian.moment({ :year => y, :month => m, :day => a, :hour => 12 }).value() - now) / 86400.0).toNumber();
                    if (off < -1) { continue; }
                    title = off == -1 ? "Yesterday" : off == 0 ? "Today" : off == 1 ? "Tomorrow" : names[((t.day_of_week as Number) - 1 + off) % 7];
                }
            }
            if (days.size() == 0 || !title.equals(last)) { days.add([title, keep.size(), keep.size(), off]); last = title; }
            keep.add(r);
            days[days.size() - 1][2] = keep.size();
        }
        _runs = keep;
        _days = days;
        if (_at >= _runs.size()) { _at = 0; }
    }
    // where to open: today's first session still to do, or today itself when it's a rest day or all done
    private function home() as Number {
        for (var i = 0; i < _days.size(); i++) {
            var d = _days[i] as Array;
            if (d[3] != null && (d[3] as Number) < 0) { continue; }
            var j = todo(d);
            return j != null ? j : d[1] as Number;
        }
        return 0;
    }
    private function todo(d as Array) as Number or Null {
        for (var j = d[1] as Number; j < (d[2] as Number); j++) { if ((_runs[j] as Dictionary)["z"] == null) { return j; } }
        return null;
    }
    // today, with everything on it finished. A rest day has no name, so it isn't one of these
    private function complete(i as Number) as Boolean {
        var d = _days[i] as Array;
        if (d[3] == null || (d[3] as Number) != 0 || todo(d) != null) { return false; }
        for (var j = d[1] as Number; j < (d[2] as Number); j++) { if (((_runs[j] as Dictionary)["n"] as String).length() > 0) { return true; } }
        return false;
    }
    private function day() as Number {
        for (var i = 0; i < _days.size(); i++) { if (_at < ((_days[i] as Array)[2] as Number)) { return i; } }
        return 0;
    }

    function onShow() as Void {
        var w = _want;
        if (w != null) { _want = null; load(w); return; }
        // straight back from a menu: the plan was only just checked
        if (_fresh != null && _runs.size() > 0 && (System.getTimer() - (_fresh as Number)).abs() < 60000) { return; }
        refresh();
    }
    // picked from the menu: load it once this screen is back
    function choose(choice as Number) as Void { _want = choice; }
    function onHide() as Void { stopPolling(); }

    // ---------- drawing ----------
    // each sport's colour comes from the server
    private function tint(r as Dictionary) as Number { return r["o"] instanceof Number ? r["o"] as Number : UI.ORANGE; }
    // one of the day's sessions. The picked one is a solid block in its sport's colour, so what START does is never in doubt
    private function card(dc as Graphics.Dc, y as Number, h as Number, r as Dictionary, on as Boolean) as Void {
        var c = tint(r), off = r["z"] != null, ink = "run".equals(r["k"]) ? UI.WHITE : 0, n = r["n"] as String, head = r["h"] as String;
        // "Easy run 5 km" already says 5 km
        if (!off && n.find(head) != null) { head = r["p"] instanceof String && (r["p"] as String).length() > 0 ? r["p"] as String : "START to begin"; }
        dc.setColor(off ? 0x005500 : c, Graphics.COLOR_TRANSPARENT);
        if (on) { dc.fillRoundedRectangle(UI.x(26), UI.px(y), UI.px(208), UI.px(h), UI.px(18)); }
        else { ink = UI.WHITE; dc.setColor(off ? UI.GREEN : c, Graphics.COLOR_TRANSPARENT); dc.fillRoundedRectangle(UI.x(38), UI.px(y + 8), UI.px(4), UI.px(h - 16), UI.px(2)); }
        if (off) { ink = UI.WHITE; }
        var m = y + h / 2.0, left = on ? 84 : 52, max = UI.px(on ? 142 : 160);
        if (on) {
            if (off) { dc.setColor(UI.GREEN, Graphics.COLOR_TRANSPARENT); dc.fillCircle(UI.x(55), UI.px(m), UI.px(15)); UI.icon(dc, 55, m, 9, :check, 0); }
            else { sport(dc, 55, m, r["k"], ink); }
        }
        if (n.length() == 0) { UI.text(dc, left, m, 24, true, head, ink, UI.LEFT, max); return; }
        // three in a day: only the picked one has room for two lines
        if (!on && h < 40) { UI.text(dc, left, m, 18, true, n, ink, UI.LEFT, UI.px(off ? 132 : 160)); if (off) { UI.icon(dc, 196, m, 8, :check, UI.GREEN); } return; }
        var two = on && h > 80 ? UI.wrap(dc, n, 24, true, max) : [n, ""], big = h > 80 ? 24 : on ? 21 : 18;
        if ((two[1] as String).length() > 0) {
            UI.text(dc, left, m - 27, 23, true, two[0] as String, ink, UI.LEFT, max);
            UI.text(dc, left, m - 3, 23, true, two[1] as String, ink, UI.LEFT, max);
            UI.text(dc, left, m + 25, 17, off, head, off ? UI.GREEN : ink, UI.LEFT, max);
            return;
        }
        UI.text(dc, left, m - h * 0.17, big, true, n, ink, UI.LEFT, max);
        UI.text(dc, left, m + h * 0.21, on ? 17 : 15, off, head, off ? UI.GREEN : on ? ink : UI.GRAY, UI.LEFT, max);
    }
    private function sport(dc as Graphics.Dc, cx as Numeric, cy as Numeric, k as Object or Null, color as Number) as Void {
        _ox = UI.x(cx);
        _oy = UI.px(cy);
        _u = 1.75 * UI.k;
        icon(dc, k, color);
        dc.setPenWidth(1);
    }
    // the week along the bottom, always Monday to Sunday, with the day you're on marked. A dot is a day with something on: green once it's done
    private function week(dc as Graphics.Dc, at as Number) as Void {
        var sel = (_days[at] as Array)[3];
        if (sel == null || _days.size() < 2) { return; }
        var on = ((Time.Gregorian.info(new Time.Moment(Time.now().value() + (sel as Number) * 86400), Time.FORMAT_SHORT).day_of_week as Number) + 5) % 7, names = ["M", "T", "W", "T", "F", "S", "S"];
        for (var i = 0; i < 7; i++) {
            var cx = 130 + (i - 3) * 23, off = (sel as Number) + i - on, all = true, rest = true;
            for (var q = 0; q < _days.size(); q++) {
                var d = _days[q] as Array;
                if (d[3] == null || (d[3] as Number) != off) { continue; }
                for (var j = d[1] as Number; j < (d[2] as Number); j++) {
                    var r = _runs[j] as Dictionary;
                    if (r["z"] == null) { all = false; }
                    if ((r["n"] as String).length() > 0) { rest = false; }
                }
            }
            if (i == on) { dc.setColor(UI.WHITE, Graphics.COLOR_TRANSPARENT); dc.fillCircle(UI.x(cx), UI.px(211), UI.px(10)); }
            UI.text(dc, cx, 211, 17, true, names[i] as String, i == on ? 0 : off == 0 ? UI.WHITE : UI.GRAY, UI.MID, UI.px(30));
            if (!rest) { dc.setColor(all ? UI.GREEN : UI.ORANGE, Graphics.COLOR_TRANSPARENT); dc.fillCircle(UI.x(cx), UI.px(227), UI.px(3)); }
        }
    }

    // all done for today: say so, and what tomorrow holds
    private function well(dc as Graphics.Dc, at as Number) as Void {
        UI.ring(dc, 1.0, 4, UI.GREEN);
        UI.icon(dc, 130, 34, 11, :check, UI.GREEN);
        UI.text(dc, 130, 56, 17, false, "Today's done", UI.GRAY, UI.MID, 0);
        UI.text(dc, 130, 88, 38, true, "Good work", UI.WHITE, UI.MID, 0);
        if (at + 1 >= _days.size()) { return; }
        var t = _days[at + 1] as Array, l = [];
        if (t[3] == null || (t[3] as Number) != 1) { return; }
        for (var j = t[1] as Number; j < (t[2] as Number); j++) { if ((_runs[j] as Dictionary)["z"] == null) { l.add(_runs[j]); } }
        if (l.size() == 0) { UI.text(dc, 130, 150, 22, true, "Rest day tomorrow", UI.WHITE, UI.MID, 0); return; }
        var r = l[0] as Dictionary, n = r["n"] as String, big = l.size() > 1, words = ["long", "interval", "tempo", "threshold", "test", "race"];
        for (var i = 0; i < words.size(); i++) { if (n.toLower().find(words[i] as String) != null) { big = true; } }
        UI.text(dc, 130, 124, 17, false, big ? "Rest up, big one tomorrow:" : "Rest up. Tomorrow:", UI.GRAY, UI.MID, 0);
        var two = l.size() > 1 ? [n, ""] : UI.wrap(dc, n, 23, true, UI.px(204)), one = l.size() == 1 && (two[1] as String).length() == 0;
        UI.text(dc, 130, one ? 158 : 150, one ? 25 : 23, true, two[0] as String, tint(r), UI.MID, UI.px(214));
        if (l.size() > 2) { UI.text(dc, 130, 177, 18, true, "+ " + (l.size() - 1) + " more", UI.GRAY, UI.MID, 0); }
        else if (l.size() == 2) { UI.text(dc, 130, 177, 23, true, (l[1] as Dictionary)["n"] as String, tint(l[1] as Dictionary), UI.MID, UI.px(200)); }
        else { UI.text(dc, 130, 177, 23, true, two[1] as String, tint(r), UI.MID, UI.px(200)); }
    }

    function onUpdate(dc as Graphics.Dc) as Void {
        UI.begin(dc, 0);
        if (_code != null) {
            UI.text(dc, 130, 52, 19, true, "Link your watch", UI.ORANGE, UI.MID, 0);
            UI.text(dc, 130, 108, 54, true, (_code as String).substring(0, 3) + " " + (_code as String).substring(3, 6), UI.WHITE, UI.MID, 0);
            UI.text(dc, 130, 158, 18, false, "Type this in the app:", UI.GRAY, UI.MID, 0);
            UI.text(dc, 130, 182, 18, false, "Settings, Connections", UI.WHITE, UI.MID, 0);
            return;
        }
        if (_runs.size() == 0) {
            var cut = _msg.find("\n");
            UI.text(dc, 130, 58, 19, true, "Stay Delusional", UI.ORANGE, UI.MID, 0);
            UI.text(dc, 130, cut == null ? 130 : 118, 25, true, cut == null ? _msg : _msg.substring(0, cut) as String, UI.WHITE, UI.MID, 0);
            if (cut != null) { UI.text(dc, 130, 146, 25, true, _msg.substring(cut + 1, _msg.length()) as String, UI.WHITE, UI.MID, 0); }
            return;
        }
        var at = day(), D = _days[at] as Array, first = D[1] as Number, many = (D[2] as Number) - first, r = _runs[_at] as Dictionary, off = r["z"] != null;
        var won = complete(at);
        if (!won) { UI.text(dc, 130, 34, 25, true, D[0] as String, UI.WHITE, UI.MID, 0); }
        if (!won && D[3] != null) {
            var t = Time.Gregorian.info(new Time.Moment(Time.now().value() + (D[3] as Number) * 86400), Time.FORMAT_MEDIUM);
            UI.text(dc, 130, 56, 16, false, t.day + " " + t.month, UI.GRAY, UI.MID, 0);
        }
        if (won) { well(dc, at); }
        else if ("rest".equals(r["k"]) && many == 1 && (r["n"] as String).length() == 0) {
            UI.text(dc, 130, 118, 38, true, r["h"] as String, UI.WHITE, UI.MID, 0);
            for (var i = _at + 1; i < _runs.size(); i++) {
                var x = _runs[i] as Dictionary;
                if (x["z"] == null) { UI.text(dc, 130, 152, 17, false, "Next: " + x["n"], UI.GRAY, UI.MID, UI.px(200)); break; }
            }
        } else if (many == 1) { card(dc, 78, 106, r, true); }
        else {
            // up to three at a time, with the picked one bigger
            var show = many > 3 ? 3 : many, from = _at - first - 1, big = show == 2 ? 68 : 52, small = show == 2 ? 44 : 33, y = show == 2 ? 72 : 68;
            if (from > many - show) { from = many - show; }
            if (from < 0) { from = 0; }
            for (var i = first + from; i < first + from + show; i++) {
                card(dc, y, i == _at ? big : small, _runs[i] as Dictionary, i == _at);
                y += (i == _at ? big : small) + 5;
            }
        }
        // nothing to start here. If yesterday's was missed, point to it
        var b = _days[0] as Array, hint = !won && off && D[3] != null && D[3] == 0 && at > 0 && b[3] == -1 && todo(D) == null && todo(b) != null ? "UP for yesterday" : _msg;
        if (_msg.length() > 0) { hint = _msg; }
        if (hint.length() > 0) { UI.text(dc, 130, 218, 18, true, hint, UI.WHITE, UI.MID, 0); } else { week(dc, at); }
        if (!off) { UI.button(dc, 30, tint(r), :none, 2); }
    }

    // ---------- the sport's symbol, drawn so it's sharp on every screen size and takes the sport's colour ----------
    private function path(dc as Graphics.Dc, p as Array, pen as Float) as Void {
        var u = _u, x = _ox, y = _oy;
        dc.setPenWidth(Math.round(pen * u).toNumber() > 1 ? Math.round(pen * u).toNumber() : 1);
        for (var i = 0; i + 3 < p.size(); i += 2) {
            dc.drawLine(x + p[i] * u, y + p[i + 1] * u, x + p[i + 2] * u, y + p[i + 3] * u);
            if (i > 0) { dc.fillCircle(x + p[i] * u, y + p[i + 1] * u, pen * u / 2); }  // round the corner
        }
    }
    private function dot(dc as Graphics.Dc, cx as Numeric, cy as Numeric, r as Numeric, ring as Boolean) as Void {
        var u = _u, x = _ox + cx * u, y = _oy + cy * u;
        if (ring) { dc.setPenWidth(Math.round(1.6 * u).toNumber()); dc.drawCircle(x, y, r * u); } else { dc.fillCircle(x, y, r * u); }
    }
    private var _ox as Numeric = 0;
    private var _oy as Numeric = 0;
    private var _u as Float = 0.0;             // size of one unit of the symbol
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

    // the plan is new: keep it, and today's part of it for the glance
    private function store() as Void {
        Application.Storage.setValue("runs", _runs as Array<Application.PropertyValueType>);
        var g = [];
        for (var i = 0; i < _runs.size() && i < 14; i++) {
            var r = _runs[i] as Dictionary;
            g.add([r["d"] instanceof String ? r["d"] : "", r["n"], r["h"], r["z"] == null ? 0 : 1, r["o"] instanceof Number ? r["o"] : 0xFFAA00]);
        }
        Application.Storage.setValue("glance", g as Array<Application.PropertyValueType>);
    }
    // ---------- finished gym sessions ----------
    function finished() as Void {
        sent();
        _moved = false;
        _at = home();
        if (_runs.size() > 0) { store(); }
        send();
        say("");
    }
    // one that's on its way isn't still to do, whatever the plan says
    private function sent() as Void {
        for (var i = 0; i < _runs.size(); i++) {
            var r = _runs[i] as Dictionary;
            if (r["z"] == null && SDOut.waiting(r["i"])) { r["z"] = 1; r["h"] = "Done"; }
        }
    }
    private var _sending as Number or Null = null; // when the one being sent finished
    private function send() as Void {
        var l = SDOut.all(), t = Application.Storage.getValue("token");
        if (_sending != null || l.size() == 0 || !(t instanceof String) || !System.getDeviceSettings().phoneConnected) { return; }
        var w = l[0] as Dictionary;
        _sending = w["e"] as Number;
        Communications.makeWebRequest(API, w as Dictionary<Object, Object>, {
            :method => Communications.HTTP_REQUEST_METHOD_POST,
            :headers => { "x-watch-token" => t, "Content-Type" => Communications.REQUEST_CONTENT_TYPE_JSON },
            :responseType => Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON
        }, method(:onSent));
    }
    function onSent(code as Number, data as Dictionary or String or PersistedContent.Iterator or Null) as Void {
        var e = _sending;
        _sending = null;
        // 400 and 413: the server will never take it. Anything else is tried again the next time the plan is checked
        if (code == 200 && data instanceof Dictionary && "ok".equals(data["s"]) || code == 400 || code == 413) { SDOut.drop(e); send(); WatchUi.requestUpdate(); }
    }

    function refresh() as Void {
        if (_busy) { return; }
        if (!System.getDeviceSettings().phoneConnected) {
            if (_runs.size() == 0) { say("Connect your\nphone first"); }
            return;
        }
        send();
        _busy = true;
        if (Application.Storage.getValue("token") == null) {
            get({ "a" => "pair" }, Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON, method(:onPair));
            return;
        }
        var d = Time.Gregorian.info(Time.now(), Time.FORMAT_SHORT);
        get({ "a" => "list", "r" => "0.8.3", "d" => d.year.format("%04d") + "-" + (d.month as Number).format("%02d") + "-" + d.day.format("%02d") },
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
            Application.Storage.deleteValue("glance");
            _runs = []; _days = []; _at = 0; _moved = false; _failed = false; _msg = "Loading...";
            refresh();
            return;
        }
        if (!"ok".equals(s) || !(data["l"] instanceof Array)) { return; }
        stopPolling();
        _code = null;
        Application.Storage.deleteValue("code");
        _fresh = System.getTimer();
        if (_loading && !_quiet || _after != null) { return; }  // don't swap the list under a session that's opening
        var now = data["l"] as Array;
        for (var i = 0; i < now.size(); i++) {
            var n = now[i] as Dictionary;
            if (n["z"] == null && SDOut.waiting(n["i"])) { n["z"] = 1; n["h"] = "Done"; }
        }
        if (!now.toString().equals(_runs.toString())) {
            // stay on the session you were looking at, wherever it is in the new list. Not touched yet: today's
            var id = _runs.size() > 0 ? (_runs[_at] as Dictionary)["i"] : null;
            _runs = now; _at = 0;
            store();
            group();
            var found = false;
            for (var i = 0; i < _runs.size(); i++) { if ((_runs[i] as Dictionary)["i"].equals(id)) { _at = i; found = true; break; } }
            if (!found || !_moved) { _at = home(); }
        }
        ahead();
        gyms();
        if (_failed && _runs.size() > 0) { _failed = false; WatchUi.requestUpdate(); return; }
        _failed = false;
        say(_runs.size() > 0 ? "" : "Nothing planned\nthis week");
    }

    // ---------- buttons ----------
    function move(by as Number) as Void {
        if (_gymGo || _runs.size() < 2 || _loading && !_quiet || _after != null) { return; }
        var was = day();
        _at = (_at + by + _runs.size()) % _runs.size();
        // a finished day is one screen, however many sessions it had
        while (_days.size() > 1 && day() == was && complete(was)) { _at = (_at + by + _runs.size()) % _runs.size(); }
        _moved = true;
        say("");
    }

    function start() as Void {
        if (_loading && !_quiet || _after != null) { return; }
        if (_runs.size() == 0) { if (_code == null) { say("Loading..."); } refresh(); return; }
        if ((_runs[_at] as Dictionary)["z"] != null) { return; }  // a rest day, or already done
        if ((_runs[_at] as Dictionary)["q"] != null) { _gymLook = false; openGymOf(_runs[_at] as Dictionary); return; }
        if (!System.getDeviceSettings().phoneConnected) { openSaved(_runs[_at] as Dictionary, "Connect your phone"); return; }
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

    // ---------- gym sessions, on our own screens ----------
    // hold UP: the same session in Garmin's own Strength activity
    function garmins() as Void {
        if (_loading && !_quiet || _after != null || _runs.size() == 0) { return; }
        var r = _runs[_at] as Dictionary;
        if (r["q"] == null || r["z"] != null) { return; }
        if (!System.getDeviceSettings().phoneConnected) { openSaved(r, "Connect your phone"); return; }
        load(0);
    }
    // a tap shows what's in a gym session before anything is recorded. START is what starts it, so a stray touch can't
    function tap() as Void {
        if (_runs.size() == 0 || (_runs[_at] as Dictionary)["q"] == null || (_runs[_at] as Dictionary)["z"] != null) { start(); return; }
        if (_loading && !_quiet || _after != null) { return; }
        _gymLook = true;
        openGymOf(_runs[_at] as Dictionary);
    }
    private function go(r as Dictionary, list as Array) as Void {
        say("");
        if (_gymLook) { lookGym(r["i"] as String, r["n"] as String, list); } else { startGym(r["i"] as String, r["n"] as String, list, null); }
    }
    // the exercises kept on the watch: {session id => [version, name, exercises]}
    private function guides() as Dictionary {
        var g = Application.Storage.getValue("guides");
        return g instanceof Dictionary ? g as Dictionary : {};
    }
    private function guide(r as Dictionary, same as Boolean) as Array or Null {
        var g = guides()[r["i"]];
        return g instanceof Array && g.size() == 3 && (!same || g[0].equals(r["x"])) ? g as Array : null;
    }
    private function openGymOf(r as Dictionary) as Void {
        var g = guide(r, true);
        if (g != null) { go(r, g[2] as Array); return; }
        if (System.getDeviceSettings().phoneConnected) {
            _gymGo = true;
            say("Loading...");
            if (_gymFor == null || !(_gymFor as Dictionary)["i"].equals(r["i"])) { askGym(r); }
            return;
        }
        // no phone: an older version of the session is better than none
        g = guide(r, false);
        if (g != null) { go(r, g[2] as Array); return; }
        say("Connect your phone");
    }
    // the week's gym sessions are fetched ahead of time, one after another, so the phone isn't needed at the gym
    private function gyms() as Void {
        if (_gymFor != null) { return; }
        for (var i = 0; i < _runs.size(); i++) {
            var r = _runs[i] as Dictionary;
            if (r["q"] == null || r["z"] != null || guide(r, true) != null || _gymTried.indexOf(r["x"]) >= 0) { continue; }
            askGym(r);
            return;
        }
    }
    private function askGym(r as Dictionary) as Void {
        _gymFor = r;
        _gymTried.add(r["x"]);
        get({ "a" => "gym", "i" => r["i"] }, Communications.HTTP_RESPONSE_CONTENT_TYPE_JSON, method(:onGym));
    }
    function onGym(code as Number, data as Dictionary or String or PersistedContent.Iterator or Null) as Void {
        var r = _gymFor, go = _gymGo;
        _gymFor = null;
        if (r == null) { return; }
        if (code == 200 && data instanceof Dictionary && data["q"] instanceof Array && (data["q"] as Array).size() > 0) {
            var was = guides(), now = {};
            for (var i = 0; i < _runs.size(); i++) { var id = (_runs[i] as Dictionary)["i"]; if (was[id] != null) { now[id] = was[id]; } }
            now[r["i"]] = [r["x"], r["n"], data["q"]];
            Application.Storage.setValue("guides", now as Dictionary<Application.PropertyKeyType, Application.PropertyValueType>);
        } else if (go) {
            _gymGo = false;
            say(code == 404 ? "Plan changed" : "Didn't load (" + code + ")");
            return;
        }
        if (go) {
            var at = _runs[_at] as Dictionary;
            if (at["i"].equals(r["i"])) { _gymGo = false; openGymOf(at); return; }
            // they pressed START on another one while this was loading
            if (at["q"] != null && guide(at, true) == null) { askGym(at); return; }
            _gymGo = false;
            say("");
        }
        gyms();
    }

    function load(choice as Number) as Void {
        if (_runs.size() == 0) { return; }
        var r = _runs[_at] as Dictionary, w = ready(r, choice);
        if (w != null) { open(w); return; }              // already on the watch and still the same session
        if (_loading) {
            if (_job["i"].equals(r["i"]) && _pick == choice) { _quiet = false; }  // it's on its way: open it when it lands
            else { _after = [r, choice]; }
            say("Loading...");
            return;
        }
        begin(r, choice, false);
    }
    private function begin(r as Dictionary, choice as Number, quiet as Boolean) as Void {
        _job = r;
        _pick = choice;
        _quiet = quiet;
        _again = false;
        fetch();
    }
    // the copy on the watch, if it's exactly what the plan says now. The server marks each version of a session with "x"
    private function ready(r as Dictionary, choice as Number) as PersistedContent.Workout or Null {
        var k = kept()[r["i"]], x = r["x"];
        if (!(x instanceof String) || !(k instanceof Array) || k.size() < 5 || !x.equals(k[3]) || k[4] != choice) { return null; }
        return saved(k[0]);
    }
    private function saved(id as Object or Null) as PersistedContent.Workout or Null {
        var it = PersistedContent.getAppWorkouts(), w = it.next() as PersistedContent.Workout or Null;
        while (w != null) {
            if (w.getId().equals(id)) { return w; }
            w = it.next() as PersistedContent.Workout or Null;
        }
        return null;
    }
    // fetch today's session before it's asked for, so START opens it straight away. Quietly, once, and only with plenty of room
    private function ahead() as Void {
        if (_loading || _runs.size() == 0) { return; }
        var r = _runs[home()] as Dictionary, x = r["x"];
        if (!(x instanceof String) || r["z"] != null || r["q"] != null || !"TODAY".equals(r["w"]) || _tried.equals(x) || ready(r, 0) != null || count() > 18) { return; }
        _tried = x;
        begin(r, 0, true);
    }
    private function fetch() as Void {
        _loading = true;
        _had = ids();
        if (!_quiet) { say("Loading..."); }
        get({ "a" => "fit", "i" => _job["i"], "v" => _pick }, Communications.HTTP_RESPONSE_CONTENT_TYPE_FIT, method(:onRun));
    }

    function onRun(code as Number, data as Dictionary or String or PersistedContent.Iterator or Null) as Void {
        _loading = false;
        var next = _after;
        if (_quiet) {
            // nobody is waiting for this one: keep it if it came, say nothing if it didn't
            if (code == 200) {
                var got = data instanceof PersistedContent.Iterator ? data.next() as PersistedContent.Workout or Null : null;
                if (got == null) { got = added(); }
                if (got != null) { keep(got); }
            }
            _quiet = false;
            if (next != null) { _after = null; begin(next[0] as Dictionary, next[1] as Number, false); }
            return;
        }
        if (code == 200) {
            var run = data instanceof PersistedContent.Iterator ? data.next() as PersistedContent.Workout or Null : null;
            if (run == null) { run = added(); }
            if (run != null) { keep(run); open(run); return; }
            if (full()) { makeRoom(); return; }
            // saved, but this watch won't let an app open that kind of session: say where it is
            var b = _job["b"];
            say(b instanceof String ? b : "Look in Workouts");
            return;
        }
        if (code == Communications.STORAGE_FULL) { makeRoom(); return; }
        if (openSaved(_job, code == 404 ? "Plan changed" : "Didn't load (" + code + ")")) { return; }
        // the plan may have moved, or the watch may have been unlinked: check, but leave the message up
        _failed = true;
        refresh();
    }

    // A Fenix 7 holds about 25 workouts, counting every sport, Garmin's own and other apps'. Close to that, new ones don't save.
    private function count() as Number {
        var it = PersistedContent.getWorkouts(), n = 0;
        while (it.next() != null) { n++; }
        return n;
    }
    private function full() as Boolean { return count() >= 24; }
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

    // Which workout on the watch is which session: {session id => [workout id, headline, when saved, version, choice]}. Watches cut long names short, so names can't be trusted.
    private function kept() as Dictionary {
        var k = Application.Storage.getValue("kept");
        return k instanceof Dictionary ? k as Dictionary : {};
    }

    // The last 7 loaded stay on the watch while they're in the plan, for when the phone isn't there. No more than that: the watch only holds about 25
    private function keep(run as PersistedContent.Workout) as Void {
        var was = kept(), now = {}, r = _job, stay = [run.getId()] as Array;
        now[r["i"]] = [run.getId(), r["h"], Time.now().value(), r["x"] instanceof String ? r["x"] : "", _pick];
        for (var n = 0; n < 6; n++) {
            var best = null, id = null;
            for (var i = 0; i < _runs.size(); i++) {
                var x = _runs[i] as Dictionary, k = was[x["i"]] as Array or Null;
                if (k != null && k.size() >= 3 && now[x["i"]] == null && k[1].equals(x["h"]) && (best == null || (k[2] as Number) > (best[2] as Number))) { best = k; id = x["i"]; }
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
    private function openSaved(r as Dictionary, otherwise as String) as Boolean {
        var k = kept()[r["i"]];
        if (k != null && k[1].equals(r["h"])) {
            var w = saved(k[0]);
            if (w != null) { open(w); return true; }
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
    // a tap and the START button do different things on a gym day, so neither is handled as "select": onKey and onTap get them
    function onSelect() as Boolean { return false; }
    function onKey(k as WatchUi.KeyEvent) as Boolean {
        if (k.getKey() != WatchUi.KEY_ENTER && k.getKey() != WatchUi.KEY_START) { return false; }
        _view.start();
        return true;
    }
    function onTap(t as WatchUi.ClickEvent) as Boolean { _view.tap(); return true; }
    function onMenu() as Boolean { _view.garmins(); return true; }
    function onNextPage() as Boolean { _view.move(1); return true; }
    function onPreviousPage() as Boolean { _view.move(-1); return true; }
}
