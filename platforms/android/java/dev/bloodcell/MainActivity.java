package dev.bloodcell;

import android.app.Activity;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.widget.FrameLayout;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Holds the Blood app's state between steps, sends it what the user did, and lets the Mounter show the answer.
 * The answer can also ask things of the host ("H" lines after the screen's operations; see bloodgen_android's
 * host_lines): ticks (Ui.every), files kept (Ui.save: written to a new file, then renamed over the old one; a
 * relative path is in the app's private files folder), files read (Ui.watch: sent as "file KEY TEXT" events when
 * they change), the Back key (when the screen has an Escape shortcut), a vibration ("haptic STAMP MS", once per
 * new stamp) and keeping the screen on.
 */
public final class MainActivity extends Activity {
    private String state = "";
    private Mounter mounter;
    /** "W H|regular|bold|line|dark": the screen in dp and the phone font's widths, for the core's layout (measured once). */
    private String env = "";

    private final Handler loop = new Handler(Looper.getMainLooper());
    private long tickMs = 0;
    private boolean resumed = false;
    private final Runnable tick = () -> { if (resumed && tickMs > 0) send("tick"); };
    /** what each kept file holds (written only when it changes), each watched file last sent, the watches */
    private final Map<String, String> written = new HashMap<>();
    private final Map<String, String> seen = new HashMap<>();
    private final Map<String, String> watches = new HashMap<>();
    /** the first answer's saves are recorded, not written (the app has not read its files yet) */
    private boolean seeded = false;
    private boolean backKey = false;
    private String haptic = null;
    private boolean sending = false;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        if (saved != null) state = saved.getString("cell.state", "");
        FrameLayout root = new FrameLayout(this);
        setContentView(root);
        mounter = new Mounter(this, root, new Mounter.Events() {
            @Override public void press(long id) { send("press " + id); }
            @Override public void edit(long id, String text) { send("edit " + id + " " + text.replace('\n', '\u0002')); }
        });
        // the app lays out for the room it really has (the screen less the status and navigation bars): the first
        // step waits for the root's size, and a new size (rotation, split screen) lays the screen out again
        env = environment(-1, -1);
        root.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
            if (r - l <= 0 || b - t <= 0) return;
            String was = env;
            env = environment(r - l, b - t);
            if (env.equals(was) && opened) return;
            v.post(() -> { if (!opened) { opened = true; send("open"); } else send("resize"); });
        });
    }

    private boolean opened = false;

    @Override protected void onResume() {
        super.onResume();
        resumed = true;
        // the time moved on while the app was away
        if (tickMs > 0) send("tick");
    }

    @Override protected void onPause() {
        super.onPause();
        resumed = false;
        loop.removeCallbacks(tick);
    }

    @Override public void onBackPressed() {
        if (backKey) send("key escape"); else super.onBackPressed();
    }

    /** The app's room in dp (the root view's size; the screen before it is laid out) and the advance of characters 32..126 at 1 unit in the fonts the Mounter uses
     *  (sans-serif, sans-serif-medium for 600+), with the line height: Bloodcell's core lays out with them. */
    private String environment(int wPx, int hPx) {
        android.util.DisplayMetrics dm = getResources().getDisplayMetrics();
        StringBuilder b = new StringBuilder();
        b.append((wPx > 0 ? wPx : dm.widthPixels) / dm.density).append(' ').append((hPx > 0 ? hPx : dm.heightPixels) / dm.density);
        android.graphics.Paint p = new android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        p.setTextSize(100f);
        for (String face : new String[] { "sans-serif", "sans-serif-medium" }) {
            p.setTypeface(android.graphics.Typeface.create(face, android.graphics.Typeface.NORMAL));
            b.append('|');
            for (int c = 32; c < 127; c++) {
                String ten = new String(new char[10]).replace('\0', (char) c);
                b.append(p.measureText(ten) / 1000f).append(',');
            }
        }
        android.graphics.Paint.FontMetrics fm = p.getFontMetrics();
        b.append('|').append((fm.descent - fm.ascent) / 100f);
        // light or dark as the phone is set (a change recreates the activity, so this is measured again)
        int night = getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK;
        b.append('|').append(night == android.content.res.Configuration.UI_MODE_NIGHT_YES ? "dark" : "light");
        return b.toString();
    }

    /** The local time in seconds since 1970: the env line's sixth part (Event.clock and the ticks carry it). */
    private static long localNow() {
        long ms = System.currentTimeMillis();
        return ms / 1000 + java.util.TimeZone.getDefault().getOffset(ms) / 1000;
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        // a large state does not fit a Bundle (the binder's 1 MB): such apps keep their data in files (Ui.save)
        if (state.length() < 200_000) out.putString("cell.state", state);
    }

    private void send(String event) {
        if (sending) return;
        sending = true;
        String ops;
        try {
            long t0 = System.nanoTime();
            byte[] out = Native.step((state + "\n" + event + "\n" + env + "|" + localNow()).getBytes(StandardCharsets.UTF_8));
            long t1 = System.nanoTime();
            if (out == null) { Log.e("cell", "Blood step failed: " + event); return; }
            String answer = new String(out, StandardCharsets.UTF_8);
            int nl = answer.indexOf('\n');
            state = nl < 0 ? answer : answer.substring(0, nl);
            String rest = nl < 0 ? "" : answer.substring(nl + 1);
            int cut = rest.indexOf('\u0001');
            ops = cut < 0 ? rest : rest.substring(0, cut);
            mounter.apply(ops, cut < 0 ? "" : rest.substring(cut + 1));
            long t2 = System.nanoTime();
            Log.i("cell", "step '" + (event.length() > 40 ? event.substring(0, 40) : event) + "': blood " + (t1 - t0) / 1000
                + " us, mount " + (t2 - t1) / 1000 + " us, state " + state.length() + " B");
            host(ops);
        } finally {
            sending = false;
        }
        // the watched files that changed: each is a step of its own
        for (Map.Entry<String, String> w : new HashMap<>(watches).entrySet()) {
            String text = read(w.getValue());
            String was = seen.get(w.getKey());
            if (was != null && was.equals(text)) continue;
            seen.put(w.getKey(), text);
            send("file " + w.getKey() + " " + text.replace('\n', '\u0002'));
        }
    }

    /** Acts on the answer's "H" lines. */
    private void host(String ops) {
        long nextTick = 0;
        boolean back = false;
        watches.clear();
        for (String line : ops.split("\n")) {
            if (!line.startsWith("H\t")) continue;
            String[] f = line.split("\t", -1);
            String what = f.length > 1 ? f[1] : "";
            String a = f.length > 2 ? unesc(f[2]) : "";
            switch (what) {
                case "tick": try { nextTick = Long.parseLong(a.trim()); } catch (Exception e) { nextTick = 0; } break;
                case "save": {
                    String text = f.length > 3 ? unesc(f[3]) : "";
                    String was = written.get(a);
                    if (was != null && was.equals(text)) break;
                    written.put(a, text);
                    if (seeded) write(a, text);
                    break;
                }
                case "gone": {
                    File g = new File(path(a));
                    if (g.exists() && !g.delete()) Log.w("cell", "delete failed: " + g);
                    written.remove(a);
                    break;
                }
                case "watch": watches.put(a, f.length > 3 ? unesc(f[3]) : ""); break;
                case "back": back = true; break;
                case "haptic": {
                    if (haptic != null && !haptic.equals(a)) vibrate(a);
                    haptic = a;
                    break;
                }
                case "awake":
                    if ("1".equals(a)) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    break;
                default: break;
            }
        }
        // from the first answer on, a new stamp vibrates (a missing one counts as none)
        if (haptic == null) haptic = "";
        seeded = true;
        backKey = back;
        loop.removeCallbacks(tick);
        tickMs = nextTick;
        if (tickMs > 0 && resumed) loop.postDelayed(tick, tickMs);
    }

    /** "STAMP MS": vibrates for MS milliseconds. */
    private void vibrate(String spec) {
        long ms = 400;
        String[] p = spec.trim().split(" ");
        if (p.length > 1) try { ms = Long.parseLong(p[1]); } catch (Exception e) { ms = 400; }
        try {
            android.os.Vibrator v = (android.os.Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            v.vibrate(android.os.VibrationEffect.createOneShot(ms, android.os.VibrationEffect.DEFAULT_AMPLITUDE));
            Log.i("cell", "vibrate " + ms + " ms");
        } catch (Exception e) {
            Log.w("cell", "vibrate: " + e);
        }
    }

    /** A path the app gave: a relative one is in the app's private files folder. */
    private String path(String p) { return p.startsWith("/") ? p : new File(getFilesDir(), p).getPath(); }

    private String read(String p) {
        File f = new File(path(p));
        if (!f.isFile()) return "";
        try { return new String(java.nio.file.Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8); }
        catch (Exception e) { Log.w("cell", "read " + p + ": " + e); return ""; }
    }

    /** Writes to a new file beside it, synced to the disk, then renamed over it (never half a file). */
    private void write(String p, String text) {
        File f = new File(path(p));
        File part = new File(f.getPath() + ".part");
        try {
            File dir = f.getParentFile();
            if (dir != null && !dir.isDirectory() && !dir.mkdirs()) Log.w("cell", "mkdirs failed: " + dir);
            try (FileOutputStream o = new FileOutputStream(part)) {
                o.write(text.getBytes(StandardCharsets.UTF_8));
                o.getFD().sync();
            }
            if (!part.renameTo(f)) Log.w("cell", "rename failed: " + f);
        } catch (Exception e) {
            Log.w("cell", "write " + p + ": " + e);
        }
    }

    private static String unesc(String s) {
        if (s.indexOf('\\') < 0) return s;
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\' && i + 1 < s.length()) {
                char d = s.charAt(++i);
                b.append(d == 't' ? '\t' : d == 'n' ? '\n' : d == 'r' ? '\r' : d);
            } else b.append(c);
        }
        return b.toString();
    }
}
