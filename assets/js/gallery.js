/* Soniq HiFi · project galleries
   1. Perspective gallery (vanilla port of 21st.dev "Perspective Gallery" by @sarmaasis)
   2. Lightbox for the home strip and the Our Work grid */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Lightbox ---------------- */
  let lb = null, lbItems = [], lbIdx = 0, lastFocus = null;
  function buildLightbox() {
    lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Project photo viewer');
    lb.hidden = true;
    lb.innerHTML = `
      <div class="lb-stage"><img class="lb-img" alt=""></div>
      <p class="lb-cap" aria-live="polite"></p>
      <button type="button" class="lb-btn lb-close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <button type="button" class="lb-btn lb-prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>
      <button type="button" class="lb-btn lb-next" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>`;
    document.body.appendChild(lb);
    $('.lb-close', lb).addEventListener('click', closeLb);
    $('.lb-prev', lb).addEventListener('click', () => stepLb(-1));
    $('.lb-next', lb).addEventListener('click', () => stepLb(1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb-stage')) closeLb(); });
    let sx = null;
    lb.addEventListener('pointerdown', (e) => { sx = e.clientX; });
    lb.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 45) stepLb(dx < 0 ? 1 : -1);
    });
    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowRight') stepLb(1);
      else if (e.key === 'ArrowLeft') stepLb(-1);
      else if (e.key === 'Tab') {
        const f = $$('button', lb);
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
  }
  function showLb() {
    const it = lbItems[lbIdx], img = $('.lb-img', lb);
    img.classList.remove('is-in');
    img.onload = () => img.classList.add('is-in');
    img.src = it.src; img.alt = it.alt || '';
    if (img.complete) img.classList.add('is-in');
    $('.lb-cap', lb).textContent = (it.cap ? it.cap + '  ·  ' : '') + (lbIdx + 1) + ' / ' + lbItems.length;
    // warm the neighbours
    [1, -1].forEach((d) => { const n = lbItems[(lbIdx + d + lbItems.length) % lbItems.length]; if (n) (new Image()).src = n.src; });
  }
  function openLb(items, i) {
    if (!lb) buildLightbox();
    lbItems = items; lbIdx = i; lastFocus = document.activeElement;
    lb.hidden = false; document.documentElement.classList.add('lb-open');
    requestAnimationFrame(() => lb.classList.add('is-open'));
    showLb(); $('.lb-close', lb).focus();
  }
  function closeLb() {
    lb.classList.remove('is-open'); document.documentElement.classList.remove('lb-open');
    setTimeout(() => { lb.hidden = true; }, reduce ? 0 : 250);
    if (lastFocus) lastFocus.focus();
  }
  function stepLb(d) { lbIdx = (lbIdx + d + lbItems.length) % lbItems.length; showLb(); }

  /* ---------------- Perspective gallery ---------------- */
  $$('[data-pg]').forEach((root) => {
    const stage = $('[data-pg-stage]', root);
    const cards = $$('.pg-card', root);
    const btns = $$('.pg-card button', root);
    const prev = $('[data-pg-prev]', root), next = $('[data-pg-next]', root), count = $('[data-pg-count]', root);
    const n = cards.length;
    const items = btns.map((b) => ({ src: b.dataset.full, alt: $('img', b).alt, cap: b.dataset.cap }));
    let active = Math.floor(n / 2), pos = active, target = active, raf = 0, running = false;
    const clamp = (v) => Math.max(0, Math.min(n - 1, v));

    function setActive(i) {
      active = clamp(i); target = active;
      btns.forEach((b, k) => b.setAttribute('aria-current', String(k === active)));
      count.textContent = (active + 1) + ' / ' + n;
      prev.disabled = active === 0; next.disabled = active === n - 1;
      start();
    }
    function frame() {
      pos += (target - pos) * (reduce ? 1 : 0.1);
      const w = cards[0].offsetWidth;
      cards.forEach((el, i) => {
        const d = i - pos, a = Math.min(Math.abs(d), 3);
        el.style.transform = `translate3d(${d * w * 0.56}px,0,${-a * 150}px) rotateY(${Math.max(-1, Math.min(1, -d)) * Math.min(a, 1.4) * 34}deg) scale(${1 - a * 0.05})`;
        el.style.opacity = String(1 - Math.min(a / 3.4, 0.85));
        el.style.zIndex = String(100 - Math.round(a * 10));
      });
      if (Math.abs(target - pos) > 0.0008) raf = requestAnimationFrame(frame);
      else { pos = target; running = false; }
    }
    function start() { if (!running) { running = true; raf = requestAnimationFrame(frame); } }

    btns.forEach((b, i) => b.addEventListener('click', () => {
      if (moved) return;
      if (i === active) { if (b.dataset.project) location.href = 'work.html?project=' + encodeURIComponent(b.dataset.project); else openLb(items, i); } else setActive(i);
    }));
    prev.addEventListener('click', () => setActive(active - 1));
    next.addEventListener('click', () => setActive(active + 1));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); setActive(active + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); setActive(active - 1); }
    });
    // mouse: follow the pointer across the strip (as in the original)
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      const i = clamp(Math.round(((e.clientX - r.left) / r.width) * (n - 1)));
      if (i !== active) setActive(i);
    });
    // touch / pen: swipe
    let sx = null, moved = false;
    stage.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { sx = e.clientX; moved = false; } });
    stage.addEventListener('pointermove', (e) => {
      if (sx === null || e.pointerType === 'mouse') return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 40) { moved = true; setActive(active + (dx < 0 ? 1 : -1)); sx = e.clientX; }
    });
    const end = () => { sx = null; setTimeout(() => { moved = false; }, 0); };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    addEventListener('resize', start, { passive: true });
    setActive(active);
  });

  /* ---------------- Our Work grid ---------------- */
  $$('[data-wg]').forEach((grid) => {
    const links = $$('a[data-lb]', grid);
    const items = links.map((a) => ({ src: a.getAttribute('href'), alt: $('img', a).alt }));
    links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); openLb(items, i); }));
  });

  /* ambient film: play only while on screen */
  $$('video[data-ambient]').forEach((v) => {
    if (reduce) { v.removeAttribute('autoplay'); v.controls = true; return; }
    new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: 0.25 }).observe(v);
  });
})();

/* Home: automation teaser light switch */
(() => {
  const m = document.querySelector('[data-hm-auto]');
  if (!m) return;
  const sw = m.querySelector('.hm-auto-sw'), st = m.querySelector('.hm-auto-state');
  sw.addEventListener('click', () => {
    const on = sw.getAttribute('aria-checked') !== 'true';
    sw.setAttribute('aria-checked', String(on));
    m.classList.toggle('is-off', !on);
    st.textContent = on ? 'Evening scene on' : 'Lights off';
  });
})();
