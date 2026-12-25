package dev.bloodcell;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.view.View;

/**
 * Bloodcell's built-in vector icons ("cell:chevron-down", ...), the same 24 x 24 outline paths the core gives the
 * GPU host (src/core/icon.blood), drawn with a stroke in the tint colour. Paths use M, L, H, V, Z and their
 * relative forms, and A for circles.
 */
final class IconView extends View {
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private String path = "";

    IconView(Context cx) {
        super(cx);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeCap(Paint.Cap.ROUND);
        paint.setStrokeJoin(Paint.Join.ROUND);
    }

    static String builtin(String src) {
        switch (src == null ? "" : src) {
            case "cell:chevron-down": return "M6 9l6 6 6-6";
            case "cell:chevron-up": return "M6 15l6-6 6 6";
            case "cell:chevron-right": return "M9 6l6 6-6 6";
            case "cell:chevron-left": return "M15 6l-6 6 6 6";
            case "cell:check": return "M5 12l5 5 9-10";
            case "cell:close": return "M6 6l12 12M18 6L6 18";
            case "cell:search": return "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16l4 4";
            case "cell:plus": return "M12 5v14M5 12h14";
            case "cell:minus": return "M5 12h14";
            case "cell:star": return "M12 3L14.8 8.7L21 9.6L16.5 14L17.6 20.2L12 17.3L6.4 20.2L7.5 14L3 9.6L9.2 8.7Z";
            case "cell:calendar": return "M4 6H20V20H4ZM4 10H20M8 3V7M16 3V7";
            case "cell:clock": return "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 3";
            case "cell:menu": return "M4 6h16M4 12h16M4 18h16";
            case "cell:more": return "M5 12h2M11 12h2M17 12h2";
            case "cell:info": return "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v6M12 7v1";
            case "cell:alert": return "M12 3L22 20H2ZM12 10v4M12 17v1";
            case "cell:user": return "M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21L7 15H17L20 21";
            case "cell:folder": return "M3 6H10L12 8H21V19H3Z";
            case "cell:file": return "M6 3H14L19 8V21H6ZM14 3V8H19";
            case "cell:maximize": return "M5 5H19V19H5V5";
            case "cell:grid": return "M4 4H10V10H4ZM14 4H20V10H14ZM4 14H10V20H4ZM14 14H20V20H14Z";
            case "cell:home": return "M4 11l8-7 8 7v9H4Z";
            case "cell:activity": return "M3 12h4l3-8 4 16 3-8h4";
            case "cell:chart": return "M4 4v16h16M8 15l3-4 3 2 5-6";
            case "cell:bars": return "M6 20v-7M12 20V5M18 20v-10M4 20h16";
            case "cell:trash": return "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13";
            case "cell:arrow-up": return "M12 19V5M6 11l6-6 6 6";
            case "cell:arrow-left": return "M19 12H5M11 6l-6 6 6 6";
            case "cell:arrow-right": return "M5 12h14M13 6l6 6-6 6";
            case "cell:play": return "M4 5h16v14H4ZM10 9v6l5-3Z";
            case "cell:flag": return "M5 21V4M5 4h12l-2 4 2 4H5";
            case "cell:list": return "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1";
            default: return "";
        }
    }

    void set(String src, int colour) {
        String p = builtin(src);
        if (!p.equals(path) || paint.getColor() != colour) { path = p; paint.setColor(colour); invalidate(); }
    }

    @Override protected void onDraw(Canvas c) {
        float k = Math.min(getWidth(), getHeight()) / 24f;
        paint.setStrokeWidth(2f * k);
        c.save();
        c.translate((getWidth() - 24 * k) / 2, (getHeight() - 24 * k) / 2);
        c.scale(k, k);
        paint.setStrokeWidth(2f);
        c.drawPath(parse(path), paint);
        c.restore();
    }

    /** A small SVG path reader: M m L l H h V v Z z, and A a as a circle through its end point. */
    private static Path parse(String d) {
        Path p = new Path();
        float x = 0, y = 0, sx = 0, sy = 0;
        char cmd = 'M';
        int i = 0, n = d.length();
        java.util.ArrayList<Float> nums = new java.util.ArrayList<>();
        while (i < n) {
            char ch = d.charAt(i);
            if (Character.isLetter(ch)) {
                cmd = ch;
                i++;
                // close the shape now: a path may end with its Z (no numbers follow it)
                if (ch == 'Z' || ch == 'z') { p.close(); x = sx; y = sy; }
                continue;
            }
            // read the numbers this command takes
            int want = "MmLl".indexOf(cmd) >= 0 ? 2 : "HhVv".indexOf(cmd) >= 0 ? 1 : "Aa".indexOf(cmd) >= 0 ? 7 : 0;
            if (want == 0) { i++; continue; }
            nums.clear();
            while (nums.size() < want && i < n) {
                while (i < n && (d.charAt(i) == ' ' || d.charAt(i) == ',')) i++;
                int st = i;
                if (i < n && (d.charAt(i) == '-' || d.charAt(i) == '+')) i++;
                while (i < n && (Character.isDigit(d.charAt(i)) || d.charAt(i) == '.')) i++;
                if (st == i) break;
                nums.add(Float.parseFloat(d.substring(st, i)));
            }
            if (nums.size() < want) break;
            boolean rel = Character.isLowerCase(cmd);
            switch (Character.toUpperCase(cmd)) {
                case 'M': x = (rel ? x : 0) + nums.get(0); y = (rel ? y : 0) + nums.get(1); p.moveTo(x, y); sx = x; sy = y;
                    cmd = rel ? 'l' : 'L'; break;                       // more pairs after M are lines
                case 'L': x = (rel ? x : 0) + nums.get(0); y = (rel ? y : 0) + nums.get(1); p.lineTo(x, y); break;
                case 'H': x = (rel ? x : 0) + nums.get(0); p.lineTo(x, y); break;
                case 'V': y = (rel ? y : 0) + nums.get(0); p.lineTo(x, y); break;
                case 'A': {
                    float ex = (rel ? x : 0) + nums.get(5), ey = (rel ? y : 0) + nums.get(6);
                    float cxm = (x + ex) / 2, cym = (y + ey) / 2, r = (float) Math.hypot(ex - x, ey - y) / 2;
                    p.addCircle(cxm, cym, r, Path.Direction.CW);
                    x = ex; y = ey; p.moveTo(x, y);
                    break;
                }
                default: break;
            }
            while (i < n && (d.charAt(i) == ' ' || d.charAt(i) == ',')) i++;
        }
        return p;
    }
}
