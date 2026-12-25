// The Gallery's page side, next to Blood's browser host (host.js) and the shader host (fx.js):
//  - light / dark: the choice ("system", "light", "dark") is kept in localStorage ("cell-scheme"), shared with the
//    docs page around the frame (postMessage both ways) and given to the app (set_scheme); the app's own switch
//    changes it too (scheme_of after each step)
//  - web views and videos: the app draws a box for each (its name starts with U+2063); this page lays an <iframe>
//    or a <video> over the box, where the page's accessibility layer puts it
//  - the clipboard: what the app copies (Ui.copy) goes to navigator.clipboard
// It finds the app through WebAssembly.instantiate (wrapped before host.js loads), so host.js does not change.

const KEY = 'cell-scheme'
const CHOICES = ['system', 'light', 'dark']
const media = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null
let app = null           // { e: exports, handle }
let lastChoice = -1
let lastClip = 0

function saved() {
  try { const v = localStorage.getItem(KEY); return CHOICES.includes(v) ? v : 'system' } catch { return 'system' }
}
function save(v) { try { localStorage.setItem(KEY, v) } catch {} }
function systemDark() { return !!(media && media.matches) }
function paintPage(choice) {
  const dark = choice === 'dark' || (choice === 'system' && systemDark())
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
}

/// Gives the app a choice and lets the host draw again.
function apply(choice, tell) {
  paintPage(choice)
  if (!app || typeof app.e.set_scheme !== 'function') return
  const n = CHOICES.indexOf(choice)
  app.e.set_scheme(app.handle, n < 0 ? 0 : n, systemDark())
  lastChoice = n
  window.dispatchEvent(new Event('resize'))
  if (tell && window.parent !== window) window.parent.postMessage({ type: 'cell-scheme', value: choice }, '*')
}

/// After each step: did the app's own switch change the choice? did it copy something?
function afterStep() {
  if (!app) return
  const e = app.e
  if (typeof e.scheme_of === 'function') {
    const n = e.scheme_of(app.handle) >>> 0
    if (lastChoice >= 0 && n !== lastChoice && n < 3) {
      lastChoice = n
      save(CHOICES[n])
      paintPage(CHOICES[n])
      if (window.parent !== window) window.parent.postMessage({ type: 'cell-scheme', value: CHOICES[n] }, '*')
    }
  }
  if (typeof e.clip_stamp === 'function') {
    const st = Number(e.clip_stamp(app.handle))
    if (st && st !== lastClip) {
      lastClip = st
      const want = e.clip_text(app.handle, 0, 0) >>> 0
      if (want) {
        const ptr = e.blood_alloc(want, 16) >>> 0
        try {
          const got = e.clip_text(app.handle, ptr, want) >>> 0
          if (got <= want) {
            const text = new TextDecoder().decode(new Uint8Array(e.memory.buffer, ptr, got))
            navigator.clipboard?.writeText(text).catch(() => {})
          }
        } finally { e.blood_free(ptr, want) }
      }
    }
  }
  queueMicrotask(placeMedia)
}

const realInstantiate = WebAssembly.instantiate
WebAssembly.instantiate = async function (...args) {
  const r = await realInstantiate.apply(this, args)
  const ex = r.instance?.exports
  if (!ex || typeof ex.set_scheme !== 'function') return r
  const wrapped = Object.assign({}, ex)
  wrapped.open_surface = (...a) => {
    const h = ex.open_surface(...a)
    app = { e: ex, handle: h }
    return h
  }
  // the first step means the host is running (its resize and pointer listeners are on): give the app its scheme
  // then (set_scheme also starts the app's timers: clocks, live prices)
  let started = false
  wrapped.step_surface = (...a) => {
    const v = ex.step_surface(...a)
    if (!started) {
      started = true
      // the host adds its listeners after its first frame: a moment later, the scheme and a nudge
      const kick = () => {
        apply(saved(), false)
        const surface = document.getElementById('surface')
        if (surface && typeof PointerEvent === 'function') {
          const r = surface.getBoundingClientRect()
          surface.dispatchEvent(new PointerEvent('pointermove', { clientX: r.right - 2, clientY: r.bottom - 2, bubbles: true, pointerType: 'mouse', isPrimary: true }))
        }
      }
      setTimeout(kick, 400)
      setTimeout(kick, 1500)
    }
    afterStep()
    return v
  }
  wrapped.edit_surface = (...a) => { const v = ex.edit_surface(...a); afterStep(); return v }
  return { module: r.module, instance: { exports: wrapped } }
}

paintPage(saved())
media?.addEventListener?.('change', () => { if (saved() === 'system') apply('system', false) })
window.addEventListener('storage', ev => { if (ev.key === KEY) apply(saved(), false) })
window.addEventListener('message', ev => {
  const d = ev.data
  if (d && d.type === 'cell-scheme' && CHOICES.includes(d.value)) { save(d.value); apply(d.value, false) }
})

// ---------------------------------------------------------------------------------------------- web views, videos

const media_ = new Map()     // the box's name -> element

function placeMedia() {
  const surface = document.getElementById('surface')
  if (!surface) return
  const seen = new Set()
  for (const b of document.querySelectorAll('#access button, #access-overlay button')) {
    const name = b.getAttribute('aria-label') || ''
    if (!name.startsWith('⁣')) continue
    const what = name.slice(1).trim()
    const video = what.startsWith('▶')
    const src0 = video ? what.slice(1).trim() : what
    const src = src0.startsWith('asset:/') ? 'assets/' + src0.slice(7) : src0
    const key = (video ? 'v:' : 'w:') + src
    seen.add(key)
    let el = media_.get(key)
    if (!el) {
      el = document.createElement(video ? 'video' : 'iframe')
      if (video) { el.controls = true; el.loop = true; el.muted = true; el.playsInline = true; el.preload = 'metadata' }
      else { el.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms'); el.loading = 'lazy'; el.title = src }
      el.src = src
      Object.assign(el.style, { position: 'absolute', border: '0', borderRadius: '10px', background: video ? '#000' : '#fff', zIndex: '2' })
      surface.appendChild(el)
      media_.set(key, el)
    }
    const r = b.getBoundingClientRect()
    const sr = surface.getBoundingClientRect()
    Object.assign(el.style, { left: (r.left - sr.left) + 'px', top: (r.top - sr.top) + 'px', width: r.width + 'px', height: r.height + 'px' })
    // hidden while an overlay (a dialog, a menu) is open over it, or when the box scrolled out of the pane
    const out = r.height < 8 || r.top - sr.top < 46 || r.bottom > sr.bottom + 1
    el.style.display = (out || document.querySelector('#access-overlay button')) ? 'none' : ''
  }
  for (const [k, el] of media_) if (!seen.has(k)) { el.remove(); media_.delete(k) }
}
setInterval(placeMedia, 250)
