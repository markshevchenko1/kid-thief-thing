// ===== MUSIC =====
// Every sound is made by this code, there are no sound files. SYN works out drums, bass and metal hits once as short recordings and plays
// those back, so one note is only two audio nodes and even the loudest chase stays cheap on the iPad. MUSIC plays four moods with them:
//  menu: the planning room, slow and dark · sneak: nearly empty, one low pulse · sus: the pulse doubles, something rises · chase: industrial, 144 bpm
const MUSIC_VOL = { low: .26, medium: .5, high: .85 };
const hz = m => 440 * Math.pow(2, (m - 69) / 12), semi = n => Math.pow(2, n / 12);
const OUTS = new WeakMap();
function master(ac) { // everything leaves through here: a limiter, then a soft ceiling. Nothing can get above -1 dB, so it never clips or hurts
  let m = OUTS.get(ac); if (m) return m; const c = ac.createDynamicsCompressor(), w = ac.createWaveShaper(), n = 1025, k = new Float32Array(n);
  c.threshold.value = -9; c.knee.value = 6; c.ratio.value = 12; c.attack.value = .003; c.release.value = .14;
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, a = Math.abs(x); k[i] = Math.sign(x) * (a < .55 ? a : .55 + .3 * Math.tanh((a - .55) / .3)); } w.curve = k;
  m = ac.createGain(); m.gain.value = .8; const h = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 38; m.connect(h); h.connect(c); // rumble nobody hears only eats headroom
  c.connect(w); w.connect(ac.destination); OUTS.set(ac, m); return m;
}

// ---------- the sound maker ----------
const SOUNDS = (() => {
  const nz = (() => { let s = 92821; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return s / 2147483648; }; })(); // fast noise, -1 to 1
  const sawOsc = sr => { let p = Math.abs(nz()); return f => { const d = f / sr; p += d; if (p >= 1) p -= 1; let v = 2 * p - 1; if (p < d) { const x = p / d; v -= x + x - x * x - 1; } else if (p > 1 - d) { const x = (p - 1) / d; v -= x * x + x + x + 1; } return v; }; };
  const flt = sr => { let a = 0, b = 0; const o = { lp: 0, bp: 0, hp: 0, run(x, f, q) { const g = Math.tan(Math.PI * Math.min(.45, f / sr)), k = 1 / q, h = (x - (g + k) * a - b) / (1 + g * (g + k)), m = g * h + a, l = g * m + b; a = g * h + m; b = g * m + l; o.hp = h; o.bp = m; return o.lp = l; } }; return o; };
  const sine = sr => { let p = 0; return f => Math.sin(6.28318 * (p += f / sr)); };
  const partials = (list, f, sr) => { // a struck piece of metal: each [pitch, loudness, how fast it dies] rings by itself
    const q = list.map(([r, a, d]) => { const w = 6.28318 * f * r / sr, k = Math.exp(-d / sr); return [2 * k * Math.cos(w), k * k, 0, -a / k * Math.sin(w)]; });
    return () => { let v = 0; for (const p of q) { const y = p[0] * p[2] - p[1] * p[3]; p[3] = p[2]; p[2] = y; v += y; } return v; };
  };
  const HATS = [205.3, 304.4, 369.6, 522.7, 540, 800], metal = t => { let v = 0; for (const f of HATS) v += (f * 1.6 * t) % 1 < .5 ? 1 : -1; return v / 6; };
  const { exp, tanh, abs } = Math;
  return { // name: [seconds, sr => (t, i) => sample]. Every one is levelled to the same peak afterwards
    kick: [.34, sr => { const o = sine(sr); return t => tanh(o(47 + 160 * exp(-t * 36) + 900 * exp(-t * 260)) * 3.4 * exp(-t * 8.5)) + nz() * .5 * exp(-t * 420); }],
    snare: [.34, sr => { const f = flt(sr), g = flt(sr), o = sine(sr); return t => tanh((f.run(nz(), 1900, .6), f.bp) * 3.2 * exp(-t * 17) + g.run(nz(), 3800, .7) * .55 * (t < .19 ? 1 : exp(-(t - .19) * 40)) * exp(-t * 4) + o(186 + 150 * exp(-t * 60)) * 1.5 * exp(-t * 21)); }],
    hat: [.07, sr => { const f = flt(sr); return t => (f.run(metal(t) + nz() * .5, 7600, .9), f.hp) * exp(-t * 62); }],
    open: [.26, sr => { const f = flt(sr); return t => (f.run(metal(t) + nz() * .45, 6600, .9), f.hp) * exp(-t * 13); }],
    tick: [.035, sr => { const f = flt(sr); return t => (f.run(nz(), 4300, 5), f.bp) * exp(-t * 190); }],
    clank: [.8, sr => { const f = flt(sr), m = partials([[1, 1, 7], [1.51, .8, 9], [2.32, .7, 12], [2.91, .5, 13], [3.77, .45, 18], [5.12, .35, 26], [6.41, .3, 34]], 412, sr); return t => tanh(m() * .9 + (f.run(nz(), 2600, .8), f.bp) * 2.4 * exp(-t * 90)); }],
    slam: [1.5, sr => { const f = flt(sr), a = partials([[1, 1, 5], [1.6, .9, 6], [2.53, .8, 7], [3.7, .6, 9], [5.56, .5, 12], [8.5, .3, 17], [13.1, .2, 24]], 92, sr), b = partials([[1, 1, 30], [1.72, .8, 34], [2.6, .6, 40]], 640, sr); return t => tanh(a() * 1.5 + f.run(nz(), 300 + 3600 * exp(-t * 16), .7) * 1.8 * exp(-t * 11) + (t > .2 ? b() * 1.1 + nz() * .4 * exp(-(t - .2) * 130) : 0) + f.lp * .12 * exp(-t * 2.4)); }],
    boom: [1.8, sr => { const o = sine(sr), f = flt(sr); return t => tanh(o(43 + 96 * exp(-t * 9)) * 3.2 * exp(-t * 2.5) + f.run(nz(), 200 + 4600 * exp(-t * 9), .8) * 2.6 * exp(-t * 4.2)); }],
    crash: [1.5, sr => { const f = flt(sr); return t => (f.run(metal(t) * .6 + nz(), 4600, .7), f.hp) * (exp(-t * 3.1) + exp(-t * 26)); }],
    bass: [.5, sr => { const a = sawOsc(sr), b = sawOsc(sr), c = sawOsc(sr), s = sine(sr), f = flt(sr), g = flt(sr); return t => { const x = f.run((a(40.9) + b(41.2) + c(41.55)) * .5 + s(41.2) * .55, 230 + 2300 * exp(-t * 15), 1.7); return g.run(tanh(x * 3.4), 4200, .7) * exp(-t * 2.4) * Math.min(1, t * 700); }; }],
    grit: [.5, sr => { const a = sawOsc(sr), b = sawOsc(sr), c = sawOsc(sr), f = flt(sr), g = flt(sr); return t => { const x = f.run((a(40.85) + b(41.6)) * .55 + c(82.7) * .5, 700 + 3600 * exp(-t * 10), 2.4); return g.run(tanh(x * 4.6), 5600, .7) * exp(-t * 2.2) * Math.min(1, t * 700); }; }],
    growl: [2.4, sr => { const a = sawOsc(sr), b = sawOsc(sr), c = sawOsc(sr), f = flt(sr), g = flt(sr); let p = 0; return t => { p += (t < .83 ? 2.4 : t < 1.25 ? 4.8 : 9.6) / sr; const l = .5 - .5 * Math.cos(6.28318 * p), x = f.run((a(40.8) + b(41.7) + c(61.6) * .7) * .5, 170 + 2300 * l * l, 2.8); return g.run(tanh(x * 4.2), 4600, .7) * Math.min(1, t * 400); }; }],
    stab: [.5, sr => { const o = [164.8, 165.9, 246.9, 329.6, 349.2, 351].map(q => [q, sawOsc(sr)]), f = flt(sr), g = flt(sr); return t => { let v = 0; for (const [q, s] of o) v += s(q * (1 + .02 * exp(-t * 60))); return (g.run(tanh(f.run(v * .3, 500 + 4700 * exp(-t * 12), 1.3) * 2.2) + nz() * .3 * exp(-t * 200), 170, .7), g.hp) * exp(-t * 6.5); }; }],
    brass: [1.5, sr => { const a = sawOsc(sr), b = sawOsc(sr), c = sawOsc(sr), f = flt(sr); return t => { const v = 1 + .004 * Math.sin(t * 31) * Math.min(1, t * 2), x = f.run((a(82.1 * v) + b(82.7 * v)) * .5 + c(164.8 * v) * .25, 190 + 2900 * (1 - exp(-t * 16)) * exp(-t * 1.5), 1.1); return tanh(x * 1.8) * Math.min(1, t * 32) * exp(-t * 1.1); }; }],
    sub: [2.6, sr => { const o = sine(sr); return t => { const x = o(41.2); return tanh((x + .5 * (2 * x * x - 1) * .7) * 1.7) * Math.min(1, t * 24) * exp(-t * 1.1); }; }],
    pulse: [.6, sr => { const o = sine(sr); return t => { const x = o(44 + 26 * exp(-t * 22)); return tanh((x + .35 * x * x * x) * 5 * exp(-t * 7.5)) * Math.min(1, t * 90); }; }],
    glass: [1.6, sr => { const o = sine(sr), m = sine(sr); return t => o(329.6 + m(329.6 * 2.41) * 330 * exp(-t * 7)) * Math.min(1, t * 160) * exp(-t * 2.6); }],
    heart: [.44, sr => { const a = sine(sr), b = sine(sr), f = flt(sr); return t => f.run(tanh(a(56 + 60 * exp(-t * 34)) * 7 * exp(-t * 19) * Math.min(1, t * 160) + (t > .19 ? b(50 + 50 * exp(-(t - .19) * 34)) * 5 * exp(-(t - .19) * 21) * Math.min(1, (t - .19) * 160) : 0)), 680, .7); }],
    cloth: [.27, sr => { const f = flt(sr), h = (t, a, w) => { const q = (t - a) / w; return q > 0 && q < 1 ? Math.sin(q * 3.1416) ** 2 : 0; }; return t => (f.run(nz(), 900 + 5200 * t, .8), f.bp) * (h(t, 0, .11) * .8 + h(t, .09, .17)); }],
    paper: [.26, sr => { const f = flt(sr); let e = 0; return t => { if (nz() > .985) e = .4 + abs(nz()) * .6; e *= .93; return (f.run(nz() * e, 3300, 1), f.bp) * Math.min(1, t * 60) * exp(-t * 9); }; }],
    count: [.78, sr => { const f = flt(sr), o = sine(sr), b = partials([[1, 1, 34], [1.7, .7, 40]], 900, sr); return t => { const n = Math.min(12, Math.floor(t / .042)), q = t - n * .042, last = t > .56; return (f.run(nz(), 3600, 1.1), f.bp) * (last ? .9 * exp(-(t - .56) * 60) : 1.5 * exp(-q * 150)) + o(150) * (last ? 1 : .5) * exp(-(last ? t - .56 : q) * 60) + (last ? b() * .5 : 0); }; }],
    engine: [1.7, sr => { const f = flt(sr), g = flt(sr); let p = 0; return t => { const rev = Math.sin(Math.min(1, t / 1.1) * 3.1416), r = 27 + 24 * rev; p += r / sr; if (p >= 1) p -= 1; const v = f.run(exp(-p * 7) * 2 - .5 + nz() * .45 * exp(-p * 5), 190 + 420 * rev, 1.1); return g.run(tanh(v * 2.4), 950, .7) * Math.min(1, t * 7) * Math.min(1, (1.7 - t) * 2.4); }; }],
    thud: [.32, sr => { const o = sine(sr), f = flt(sr); return t => tanh(o(46 + 90 * exp(-t * 30)) * 2 * exp(-t * 13) + f.run(nz(), 520, .7) * 1.6 * exp(-t * 26)); }],
    tap: [.06, sr => { const o = sine(sr), f = flt(sr); return t => o(150 + 130 * exp(-t * 90)) * exp(-t * 95) + f.run(nz(), 1700, .8) * .7 * exp(-t * 230); }],
    bark: [.24, sr => { const a = sawOsc(sr), f = flt(sr), g = flt(sr); return t => { const x = a(170 + 230 * exp(-abs(t - .03) * 22)) + nz() * .8; return tanh(((f.run(x, 720, 2.4), f.bp) + (g.run(x, 1550, 2.6), g.bp) * .7) * 2.4) * Math.min(1, t * 90) * exp(-Math.max(0, t - .06) * 21); }; }],
    noise: [1.6, () => () => nz()],
  };
})();
const SYN = {
  sr: 32000, b: {}, todo: Object.keys(SOUNDS),
  get(ac, n) {
    let b = this.b[n]; if (b) return b; const [s, mk] = SOUNDS[n], N = Math.round(s * this.sr), f = mk(this.sr); b = this.b[n] = ac.createBuffer(1, N, this.sr); const d = b.getChannelData(0); let pk = 1e-6;
    for (let i = 0; i < N; i++) { const v = d[i] = f(i / this.sr); if (v > pk) pk = v; else if (-v > pk) pk = -v; }
    const k = .9 / pk, F = n === 'noise' ? 0 : 220; for (let i = 0; i < N; i++) d[i] *= k * (N - i < F ? (N - i) / F : 1); return b; // a short fade at the end, so nothing stops with a click
  },
  warm(ac) { const n = this.todo.pop(); if (n) this.get(ac, n); }, // one per tick while the menu is up, so the first chase never has to wait
  play(ac, out, n, t, v = 1, rate = 1, dur = 0) {
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = this.get(ac, n); if (rate !== 1) s.playbackRate.value = rate; g.gain.setValueAtTime(v, t);
    if (dur) { g.gain.setValueAtTime(v, t + Math.max(dur * .82, dur - .05)); g.gain.linearRampToValueAtTime(0, t + dur); } s.connect(g); g.connect(out); s.kt = g; s.onended = this.off; s.start(t); if (dur) s.stop(t + dur + .01); return s;
  },
  off() { this.kt.disconnect(); },
  hiss(ac, out, t, dur, type, f1, f2, v1, v2, q = 1) { // moving noise: wind, risers, sweeps
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.get(ac, 'noise'); s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(Math.max(.0001, v1), t + Math.min(.03, dur * .2)); g.gain.exponentialRampToValueAtTime(Math.max(.0001, v2), t + dur); g.gain.linearRampToValueAtTime(0, t + dur + .03);
    s.connect(f); f.connect(g); g.connect(out); s.kt = g; s.onended = this.off; s.start(t, Math.random() * 1.4); s.stop(t + dur + .05); return s;
  },
};

// ---------- the tunes ----------
// Bass lines are 16 steps long, one character a step: how many half notes above low E (c = one octave), . = let it ring or rest.
const TUNE = {
  riff: ['0.00.0010.00.036', '00.0c.00.0c.1.30', '0..0..0.1..1..63', '0.0c0.0.1.1c1.6.', '000.0..c000.3.1.', '0.10.0..0.10.6.3'],
  kick: { run: 'x...x...x...x..x', brk: 'x..x..x...x..x..', half: 'x.........x.....', grind: 'x...x..xx...x...' }, snare: { run: '....x.......x...', brk: '....x..o.o..x..o', half: '........x.......', grind: '....x.......x.o.' },
  hat: { run: 'o.x.o.x.o.x.o.x.', brk: 'xoxxoxxoxoxxoxxo', half: 'x.o.x.o.x.o.x.oo', grind: 'xxoxxxoxxxoxxxox' }, stab: ['..x..x..........', '......x..x......', 'x..x..x.........', '..............x.', '................'],
  acts: ['run', 'brk', 'grind', 'half', 'run', 'grind', 'brk', 'half'], up: [0, 0, 3, -2, 0, 1, 3, -4], // each act is 8 bars, moved up or down a few notes
  sneak: [[40, 47, 52, 53], [40, 46, 52, 55], [38, 45, 52, 53], [40, 47, 53, 58]], menu: [[40, 47, 55, 59], [36, 48, 52, 59], [45, 48, 52, 59], [35, 47, 54, 57]],
  luck(a, b) { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }, // the same step always rolls the same number
};
const MUSIC = {
  ac: null, out: null, mood: 'menu', step: 0, next: 0, hold: 0, seed: 1, grp: null, long: [], bpm: { menu: 70, sneak: 72, sus: 144, chase: 144 },
  wire(ac) { // each mood has its own channel (grp) -> muffler (when you hide) -> room for the radio -> volume -> limiter
    this.ac = ac; const G1 = v => { const g = ac.createGain(); g.gain.value = v; return g; };
    this.lp = ac.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 12000; this.lp.Q.value = .5; this.dk = G1(1); this.out = G1(0);
    const lo = ac.createBiquadFilter(), hi = ac.createBiquadFilter(); lo.type = 'lowshelf'; lo.frequency.value = 130; lo.gain.value = -6; hi.type = 'highshelf'; hi.frequency.value = 2200; hi.gain.value = 5; this.lp.connect(lo); lo.connect(hi); hi.connect(this.dk); // an iPad speaker has no deep bass, so the weight sits in the middle
    this.dk.connect(this.out); this.out.connect(master(ac));
    this.far = G1(1); const d = ac.createDelay(1), f = ac.createBiquadFilter(), fb = G1(.46), pre = ac.createBiquadFilter(); d.delayTime.value = .3125; f.type = pre.type = 'lowpass'; f.frequency.value = 1500; pre.frequency.value = 2600; // a dark echo: whatever goes in here sounds far away
    this.far.connect(pre); pre.connect(d); d.connect(f); f.connect(fb); fb.connect(d); f.connect(this.lp); pre.connect(this.lp); this.grp = null; this.long = []; this.channel(0);
  },
  channel(t) { // a clean channel for a new mood
    const ac = this.ac, g = this.grp = ac.createGain(), b = this.bs = ac.createGain(), f = this.bf = ac.createBiquadFilter(), e = this.snd = ac.createGain(); f.type = 'lowpass'; f.Q.value = 1; f.frequency.value = 5200; b.connect(f); f.connect(g); g.connect(this.lp); e.connect(this.far);
  },
  shift(m, t) { // the old mood fades under the new one, so changes never click. A chase cuts in hard, everything else slides
    const old = this.grp, oe = this.snd, was = this.mood, k = m === 'chase' ? .035 : was === 'chase' ? .55 : .7; for (const n of [old, oe]) { n.gain.setValueAtTime(1, t); n.gain.setTargetAtTime(0, t, k); }
    for (const s of this.long) try { s.stop(t + k * 7); } catch (e) { } this.long = []; setTimeout(() => { old.disconnect(); oe.disconnect(); }, (t - this.ac.currentTime + k * 8) * 1000);
    this.channel(t); this.mood = m; if (m === 'chase') this.seed++; if (was === 'chase' && m !== 'chase') { this.hit('boom', t, .3, .8); this.long.push(SYN.hiss(this.ac, this.grp, t, 2.2, 'bandpass', 2400, 160, .16, .002, .7)); } // the air goes out of it
  },
  hit(n, t, v, rate = 1, dur = 0, out = this.grp) { SYN.play(this.ac, out, n, t, v, rate, dur); },
  kick(t, v) { this.hit('kick', t, v); const b = this.bs.gain; b.setTargetAtTime(.38, t, .004); b.setTargetAtTime(1, t + .035, .05); }, // the bass ducks under every kick
  pad(t, notes, dur, v, c1, c2, air = 0) { // one long chord: two slightly out of tune strings a note, through one slow filter
    const ac = this.ac, f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.Q.value = 2; f.frequency.setValueAtTime(c1, t); f.frequency.linearRampToValueAtTime(c2, t + dur * .6); f.frequency.linearRampToValueAtTime(c1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .32); g.gain.setValueAtTime(v, t + dur * .66); g.gain.linearRampToValueAtTime(0, t + dur); f.connect(g); g.connect(this.grp);
    notes.forEach((m, i) => { for (const c of [-6, 7]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = c + i; o.connect(f); o.start(t); o.stop(t + dur + .02); this.long.push(o); o.kt = g; if (!i && c < 0) o.onended = SYN.off; } });
    if (air) this.long.push(SYN.hiss(ac, this.grp, t, dur, 'bandpass', 380, 520, air, air * .7, .8)); if (this.long.length > 48) this.long.splice(0, 24);
  },
  riser(t, dur, v, n = 28) { // noise and a detuned pair of strings climbing until the moment something happens
    const ac = this.ac, f = ac.createBiquadFilter(), g = ac.createGain(); this.long.push(SYN.hiss(ac, this.grp, t, dur, 'bandpass', 300, 6200, v * .03, v, 1.1));
    f.type = 'lowpass'; f.Q.value = 3; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(3400, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * .55, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + .03); f.connect(g); g.connect(this.grp);
    for (const c of [-9, 9]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.detune.value = c; o.frequency.setValueAtTime(hz(n), t); o.frequency.exponentialRampToValueAtTime(hz(n + 24), t + dur); o.connect(f); o.start(t); o.stop(t + dur + .05); this.long.push(o); if (c < 0) { o.kt = g; o.onended = SYN.off; } }
  },
  riff(str, s, t, base, v, n16, snd) { // one bass note, held until the next one in the line
    const ch = str[s]; if (ch === '.') return; let len = 1; while (len < 4 && s + len < 16 && str[s + len] === '.') len++;
    this.hit(snd, t, v, semi(parseInt(ch, 16) + base), n16 * (len > 1 ? len * .86 : .9), this.bs);
  },
  play(mood, step, t) { // everything that sounds on this 16th note
    const s = step % 16, bar = step >> 4, n16 = 15 / this.bpm[mood], r = TUNE.luck(step, this.seed); this[mood + 'At'](s, bar, t, n16, r);
  },
  menuAt(s, bar, t, n16, r) {
    const c = (bar >> 1) % 4, ch = TUNE.menu[c], lo = bar % 16; if (s === 0 && bar % 2 === 0) { this.pad(t, ch, n16 * 32 * 1.35, .046, 330, 1250, .016); this.hit('sub', t, .3, semi(ch[0] - 28 - (ch[0] > 41 ? 12 : 0))); }
    if (s === 10 && bar % 2) this.hit('sub', t, .17, semi(ch[0] - 28 - (ch[0] > 41 ? 12 : 0)), n16 * 5);
    if (s === 0 && bar % 4 === 0) { this.hit('boom', t, .13, .72, 0, this.snd); this.hit('pulse', t, .2); } if (s === 6 && bar % 4 === 3) this.hit('clank', t, .1, .42, 0, this.snd); if (s === 12 && bar % 8 === 5) this.hit('slam', t, .1, .7, 0, this.snd);
    if (lo > 3 && s % 2 === 0 && r < .93) this.hit('bass', t, (s % 8 ? .09 : .14) * (lo > 11 ? 1.25 : 1), semi(ch[0] - 28 - (ch[0] > 41 ? 12 : 0) + (s === 14 ? 12 : 0)), n16 * 1.1, this.bs); // a muted engine under the planning
    if (s === 0 && bar % 8 === 4) { this.bf.frequency.setTargetAtTime(420, t, .1); this.bf.frequency.setTargetAtTime(1400, t + 6, 5); }
    if (lo > 7 && s % 4 === 2) this.hit('tick', t, .1 + .06 * r); const g = { 21: 71, 37: 72, 44: 71, 85: 67, 100: 66, 108: 64 }[(bar % 8) * 16 + s]; if (g) this.hit('glass', t, .085, semi(g - 64), 0, this.snd);
  },
  sneakAt(s, bar, t, n16, r) {
    if (s === 0 && bar % 4 === 0) this.pad(t, TUNE.sneak[(bar >> 2) % 4], n16 * 64 * 1.42, .034, 250, 900, .02);
    if (s === 0) this.hit('pulse', t, .25); if (s === 3) this.hit('pulse', t, .11, .94); if (s === 8 && bar % 2) this.hit('pulse', t, .16, .89);
    if (s % 2 === 0 && r < .86) this.hit('tick', t, s % 8 === 0 ? .17 : .07 + .05 * r, s % 8 === 4 ? .8 : 1); if (r > .965) this.hit('tick', t, .07, 1.3);
    if (bar % 4 === 1 && s === 6) this.hit('clank', t, .085, .5 + .2 * TUNE.luck(bar, this.seed), 0, this.snd); if (bar % 4 === 3 && s === 10) this.hit('boom', t, .1, .6, 0, this.snd);
    if (bar % 8 === 6 && s === 4) this.hit('glass', t, .06, semi(TUNE.luck(bar, 5) < .5 ? 13 : 7), 0, this.snd); if (s === 12 && bar % 4 === 3) this.hit('sub', t, .1, semi(-1), n16 * 6);
  },
  susAt(s, bar, t, n16, r) { // 8 bars that keep tightening, over and over
    const b = bar % 8, up = b / 8; if (s === 0 && b === 0) { this.riser(t, n16 * 126, .085); this.pad(t, [40, 46, 52, 53], n16 * 128 * 1.1, .034, 360, 1900, .014); this.bf.frequency.setValueAtTime(bar ? 1100 : 560, t); this.bf.frequency.linearRampToValueAtTime(3400, t + n16 * 126); if (bar) this.hit('boom', t, .3, .9); }
    if (s === 0) this.kick(t, .34 + up * .12); if (s === 3) this.kick(t, .2); if (b > 3 && (s === 8 || s === 11)) this.kick(t, s === 8 ? .3 : .18);
    if (s % 2 === 0) this.hit('bass', t, .17 + up * .09 + (s ? 0 : .05), semi(s === 14 && b % 2 ? 1 : s === 6 && b > 3 ? 12 : 0), n16 * .85, this.bs); else if (b > 5) this.hit('bass', t, .1, 1, n16 * .8, this.bs);
    this.hit('tick', t, (s % 4 === 0 ? .22 : .1) * (.7 + up * .7)); if (b > 1 && s % 4 === 2) this.hit('hat', t, .06 + up * .06); if (s === 12 && b % 4 === 3) this.hit('clank', t, .1, .75, 0, this.snd);
  },
  chaseAt(s, bar, t, n16, r) {
    if (!bar) { // the hit: everything lands, a hole, then a drum fill into the drop
      if (s === 0) { this.hit('boom', t, .66); this.hit('crash', t, .42); this.hit('grit', t, .5, .5, n16 * 7, this.bs); this.riser(t, n16 * 15.2, .2, 33); this.bf.frequency.setValueAtTime(5200, t); this.bf.frequency.exponentialRampToValueAtTime(420, t + n16 * 6); this.bf.frequency.setValueAtTime(5200, t + n16 * 15.5); }
      if (s === 3 || s === 6) this.hit('stab', t, s === 3 ? .34 : .22, 1, 0, s === 3 ? this.grp : this.snd); if (s === 4 || s === 8 || s === 12) this.kick(t, .5); if (s >= 8 && (s % 2 === 0 || s > 11) && s < 15) this.hit('snare', t, .14 + (s - 8) * .05, 1 + (s - 8) * .015); return;
    }
    const B = bar - 1, sec = B >> 3, b = B & 7, act = TUNE.acts[(sec + (this.seed % 3)) % TUNE.acts.length], up = TUNE.up[sec % TUNE.up.length], line = TUNE.riff[(this.seed * 2 + sec) % TUNE.riff.length], alt = TUNE.riff[(this.seed * 2 + sec + 1) % TUNE.riff.length], roll = b === 7, half = act === 'half';
    if (s === 0 && b === 0) { this.hit('boom', t, .5); this.hit('crash', t, .4); this.bf.frequency.cancelScheduledValues(t); this.bf.frequency.setValueAtTime(half ? 3800 : 5200, t); }
    if (s === 0 && b === 6) { this.riser(t, n16 * 30, .19, 33 + up); this.bf.frequency.setValueAtTime(5200, t); this.bf.frequency.linearRampToValueAtTime(500, t + n16 * 12); this.bf.frequency.exponentialRampToValueAtTime(6000, t + n16 * 29); } // every 8 bars it builds up again
    if (roll && s >= 14) { if (s === 14) this.hit('clank', t, .2, .5, 0, this.snd); return; } // one beat of nothing before it lands
    if (roll ? s % 4 === 0 && s < 8 : TUNE.kick[act][s] === 'x') this.kick(t, half ? .66 : .56); if (b === 3 && s === 14 && !half) this.kick(t, .5);
    if (roll) { if (s < 8 ? s % 2 === 0 : true) this.hit('snare', t, .16 + s * .026, 1 + s * .012); } else { const q = TUNE.snare[act][s]; if (q === 'x') { this.hit('snare', t, half ? .68 : .58, half ? .84 : 1); this.hit('snare', t, .12, 1, 0, this.snd); } else if (q === 'o') this.hit('snare', t, .14 + r * .06, 1.12); }
    if (!roll || s < 8) { const q = TUNE.hat[act][s]; if (act === 'run' && s % 4 === 2) this.hit('open', t, .27, 1, n16 * 1.7); else if (q !== '.') this.hit('hat', t, (q === 'x' ? .27 : .14) * (.8 + r * .4), 1 + (r - .5) * .06); }
    if (half) { if (s === 0) this.hit('growl', t, .46, semi([0, 1, 0, 3, 0, 1, 6, 0][b] + up), n16 * 15.6, this.bs); if (s === 14 && b % 2) this.hit('grit', t, .3, semi(13 + up), n16 * 1.6, this.bs); }
    else this.riff(b % 4 === 3 ? alt : line, s, t, up, act === 'grind' ? .36 : .42, n16, act === 'grind' || b > 3 && act === 'run' ? 'grit' : 'bass');
    if (act === 'grind' && s % 4 === 2) this.hit('grit', t, .15, semi(12 + up + (b & 2 ? 1 : 0)), n16 * .8, this.bs);
    const st = TUNE.stab[(sec + b + this.seed) % TUNE.stab.length]; if (st[s] === 'x' && b % 2 === (half ? 0 : 1)) { this.hit('stab', t, .3, semi(up + (b === 5 ? 1 : 0))); this.hit('stab', t, .1, semi(up + (b === 5 ? 1 : 0)), 0, this.snd); }
    if ((act === 'brk' && (s === 6 || s === 11)) || (half && s === 4) || (act === 'run' && b % 4 === 1 && s === 10)) this.hit('clank', t, .17 + r * .07, act === 'brk' ? .8 + r * .5 : .6); if (b === 4 && s === 0) this.hit('crash', t, .28);
  },
  want() { // which mood fits right now
    if (!G || !running || G.over || UI.cur === 'scene') return 'menu';
    if (!G.intro && (G.alertT > 0 && !G.p.hidden || G.cops.some(c => c.state === 'chase' && !c.decoy && !(c.enterDelay > 0)))) return 'chase';
    if (G.backupT >= 0 || G.cops.some(c => (c.state === 'sus' || c.state === 'invest' || c.state === 'bsearch') && !(c.enterDelay > 0)) || (G.dog && G.dog.state === 'track')) return 'sus';
    return 'sneak';
  },
  tick() { // runs 20 times a second and books the next notes a moment ahead, so a slow frame never makes the music stumble
    const ac = SFX.ac; if (!ac || ac.state !== 'running') return; if (this.ac !== ac) this.wire(ac); SYN.warm(ac);
    const now = ac.currentTime, on = SAVE.music !== false, paused = G && running && HUD.paused, hid = G && running && G.p.hidden;
    this.out.gain.setTargetAtTime(on ? (MUSIC_VOL[SAVE.musicVol] || MUSIC_VOL.medium) * (paused ? .3 : 1) : 0, now, .08); this.lp.frequency.setTargetAtTime(hid || paused ? 650 : 12000, now, .12);
    if (!on) { this.next = 0; return; }
    const w = this.want(); if (w === 'chase') this.hold = now + 2; const m = this.mood === 'chase' && now < this.hold && G && running && !G.over ? 'chase' : w;
    if (this.next < now) this.next = now + .06; // first note, or back from a pause
    if (m === 'chase' && this.mood !== m) { this.next = now + .02; this.step = 0; this.shift(m, this.next); } // a chase kicks in at once
    while (this.next < now + .22) {
      if (m !== this.mood && this.step % 4 === 0) { this.shift(m, this.next); this.step = 0; } // the others change on the beat
      this.play(this.mood, this.step, this.next); this.next += 15 / this.bpm[this.mood]; this.step = (this.step + 1) % 16384;
    }
  },
  duck(t, d) { const g = this.dk && this.dk.gain; if (g && this.ac === SFX.ac) { g.setTargetAtTime(.62, t, .06); g.setTargetAtTime(1, t + d, .18); } }, // make room for a voice on the radio
  sample(ac, moods, vol = MUSIC_VOL.medium) { // plays a list of [mood, seconds] into any audio context. The tests measure levels with it
    const keep = Object.assign({}, this); this.wire(ac); this.out.gain.value = vol; this.mood = moods[0][0]; let t = .05, end = 0, first = true;
    for (const [m, sec] of moods) { if (!first) this.shift(m, t); first = false; this.mood = m; end = t + sec; for (let i = 0; t < end - .001; i++, t += 15 / this.bpm[m]) this.play(m, i, t); } Object.assign(this, keep);
  },
};
setInterval(() => { try { MUSIC.tick(); SFX.live(); } catch (e) { console.error(e); } }, 50);
for (const ev of ['pointerup', 'click', 'keydown']) addEventListener(ev, () => { if (!SFX.ac || SFX.ac.state !== 'running') SFX.init(); }, true); // browsers only allow sound after a tap
document.addEventListener('visibilitychange', () => { const a = SFX.ac; if (!a) return; try { document.hidden ? a.suspend() : a.resume(); } catch (e) { } });
