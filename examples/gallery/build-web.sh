#!/bin/sh
# The Gallery for the web (the docs site embeds it): Bloodwork's web generator (bloodgen_web) for the bridge, then
# what the gallery needs on top of the generic bridge:
#   - Bloodcell's src/effects files, the clock in the Ui's memo ("@now") and a frame every 16 ms while something
#     moves (Ui.animating), and the shader boxes for the page (fx_shaders; js: examples/effects/web/fx.js)
#   - light / dark: set_scheme(handle, choice, system_dark) and scheme_of(handle) (web/gallery.js)
#   - the clipboard: clip_stamp(handle) / clip_text(handle, out) for what the chat's Copy took (web/gallery.js)
#   examples/gallery/build-web.sh <out dir>
set -e
ulimit -s unlimited 2>/dev/null || true
here="$(cd "$(dirname "$0")" && pwd)"
cell=${BLOODCELL_HOME:-"$(cd "$here/../.." && pwd)"}
out=${1:?out dir}
bloodwork=${BLOODWORK:-$cell/../bloodwork/ide}
py=${PYTHON:-python3}
gen="$here/.bloodwork/web/blood"
rm -rf "$gen"
BLOODCELL_HOME="$cell" $py -c "import sys; sys.path.insert(0, '$bloodwork/src'); from bloodwork_ide import bloodgen_web as g; g.generate_app('$here', 'Gallery', '$gen')" >/dev/null
# the effects files git knows (work in progress in a checkout stays out)
for f in $(cd "$cell" && git ls-files 'src/effects/*.blood' 2>/dev/null || (cd "$cell" && ls src/effects/*.blood)); do
  case "$f" in *_tests.blood|*/fx_host.blood) continue ;; esac
  cp "$cell/$f" "$gen/cell_effects_$(basename "$f")"
done
python3 - "$gen/web.blood" <<'EOF'
import sys
p = sys.argv[1]
s = open(p, encoding="utf-8").read()
def rep(a, b):
    global s
    assert a in s, a
    s = s.replace(a, b, 1)
rep("    w: f32 = 400.0\n    h: f32 = 300.0\n}", "    w: f32 = 400.0\n    h: f32 = 300.0\n    /// the page's clock (ns) at the last step, and a frame on its way (effects)\n    now_ns: u64 = 0\n    frame_pending: bool = false\n}")
rep("    let e = match m {\n        .Press", "    r.screen.memo.insert(\"@now\", \"${r.now_ns / 1000u64}\")\n    if m is .Edit(fid0, _) { if fid0 == 0u64 { r.frame_pending = false } }\n    let e = match m {\n        .Press")
rep("    if r.screen.tick_ms > 0 {", "    if r.screen.animating() && !r.frame_pending { r.frame_pending = true; cmds.after(std.time.millis(16), cell.GpuMsg.Edit(0u64, \"@frame\")) }\n    if r.screen.tick_ms > 0 {")
rep("    let h = s.surface.step_with(", "    s.run.now_ns = now_ns\n    let h = s.surface.step_with(")
s += '''
/// The shader boxes on the screen, for the page's host to draw (js/fx.js): one line each,
/// "slot\\tx y w h\\twgsl\\tparams\\tpointer"; the length (the text goes into `out` when it fits).
@export("fx_shaders")
pub fn fx_shaders(handle: u64, mut out: [u8]) -> u32 {
    let .Some(s) = std.hot.try_box_take<State>(handle) else { return 0u32 }
    defer { std.hot.box_put<State>(handle, move s) }
    let t = s.run.tree
    let lay = t.layout(s.run.w, s.run.h, t.metrics)
    let text = ""
    for slot in 1..t.elems.len() {
        if !t.elems[slot].alive { continue }
        let src = t.elems[slot].props.lookup("$$shader") ?? ""
        if src == "" || slot >= lay.frames.len() { continue }
        let f = lay.frames[slot]
        text.push("${slot}\\t${f.x} ${f.y} ${f.w} ${f.h}\\t${src}\\t${t.elems[slot].props.lookup("$$params") ?? ""}\\t${t.elems[slot].props.lookup("$$pointer") ?? ""}\\n")
    }
    let b = std.bytes.of_str(text)
    if b.len() <= out.len() { for i in 0..b.len() { out[i] = b[i] } }
    b.len().to_u32()
}

/// Light or dark from the page: the gallery's choice (0 as the system says, 1 light, 2 dark) and whether the
/// system is dark. The screen is written again for it.
@export("set_scheme")
pub fn set_scheme(handle: u64, choice: u32, system_dark: bool) -> bool {
    let .Some(s) = std.hot.try_box_take<State>(handle) else { return false }
    defer { std.hot.box_put<State>(handle, move s) }
    s.run.state.scheme = choice.to_i64()
    let memo = s.run.screen.memo.clone()
    memo.insert("@sysdark", if system_dark { "1" } else { "0" })
    s.run.screen = screen_of(s.run.state, s.run.w, s.run.h, s.run.screen.open.clone(), move memo)
    let _ = s.run.tree.sync(s.run.screen.ops.ops())
    web_images(mut s.run.tree)
    s.surface.win.pending = s.surface.win.pending.join(ui.engine.FrameKind.Rebuild { cause: ui.engine.Cause.Viewport })
    // a tick now: the app's timers (clocks, live prices, the busy bars) start without waiting for an input
    s.surface.win.later.push(ui.engine.Later<cell.GpuMsg> { due_ns: s.surface.win.now_ns, msg: cell.GpuMsg.Tick })
    true
}

/// The gallery's light / dark choice (its own switch can change it): 0 system, 1 light, 2 dark.
@export("scheme_of")
pub fn scheme_of(handle: u64) -> u32 {
    let .Some(s) = std.hot.try_box_take<State>(handle) else { return 0u32 }
    defer { std.hot.box_put<State>(handle, move s) }
    s.run.state.scheme.to_u32()
}

/// What the chat's Copy last took: how many copies so far, and the text into `out` (its length).
@export("clip_stamp")
pub fn clip_stamp(handle: u64) -> u64 {
    let .Some(s) = std.hot.try_box_take<State>(handle) else { return 0u64 }
    defer { std.hot.box_put<State>(handle, move s) }
    s.run.state.xs.copies.to_u64()
}

@export("clip_text")
pub fn clip_text(handle: u64, mut out: [u8]) -> u32 {
    let .Some(s) = std.hot.try_box_take<State>(handle) else { return 0u32 }
    defer { std.hot.box_put<State>(handle, move s) }
    let b = std.bytes.of_str(s.run.state.xs.copy_text)
    if b.len() <= out.len() { for i in 0..b.len() { out[i] = b[i] } }
    b.len().to_u32()
}
'''
open(p, "w", encoding="utf-8").write(s)
pk = p.replace("web.blood", "package.blood")
k = open(pk, encoding="utf-8").read().replace('Dep { name: "svg", source: .Blood }', 'Dep { name: "svg", source: .Blood }\n        Dep { name: "image", source: .Blood }').replace('"read_surface_*"', '"read_surface_*", "fx_shaders", "set_scheme", "scheme_of", "clip_stamp", "clip_text"')
open(pk, "w", encoding="utf-8").write(k)
EOF
# CELL_CHECK=1: only type-check the generated package (faster than a build)
if [ -n "$CELL_CHECK" ]; then (cd "$gen" && ${BLOOD:-blood} pkg lock >/dev/null && ${BLOOD:-blood} check --all-errors --format=compact); exit $?; fi
CELL_WEB_DIR="$gen" CELL_OUT="$out" CELL_TITLE="Gallery" CELL_ASSETS="$here/assets" CELL_INDEX="$here/web/index.html" \
  sh "$cell/tools/web/build-web.sh"
cp "$cell/examples/effects/web/fx.js" "$out/fx.js"
cp "$here/web/gallery.js" "$out/gallery.js"
echo "gallery web: $out"
