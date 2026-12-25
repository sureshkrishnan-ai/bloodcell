package dev.bloodcell;

import android.content.Context;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Applies Bloodcell's screen operations (the format runtime/core.js queues for TSX apps and src/forms/form.blood
 * writes for Blood forms) to real Android views, keyed by element id, the way NSH's Mounter.java applies its engine's
 * commits:
 *   c id tag            create ("view" | "text" | "#text" | "input"; anything else: a view)
 *   a parent id before  put id in parent (before 0: last)
 *   t id text           a #text's text
 *   p id name value     a prop ("value", "placeholder", "$press", "$edit")
 *   y id s key value    a style key (React Native names: flexDirection, position, left, backgroundColor, ...)
 *   R id                the root            M scheme            (the rest: ignored here)
 * A step names the whole screen; views are kept by id (an EditText keeps its focus and cursor while you type).
 * A view with absolutely placed children is a FrameLayout, else a LinearLayout (row or column). The root is the
 * designer's form: shown 1:1 (smaller only when the screen is), centred, the window painted its colour.
 */
final class Mounter {
    interface Events { void press(long id); void edit(long id, String text); }

    private static final class Node {
        long id;
        long parent;
        String tag = "view";
        final Map<String, String> style = new HashMap<>();
        final Map<String, String> props = new HashMap<>();
        String text = "";
        final List<Long> kids = new ArrayList<>();
    }

    private final Context cx;
    private final FrameLayout window;
    private final Events events;
    private final float dp;
    private float scale = 1f;
    private final Map<Long, View> views = new HashMap<>();
    private final Map<Long, String> viewKind = new HashMap<>();
    private Map<Long, Node> nodes = new HashMap<>();
    private boolean applying;
    /** The form's element id (hover cards are placed in its box). */
    private long rootId;
    /** Where the pointer went down in a drag ($drag), in screen pixels. */
    private float dragX0, dragY0;
    /** Scroll offsets last reported ($scroll) and content heights of scrolls that follow their end, by id. */
    private final Map<Long, Float> scrolled = new HashMap<>();
    private final Map<Long, Integer> followed = new HashMap<>();

    Mounter(Context cx, FrameLayout window, Events events) {
        this.cx = cx;
        this.window = window;
        this.events = events;
        this.dp = cx.getResources().getDisplayMetrics().density;
    }

    // ------------------------------------------------------------------------------------------ operations
    /** Boxes from Bloodcell's core (id -> x, y, w, h in form units); empty: the Mounter lays out with Android's layouts. */
    private Map<Long, float[]> frames = new HashMap<>();
    /** A scroll view's content box (its children's frames are inside it), by id. */
    private Map<Long, float[]> contents = new HashMap<>();
    /** Holds a form taller than the screen. */
    private android.widget.ScrollView formScroll;

    void apply(String ops) { apply(ops, ""); }

    void apply(String ops, String frameLines) {
        Map<Long, float[]> fr = new HashMap<>();
        Map<Long, float[]> co = new HashMap<>();
        for (String line : frameLines.split("\n")) {
            String[] f = line.trim().split(" ");
            if (f.length == 5) fr.put(num(f[0]), new float[] { numf(f[1], 0), numf(f[2], 0), numf(f[3], 0), numf(f[4], 0) });
            else if (f.length == 6 && f[0].equals("S")) co.put(num(f[1]), new float[] { numf(f[2], 0), numf(f[3], 0), numf(f[4], 0), numf(f[5], 0) });
        }
        frames = fr;
        contents = co;
        Map<Long, Node> next = new HashMap<>();
        long root = 0;
        for (String line : ops.split("\n")) {
            String[] f = line.split("\t", -1);
            if (f.length < 2 || f[0].isEmpty()) continue;
            String op = f[0];
            if (op.equals("M") || op.equals("K")) continue;
            if (op.equals("Q")) { if (cx instanceof android.app.Activity) ((android.app.Activity) cx).finish(); continue; }
            long id = num(f[1]);
            switch (op) {
                case "c": { Node n = new Node(); n.id = id; n.tag = at(f, 2); next.put(id, n); break; }
                case "a": {
                    Node p = next.get(id); long child = num(at(f, 2)), before = num(at(f, 3));
                    if (p == null) break;
                    p.kids.remove(child);
                    int i = before == 0 ? -1 : p.kids.indexOf(before);
                    if (i < 0) p.kids.add(child); else p.kids.add(i, child);
                    Node cn = next.get(child);
                    if (cn != null) cn.parent = id;
                    break;
                }
                case "t": { Node n = next.get(id); if (n != null) n.text = unesc(at(f, 2)); break; }
                case "p": { Node n = next.get(id); if (n != null) n.props.put(at(f, 2), unesc(at(f, 3))); break; }
                case "y": { Node n = next.get(id); if (n != null && "s".equals(at(f, 2))) n.style.put(at(f, 3), unesc(at(f, 4))); break; }
                case "R": root = id; break;
                default: break;
            }
        }
        nodes = next;
        if (root == 0 || !nodes.containsKey(root)) return;
        rootId = root;
        applying = true;
        try {
            View rv = build(root);
            Node r = nodes.get(root);
            float fw = numf(r.style.get("width"), 400), fh = numf(r.style.get("height"), 300);
            android.util.DisplayMetrics m = cx.getResources().getDisplayMetrics();
            // fit the width; a form taller than the screen scrolls (it is not shrunk to fit)
            scale = Math.min(1f, m.widthPixels / dp / fw);
            boolean tall = fh * dp * scale > m.heightPixels * 0.92f;
            rv = build(root);                       // sizes depend on the scale: build once it is known
            if (tall) {
                if (formScroll == null) {
                    formScroll = new android.widget.ScrollView(cx);
                    formScroll.setFillViewport(false);
                }
                FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(px(fw), px(fh), Gravity.CENTER_HORIZONTAL);
                rv.setLayoutParams(lp);
                if (rv.getParent() != formScroll) { detach(rv); formScroll.removeAllViews(); formScroll.addView(rv); }
                if (formScroll.getParent() != window) {
                    detach(formScroll); window.removeAllViews();
                    window.addView(formScroll, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                }
            } else {
                FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(px(fw), px(fh), Gravity.CENTER);
                rv.setLayoutParams(lp);
                if (rv.getParent() != window) { detach(rv); window.removeAllViews(); window.addView(rv); }
            }
            window.setBackgroundColor(colour(r.style.get("backgroundColor"), 0xff000000));
            // views no longer on the screen
            for (Long id : new ArrayList<>(views.keySet())) {
                if (!nodes.containsKey(id)) { detach(views.remove(id)); viewKind.remove(id); }
            }
        } finally {
            applying = false;
        }
    }

    /** The view for element `id` with its children in place, its look applied. */
    private View build(long id) {
        Node n = nodes.get(id);
        String kind = kindOf(n);
        View v = views.get(id);
        if (v == null || !kind.equals(viewKind.get(id))) {
            if (v != null) detach(v);
            v = make(id, kind);
            views.put(id, v);
            viewKind.put(id, kind);
        }
        look(v, n);
        if (v instanceof TextView && !(v instanceof EditText)) {
            // its text, with nested text elements as styled runs ("0.62 <small>mi</small>")
            android.text.SpannableStringBuilder sb = new android.text.SpannableStringBuilder();
            boolean spans = false;
            for (long k : n.kids) {
                Node c = nodes.get(k);
                if (c == null) continue;
                if (c.tag.equals("#text")) { sb.append(c.text); continue; }
                if (!c.tag.equals("text")) continue;
                StringBuilder run = new StringBuilder();
                for (long kk : c.kids) { Node cc = nodes.get(kk); if (cc != null && cc.tag.equals("#text")) run.append(cc.text); }
                int at = sb.length();
                sb.append(run);
                int end = sb.length();
                if (end == at) continue;
                spans = true;
                int flags = android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE;
                if (c.style.get("color") != null) sb.setSpan(new android.text.style.ForegroundColorSpan(colour(c.style.get("color"), 0xffffffff)), at, end, flags);
                if (c.style.get("fontSize") != null) sb.setSpan(new android.text.style.AbsoluteSizeSpan(Math.round(numf(c.style.get("fontSize"), 14) * dp * scale)), at, end, flags);
                if (weight(c.style.get("fontWeight")) >= 600) sb.setSpan(new android.text.style.StyleSpan(Typeface.BOLD), at, end, flags);
            }
            TextView t = (TextView) v;
            if (spans || !t.getText().toString().contentEquals(sb)) t.setText(sb);
        }
        // a WebView is a ViewGroup (an AbsoluteLayout) with its own inner views: the placeholder text the Linux host
        // shows is not mounted in it (a FrameLayout child there crashes its measure)
        if (v instanceof ViewGroup && !(v instanceof android.webkit.WebView)) {
            ViewGroup g = (ViewGroup) v;
            if (v instanceof android.widget.ScrollView || v instanceof android.widget.HorizontalScrollView) {
                g = (ViewGroup) g.getChildAt(0);
                float[] c = contents.get(n.id);
                if (c != null) g.setLayoutParams(new FrameLayout.LayoutParams(px(c[2]), px(c[3])));
            }
            List<View> want = new ArrayList<>();
            for (long k : n.kids) {
                Node c = nodes.get(k);
                if (c == null || c.tag.equals("#text")) continue;
                View cv = build(k);
                cv.setLayoutParams(params(n, g, c, want.isEmpty()));
                want.add(cv);
            }
            boolean same = g.getChildCount() == want.size();
            for (int i = 0; same && i < want.size(); i++) same = g.getChildAt(i) == want.get(i);
            if (!same) {
                for (View cv : want) detach(cv);
                g.removeAllViews();
                for (View cv : want) g.addView(cv);
            }
        }
        return v;
    }

    private String kindOf(Node n) {
        if (n.tag.equals("text")) return "text";
        if (n.tag.equals("input")) return "input";
        if (n.tag.equals("textarea")) return "textarea";
        if (n.tag.equals("code")) return "code";
        if (n.tag.equals("spinner")) return "spinner";
        if (n.tag.equals("plot")) return "plot";
        if (n.tag.equals("web")) return "web";
        if (n.tag.equals("video")) return "video";
        if (n.tag.equals("image") && isPicture(n.props.get("src"))) return "picture";
        // the core's native widgets: Android's own
        if (n.tag.equals("image")) return "image";
        if (n.tag.equals("checkbox") || n.tag.equals("switch") || n.tag.equals("radio") || n.tag.equals("slider") || n.tag.equals("progress")) return n.tag;
        if (n.tag.equals("scroll")) return "true".equals(n.props.get("horizontal")) ? "hscroll" : "scroll";
        if (!frames.isEmpty()) return "frame";       // the core placed every child: plain frames
        for (long k : n.kids) {
            Node c = nodes.get(k);
            if (c != null && "absolute".equals(c.style.get("position"))) return "frame";
        }
        return "row".equals(n.style.get("flexDirection")) ? "row" : "col";
    }

    private View make(long id, String kind) {
        switch (kind) {
            case "text": return new TextView(cx);
            case "code": return new CodeView(cx, text -> { if (!applying) events.edit(id, text); });
            case "input": case "textarea": {
                EditText e = new EditText(cx);
                if (kind.equals("textarea")) {
                    e.setSingleLine(false);
                    e.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_FLAG_MULTI_LINE
                        | android.text.InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
                    e.setVerticalScrollBarEnabled(true);
                } else {
                    e.setSingleLine(true);
                }
                e.setBackground(null);
                e.addTextChangedListener(new TextWatcher() {
                    public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
                    public void onTextChanged(CharSequence s, int a, int b, int c) {}
                    public void afterTextChanged(Editable s) {
                        if (applying) return;
                        Node kn = nodes.get(id);
                        if (kn != null && "1".equals(kn.props.get("$keys"))) {
                            // a shortcut field on the screen keyboard: the character typed is the key; a deletion clears it
                            String was = kn.props.getOrDefault("value", ""), now = s.toString();
                            if (now.length() > was.length()) events.edit(id, String.valueOf(Character.toLowerCase(now.charAt(now.length() - 1))));
                            else if (now.length() < was.length()) events.edit(id, "");
                            return;
                        }
                        events.edit(id, s.toString());
                    }
                });
                return e;
            }
            case "checkbox": case "switch": case "radio": {
                android.widget.CompoundButton b = kind.equals("switch") ? new android.widget.Switch(cx)
                    : kind.equals("radio") ? new android.widget.RadioButton(cx) : new android.widget.CheckBox(cx);
                // only the box / track: no text, no built-in padding or minimum size (the core gave its size)
                b.setMinWidth(0);
                b.setMinHeight(0);
                b.setMinimumWidth(0);
                b.setMinimumHeight(0);
                b.setPadding(0, 0, 0, 0);
                b.setBackground(null);
                b.setOnClickListener(x -> { if (!applying) events.press(id); });
                return b;
            }
            case "slider": {
                android.widget.SeekBar sb = new android.widget.SeekBar(cx);
                sb.setMax(1000);
                sb.setOnSeekBarChangeListener(new android.widget.SeekBar.OnSeekBarChangeListener() {
                    public void onProgressChanged(android.widget.SeekBar bar, int p, boolean fromUser) {
                        if (!fromUser || applying) return;
                        Node n = nodes.get(id);
                        float lo = n == null ? 0 : numf(n.props.get("min"), 0), hi = n == null ? 1 : numf(n.props.get("max"), 1);
                        events.edit(id, String.valueOf(lo + (hi - lo) * p / 1000f));
                    }
                    public void onStartTrackingTouch(android.widget.SeekBar bar) {}
                    public void onStopTrackingTouch(android.widget.SeekBar bar) {}
                });
                return sb;
            }
            case "progress": {
                android.widget.ProgressBar pb = new android.widget.ProgressBar(cx, null, android.R.attr.progressBarStyleHorizontal);
                pb.setMax(1000);
                return pb;
            }
            case "image": return new IconView(cx);
            case "picture": return new android.widget.ImageView(cx);
            case "plot": return new PlotView(cx);
            case "web": {
                android.webkit.WebView wv = new android.webkit.WebView(cx);
                wv.getSettings().setJavaScriptEnabled(true);
                wv.setWebViewClient(new android.webkit.WebViewClient());   // links open inside it
                return wv;
            }
            case "video": {
                android.widget.VideoView vv = new android.widget.VideoView(cx);
                android.widget.MediaController mc = new android.widget.MediaController(cx);
                mc.setAnchorView(vv);
                vv.setMediaController(mc);
                return vv;
            }
            case "spinner": {
                android.widget.ProgressBar pb = new android.widget.ProgressBar(cx, null, android.R.attr.progressBarStyleSmall);
                pb.setIndeterminate(true);
                return pb;
            }
            case "scroll": case "hscroll": {
                // Android's scroll view holds one frame: the content, sized from the core's content box
                FrameLayout content = new FrameLayout(cx);
                ViewGroup sv = kind.equals("scroll") ? new android.widget.ScrollView(cx) : new android.widget.HorizontalScrollView(cx);
                // a scroll bar you can see (not only while scrolling): a list shows that it scrolls
                sv.setVerticalScrollBarEnabled(kind.equals("scroll"));
                sv.setHorizontalScrollBarEnabled(kind.equals("hscroll"));
                sv.setScrollbarFadingEnabled(false);
                sv.setScrollBarStyle(View.SCROLLBARS_INSIDE_INSET);
                sv.addView(content);
                return sv;
            }
            case "frame": return new FrameLayout(cx);
            default: {
                LinearLayout l = new LinearLayout(cx);
                l.setOrientation(kind.equals("row") ? LinearLayout.HORIZONTAL : LinearLayout.VERTICAL);
                return l;
            }
        }
    }

    // ------------------------------------------------------------------------------------------ look
    private void look(View v, Node n) {
        Map<String, String> s = n.style;
        if (v instanceof android.widget.CompoundButton || v instanceof android.widget.ProgressBar) { widget(v, n); return; }
        if (v instanceof android.widget.ImageView) { picture((android.widget.ImageView) v, n); return; }
        if (v instanceof PlotView) {
            ((PlotView) v).set(n.props.get("$paint"), scale);
            background(v, s);
            if ("1".equals(n.props.get("$tap"))) {
                final long tid = n.id;
                v.setOnTouchListener((x, ev) -> {
                    if (ev.getActionMasked() == android.view.MotionEvent.ACTION_DOWN && !applying)
                        events.edit(tid, (ev.getX() / dp / scale) + " " + (ev.getY() / dp / scale));
                    return true;
                });
            } else v.setOnTouchListener(null);
            return;
        }
        if (v instanceof CodeView) {
            ((CodeView) v).set(n.props.getOrDefault("value", ""), n.props.getOrDefault("spans", ""), "1".equals(n.props.get("gutter")),
                colour(s.get("color"), 0xfff2f2f2), colour(s.get("tintColor"), 0xff7f8c98), numf(s.get("fontSize"), 13) * dp * scale,
                px(numf(s.get("padding"), 8)));
            return;
        }
        if (v instanceof android.webkit.WebView) {
            String url = n.props.getOrDefault("src", "");
            if (!url.equals(v.getTag())) { v.setTag(url); ((android.webkit.WebView) v).loadUrl(url.startsWith("asset:/") ? "file:///android_asset/" + url.substring(7) : url); }
            return;
        }
        if (v instanceof android.widget.VideoView) {
            String src = n.props.getOrDefault("src", "");
            if (!src.equals(v.getTag())) { v.setTag(src); video((android.widget.VideoView) v, src); }
            return;
        }
        if (v instanceof IconView) {
            if ("1".equals(n.props.get("$press"))) {           // a pressable icon (a tree's chevron): its own press
                final long pid = idOf(n);
                v.setClickable(true);
                v.setOnClickListener(x -> events.press(pid));
            } else { v.setOnClickListener(null); v.setClickable(false); }
            ((IconView) v).set(n.props.get("src"), colour(s.get("tintColor") != null ? s.get("tintColor") : s.get("color"), 0xff8e8e93));
            return;
        }
        background(v, s);
        float pad = numf(s.get("padding"), 0);
        if (!frames.isEmpty() && v instanceof ViewGroup) {
            // the core's boxes already include the padding: a container placing children itself would add it twice
            v.setPadding(0, 0, 0, 0);
        } else {
            v.setPadding(px(numf(s.get("paddingLeft"), pad)), px(numf(s.get("paddingTop"), pad)),
                         px(numf(s.get("paddingRight"), pad)), px(numf(s.get("paddingBottom"), pad)));
        }
        boolean press = "1".equals(n.props.get("$press"));
        if (press) {
            final long id = idOf(n);
            v.setClickable(true);
            v.setOnClickListener(x -> events.press(id));
        } else if (!(v instanceof EditText)) {
            v.setOnClickListener(null);
            v.setClickable(false);
        }
        gestures(v, n);
        if (v instanceof LinearLayout) {
            LinearLayout l = (LinearLayout) v;
            boolean row = l.getOrientation() == LinearLayout.HORIZONTAL;
            int main = gravity(s.get("justifyContent"), row), cross = gravity(s.get("alignItems"), !row);
            l.setGravity(main | cross);
        }
        if (v instanceof TextView) {
            TextView t = (TextView) v;
            t.setIncludeFontPadding(false);
            t.setTextColor(colour(s.get("color"), 0xffffffff));
            t.setTextSize(TypedValue.COMPLEX_UNIT_PX, numf(s.get("fontSize"), 14) * dp * scale);
            float w = weight(s.get("fontWeight"));
            t.setTypeface("monospace".equals(s.get("fontFamily")) ? Typeface.create(Typeface.MONOSPACE, w >= 600 ? Typeface.BOLD : Typeface.NORMAL)
                : Typeface.create(w >= 600 ? "sans-serif-medium" : w <= 300 ? "sans-serif-light" : "sans-serif", Typeface.NORMAL));
            String ta = s.get("textAlign");
            int h = "center".equals(ta) ? Gravity.CENTER_HORIZONTAL : "right".equals(ta) ? Gravity.END : Gravity.START;
            if (ta == null) {                       // no textAlign: where its parent puts it
                Node p = parentOf(n);
                String ai = p == null ? null : p.style.get("alignItems");
                if (p != null && "row".equals(p.style.get("flexDirection"))) ai = null;
                h = "center".equals(ai) ? Gravity.CENTER_HORIZONTAL : "flex-end".equals(ai) ? Gravity.END : Gravity.START;
            }
            t.setGravity(h | Gravity.CENTER_VERTICAL);
            if (v instanceof EditText) {
                EditText e = (EditText) v;
                String val = n.props.getOrDefault("value", "");
                if (!e.getText().toString().equals(val)) { e.setText(val); e.setSelection(val.length()); }
                if (n.tag.equals("textarea")) e.setGravity(Gravity.TOP | Gravity.START);
                boolean secure = "true".equals(n.props.get("secure"));
                int want = secure ? (android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD)
                                  : e.getInputType();
                if (secure && e.getInputType() != want) {
                    // single-line first: setSingleLine puts its own transformation in place of the dots
                    e.setSingleLine(true);
                    e.setInputType(want);
                    e.setTransformationMethod(android.text.method.PasswordTransformationMethod.getInstance());
                }
                e.setHint(n.props.getOrDefault("placeholder", ""));
                final long eid = n.id;
                if ("1".equals(n.props.get("$keys"))) e.setOnKeyListener((x, code, ev) -> keyCombo(eid, code, ev));
                else e.setOnKeyListener(null);
                if ("1".equals(n.props.get("$submit"))) {
                    e.setImeOptions(android.view.inputmethod.EditorInfo.IME_ACTION_SEND);
                    e.setOnEditorActionListener((x, action, ev) -> {
                        if (ev != null && ev.getAction() != android.view.KeyEvent.ACTION_DOWN) return true;
                        events.edit(eid, x.getText().toString() + "\n");
                        return true;
                    });
                } else e.setOnEditorActionListener(null);
                e.setHintTextColor(0xff8e8e93);
            } else {
                // as many lines as the core's box has room for (the core wrapped it with this phone's font widths)
                float[] fr = frames.get(n.id);
                float fs = numf(s.get("fontSize"), 14);
                boolean multi = fr != null && fr[3] > fs * 1.9f;
                t.setSingleLine(!multi);
                if (multi) t.setMaxLines(Math.max(2, Math.round(fr[3] / (fs * 1.2f))));
                t.setEllipsize(null);
            }
        }
    }

    /** A box's fill, corners and border from its style. */
    private void background(View v, Map<String, String> s) {
        String bg = s.get("backgroundColor");
        float radius = numf(s.get("borderRadius"), 0), bw = numf(s.get("borderWidth"), 0);
        if ((bg != null && !bg.equals("transparent")) || bw > 0) {
            GradientDrawable d = new GradientDrawable();
            d.setColor(bg == null ? 0 : colour(bg, 0));
            d.setCornerRadius(radius * dp * scale);
            if (bw > 0) d.setStroke(Math.max(1, px(bw)), colour(s.get("borderColor"), 0xff8e8e93));
            v.setBackground(d);
        } else if (!(v instanceof EditText)) {
            v.setBackground(null);
        }
    }

    /** Drags ($drag "N"), hover ($hover: a long press here), scroll offsets ($scroll, follow "end"), see
     *  src/forms/more4.blood for the reports. */
    private void gestures(View v, Node n) {
        String drag = n.props.get("$drag");
        if (drag != null) {
            final long did = n.id;
            final int level = (int) Math.max(0, num(drag));
            v.setOnTouchListener((x, ev) -> drag(x, did, level, ev));
        } else if (!(v instanceof EditText)) {
            v.setOnTouchListener(null);
        }
        if ("1".equals(n.props.get("$hover"))) {
            final long hid = n.id;
            v.setOnLongClickListener(x -> {
                View rv = views.get(rootId);
                int[] a = new int[2], r = new int[2];
                x.getLocationOnScreen(a);
                if (rv != null) rv.getLocationOnScreen(r);
                float k = dp * scale;
                events.edit(hid, "L " + (a[0] - r[0]) / k + " " + (a[1] - r[1]) / k + " " + x.getWidth() / k + " " + x.getHeight() / k);
                return true;
            });
        } else if (!(v instanceof EditText)) {
            v.setOnLongClickListener(null);
            v.setLongClickable(false);
        }
        if (v instanceof android.widget.ScrollView) {
            final android.widget.ScrollView sv = (android.widget.ScrollView) v;
            final long sid = n.id;
            if ("1".equals(n.props.get("$scroll"))) {
                sv.setOnScrollChangeListener((x, sx, sy, ox, oy) -> {
                    if (applying) return;
                    float off = sy / dp / scale;
                    Float last = scrolled.get(sid);
                    if (last != null && Math.abs(off - last) < 6f) return;
                    scrolled.put(sid, off);
                    sv.post(() -> events.edit(sid, String.valueOf(off)));
                });
            } else sv.setOnScrollChangeListener(null);
            if ("end".equals(n.props.get("follow"))) {
                float[] c = contents.get(n.id);
                int ch = c == null ? 0 : px(c[3]);
                Integer was = followed.get(sid);
                if (was == null || was != ch) { followed.put(sid, ch); sv.post(() -> sv.scrollTo(0, Math.max(0, ch - sv.getHeight()))); }
            }
        }
    }

    /** A drag report for element `id`: phase, the pointer in its `level`-th ancestor's box, distance moved, that
     *  box's size (form units). */
    private boolean drag(View view, long id, int level, android.view.MotionEvent ev) {
        long a = id;
        for (int i = 0; i < level; i++) { Node an = nodes.get(a); if (an == null || an.parent == 0) break; a = an.parent; }
        View av = views.get(a);
        if (av == null) av = view;
        String ph;
        switch (ev.getActionMasked()) {
            case android.view.MotionEvent.ACTION_DOWN:
                dragX0 = ev.getRawX(); dragY0 = ev.getRawY(); ph = "s";
                if (view.getParent() != null) view.getParent().requestDisallowInterceptTouchEvent(true);
                break;
            case android.view.MotionEvent.ACTION_MOVE: ph = "m"; break;
            case android.view.MotionEvent.ACTION_UP: ph = "e"; break;
            case android.view.MotionEvent.ACTION_CANCEL: ph = "c"; break;
            default: return true;
        }
        int[] loc = new int[2];
        av.getLocationOnScreen(loc);
        float k = dp * scale;
        events.edit(id, ph + " " + (ev.getRawX() - loc[0]) / k + " " + (ev.getRawY() - loc[1]) / k + " " + (ev.getRawX() - dragX0) / k
            + " " + (ev.getRawY() - dragY0) / k + " " + av.getWidth() / k + " " + av.getHeight() / k);
        return true;
    }

    /** A shortcut field's key ($keys) from a hardware keyboard: "mod+shift+k" ("" for Backspace alone). */
    private boolean keyCombo(long id, int code, android.view.KeyEvent ev) {
        if (android.view.KeyEvent.isModifierKey(code)) return false;
        if (code == android.view.KeyEvent.KEYCODE_BACK) return false;
        if (ev.getAction() != android.view.KeyEvent.ACTION_DOWN) return true;
        String name;
        switch (code) {
            case android.view.KeyEvent.KEYCODE_ENTER: name = "enter"; break;
            case android.view.KeyEvent.KEYCODE_DEL: name = "backspace"; break;
            case android.view.KeyEvent.KEYCODE_FORWARD_DEL: name = "delete"; break;
            case android.view.KeyEvent.KEYCODE_ESCAPE: name = "escape"; break;
            case android.view.KeyEvent.KEYCODE_TAB: name = "tab"; break;
            case android.view.KeyEvent.KEYCODE_SPACE: name = "space"; break;
            case android.view.KeyEvent.KEYCODE_DPAD_UP: name = "up"; break;
            case android.view.KeyEvent.KEYCODE_DPAD_DOWN: name = "down"; break;
            case android.view.KeyEvent.KEYCODE_DPAD_LEFT: name = "left"; break;
            case android.view.KeyEvent.KEYCODE_DPAD_RIGHT: name = "right"; break;
            default: {
                int ch = ev.getUnicodeChar(0);
                if (code >= android.view.KeyEvent.KEYCODE_F1 && code <= android.view.KeyEvent.KEYCODE_F12) name = "f" + (code - android.view.KeyEvent.KEYCODE_F1 + 1);
                else if (ch > 32) name = String.valueOf(Character.toLowerCase((char) ch));
                else name = android.view.KeyEvent.keyCodeToString(code).replace("KEYCODE_", "").toLowerCase(java.util.Locale.ROOT);
            }
        }
        boolean mod = ev.isCtrlPressed() || ev.isMetaPressed(), alt = ev.isAltPressed(), shift = ev.isShiftPressed();
        if (!mod && !alt && !shift && name.equals("backspace")) { events.edit(id, ""); return true; }
        events.edit(id, (mod ? "mod+" : "") + (alt ? "alt+" : "") + (shift ? "shift+" : "") + name);
        return true;
    }

    /** A native widget's state and colours: checked, value (min..max), tintColor, disabled. */
    private void widget(View v, Node n) {
        String tint = n.style.get("tintColor");
        android.content.res.ColorStateList c = tint == null ? null : android.content.res.ColorStateList.valueOf(colour(tint, 0xffdc1f3a));
        v.setEnabled(!"true".equals(n.props.get("disabled")));
        if (v instanceof android.widget.CompoundButton) {
            android.widget.CompoundButton b = (android.widget.CompoundButton) v;
            boolean on = "true".equals(n.props.get("checked")) || "1".equals(n.props.get("checked"));
            if (b.isChecked() != on) b.setChecked(on);
            int accent = colour(tint, 0xffdc1f3a);
            if (b instanceof android.widget.Switch) {
                // on: accent knob on a half-strength accent track; off: a light knob on a grey track
                int[][] st = { { android.R.attr.state_checked }, {} };
                ((android.widget.Switch) b).setThumbTintList(new android.content.res.ColorStateList(st, new int[] { accent, 0xfff2f2f2 }));
                ((android.widget.Switch) b).setTrackTintList(new android.content.res.ColorStateList(st, new int[] { (accent & 0x00ffffff) | 0x80000000, 0xff636366 }));
            } else {
                int[][] st = { { android.R.attr.state_checked }, {} };
                b.setButtonTintList(new android.content.res.ColorStateList(st, new int[] { accent, 0xff8e8e93 }));
            }
            return;
        }
        android.widget.ProgressBar pb = (android.widget.ProgressBar) v;
        if (pb.isIndeterminate()) { if (c != null) pb.setIndeterminateTintList(c); return; }
        float lo = numf(n.props.get("min"), 0), hi = numf(n.props.get("max"), 1), val = numf(n.props.get("value"), lo);
        int p = hi > lo ? Math.round((val - lo) / (hi - lo) * 1000) : 0;
        if (pb.getProgress() != p) pb.setProgress(Math.max(0, Math.min(1000, p)));
        if (c != null) { pb.setProgressTintList(c); if (pb instanceof android.widget.SeekBar) ((android.widget.SeekBar) pb).setThumbTintList(c); }
    }

    /** How a child sits in its parent: absolutely at left/top (frame), or in the row / column. */
    private ViewGroup.LayoutParams params(Node parent, ViewGroup g, Node c, boolean first) {
        float[] cf = frames.get(c.id), pf = contents.containsKey(parent.id) ? contents.get(parent.id) : frames.get(parent.id);
        if (cf != null && pf != null) {
            // the core's box, relative to the parent's; edges from one grid so neighbours meet exactly
            int l = px(cf[0]) - px(pf[0]), t = px(cf[1]) - px(pf[1]);
            int w = px(cf[0] + cf[2]) - px(cf[0]), h = px(cf[1] + cf[3]) - px(cf[1]);
            View cv = views.get(c.id);
            if (cv instanceof android.widget.CompoundButton) {
                // Android's CheckBox / Switch have a built-in size (with padding) larger than the box: keep it and
                // scale the widget down into the box, centred, so it shows whole and lines up
                cv.measure(View.MeasureSpec.UNSPECIFIED, View.MeasureSpec.UNSPECIFIED);
                int iw = Math.max(1, cv.getMeasuredWidth()), ih = Math.max(1, cv.getMeasuredHeight());
                // a CheckBox / RadioButton picture is 32 dp with the visible box (~18 dp) in its middle: scale by
                // the visible part so the box itself fills the core's box; a Switch is scaled whole
                float visible = (cv instanceof android.widget.Switch) ? 1f : 0.58f;
                float k = Math.min(2.5f, Math.min(w / (iw * visible), h / (ih * visible)));
                cv.setPivotX(0);
                cv.setPivotY(0);
                cv.setScaleX(k);
                cv.setScaleY(k);
                FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(iw, ih);
                lp.leftMargin = l + Math.round((w - iw * k) / 2);
                lp.topMargin = t + Math.round((h - ih * k) / 2);
                return lp;
            }
            if (cv instanceof android.widget.SeekBar) {
                // a SeekBar keeps its own height (thumb + touch area), centred on the box
                cv.measure(View.MeasureSpec.UNSPECIFIED, View.MeasureSpec.UNSPECIFIED);
                int ih = Math.max(h, cv.getMeasuredHeight());
                FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(w, ih);
                lp.leftMargin = l;
                lp.topMargin = t + (h - ih) / 2;
                return lp;
            }
            FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(w, h);
            lp.leftMargin = l;
            lp.topMargin = t;
            return lp;
        }
        Map<String, String> s = c.style;
        int w = s.containsKey("width") ? px(numf(s.get("width"), 0)) : ViewGroup.LayoutParams.WRAP_CONTENT;
        int h = s.containsKey("height") ? px(numf(s.get("height"), 0)) : ViewGroup.LayoutParams.WRAP_CONTENT;
        if (g instanceof FrameLayout) {
            if ("absolute".equals(s.get("position"))) {
                float x = numf(s.get("left"), 0), y = numf(s.get("top"), 0);
                // edges from one grid: neighbours line up, gaps stay equal
                int l = px(x), t = px(y);
                if (s.containsKey("width")) w = px(x + numf(s.get("width"), 0)) - l;
                if (s.containsKey("height")) h = px(y + numf(s.get("height"), 0)) - t;
                FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(w, h);
                lp.leftMargin = l;
                lp.topMargin = t;
                return lp;
            }
            return new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
        }
        boolean row = ((LinearLayout) g).getOrientation() == LinearLayout.HORIZONTAL;
        float grow = numf(s.get("flexGrow"), 0);
        if (c.tag.equals("text") && !row && w == ViewGroup.LayoutParams.WRAP_CONTENT) w = ViewGroup.LayoutParams.MATCH_PARENT;
        if (c.tag.equals("input") && !row && w == ViewGroup.LayoutParams.WRAP_CONTENT) w = ViewGroup.LayoutParams.MATCH_PARENT;
        if (grow > 0) { if (row) w = 0; else h = 0; }
        if (!row && w == ViewGroup.LayoutParams.WRAP_CONTENT && (parent.style.get("alignItems") == null || "stretch".equals(parent.style.get("alignItems"))))
            w = ViewGroup.LayoutParams.MATCH_PARENT;
        if (row && h == ViewGroup.LayoutParams.WRAP_CONTENT && (parent.style.get("alignItems") == null || "stretch".equals(parent.style.get("alignItems"))))
            h = ViewGroup.LayoutParams.MATCH_PARENT;
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(w, h, grow);
        int gap = first ? 0 : px(numf(parent.style.get("gap"), 0));
        if (row) lp.leftMargin = gap; else lp.topMargin = gap;
        return lp;
    }

    // ------------------------------------------------------------------------------------------ helpers
    private static long idOf(Node n) { return n.id; }
    private Node parentOf(Node n) { return nodes.get(n.parent); }

    private static int gravity(String v, boolean horizontal) {
        if ("center".equals(v)) return horizontal ? Gravity.CENTER_HORIZONTAL : Gravity.CENTER_VERTICAL;
        if ("flex-end".equals(v) || "end".equals(v)) return horizontal ? Gravity.END : Gravity.BOTTOM;
        return horizontal ? Gravity.START : Gravity.TOP;
    }

    private static void detach(View v) { if (v != null && v.getParent() instanceof ViewGroup) ((ViewGroup) v.getParent()).removeView(v); }
    private int px(float units) { return Math.round(units * dp * scale); }
    private static String at(String[] f, int i) { return i < f.length ? f[i] : ""; }
    private static long num(String s) { try { return Long.parseLong(s.trim()); } catch (Exception e) { return 0; } }
    private static float numf(String s, float none) {
        if (s == null || s.isEmpty()) return none;
        try { return Float.parseFloat(s.endsWith("px") ? s.substring(0, s.length() - 2) : s); } catch (Exception e) { return none; }
    }
    /** CSS font weight: a number, "bold" (700) or "normal" (400). */
    private static float weight(String w) {
        if (w == null) return 400;
        if (w.equals("bold")) return 700;
        if (w.equals("normal")) return 400;
        return numf(w, 400);
    }

    /** Plays `src`: a URL, a file, or "asset:/name.mp4" (copied out of the APK once: the player needs a file). */
    private void video(android.widget.VideoView vv, String src) {
        try {
            if (src.startsWith("asset:/")) {
                java.io.File f = new java.io.File(cx.getCacheDir(), src.substring(7).replace('/', '_'));
                if (!f.exists()) {
                    try (java.io.InputStream in = cx.getAssets().open(src.substring(7)); java.io.OutputStream out = new java.io.FileOutputStream(f)) {
                        byte[] buf = new byte[65536];
                        for (int r; (r = in.read(buf)) > 0; ) out.write(buf, 0, r);
                    }
                }
                vv.setVideoPath(f.getPath());
            } else if (src.contains("://")) {
                vv.setVideoURI(android.net.Uri.parse(src));
            } else {
                vv.setVideoPath(src);
            }
            vv.setOnPreparedListener(mp -> vv.seekTo(1));      // shows the first picture, waits for play
        } catch (Exception e) { /* nothing to play */ }
    }

    static int colourOf(String s, int none) { return colour(s, none); }

    private static boolean isPicture(String src) {
        if (src == null) return false;
        String l = src.toLowerCase(java.util.Locale.ROOT);
        return l.endsWith(".png") || l.endsWith(".jpg") || l.endsWith(".jpeg") || l.endsWith(".webp") || l.endsWith(".gif") || l.endsWith(".bmp");
    }

    /** Decoded pictures by src ("asset:/x.png" from the APK's assets, or a file path), once each. */
    private final Map<String, android.graphics.Bitmap> bitmaps = new HashMap<>();

    private void picture(android.widget.ImageView iv, Node n) {
        String src = n.props.getOrDefault("src", "");
        android.graphics.Bitmap bm = bitmaps.get(src);
        if (bm == null && !bitmaps.containsKey(src)) {
            try (java.io.InputStream in = src.startsWith("asset:/") ? cx.getAssets().open(src.substring(7)) : new java.io.FileInputStream(src)) {
                bm = android.graphics.BitmapFactory.decodeStream(in);
            } catch (Exception e) { bm = null; }
            bitmaps.put(src, bm);
        }
        if (bm != null && iv.getTag() != bm) { iv.setImageBitmap(bm); iv.setTag(bm); }
        String fit = n.props.getOrDefault("resizeMode", "cover");
        iv.setScaleType(fit.equals("contain") ? android.widget.ImageView.ScaleType.FIT_CENTER
            : fit.equals("stretch") ? android.widget.ImageView.ScaleType.FIT_XY : android.widget.ImageView.ScaleType.CENTER_CROP);
        float radius = numf(n.style.get("borderRadius"), 0);
        if (radius > 0) {
            GradientDrawable d = new GradientDrawable();
            d.setCornerRadius(radius * dp * scale);
            iv.setBackground(d);
            iv.setClipToOutline(true);
        }
    }

    private static int colour(String s, int none) {
        if (s == null || s.isEmpty()) return none;
        if (s.equals("transparent")) return 0;
        s = s.trim();
        // CSS order (#rrggbbaa, rgba()) -> Android's (#aarrggbb)
        if (s.startsWith("#") && (s.length() == 4 || s.length() == 5)) {       // #rgb, #rgba -> #rrggbb(aa)
            StringBuilder b = new StringBuilder("#");
            for (int i = 1; i < s.length(); i++) b.append(s.charAt(i)).append(s.charAt(i));
            s = b.toString();
        }
        if (s.startsWith("#") && s.length() == 9) s = "#" + s.substring(7, 9) + s.substring(1, 7);
        if (s.startsWith("rgb")) {
            try {
                String[] v = s.substring(s.indexOf('(') + 1, s.lastIndexOf(')')).split(",");
                int a = v.length > 3 ? Math.round(Float.parseFloat(v[3].trim()) * 255) : 255;
                return android.graphics.Color.argb(a, Integer.parseInt(v[0].trim()), Integer.parseInt(v[1].trim()), Integer.parseInt(v[2].trim()));
            } catch (Exception e) { return none; }
        }
        try { return android.graphics.Color.parseColor(s); } catch (IllegalArgumentException e) { return none; }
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
