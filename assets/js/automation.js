/* Soniq HiFi — Home Automation experience
   One state object drives everything: the panel, the room layers and the presets. */
(() => {
  'use strict';
  const root = document.querySelector('[data-ha]');
  if (!root) return;

  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const room = $('[data-ha-room]');
  const scene = $('[data-ha-scene]');
  const rotor = $('[data-ha-rotor]');
  const reel = $('.ha-tv-reel');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- geometry (2400 × 1350 scene) ---------- */
  const SW = 2400, SH = 1350;
  const TV_QUAD = [[1572, 524], [2151, 462], [2147, 843], [1572, 801]];
  const CURTAIN_QUAD = [[428, 322], [1352, 452], [1352, 906], [428, 968]];

  // CSS matrix3d that maps a w × h box onto a four-corner quad (TL, TR, BR, BL)
  function quad(w, h, q) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
    const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    const den = dx1 * dy2 - dx2 * dy1;
    const g = (dx3 * dy2 - dx2 * dy3) / den, hh = (dx1 * dy3 - dx3 * dy1) / den;
    const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
    return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${x0},${y0},0,1)`;
  }
  $('[data-ha-tv]').style.transform = quad(1280, 720, TV_QUAD);
  const DOOR_QUAD = [[79, 572], [351, 580], [352, 728], [80, 735]];
  $('[data-ha-door]').style.transform = quad(800, 440, DOOR_QUAD);
  $('[data-ha-curtains]').style.transform = quad(1000, 1000, CURTAIN_QUAD);

  // Fit the scene to the room box like object-fit: cover, centred on the action
  function fit() {
    const w = room.clientWidth, h = room.clientHeight;
    if (!w || !h) return;
    const s = Math.max(w / SW, h / SH);
    const fx = 1120, fy = 600;
    const tx = Math.min(0, Math.max(w - SW * s, w / 2 - fx * s));
    const ty = Math.min(0, Math.max(h - SH * s, h / 2 - fy * s));
    scene.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  }
  new ResizeObserver(fit).observe(room);
  fit();

  /* ---------- state ---------- */
  const state = {
    lights: true, bright: 65, tone: 'warm',
    fan: false, speed: 2,
    curtains: 'open',
    ac: false, temp: 24,
    tv: false, source: 'film',
    movie: false,
    outside: 'night',
    scene: 'evening'
  };
  let beforeMovie = null;

  const PRESETS = {
    day:     { lights: false, bright: 80, tone: 'cool', curtains: 'open', tv: false, outside: 'day' },
    evening: { lights: true, bright: 65, tone: 'warm', curtains: 'open', tv: false, outside: 'night' },
    away:    { lights: false, fan: false, ac: false, tv: false, curtains: 'closed' }
  };
  const SCENE_NAMES = { day: 'Day', evening: 'Evening', movie: 'Movie', away: 'Away' };

  function setMovie(on) {
    if (on === state.movie) return;
    if (on) {
      beforeMovie = { lights: state.lights, bright: state.bright, tone: state.tone, curtains: state.curtains, tv: state.tv, source: state.source, scene: state.scene };
      Object.assign(state, { movie: true, lights: true, bright: 8, curtains: 'closed', tv: true, source: 'film', scene: 'movie' });
    } else {
      const back = beforeMovie || PRESETS.evening;
      Object.assign(state, back, { movie: false, scene: back.scene || null });
      if (state.scene === 'movie') state.scene = null;
      beforeMovie = null;
    }
  }

  function applyScene(name) {
    if (name === 'movie') { setMovie(true); return; }
    if (state.movie) { state.movie = false; beforeMovie = null; }
    Object.assign(state, PRESETS[name], { scene: name });
  }

  // Any manual change makes it a custom setup, except inside Movie mode
  function manual(changes) {
    Object.assign(state, changes);
    if (!state.movie) state.scene = null;
  }

  /* ---------- fan physics ---------- */
  const RPS = { 1: .75, 2: 1.45, 3: 2.3 };
  let angle = 0, omega = 0, raf = 0, last = 0, visible = true;
  function fanTarget() { return state.fan ? RPS[state.speed] * (reduce.matches ? .4 : 1) : 0; }
  function spin(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    const target = fanTarget();
    const k = target > omega ? .7 : .38;           // spins up faster than it coasts down
    omega += (target - omega) * Math.min(1, dt * k * 2);
    if (Math.abs(target - omega) < .002) omega = target;
    angle = (angle + omega * 360 * dt) % 360;
    rotor.style.transform = `rotate(${angle}deg)`;
    const blur = Math.min(1, omega / 2.3);
    rotor.querySelector('.ha-fan-blur').style.opacity = (blur * .85).toFixed(3);
    rotor.querySelector('.ha-fan-blades').style.opacity = (1 - blur * .55).toFixed(3);
    if ((omega > 0 || target > 0) && visible) raf = requestAnimationFrame(spin);
    else raf = 0;
  }
  function kickFan() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(spin); } }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { kickFan(); if (state.tv && state.source === 'reel') reel.play().catch(() => {}); }
    else if (!reel.paused) reel.pause();
  }).observe(room);

  /* ---------- sound (off by default) ---------- */
  let ctx = null, soundOn = false;
  function tone(freq, dur, type = 'sine', vol = .05) {
    if (!soundOn) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .02);
    } catch (_) { /* audio unavailable */ }
  }
  const click = () => { tone(1650, .045, 'sine', .035); tone(820, .06, 'triangle', .02); };
  function motor() {
    if (!soundOn) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(62, t); f.type = 'lowpass'; f.frequency.value = 260;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.025, t + .3); g.gain.setValueAtTime(.025, t + 2.1); g.gain.linearRampToValueAtTime(0, t + 2.6);
      o.connect(f).connect(g).connect(ctx.destination); o.start(t); o.stop(t + 2.7);
    } catch (_) {}
  }

  /* ---------- render ---------- */
  const set = (k, v) => scene.style.setProperty(k, typeof v === 'number' ? v.toFixed(3) : v);
  let prevCurtains = state.curtains;

  function render() {
    const L = state.lights ? state.bright / 100 : 0;
    const cool = state.tone === 'cool';
    const ambient = state.lights || state.movie;
    const open = state.curtains === 'open';
    const day = state.outside === 'day';

    set('--lw', cool ? 0 : L);
    set('--lc', cool ? L : 0);
    set('--bl', L * .75);
    set('--aw', ambient && !state.movie ? .55 + .45 * L : 0);
    set('--at', state.movie ? 1 : 0);
    set('--dd', day ? (open ? 1 : .1) : 0);
    const dayIn = day ? (open ? .85 : .18) : 0;
    set('--lum', Math.min(1.12, .15 + .85 * Math.min(1, L) + dayIn + (state.tv ? .05 : 0) + (ambient ? .03 : 0)));
    set('--cur', Math.min(1.2, .16 + .84 * Math.min(1, L) + (day ? .3 : 0) + (state.tv ? .05 : 0)));
    set('--back', day ? .14 : 0);
    set('--fs', .32 * Math.min(1, L * 1.2));
    set('--air', .1 + Math.max(0, 28 - state.temp) * .022);

    scene.classList.toggle('is-closed', !open);
    scene.classList.toggle('is-tv', state.tv);
    scene.classList.toggle('is-reel', state.source === 'reel');
    scene.classList.toggle('is-ac', state.ac);
    $('[data-ac-disp]').textContent = `${state.temp}°`;

    if (state.tv && state.source === 'reel') {
      if (!reel.src) reel.src = reel.dataset.src;
      if (visible) reel.play().catch(() => {});
    } else if (!reel.paused) reel.pause();

    if (state.curtains !== prevCurtains) { motor(); prevCurtains = state.curtains; }
    kickFan();
    paintPanel(L);
  }

  /* ---------- panel ---------- */
  const radios = (key, val) => $$(`[data-set="${key}"]`).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.value === String(val))));
  const sub = (k, t) => { const el = $(`[data-sub="${k}"]`); if (el) el.textContent = t; };
  const devOn = (k, on) => $(`[data-dev="${k}"]`).classList.toggle('is-on', !!on);
  const range = $('[data-range="bright"]');

  function paintPanel(L) {
    $$('[data-toggle]').forEach((b) => b.setAttribute('aria-checked', String(!!state[b.dataset.toggle])));
    radios('tone', state.tone); radios('speed', state.speed); radios('curtains', state.curtains);
    radios('source', state.source); radios('outside', state.outside);
    range.value = state.bright; range.style.setProperty('--p', `${(state.bright - 5) / 95 * 100}%`);
    $('[data-pct]').textContent = state.lights ? `${state.bright}%` : 'Off';
    $('[data-temp-out]').innerHTML = `${state.temp}<sup>°C</sup>`;

    sub('lights', state.lights ? (state.movie ? 'Dimmed for the film' : 'On') : 'Off');
    sub('fan', state.fan ? 'On' : 'Off');
    sub('curtains', state.curtains === 'open' ? 'Open' : 'Closed');
    sub('ac', state.ac ? 'Cooling' : 'Off');
    sub('tv', state.tv ? 'On' : 'Off');
    sub('movie', state.movie ? 'On · press again to restore the room' : 'Dims lights, closes curtains, starts the screen');
    devOn('lights', state.lights); devOn('fan', state.fan); devOn('curtains', state.curtains === 'open');
    devOn('ac', state.ac); devOn('tv', state.tv); devOn('movie', state.movie);

    $$('[data-scene]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.scene === state.scene)));
    const bits = [state.scene ? SCENE_NAMES[state.scene] : 'Custom', state.outside === 'day' ? 'Daytime' : 'Night'];
    if (state.ac) bits.push(`${state.temp}°C`);
    $('[data-ha-status]').textContent = bits.join(' · ');
  }

  /* ---------- status label in the room ---------- */
  const toastEl = $('[data-ha-toast]');
  let toastT;
  function say(msg, ms = 2600) {
    toastEl.textContent = msg; toastEl.classList.add('is-in');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-in'), ms);
  }

  /* ---------- doorbell ---------- */
  const bellRow = $('[data-dev="bell"]');
  let bell = 'idle', bellT;
  function chime() {
    if (!soundOn) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      [[659, 0], [523, .42]].forEach(([f, d]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + d;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(.18, t0 + .01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);
        o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + 1.15);
      });
    } catch (e) { /* audio unavailable */ }
  }
  function setBell(s) {
    bell = s; clearTimeout(bellT);
    scene.classList.toggle('is-bell', s === 'ring');
    scene.classList.toggle('is-unlocked', s === 'unlocked');
    bellRow.classList.toggle('is-ringing', s === 'ring');
    bellRow.classList.toggle('is-unlocked', s === 'unlocked');
    bellRow.classList.toggle('is-on', s !== 'idle');
    sub('bell', s === 'ring' ? 'Visitor at the door' : s === 'unlocked' ? 'Door unlocked' : 'Front door camera');
    if (s === 'ring') { chime(); say('Doorbell · visitor at the front door', 4000); bellT = setTimeout(() => setBell('idle'), 45000); }
    else if (s === 'unlocked') { say('Front door unlocked'); bellT = setTimeout(() => setBell('idle'), 3500); }
  }

  /* ---------- input ---------- */
  function touched() { room.classList.add('is-touched'); }

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || !root.contains(t)) return;

    if (t.dataset.bell) {
      const a = t.dataset.bell;
      setBell(a === 'ring' ? 'ring' : a === 'unlock' ? 'unlocked' : 'idle');
      if (a === 'ignore') say('Doorbell dismissed');
      if (a !== 'ring') click();
      touched(); return;
    }
    const acBefore = state.ac + ':' + state.temp;

    if (t.dataset.scene) { applyScene(t.dataset.scene); }
    else if (t.dataset.toggle) {
      const k = t.dataset.toggle;
      if (k === 'movie') setMovie(!state.movie);
      else manual({ [k]: !state[k] });
    } else if (t.dataset.set) {
      const k = t.dataset.set; let v = t.dataset.value;
      if (k === 'speed') { v = +v; manual({ speed: v, fan: true }); }
      else if (k === 'tone') manual({ tone: v, lights: true });
      else if (k === 'source') manual({ source: v, tv: true });
      else if (k === 'outside') { state.outside = v; if (state.scene === 'day' && v === 'night') state.scene = null; }
      else manual({ [k]: v });
    } else if (t.dataset.temp) {
      manual({ temp: Math.max(16, Math.min(30, state.temp + +t.dataset.temp)), ac: true });
    } else if (t.dataset.hot) {
      const k = t.dataset.hot;
      if (k === 'curtains') manual({ curtains: state.curtains === 'open' ? 'closed' : 'open' });
      else manual({ [k]: !state[k] });
    } else if (t.hasAttribute('data-ha-sound')) {
      soundOn = !soundOn; t.setAttribute('aria-pressed', String(soundOn));
      if (soundOn) click();
      return;
    } else return;

    click(); touched(); render();
    if (state.ac + ':' + state.temp !== acBefore) say(state.ac ? `AC on · ${state.temp}°C · Cooling` : 'AC off');
  });

  range.addEventListener('input', () => { manual({ bright: +range.value, lights: true }); touched(); render(); });

  render();
})();
