// ===== PERFORMANCE: keep the iPad smooth =====
// A person is about 60 filled and outlined shapes, and painting into a side picture is one of the slowest things an iPad canvas can do. A
// chase has everybody running at once, so finished pictures are kept, one per step and direction, and shared by everyone with the same
// `look` object (officers in the same uniform). Once somebody's steps are there, a frame only copies pictures. All pictures are the same
// size and are made while the level loads: making or resizing a canvas in the middle of a chase is a hitch of its own.
const POSE = { walk: 8, run: 10, idle: 4, rate: 2.6, dirs: 16, hw: 37, up: 78, down: 11, big: 1.25, k: 3, max: 1, left: 0, cap: 200, all: [], n: 0, tick: 0, W: 0, H: 0, by: new WeakMap() }; // steps per stride walking and running, idle pictures and how many a second, directions, picture box, biggest size, sharpness, repaints per frame (`left`: still allowed in this one), pictures kept
function warmPeople() { // while the level loads: every picture canvas, once, at a size that fits anyone
  const k = Math.min(POSE.k, ZOOM * DPR), W = Math.ceil(POSE.hw * 2 * POSE.big * k), H = Math.ceil((POSE.up + POSE.down) * POSE.big * k); if (W === POSE.W && H === POSE.H && POSE.all.length) return; POSE.W = W; POSE.H = H; POSE.by = new WeakMap();
  while (POSE.all.length < POSE.cap) { const cv = document.createElement('canvas'); POSE.all.push({ cv, c: cv.getContext('2d'), at: 0 }); } for (const F of POSE.all) { F.cv.width = W; F.cv.height = H; F.own = null; F.at = 0; F.c.clearRect(0, 0, 1, 1); }
}
function drawActor(e, look, x, y, t, face, s, moving, extra, ek = '') { // same as drawPerson; e remembers the direction, ek names whatever `extra` draws
  if (!onScreen(x, y, 95)) return; if (!POSE.W) warmPeople();
  if (moving === !!e.moving) { const q = strideOf(e, look, s); if (moving) [t, moving] = q; } // a kid stamping on the spot covers no ground and keeps the clock
  const cyc = 6.28319 / (look.fast ? 16 : 12), N = moving === 'run' ? POSE.run : POSE.walk, n = Math.floor(moving ? t / cyc * N : t * POSE.rate), blink = !moving && n % 23 === 5, fr = moving ? (n % N + N) % N : blink ? POSE.idle : (n % POSE.idle + POSE.idle) % POSE.idle;
  const S = e.spr || (e.spr = { dir: 99, cur: null, late: 0 }), f = face / 6.283 * POSE.dirs, turn = f - S.dir - Math.round((f - S.dir) / POSE.dirs) * POSE.dirs; if (S.dir === 99 || Math.abs(turn) > .8) S.dir = ((Math.round(f) % POSE.dirs) + POSE.dirs) % POSE.dirs; // turns only when it is clear, so nobody flickers between two directions
  let own = POSE.by.get(look); if (!own) POSE.by.set(look, own = {}); const set = ek + '|' + s, key = set + (moving ? moving === 'run' ? 'r' : 'w' : 'i') + fr + '.' + S.dir, k = Math.min(POSE.k, POSE.W / (POSE.hw * 2 * s)), w = Math.min(POSE.W, Math.ceil(POSE.hw * 2 * s * k)), h = Math.min(POSE.H, Math.ceil((POSE.up + POSE.down) * s * k));
  const good = F => F && F.own === own, was = S.cur && good(S.cur) && S.cur.set === set ? S.cur : null; let F = own[key]; if (F && (F.own !== own || F.key !== key)) F = null; // somebody else has that picture by now
  if (!F && (POSE.left > 0 || !was || ++S.late > 2)) { // a new pose may wait two frames, so that a crowd is never painted all at once
    POSE.left--; S.late = 0; for (const q of POSE.all) if (!F || q.at < F.at) F = q; own[key] = F; F.own = own; F.key = key; F.set = set; F.w = w; F.h = h; POSE.n++; // the one that has been unused the longest
    F.c.setTransform(1, 0, 0, 1, 0, 0); F.c.clearRect(0, 0, POSE.W, POSE.H); F.c.setTransform(k, 0, 0, k, POSE.hw * s * k, POSE.up * s * k); F.c.globalAlpha = 1;
    drawPerson(F.c, look, 0, 0, moving ? (fr + .5) / N * cyc : blink ? 2.24 : 4 + (fr + .5) / POSE.rate, S.dir / POSE.dirs * 6.283, s, moving, extra);
  }
  F = S.cur = F || was; F.at = ++POSE.tick; ctx.drawImage(F.cv, 0, 0, F.w, F.h, x - POSE.hw * s, y - POSE.up * s, F.w / k, F.h / k);
}
function warmPlants() { // paint every leaf picture while the level loads, not the first time it scrolls into view
  if (!G.plants || !G.plants.length) return; const c = document.createElement('canvas').getContext('2d'), k = Math.min(3, G.pr.scale); for (const P of G.plants) drawPlant(c, P, 0, k);
}
// Only touch the page when something changed: writing the same text again still makes Safari lay the page out again.
const setTxt = (e, v) => { v = String(v); if (e._t !== v) { e._t = v; e.textContent = v; } };
const setHtm = (e, v) => { if (e._ht !== v) { e._ht = v; e.innerHTML = v; } };
const setCls = (e, v) => { if (e.className !== v) e.className = v; };
const setSty = (e, k, v) => { const m = e._s || (e._s = {}); if (m[k] !== v) { m[k] = v; k[0] === '-' ? e.style.setProperty(k, v) : (e.style[k] = v); } };
// If a device still can't keep up, draw the level a little less sharp. If that doesn't help (low power mode caps the speed), go back to sharp.
const PERF = {
  caps: [9, 1.6, 1.25], i: 0, n: 0, acc: 0, slow: 0, wait: 0, base: 0, done: false,
  meter(ms) { const e = $('fps'); if (!SAVE.fps) return setCls(e, ''); setCls(e, 'on'); this.fa = (this.fa || 0) + ms; this.fn = (this.fn || 0) + 1; this.fm = Math.max(this.fm || 0, ms); if (this.fa < 1000) return; setTxt(e, `${Math.round(this.fn / this.fa * 1000)} FPS  SLOWEST ${Math.round(this.fm)} MS`); this.fa = this.fn = this.fm = 0; }, // Settings > Graphics > Show FPS
  // Some devices only ever draw 30 times a second (Low Power Mode on an iPad). That is a limit, not a slow game: giving up sharpness or light
  // doesn't help, and changing the canvas size in the middle of a job is itself a stutter. The quiet screens between jobs show what the device can do.
  top: 60, quiet: [],
  idle(ms) { if (document.hidden || ms > 200) return; const q = this.quiet; q.push(ms); if (q.length < 60) return; const m = q.sort((a, b) => a - b)[30]; q.length = 0; this.top = m > 28 && m < 39 ? 30 : 60; },
  watch(dt) {
    if (this.done || !SHADE.auto() || G.intro || G.over) { this.n = this.acc = 0; return; } this.acc += dt; this.n++; if (this.acc < 1) return;
    const fps = this.n / this.acc; this.n = this.acc = 0;
    if (this.wait > 0) { if (--this.wait === 0 && fps < this.base * 1.1) { this.i--; this.done = true; PCAP = this.caps[this.i]; resize(); } return; }
    this.slow = fps < this.top * .83 ? this.slow + 1 : 0;
    if (this.slow >= 2) { this.slow = 0; if (this.i < this.caps.length - 1 && this.caps[this.i + 1] < DPR) { this.i++; this.base = fps; this.wait = 2; PCAP = this.caps[this.i]; resize(); } else this.done = true; }
  },
};
// Restart a short CSS-like flash without making the page measure itself first (that cost a frame at every snatch).
const flashBg = (e, from, ms) => { if (e._fl) e._fl.cancel(); e._fl = e.animate ? e.animate([{ background: from, color: '#07090f' }, {}], { duration: ms, easing: 'ease-out' }) : null; };
