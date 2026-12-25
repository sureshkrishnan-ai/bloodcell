#!/bin/sh
# The effects demos for the web: one page per demo (or all of them), with the animation clock.
#   examples/effects/build-web.sh <out dir> [demo 1..6, 0 = all]
# Uses Bloodwork's web generator (bloodgen_web) for the bridge, then adds what the effects need that the
# generic bridge does not have yet: Bloodcell's src/effects files, the clock in the Ui's memo ("@now") and a frame
# every 16 ms while something moves (Ui.animating), and the shader boxes' descriptions for the page's host
# (fx_shaders: the page draws them with WebGPU, js/fx.js).
set -e
ulimit -s unlimited 2>/dev/null || true
here="$(cd "$(dirname "$0")" && pwd)"
cell="$(cd "$here/../.." && pwd)"
out=${1:?out dir}
demo=${2:-0}
bloodwork=${BLOODWORK:-$cell/../bloodwork/ide}
gen="$here/.bloodwork/web/blood-$demo"
rm -rf "$gen"
python3 -c "import sys; sys.path.insert(0, '$bloodwork/src'); from bloodwork_ide import bloodgen_web as g; g.generate_app('$here', 'Fx', '$gen')" >/dev/null
for f in "$cell"/src/effects/*.blood; do
  case "$f" in *_tests.blood|*/fx_host.blood) continue ;; esac
  cp "$f" "$gen/cell_effects_$(basename "$f")"
done
python3 - "$gen/web.blood" "$demo" <<'EOF'
import sys
p, demo = sys.argv[1], int(sys.argv[2])
s = open(p, encoding="utf-8").read()
def rep(a, b):
    global s
    assert a in s, a
    s = s.replace(a, b, 1)
if 1 <= demo <= 6:
    rep("state: Fx = Fx {}", f"state: Fx = Fx {{ demo: {demo}u64, solo: true }}")
rep("    w: f32 = 400.0\n    h: f32 = 300.0\n}", "    w: f32 = 400.0\n    h: f32 = 300.0\n    /// the page's clock (ns) at the last step, and a frame on its way (effects)\n    now_ns: u64 = 0\n    frame_pending: bool = false\n}")
rep("    let e = match m {\n        .Press", "    r.screen.memo.insert(\"@now\", \"${r.now_ns / 1000u64}\")\n    if m is .Edit(fid0, _) { if fid0 == 0u64 { r.frame_pending = false } }\n    let e = match m {\n        .Press")
rep(".Tick => cell.Event { kind: \"tick\" }", ".Tick => cell.Event { kind: \"tick\", text: \"${r.now_ns / 1000000000u64}\" }")
rep("    if r.screen.tick_ms > 0 {", "    if r.screen.animating() && !r.frame_pending { r.frame_pending = true; cmds.after(std.time.millis(16), cell.GpuMsg.Edit(0u64, \"@frame\")) }\n    if r.screen.tick_ms > 0 {")
rep("    let h = s.surface.step_with(", "    s.run.now_ns = now_ns\n    let h = s.surface.step_with(")
s += '''
/// Shows demo `n` alone (the page's #1 .. #6), as CELL_EFFECT does on the desktop.
@export("fx_demo")
pub fn fx_demo(handle: u64, n: u32) -> bool {
    let .Some(s) = std.hot.try_box_take<State>(handle) else { return false }
    defer { std.hot.box_put<State>(handle, move s) }
    if n < 1u32 || n > 6u32 { return false }
    s.run.state.demo = n.to_u64()
    s.run.state.solo = true
    s.run.screen = screen_of(s.run.state, s.run.w, s.run.h, s.run.screen.open.clone(), s.run.screen.memo.clone())
    let _ = s.run.tree.sync(s.run.screen.ops.ops())
    web_images(mut s.run.tree)
    s.surface.win.pending = s.surface.win.pending.join(ui.engine.FrameKind.Rebuild { cause: ui.engine.Cause.Viewport })
    true
}
'''
s += '''
/// The shader boxes on the screen, for the page's host to draw (js/fx.js): one line each,
/// "slot\\tx y w h\\twgsl\\tparams\\tpointer"; the length (the text goes into `out` when it fits).
@export("fx_shaders")
pub fn fx_shaders(handle: u64, mut out: [u8]) -> u32 {
    let .Some(s) = std.hot.try_box_take<State>(handle) else { return 0u32 }
    defer { std.hot.box_put<State>(handle, move s) }
    let text = fx_list(s.run.tree, s.run.w, s.run.h)
    let b = std.bytes.of_str(text)
    if b.len() <= out.len() { for i in 0..b.len() { out[i] = b[i] } }
    b.len().to_u32()
}

fn fx_list(t: cell.Tree, w: f32, h: f32) -> str {
    let lay = t.layout(w, h, t.metrics)
    let text = ""
    for slot in 1..t.elems.len() {
        if !t.elems[slot].alive { continue }
        let src = t.elems[slot].props.lookup("$$shader") ?? ""
        if src == "" || slot >= lay.frames.len() { continue }
        let f = lay.frames[slot]
        text.push("${slot}\\t${f.x} ${f.y} ${f.w} ${f.h}\\t${src}\\t${t.elems[slot].props.lookup("$$params") ?? ""}\\t${t.elems[slot].props.lookup("$$pointer") ?? ""}\\n")
    }
    text
}
'''
open(p, "w", encoding="utf-8").write(s)
pk = p.replace("web.blood", "package.blood")
k = open(pk, encoding="utf-8").read().replace('"read_surface_*"', '"read_surface_*", "fx_shaders", "fx_demo"')
open(pk, "w", encoding="utf-8").write(k)
EOF
CELL_WEB_DIR="$gen" CELL_OUT="$out" CELL_TITLE="Bloodcell effects" CELL_ASSETS="$here/assets" CELL_WEB_W=420 CELL_WEB_H=780 \
  sh "$cell/tools/web/build-web.sh"
cp "$here/web/fx.js" "$out/fx.js"
# the shader host loads before Blood's (it wraps WebAssembly.instantiate to find the app, see web/fx.js)
sed -i 's|<script type="module" src="host.js"></script>|<script type="module" src="fx.js"></script><script type="module" src="host.js"></script>|' "$out/index.html"
echo "effects web: $out"
