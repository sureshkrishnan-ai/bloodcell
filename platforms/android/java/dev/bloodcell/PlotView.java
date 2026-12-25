package dev.bloodcell;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.view.View;

/**
 * A plot element: what its "$paint" prop draws, x and y in 0..10000 of the box, the same format the core gives
 * the GPU host. Entries, "|" between them:
 *   colour width x,y x,y ...       a line through the points (line and donut charts are made of these)
 *   F colour x,y x,y ...           a filled polygon
 *   T colour size x,y text         text (size in points), its top-left corner at x,y ("%7C" is |, "%25" is %)
 * Fills are drawn first, then lines, then text (as the GPU host does).
 */
final class PlotView extends View {
    private String paint = "";
    private final Paint pen = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint ink = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final float dp;

    PlotView(Context cx) {
        super(cx);
        dp = cx.getResources().getDisplayMetrics().density;
        pen.setStyle(Paint.Style.STROKE);
        pen.setStrokeCap(Paint.Cap.BUTT);
        pen.setStrokeJoin(Paint.Join.ROUND);
        fill.setStyle(Paint.Style.FILL);
    }

    void set(String p, float scale) {
        if (p == null) p = "";
        if (!p.equals(paint)) { paint = p; invalidate(); }
        this.scale = scale;
    }
    private float scale = 1f;

    private android.graphics.Path path(String[] parts, int from, float w, float h) {
        android.graphics.Path path = new android.graphics.Path();
        boolean first = true;
        for (int i = from; i < parts.length; i++) {
            String[] xy = parts[i].split(",");
            if (xy.length != 2) continue;
            float x, y;
            try { x = Float.parseFloat(xy[0]) / 10000f * w; y = Float.parseFloat(xy[1]) / 10000f * h; } catch (NumberFormatException e) { continue; }
            if (first) { path.moveTo(x, y); first = false; } else path.lineTo(x, y);
        }
        return path;
    }

    @Override protected void onDraw(Canvas c) {
        float w = getWidth(), h = getHeight();
        String[] strokes = paint.split("\\|");
        for (int pass = 0; pass < 3; pass++) {
            for (String stroke : strokes) {
                String[] parts = stroke.trim().split(" ");
                if (parts.length < 4) continue;
                boolean isFill = parts[0].equals("F"), isText = parts[0].equals("T");
                if (pass == 0 && isFill && parts.length >= 5) {
                    fill.setColor(Mounter.colourOf(parts[1], 0xff0a84ff));
                    android.graphics.Path p = path(parts, 2, w, h);
                    p.close();
                    c.drawPath(p, fill);
                } else if (pass == 1 && !isFill && !isText) {
                    pen.setColor(Mounter.colourOf(parts[0], 0xff0a84ff));
                    try { pen.setStrokeWidth(Float.parseFloat(parts[1]) * dp * scale); } catch (NumberFormatException e) { pen.setStrokeWidth(dp); }
                    c.drawPath(path(parts, 2, w, h), pen);
                } else if (pass == 2 && isText && parts.length >= 5) {
                    ink.setColor(Mounter.colourOf(parts[1], 0xffffffff));
                    float size;
                    try { size = Float.parseFloat(parts[2]); } catch (NumberFormatException e) { size = 12f; }
                    ink.setTextSize(size * dp * scale);
                    String[] xy = parts[3].split(",");
                    if (xy.length != 2) continue;
                    float x, y;
                    try { x = Float.parseFloat(xy[0]) / 10000f * w; y = Float.parseFloat(xy[1]) / 10000f * h; } catch (NumberFormatException e) { continue; }
                    StringBuilder t = new StringBuilder();
                    for (int i = 4; i < parts.length; i++) { if (i > 4) t.append(' '); t.append(parts[i]); }
                    String text = t.toString().replace("%7C", "|").replace("%25", "%");
                    c.drawText(text, x, y - ink.getFontMetrics().ascent, ink);
                }
            }
        }
    }
}
