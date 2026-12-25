// Bloodcell, Linux host: real GTK 4 widgets driven from Blood.
//
// Blood owns the app (state, view, messages); this file only creates, updates, places and removes native widgets
// and queues what the user did. Blood pulls events with blood_cell_next_event (no C -> Blood callbacks).
//
// Widgets are numbered by the host (1, 2, ...); 0 is the window's content. Every widget lives in a parent
// container (0, a View, or a pressable View) after a sibling (0 = first). Strings arrive as (pointer, length),
// UTF-8, not NUL-terminated. The host holds a reference on each widget until Blood removes it, so removing a
// container never leaves its children dangling.
#if __has_include(<gtk/gtk.h>)
#include <gtk/gtk.h>
#include <stdint.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>

#define CELL_MAX_WIDGETS 16384
#define CELL_QUEUE 256

enum { CELL_EV_NONE = 0, CELL_EV_CLICK = 1, CELL_EV_CLOSED = 2, CELL_EV_TEXT = 3 };
enum {
    CELL_KIND_BUTTON = 1,      // GtkButton with a label
    CELL_KIND_TEXT = 2,        // GtkLabel
    CELL_KIND_FIELD = 3,       // GtkEntry
    CELL_KIND_COLUMN = 4,      // GtkBox, vertical
    CELL_KIND_ROW = 5,         // GtkBox, horizontal
    CELL_KIND_PRESSABLE = 6,   // GtkButton whose content is a vertical GtkBox (a View with onPress)
};

static GtkWidget *cell_window;
static GtkWidget *cell_root;                       // vertical GtkBox: the window's content (container 0)
static GtkWidget *cell_widgets[CELL_MAX_WIDGETS];
static GtkWidget *cell_inner[CELL_MAX_WIDGETS];    // where a container's children go (the box inside a pressable)
static GtkWidget *cell_box_of[CELL_MAX_WIDGETS];   // the box a widget sits in
static int32_t cell_kind[CELL_MAX_WIDGETS];
static int32_t cell_count;
static int32_t cell_queue_kind[CELL_QUEUE], cell_queue_id[CELL_QUEUE];
static int32_t cell_head, cell_tail;
static int cell_closed;
static int cell_setting;                           // >0 while Blood sets a field's text: not a user edit
static char *cell_event_text;                      // text of the last CELL_EV_TEXT taken by blood_cell_next_event
static char *cell_css[CELL_MAX_WIDGETS];            // each widget's own CSS rules ("#cellN { ... }"), or NULL
static char cell_align_items[CELL_MAX_WIDGETS];     // a container's alignItems: 0 stretch, 's' start, 'c' center, 'e' end
static GtkCssProvider *cell_provider;              // one provider holding every widget's rules
static int cell_css_dirty;

static char *cell_dup(const uint8_t *p, size_t n) {
    char *s = malloc(n + 1);
    if (!s) return NULL;
    if (n) memcpy(s, p, n);
    s[n] = 0;
    return s;
}

static int cell_valid(int32_t id) { return id > 0 && id <= cell_count && cell_widgets[id] != NULL; }

static void cell_push(int32_t kind, int32_t id) {
    int32_t next = (cell_tail + 1) % CELL_QUEUE;
    if (next == cell_head) return;                 // full: drop (a person cannot act 256 times per pass)
    cell_queue_kind[cell_tail] = kind;
    cell_queue_id[cell_tail] = id;
    cell_tail = next;
}

static gboolean cell_on_close(GtkWindow *w, gpointer data) {
    (void)w; (void)data;
    cell_closed = 1;
    cell_push(CELL_EV_CLOSED, 0);
    return TRUE;                                  // Blood decides; it ends the loop and calls blood_cell_app_close
}

static void cell_on_clicked(GtkButton *b, gpointer data) {
    (void)b;
    cell_push(CELL_EV_CLICK, (int32_t)(intptr_t)data);
}

static void cell_on_changed(GtkEditable *e, gpointer data) {
    (void)e;
    if (cell_setting) return;
    cell_push(CELL_EV_TEXT, (int32_t)(intptr_t)data);
}

// Opens the window. 0 = ok, -1 = no display.
int32_t blood_cell_app_open(const uint8_t *title, size_t title_n, int32_t w, int32_t h) {
    if (!gtk_init_check()) return -1;
    char *t = cell_dup(title, title_n);
    cell_window = gtk_window_new();
    gtk_window_set_title(GTK_WINDOW(cell_window), t ? t : "");
    free(t);
    gtk_window_set_default_size(GTK_WINDOW(cell_window), w, h);
    // the app owns the whole window: no margin; its top View sets padding and background
    cell_root = gtk_box_new(GTK_ORIENTATION_VERTICAL, 0);
    gtk_window_set_child(GTK_WINDOW(cell_window), cell_root);
    g_signal_connect(cell_window, "close-request", G_CALLBACK(cell_on_close), NULL);
    gtk_window_present(GTK_WINDOW(cell_window));
    return 0;
}

static GtkWidget *cell_container(int32_t parent) {
    if (parent == 0) return cell_root;
    if (!cell_valid(parent)) return NULL;
    return cell_inner[parent];
}

// Puts `w` into `box` right after sibling `after` (0: first).
static void cell_place(GtkWidget *box, GtkWidget *w, int32_t after, int fresh) {
    GtkWidget *sib = cell_valid(after) && cell_box_of[after] == box ? cell_widgets[after] : NULL;
    if (fresh) gtk_box_insert_child_after(GTK_BOX(box), w, sib);
    else gtk_box_reorder_child_after(GTK_BOX(box), w, sib);
}

static GtkAlign cell_galign(char a) {
    return a == 's' ? GTK_ALIGN_START : a == 'c' ? GTK_ALIGN_CENTER : a == 'e' ? GTK_ALIGN_END : GTK_ALIGN_FILL;
}

static int cell_is_row(int32_t id) { return id > 0 && cell_kind[id] == CELL_KIND_ROW; }  // 0 = window: a column

// alignItems of the container puts its children on the cross axis (a row's children vertically, a column's
// children horizontally).
static void cell_align_child(int32_t parent, GtkWidget *w) {
    if (parent <= 0 || !cell_align_items[parent]) return;
    GtkAlign a = cell_galign(cell_align_items[parent]);
    if (cell_is_row(parent)) gtk_widget_set_valign(w, a); else gtk_widget_set_halign(w, a);
}

static int32_t cell_parent_of(int32_t id) {
    for (int32_t p = 1; p <= cell_count; p++)
        if (cell_widgets[p] && cell_inner[p] && cell_inner[p] == cell_box_of[id]) return p;
    return 0;
}

static char cell_align_code(const char *v) {
    if (!strcmp(v, "center")) return 'c';
    if (!strcmp(v, "flex-start") || !strcmp(v, "start")) return 's';
    if (!strcmp(v, "flex-end") || !strcmp(v, "end")) return 'e';
    return 0;
}

static int cell_is_color_prop(const char *k) {
    return !strcmp(k, "backgroundColor") || !strcmp(k, "color") || !strcmp(k, "borderColor");
}

// Applies a style: "name:value;name:value" with the TSX style names. Layout props go to GTK's layout; looks go
// to this widget's own CSS rules. Unknown props are ignored.
int32_t blood_cell_widget_set_style(int32_t id, const uint8_t *style, size_t style_n) {
    if (!cell_valid(id)) return -1;
    GtkWidget *w = cell_widgets[id];
    char *st = cell_dup(style, style_n);
    if (!st) return -1;
    GString *css = g_string_new(NULL);
    GString *hover = g_string_new(NULL);
    int width = -1, height = -1, has_bg = 0;
    double flex = 0;
    int32_t parent = cell_parent_of(id);
    char *save = NULL;
    for (char *pair = strtok_r(st, ";", &save); pair; pair = strtok_r(NULL, ";", &save)) {
        char *colon = strchr(pair, ':');
        if (!colon) continue;
        *colon = 0;
        const char *k = pair, *v = colon + 1;
        double n = atof(v);
        if (!strcmp(k, "gap")) {
            if (cell_inner[id]) gtk_box_set_spacing(GTK_BOX(cell_inner[id]), (int)n);
        } else if (!strcmp(k, "flex") || !strcmp(k, "flexGrow")) {
            flex = n;
        } else if (!strcmp(k, "width")) {
            width = (int)n;
        } else if (!strcmp(k, "height")) {
            height = (int)n;
        } else if (!strcmp(k, "alignItems")) {
            cell_align_items[id] = cell_align_code(v);
        } else if (!strcmp(k, "justifyContent")) {
            // a box keeps its children packed at the start; "center" / "flex-end" move the whole box on its main axis
            GtkWidget *box = cell_inner[id] ? cell_inner[id] : w;
            if (cell_kind[id] == CELL_KIND_ROW) gtk_widget_set_halign(box, cell_galign(cell_align_code(v)));
            else gtk_widget_set_valign(box, cell_galign(cell_align_code(v)));
        } else if (!strcmp(k, "textAlign") && cell_kind[id] == CELL_KIND_TEXT) {
            gtk_label_set_xalign(GTK_LABEL(w), !strcmp(v, "center") ? 0.5f : !strcmp(v, "right") ? 1.0f : 0.0f);
            gtk_label_set_justify(GTK_LABEL(w), !strcmp(v, "center") ? GTK_JUSTIFY_CENTER
                                                : !strcmp(v, "right") ? GTK_JUSTIFY_RIGHT : GTK_JUSTIFY_LEFT);
        } else if (cell_is_color_prop(k)) {
            const char *prop = !strcmp(k, "backgroundColor") ? "background" : !strcmp(k, "color") ? "color" : "border-color";
            g_string_append_printf(css, "%s:%s;", prop, v);
            if (!strcmp(k, "backgroundColor")) has_bg = 1;
        } else if (!strcmp(k, "fontSize")) {
            g_string_append_printf(css, "font-size:%gpx;", n);
        } else if (!strcmp(k, "fontWeight")) {
            g_string_append_printf(css, "font-weight:%s;", v);
        } else if (!strcmp(k, "borderRadius")) {
            g_string_append_printf(css, "border-radius:%gpx;", n);
        } else if (!strcmp(k, "borderWidth")) {
            g_string_append_printf(css, "border-width:%gpx;border-style:solid;", n);
        } else if (!strcmp(k, "padding")) {
            g_string_append_printf(css, "padding:%gpx;", n);
        } else if (!strcmp(k, "paddingVertical")) {
            g_string_append_printf(css, "padding-top:%gpx;padding-bottom:%gpx;", n, n);
        } else if (!strcmp(k, "paddingHorizontal")) {
            g_string_append_printf(css, "padding-left:%gpx;padding-right:%gpx;", n, n);
        } else if (!strcmp(k, "paddingTop") || !strcmp(k, "paddingBottom") || !strcmp(k, "paddingLeft")
                   || !strcmp(k, "paddingRight")) {
            g_string_append_printf(css, "padding-%s:%gpx;", k + 7, n);   // "Top" -> "top" below
        } else if (!strcmp(k, "opacity")) {
            gtk_widget_set_opacity(w, n);
        }
    }
    free(st);
    // padding-Top -> padding-top (GTK CSS is lower case)
    for (char *c = css->str; *c; c++) if (*c >= 'A' && *c <= 'Z' && c > css->str && c[-1] == '-') *c += 32;
    gtk_widget_set_size_request(w, width, height);
    if (flex > 0) {
        if (cell_is_row(parent)) gtk_widget_set_hexpand(w, TRUE); else gtk_widget_set_vexpand(w, TRUE);
        if (cell_is_row(parent)) gtk_widget_set_halign(w, GTK_ALIGN_FILL); else gtk_widget_set_valign(w, GTK_ALIGN_FILL);
    }
    // a coloured button: its own fill instead of the theme's, a little lighter on hover, darker when pressed
    if (has_bg && (cell_kind[id] == CELL_KIND_BUTTON || cell_kind[id] == CELL_KIND_PRESSABLE)) {
        g_string_append(css, "background-image:none;border:none;box-shadow:none;outline:none;");
        g_string_append_printf(hover, "#cell%d:hover{filter:brightness(1.12);}#cell%d:active{filter:brightness(0.85);}", id, id);
    }
    char *rules = css->len ? g_strdup_printf("#cell%d{%s}%s", id, css->str, hover->str) : NULL;
    g_string_free(css, TRUE);
    g_string_free(hover, TRUE);
    if ((rules == NULL) != (cell_css[id] == NULL) || (rules && strcmp(rules, cell_css[id]))) cell_css_dirty = 1;
    g_free(cell_css[id]);
    cell_css[id] = rules;
    return 0;
}

// Reloads the one CSS provider with every widget's rules (only when some widget's rules changed).
static void cell_flush_css(void) {
    if (!cell_css_dirty) return;
    cell_css_dirty = 0;
    GString *all = g_string_new(NULL);
    for (int32_t i = 1; i <= cell_count; i++) if (cell_widgets[i] && cell_css[i]) g_string_append(all, cell_css[i]);
    if (!cell_provider) {
        cell_provider = gtk_css_provider_new();
        gtk_style_context_add_provider_for_display(gdk_display_get_default(), GTK_STYLE_PROVIDER(cell_provider),
                                                   GTK_STYLE_PROVIDER_PRIORITY_APPLICATION + 1);
    }
    gtk_css_provider_load_from_string(cell_provider, all->str);
    g_string_free(all, TRUE);
}

// A native widget of `kind` (see the enum) in container `parent`, after sibling `after`. Returns its id, or -1.
int32_t blood_cell_widget_new(int32_t kind, int32_t parent, int32_t after, const uint8_t *text, size_t text_n) {
    GtkWidget *box = cell_container(parent);
    if (!box || cell_count + 1 >= CELL_MAX_WIDGETS) return -1;
    char *t = cell_dup(text, text_n);
    const char *v = t ? t : "";
    GtkWidget *w = NULL, *inner = NULL;
    int32_t id = cell_count + 1;
    switch (kind) {
    case CELL_KIND_BUTTON:
        w = gtk_button_new_with_label(v);
        g_signal_connect(w, "clicked", G_CALLBACK(cell_on_clicked), (gpointer)(intptr_t)id);
        break;
    case CELL_KIND_TEXT:
        w = gtk_label_new(v);
        gtk_label_set_wrap(GTK_LABEL(w), TRUE);
        gtk_label_set_xalign(GTK_LABEL(w), 0.0f);
        break;
    case CELL_KIND_FIELD:
        w = gtk_entry_new();
        cell_setting++;
        gtk_editable_set_text(GTK_EDITABLE(w), v);
        cell_setting--;
        g_signal_connect(w, "changed", G_CALLBACK(cell_on_changed), (gpointer)(intptr_t)id);
        break;
    case CELL_KIND_COLUMN:
    case CELL_KIND_ROW:
        w = gtk_box_new(kind == CELL_KIND_ROW ? GTK_ORIENTATION_HORIZONTAL : GTK_ORIENTATION_VERTICAL, 8);
        inner = w;
        break;
    case CELL_KIND_PRESSABLE:
        w = gtk_button_new();
        inner = gtk_box_new(GTK_ORIENTATION_VERTICAL, 4);
        gtk_widget_set_halign(inner, GTK_ALIGN_CENTER);
        gtk_button_set_child(GTK_BUTTON(w), inner);
        g_signal_connect(w, "clicked", G_CALLBACK(cell_on_clicked), (gpointer)(intptr_t)id);
        break;
    default:
        free(t);
        return -1;
    }
    free(t);
    g_object_ref_sink(w);                         // ours until blood_cell_widget_remove
    cell_count = id;
    cell_widgets[id] = w;
    cell_inner[id] = inner;
    cell_kind[id] = kind;
    cell_box_of[id] = box;
    char name[32];
    snprintf(name, sizeof name, "cell%d", id);
    gtk_widget_set_name(w, name);
    cell_align_child(parent, w);
    cell_place(box, w, after, 1);
    return id;
}

// Moves a widget so it sits right after sibling `after` (0: first) in its container.
int32_t blood_cell_widget_place(int32_t id, int32_t after) {
    if (!cell_valid(id) || gtk_widget_get_parent(cell_widgets[id]) != cell_box_of[id]) return -1;
    cell_place(cell_box_of[id], cell_widgets[id], after, 0);
    return 0;
}

// New text: a button's label, a text's text, or a field's value. The field's caret stays where it is when the
// text is unchanged (the usual case: Blood echoes back what the user typed).
int32_t blood_cell_widget_set_text(int32_t id, const uint8_t *text, size_t text_n) {
    if (!cell_valid(id)) return -1;
    char *t = cell_dup(text, text_n);
    const char *v = t ? t : "";
    switch (cell_kind[id]) {
    case CELL_KIND_BUTTON: gtk_button_set_label(GTK_BUTTON(cell_widgets[id]), v); break;
    case CELL_KIND_TEXT: gtk_label_set_text(GTK_LABEL(cell_widgets[id]), v); break;
    case CELL_KIND_FIELD:
        if (strcmp(gtk_editable_get_text(GTK_EDITABLE(cell_widgets[id])), v) != 0) {
            cell_setting++;
            gtk_editable_set_text(GTK_EDITABLE(cell_widgets[id]), v);
            cell_setting--;
        }
        break;
    default: break;
    }
    free(t);
    return 0;
}

// Placeholder text of a field (grey hint while empty).
int32_t blood_cell_field_set_placeholder(int32_t id, const uint8_t *text, size_t text_n) {
    if (!cell_valid(id) || cell_kind[id] != CELL_KIND_FIELD) return -1;
    char *t = cell_dup(text, text_n);
    gtk_entry_set_placeholder_text(GTK_ENTRY(cell_widgets[id]), t ? t : "");
    free(t);
    return 0;
}

// Takes a widget out of its container and drops the host's reference. Removing a container takes its children
// off the screen with it; Blood removes their ids as well, which then only drops the references.
int32_t blood_cell_widget_remove(int32_t id) {
    if (!cell_valid(id)) return -1;
    GtkWidget *w = cell_widgets[id];
    if (gtk_widget_get_parent(w) == cell_box_of[id]) gtk_box_remove(GTK_BOX(cell_box_of[id]), w);
    cell_widgets[id] = NULL;
    cell_inner[id] = NULL;
    cell_box_of[id] = NULL;
    cell_align_items[id] = 0;
    if (cell_css[id]) { g_free(cell_css[id]); cell_css[id] = NULL; cell_css_dirty = 1; }
    g_object_unref(w);
    return 0;
}

// The text of the last CELL_EV_TEXT: its length in bytes, then a copy into Blood's buffer.
int32_t blood_cell_event_text_len(void) { return cell_event_text ? (int32_t)strlen(cell_event_text) : 0; }

int32_t blood_cell_event_text_copy(uint8_t *out, size_t out_n) {
    size_t n = cell_event_text ? strlen(cell_event_text) : 0;
    if (n > out_n) n = out_n;
    if (n) memcpy(out, cell_event_text, n);
    return (int32_t)n;
}

// Runs GTK until something happened. Returns the event kind (1 click, 2 window closed, 3 text) and its widget.
int32_t blood_cell_next_event(int32_t *out_id) {
    cell_flush_css();
    while (cell_head == cell_tail) {
        if (cell_closed) { *out_id = 0; return CELL_EV_CLOSED; }
        g_main_context_iteration(NULL, TRUE);
    }
    int32_t kind = cell_queue_kind[cell_head];
    *out_id = cell_queue_id[cell_head];
    cell_head = (cell_head + 1) % CELL_QUEUE;
    if (kind == CELL_EV_TEXT) {
        g_free(cell_event_text);
        GtkWidget *w = cell_valid(*out_id) ? cell_widgets[*out_id] : NULL;
        cell_event_text = g_strdup(w ? gtk_editable_get_text(GTK_EDITABLE(w)) : "");
    }
    return kind;
}

void blood_cell_app_close(void) {
    if (cell_window) gtk_window_destroy(GTK_WINDOW(cell_window));
    cell_window = NULL;
    while (g_main_context_iteration(NULL, FALSE)) {}
}

#else
// No GTK 4 here (e.g. a phone build): the GTK host is not built; its calls fail, and apps use the GPU host.
#include <stdint.h>
#include <stddef.h>
int32_t blood_cell_app_open(const uint8_t *t, size_t n, int32_t w, int32_t h) { (void)t; (void)n; (void)w; (void)h; return -1; }
int32_t blood_cell_widget_new(int32_t k, int32_t p, int32_t a, const uint8_t *t, size_t n) { (void)k; (void)p; (void)a; (void)t; (void)n; return -1; }
int32_t blood_cell_widget_place(int32_t id, int32_t a) { (void)id; (void)a; return -1; }
int32_t blood_cell_widget_set_text(int32_t id, const uint8_t *t, size_t n) { (void)id; (void)t; (void)n; return -1; }
int32_t blood_cell_widget_set_style(int32_t id, const uint8_t *t, size_t n) { (void)id; (void)t; (void)n; return -1; }
int32_t blood_cell_field_set_placeholder(int32_t id, const uint8_t *t, size_t n) { (void)id; (void)t; (void)n; return -1; }
int32_t blood_cell_widget_remove(int32_t id) { (void)id; return -1; }
int32_t blood_cell_event_text_len(void) { return 0; }
int32_t blood_cell_event_text_copy(uint8_t *o, size_t n) { (void)o; (void)n; return 0; }
int32_t blood_cell_next_event(int32_t *id) { *id = 0; return 2; }
void blood_cell_app_close(void) {}
#endif
