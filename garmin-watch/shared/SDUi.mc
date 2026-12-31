import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;

// The look of every screen, for the watch app and SD Coach. Sizes and places are given for a 260 x 260 watch and scaled to the one it's running on.
// Type is one family in two weights, drawn at any size where the watch can (vector fonts), with the nearest built-in font where it can't.
// Colour means something: the sport's own colour is "you, now", green is "done" or "go", blue is rest, grey is everything else.
module UI {
    const WHITE = 0xFFFFFF;
    const GRAY = 0xAAAAAA;
    const DIM = 0x555555;
    const ORANGE = 0xFFAA00;
    const GREEN = 0x55FF55;
    const BLUE = 0x00AAFF;
    const RED = 0xFF0000;

    const MID = Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER;
    const LEFT = Graphics.TEXT_JUSTIFY_LEFT | Graphics.TEXT_JUSTIFY_VCENTER;
    const RIGHT = Graphics.TEXT_JUSTIFY_RIGHT | Graphics.TEXT_JUSTIFY_VCENTER;

    var k as Float = 1.0;                      // this watch's size against 260
    var ox as Float = 0.0;                     // side margin, for screens wider than they're tall
    var fonts as Dictionary = {};              // measuring and making fonts is slow, so each is made once

    // a clean screen
    function begin(dc as Graphics.Dc, back as Number) as Void {
        k = dc.getHeight() / 260.0;
        ox = (dc.getWidth() - dc.getHeight()) / 2.0;
        dc.setColor(back, back);
        dc.clear();
        if (dc has :setAntiAlias) { dc.setAntiAlias(true); }
    }
    function px(v as Numeric) as Number { return Math.round(v * k).toNumber(); }
    function x(v as Numeric) as Number { return Math.round(v * k + ox).toNumber(); }

    // size: the letters' own size. digits: only numbers, colons and dots, which some built-in fonts are made for
    function font(size as Number, bold as Boolean, digits as Boolean) as Graphics.FontType {
        var key = size * 4 + (bold ? 1 : 0) + (digits ? 2 : 0), f = fonts[key];
        if (f != null) { return f as Graphics.FontType; }
        var want = px(size * 1.18);            // Garmin counts the line's full height
        if (Graphics has :getVectorFont) {
            try { f = Graphics.getVectorFont({ :face => bold ? ["RobotoCondensedBold", "RobotoRegular"] : ["RobotoCondensedRegular", "RobotoRegular"], :size => want }); } catch (e) { f = null; }
        }
        if (f == null) {
            var l = [Graphics.FONT_XTINY, Graphics.FONT_TINY, Graphics.FONT_SMALL, Graphics.FONT_MEDIUM, Graphics.FONT_LARGE];
            if (digits && size > 34) { l.addAll([Graphics.FONT_NUMBER_MILD, Graphics.FONT_NUMBER_MEDIUM, Graphics.FONT_NUMBER_HOT]); }
            f = l[0];
            for (var i = 1; i < l.size(); i++) { if (Graphics.getFontHeight(l[i] as Graphics.FontDefinition) <= want * (i > 4 ? 1.2 : 1.05)) { f = l[i]; } }
        }
        fonts[key] = f;
        return f as Graphics.FontType;
    }
    function digits(s as String) as Boolean {
        for (var i = 0; i < s.length(); i++) { if ("0123456789:.".find(s.substring(i, i + 1) as String) == null) { return false; } }
        return true;
    }
    // how wide a line can be at this height without touching the round edge, in pixels
    function room(y as Numeric, size as Numeric) as Number {
        var d = (y - 130).abs() + size * 0.36;
        return d >= 122 ? 0 : px(2 * Math.sqrt(122.0 * 122.0 - d * d));
    }
    // one line of text. It gets smaller to fit, and is only cut when even the smallest is too long. max: pixels, or 0 for what the round screen allows
    function text(dc as Graphics.Dc, cx as Numeric, y as Numeric, size as Number, bold as Boolean, s as String, color as Number, just as Number, max as Number) as Void {
        if (s.length() == 0) { return; }
        var d = digits(s), f = font(size, bold, d), to = max > 0 ? max : room(y, size), try1 = size;
        while (dc.getTextWidthInPixels(s, f) > to && try1 > 13 && try1 > size * 0.62) {
            try1 = try1 > 24 ? try1 - 4 : try1 - 2;
            f = font(try1, bold, d);
        }
        var t = s;
        while (t.length() > 3 && dc.getTextWidthInPixels(t, f) > to) { t = t.substring(0, t.length() - 1) as String; }
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(x(cx), px(y), f, t, just);
    }
    // a name on one line, or on two when it's too long for one: [first, second]
    function wrap(dc as Graphics.Dc, s as String, size as Number, bold as Boolean, max as Number) as Array {
        if (dc.getTextWidthInPixels(s, font(size, bold, false)) <= max) { return [s, ""]; }
        var at = null as Number or Null, n = s.length();
        for (var i = 1; i < n - 1; i++) {
            if (s.substring(i, i + 1).equals(" ") && (at == null || (i * 2 - n).abs() < ((at as Number) * 2 - n).abs())) { at = i; }
        }
        return at == null ? [s, ""] : [s.substring(0, at as Number), s.substring((at as Number) + 1, n)];
    }

    // ---------- shapes ----------
    // round the edge from 12 o'clock: how much of something is done or left
    function ring(dc as Graphics.Dc, part as Float, pen as Number, color as Number) as Void {
        var c = dc.getWidth() / 2, m = dc.getHeight() / 2, r = m - px(pen) / 2 - 1;
        dc.setPenWidth(px(pen));
        dc.setColor(DIM, Graphics.COLOR_TRANSPARENT);
        dc.drawCircle(c, m, r);
        var deg = (360 * part).toNumber();
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        if (deg >= 360) { dc.drawCircle(c, m, r); } else if (deg > 0) { dc.drawArc(c, m, r, Graphics.ARC_CLOCKWISE, 90, (450 - deg) % 360); }
        dc.setPenWidth(1);
    }
    // a mark on the edge beside a button that does something here, with its symbol
    function button(dc as Graphics.Dc, deg as Number, color as Number, kind as Symbol, inset as Number) as Void {
        var c = dc.getWidth() / 2, m = dc.getHeight() / 2, a = Math.toRadians(deg);
        dc.setPenWidth(px(6));
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawArc(c, m, m - px(inset) - px(3), Graphics.ARC_COUNTER_CLOCKWISE, deg - 10, deg + 10);
        dc.setPenWidth(1);
        var r = 130 - inset - 22;
        icon(dc, 130 + r * Math.cos(a), 130 - r * Math.sin(a), 8, kind, color);
    }
    function line(dc as Graphics.Dc, p as Array, pen as Numeric) as Void {
        dc.setPenWidth(px(pen) > 0 ? px(pen) : 1);
        for (var i = 0; i + 3 < p.size(); i += 2) {
            dc.drawLine(x(p[i] as Numeric), px(p[i + 1] as Numeric), x(p[i + 2] as Numeric), px(p[i + 3] as Numeric));
            if (i > 0) { dc.fillCircle(x(p[i] as Numeric), px(p[i + 1] as Numeric), px(pen) / 2); }
        }
        dc.setPenWidth(1);
    }
    function icon(dc as Graphics.Dc, cx as Numeric, cy as Numeric, s as Numeric, kind as Symbol, color as Number) as Void {
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        if (kind == :check) { line(dc, [cx - s * 0.8, cy, cx - s * 0.2, cy + s * 0.6, cx + s * 0.9, cy - s * 0.6], 3); }
        else if (kind == :play) { dc.fillPolygon([[x(cx - s * 0.6), px(cy - s * 0.8)], [x(cx + s * 0.9), px(cy)], [x(cx - s * 0.6), px(cy + s * 0.8)]]); }
        else if (kind == :next) {
            dc.fillPolygon([[x(cx - s * 0.8), px(cy - s * 0.7)], [x(cx + s * 0.4), px(cy)], [x(cx - s * 0.8), px(cy + s * 0.7)]]);
            dc.fillRectangle(x(cx + s * 0.5), px(cy - s * 0.7), px(3), px(s * 1.4));
        }
        else if (kind == :plus) { line(dc, [cx - s * 0.7, cy, cx + s * 0.7, cy], 3); line(dc, [cx, cy - s * 0.7, cx, cy + s * 0.7], 3); }
        else if (kind == :up) { line(dc, [cx - s, cy + s * 0.5, cx, cy - s * 0.5, cx + s, cy + s * 0.5], 3); }
        else if (kind == :down) { line(dc, [cx - s, cy - s * 0.5, cx, cy + s * 0.5, cx + s, cy - s * 0.5], 3); }
        else if (kind == :heart) {
            var r = s * 0.5;
            dc.fillCircle(x(cx - r * 0.9), px(cy - r * 0.6), px(r));
            dc.fillCircle(x(cx + r * 0.9), px(cy - r * 0.6), px(r));
            dc.fillPolygon([[x(cx - r * 1.8), px(cy - r * 0.15)], [x(cx + r * 1.8), px(cy - r * 0.15)], [x(cx), px(cy + r * 1.9)]]);
        }
        else if (kind == :clock) {
            dc.setPenWidth(px(2));
            dc.drawCircle(x(cx), px(cy), px(s * 0.85));
            dc.setPenWidth(1);
            line(dc, [cx, cy - s * 0.5, cx, cy, cx + s * 0.4, cy + s * 0.2], 2);
        }
    }
    // heart rate beside its symbol
    function heart(dc as Graphics.Dc, cx as Numeric, y as Numeric, size as Number, s as String, color as Number) as Void {
        var f = font(size, true, digits(s)), w = dc.getTextWidthInPixels(s, f) / k, all = w + size * 0.9;
        icon(dc, cx - all / 2 + size * 0.32, y, size * 0.42, :heart, RED);
        text(dc, cx - all / 2 + size * 0.9, y, size, true, s, color, LEFT, px(80));
    }
    // a big number with its small label under it
    function stat(dc as Graphics.Dc, cx as Numeric, y as Numeric, size as Number, s as String, label as String, color as Number, max as Number) as Void {
        text(dc, cx, y, size, true, s, color, MID, px(max));
        text(dc, cx, y + size * 0.46 + 11, 15, false, label, GRAY, MID, px(max + 14));
    }
    // one short bar per set: done, this one, to come
    function sets(dc as Graphics.Dc, y as Numeric, n as Number, at as Number, color as Number) as Void {
        var w = n > 6 ? 10 : 16, gap = 5, all = n * w + (n - 1) * gap;
        for (var i = 1; i <= n; i++) {
            dc.setColor(i < at ? GREEN : i == at ? color : DIM, Graphics.COLOR_TRANSPARENT);
            dc.fillRoundedRectangle(x(130 - all / 2.0 + (i - 1) * (w + gap)), px(y - 3), px(w), px(6), px(3));
        }
    }
}
