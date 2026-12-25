// The docs header: light / dark (saved as "cell-scheme", shared with the live gallery in its frame) and the search
// (over the sidebar's pages: every guide, API page and component).
(() => {
  const KEY = 'cell-scheme'
  const root = document.documentElement
  const media = matchMedia('(prefers-color-scheme: dark)')
  const get = () => { try { return localStorage.getItem(KEY) || 'system' } catch { return 'system' } }
  const frames = () => [...document.querySelectorAll('iframe')]
  function show(v, tell) {
    if (v === 'light' || v === 'dark') root.dataset.theme = v; else delete root.dataset.theme
    for (const b of document.querySelectorAll('.scheme button')) b.setAttribute('aria-pressed', String(b.dataset.scheme === v))
    if (tell) for (const f of frames()) f.contentWindow?.postMessage({ type: 'cell-scheme', value: v }, '*')
  }
  for (const b of document.querySelectorAll('.scheme button')) {
    b.addEventListener('click', () => { try { localStorage.setItem(KEY, b.dataset.scheme) } catch {}; show(b.dataset.scheme, true) })
  }
  // the gallery's own switch tells the page
  addEventListener('message', ev => { const d = ev.data; if (d && d.type === 'cell-scheme') { try { localStorage.setItem(KEY, d.value) } catch {}; show(d.value, false) } })
  addEventListener('storage', ev => { if (ev.key === KEY) show(get(), false) })
  media.addEventListener?.('change', () => { if (get() === 'system') show('system', true) })
  show(get(), false)

  // search: the sidebar's links (title, section)
  const input = document.getElementById('find'), hits = document.getElementById('hits')
  if (!input || !hits) return
  const pages = []
  let section = ''
  for (const el of document.querySelectorAll('.side h4, .side a')) {
    if (el.tagName === 'H4') { section = el.textContent.trim(); continue }
    pages.push({ title: el.textContent.trim(), href: el.getAttribute('href'), section })
  }
  let sel = 0
  function list() {
    const q = input.value.trim().toLowerCase()
    if (!q) { hits.hidden = true; return }
    const words = q.split(/\s+/)
    const found = pages.filter(p => words.every(w => (p.title + ' ' + p.section).toLowerCase().includes(w)))
      .sort((a, b) => (a.title.toLowerCase().startsWith(q) ? 0 : 1) - (b.title.toLowerCase().startsWith(q) ? 0 : 1)).slice(0, 12)
    sel = Math.min(sel, Math.max(0, found.length - 1))
    hits.innerHTML = found.length ? found.map((p, i) => `<a href="${p.href}"${i === sel ? ' class="on"' : ''}>${p.title.replace(/</g, '&lt;')}<small>${p.section.replace(/</g, '&lt;')}</small></a>`).join('')
      : '<div class="none">Nothing matches</div>'
    hits.hidden = false
  }
  input.addEventListener('input', () => { sel = 0; list() })
  input.addEventListener('keydown', ev => {
    const n = hits.querySelectorAll('a').length
    if (ev.key === 'ArrowDown') { sel = Math.min(n - 1, sel + 1); list(); ev.preventDefault() }
    else if (ev.key === 'ArrowUp') { sel = Math.max(0, sel - 1); list(); ev.preventDefault() }
    else if (ev.key === 'Enter') { const a = hits.querySelectorAll('a')[sel]; if (a) location.href = a.href }
    else if (ev.key === 'Escape') { input.value = ''; hits.hidden = true; input.blur() }
  })
  input.addEventListener('blur', () => setTimeout(() => { hits.hidden = true }, 150))
  addEventListener('keydown', ev => { if (ev.key === '/' && document.activeElement !== input && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) { ev.preventDefault(); input.focus() } })
})()
