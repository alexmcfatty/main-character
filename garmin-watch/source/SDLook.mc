import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.WatchUi;

// How everything looks: one set of fonts, colours and shapes for every screen. Positions and sizes are in 260ths of the screen's height (a Fenix 7 is
// 260 pixels), so the same numbers work everywhere.
const C_GOLD = 0xFFAA00;
const C_GREEN = 0x55FF55;
const C_BLUE = 0x00AAFF;
const C_RED = 0xFF0000;
const C_WHITE = 0xFFFFFF;
const C_SOFT = 0xAAAAAA;
const C_DIM = 0x555555;

module UI {
    var fonts as Dictionary = {};
    var u as Float = 1.0;

    function begin(dc as Graphics.Dc) as Void {
        u = dc.getHeight() / 260.0;
        dc.setColor(C_WHITE, Graphics.COLOR_BLACK);
        dc.clear();
        if (dc has :setAntiAlias) { dc.setAntiAlias(true); }
    }
    function px(v as Numeric) as Number { return Math.round(v * u).toNumber(); }

    // the watch's scalable condensed font at any size. Older watches get the nearest of their own
    function font(size as Number, bold as Boolean, digits as Boolean) as Graphics.FontType {
        var key = size * 4 + (bold ? 2 : 0) + (digits ? 1 : 0), f = fonts[key];
        if (f != null) { return f as Graphics.FontType; }
        if (Graphics has :getVectorFont) {
            f = Graphics.getVectorFont({ :face => bold ? ["RobotoCondensedBold", "RobotoRegular"] : ["RobotoCondensedRegular", "RobotoRegular"], :size => px(size) });
        }
        if (f == null) {
            f = digits && size >= 36 ? (size >= 70 ? Graphics.FONT_NUMBER_HOT : size >= 50 ? Graphics.FONT_NUMBER_MEDIUM : Graphics.FONT_NUMBER_MILD)
                : size <= 19 ? Graphics.FONT_XTINY : size <= 23 ? Graphics.FONT_TINY : size <= 27 ? Graphics.FONT_SMALL : size <= 32 ? Graphics.FONT_MEDIUM : Graphics.FONT_LARGE;
        }
        fonts[key] = f;
        return f as Graphics.FontType;
    }
    // the number fonts on older watches have digits, colons and points only
    function plain(s as String) as Boolean {
        var c = s.toCharArray();
        for (var i = 0; i < c.size(); i++) { if ("0123456789:.".find((c[i] as Char).toString()) == null) { return false; } }
        return true;
    }
    // how wide the round screen is where this line sits, less a margin
    function room(dc as Graphics.Dc, y as Numeric, tall as Numeric, edge as Numeric) as Number {
        var far = (y - 130).abs() + tall * 0.36, r = 130.0 - edge;
        return far < r ? (2 * Math.sqrt(r * r - far * far) * u).toNumber() : 0;
    }
    function put(dc as Graphics.Dc, x as Numeric, y as Numeric, f as Graphics.FontType, s as String, color as Number) as Void {
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(px(x), px(y), f, s, Graphics.TEXT_JUSTIFY_CENTER | Graphics.TEXT_JUSTIFY_VCENTER);
    }
    // the biggest of these sizes that fits in this width. If none does, it ends in dots
    function fit(dc as Graphics.Dc, x as Numeric, y as Numeric, sizes as Array, bold as Boolean, s as String, color as Number, wide as Number) as Void {
        if (s.length() == 0) { return; }
        var n = plain(s), f = font(sizes[0] as Number, bold, n), t = s;
        for (var i = 0; i < sizes.size(); i++) {
            f = font(sizes[i] as Number, bold, n);
            if (dc.getTextWidthInPixels(s, f) <= wide) { put(dc, x, y, f, s, color); return; }
        }
        while (t.length() > 3 && dc.getTextWidthInPixels(t + "...", f) > wide) { t = t.substring(0, t.length() - 1) as String; }
        put(dc, x, y, f, t + "...", color);
    }
    // a centred line, as wide as the round screen allows there
    function line(dc as Graphics.Dc, y as Numeric, sizes as Array, bold as Boolean, s as String, color as Number, edge as Numeric) as Void {
        fit(dc, 130, y, sizes, bold, s, color, room(dc, y, sizes[sizes.size() - 1] as Number, edge));
    }
    function box(dc as Graphics.Dc, x as Numeric, y as Numeric, w as Numeric, h as Numeric, r as Numeric, color as Number, filled as Boolean) as Void {
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        if (filled) { dc.fillRoundedRectangle(px(x), px(y), px(w), px(h), px(r)); }
        else { dc.setPenWidth(px(2) > 1 ? px(2) : 1); dc.drawRoundedRectangle(px(x), px(y), px(w), px(h), px(r)); dc.setPenWidth(1); }
    }
    // a button: words in a filled pill
    function pill(dc as Graphics.Dc, y as Numeric, s as String, color as Number, ink as Number, filled as Boolean) as Void {
        var f = font(17, true, false), w = dc.getTextWidthInPixels(s, f) / u + 28;
        box(dc, 130 - w / 2, y - 14, w, 28, 14, color, filled);
        put(dc, 130, y, f, s, ink);
    }
    // part of a circle round the edge, clockwise from the top. part: 0 to 1
    function ring(dc as Graphics.Dc, inset as Numeric, pen as Numeric, part as Numeric, color as Number) as Void {
        var c = dc.getWidth() / 2, r = px(130 - inset), deg = (360 * part).toNumber();
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.setPenWidth(px(pen) > 0 ? px(pen) : 1);
        if (deg >= 360) { dc.drawCircle(c, c, r); }
        else if (deg > 0) { dc.drawArc(c, c, r, Graphics.ARC_CLOCKWISE, 90, (450 - deg) % 360); }
        dc.setPenWidth(1);
    }
    function arc(dc as Graphics.Dc, inset as Numeric, pen as Numeric, from as Number, to as Number, color as Number) as Void {
        var c = dc.getWidth() / 2;
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.setPenWidth(px(pen));
        dc.drawArc(c, c, px(130 - inset), Graphics.ARC_COUNTER_CLOCKWISE, from, to);
        dc.setPenWidth(1);
    }
    function dot(dc as Graphics.Dc, x as Numeric, y as Numeric, r as Numeric, color as Number, filled as Boolean) as Void {
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        if (filled) { dc.fillCircle(px(x), px(y), px(r)); } else { dc.setPenWidth(px(2) > 1 ? px(2) : 1); dc.drawCircle(px(x), px(y), px(r)); dc.setPenWidth(1); }
    }
    function rule(dc as Graphics.Dc, x as Numeric, y as Numeric, x2 as Numeric, y2 as Numeric, pen as Numeric, color as Number) as Void {
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.setPenWidth(px(pen) > 0 ? px(pen) : 1);
        dc.drawLine(px(x), px(y), px(x2), px(y2));
        dc.setPenWidth(1);
    }
    function shape(dc as Graphics.Dc, p as Array, color as Number) as Void {
        var a = [];
        for (var i = 0; i < p.size(); i++) { a.add([px((p[i] as Array)[0] as Numeric), px((p[i] as Array)[1] as Numeric)]); }
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.fillPolygon(a as Array<Graphics.Point2D>);
    }
    function tick(dc as Graphics.Dc, x as Numeric, y as Numeric, s as Numeric, pen as Numeric, color as Number) as Void {
        rule(dc, x - s, y, x - s * 0.25, y + s * 0.7, pen, color);
        rule(dc, x - s * 0.25, y + s * 0.7, x + s, y - s * 0.7, pen, color);
    }
    function heart(dc as Graphics.Dc, x as Numeric, y as Numeric, color as Number) as Void {
        dot(dc, x - 3.2, y - 2, 3.9, color, true);
        dot(dc, x + 3.2, y - 2, 3.9, color, true);
        shape(dc, [[x - 6.8, y - 0.2], [x + 6.8, y - 0.2], [x, y + 7.5]], color);
    }
    // heart rate, with the heart just before the number
    function pulse(dc as Graphics.Dc, x as Numeric, y as Numeric, size as Number, s as String) as Void {
        var f = font(size, true, false), w = dc.getTextWidthInPixels(s, f) / u;
        heart(dc, x - w / 2 - 4, y, C_RED);
        put(dc, x + 8, y, f, s, C_WHITE);
    }
    // a number over its small label
    function stat(dc as Graphics.Dc, x as Numeric, y as Numeric, sizes as Array, s as String, label as String, color as Number, wide as Numeric) as Void {
        fit(dc, x, y, sizes, true, s, color, px(wide));
        put(dc, x, y + (sizes[0] as Number) * 0.5 + 6, font(14, false, false), label, C_SOFT);
    }
}
