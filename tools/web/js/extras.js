// Bloodcell's addition to Blood's browser host (pkg/ui/web): the frame's strokes (lines, curves, arcs: icons,
// chart lines, spinners), filled triangles (chart areas, pie slices) and pictures, which Blood's own web
// renderer leaves out (it draws the quads and the text). They are painted with Canvas 2D on two canvases of
// their own: #extras over the base shapes and text, #overlay-extras over the overlay shapes and text (dialogs,
// menus). Works the same whether the shapes come from WebGPU or Canvas 2D.
// Pictures: images.json next to the page maps the app's image ids to files ({"1": "assets/picture.png"}).

const STROKE = 64, TRI = 64, IMAGE = 64, CLIP = 32
const NO_CLIP = 0xffffffff
const OVERLAY = 4

function decodeHalf(h) {
  const s = (h & 0x8000) ? -1 : 1
  const e = (h >> 10) & 0x1f
  const f = h & 0x3ff
  if (e === 0) return s * Math.pow(2, -14) * (f / 1024)
  if (e === 31) return f ? NaN : s * Infinity
  return s * Math.pow(2, e - 15) * (1 + f / 1024)
}

function linToSrgb(c) {
  c = Math.min(1, Math.max(0, c))
  const v = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055
  return Math.round(v * 255)
}

// a premultiplied linear f16x4 colour at byte `p` -> CSS
function ink(dv, p) {
  const a = decodeHalf(dv.getUint16(p + 6, true))
  if (!(a > 0)) return null
  const k = 1 / a
  return `rgba(${linToSrgb(decodeHalf(dv.getUint16(p, true)) * k)},${linToSrgb(decodeHalf(dv.getUint16(p + 2, true)) * k)},${linToSrgb(decodeHalf(dv.getUint16(p + 4, true)) * k)},${Math.min(1, a)})`
}

function view(bytes, n, stride) {
  if (!bytes || !n) return null
  return new DataView(bytes.buffer, bytes.byteOffset, n * stride)
}

function clipTo(ctx, clips, nClips, ix) {
  if (ix === NO_CLIP || !clips || ix >= nClips) return true
  const p = ix * CLIP
  const x = clips.getFloat32(p, true), y = clips.getFloat32(p + 4, true)
  const w = clips.getFloat32(p + 8, true), h = clips.getFloat32(p + 12, true)
  if (x === 0 && y === 0 && w === 0 && h === 0) return true
  if (!(w > 0 && h > 0) || w > 1e9 || h > 1e9) return false
  const r = [0, 4, 8, 12].map(o => {
    const v = clips.getFloat32(p + 16 + o, true)
    return v > 0.01 && v < 1e9 ? Math.min(v, w / 2, h / 2) : 0
  })
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.clip()
  return true
}

function rectClip(ctx, dv, p) {
  const x = dv.getFloat32(p, true), y = dv.getFloat32(p + 4, true)
  const w = dv.getFloat32(p + 8, true), h = dv.getFloat32(p + 12, true)
  if (x === 0 && y === 0 && w === 0 && h === 0) return true
  if (!(w > 0 && h > 0)) return false
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  return true
}

const bez = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c

// Strokes are batched: consecutive ones with the same ink, width, caps and dashes go into one path, joined where
// one ends at the next one's start, so a donut's arc pieces or an icon's segments show no seams between them.
function strokeRun(ctx, s, ps) {
  let key = null, last = null, open = false
  const flush = () => { if (open) ctx.stroke(); open = false; key = null; last = null }
  for (const p of ps) {
    const caps = s.getUint32(p + 56, true)
    const kind = s.getUint32(p + 60, true)
    const hw = s.getFloat32(p + 24, true)
    const len = s.getFloat32(p + 28, true)
    const s0 = decodeHalf(s.getUint16(p + 32, true)), s1 = decodeHalf(s.getUint16(p + 34, true))
    const period = decodeHalf(s.getUint16(p + 38, true))
    const style = ink(s, p + 40)
    if (!style || !(hw > 0)) continue
    const a = Number.isFinite(s0) ? Math.max(0, s0) : 0
    const b = Number.isFinite(s1) ? Math.min(1, s1) : 1
    if (b <= a) continue
    const dashed = (caps & 16) && period > 0.01 && len > 0
    const k = `${style}|${hw}|${caps & 17}|${dashed ? period : 0}|${s.getUint32(p + 52, true)}`
    if (k !== key) {
      flush()
      key = k
      ctx.strokeStyle = style
      ctx.lineWidth = 2 * hw
      ctx.lineCap = (caps & 1) ? 'round' : 'butt'
      ctx.lineJoin = 'round'
      if (dashed) {
        const duty = s.getUint32(p + 52, true) / 255
        ctx.setLineDash([period * duty, period * (1 - duty)])
      } else ctx.setLineDash([])
      ctx.beginPath()
      open = true
    }
    const near = (x, y) => last && Math.abs(last[0] - x) < 0.5 && Math.abs(last[1] - y) < 0.5
    if (kind === 2) {
      const cx = s.getFloat32(p, true), cy = s.getFloat32(p + 4, true)
      const a0 = s.getFloat32(p + 8, true), a1 = s.getFloat32(p + 12, true)
      const r = s.getFloat32(p + 16, true)
      const sweep = a1 - a0
      const t0 = a0 + sweep * a, t1 = a0 + sweep * b
      const sx = cx + r * Math.cos(t0), sy = cy + r * Math.sin(t0)
      if (!near(sx, sy)) ctx.moveTo(sx, sy)
      ctx.arc(cx, cy, r, t0, t1, sweep < 0)
      last = [cx + r * Math.cos(t1), cy + r * Math.sin(t1)]
    } else {
      const x0 = s.getFloat32(p, true), y0 = s.getFloat32(p + 4, true)
      const x1 = s.getFloat32(p + 8, true), y1 = s.getFloat32(p + 12, true)
      const x2 = s.getFloat32(p + 16, true), y2 = s.getFloat32(p + 20, true)
      if (a <= 0 && b >= 1) {
        if (!near(x0, y0)) ctx.moveTo(x0, y0)
        ctx.quadraticCurveTo(x1, y1, x2, y2)
        last = [x2, y2]
      } else {
        const n = 16
        for (let i = 0; i <= n; i++) {
          const t = a + (b - a) * i / n
          const x = bez(x0, x1, x2, t), y = bez(y0, y1, y2, t)
          if (i === 0) { if (!near(x, y)) ctx.moveTo(x, y) } else ctx.lineTo(x, y)
          last = [x, y]
        }
      }
    }
  }
  flush()
}

// Triangles of one colour in a row are filled as one path (no seams between them); a triangle whose corners
// differ (an area chart's fade) gets a gradient from its first corner to the middle of the other two.
function triRun(ctx, t, ps) {
  let path = null, style = null
  const flush = () => {
    if (path) { ctx.fillStyle = style; ctx.fill(path) }
    path = null; style = null
  }
  for (const p of ps) {
    const sa = ink(t, p + 24)
    if (!sa) continue
    const sb = ink(t, p + 32), sc = ink(t, p + 40)
    const ax = t.getFloat32(p, true), ay = t.getFloat32(p + 4, true)
    const bx = t.getFloat32(p + 8, true), by = t.getFloat32(p + 12, true)
    const cx = t.getFloat32(p + 16, true), cy = t.getFloat32(p + 20, true)
    if (sb !== sa || sc !== sa) {
      flush()
      const g = ctx.createLinearGradient(ax, ay, (bx + cx) / 2, (by + cy) / 2)
      g.addColorStop(0, sa)
      g.addColorStop(1, sb ?? 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill()
      // Bloodcell effects: a hairline of the same gradient closes the seams between neighbouring shaded triangles
      // (a fan, a tilted card's face), which Canvas 2D's antialiasing leaves visible
      ctx.strokeStyle = g; ctx.lineWidth = 0.75; ctx.stroke()
      continue
    }
    if (style !== sa) { flush(); style = sa; path = new Path2D() }
    path.moveTo(ax, ay); path.lineTo(bx, by); path.lineTo(cx, cy); path.closePath()
  }
  flush()
}

// ---- pictures
const pictures = new Map()     // id -> HTMLImageElement (loaded) | null (loading or missing)
let pictureFiles = null
let onPicture = () => {}

function loadPictureList() {
  if (pictureFiles) return
  pictureFiles = {}
  fetch('images.json').then(r => r.ok ? r.json() : {}).then(j => { pictureFiles = j || {}; onPicture() }).catch(() => {})
}

function picture(id) {
  if (pictures.has(id)) return pictures.get(id)
  const file = pictureFiles?.[String(id)]
  if (!file) return null
  pictures.set(id, null)
  const im = new Image()
  im.onload = () => { pictures.set(id, im); onPicture() }
  im.src = file
  return null
}

// A picture made much smaller (a thumbnail) is halved step by step into a canvas of the size it shows at, in
// device pixels, and kept: one big resampling step would skip pixels and shimmer.
const scaled = new Map()
function scaledFor(id, im, sx0, sy0, sw0, sh0, dw, dh) {
  if (!(dw > 0 && dh > 0) || (sw0 < dw * 2 && sh0 < dh * 2)) return null
  const key = `${id}:${Math.round(sx0)},${Math.round(sy0)},${Math.round(sw0)},${Math.round(sh0)}:${dw}x${dh}`
  let c = scaled.get(key)
  if (c) return c
  let src = im, x = sx0, y = sy0, w = sw0, h = sh0
  while (w >= dw * 2 && h >= dh * 2) {
    const nw = Math.max(dw, Math.round(w / 2)), nh = Math.max(dh, Math.round(h / 2))
    const step = document.createElement('canvas')
    step.width = nw; step.height = nh
    const g = step.getContext('2d')
    g.imageSmoothingEnabled = true
    g.imageSmoothingQuality = 'high'
    g.drawImage(src, x, y, w, h, 0, 0, nw, nh)
    src = step; x = 0; y = 0; w = nw; h = nh
  }
  c = document.createElement('canvas')
  c.width = dw; c.height = dh
  const g = c.getContext('2d')
  g.imageSmoothingEnabled = true
  g.imageSmoothingQuality = 'high'
  g.drawImage(src, x, y, w, h, 0, 0, dw, dh)
  if (scaled.size > 96) scaled.delete(scaled.keys().next().value)
  scaled.set(key, c)
  return c
}

function imageOne(ctx, m, p, clips, nClips) {
  const id = m.getUint32(p + 56, true)
  const flags = m.getUint32(p + 60, true)
  const im = picture(id)
  if (!im) return
  const x = m.getFloat32(p, true), y = m.getFloat32(p + 4, true)
  const w = m.getFloat32(p + 8, true), h = m.getFloat32(p + 12, true)
  if (!(w > 0 && h > 0)) return
  const u0 = m.getFloat32(p + 32, true), v0 = m.getFloat32(p + 36, true)
  const u1 = m.getFloat32(p + 40, true), v1 = m.getFloat32(p + 44, true)
  if (flags & 32) { if (!clipTo(ctx, clips, nClips, flags >>> 16)) return }
  else if (!rectClip(ctx, m, p + 16)) return
  const iw = im.naturalWidth, ih = im.naturalHeight
  const su = (u1 > u0 ? u1 - u0 : 1), sv = (v1 > v0 ? v1 - v0 : 1)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  // on whole device pixels: a picture drawn half a pixel off is blurred by the resampling
  const k = ctx.getTransform().a || 1
  const sx = Math.round(x * k) / k, sy = Math.round(y * k) / k
  const sw = Math.round((x + w) * k) / k - sx, sh = Math.round((y + h) * k) / k - sy
  const src = scaledFor(id, im, u0 * iw, v0 * ih, su * iw, sv * ih, Math.round(sw * k), Math.round(sh * k))
  if (src) ctx.drawImage(src, 0, 0, src.width, src.height, sx, sy, sw, sh)
  else ctx.drawImage(im, u0 * iw, v0 * ih, su * iw, sv * ih, sx, sy, sw, sh)
}

function paintLayer(ctx, frame, w, h, scale, overlay) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.clearRect(0, 0, w, h)
  const clips = view(frame.clips, frame.clipCount, CLIP)
  const nClips = clips ? frame.clipCount : 0
  const ims = view(frame.images, frame.imageCount, IMAGE)
  if (ims) {
    for (let i = 0; i < frame.imageCount; i++) {
      const p = i * IMAGE
      if (((ims.getUint32(p + 60, true) & OVERLAY) !== 0) !== overlay) continue
      ctx.save()
      try { imageOne(ctx, ims, p, clips, nClips) } finally { ctx.restore() }
    }
  }
  const tris = view(frame.tris, frame.triCount, TRI)
  if (tris) {
    let cur = -1, run = []
    const done = () => {
      if (!run.length) return
      ctx.save()
      try { if (clipTo(ctx, clips, nClips, cur)) triRun(ctx, tris, run) } finally { ctx.restore() }
      run = []
    }
    for (let i = 0; i < frame.triCount; i++) {
      const p = i * TRI
      if (((tris.getUint32(p + 52, true) & OVERLAY) !== 0) !== overlay) continue
      const raw = tris.getUint32(p + 48, true)
      const ix = raw === NO_CLIP ? NO_CLIP : raw & 0xffff
      if (ix !== cur) { done(); cur = ix }
      run.push(p)
    }
    done()
  }
  const st = view(frame.strokes, frame.strokeCount, STROKE)
  if (st) {
    let cur = -1, run = []
    const done = () => {
      if (!run.length) return
      ctx.save()
      try { if (clipTo(ctx, clips, nClips, cur)) strokeRun(ctx, st, run) } finally { ctx.restore() }
      run = []
    }
    for (let i = 0; i < frame.strokeCount; i++) {
      const p = i * STROKE
      if (((st.getUint32(p + 56, true) & OVERLAY) !== 0) !== overlay) continue
      const ix = st.getUint32(p + 48, true)
      if (ix !== cur) { done(); cur = ix }
      run.push(p)
    }
    done()
  }
}

// Empty text fields' placeholders (Blood's browser host keeps them only in the accessibility tree: the
// field's name), drawn in grey where the field's text would start.
function placeholders(ctx, frame, overlay) {
  const cs = frame.controls
  if (!cs) return
  for (const c of cs) {
    if (c.role !== 8 || c.value || !c.name || !!c.overlay !== overlay) continue
    if (c.name === '\u200b' || c.name === '\u200c') continue     // fields that draw their own text
    if (frame.focus !== undefined && String(frame.focus) === String(c.id)) continue
    const r = c.rect
    if (!r) continue
    const x = r[0], y = r[1], w = r[2], h = r[3]
    if (!(w > 0 && h > 0)) continue
    ctx.save()
    ctx.font = '14px Figtree, system-ui, -apple-system, "Segoe UI", sans-serif'
    ctx.fillStyle = 'rgba(128,136,132,0.95)'
    ctx.textBaseline = 'middle'
    ctx.fillText(c.name, x + PLACEHOLDER_INSET, y + h / 2)
    ctx.restore()
  }
}
const PLACEHOLDER_INSET = 10

function layerCanvas(surface, id, before) {
  let c = document.getElementById(id)
  if (!c) {
    c = document.createElement('canvas')
    c.id = id
    c.setAttribute('aria-hidden', 'true')
    Object.assign(c.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' })
  }
  if (before && before.parentNode === surface) surface.insertBefore(c, before)
  else surface.appendChild(c)
  return c
}

// Makes the two canvases (call once the host has placed its own) and returns paint(frame, w, h, scale).
export function extrasPainter(surface, repaint) {
  // over the text canvases: Blood's Canvas 2D path paints shapes and text together on them when they interleave
  const base = layerCanvas(surface, 'extras', document.getElementById('labels')?.nextSibling)
  const over = layerCanvas(surface, 'overlay-extras', document.getElementById('overlay-labels')?.nextSibling)
  const bctx = base.getContext('2d'), octx = over.getContext('2d')
  onPicture = repaint
  loadPictureList()
  return (frame, w, h, scale) => {
    for (const c of [base, over]) {
      const cw = Math.round(w * scale), ch = Math.round(h * scale)
      if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch }
    }
    paintLayer(bctx, frame, w, h, scale, false)
    paintLayer(octx, frame, w, h, scale, true)
    placeholders(bctx, frame, false)
    placeholders(octx, frame, true)
  }
}
