package dev.bloodcell;

import android.content.Context;
import android.graphics.Typeface;
import android.text.Editable;
import android.text.Spannable;
import android.text.TextWatcher;
import android.text.style.ForegroundColorSpan;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/**
 * A code element: line numbers beside a multi-line monospace EditText whose text is coloured from the element's
 * "spans" prop (per line "start,length,colour;...", in characters, as src/forms/more4.blood code_spans writes
 * them). Both scroll together. Typing sends the whole text.
 */
final class CodeView extends ScrollView {
    interface Edits { void edit(String text); }

    private final TextView numbers;
    private final EditText text;
    private boolean setting;
    private String spans = "";

    CodeView(Context cx, Edits edits) {
        super(cx);
        setFillViewport(true);
        LinearLayout row = new LinearLayout(cx);
        row.setOrientation(LinearLayout.HORIZONTAL);
        numbers = new TextView(cx);
        numbers.setTypeface(Typeface.MONOSPACE);
        numbers.setGravity(Gravity.END | Gravity.TOP);
        numbers.setIncludeFontPadding(false);
        text = new EditText(cx);
        text.setTypeface(Typeface.MONOSPACE);
        text.setBackground(null);
        text.setIncludeFontPadding(false);
        text.setGravity(Gravity.TOP | Gravity.START);
        text.setSingleLine(false);
        text.setHorizontallyScrolling(false);
        text.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_FLAG_MULTI_LINE
            | android.text.InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        text.setPadding(0, 0, 0, 0);
        text.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
            public void onTextChanged(CharSequence s, int a, int b, int c) {}
            public void afterTextChanged(Editable s) { if (!setting) edits.edit(s.toString()); }
        });
        row.addView(numbers, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        LinearLayout.LayoutParams tp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        row.addView(text, tp);
        addView(row, new ScrollView.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
    }

    void set(String value, String spans, boolean gutter, int fg, int muted, float px, int pad) {
        setting = true;
        try {
            text.setTextSize(TypedValue.COMPLEX_UNIT_PX, px);
            numbers.setTextSize(TypedValue.COMPLEX_UNIT_PX, px);
            text.setTextColor(fg);
            numbers.setTextColor(muted);
            // the same line height in both columns
            text.setLineSpacing(0f, 1.0f);
            numbers.setLineSpacing(0f, 1.0f);
            setPadding(pad, pad, pad, pad);
            numbers.setVisibility(gutter ? VISIBLE : GONE);
            numbers.setPadding(0, 0, Math.round(px * 0.8f), 0);
            int lines = value.isEmpty() ? 1 : value.split("\n", -1).length;
            StringBuilder b = new StringBuilder();
            for (int i = 1; i <= lines; i++) { if (i > 1) b.append('\n'); b.append(i); }
            if (!numbers.getText().toString().contentEquals(b)) numbers.setText(b);
            Editable e = text.getText();
            if (!e.toString().equals(value)) {
                int caret = Math.min(text.getSelectionStart(), value.length());
                text.setText(value);
                text.setSelection(Math.max(0, caret));
                e = text.getText();
                this.spans = "";
            }
            if (!spans.equals(this.spans)) { this.spans = spans; colour(e, value, spans); }
        } finally {
            setting = false;
        }
    }

    /** The token colours: old spans off, the new ones on, by line and character. */
    private static void colour(Editable e, String value, String spans) {
        for (ForegroundColorSpan old : e.getSpans(0, e.length(), ForegroundColorSpan.class)) e.removeSpan(old);
        String[] lines = value.split("\n", -1);
        String[] sp = spans.split("\n", -1);
        int lineStart = 0;
        for (int i = 0; i < lines.length; i++) {
            if (i < sp.length && !sp[i].isEmpty()) {
                for (String tok : sp[i].split(";")) {
                    String[] f = tok.split(",");
                    if (f.length != 3) continue;
                    try {
                        int s = Integer.parseInt(f[0]), n = Integer.parseInt(f[1]);
                        int cps = lines[i].codePointCount(0, lines[i].length());
                        if (s >= cps) continue;
                        int a = lineStart + lines[i].offsetByCodePoints(0, s);
                        int z = lineStart + lines[i].offsetByCodePoints(0, Math.min(cps, s + n));
                        e.setSpan(new ForegroundColorSpan(Mounter.colourOf(f[2], 0xffffffff)), a, z, Spannable.SPAN_EXCLUSIVE_EXCLUSIVE);
                    } catch (RuntimeException ex) { /* a bad token: skipped */ }
                }
            }
            lineStart += lines[i].length() + 1;
        }
    }
}
