<section class="gallery" data-gallery>
<header class="gallery__head">
<h1>Gallery</h1>
<p>A whole app written in Blood: the same code runs on Linux, Android and the web.</p>
<div class="gallery__actions">
<a class="gallery__link" href="web.html">Publishing for the web</a>
<a class="gallery__link" href="examples.html#gallery-app-blood-code">Source</a>
<span class="gallery__seg" role="radiogroup" aria-label="Width"><button type="button" role="radio" aria-checked="true" data-width="desktop">Desktop</button><button type="button" role="radio" aria-checked="false" data-width="phone">Phone</button></span>
<a class="gallery__open" href="play/gallery/index.html" target="_blank" rel="noopener">Open in a new tab</a>
</div>
</header>
<div class="gallery__stage" id="gstage" data-mode="desktop">
<iframe class="gallery__frame" id="gframe" src="play/gallery/index.html" title="The Bloodcell gallery, running live"></iframe>
</div>
</section>

<style>
/* the gallery page: no docs sidebar, the live app fills the window under a one-line header */
.page:has(.gallery) { display: block; max-width: none; }
.page:has(.gallery) > .side, .doc:has(.gallery) > .crumb, .doc:has(.gallery) > .pager { display: none; }
.doc:has(.gallery) { padding: 0 16px 12px; }
.doc:has(.gallery) > :not(.gallery) { max-width: 1084px; margin-left: auto; margin-right: auto; }
.gallery__head { display: flex; align-items: center; gap: 12px; padding: 12px 0; min-height: 56px; }
.gallery__head h1 { font-size: 16px; line-height: 1.3; margin: 0; letter-spacing: 0; font-weight: 650; flex: none; }
.gallery__head p { margin: 0; font-size: 13.5px; line-height: 1.4; color: var(--ink2); flex: 1 1 auto; min-width: 0;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gallery__actions { display: flex; align-items: center; gap: 18px; flex: none; }
.gallery__link { font-size: 13.5px; color: var(--ink2); }
.gallery__link:hover { color: var(--ink); text-decoration: none; }
.gallery__seg { display: inline-flex; padding: 3px; gap: 2px; background: var(--panel); border: 1px solid var(--rule); border-radius: 999px; }
.gallery__seg button { font: 500 13.5px var(--sans); color: var(--ink2); background: none; border: 0; border-radius: 999px; padding: 4px 10px; cursor: pointer; }
.gallery__seg button[aria-checked="true"] { background: var(--ground); color: var(--ink); box-shadow: 0 1px 2px #0002, 0 0 0 1px var(--rule); }
.gallery__open { font-size: 13.5px; color: var(--ink); padding: 6px 13px; border: 1px solid var(--rule); border-radius: 999px; background: var(--ground); }
.gallery__open:hover { text-decoration: none; border-color: var(--ink3); }
.gallery__stage { display: flex; justify-content: center; height: calc(100svh - 53px - 61px - 14px); min-height: 520px; }
.gallery__frame { display: block; width: 100%; height: 100%; border: 1px solid var(--rule); border-radius: 16px; background: var(--ground); }
.gallery__stage[data-mode="phone"] .gallery__frame { width: 390px; max-width: 100%; border-radius: 22px; }
@media (max-width: 820px) {
  .gallery__head p, .gallery__link, .gallery__seg { display: none; }
  .gallery__head { justify-content: space-between; }
  .doc:has(.gallery) { padding: 0 8px 40px; }
  .gallery__stage { height: calc(100svh - 120px); }
}
</style>

<script>
(() => {
  const stage = document.getElementById('gstage'), frame = document.getElementById('gframe')
  for (const b of document.querySelectorAll('.gallery__seg button')) {
    b.addEventListener('click', () => {
      const mode = b.dataset.width
      if (stage.dataset.mode === mode) return
      stage.dataset.mode = mode
      for (const o of document.querySelectorAll('.gallery__seg button')) o.setAttribute('aria-checked', String(o === b))
    })
  }
})()
</script>
