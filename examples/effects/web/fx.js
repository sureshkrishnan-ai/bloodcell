// Bloodcell effects on the web: draws the app's shader boxes (Ui.shader) with WebGPU, the same WGSL the Linux host
// runs (native/effects/cell_fx_wgpu.c has the same prelude). Blood's browser host draws quads, text and pictures;
// this file adds one canvas per shader box over the surface, at the box's place, re-drawn when the app stepped
// (its params, pointer or size changed) or every frame for a live shader.
//
// It finds the app through WebAssembly.instantiate (wrapped before the host loads, so nothing in Blood's host
// changes): the instance's fx_shaders export lists the boxes ("slot\tx y w h\twgsl\tparams\tpointer" lines).

const PRELUDE = `struct CellU { size: vec2<f32>, pointer: vec2<f32>, time: f32, press: f32, scale: f32, pad0: f32,
p0: vec4<f32>, p1: vec4<f32>, p2: vec4<f32>, p3: vec4<f32> }; @group(0) @binding(0) var<uniform> U: CellU;
@vertex fn cell_vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4<f32> {
let x = f32((i << 1u) & 2u); let y = f32(i & 2u); return vec4<f32>(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0); }
@fragment fn cell_fs(@builtin(position) pos: vec4<f32>) -> @location(0) vec4<f32> {
let c = clamp(effect(pos.xy / U.scale), vec4<f32>(0.0), vec4<f32>(1.0)); return vec4<f32>(c.rgb * c.a, c.a); }
`

let app = null            // { e: exports, handle }
const stats = globalThis.__fxStats = { steps: 0, ms: 0 }
let dirty = true
const realInstantiate = WebAssembly.instantiate
WebAssembly.instantiate = async function (...args) {
  const r = await realInstantiate.apply(this, args)
  const ex = r.instance?.exports
  if (!ex || typeof ex.fx_shaders !== 'function') return r
  const wrapped = Object.assign({}, ex)
  wrapped.open_surface = (...a) => {
    const h = ex.open_surface(...a)
    app = { e: ex, handle: h }
    dirty = true
    // play/effects/index.html#3: that demo alone
    const n = parseInt((location.hash || '').slice(1), 10)
    if (n >= 1 && n <= 6 && typeof ex.fx_demo === 'function') ex.fx_demo(h, n)
    return h
  }
  // the app's steps (a frame's Blood work: event, view, layout, draw lists), counted for measuring (window.__fxStats)
  wrapped.step_surface = (...a) => {
    dirty = true
    const t = performance.now()
    try { return ex.step_surface(...a) } finally { stats.steps++; stats.ms += performance.now() - t }
  }
  wrapped.edit_surface = (...a) => { dirty = true; return ex.edit_surface(...a) }
  return { module: r.module, instance: { exports: wrapped } }
}

let device = null, format = null, failed = false
const sources = new Map()    // path -> text | null (loading)
const pipes = new Map()      // text -> pipeline | 'bad'
const boxes = new Map()      // slot -> { canvas, ctx, buf, group, sig }

async function gpu() {
  if (device || failed) return device
  try {
    const ad = await navigator.gpu?.requestAdapter()
    device = await ad?.requestDevice()
    format = navigator.gpu.getPreferredCanvasFormat()
  } catch { failed = true }
  if (!device) { failed = true; return null }
  // device lost (a driver reset, the tab in the background too long): drop it and everything made on it; the next
  // frame asks for a new one and draws the boxes again
  const lost = device
  lost.lost?.then?.(() => {
    if (device !== lost) return
    device = null
    pipes.clear()
    for (const [, box] of boxes) box.canvas.remove()
    boxes.clear()
    dirty = true
  })
  return device
}

function source(path) {
  if (!path.startsWith('asset:/') && !path.endsWith('.wgsl')) return path
  const url = path.startsWith('asset:/') ? 'assets/' + path.slice(7) : path
  if (sources.has(url)) return sources.get(url)
  sources.set(url, null)
  fetch(url).then(r => r.ok ? r.text() : '').then(t => { sources.set(url, t); dirty = true })
  return null
}

function pipeline(code) {
  if (pipes.has(code)) return pipes.get(code)
  const module = device.createShaderModule({ code: code + '\n' + PRELUDE })
  const p = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module, entryPoint: 'cell_vs' },
    fragment: { module, entryPoint: 'cell_fs', targets: [{ format }] },
    primitive: { topology: 'triangle-list' },
  })
  pipes.set(code, p)
  return p
}

function readList() {
  const { e, handle } = app
  const want = e.fx_shaders(handle, 0, 0) >>> 0
  if (!want) return []
  const ptr = e.blood_alloc(want, 16) >>> 0
  try {
    const got = e.fx_shaders(handle, ptr, want) >>> 0
    if (got > want) return []
    const text = new TextDecoder().decode(new Uint8Array(e.memory.buffer, ptr, got))
    return text.split('\n').filter(Boolean).map(l => {
      const f = l.split('\t')
      const [x, y, w, h] = f[1].split(' ').map(Number)
      return { slot: f[0], x, y, w, h, src: f[2], params: (f[3] || '').split(' ').map(Number), ptr: (f[4] || '-1 -1 0').split(' ').map(Number) }
    })
  } finally { e.blood_free(ptr, want) }
}

const t0 = performance.now()
async function frame() {
  requestAnimationFrame(frame)
  if (!app || failed) return
  const anyLive = [...boxes.values()].some(b => b.live)
  if (!dirty && !anyLive) return
  dirty = false
  const surface = document.getElementById('surface')
  if (!surface || !(await gpu())) return
  let list
  try { list = readList() } catch { return }
  const scale = devicePixelRatio || 1
  const seen = new Set()
  for (const b of list) {
    const code = source(b.src)
    if (!code) continue
    seen.add(b.slot)
    let box = boxes.get(b.slot)
    if (!box) {
      const canvas = document.createElement('canvas')
      Object.assign(canvas.style, { position: 'absolute', pointerEvents: 'none' })
      surface.appendChild(canvas)
      const ctx = canvas.getContext('webgpu')
      ctx.configure({ device, format, alphaMode: 'premultiplied' })
      const buf = device.createBuffer({ size: 128, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST })
      box = { canvas, ctx, buf, group: null, pipe: null, sig: '' }
      boxes.set(b.slot, box)
    }
    let pipe = pipeline(code)
    if (pipe !== box.pipe) {
      box.pipe = pipe
      box.group = device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: box.buf } }] })
    }
    Object.assign(box.canvas.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' })
    const pw = Math.max(1, Math.round(b.w * scale)), ph = Math.max(1, Math.round(b.h * scale))
    if (box.canvas.width !== pw || box.canvas.height !== ph) { box.canvas.width = pw; box.canvas.height = ph }
    box.live = b.src && code.includes('U.time')
    const u = new Float32Array(32)
    u.set([b.w, b.h, b.ptr[0], b.ptr[1], (performance.now() - t0) / 1000, b.ptr[2] || 0, scale, 0])
    for (let i = 0; i < 16 && i < b.params.length; i++) u[8 + i] = b.params[i] || 0
    device.queue.writeBuffer(box.buf, 0, u)
    const enc = device.createCommandEncoder()
    const pass = enc.beginRenderPass({ colorAttachments: [{ view: box.ctx.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }] })
    pass.setPipeline(pipe)
    pass.setBindGroup(0, box.group)
    pass.draw(3)
    pass.end()
    device.queue.submit([enc.finish()])
  }
  for (const [slot, box] of boxes) if (!seen.has(slot)) { box.canvas.remove(); boxes.delete(slot) }
}
requestAnimationFrame(frame)
