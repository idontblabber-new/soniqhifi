/* =========================================================
   AUDIUNIQ HiFi — Design Two "Cinéma Noir" — shared logic
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const P = window.PRODUCTS || [];
  const inr = (n) => '₹' + n.toLocaleString('en-IN');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    bag: svg('<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    check: svg('<path d="m5 12 5 5 9-10"/>'),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    vol: svg('<path d="M4 10v4h4l5 4V6L8 10H4Z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>'),
    truck: svg('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
    shield: svg('<path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>'),
    ear: svg('<path d="M6 9a6 6 0 1 1 12 0c0 3-2 4-3 5.5S14 18 12 19.5 8 20 8 18"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-1.5 3"/>'),
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>',
  };
  window.ICONS = I;

  /* ---------- nav + full-screen menu ---------- */
  const MENU = [
    ['index.html', 'Home', 'Experience centre, flagships and the Sound Lab', 'assets/img/rooms/atmos-theatre-violet-1200.jpg'],
    ['collection.html', 'Collection', '20 pieces from McIntosh, Sonus Faber, JVC and more', 'assets/img/rooms/stereo-room-1200.jpg'],
    ['rooms.html', 'Rooms &amp; Films', 'Home cinemas, listening rooms and showroom films', 'assets/img/rooms/cinema-coffered-1200.jpg'],
    ['index.html#hear', 'Sound Lab', 'Tap a speaker in the room and hear it', 'assets/img/rooms/cinema-walnut-1200.jpg'],
    ['contact.html', 'Visit Us', 'Book a private screening in Jayanagar', 'assets/img/rooms/listening-room-lounge-1200.jpg'],
  ];
  const navMount = $('#nav');
  if (navMount) {
    navMount.outerHTML = `
    <a class="skip" href="#main">Skip to content</a>
    <header class="nav" id="top">
      <div class="wrap nav-in">
        <a class="logo" href="index.html"><img src="assets/img/soniq-hifi-logo.png" alt="Soniq HiFi, Sound &amp; Cinema" width="612" height="131"></a>
        <div class="nav-right">
          <a class="nav-link nav-link-work" href="work.html">Our work</a>
          <a class="nav-link nav-link-auto" href="automation.html">Automation</a>
          <a class="nav-link nav-link-brands" href="index.html#brands">Brands</a>
          <a class="btn btn-amber nav-cta" href="contact.html">Contact us</a>
          <a class="nav-ig" href="https://www.instagram.com/soniq_hifi/" target="_blank" rel="noopener" aria-label="Soniq HiFi on Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg></a>
          <button class="snd" type="button" data-snd aria-pressed="false" aria-label="Turn site sound on"><svg class="snd-ic snd-ic-off" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/></svg><svg class="snd-ic snd-ic-on" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.3 6.6a7.6 7.6 0 0 1 0 10.8"/></svg></button>
        </div>
      </div>
      <nav class="nav-sub" aria-label="Quick links"><a href="work.html">Our work</a><a href="automation.html">Automation</a><a href="index.html#brands">Brands</a></nav>
    </header>`;
  }
  (() => { const here = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-right .nav-link, .nav-sub a').forEach((a) => { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); }); })();
  const nav = $('.nav'), burger = $('.burger'), menu = $('#menu');
  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    $('.lbl', burger).textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.remove('is-hidden');
    if (open) setTimeout(() => $('.menu-links a', menu).focus(), 300);
  };
  if (burger) {
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    $$('.menu-contact a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    $$('.menu-links a', menu).forEach((a) => {
      const show = () => $$('.menu-media figure', menu).forEach((f) => f.classList.toggle('is-on', f.dataset.i === a.dataset.img));
      a.addEventListener('mouseenter', show); a.addEventListener('focus', show);
      a.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', (e) => {
      if (!menu.classList.contains('is-open')) return;
      if (e.key === 'Escape') { setMenu(false); burger.focus(); }
      if (e.key === 'Tab') {
        const f = [burger, ...$$('a[href], button', menu)];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  /* ---------- floating WhatsApp button (every page) ---------- */
  if (!document.querySelector('.wa-float')) {
    const wa = document.createElement('a');
    wa.className = 'wa-float';
    wa.href = 'https://wa.me/919845615892';
    wa.target = '_blank'; wa.rel = 'noopener';
    wa.setAttribute('aria-label', 'Chat with Soniq HiFi on WhatsApp');
    wa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
    document.body.appendChild(wa);
  }

  /* ---------- toast / cart ---------- */
  const toastEl = document.createElement('div');
  toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);
  let tt;
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('is-on'), 2800); };
  const getCart = () => { try { return JSON.parse(localStorage.getItem('aq2-cart')) || []; } catch (e) { return []; } };
  const paint = () => { const n = getCart().length; $$('[data-cart-count]').forEach((el) => { el.textContent = n; }); $$('[data-cart-link]').forEach((el) => el.setAttribute('aria-label', `Cart, ${n} item${n === 1 ? '' : 's'}`)); };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    const c = getCart(); c.push(b.dataset.add);
    try { localStorage.setItem('aq2-cart', JSON.stringify(c)); } catch (err) { /* storage blocked */ }
    paint();
    const p = P.find((x) => x.id === b.dataset.add);
    const old = b.innerHTML; b.classList.add('is-added'); b.innerHTML = b.classList.contains('ic-btn') ? I.check : `${I.check} Added`;
    setTimeout(() => { b.classList.remove('is-added'); b.innerHTML = old; }, 1500);
    toast(`Added to cart: ${p ? p.brand + ' ' + p.name : 'item'}`);
  });
  paint();

  /* ---------- scroll: nav state, parallax, horizontal, manifesto ---------- */
  const par = reduce ? [] : $$('[data-speed]');
  const hs = $('.hs');
  const words = $('.manifesto[data-words]');
  if (words) {
    const html = words.innerHTML;
    words.innerHTML = html.replace(/(<span class="serif">.*?<\/span>)|([^\s<]+)/g, (m, ser) => ser ? `<span class="w">${ser}</span>` : `<span class="w">${m}</span>`);
  }
  function sizeHS() {
    if (!hs) return;
    const track = $('.hs-track', hs);
    if (innerWidth <= 640) { hs.style.height = ''; hs._d = 0; return; }
    hs._d = Math.max(0, track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft));
    hs.style.height = `${innerHeight + hs._d}px`;
  }
  let lastY = 0, tick = false;
  function frame() {
    tick = false;
    const y = scrollY, vh = innerHeight;
    if (nav) {
      const heroEl = document.querySelector('[data-xhero]');
      const overHero = !!heroEl && y < heroEl.offsetTop + heroEl.offsetHeight - nav.offsetHeight;
      nav.classList.toggle('on-hero', overHero);
      nav.classList.toggle('is-solid', y > 30 && !overHero);
      nav.classList.toggle('is-hidden', y > lastY && y > 500 && !(menu && menu.classList.contains('is-open')));
    }
    lastY = y;
    par.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -150 || r.top > vh + 150) return;
      el.style.transform = `translate3d(0,${-(r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed)}px,0)`;
    });
    if (hs && hs._d) {
      const r = hs.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (hs.offsetHeight - vh)));
      $('.hs-track', hs).style.transform = `translate3d(${-p * hs._d}px,0,0)`;
      const bar = $('.hs-bar i', hs); if (bar) bar.style.transform = `scaleX(${p})`;
    }
    if (words) {
      const r = words.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .3)));
      const ws = words.querySelectorAll('.w'), n = Math.floor(p * ws.length);
      ws.forEach((w, i) => w.classList.toggle('on', i < n));
    }
    roomSync();
  }
  const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { sizeHS(); onScroll(); });
  addEventListener('load', () => { sizeHS(); onScroll(); });

  const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .14 });
  $$('.rv, .mask, .clip').forEach((el) => io.observe(el));

  /* ---------- rooms sticky list sync ---------- */
  const roomItems = $$('.rooms-list li'), shots = $$('.room-shot');
  function roomSync() {
    if (!shots.length) return;
    let active = 0;
    shots.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .55) active = i; });
    roomItems.forEach((li, i) => li.classList.toggle('is-active', i === active));
  }
  roomItems.forEach((li, i) => $('a', li).addEventListener('click', (e) => { e.preventDefault(); shots[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }));

  /* ---------- product helpers ---------- */
  function highlight(p) {
    const n = p.name;
    let m;
    if ((m = n.match(/(\d+\.\d+\.\d+) Channel/))) return `${m[1]} channels`;
    if ((m = n.match(/\((\d+) lm\)/))) return `${m[1]} lumens`;
    if (/8K/.test(n)) return '8K e-shift';
    if (/4K/.test(n)) return 'Native / true 4K';
    if ((m = n.match(/(\d+) W\b/))) return `${m[1]} W`;
    if (/Vacuum Tube/.test(n)) return 'Vacuum tube';
    if (/Pair/.test(n)) return 'Sold as a pair';
    if (/Power Amplifier/.test(n)) return 'Two-channel power';
    if (/Streamer/.test(n)) return 'Wireless streaming';
    if (/DAC/.test(n)) return 'Built-in DAC';
    if (/Walnut/.test(n)) return 'Walnut finish';
    return p.catLabel;
  }
  function specRows(p) {
    return [['Brand', p.brand], ['Type', p.catLabel], ['Highlight', highlight(p)], ['Warranty', 'Official India warranty'], ['Demo', 'Jayanagar experience centre']]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  }
  function card(p, i, cls = '') {
    return `<article class="pc ${cls}">
      <div class="plinth">
        <span class="idx num">${String(i + 1).padStart(2, '0')}</span>
        <span class="tag">${esc(p.catLabel)}</span>
        <span class="shadow" aria-hidden="true"></span>
        <img src="${p.img}" alt="${esc(p.brand)} ${esc(p.name)}" loading="lazy" width="363" height="365">
        ${p.preset ? `<button class="audition" type="button" data-audition="${p.preset}" data-title="${esc(p.brand + ' ' + p.name)}">${I.vol} Audition</button>` : ''}
      </div>
      <div class="pc-body">
        <div class="pc-top"><span class="pc-brand">${esc(p.brand)}</span><span class="pc-cat">${esc(highlight(p))}</span></div>
        <h3 class="pc-name">${esc(p.name)}</h3>
      </div>
      <a class="pc-open" href="collection.html?p=${p.id}" data-open="${p.id}" aria-label="View details: ${esc(p.brand)} ${esc(p.name)}"></a>
    </article>`;
  }

  /* ---------- home: spotlight ---------- */
  const spot = $('[data-spot]');
  if (spot) {
    const ids = ['mcintosh-c8', 'sonus-faber-lumina-2', 'jvc-dla-nx9', 'arcam-avr20'];
    const list = ids.map((id) => P.find((p) => p.id === id)).filter(Boolean);
    const tabs = $('[data-spot-tabs]', spot);
    tabs.innerHTML = list.map((p, i) => `<button class="spot-tab" role="tab" type="button" aria-selected="${i === 0}" data-i="${i}">${esc(p.brand)}</button>`).join('');
    const img = $('[data-spot-img]', spot);
    const show = (i) => {
      const p = list[i];
      $$('.spot-tab', tabs).forEach((t, j) => t.setAttribute('aria-selected', String(j === i)));
      img.style.opacity = 0;
      setTimeout(() => { img.src = p.img; img.alt = `${p.brand} ${p.name}`; img.style.opacity = 1; }, 250);
      $('[data-spot-idx]', spot).textContent = `0${i + 1} / 0${list.length}`;
      $('[data-spot-brand]', spot).textContent = p.brand;
      $('[data-spot-name]', spot).textContent = p.name;
      $('[data-spot-desc]', spot).textContent = p.desc;
      $('[data-spot-specs]', spot).innerHTML = specRows(p);
      $('[data-spot-add]', spot).dataset.add = p.id;
      $('[data-spot-view]', spot).href = `collection.html?p=${p.id}`;
    };
    tabs.addEventListener('click', (e) => { const t = e.target.closest('.spot-tab'); if (t) show(+t.dataset.i); });
    show(0);
  }
  const lineup = $('[data-lineup]');
  if (lineup) lineup.innerHTML = P.filter((p) => p.cat === 'speakers' || p.featured).slice(0, 9).map((p, i) => card(p, i)).join('');

  /* ---------- collection page ---------- */
  const grid = $('[data-grid]');
  if (grid) {
    const params = new URLSearchParams(location.search);
    let cat = params.get('cat') || 'all', brand = 'all';
    const cats = [['all', 'All'], ['speakers', 'Speakers'], ['amplifiers', 'Amplifiers'], ['receivers', 'AV Receivers'], ['projectors', 'Projectors']];
    const fbox = $('[data-cats]'), bbox = $('[data-brands]'), sort = $('[data-sort]'), count = $('[data-count]');
    fbox.innerHTML = cats.map(([k, l]) => `<button class="chip" type="button" data-cat="${k}" aria-pressed="${k === cat}">${l}<span class="c">${k === 'all' ? P.length : P.filter((p) => p.cat === k).length}</span></button>`).join('');
    const brands = ['all', ...new Set(P.map((p) => p.brand))];
    bbox.innerHTML = brands.map((b) => `<button type="button" data-brand="${esc(b)}" aria-pressed="${b === 'all'}">${b === 'all' ? 'All brands' : esc(b)}</button>`).join('');
    function render() {
      let list = P.filter((p) => (cat === 'all' || p.cat === cat) && (brand === 'all' || p.brand === brand));
      if (sort.value === 'low') list = list.slice().sort((a, b) => a.price - b.price);
      if (sort.value === 'high') list = list.slice().sort((a, b) => b.price - a.price);
      count.textContent = `${list.length} of ${P.length}`;
      grid.innerHTML = list.length ? list.map((p, i) => card(p, i)).join('') : '<p class="empty">Nothing here yet. <button class="link" type="button" data-reset>Show everything</button></p>';
    }
    fbox.addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; $$('[data-cat]', fbox).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render(); });
    bbox.addEventListener('click', (e) => { const b = e.target.closest('[data-brand]'); if (!b) return; brand = b.dataset.brand; $$('[data-brand]', bbox).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render(); });
    sort.addEventListener('change', render);
    grid.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) { $('[data-cat="all"]', fbox).click(); $('[data-brand="all"]', bbox).click(); } });
    render();
  }

  /* ---------- product detail overlay (any page) ---------- */
  const pd = $('[data-pd]');
  if (pd) {
    let opener = null;
    const open = (id, el) => {
      const p = P.find((x) => x.id === id); if (!p) return;
      opener = el || null;
      pd.innerHTML = `
        <div class="pd-panel">
        <button class="pd-close" type="button" data-pd-close aria-label="Close product details"><span class="c">${I.x}</span></button>
        <div class="pd-media"><span class="shadow" aria-hidden="true"></span><img src="${p.img}" alt="${esc(p.brand)} ${esc(p.name)}"></div>
        <div class="pd-body">
          <span class="eyebrow">${esc(p.brand)} · ${esc(p.catLabel)}</span>
          <h2 class="head" id="pd-title">${esc(p.name)}</h2>
          <p class="lead">${esc(p.desc)}</p>
          <dl class="spec-list">${specRows(p)}</dl>
          <ul class="pd-perks"><li>${I.truck}Free insured shipping across India</li><li>${I.shield}Authorised dealer, official warranty</li><li>${I.ear}Book a private audition in Jayanagar</li></ul>
          <div class="pd-actions">
            ${p.preset ? `<button class="btn btn-line" type="button" data-audition="${p.preset}" data-title="${esc(p.brand + ' ' + p.name)}">${I.vol} Audition</button>` : ''}
            <a class="btn btn-amber" href="contact.html">Book a demo</a>
          </div>
        </div>
        </div>`;
      pd.hidden = false; document.body.style.overflow = 'hidden';
      $('[data-pd-close]', pd).focus();
      if (history.replaceState) history.replaceState(null, '', `${location.pathname}?p=${id}`);
    };
    const close = () => {
      pd.hidden = true; document.body.style.overflow = '';
      if (history.replaceState) history.replaceState(null, '', location.pathname);
      if (opener) opener.focus();
    };
    document.addEventListener('click', (e) => {
      if (e.target === pd) { close(); return; }
      const o = e.target.closest('[data-open]');
      if (o) { e.preventDefault(); open(o.dataset.open, o); }
      if (e.target.closest('[data-pd-close]')) close();
    });
    pd.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && $('[data-audition-modal]') && !$('[data-audition-modal]').hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const f = $$('button, a[href]', pd);
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    const qp = new URLSearchParams(location.search).get('p');
    if (qp) open(qp);
  }

  /* ---------- Sound Lab (home) ---------- */
  const labRoot = $('[data-lab]');
  if (labRoot && window.SoundLab) {
    const lab = new window.SoundLab.Lab(labRoot);
    const tabs = $$('[role="tab"]', labRoot);
    tabs.forEach((t) => t.addEventListener('click', () => {
      tabs.forEach((x) => x.setAttribute('aria-selected', String(x === t)));
      $$('.room-scene', labRoot).forEach((s) => s.classList.toggle('is-active', s.id === t.getAttribute('aria-controls')));
      $$('.spk-chip', labRoot).forEach((c) => { c.hidden = c.dataset.room !== t.dataset.room; });
      window.SoundLab.engine.stop();
    }));
    new IntersectionObserver((en) => en.forEach((x) => {
      if (x.isIntersecting) lab.prewarm();
      else if (lab.active) window.SoundLab.engine.stop();
    }), { rootMargin: '300px 0px' }).observe(labRoot);
  }

  /* ---------- audition modal ---------- */
  const am = $('[data-audition-modal]');
  if (am && window.SoundLab) {
    const lab = new window.SoundLab.Lab(am, { acceptAny: true });
    let opener = null;
    const close = () => { window.SoundLab.engine.stop(); am.hidden = true; if (!pd || pd.hidden) document.body.style.overflow = ''; if (opener) opener.focus(); };
    document.addEventListener('pointerover', (e) => { if (e.target.closest('[data-audition]')) lab.prewarm(); });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-audition]'); if (!b) return;
      e.preventDefault(); e.stopPropagation();
      opener = b; am.hidden = false; document.body.style.overflow = 'hidden';
      $('[data-now="product"]', am).textContent = b.dataset.title || '';
      lab.prewarm(); lab.play(b.dataset.audition);
      $('.modal-close', am).focus();
    }, true);
    $$('[data-close]', am).forEach((x) => x.addEventListener('click', close));
    am.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  }

  /* ---------- hero reel sound ---------- */
  const reel = $('[data-reel]'), reelBtn = $('[data-reel-btn]');
  if (reel && reelBtn) {
    if (reduce) reel.pause();
    reelBtn.addEventListener('click', () => {
      const on = reel.muted;
      if (on && window.SoundLab) window.SoundLab.engine.stop();
      reel.muted = !on; if (on) { reel.currentTime = 0; reel.play().catch(() => {}); }
      reelBtn.setAttribute('aria-pressed', String(on));
      $('[data-reel-lbl]').textContent = on ? 'Sound on · tap to mute' : 'Play reel with sound';
    });
    if (window.SoundLab) window.SoundLab.engine.on((k) => { if (k && !reel.muted) reelBtn.click(); });
  }

  /* ---------- films lightbox (rooms page) ---------- */
  const lb = $('[data-lightbox]');
  if (lb) {
    let opener = null;
    const media = $('.lb-media', lb), cap = $('p', lb);
    $$('[data-film]').forEach((f) => f.addEventListener('click', () => {
      opener = f;
      media.innerHTML = f.dataset.video ? `<video src="${f.dataset.video}" controls autoplay playsinline></video>` : `<img src="${f.dataset.full}" alt="${esc(f.dataset.title)}">`;
      cap.textContent = f.dataset.title;
      lb.hidden = false; document.body.style.overflow = 'hidden'; $('.modal-close', lb).focus();
    }));
    const close = () => { lb.hidden = true; media.innerHTML = ''; document.body.style.overflow = ''; if (opener) opener.focus(); };
    $('.modal-close', lb).addEventListener('click', close);
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => { if (!lb.hidden && e.key === 'Escape') close(); });
    $$('.film video').forEach((v) => { const f = v.closest('.film'); f.addEventListener('mouseenter', () => { if (!reduce) v.play().catch(() => {}); }); f.addEventListener('mouseleave', () => v.pause()); });
  }

  /* ---------- contact form ---------- */
  const cf = $('[data-contact-form]');
  if (cf) {
    const rules = {
      name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
      email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email, like name@example.com.'),
      phone: (v) => (!v.trim() || /^[+\d][\d\s-]{7,}$/.test(v.trim()) ? '' : 'Enter a valid phone number, e.g. +91 98456 15892.'),
      message: (v) => (v.trim().length >= 10 ? '' : 'Tell us a little more (at least 10 characters).'),
    };
    const check = (f) => { const err = rules[f.name] ? rules[f.name](f.value) : ''; f.setAttribute('aria-invalid', String(!!err)); const o = $(`#${f.name}-error`); if (o) o.textContent = err; return !err; };
    $$('.f-input', cf).forEach((f) => f.addEventListener('blur', () => { if (f.value) check(f); }));
    cf.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = $$('.f-input', cf).filter((f) => !check(f)), st = $('[data-status]', cf);
      if (bad.length) { bad[0].focus(); st.className = 'form-msg err'; st.textContent = `Please fix ${bad.length} field${bad.length > 1 ? 's' : ''} above.`; return; }
      const btn = $('button[type="submit"]', cf); btn.disabled = true; btn.textContent = 'Sending…';
      setTimeout(() => { btn.disabled = false; btn.innerHTML = `Request a screening ${I.arrow}`; st.className = 'form-msg ok'; st.textContent = 'Thank you. Our team will call you within one working day to confirm your screening.'; cf.reset(); }, 900);
    });
  }

  /* =========================================================
     Scroll components (vanilla recreations of 21st.dev patterns)
     ========================================================= */
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const progressOf = (el) => { const r = el.getBoundingClientRect(); return clamp01(-r.top / Math.max(1, el.offsetHeight - innerHeight)); };

  // 1 · Scroll media expansion hero
  const xh = $('[data-xhero]');
  function xhero() {
    if (!xh || reduce) return;
    const p = progressOf(xh), e = ease(clamp01(p / .7));
    const st = xh.style;
    st.setProperty('--it', `${24 * (1 - e)}%`);
    st.setProperty('--il', `${(innerWidth < 860 ? 12 : 31) * (1 - e)}%`);
    st.setProperty('--ir', `${28 * (1 - e)}px`);
    st.setProperty('--vs', (1.25 - .25 * e).toFixed(3));
    st.setProperty('--tx', `${e * 60}vw`);
    st.setProperty('--intro', (1 - clamp01(p / .25)).toFixed(3));
    const c = clamp01((p - .55) / .3);
    st.setProperty('--copy', c.toFixed(3));
    st.setProperty('--shade', clamp01((p - .4) / .3).toFixed(3));
    const copy = $('.xhero-copy', xh); if (copy) copy.classList.toggle('is-live', c > .6);
    const ttl = $('.xhero-title', xh); if (ttl) ttl.style.opacity = (1 - clamp01((p - .35) / .25)).toFixed(3);
  }

  // 3 · Scroll word reveal
  const wr = $('[data-wreveal]'), wtext = wr && $('[data-words]', wr);
  if (wtext) {
    wtext.innerHTML = wtext.innerHTML.replace(/<b>(.*?)<\/b>|([^\s<]+)/g, (m, acc) => acc ? `<span class="w accent">${acc}</span>` : `<span class="w">${m}</span>`);
  }
  function wreveal() {
    if (!wtext) return;
    const p = reduce ? 1 : clamp01(progressOf(wr) / .8);
    const ws = wtext.querySelectorAll('.w'), n = Math.round(p * ws.length);
    ws.forEach((w, i) => w.classList.toggle('on', i < n));
  }

  // 2 · Scroll-velocity marquee
  const vm = $('[data-vmarquee]');
  if (vm) {
    vm.innerHTML += vm.innerHTML.replace(/<span>/g, '<span aria-hidden="true">');
    let x = 0, last = scrollY, vel = 0, dir = 1;
    (function run() {
      const y = scrollY, d = y - last; last = y;
      if (d) dir = d > 0 ? 1 : -1;
      vel += (Math.min(40, Math.abs(d)) - vel) * .08;
      if (!reduce) {
        x -= (0.6 + vel * .35) * dir;
        const half = vm.scrollWidth / 2;
        if (x <= -half) x += half; if (x > 0) x -= half;
        vm.style.transform = `translate3d(${x}px,0,0)`;
      }
      requestAnimationFrame(run);
    })();
  }

  // 4/6 · Spotlight + 3D tilt
  if (fine) {
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest('[data-spot-card], .pc .plinth');
      if (!card) return;
      const r = card.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      card.style.setProperty('--mx', `${mx}px`); card.style.setProperty('--my', `${my}px`);
      if (!reduce && card.classList.contains('plinth')) {
        card.style.setProperty('--ry', `${((mx / r.width) - .5) * 10}deg`);
        card.style.setProperty('--rx', `${(.5 - (my / r.height)) * 10}deg`);
      }
    });
    document.addEventListener('pointerout', (e) => {
      const card = e.target.closest('.pc .plinth');
      if (card && !card.contains(e.relatedTarget)) { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); }
    });
  }

  // 5 · Sticky scroll product showcase
  const fs = $('[data-fs]');
  if (fs) {
    const ids = ['mcintosh-c8', 'sonus-faber-lumina-2', 'jvc-dla-nx9', 'arcam-avr20'];
    const list = ids.map((id) => P.find((x) => x.id === id)).filter(Boolean);
    $('[data-fs-steps]', fs).innerHTML = list.map((p, i) => `
      <article class="fs-step${i === 0 ? ' is-active' : ''}" data-i="${i}">
        <span class="n">0${i + 1} / 0${list.length}</span>
        <p class="brand">${esc(p.brand)} · ${esc(p.catLabel)}</p>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="fs-meta"><span>${esc(highlight(p))}</span><span>Official warranty</span><span>Demo in Jayanagar</span></div>
        <div class="fs-buy"><a class="link" href="collection.html?p=${p.id}" data-open="${p.id}">View details</a></div>
      </article>`).join('');
    $('[data-fs-imgs]', fs).innerHTML = list.map((p, i) => `<img src="${p.img}" alt="${esc(p.brand)} ${esc(p.name)}" class="${i === 0 ? 'is-on' : ''}" width="363" height="365" loading="lazy">`).join('');
    $('[data-fs-dots]', fs).innerHTML = list.map((_, i) => `<i class="${i === 0 ? 'is-on' : ''}"></i>`).join('');
    const steps = $$('.fs-step', fs), imgs = $$('[data-fs-imgs] img', fs), dots = $$('[data-fs-dots] i', fs);
    const setStep = (i) => { [steps, imgs, dots].forEach((g, k) => g.forEach((el, j) => el.classList.toggle(k === 0 ? 'is-active' : 'is-on', j === i))); };
    const sio = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) setStep(+x.target.dataset.i); }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((st) => sio.observe(st));
  }

  // 6 · Product grid
  const pg = $('[data-pgrid]');
  if (pg) pg.innerHTML = ['davis-mia-60', 'sonus-faber-lumina-1', 'davis-mia-10', 'mcintosh-c22', 'jvc-dla-z1', 'benq-w2700', 'nad-c356bee', 'arcam-avr10']
    .map((id) => P.find((x) => x.id === id)).filter(Boolean).map((p, i) => card(p, i).replace('class="pc ', `class="pc rv rv-d${i % 4} `)).join('');
  $$('.pc.rv', pg || document).forEach((el) => io.observe(el));

  // 7 · Container scroll
  const cs = $('[data-cscroll]'), csCard = cs && $('.cscroll-card', cs);
  function cscroll() {
    if (!csCard || reduce) return;
    const r = cs.getBoundingClientRect();
    const p = clamp01((innerHeight - r.top) / (innerHeight * .9));
    csCard.style.setProperty('--crx', `${(1 - ease(p)) * 24}deg`);
    csCard.style.setProperty('--cs', (.9 + .1 * ease(p)).toFixed(3));
  }

  // 8 · Scroll stacking cards
  const stackCards = $$('[data-stack] .stack-card');
  function stack() {
    if (reduce) return;
    stackCards.forEach((c, i) => {
      const next = stackCards[i + 1];
      if (!next) { c.style.setProperty('--sc', 1); return; }
      const top = next.getBoundingClientRect().top, start = innerHeight, end = c.getBoundingClientRect().top + 30;
      const p = clamp01((start - top) / Math.max(1, start - end));
      c.style.setProperty('--sc', (1 - p * .06).toFixed(3));
    });
  }

  // 9 · Timeline rail
  const tl = $('[data-tl]'), tlItems = tl ? $$('.tl-item', tl) : [];
  function timeline() {
    if (!tl) return;
    const r = tl.getBoundingClientRect();
    const p = clamp01((innerHeight * .6 - r.top) / r.height);
    tl.style.setProperty('--tp', reduce ? 1 : p.toFixed(3));
    tlItems.forEach((it) => it.classList.toggle('is-on', it.getBoundingClientRect().top < innerHeight * .6));
  }

  let ctick = false;
  const compFrame = () => { ctick = false; xhero(); wreveal(); cscroll(); stack(); timeline(); };
  addEventListener('scroll', () => { if (!ctick) { ctick = true; requestAnimationFrame(compFrame); } }, { passive: true });
  addEventListener('resize', compFrame);
  compFrame();

  /* =========================================================
     Our approach · tiles sphere
     Vanilla port of "Closing Tiles Sphere" (21st.dev).
     Original: © 2026 Andrii Boichuk · https://aboichuk.com
     Code: MIT License, keep this notice
     (https://aboichuk.com/privacy/#license) · ref ab-fbf82ebd
     ========================================================= */
  const sph = $('[data-sphere]');
  if (sph) {
    const RAD = Math.PI / 180, TAU = Math.PI * 2;
    const clamp = (a, v, b) => Math.min(b, Math.max(a, v));
    const smooth = (a, b, v) => { const t = clamp(0, (v - a) / (b - a), 1); return t * t * (3 - 2 * t); };
    const R = (k) => `assets/img/rooms/${k}-1200.jpg`;
    const tiles = [
      { src: R('atmos-theatre-violet'), title: 'Atmos theatre' }, { src: R('stereo-room'), title: 'Stereo room' },
      { src: 'assets/video/soniq-showroom-poster.jpg', title: 'Inside the showroom' }, { src: R('cinema-coffered'), title: 'Private cinema' },
      { src: R('automated-living'), title: 'Smart living' }, { src: R('cinema-walnut'), title: 'Walnut home cinema' },
      { src: 'assets/video/soniq-atmos-poster.jpg', title: 'Atmos in motion' }, { src: R('listening-room-lounge'), title: 'Listening lounge' },
      { src: R('cinema-gold-trim'), title: 'Gold-trim theatre' }, { src: R('atmos-theatre-tablet'), title: 'Theatre with touch control' },
      { src: 'assets/video/soniq-cinema-poster.jpg', title: 'Speakers up close' },
      ...['mcintosh-c8', 'sonus-faber-lumina-2', 'jvc-dla-nx9', 'davis-mia-10', 'arcam-avr20', 'nad-c356bee'].map((id) => {
        const pr = P.find((x) => x.id === id); return pr ? { src: pr.img, title: `${pr.brand} ${pr.name}`, product: true } : null;
      }).filter(Boolean),
    ];
    const field = $('[data-sphere-field]', sph), origin = $('[data-sphere-origin]', sph), copy = $('[data-sphere-copy]', sph);
    const preview = $('[data-sphere-preview]', sph);
    const ROWS = 9, FOV = 47, FILL = 0.88, SPEED = 1.3, BOOST = 2.5;
    // preload every tile photo once: lazy images inside hidden/3D-rotated tiles never load
    tiles.forEach((tile) => { const im = new Image(); im.decoding = 'async'; im.src = tile.src; });

    function layout(W, H, safe, nImg) {
      const F = Math.max(W, H * 1.2, 560) / 2 / Math.tan(clamp(25, FOV, 65) * RAD);
      const span = 2 * Math.atan(Math.sqrt(W * H) / 2 / F);
      const l = clamp(0.7, Math.sqrt(W * H) / 1138, 1);
      const rows = W < 1100 ? 13 : W < 1600 ? 11.5 : ROWS;
      const d = (span / clamp(2, rows * l, 16)) * 1.06;
      const c = clamp(0.4, FILL, 0.9);
      const u = (safe.y1 - safe.y0) / 2;
      const pp = Math.max(8, H / 2 - u);
      const big = F * d * c > 0.75 * pp;
      const m = big ? Math.max(d, Math.atan((u + pp / 2) / F)) : d;
      const h = big ? Math.min(0.6 * pp, F * m * c) : F * m * c;
      const w = (h * 4) / 3;
      const I = Math.min(Math.floor((72 * RAD) / m), Math.max(1, Math.ceil((Math.atan((H / 2 + Math.abs(safe.y0 + safe.y1) / 2) / F) + h / F / 2) / m - 1e-9) - 1));
      const B = Math.cos(Math.min(I * m + h / F / 2, Math.PI / 2 - 0.01));
      const D = 2 * Math.max(1, Math.floor((Math.PI * B) / ((m * 4) / 3)));
      const j = TAU / D;
      const lat = [], lon = [], img = [];
      for (let V = -I; V <= I; V++) for (let L = V & 1; L < D; L += 2) { lat.push(V * m); lon.push(L * j); img.push((((L >> 1) + (V + I) * 5) % nImg + nImg) % nImg); }
      return { F, w, h, W, H, safe, lat, lon, img };
    }
    function wash(o, lat, lon) {
      const { F, w, h, W, H, safe } = o;
      const cl = Math.cos(lat), sl = Math.sin(lat), co = Math.cos(lon), so = Math.sin(lon);
      const ctr = [F * cl * so, F * sl, F * cl * co], ex = [co, 0, -so], ey = [-sl * so, cl, -sl * co];
      const xs = [], ys = [];
      for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
        const z = ctr[2] + (a * w * ex[2] + b * h * ey[2]) / 2;
        if (z < 0.15 * F) return 1;
        xs.push((F * (ctr[0] + (a * w * ex[0] + b * h * ey[0]) / 2)) / z);
        ys.push((-F * (ctr[1] + (a * w * ex[1] + b * h * ey[1]) / 2)) / z);
      }
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      if (x0 > W / 2 || x1 < -W / 2 || y0 > H / 2 || y1 < -H / 2) return 1;
      const A = cl * co, mx = (F * cl * so) / A, my = (-F * sl) / A, k = 1.08;
      const bx0 = mx + (x0 - mx) * k, bx1 = mx + (x1 - mx) * k, by0 = my + (y0 - my) * k, by1 = my + (y1 - my) * k;
      const ft = Math.max(smooth(0, 1.5 * w, Math.max(safe.x0 - 2 - bx1, bx0 - safe.x1 - 2)), smooth(0, 0.15 * h, Math.max(safe.y0 - 2 - by1, by0 - safe.y1 - 2)));
      const X = 0.34 * smooth(0.7, 1.3, Math.hypot(mx / (W / 2), my / (H / 2)));
      const facing = cl * co - (w * Math.abs(so) + h * Math.abs(sl * co)) / 2 / F;
      return 1 - (1 - X) * ft * smooth(0.15, 0.32, facing);
    }

    let lay = null, els = [], focus = -1, hot = false, visible = false;
    function build() {
      const r = sph.getBoundingClientRect(), c = copy.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, mg = r.width < 768 ? 11 : 16;
      lay = layout(r.width, r.height, { x0: c.left - cx - mg, y0: c.top - cy - mg, x1: c.right - cx + mg, y1: c.bottom - cy + mg }, tiles.length);
      origin.innerHTML = lay.lat.map((_, i) => { const t = tiles[lay.img[i]]; return `<div class="sphere-tile${t.product ? ' is-product' : ''}" data-tile="${i}" style="width:${lay.w}px;height:${lay.h}px;left:${-lay.w / 2}px;top:${-lay.h / 2}px"><img src="${t.src}" alt="" draggable="false" decoding="async" loading="eager"></div>`; }).join('');
      els = $$('.sphere-tile', origin);
      field.style.perspective = `${lay.F}px`;
      field.classList.add('is-ready');
    }
    let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(build, 120); }).observe(sph);
    build();

    let t = 0, drag = 0, vel = 0, push = 0, rate = 1, last = performance.now(), down = null;
    (function frameS(now) {
      const dt = Math.min(0.034, (now - last) / 1000); last = now;
      if (visible && lay) {
        const target = hot ? BOOST : 1;
        rate += (target - rate) * (1 - Math.exp(-dt / (target > rate ? 0.23 : 1.17)));
        if (!reduce && focus < 0) t += dt * SPEED * rate;
        if (!down) { vel = reduce ? 0 : (vel + push) * 0.972; push *= 0.965; drag += vel * dt * 60; }
        for (let i = 0; i < lay.lat.length; i++) {
          const el = els[i]; if (!el) continue;
          let lon = (lay.lon[i] + 4 * RAD * t + drag) % TAU;
          if (lon < 0) lon += TAU; if (lon > Math.PI) lon -= TAU;
          const lat = lay.lat[i];
          const wsh = Math.abs(lon) > 1.45 ? 1 : wash(lay, lat, lon);
          if (wsh >= 0.995) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; continue; }
          el.style.visibility = 'visible';
          el.style.opacity = (1 - wsh).toFixed(3);
          el.style.pointerEvents = wsh > 0.6 ? 'none' : 'auto';
          el.style.transform = `translateZ(${lay.F}px) rotateY(${-lon}rad) rotateX(${-lat}rad) translateZ(${-lay.F}px)`;
        }
      }
      requestAnimationFrame(frameS);
    })(performance.now());
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(sph);

    field.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; down = { x: e.clientX, id: e.pointerId, moved: false }; vel = push = 0; });
    addEventListener('pointermove', (e) => {
      if (!down || e.pointerId !== down.id || !lay) return;
      const dx = e.clientX - down.x;
      if (!down.moved && Math.abs(dx) < 4) return;
      if (!down.moved) { down.moved = true; field.setPointerCapture(e.pointerId); field.style.cursor = 'grabbing'; }
      down.x = e.clientX; drag += dx / lay.F; push += ((dx / lay.F) * 0.24 - push) * 0.36;
    });
    const up = (e) => {
      if (!down || e.pointerId !== down.id) return;
      const moved = down.moved; down = null; field.style.cursor = '';
      if (field.hasPointerCapture(e.pointerId)) field.releasePointerCapture(e.pointerId);
      if (!moved) {
        const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-tile]');
        if (hit && field.contains(hit)) openPreview(+hit.dataset.tile);
      }
    };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    const btn = $('.btn', copy);
    if (btn) {
      ['pointerenter', 'focus'].forEach((ev) => btn.addEventListener(ev, () => { hot = true; }));
      ['pointerleave', 'blur'].forEach((ev) => btn.addEventListener(ev, () => { hot = false; }));
    }
    function openPreview(i) {
      const tile = tiles[lay.img[i]]; focus = i;
      $('img', preview).src = tile.src; $('img', preview).alt = tile.title;
      $('p', preview).textContent = tile.title;
      preview.hidden = false; copy.style.opacity = 0;
    }
    const closePreview = () => { focus = -1; preview.hidden = true; copy.style.opacity = ''; };
    preview.addEventListener('click', closePreview);
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && focus >= 0) closePreview(); });
  }

  /* =========================================================
     Flagships · circular 3D gallery
     Vanilla port of 21st.dev "Circular Gallery": rotates with
     scroll, drifts slowly when idle, opacity by angle.
     ========================================================= */
  const cgEl = $('[data-cg]');
  if (cgEl) {
    const ids = ['mcintosh-c8', 'sonus-faber-lumina-2', 'jvc-dla-nx9', 'arcam-avr20', 'davis-mia-60', 'mcintosh-c49', 'benq-w5700', 'nad-c298'];
    const items = ids.map((id) => P.find((x) => x.id === id)).filter(Boolean);
    const ring = $('[data-cg-ring]', cgEl), scene = $('[data-cg-scene]', cgEl);
    const per = 360 / items.length;
    ring.innerHTML = items.map((pr, i) => `
      <div class="cg-item" data-i="${i}">
        <a class="cg-card" href="collection.html?p=${pr.id}" data-open="${pr.id}" aria-label="${esc(pr.brand)} ${esc(pr.name)}">
          <div class="plinth"><span class="shadow" aria-hidden="true"></span><img src="${pr.img}" alt="" loading="eager" decoding="async" width="363" height="365"></div>
          <div class="cg-card-body"><span class="b">${esc(pr.brand)}</span><span class="n">${esc(pr.name)}</span></div>
        </a>
      </div>`).join('');
    const itemEls = $$('.cg-item', ring);
    let radius = 400, rot = 0, scrollRot = 0, auto = 0, lastScroll = 0, front = -1;
    function sizeCg() {
      const small = innerWidth < 640;
      const cw = small ? 220 : Math.min(320, Math.max(250, innerWidth * .2));
      const ch = cw * 1.32;
      const avail = scene.clientHeight;
      const s = Math.min(1, (avail * .97) / ch);
      ring.style.setProperty('--cw', `${cw * s}px`); ring.style.setProperty('--ch', `${ch * s}px`);
      radius = (cw * s * items.length * 1.12) / TAU2;
    }
    const TAU2 = Math.PI * 2;
    addEventListener('resize', sizeCg); sizeCg();
    function setFront(i) {
      if (i === front) return; front = i;
      const pr = items[i];
      $('[data-cg-brand]', cgEl).textContent = `${pr.brand} · ${pr.catLabel}`;
      $('[data-cg-name]', cgEl).textContent = pr.name;
      const v = $('[data-cg-view]', cgEl); v.href = `collection.html?p=${pr.id}`; v.dataset.open = pr.id;
    }
    let cgVisible = false;
    new IntersectionObserver((en) => { cgVisible = en[0].isIntersecting; }).observe(cgEl);
    (function spin(now) {
      if (cgVisible) {
        scrollRot = progressOf(cgEl) * 360;
        if (!reduce && now - lastScroll > 150) auto += 0.02;
        rot = -(scrollRot + auto);
        // pull the ring back by its radius so the front card renders at true size (no perspective blow-up)
        ring.style.transform = `translateZ(${-radius}px) rotateY(${rot}deg)`;
        let best = 0, bestA = 999;
        itemEls.forEach((el, i) => {
          const a = i * per;
          el.style.transform = `rotateY(${a}deg) translateZ(${radius}px)`;
          const rel = ((a + rot) % 360 + 360) % 360;
          const norm = Math.abs(rel > 180 ? 360 - rel : rel);
          el.style.opacity = Math.max(0.25, 1 - norm / 150).toFixed(3);
          el.style.zIndex = String(360 - Math.round(norm));
          if (norm < bestA) { bestA = norm; best = i; }
        });
        setFront(best);
      }
      requestAnimationFrame(spin);
    })(0);
    addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
    setFront(0);
  }

  /* ---------- How we work · scroll-linked staggered reveal ---------- */
  const stepsEl = $('[data-steps]');
  if (stepsEl) {
    const cards = $$('.step-card', stepsEl);
    const c01 = (v) => Math.min(1, Math.max(0, v));
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    let ticking2 = false;
    const update = () => {
      ticking2 = false;
      if (reduce) { stepsEl.style.setProperty('--sp', 1); cards.forEach((c) => { c.style.setProperty('--cp', 1); c.classList.add('is-lit'); }); return; }
      const r = stepsEl.getBoundingClientRect(), vh = innerHeight;
      // 0 when the row's top reaches 92% of the viewport, 1 when it reaches 38%
      const p = c01((vh * .92 - r.top) / (vh * .54));
      stepsEl.style.setProperty('--sp', easeOut(p).toFixed(4));
      const n = cards.length, span = .55, step = (1 - span) / Math.max(1, n - 1);
      cards.forEach((c, i) => {
        const cp = easeOut(c01((p - i * step) / span));
        c.style.setProperty('--cp', cp.toFixed(4));
        c.classList.toggle('is-lit', cp > .85);
      });
    };
    const req = () => { if (!ticking2) { ticking2 = true; requestAnimationFrame(update); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    update();
  }

  /* =========================================================
     Footer (all pages)
     ========================================================= */
  const mainEl = $('#main');
  if (mainEl && !$('.foot')) {
    const yr = new Date().getFullYear();
    const ARR = I.arrow;
    mainEl.insertAdjacentHTML('afterend', `
    <footer class="foot" aria-labelledby="foot-h">
      <div class="wrap">
        <div class="foot-grid">
          <div class="foot-brand">
            <a class="logo" href="index.html"><img src="assets/img/soniq-hifi-logo.png" alt="Soniq HiFi, Sound &amp; Cinema" width="612" height="131"></a>
            <p>Home cinema, high-end audio and automation for living rooms, home offices and auditoriums. Soniq HiFi Experience Centre, Bangalore.</p>
          </div>
          <nav aria-label="Footer: explore"><h3>Explore</h3><ul>
            <li><a href="index.html">Home</a></li><li><a href="collection.html">Collection</a></li>
            <li><a href="rooms.html">Rooms &amp; Films</a></li><li><a href="work.html">Our work</a></li><li><a href="automation.html">Home Automation</a></li><li><a href="index.html#hear">Sound Lab</a></li><li><a href="contact.html">Visit Us</a></li></ul></nav>
          <nav aria-label="Footer: collection"><h3>Collection</h3><ul>
            <li><a href="collection.html?cat=speakers">Speakers</a></li><li><a href="collection.html?cat=amplifiers">Amplifiers</a></li>
            <li><a href="collection.html?cat=receivers">AV Receivers</a></li><li><a href="collection.html?cat=projectors">Projectors</a></li></ul></nav>
          <div><h3>Visit</h3>
            <address>No. 23/887, Tulasi Arcade, Ground Floor,<br>28th Main Road, Jayanagar 9th Block,<br>Bangalore 560069</address>
            <a class="link" href="https://www.google.com/maps/search/?api=1&query=Tulasi+Arcade+28th+Main+Road+Jayanagar+9th+Block+Bangalore" target="_blank" rel="noopener">Get directions ${ARR}</a>
          </div>
          <div><h3>Contact</h3>
            <a class="foot-big" href="tel:+919845615892">+91 98456 15892</a>
            <a class="foot-big" href="tel:+919108913479">+91 91089 13479</a>
            <a class="foot-big" href="mailto:soniqhifi@gmail.com">soniqhifi@gmail.com</a>
          </div>
        </div>
        <p class="foot-word" aria-hidden="true">AUDIUNIQ</p>
        <div class="foot-bar">
          <span>© ${yr} AUDIUNIQ HiFi. All rights reserved.</span>
          <span>Website designed &amp; developed by Idontblabber</span>
          <button class="foot-top" type="button" data-top>Back to top <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button>
        </div>
      </div>
    </footer>`);
    $('[data-top]').addEventListener('click', () => { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); const s0 = $('.skip'); if (s0) s0.focus(); });
  }

  /* =========================================================
     Site sound: ambient soundtrack + subtle UI sounds
     On by default; browsers only allow audio after the first
     click/tap/key, so it starts on the visitor's first interaction.
     ========================================================= */
  const sndBtn = $('[data-snd]');
  if (sndBtn) {
    const KEY = 'aq2-sound';
    let want = (() => { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } })();
    let started = false, ducked = false, actx = null;
    const amb = new Audio('assets/video/soniq-atmos.mp4');
    amb.loop = true; amb.preload = 'none'; amb.volume = 0;
    let fadeT;
    const fadeTo = (v, ms = 900) => {
      clearInterval(fadeT);
      const from = amb.volume, t0 = performance.now();
      if (v > 0 && amb.paused) amb.play().catch(() => {});
      fadeT = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        amb.volume = Math.max(0, Math.min(1, from + (v - from) * k));
        if (k >= 1) { clearInterval(fadeT); if (v === 0) amb.pause(); }
      }, 30);
    };
    const AMB_VOL = 0.32;
    const paint = () => {
      const on = want && started;
      sndBtn.setAttribute('aria-pressed', String(want));
      sndBtn.setAttribute('aria-label', want ? 'Turn site sound off' : 'Turn site sound on');
      sndBtn.classList.toggle('is-on', on && !ducked);
      sndBtn.classList.toggle('is-playing', on);
      sndBtn.title = on ? 'Sound on' : (want ? 'Tap anywhere for sound' : 'Sound off');
    };
    const apply = () => { if (want && started && !ducked) fadeTo(AMB_VOL); else fadeTo(0, 500); paint(); };
    const ensureCtx = () => { if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); } if (actx && actx.state === 'suspended') actx.resume(); return actx; };
    const blip = (freq, dur, vol) => {
      if (!want || !started) return;
      const c = ensureCtx(); if (!c) return;
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * .6, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
    };
    const start = () => {
      if (started) return;
      started = true; ensureCtx(); apply();
      ['pointerdown', 'keydown', 'touchend'].forEach((ev) => removeEventListener(ev, start, true));
    };
    ['pointerdown', 'keydown', 'touchend'].forEach((ev) => addEventListener(ev, start, true));
    sndBtn.addEventListener('click', () => {
      want = !want; started = true;
      try { localStorage.setItem(KEY, want ? 'on' : 'off'); } catch (e) { /* storage blocked */ }
      apply();
      if (want) blip(880, .12, .05);
      toast(want ? 'Sound on' : 'Sound off');
    });
    // subtle UI sounds
    if (fine) document.addEventListener('pointerover', (e) => {
      const t = e.target.closest('a, button, [data-tile]');
      if (t && !t.contains(e.relatedTarget)) blip(1600, .05, .012);
    });
    document.addEventListener('click', (e) => { if (e.target.closest('a, button') && !e.target.closest('[data-snd]')) blip(520, .09, .03); });
    // duck the soundtrack while other audio plays
    const duck = (on) => { ducked = on; apply(); };
    if (window.SoundLab) window.SoundLab.engine.on((k) => duck(!!k));
    const watchMedia = (v) => {
      v.addEventListener('volumechange', () => duck(!v.muted && !v.paused));
      v.addEventListener('play', () => { if (!v.muted) duck(true); });
      v.addEventListener('pause', () => { if (!v.muted) duck(false); });
    };
    $$('video[data-reel]').forEach(watchMedia);
    new MutationObserver(() => $$('.lb-media video:not([data-watched])').forEach((v) => { v.dataset.watched = '1'; watchMedia(v); v.addEventListener('emptied', () => duck(false)); }))
      .observe(document.body, { childList: true, subtree: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) amb.pause(); else apply(); });
    paint();
  }

  /* loop a video before its closing title card */
  $$('video[data-loop-end]').forEach((v) => {
    const end = parseFloat(v.dataset.loopEnd), st = parseFloat(v.dataset.loopStart || '0.2');
    const jump = () => { try { v.currentTime = st; } catch (e) { /* not seekable yet */ } };
    if (v.readyState >= 1) jump(); else v.addEventListener('loadedmetadata', jump, { once: true });
    v.addEventListener('timeupdate', () => { if (v.currentTime >= end || v.currentTime < st - 0.3) { jump(); v.play().catch(() => {}); } });
  });
  sizeHS(); frame();
})();

/* Contact form: preselect the interest passed in the link, e.g. contact.html?interest=automation */
(() => {
  const sel = document.getElementById('interest');
  const want = new URLSearchParams(location.search).get('interest');
  if (!sel || !want) return;
  const map = { automation: 'Home automation', cinema: 'Home cinema / Dolby Atmos', stereo: 'Stereo listening room' };
  const opt = [...sel.options].find((o) => o.text === map[want]);
  if (opt) sel.value = opt.value || opt.text;
})();
