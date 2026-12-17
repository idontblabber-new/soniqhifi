/* =========================================================
   AUDIUNIQ Sound Lab
   - Each speaker has its own sound "voice" (Web Audio synth,
     no audio files needed) and its own related video.
   - Want real recordings instead? Put an mp3 path in a preset's
     `audioSrc` (e.g. 'assets/audio/jazz.mp3'). The file plays
     through the same analyser, so visuals still react.
   ========================================================= */
(function () {
  'use strict';

  /* Each speaker: its own synth "voice" + a matching shot from the
     SONIQ HiFi films. `video` = { src, start, end, rate } — the clip
     loops between start/end (seconds). To use a real recording instead
     of the synth, set `audioSrc: 'assets/audio/your-file.mp3'`. */
  const V = {
    showroom: 'assets/video/soniq-showroom.mp4',
    atmos: 'assets/video/soniq-atmos.mp4',
    cinema: 'assets/video/soniq-cinema.mp4',
  };

  const PRESETS = {
    atmos: {
      name: 'Dolby Atmos ceiling array', brand: 'In-ceiling height channels', song: 'atmos',
      genre: 'Sound from <em>above</em>', meta: 'Height channels · 360° movement',
      video: { src: V.atmos, start: 9.9, end: 13.2, rate: 0.8 },
      specs: { Channels: '7.1.4 Atmos', Placement: 'Ceiling', Effect: 'Overhead &amp; 3D', 'Best for': 'Films &amp; gaming' },
    },
    hall: {
      name: 'Front floorstanding towers', brand: 'Davis Acoustics · Sonus Faber', song: 'hall',
      genre: 'Concert <em>hall</em>', meta: 'Left &amp; right mains · Full-range strings',
      video: { src: V.atmos, start: 3.4, end: 7.0, rate: 0.85 },
      specs: { Response: '35 Hz – 35 kHz', Role: 'Front L / R', Character: 'Lush, open stage', 'Best for': 'Music &amp; scores' },
    },
    cinema: {
      name: 'Centre channel', brand: 'Davis Acoustics MIA 10', song: 'cinema',
      genre: 'Cinema <em>impact</em>', meta: 'Dialogue anchor · Trailer booms',
      video: { src: V.cinema, start: 0.9, end: 4.4, rate: 1 },
      specs: { Power: '110 W', Role: 'Centre', Character: 'Clear dialogue', 'Best for': 'Home theatre' },
    },
    sub: {
      name: 'Subwoofer', brand: 'Deep bass module', song: 'sub',
      genre: 'Feel the <em>low end</em>', meta: '808 sub · Down to 20 Hz',
      video: { src: V.cinema, start: 4.5, end: 6.9, rate: 0.7 },
      specs: { Response: '20 Hz – 150 Hz', Role: 'LFE .1', Character: 'Deep, physical', 'Best for': 'Action &amp; EDM' },
    },
    surround: {
      name: 'Side surround speakers', brand: 'Wall-mounted surrounds', song: 'live',
      genre: 'Live <em>surround</em>', meta: 'Band all around you · 128 BPM',
      video: { src: V.atmos, start: 7.0, end: 9.8, rate: 0.8 },
      specs: { Channels: 'Side L / R', Placement: 'Ear level', Effect: 'Envelopment', 'Best for': 'Concerts &amp; sport' },
    },
    jazz: {
      name: 'Floorstanding pair', brand: 'Sonus Faber · Davis Acoustics', song: 'jazz',
      genre: 'Late-night <em>jazz</em>', meta: 'Stereo imaging · Upright bass &amp; keys',
      video: { src: V.showroom, start: 0.3, end: 4.9, rate: 0.9 },
      specs: { Response: '38 Hz – 30 kHz', Setup: 'Two-channel', Character: 'Warm, holographic', 'Best for': 'Vocals &amp; jazz' },
    },
    vinyl: {
      name: 'Amplifier &amp; turntable', brand: 'McIntosh · Analog front end', song: 'vinyl',
      genre: 'Vinyl <em>lounge</em>', meta: 'Tube warmth · Record crackle',
      video: { src: V.cinema, start: 7.0, end: 8.4, rate: 0.5 },
      specs: { Source: 'Vinyl', Amplification: 'Tube / Class A', Character: 'Vintage, airy', 'Best for': 'Records' },
    },
  };

  /* ---------- Audio helpers ---------- */
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  class Engine {
    constructor() {
      this.ctx = null;
      this.current = null; // { key, out, timer, sources:[], audioEl }
      this.volume = 0.8;
      this.listeners = new Set();
    }
    ensure() {
      if (this.ctx) return this.ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.volume;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.8;
      this.master.connect(comp); comp.connect(this.analyser); this.analyser.connect(ctx.destination);
      // reverb bus
      this.reverb = ctx.createConvolver();
      this.reverb.buffer = this.makeImpulse(3.2, 2.6);
      this.reverbOut = ctx.createGain(); this.reverbOut.gain.value = 0.5;
      this.reverb.connect(this.reverbOut); this.reverbOut.connect(this.master);
      // shared noise
      const len = ctx.sampleRate * 2;
      this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.freq = new Uint8Array(this.analyser.frequencyBinCount);
      return ctx;
    }
    makeImpulse(seconds, decay) {
      const ctx = this.ctx, rate = ctx.sampleRate, len = rate * seconds;
      const buf = ctx.createBuffer(2, len, rate);
      for (let c = 0; c < 2; c++) {
        const ch = buf.getChannelData(c);
        for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
      return buf;
    }
    setVolume(v) {
      this.volume = v;
      if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
    }
    on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
    emit(key) { this.listeners.forEach((fn) => fn(key)); }

    play(key) {
      const ctx = this.ensure();
      if (!ctx) return false;
      if (ctx.state === 'suspended') ctx.resume();
      if (this.current && this.current.key === key) return true;
      this.stop(true);
      const preset = PRESETS[key];
      const out = ctx.createGain();
      out.gain.setValueAtTime(0, ctx.currentTime);
      out.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.6);
      out.connect(this.master);
      const send = ctx.createGain(); send.gain.value = 0.35; send.connect(this.reverb);
      const cur = { key, out, send, sources: [], timer: null };
      this.current = cur;

      if (preset.audioSrc) {
        const el = new Audio(preset.audioSrc);
        el.crossOrigin = 'anonymous'; el.loop = true;
        const src = ctx.createMediaElementSource(el);
        src.connect(out);
        el.play().catch(() => {});
        cur.audioEl = el;
      } else {
        this.startSequencer(cur, SONGS[preset.song || key]);
      }
      this.emit(key);
      return true;
    }
    stop(silent) {
      const cur = this.current;
      if (!cur) return;
      const ctx = this.ctx, t = ctx.currentTime;
      clearInterval(cur.timer);
      cur.out.gain.cancelScheduledValues(t);
      cur.out.gain.setValueAtTime(cur.out.gain.value, t);
      cur.out.gain.linearRampToValueAtTime(0, t + 0.35);
      cur.send.gain.setTargetAtTime(0, t, 0.1);
      setTimeout(() => {
        cur.sources.forEach((s) => { try { s.stop(); } catch (e) { /* already stopped */ } });
        if (cur.audioEl) cur.audioEl.pause();
        cur.out.disconnect(); cur.send.disconnect();
      }, 450);
      this.current = null;
      if (!silent) this.emit(null);
    }
    startSequencer(cur, song) {
      const ctx = this.ctx;
      const stepDur = 60 / song.bpm / 4;
      const total = song.bars * 16;
      let step = 0;
      let next = ctx.currentTime + 0.08;
      const voice = new Voice(this, cur);
      if (song.setup) song.setup(voice, ctx.currentTime);
      const tick = () => {
        while (next < ctx.currentTime + 0.15) {
          const swing = song.swing && step % 2 === 1 ? song.swing * stepDur : 0;
          song.step(voice, next + swing, step % total, stepDur);
          next += stepDur;
          step += 1;
        }
      };
      tick();
      cur.timer = setInterval(tick, 25);
    }
    bands() {
      if (!this.analyser) return { low: 0, mid: 0, high: 0 };
      this.analyser.getByteFrequencyData(this.freq);
      const f = this.freq, avg = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += f[i]; return s / (b - a) / 255; };
      return { low: avg(1, 8), mid: avg(8, 60), high: avg(60, 300) };
    }
  }

  /* ---------- Instruments ---------- */
  class Voice {
    constructor(engine, cur) { this.e = engine; this.ctx = engine.ctx; this.cur = cur; }
    track(src) {
      this.cur.sources.push(src);
      src.onended = () => { const i = this.cur.sources.indexOf(src); if (i > -1) this.cur.sources.splice(i, 1); };
      return src;
    }
    dest(rev = 0) {
      if (!rev) return this.cur.out;
      const g = this.ctx.createGain(); g.connect(this.cur.out);
      const s = this.ctx.createGain(); s.gain.value = rev; s.connect(this.cur.send);
      const split = this.ctx.createGain(); split.connect(g); split.connect(s);
      return split;
    }
    env(g, t, a, peak, d, sustain = 0.0001) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(Math.max(sustain, 0.0001), t + a + d);
    }
    osc(type, freq, t, dur, gainNode, detune = 0) {
      const o = this.ctx.createOscillator();
      o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
      o.connect(gainNode); o.start(t); o.stop(t + dur + 0.05);
      return this.track(o);
    }
    noiseSrc(t, dur) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.e.noise; n.loop = true;
      n.start(t, Math.random() * 1.5); n.stop(t + dur + 0.05);
      return this.track(n);
    }
    pan(value, dest) {
      const p = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      if (!p) return dest;
      p.pan.value = value; p.connect(dest); return p;
    }

    kick(t, vol = 1, f0 = 150, f1 = 42, dur = 0.45) {
      const g = this.ctx.createGain(); g.connect(this.dest());
      this.env(g, t, 0.002, vol, dur);
      const o = this.osc('sine', f0, t, dur, g);
      o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.4);
    }
    sub808(t, midi, dur, vol = 0.9, glideFrom) {
      const g = this.ctx.createGain();
      const sh = this.ctx.createWaveShaper(); sh.curve = this.curve(2.5);
      sh.connect(this.dest()); g.connect(sh);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
      g.gain.setValueAtTime(vol, t + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const o = this.osc('sine', glideFrom ? mtof(glideFrom) : mtof(midi) * 3, t, dur, g);
      o.frequency.exponentialRampToValueAtTime(mtof(midi), t + (glideFrom ? 0.18 : 0.05));
    }
    snare(t, vol = 0.5, tone = 190, lp = 9000) {
      const ng = this.ctx.createGain(); const bp = this.ctx.createBiquadFilter();
      bp.type = 'highpass'; bp.frequency.value = 1200;
      const lpf = this.ctx.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = lp;
      bp.connect(lpf); lpf.connect(ng); ng.connect(this.dest(0.25));
      this.env(ng, t, 0.002, vol, 0.2);
      this.noiseSrc(t, 0.25).connect(bp);
      const tg = this.ctx.createGain(); tg.connect(this.dest());
      this.env(tg, t, 0.002, vol * 0.7, 0.1);
      const o = this.osc('triangle', tone, t, 0.12, tg);
      o.frequency.exponentialRampToValueAtTime(tone * 0.6, t + 0.1);
    }
    clap(t, vol = 0.5) {
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.8;
      const g = this.ctx.createGain(); bp.connect(g); g.connect(this.dest(0.4));
      g.gain.setValueAtTime(0.0001, t);
      [0, 0.012, 0.024].forEach((o) => { g.gain.setValueAtTime(vol, t + o); g.gain.exponentialRampToValueAtTime(vol * 0.2, t + o + 0.01); });
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      this.noiseSrc(t, 0.25).connect(bp);
    }
    hat(t, vol = 0.15, open = false, panv = 0) {
      const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500;
      const g = this.ctx.createGain(); hp.connect(g); g.connect(this.pan(panv, this.dest()));
      this.env(g, t, 0.001, vol, open ? 0.35 : 0.05);
      this.noiseSrc(t, open ? 0.4 : 0.08).connect(hp);
    }
    brush(t, vol = 0.12) {
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3500; bp.Q.value = 0.6;
      const g = this.ctx.createGain(); bp.connect(g); g.connect(this.pan(0.3, this.dest(0.3)));
      this.env(g, t, 0.03, vol, 0.18);
      this.noiseSrc(t, 0.25).connect(bp);
    }
    ride(t, vol = 0.08) {
      const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5000;
      const g = this.ctx.createGain(); hp.connect(g); g.connect(this.pan(-0.35, this.dest(0.3)));
      this.env(g, t, 0.002, vol, 0.7);
      [1, 1.47, 1.81, 2.27, 2.79, 3.21].forEach((r) => this.osc('square', 340 * r, t, 0.75, hp));
    }
    crash(t, vol = 0.25, dur = 2) {
      const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 4000;
      const g = this.ctx.createGain(); hp.connect(g); g.connect(this.dest(0.5));
      this.env(g, t, 0.003, vol, dur);
      this.noiseSrc(t, dur).connect(hp);
    }
    epiano(t, notes, dur, vol = 0.07) {
      const g = this.ctx.createGain(); const trem = this.ctx.createGain();
      const lfo = this.ctx.createOscillator(); const lg = this.ctx.createGain();
      lfo.frequency.value = 4.5; lg.gain.value = 0.25; lfo.connect(lg); lg.connect(trem.gain);
      trem.gain.value = 0.75; lfo.start(t); lfo.stop(t + dur + 0.1); this.track(lfo);
      g.connect(trem); trem.connect(this.dest(0.35));
      this.env(g, t, 0.006, vol, dur, vol * 0.05);
      notes.forEach((n, i) => {
        this.osc('sine', mtof(n), t + i * 0.008, dur, g);
        const h = this.ctx.createGain(); h.gain.value = 0.18; h.connect(g);
        this.osc('sine', mtof(n) * 2, t, dur * 0.5, h);
      });
    }
    pluckBass(t, midi, dur, vol = 0.45) {
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(260, t + 0.25);
      const g = this.ctx.createGain(); lp.connect(g); g.connect(this.dest(0.1));
      this.env(g, t, 0.008, vol, dur);
      this.osc('triangle', mtof(midi), t, dur, lp);
      this.osc('sine', mtof(midi), t, dur, lp);
    }
    pad(t, notes, dur, vol = 0.05, cutoff = 1400, attack = 0.8, rev = 0.6) {
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff; lp.Q.value = 0.5;
      const g = this.ctx.createGain(); lp.connect(g); g.connect(this.dest(rev));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + attack);
      g.gain.setValueAtTime(vol, t + dur - 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.6);
      notes.forEach((n) => [-9, 0, 9].forEach((d) => this.osc('sawtooth', mtof(n), t, dur + 0.6, lp, d)));
    }
    lead(t, midi, dur, vol = 0.06, type = 'sawtooth', cutoff = 2600) {
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff;
      const g = this.ctx.createGain(); lp.connect(g); g.connect(this.dest(0.7));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.25);
      g.gain.setValueAtTime(vol, t + dur * 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.3);
      const o = this.osc(type, mtof(midi), t, dur + 0.3, lp);
      const vib = this.ctx.createOscillator(); const vg = this.ctx.createGain();
      vib.frequency.value = 5.2; vg.gain.value = 6; vib.connect(vg); vg.connect(o.detune);
      vib.start(t + 0.3); vib.stop(t + dur + 0.3); this.track(vib);
    }
    braam(t, notes, dur, vol = 0.12) {
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 6;
      lp.frequency.setValueAtTime(120, t); lp.frequency.exponentialRampToValueAtTime(1600, t + 0.5); lp.frequency.exponentialRampToValueAtTime(300, t + dur);
      const sh = this.ctx.createWaveShaper(); sh.curve = this.curve(4);
      const g = this.ctx.createGain(); lp.connect(sh); sh.connect(g); g.connect(this.dest(0.6));
      this.env(g, t, 0.08, vol, dur);
      notes.forEach((n) => [-14, 0, 12].forEach((d) => this.osc('sawtooth', mtof(n), t, dur, lp, d)));
    }
    boom(t, vol = 0.9) {
      const g = this.ctx.createGain(); g.connect(this.dest(0.4));
      this.env(g, t, 0.004, vol, 2.4);
      const o = this.osc('sine', 90, t, 2.5, g); o.frequency.exponentialRampToValueAtTime(28, t + 1.2);
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400;
      const ng = this.ctx.createGain(); lp.connect(ng); ng.connect(this.dest(0.6));
      this.env(ng, t, 0.004, vol * 0.6, 1.4);
      this.noiseSrc(t, 1.5).connect(lp);
    }
    riser(t, dur, vol = 0.18) {
      const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3;
      bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(7000, t + dur);
      const g = this.ctx.createGain();
      const p = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      bp.connect(g);
      if (p) { p.pan.setValueAtTime(-1, t); p.pan.linearRampToValueAtTime(1, t + dur); g.connect(p); p.connect(this.dest(0.5)); }
      else g.connect(this.dest(0.5));
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.95); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
      this.noiseSrc(t, dur + 0.1).connect(bp);
      const tg = this.ctx.createGain(); tg.connect(this.dest(0.5));
      tg.gain.setValueAtTime(0.0001, t); tg.gain.exponentialRampToValueAtTime(vol * 0.25, t + dur * 0.95); tg.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
      const o = this.osc('sawtooth', 110, t, dur, tg); o.frequency.exponentialRampToValueAtTime(880, t + dur);
    }
    tick(t, vol = 0.05, panv = 0) {
      const g = this.ctx.createGain(); g.connect(this.pan(panv, this.dest(0.3)));
      this.env(g, t, 0.001, vol, 0.03);
      this.osc('square', 2200, t, 0.04, g);
    }
    drone(t, midi, dur, vol = 0.12) {
      const g = this.ctx.createGain(); g.connect(this.dest(0.2));
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 2); g.gain.setValueAtTime(vol, t + dur - 1); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      this.osc('sine', mtof(midi), t, dur, g); this.osc('sine', mtof(midi + 12), t, dur, g, 6);
    }
    lofiKeys(t, notes, dur, vol = 0.07) {
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
      const g = this.ctx.createGain(); lp.connect(g); g.connect(this.dest(0.4));
      this.env(g, t, 0.01, vol, dur, vol * 0.04);
      const wow = this.ctx.createOscillator(); const wg = this.ctx.createGain();
      wow.frequency.value = 0.7; wg.gain.value = 9; wow.connect(wg); wow.start(t); wow.stop(t + dur + 0.1); this.track(wow);
      notes.forEach((n, i) => {
        const o1 = this.osc('triangle', mtof(n), t + i * 0.015, dur, lp, -6);
        const o2 = this.osc('sine', mtof(n), t + i * 0.015, dur, lp, 7);
        wg.connect(o1.detune); wg.connect(o2.detune);
      });
    }
    crackle(t) {
      const ctx = this.ctx, len = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * 0.012;
        if (Math.random() < 0.0004) d[i] = (Math.random() * 2 - 1) * 0.7;
      }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
      const g = ctx.createGain(); g.gain.value = 0.5;
      src.connect(hp); hp.connect(g); g.connect(this.dest());
      src.start(t); this.track(src);
    }
    power(t, root, dur, vol = 0.09) {
      const sh = this.ctx.createWaveShaper(); sh.curve = this.curve(40); sh.oversample = '4x';
      const pre = this.ctx.createGain(); pre.gain.value = 3;
      const cab = this.ctx.createBiquadFilter(); cab.type = 'lowpass'; cab.frequency.value = 3200; cab.Q.value = 1;
      const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 90;
      const g = this.ctx.createGain();
      pre.connect(sh); sh.connect(cab); cab.connect(hp); hp.connect(g); g.connect(this.dest(0.2));
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
      g.gain.setValueAtTime(vol, t + dur * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      [root, root + 7, root + 12].forEach((n, i) => {
        this.osc('sawtooth', mtof(n), t, dur, pre, i === 0 ? -5 : 5);
      });
    }
    arp(t, midi, dur, vol, panFrom, panTo) {
      const g = this.ctx.createGain();
      const p = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
      lp.connect(g);
      if (p) { p.pan.setValueAtTime(panFrom, t); p.pan.linearRampToValueAtTime(panTo, t + dur); g.connect(p); p.connect(this.dest(0.75)); }
      else g.connect(this.dest(0.75));
      this.env(g, t, 0.004, vol, dur);
      this.osc('triangle', mtof(midi), t, dur, lp);
      this.osc('sine', mtof(midi + 12), t, dur * 0.6, lp, 4);
    }
    curve(k) {
      const n = 1024, c = new Float32Array(n);
      for (let i = 0; i < n; i++) { const x = (i * 2) / n - 1; c[i] = ((1 + k) * x) / (1 + k * Math.abs(x)); }
      return c;
    }
  }

  /* ---------- Songs (step = 16th note) ---------- */
  const SONGS = {
    atmos: {
      bpm: 100, bars: 4,
      chords: [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 61]],
      notes: [74, 77, 81, 86, 81, 77, 74, 69],
      setup(v, t) { v.drone(t, 26, 600, 0.06); },
      step(v, t, s, sd) {
        const bar = Math.floor(s / 16), b = s % 16;
        if (b === 0) { v.pad(t, this.chords[bar], sd * 16, 0.03, 2200, 1.4, 1); v.kick(t, 0.45, 70, 32, 1.6); }
        if (b % 2 === 0) {
          const n = this.notes[(b / 2 + bar) % 8] + (bar === 3 ? -1 : 0);
          const dir = (b / 2) % 2 === 0 ? 1 : -1;
          v.arp(t, n, sd * 3, 0.05, -dir, dir);
        }
        if (b === 8 && bar % 2 === 1) v.riser(t, sd * 8, 0.08);
      },
    },
    jazz: {
      bpm: 96, bars: 4, swing: 0.33,
      chords: [[53, 57, 60, 64], [53, 57, 59, 64], [52, 55, 59, 62], [55, 58, 61, 64]],
      walk: [[38, 41, 45, 48], [43, 47, 50, 49], [36, 40, 43, 44], [45, 44, 43, 40]],
      step(v, t, s, sd) {
        const bar = Math.floor(s / 16), b = s % 16;
        if (b === 0) v.epiano(t, this.chords[bar], sd * 6, 0.06);
        if (b === 10) v.epiano(t, this.chords[bar], sd * 3, 0.045);
        if (b % 4 === 0) v.pluckBass(t, this.walk[bar][b / 4], sd * 3.6, 0.5);
        if (b === 0 || b === 4 || b === 7 || b === 8 || b === 12 || b === 15) v.ride(t, b === 7 || b === 15 ? 0.04 : 0.065);
        if (b === 4 || b === 12) v.brush(t, 0.13);
        if (bar === 3 && b === 14) v.snare(t, 0.12, 220, 3000);
      },
    },
    hall: {
      bpm: 66, bars: 4,
      chords: [[57, 60, 64, 69], [53, 57, 60, 65], [52, 55, 60, 64], [50, 55, 59, 62]],
      bass: [45, 41, 36, 43],
      mel: [[76, 72], [69, 77], [79, 76], [74, 71]],
      step(v, t, s, sd) {
        const bar = Math.floor(s / 16), b = s % 16;
        if (b === 0) {
          v.pad(t, this.chords[bar], sd * 16, 0.035, 1600, 1.2, 0.9);
          v.lead(t, this.bass[bar] - 12, sd * 16, 0.07, 'sawtooth', 700);
          v.lead(t, this.mel[bar][0], sd * 7.5, 0.035, 'sawtooth', 3000);
          if (bar === 0) v.kick(t, 0.5, 90, 50, 1.4);
        }
        if (b === 8) v.lead(t, this.mel[bar][1], sd * 7.5, 0.035, 'sawtooth', 3000);
      },
    },
    sub: {
      bpm: 140, bars: 2,
      step(v, t, s, sd) {
        const bar = Math.floor(s / 16), b = s % 16;
        if (b === 0) { v.kick(t, 1, 160, 45, 0.3); v.sub808(t, bar === 0 ? 29 : 32, sd * 7, 0.85); }
        if (b === 10 && bar === 0) { v.kick(t, 0.9, 160, 45, 0.3); v.sub808(t, 29, sd * 5, 0.8); }
        if (b === 8 && bar === 1) v.sub808(t, 27, sd * 7, 0.8, 32);
        if (b === 8) v.clap(t, 0.45);
        const roll = bar === 1 && b >= 12;
        if (b % 2 === 0 || roll) v.hat(t, b % 4 === 2 ? 0.12 : 0.07, false, b % 4 === 0 ? -0.2 : 0.2);
        if (roll) v.hat(t + sd / 2, 0.06, false, 0.3);
        if (b === 0 && bar === 0) v.pad(t, [53, 56, 60], sd * 30, 0.02, 700, 0.4, 0.5);
      },
    },
    cinema: {
      bpm: 60, bars: 4,
      setup(v, t) { v.drone(t, 26, 600, 0.09); },
      step(v, t, s, sd) {
        const bar = Math.floor(s / 16), b = s % 16;
        if (b % 4 === 0) v.tick(t, 0.035, b % 8 === 0 ? -0.6 : 0.6);
        if (bar === 0 && b === 0) { v.boom(t, 0.9); v.braam(t, [26, 38, 45], 3.6, 0.1); }
        if (bar === 1 && b === 0) { v.braam(t, [22, 34, 41], 3.6, 0.1); }
        if (bar === 1 && b === 8) v.boom(t, 0.6);
        if (bar === 2 && b === 0) v.riser(t, sd * 16, 0.2);
        if (bar === 3 && b === 0) { v.boom(t, 1); v.braam(t, [26, 33, 38, 45], 3.8, 0.13); v.crash(t, 0.18, 3); }
      },
    },
    vinyl: {
      bpm: 82, bars: 4, swing: 0.2,
      chords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]],
      roots: [41, 40, 38, 36],
      setup(v, t) { v.crackle(t); },
      step(v, t, s, sd) {
        const bar = Math.floor(s / 16), b = s % 16;
        if (b === 0) { v.lofiKeys(t, this.chords[bar], sd * 7, 0.075); v.pluckBass(t, this.roots[bar], sd * 6, 0.35); }
        if (b === 7) v.lofiKeys(t, this.chords[bar].slice(1), sd * 5, 0.045);
        if (b === 10) v.pluckBass(t, this.roots[bar] + 7, sd * 4, 0.25);
        if (b === 0 || b === 7 || b === 10) v.kick(t, b === 0 ? 0.75 : 0.5, 120, 45, 0.35);
        if (b === 4 || b === 12) v.snare(t, 0.22, 180, 3500);
        if (b % 2 === 0) v.hat(t, 0.045);
      },
    },
    live: {
      bpm: 128, bars: 2,
      riff: [40, 40, 40, 40, 43, 43, 45, 45, 48, 48, 48, 48, 50, 50, 52, 52],
      step(v, t, s, sd) {
        const bar = Math.floor(s / 16), b = s % 16;
        if (b % 2 === 0) {
          const idx = bar * 8 + b / 2;
          const sustain = idx === 15;
          v.power(t, this.riff[idx], sustain ? sd * 4 : sd * 1.8, 0.085);
        }
        if (b === 0 || b === 6 || b === 8 || (bar === 1 && b === 14)) v.kick(t, 0.95, 140, 48, 0.25);
        if (b === 4 || b === 12) v.snare(t, 0.55, 200);
        if (b % 2 === 0 && !(b === 0 && bar === 0)) v.hat(t, 0.09, b === 14);
        if (b === 0 && bar === 0) v.crash(t, 0.22, 1.8);
      },
    },
  };

  /* ---------- Lab UI controller ---------- */
  const engine = new Engine();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  class Lab {
    constructor(root, opts = {}) {
      this.root = root;
      this.opts = opts;
      this.screen = root.querySelector('.lab-screen');
      this.videos = Array.from(root.querySelectorAll('.lab-screen video'));
      this.front = 0;
      this.canvas = root.querySelector('.lab-viz');
      this.room = root.querySelector('.room');
      this.waves = root.querySelector('.room-waves');
      this.f = (n) => root.querySelector(`[data-now="${n}"]`);
      this.stopBtn = root.querySelector('[data-action="stop"]');
      this.vol = root.querySelector('[data-action="volume"]');
      this.details = root.querySelector('[data-now="specs"]');
      this.active = null;
      this.phase = 0;

      root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-preset]');
        if (b && root.contains(b)) this.toggle(b.dataset.preset);
      });
      if (this.stopBtn) this.stopBtn.addEventListener('click', () => engine.stop());
      if (this.vol) {
        engine.setVolume(parseFloat(this.vol.value));
        this.vol.addEventListener('input', () => engine.setVolume(parseFloat(this.vol.value)));
      }
      this.videos.forEach((v) => v.addEventListener('timeupdate', () => {
        const seg = v._seg;
        if (seg && (v.currentTime >= seg.end || v.currentTime < seg.start - 0.3)) v.currentTime = seg.start;
      }));
      engine.on((key) => this.sync(key));
      this.loop = this.loop.bind(this);
      if (this.stopBtn) this.stopBtn.disabled = true;
    }
    buttons() { return Array.from(this.root.querySelectorAll('[data-preset]')); }
    toggle(key) {
      if (engine.current && engine.current.key === key && this.requested === key) { engine.stop(); return; }
      this.requested = key;
      if (!engine.play(key)) {
        const st = this.f('status'); if (st) st.textContent = 'Your browser does not support Web Audio.';
      }
    }
    play(key) { this.requested = key; if (engine.current && engine.current.key === key) this.sync(key); else engine.play(key); }
    sync(key) {
      const mine = key && key === this.requested;
      this.buttons().forEach((b) => b.setAttribute('aria-pressed', String(!!mine && b.dataset.preset === key)));
      if (this.stopBtn) this.stopBtn.disabled = !mine;
      if (!mine) {
        this.requested = null;
        this.active = null;
        if (this.screen) this.screen.classList.remove('is-playing');
        if (this.room) this.room.classList.remove('is-playing');
        this.videos.forEach((v) => { v.classList.remove('is-active'); v.pause(); });
        const st = this.f('status'); if (st) st.textContent = key ? '' : 'Playback stopped.';
        if (!key) this.resetText();
        return;
      }
      const p = PRESETS[key];
      this.active = key;
      if (this.screen) this.screen.classList.add('is-playing');
      if (this.room) this.room.classList.add('is-playing');
      const set = (n, html) => { const el = this.f(n); if (el) el.innerHTML = html; };
      set('genre', p.genre);
      set('meta', `${p.name} · ${p.meta}`);
      set('title', `${p.name}, ${p.brand}`);
      set('brand', p.brand);
      const st = this.f('status'); if (st) st.textContent = `Now playing: ${p.name.replace(/&amp;/g, '&')}, ${p.genre.replace(/<[^>]+>/g, '')}.`;
      if (this.details) this.details.innerHTML = Object.entries(p.specs).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
      this.swapVideo(p.video);
      if (!this.raf) this.raf = requestAnimationFrame(this.loop);
    }
    resetText() {
      const g = this.f('genre'); if (g && g.dataset.idle) g.innerHTML = g.dataset.idle;
      const m = this.f('meta'); if (m && m.dataset.idle) m.innerHTML = m.dataset.idle;
    }
    prewarm() {
      if (this.warmed || !this.videos.length) return;
      this.warmed = true;
      const srcs = [...new Set(Object.values(PRESETS).map((p) => p.video.src))];
      srcs.forEach((src, i) => {
        const v = this.videos[i]; if (!v || v.dataset.src) return;
        v.preload = 'auto'; v.muted = true; v.playsInline = true; v.dataset.src = src; v.src = src;
      });
    }
    swapVideo(seg) {
      if (!this.videos.length) return;
      const cur = this.videos.find((v) => v.classList.contains('is-active'));
      let next = this.videos.find((v) => v.dataset.src === seg.src);
      if (!next) next = this.videos.find((v) => v !== cur) || this.videos[0];
      const start = () => {
        next._seg = seg;
        next.playbackRate = seg.rate || 1;
        try { next.currentTime = seg.start; } catch (e) { /* not seekable yet */ }
        next.play().catch(() => {});
        next.classList.add('is-active');
        this.videos.forEach((v) => { if (v !== next) { v.classList.remove('is-active'); setTimeout(() => { if (!v.classList.contains('is-active')) v.pause(); }, 800); } });
      };
      next.muted = true; next.playsInline = true; next.loop = true;
      if (next.dataset.src !== seg.src) {
        next.dataset.src = seg.src;
        next.src = seg.src;
        next.addEventListener('loadedmetadata', start, { once: true });
        next.load();
      } else if (next.readyState >= 1) start();
      else next.addEventListener('loadedmetadata', start, { once: true });
    }
    loop() {
      this.raf = null;
      if (!this.active) { this.clear(); return; }
      const b = engine.bands();
      const e = Math.min(1, b.low * 0.9 + b.mid * 0.5);
      this.buttons().forEach((btn) => {
        if (btn.getAttribute('aria-pressed') === 'true') btn.style.setProperty('--e', e.toFixed(3));
      });
      this.drawBars();
      this.drawWaves(e);
      this.raf = requestAnimationFrame(this.loop);
    }
    clear() {
      this.buttons().forEach((btn) => btn.style.removeProperty('--e'));
      [this.canvas, this.waves].forEach((cv) => { if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); });
    }
    fit(cv) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
      return [c, w, h];
    }
    drawBars() {
      if (!this.canvas || !engine.freq) return;
      const [c, w, h] = this.fit(this.canvas);
      const bars = Math.min(80, Math.floor(w / 7)), gap = 2, bw = (w - gap * (bars - 1)) / bars;
      const grad = c.createLinearGradient(0, h, 0, 0);
      grad.addColorStop(0, 'rgba(255,106,43,.95)'); grad.addColorStop(.55, 'rgba(236,232,225,.55)'); grad.addColorStop(1, 'rgba(236,232,225,0)');
      c.fillStyle = grad;
      for (let i = 0; i < bars; i++) {
        const v = engine.freq[Math.floor(Math.pow(i / bars, 2) * 380) + 1] / 255;
        const bh = Math.max(2, v * h);
        c.fillRect(i * (bw + gap), h - bh, bw, bh);
      }
    }
    drawWaves(e) {
      if (!this.waves || reduce) return;
      const [c, w, h] = this.fit(this.waves);
      this.phase = (this.phase + 0.012 + e * 0.02) % 1;
      const scene = this.root.querySelector('.room-scene.is-active') || this.root;
      scene.querySelectorAll('.hotspot[aria-pressed="true"]').forEach((hs) => {
        const x = parseFloat(hs.style.left) / 100 * w, y = parseFloat(hs.style.top) / 100 * h;
        for (let k = 0; k < 4; k++) {
          const p = (this.phase + k / 4) % 1;
          const r = 12 + p * Math.max(w, h) * 0.32 * (0.6 + e * 0.6);
          c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
          c.strokeStyle = `rgba(255,138,76,${(1 - p) * (0.25 + e * 0.6)})`;
          c.lineWidth = 1 + (1 - p) * 2.5 * e;
          c.stroke();
        }
      });
    }
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) engine.stop(); });

  window.SoundLab = { Lab, engine, PRESETS };
})();
