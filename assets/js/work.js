/* Soniq HiFi · Our Work page: type filters, project cards, project viewer */
(() => {
  'use strict';
  const DATA = window.SONIQ_PROJECTS || [];
  const TYPES = { theatre: 'Home theatre', stereo: 'Stereo room', automation: 'Home automation' };
  const grid = document.querySelector('[data-projects]');
  const empty = document.querySelector('[data-empty]');
  const filters = [...document.querySelectorAll('[data-filter]')];
  if (!grid) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const src = (f) => 'assets/img/work/' + f + '.webp';
  const sm = (f) => 'assets/img/work/' + f + '-sm.webp';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const imgs = (p) => p.images.map((im) => (Array.isArray(im) ? { f: im[0], ar: im[1] || 4 / 3 }
    : (im && im.video) ? { f: im.poster, ar: im.ar || 16 / 9, v: im.video } : { f: im, ar: 4 / 3 }));

  /* ---------- cards ---------- */
  const playIc = '<svg class="pj-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
  const camera = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  grid.innerHTML = DATA.map((p, i) => {
    const list = imgs(p), c = list[0];
    const nP = list.filter((x) => !x.v).length, nV = list.length - nP;
    const badge = (nP ? camera + nP : '') + (nV ? (nP ? '<span class="pj-sep"></span>' : '') + playIc + nV : '');
    return `<a class="pj" href="work.html?project=${esc(p.id)}" data-i="${i}" data-type="${esc(p.type)}" style="--ar:${c.ar}">
      <img src="${sm(c.f)}" alt="${esc(p.title)}" loading="lazy" decoding="async">
      <span class="pj-count">${badge}</span>${c.v ? '<span class="pj-vid">' + playIc + '</span>' : ''}
      <span class="pj-cap"><small>${esc(TYPES[p.type] || '')}</small><b>${esc(p.title)}</b></span>
    </a>`;
  }).join('');
  // correct the shape if an aspect was left out in the data
  grid.querySelectorAll('.pj img').forEach((im) => im.addEventListener('load', () => {
    if (im.naturalWidth) im.parentElement.style.setProperty('--ar', (im.naturalWidth / im.naturalHeight).toFixed(3));
  }, { once: true }));

  /* ---------- filters ---------- */
  const counts = { all: DATA.length };
  DATA.forEach((p) => { counts[p.type] = (counts[p.type] || 0) + 1; });
  filters.forEach((b) => { const n = b.querySelector('[data-n]'); if (n) n.textContent = counts[b.dataset.filter] || 0; });
  function setFilter(t, push) {
    if (!filters.some((b) => b.dataset.filter === t)) t = 'all';
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === t)));
    let shown = 0;
    grid.querySelectorAll('.pj').forEach((a) => { const on = t === 'all' || a.dataset.type === t; a.hidden = !on; if (on) shown++; });
    grid.hidden = !shown;
    if (empty) {
      empty.hidden = !!shown;
      const n = empty.querySelector('[data-empty-type]'); if (n) n.textContent = (TYPES[t] || 'Project').toLowerCase();
    }
    if (push) {
      const u = new URL(location.href);
      if (t === 'all') u.searchParams.delete('type'); else u.searchParams.set('type', t);
      u.searchParams.delete('project');
      history.replaceState(null, '', u);
    }
  }
  filters.forEach((b) => b.addEventListener('click', () => setFilter(b.dataset.filter, true)));

  /* ---------- project viewer ---------- */
  const pv = document.createElement('div');
  pv.className = 'pv'; pv.hidden = true;
  pv.setAttribute('role', 'dialog'); pv.setAttribute('aria-modal', 'true'); pv.setAttribute('aria-labelledby', 'pv-title');
  pv.innerHTML = `
    <div class="pv-top">
      <div class="pv-head"><p class="pv-type"></p><h2 class="pv-title" id="pv-title"></h2><p class="pv-note"></p></div>
      <button type="button" class="pv-btn pv-close" aria-label="Close project"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </div>
    <div class="pv-main">
      <img class="pv-img" alt="">
      <video class="pv-vid" controls playsinline preload="metadata" hidden></video>
      <button type="button" class="pv-btn pv-prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>
      <button type="button" class="pv-btn pv-next" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>
      <p class="pv-count" aria-live="polite"></p>
    </div>
    <div class="pv-thumbs" role="list" aria-label="Photos in this project"></div>`;
  document.body.appendChild(pv);
  const $ = (s) => pv.querySelector(s);
  const img = $('.pv-img'), vid = $('.pv-vid'), thumbs = $('.pv-thumbs'), main = $('.pv-main');
  let cur = null, list = [], k = 0, lastFocus = null;

  function show(n) {
    k = (n + list.length) % list.length;
    const it = list[k];
    vid.pause();
    $('.pv-count').textContent = (k + 1) + ' / ' + list.length;
    main.classList.toggle('has-video', !!it.v);
    if (it.v) {
      img.hidden = true; vid.hidden = false;
      if (vid.getAttribute('src') !== it.v) { vid.poster = src(it.f); vid.src = it.v; }
      vid.setAttribute('aria-label', cur.title + ', video');
    } else { vid.hidden = true; img.hidden = false; }
    thumbs.querySelectorAll('button').forEach((b, i) => {
      b.setAttribute('aria-current', String(i === k));
      if (i === k) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    });
    if (it.v) return;
    img.classList.remove('is-in');
    img.onload = () => img.classList.add('is-in');
    img.src = src(list[k].f);
    img.alt = cur.title + ', photo ' + (k + 1) + ' of ' + list.length;
    if (img.complete && img.naturalWidth) img.classList.add('is-in');
    [1, -1].forEach((d) => { const nx = list[(k + d + list.length) % list.length]; if (nx && !nx.v) (new Image()).src = src(nx.f); });
  }
  function open(i, photo = 0, fromUrl = false) {
    cur = DATA[i]; if (!cur) return;
    list = imgs(cur);
    $('.pv-type').textContent = TYPES[cur.type] || '';
    $('.pv-title').textContent = cur.title;
    $('.pv-note').textContent = cur.note || '';
    const multi = list.length > 1;
    pv.classList.toggle('is-single', !multi);
    thumbs.innerHTML = multi ? list.map((im, j) => `<button type="button" role="listitem" aria-label="${im.v ? 'Video' : 'Photo ' + (j + 1)}"${im.v ? ' class="is-video"' : ''}><img src="${sm(im.f)}" alt="" loading="lazy" decoding="async">${im.v ? playIc : ''}</button>`).join('') : '';
    thumbs.querySelectorAll('button').forEach((b, j) => b.addEventListener('click', () => show(j)));
    lastFocus = fromUrl ? null : document.activeElement;
    pv.hidden = false; document.documentElement.classList.add('lb-open');
    requestAnimationFrame(() => pv.classList.add('is-open'));
    show(photo);
    $('.pv-close').focus();
    const u = new URL(location.href); u.searchParams.set('project', cur.id); history.replaceState(null, '', u);
  }
  function close() {
    pv.classList.remove('is-open'); document.documentElement.classList.remove('lb-open');
    vid.pause();
    setTimeout(() => { pv.hidden = true; img.removeAttribute('src'); vid.removeAttribute('src'); vid.load(); }, reduce ? 0 : 250);
    const u = new URL(location.href); u.searchParams.delete('project'); history.replaceState(null, '', u);
    if (lastFocus) lastFocus.focus();
  }
  grid.addEventListener('click', (e) => {
    const a = e.target.closest('.pj'); if (!a) return;
    e.preventDefault(); open(+a.dataset.i);
  });
  $('.pv-close').addEventListener('click', close);
  $('.pv-prev').addEventListener('click', () => show(k - 1));
  $('.pv-next').addEventListener('click', () => show(k + 1));
  document.addEventListener('keydown', (e) => {
    if (pv.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' && list.length > 1) show(k + 1);
    else if (e.key === 'ArrowLeft' && list.length > 1) show(k - 1);
    else if (e.key === 'Tab') {
      const f = [...pv.querySelectorAll('button')].filter((b) => b.offsetParent);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  // swipe on the main photo
  let sx = null;
  main.addEventListener('pointerdown', (e) => { if (!e.target.closest('button, video')) sx = e.clientX; });
  main.addEventListener('pointerup', (e) => {
    if (sx === null) return; const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 45 && list.length > 1) show(k + (dx < 0 ? 1 : -1));
  });

  /* ---------- start from the URL ---------- */
  const q = new URLSearchParams(location.search);
  setFilter(q.get('type') || 'all', false);
  const pid = q.get('project');
  if (pid) { const i = DATA.findIndex((p) => p.id === pid); if (i > -1) open(i, 0, true); }
})();
