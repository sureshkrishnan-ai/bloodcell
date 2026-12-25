// Bloodcell: QuickJS (third_party/quickjs-ng, MIT) inside a Blood program.
//
// One runtime and one context per app. Apps load as ES modules: their imports of the runtime ("nsh", "nsh:rt",
// "nsh/base", ...) resolve to Bloodcell's runtime files (runtime) in the directory Blood sets; relative imports
// resolve against the importing file. After every call into JS the pending jobs (promise reactions) run, so
// `await` and `.then` behave as in any JS engine. Results of any length come back in two steps: the call returns
// the length, blood_cell_js_result_copy copies the bytes.
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "quickjs.h"

static JSRuntime *cell_rt;
static JSContext *cell_ctx;
static char cell_module_dir[4096];
static char *cell_result;          // the last result (malloc'd), copied out by blood_cell_js_result_copy
static size_t cell_result_n;

static void cell_set_result(const char *s, size_t n) {
    free(cell_result);
    cell_result = malloc(n + 1);
    if (!cell_result) { cell_result_n = 0; return; }
    if (n) memcpy(cell_result, s, n);
    cell_result[n] = 0;
    cell_result_n = n;
}

static const char *cell_runtime_file(const char *name) {
    static const char *map[][2] = {
        {"nsh", "index.js"}, {"nsh:rt", "rt.js"}, {"nsh/base", "base.js"}, {"nsh/base/plot", "plot.js"},
        {"nsh/desktop", "desktop.js"}, {"nsh/mobile", "mobile.js"},
    };
    for (size_t i = 0; i < sizeof map / sizeof map[0]; i++) if (!strcmp(name, map[i][0])) return map[i][1];
    return NULL;
}

// Module names become absolute paths: runtime names map into the runtime directory, "./x" and "../x" resolve
// against the importing module's directory (so every importer shares one instance of each file).
static char *cell_normalize(JSContext *ctx, const char *base, const char *name, void *opaque) {
    (void)opaque;
    char buf[8192];
    const char *rt = cell_runtime_file(name);
    if (rt) {
        snprintf(buf, sizeof buf, "%s/%s", cell_module_dir, rt);
    } else if (name[0] == '.') {
        const char *slash = strrchr(base, '/');
        size_t dl = slash ? (size_t)(slash - base) : 0;
        snprintf(buf, sizeof buf, "%.*s/%s", (int)dl, base, name);
        // fold "/./" and "/x/../"
        char *p;
        while ((p = strstr(buf, "/./"))) memmove(p, p + 2, strlen(p + 2) + 1);
        while ((p = strstr(buf, "/../"))) {
            char *q = p;
            while (q > buf && q[-1] != '/') q--;
            if (q == buf) break;
            memmove(q - 1, p + 3, strlen(p + 3) + 1);
        }
    } else {
        snprintf(buf, sizeof buf, "%s", name);
    }
    size_t n = strlen(buf);
    char *out = js_malloc(ctx, n + 1);
    if (out) memcpy(out, buf, n + 1);
    return out;
}

// Compiles the module file at `path` (not run yet). JS_UNDEFINED with a pending exception when it fails.
static JSValue cell_compile(JSContext *ctx, const char *path) {
    FILE *f = fopen(path, "rb");
    if (!f) return JS_ThrowReferenceError(ctx, "Bloodcell: no module %s", path);
    fseek(f, 0, SEEK_END);
    long n = ftell(f);
    fseek(f, 0, SEEK_SET);
    char *src = malloc((size_t)n + 1);
    if (!src) { fclose(f); return JS_ThrowOutOfMemory(ctx); }
    size_t got = fread(src, 1, (size_t)n, f);
    fclose(f);
    src[got] = 0;
    JSValue fn = JS_Eval(ctx, src, got, path, JS_EVAL_TYPE_MODULE | JS_EVAL_FLAG_COMPILE_ONLY);
    free(src);
    return fn;
}

static JSModuleDef *cell_load(JSContext *ctx, const char *path, void *opaque) {
    (void)opaque;
    JSValue fn = cell_compile(ctx, path);
    if (JS_IsException(fn)) return NULL;
    JSModuleDef *m = JS_VALUE_GET_PTR(fn);
    JS_FreeValue(ctx, fn);
    return m;
}

static JSValue cell_js_blood_call(JSContext *ctx, JSValueConst this_val, int argc, JSValueConst *argv);
static JSValue cell_js_blood_events(JSContext *ctx, JSValueConst this_val, int argc, JSValueConst *argv);

static int cell_js_ready(void) {
    if (cell_ctx) return 1;
    cell_rt = JS_NewRuntime();
    if (!cell_rt) return 0;
    JS_SetMaxStackSize(cell_rt, 8 * 1024 * 1024);
    JS_SetModuleLoaderFunc(cell_rt, cell_normalize, cell_load, NULL);
    cell_ctx = JS_NewContext(cell_rt);
    if (!cell_ctx) return 0;
    JSValue g = JS_GetGlobalObject(cell_ctx);
    JS_SetPropertyStr(cell_ctx, g, "__blood_call", JS_NewCFunction(cell_ctx, cell_js_blood_call, "__blood_call", 2));
    JS_SetPropertyStr(cell_ctx, g, "__blood_events", JS_NewCFunction(cell_ctx, cell_js_blood_events, "__blood_events", 0));
    JS_FreeValue(cell_ctx, g);
    return 1;
}

// ---- Blood services for TSX apps (src/js/tsx_app.blood): JS calls __blood_call(name, json); the app's own Blood code
// answers through blood_cell_tsx_dispatch, a callback the app defines (tools/tsx/services.py writes it). Weak: a
// binary without Blood services (cell-demos) has none, and the call throws.
extern int32_t blood_cell_tsx_dispatch(uint64_t ctx) __attribute__((weak));
static uint64_t cell_tsx_ctx;
static char *cell_req; static size_t cell_req_n;
static char *cell_reply; static size_t cell_reply_n;
static char *cell_push; static size_t cell_push_n, cell_push_cap;

static void cell_keep(char **dst, size_t *dn, const char *s, size_t n) {
    free(*dst); *dst = malloc(n + 1); if (!*dst) { *dn = 0; return; }
    if (n) memcpy(*dst, s, n); (*dst)[n] = 0; *dn = n;
}

static JSValue cell_js_blood_call(JSContext *ctx, JSValueConst this_val, int argc, JSValueConst *argv) {
    (void)this_val;
    if (!blood_cell_tsx_dispatch) return JS_ThrowTypeError(ctx, "this app has no Blood services");
    size_t nn = 0, an = 0;
    const char *name = argc > 0 ? JS_ToCStringLen(ctx, &nn, argv[0]) : NULL;
    const char *args = argc > 1 ? JS_ToCStringLen(ctx, &an, argv[1]) : NULL;
    char *req = malloc(nn + an + 2);
    if (!req) return JS_ThrowOutOfMemory(ctx);
    memcpy(req, name ? name : "", nn); req[nn] = '\t'; memcpy(req + nn + 1, args ? args : "", an); req[nn + an + 1] = 0;
    free(cell_req); cell_req = req; cell_req_n = nn + an + 1;
    if (name) JS_FreeCString(ctx, name);
    if (args) JS_FreeCString(ctx, args);
    cell_keep(&cell_reply, &cell_reply_n, "\001no answer", 10);
    blood_cell_tsx_dispatch(cell_tsx_ctx);
    return JS_NewStringLen(ctx, cell_reply ? cell_reply : "", cell_reply_n);
}

static JSValue cell_js_blood_events(JSContext *ctx, JSValueConst this_val, int argc, JSValueConst *argv) {
    (void)this_val; (void)argc; (void)argv;
    JSValue v = JS_NewStringLen(ctx, cell_push ? cell_push : "", cell_push_n);
    cell_push_n = 0;
    return v;
}

void blood_cell_tsx_set_ctx(uint64_t ctx) { cell_tsx_ctx = ctx; }

// The request being answered: "name\targs-json" (its length; blood_cell_js_result_copy copies it).
int32_t blood_cell_tsx_request(void) { cell_set_result(cell_req ? cell_req : "", cell_req_n); return (int32_t)cell_result_n; }

void blood_cell_tsx_reply(const uint8_t *text, size_t n) { cell_keep(&cell_reply, &cell_reply_n, (const char *)text, n); }

// Blood -> TSX: one "name\tjson" line, delivered to onBlood / host.on handlers after the call (or the next frame).
void blood_cell_tsx_push(const uint8_t *text, size_t n) {
    if (cell_push_n + n + 2 > cell_push_cap) {
        size_t cap = (cell_push_n + n + 2) * 2;
        char *b = realloc(cell_push, cap); if (!b) return;
        cell_push = b; cell_push_cap = cap;
    }
    memcpy(cell_push + cell_push_n, text, n); cell_push_n += n; cell_push[cell_push_n++] = '\n'; cell_push[cell_push_n] = 0;
}

static void cell_run_jobs(void) {
    JSContext *c;
    for (int i = 0; i < 100000; i++) {
        int r = JS_ExecutePendingJob(cell_rt, &c);
        if (r <= 0) break;
    }
}

// The pending exception as "Name: message\nstack".
static void cell_exception_result(void) {
    JSValue e = JS_GetException(cell_ctx);
    const char *s = JS_ToCString(cell_ctx, e);
    JSValue st = JS_IsObject(e) ? JS_GetPropertyStr(cell_ctx, e, "stack") : JS_UNDEFINED;
    const char *ss = JS_IsString(st) ? JS_ToCString(cell_ctx, st) : NULL;
    char buf[16384];
    snprintf(buf, sizeof buf, "%s%s%s", s ? s : "Error", ss ? "\n" : "", ss ? ss : "");
    cell_set_result(buf, strlen(buf));
    if (ss) JS_FreeCString(cell_ctx, ss);
    if (s) JS_FreeCString(cell_ctx, s);
    JS_FreeValue(cell_ctx, st);
    JS_FreeValue(cell_ctx, e);
}

void blood_cell_js_set_module_dir(const uint8_t *dir, size_t n) {
    if (n >= sizeof cell_module_dir) n = sizeof cell_module_dir - 1;
    memcpy(cell_module_dir, dir, n);
    cell_module_dir[n] = 0;
}

// Evaluates a script (global code) and keeps its result as text. Returns the result's length;
// *out_failed is 1 when it threw (the result is then the error).
int32_t blood_cell_js_call(const uint8_t *src, size_t src_n, int32_t *out_failed) {
    *out_failed = 0;
    if (!cell_js_ready()) { *out_failed = 1; cell_set_result("Error: QuickJS did not start", 28); return (int32_t)cell_result_n; }
    char *code = malloc(src_n + 1);
    if (!code) { *out_failed = 1; cell_set_result("Error: out of memory", 20); return (int32_t)cell_result_n; }
    memcpy(code, src, src_n);
    code[src_n] = 0;
    JSValue v = JS_Eval(cell_ctx, code, src_n, "<cell>", JS_EVAL_TYPE_GLOBAL);
    free(code);
    if (JS_IsException(v)) {
        *out_failed = 1;
        cell_exception_result();
    } else {
        size_t n = 0;
        const char *s = JS_ToCStringLen(cell_ctx, &n, v);
        cell_set_result(s ? s : "", s ? n : 0);
        if (s) JS_FreeCString(cell_ctx, s);
    }
    JS_FreeValue(cell_ctx, v);
    cell_run_jobs();
    return (int32_t)cell_result_n;
}

// Loads and runs the ES module at `path` (an app bundle). Returns the length of the error text, 0 when it ran.
int32_t blood_cell_js_run_module(const uint8_t *path, size_t path_n) {
    if (!cell_js_ready()) { cell_set_result("Error: QuickJS did not start", 28); return (int32_t)cell_result_n; }
    char p[8192];
    if (path_n >= sizeof p) path_n = sizeof p - 1;
    memcpy(p, path, path_n);
    p[path_n] = 0;
    JSValue fn = cell_compile(cell_ctx, p);
    if (JS_IsException(fn)) { cell_exception_result(); return (int32_t)cell_result_n; }
    JSValue r = JS_EvalFunction(cell_ctx, fn);
    if (JS_IsException(r)) { cell_exception_result(); return (int32_t)cell_result_n; }
    cell_run_jobs();
    // a module evaluates to a promise (top-level await): a rejection is the module's error
    if (JS_PromiseState(cell_ctx, r) == JS_PROMISE_REJECTED) {
        JSValue e = JS_PromiseResult(cell_ctx, r);
        JS_Throw(cell_ctx, e);
        cell_exception_result();
        JS_FreeValue(cell_ctx, r);
        return (int32_t)cell_result_n;
    }
    JS_FreeValue(cell_ctx, r);
    cell_set_result("", 0);
    return 0;
}

int32_t blood_cell_js_result_copy(uint8_t *out, size_t out_n) {
    size_t n = cell_result_n < out_n ? cell_result_n : out_n;
    if (n) memcpy(out, cell_result, n);
    return (int32_t)n;
}

// Sets globalThis[name] to a string (what the user typed, storage, ...) without quoting it into source.
int32_t blood_cell_js_set_global(const uint8_t *name, size_t name_n, const uint8_t *text, size_t text_n) {
    if (!cell_js_ready()) return -1;
    char k[256];
    if (name_n >= sizeof k) name_n = sizeof k - 1;
    memcpy(k, name, name_n);
    k[name_n] = 0;
    JSValue g = JS_GetGlobalObject(cell_ctx);
    JS_SetPropertyStr(cell_ctx, g, k, JS_NewStringLen(cell_ctx, (const char *)text, text_n));
    JS_FreeValue(cell_ctx, g);
    return 0;
}

// The older one-buffer evaluation (kept for js_eval and its tests).
int32_t blood_cell_js_eval(const uint8_t *src, size_t src_n, uint8_t *out, size_t out_n, int32_t *out_failed) {
    blood_cell_js_call(src, src_n, out_failed);
    return blood_cell_js_result_copy(out, out_n);
}

int32_t blood_cell_js_set_input(const uint8_t *text, size_t text_n) {
    return blood_cell_js_set_global((const uint8_t *)"__cell_input", 11, text, text_n);
}

// File writing and error output for the GPU host's app loop: Blood's ui.run callbacks may call this C service but
// not Blood's own std.sys.Fs / std.sys.Stdio services.
int32_t blood_cell_write_file(const uint8_t *path, size_t path_n, const uint8_t *text, size_t text_n) {
    char p[8192];
    if (path_n >= sizeof p) return -1;
    memcpy(p, path, path_n);
    p[path_n] = 0;
    char tmp[8200];
    snprintf(tmp, sizeof tmp, "%s.tmp", p);
    FILE *f = fopen(tmp, "wb");
    if (!f) return -1;
    size_t w = fwrite(text, 1, text_n, f);
    if (fclose(f) != 0 || w != text_n) return -1;
    return rename(tmp, p) == 0 ? 0 : -1;
}

void blood_cell_eprint(const uint8_t *text, size_t text_n) {
    fwrite(text, 1, text_n, stderr);
    fputc('\n', stderr);
    fflush(stderr);
}

// Reads a whole file into the result buffer (blood_cell_js_result_copy). Returns its length, -1 when it cannot.
int32_t blood_cell_read_file(const uint8_t *path, size_t path_n) {
    char p[8192];
    if (path_n >= sizeof p) return -1;
    memcpy(p, path, path_n);
    p[path_n] = 0;
    FILE *f = fopen(p, "rb");
    if (!f) return -1;
    fseek(f, 0, SEEK_END);
    long n = ftell(f);
    fseek(f, 0, SEEK_SET);
    if (n < 0 || n > 64L * 1024 * 1024) { fclose(f); return -1; }
    char *buf = malloc((size_t)n + 1);
    if (!buf) { fclose(f); return -1; }
    size_t got = fread(buf, 1, (size_t)n, f);
    fclose(f);
    cell_set_result(buf, got);
    free(buf);
    return (int32_t)cell_result_n;
}

// Runs a command (no shell; argv split on spaces) and keeps its standard output in the result buffer. Returns
// the output's length, -1 when it could not run. Used for `gsettings get org.gnome.desktop.interface color-scheme`
// (the desktop's light or dark appearance).
int32_t blood_cell_run_command(const uint8_t *cmd, size_t cmd_n) {
    char c[4096];
    if (cmd_n >= sizeof c) return -1;
    memcpy(c, cmd, cmd_n);
    c[cmd_n] = 0;
    for (size_t i = 0; i < cmd_n; i++) if (strchr("'\"`$;&|<>\\(){}", c[i])) return -1;   // no shell syntax
    FILE *p = popen(c, "r");
    if (!p) return -1;
    char out[65536];
    size_t n = fread(out, 1, sizeof out, p);
    pclose(p);
    cell_set_result(out, n);
    return (int32_t)n;
}
