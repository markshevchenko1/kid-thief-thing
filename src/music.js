// ===== MUSIC =====
// SYN works out metal hits, cloth, engines and other sound effects in code, once, and plays those recordings back. MUSIC is the score: real strings,
// brass and drums (SCORE), put together note by note while you play, so it follows what happens. Four moods, one channel each:
//  menu: slow chords and a piano · sneak: a clock and one held note · sus: the strings start and tighten · chase: strings, war drums, low brass
const musicVol = v => .85 * Math.pow(v / 100, 1.3); // the slider in the settings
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
    thunder: [3.8, sr => { const f = flt(sr), g = flt(sr), roll = [[0, 1], [.17, .7], [.52, .85], [.98, .55], [1.55, .42], [2.2, .25]]; return t => { let e = 0; for (const [a, v] of roll) if (t > a) e += v * Math.min(1, (t - a) * 45) * exp(-(t - a) * 4.2); return tanh(f.run(nz(), 170 + 1100 * exp(-t * 1.7), .7) * 4.5 * e + (g.run(nz(), 1500, .6), g.hp) * .55 * exp(-t * 15)) * Math.min(1, (3.8 - t) * 1.6); }; }],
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

// ---------- the score ----------
// A thriller film score, not a song: a clock, a held low note, short hard strokes of low strings, war drums and low brass. No beat to nod along to.
// The instruments are recordings (audio/music-*.mp3, made by tools/voices/score.py): name: [[recording, the note it was played on], ...].
const BANK = { spic: [['spicA', 40], ['spicB', 47], ['spicC', 52]], low: [['lowA', 28], ['lowB', 33]], str: [['strA', 40], ['strB', 47], ['strC', 54]], trem: [['trem', 64]], braam: [['braam', 28]], horn: [['horn', 52]], pno: [['pnoA', 28], ['pnoB', 52]], chug: [['chug', 40]], taiko: [['taiko', 40]], tom: [['tom', 43]], timp: [['timp', 40]], roll: [['roll', 40]], cym: [['cym', 40]] };
const STAND_IN = { spic: ['bass', 28, .6], low: ['sub', 28, .7], str: ['sub', 28, .3], braam: ['brass', 28, 1], horn: ['brass', 40, .4], pno: ['glass', 64, .5], chug: ['grit', 40, .5], taiko: ['thud', 40, 1.2], tom: ['thud', 36, .8], timp: ['pulse', 40, .8] }; // made in code, for the first seconds or without a connection
const TUNE = { // 16 steps a bar, one character a step: half notes above the low E of the cellos, . = rest
  ost: ['0001000300010006', '0003000600050003', '0000100030001010', '0070006000300010', '0c00b000a0006000', '0011003300110066'], hit: '0..3..6...a..d..', hunt: ['0...0.3.0..0.1..', '0..0..1.0..0..6.'],
  drum: { drive: 'X..x..x...x..x..', hunt: 'X..xx.x.X..x.xx.', climb: 'X.....x.X.....xx', grip: 'X.........x.....' }, acts: ['drive', 'hunt', 'climb', 'grip'], horn: [52, 53, 52, 55, 52, 53, 58, 57], climb: [0, 0, 1, 1, 3, 3, 4, 6],
  menu: [[40, 47, 55], [36, 48, 55], [45, 48, 52], [35, 47, 54]], pno: { 0: 64, 22: 71, 28: 67, 64: 60, 86: 67, 92: 66 },
  luck(a, b) { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }, // the same step always rolls the same number
};
const SCORE = { // the recordings, unpacked one at a time while the menu is up
  b: {}, busy: false,
  async load() { if (this.busy || this.done) return; this.busy = true; try { if (await VOX.load('music')) { for (const n of Object.keys(VOX_DATA.music.i)) if (!this.b[n]) { this.b[n] = await VOX.clip('music', n); VOX.bufs.delete('music|' + n); } this.done = true; VOX_DATA.music.b = null; VOX.raw.music = null; } } catch (e) { } if (!this.done) setTimeout(() => { this.busy = false; }, 15000); },
};
const MUSIC = {
  ac: null, out: null, mood: 'menu', step: 0, next: 0, hold: 0, seed: 1, grp: null, long: [], bpm: { menu: 66, sneak: 80, sus: 132, chase: 132 },
  wire(ac) { // each mood has its own channel (grp) -> muffler (when you hide) -> room for the radio -> volume -> limiter
    this.ac = ac; const G1 = v => { const g = ac.createGain(); g.gain.value = v; return g; };
    this.lp = ac.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 12000; this.lp.Q.value = .5; this.dk = G1(1); this.out = G1(0);
    const lo = ac.createBiquadFilter(), hi = ac.createBiquadFilter(); lo.type = 'lowshelf'; lo.frequency.value = 130; lo.gain.value = -3; hi.type = 'highshelf'; hi.frequency.value = 2200; hi.gain.value = 3; this.lp.connect(lo); lo.connect(hi); hi.connect(this.dk); // an iPad speaker has no deep bass, so the weight sits in the middle
    this.dk.connect(this.out); this.out.connect(master(ac));
    this.far = G1(1); const d = ac.createDelay(1), f = ac.createBiquadFilter(), fb = G1(.46), pre = ac.createBiquadFilter(); d.delayTime.value = .3125; f.type = pre.type = 'lowpass'; f.frequency.value = 1500; pre.frequency.value = 2600; // a dark echo: whatever goes in here sounds far away
    this.far.connect(pre); pre.connect(d); d.connect(f); f.connect(fb); fb.connect(d); f.connect(this.lp); pre.connect(this.lp); this.grp = null; this.long = []; this.channel(0);
  },
  channel(t) { // a clean channel for a new mood
    const ac = this.ac, g = this.grp = ac.createGain(), b = this.bs = ac.createGain(), f = this.bf = ac.createBiquadFilter(), e = this.snd = ac.createGain(); f.type = 'lowpass'; f.Q.value = 1; f.frequency.value = 9000; b.connect(f); f.connect(g); g.connect(this.lp); e.connect(this.far);
  },
  shift(m, t) { // the old mood fades under the new one, so changes never click. A chase cuts in hard, everything else slides
    const old = this.grp, oe = this.snd, was = this.mood, k = m === 'chase' ? .035 : was === 'chase' ? .55 : .7; for (const n of [old, oe]) { n.gain.setValueAtTime(1, t); n.gain.setTargetAtTime(0, t, k); }
    for (const s of this.long) try { s.stop(t + k * 7); } catch (e) { } this.long = []; setTimeout(() => { old.disconnect(); oe.disconnect(); }, (t - this.ac.currentTime + k * 8) * 1000);
    this.channel(t); this.mood = m; if (m === 'chase') this.seed++; if (was === 'chase' && m !== 'chase') { this.play1('braam', 28, t, .16); this.play1('timp', 40, t, .4); } // the air goes out of it
  },
  hit(n, t, v, rate = 1, dur = 0, out = this.grp) { SYN.play(this.ac, out, n, t, v, rate, dur); },
  play1(n, m, t, v, dur = 0, out = this.grp) { // one note of an instrument: the closest recording, moved to the right pitch
    let best = null; for (const [r, root] of BANK[n]) if (SCORE.b[r] && (!best || Math.abs(m - root) < Math.abs(m - best[1]))) best = [SCORE.b[r], root]; if (!best) { const F = STAND_IN[n]; if (F) this.hit(F[0], t, v * F[2], semi(m - F[1]), 0, out); return 0; }
    const ac = this.ac, s = ac.createBufferSource(), g = ac.createGain(), rate = semi(m - best[1]), len = best[0].len / rate; s.buffer = best[0].b; s.playbackRate.value = rate; g.gain.setValueAtTime(v, t); if (dur && dur < len) { g.gain.setValueAtTime(v, t + dur * .75); g.gain.linearRampToValueAtTime(0, t + dur); }
    s.connect(g); g.connect(out); s.kt = g; s.onended = SYN.off; s.start(t, best[0].at, dur && dur < len ? (dur + .02) * rate : best[0].len); if (len > 2) { this.long.push(s); if (this.long.length > 48) this.long.splice(0, 24); } return len;
  },
  into(n, t, v) { const r = SCORE.b[BANK[n][0][0]]; if (r) { const at = Math.max(this.ac.currentTime, t - r.len); this.play1(n, 40, at, v); } }, // something that grows and ends exactly at t
  drum(t, v, big) { this.play1('taiko', big ? 38 : 40, t, v); if (big) this.play1('timp', 40, t, v * .5); },
  play(mood, step, t) { // everything that sounds on this 16th note
    const s = step % 16, bar = step >> 4, n16 = 15 / this.bpm[mood], r = TUNE.luck(step, this.seed); this[mood + 'At'](s, bar, t, n16, r);
  },
  menuAt(s, bar, t, n16, r) { // the planning room: slow dark chords, a few piano notes, a clock
    const ch = TUNE.menu[(bar >> 1) % 4], lo = bar % 16, k = (bar % 8) * 16 + s; if (s === 0 && bar % 2 === 0) { ch.forEach((m, i) => this.play1('str', m, t, i ? .17 : .22)); this.play1('low', ch[0] - 12 < 26 ? ch[0] : ch[0] - 12, t, .3); }
    if (s === 0 && bar % 4 === 0) this.play1('timp', 40, t, .16, 0, this.snd); if (TUNE.pno[k]) this.play1('pno', TUNE.pno[k], t, .17); if (s === 0 && bar % 4 === 0) this.play1('pno', ch[0] - 12, t, .24);
    if (s % 4 === 0) this.hit('tick', t, s ? .07 : .11, s % 8 ? .8 : 1); if (lo > 7 && s % 2 === 0) this.play1('spic', ch[0] + (s === 14 ? 1 : 0), t, (s % 8 ? .07 : .12) * (.7 + lo / 24)); if (lo === 12 && s === 0) this.play1('horn', 52, t, .13); if (lo === 14 && s === 0) this.play1('horn', 54, t, .13);
  },
  sneakAt(s, bar, t, n16, r) { // nearly nothing: one held note, a clock, now and then a few strokes that go nowhere
    const b = bar % 16, root = [28, 28, 29, 26][b >> 2]; if (s === 0 && bar % 2 === 0) this.play1('low', root, t, .24); if (s === 0 && b % 4 === 0) this.play1('str', root + 19, t, .09);
    if (s % 4 === 0) this.hit('tick', t, s ? .1 : .16, s % 8 ? .8 : 1); else if (r > .9) this.hit('tick', t, .05, 1.3); if (s === 0 && b % 2) this.play1('timp', 40, t, .13); if (s === 3 && b % 4 === 3) this.play1('timp', 40, t, .08);
    if ((b > 3 && b < 8 || b > 11) && (s === 0 || s === 6 || (s === 10 && b % 2))) this.play1('spic', root + 12 + (s === 10 ? 1 : 0), t, .12 + .04 * r); if ((b === 2 || b === 10) && s === 8) this.play1('pno', b === 2 ? 52 : 53, t, .14, 0, this.snd); if (b === 13 && s === 0) this.play1('trem', 64, t, .045); if (b === 9 && s === 0) this.play1('braam', 28, t, .05, 0, this.snd);
  },
  susAt(s, bar, t, n16, r) { // 8 bars that keep tightening, over and over
    const b = bar % 8, up = b / 7; if (s === 0 && b % 4 === 0) { this.play1('low', 28, t, .3); this.play1('str', 40, t, .14); } if (s === 0 && b % 3 === 1) this.play1('trem', b > 5 ? 65 : 64, t, .05 + up * .07); if (s === 0 && b === 7) this.into('cym', t + n16 * 16, .16);
    if (s % 4 === 0 || b > 3 && s % 2 === 0) this.hit('tick', t, (s % 4 ? .09 : .2) * (.8 + up * .4)); if (s === 0) this.play1('timp', 40, t, .28 + up * .1); if (s === 3) this.play1('timp', 40, t, .16); if (b > 3 && s === 10) this.play1('tom', 43, t, .12 + up * .1);
    if (b > 5 ? true : b > 2 ? s % 2 === 0 : s % 4 === 0) this.play1('spic', 40 + (s === 14 ? 1 : s === 6 && b > 3 ? 3 : 0), t, (s % 4 ? .13 : .24) * (.75 + up * .6), 0, this.bs); if (bar && b === 0 && s === 0) this.drum(t, .4, true);
  },
  chaseAt(s, bar, t, n16, r) {
    if (!bar) { // the moment they see you: everything at once, then the strings run up into the hunt
      if (s === 0) { this.play1('braam', 28, t, .62); this.drum(t, .75, true); this.play1('trem', 65, t, .2); this.into('cym', t + n16 * 16, .3); } if (s === 3 || s === 6) this.drum(t, .4); if (s >= 8) this.play1('spic', 40 + [0, 1, 3, 4, 6, 7, 9, 11][s - 8], t, .24 + (s - 8) * .035); if (s >= 12) this.play1('tom', 43 + (s - 12), t, .26 + (s - 12) * .06); return;
    }
    const B = bar - 1, sec = B >> 3, b = B & 7, act = TUNE.acts[(sec + this.seed) % 4], up = act === 'climb' ? TUNE.climb[b] : 0, line = TUNE.ost[(this.seed * 2 + sec + (b > 3 ? 1 : 0)) % TUNE.ost.length], end = b === 7, acc = TUNE.hit[s] !== '.', grip = act === 'grip';
    if (s === 0 && b === 0) { this.drum(t, .8, true); this.play1('braam', 28, t, .5); } else if (s === 0 && (b === 4 || (grip && b % 2 === 0))) this.play1('braam', b === 4 ? 29 : 28, t, grip ? .46 : .36); if (s === 0 && b % 4 === 0) this.play1('low', 28 + up, t, .3);
    if (s === 0 && b === 7) { this.into('cym', t + n16 * 16, .28); this.into('roll', t + n16 * 15, .3); } if (end && s >= 14) return; // half a beat of nothing before it lands
    if (act === 'hunt') { const q = TUNE.hunt[b & 1][s]; if (q !== '.') { this.play1('spic', 40 + parseInt(q, 16), t, .42, 0, this.bs); this.play1('chug', 40 + parseInt(q, 16), t, .2); } if (s === 0 && b % 2 === 0) { this.play1('horn', TUNE.horn[(b >> 1) + (sec & 1) * 4], t, .3); this.play1('horn', TUNE.horn[(b >> 1) + (sec & 1) * 4] - 12, t, .22); } }
    else { const q = line[s]; if (q !== '.') this.play1('spic', 40 + up + parseInt(q, 16), t, (acc ? .44 : .23) * (grip ? .6 : 1) * (.92 + r * .16), 0, this.bs); if (acc && b > 3 && !grip) { this.play1('chug', 40 + up, t, .26); this.play1('spic', 52 + up, t, .2, 0, this.bs); } }
    const D = TUNE.drum[act][s]; if (D === 'X') this.drum(t, .62, s === 0); else if (D === 'x') this.drum(t, .36 + r * .08); if ((b & 3) === 3 && s > 9) this.play1('tom', 43 + (15 - s) * .7, t, .16 + (s - 9) * .035); else if (!grip && s % 4 === 2) this.play1('tom', 46, t, .1 + r * .05);
    if (s % 4 === 0 || grip && s % 2 === 0) this.hit('tick', t, .16); if (s === 0 && (act === 'climb' ? b % 3 === 0 : b === 5)) this.play1('trem', 64 + up, t, act === 'climb' ? .1 + b * .015 : .1);
  },
  want() { // which mood fits right now
    if (!G || !running || G.over || UI.cur === 'scene') return 'menu';
    if (!G.intro && (G.alertT > 0 && !G.p.hidden || G.cops.some(c => c.state === 'chase' && !c.decoy && !(c.enterDelay > 0)))) return 'chase';
    if (G.backupT >= 0 || G.cops.some(c => (c.state === 'sus' || c.state === 'invest' || c.state === 'bsearch') && !(c.enterDelay > 0)) || (G.dog && G.dog.state === 'track')) return 'sus';
    return 'sneak';
  },
  tick() { // runs 20 times a second and books the next notes a moment ahead, so a slow frame never makes the music stumble
    const ac = SFX.ac; if (!ac || ac.state !== 'running') return; if (this.ac !== ac) this.wire(ac); SYN.warm(ac); SCORE.load();
    const now = ac.currentTime, on = SAVE.volMusic > 0, paused = G && running && HUD.paused, hid = G && running && G.p.hidden;
    this.out.gain.setTargetAtTime(on ? musicVol(SAVE.volMusic) * (paused ? .3 : 1) : 0, now, .08); this.lp.frequency.setTargetAtTime(hid || paused ? 650 : 12000, now, .12);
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
  sample(ac, moods, vol = .5) { // plays a list of [mood, seconds] into any audio context. The tests measure levels with it
    const keep = Object.assign({}, this); this.wire(ac); this.out.gain.value = vol; this.mood = moods[0][0]; let t = .05, end = 0, first = true;
    for (const [m, sec] of moods) { if (!first) this.shift(m, t); first = false; this.mood = m; end = t + sec; for (let i = 0; t < end - .001; i++, t += 15 / this.bpm[m]) this.play(m, i, t); } Object.assign(this, keep);
  },
};
setInterval(() => { try { MUSIC.tick(); SFX.live(); VOX.live(); } catch (e) { console.error(e); } }, 50);
for (const ev of ['pointerup', 'click', 'keydown']) addEventListener(ev, () => { if (!SFX.ac || SFX.ac.state !== 'running') SFX.init(); }, true); // browsers only allow sound after a tap
document.addEventListener('visibilitychange', () => { const a = SFX.ac; if (!a) return; try { document.hidden ? a.suspend() : a.resume(); } catch (e) { } });
