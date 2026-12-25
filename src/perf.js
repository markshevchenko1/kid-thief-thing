// ===== PERFORMANCE: keep the iPad smooth =====
// A person is about 60 filled and outlined shapes. Drawing everyone from scratch every frame made the iPad stutter, so in a level
// each person (except the thief) is painted into their own small picture, and that picture is only repainted when the pose changes.
const POSE = { walk: 12, idle: 4, dirs: 24, hw: 37, up: 78, down: 11, max: 3, left: 0 }; // walk frames per stride, idle repaints per second, facing directions, picture size, repaints per frame (`left`: still allowed in this one)
function drawActor(e, look, x, y, t, face, s, moving, extra, ek = '') { // same as drawPerson; e owns the picture, ek names whatever `extra` draws
  if (!onScreen(x, y, 95)) return;
  const sp = look.fast ? 16 : 12, cyc = 6.283 / sp, fr = moving ? Math.floor(t / cyc * POSE.walk) : Math.floor(t * POSE.idle), pose = moving ? fr % POSE.walk : -1 - fr;
  const dir = Math.round(face / 6.283 * POSE.dirs), k = Math.min(4.5, ZOOM * DPR), w = Math.ceil(POSE.hw * 2 * s * k), h = Math.ceil((POSE.up + POSE.down) * s * k);
  let S = e.spr; if (!S) { S = e.spr = { cv: document.createElement('canvas') }; S.c = S.cv.getContext('2d'); }
  const must = S.look !== look || S.ek !== ek || S.w !== w || S.h !== h; // a small change of pose may wait two frames, so that a crowd is never repainted all at once
  if (must || ((S.pose !== pose || S.dir !== dir) && (POSE.left > 0 || ++S.late > 2))) {
    POSE.left--; S.late = 0;
    if (S.w !== w || S.h !== h) { S.cv.width = S.w = w; S.cv.height = S.h = h; } else { S.c.setTransform(1, 0, 0, 1, 0, 0); S.c.clearRect(0, 0, w, h); }
    S.pose = pose; S.dir = dir; S.look = look; S.ek = ek; S.c.setTransform(k, 0, 0, k, POSE.hw * s * k, POSE.up * s * k);
    drawPerson(S.c, look, 0, 0, moving ? (fr + .5) / POSE.walk * cyc : (fr + .5) / POSE.idle, dir / POSE.dirs * 6.283, s, moving, extra);
  }
  ctx.drawImage(S.cv, x - POSE.hw * s, y - POSE.up * s, w / k, h / k);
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
  watch(dt) {
    if (this.done || G.intro || G.over) { this.n = this.acc = 0; return; } this.acc += dt; this.n++; if (this.acc < 1.5) return;
    const fps = this.n / this.acc; this.n = this.acc = 0;
    if (this.wait > 0) { if (--this.wait === 0 && fps < this.base * 1.1) { this.i--; this.done = true; PCAP = this.caps[this.i]; resize(); } return; }
    this.slow = fps < 50 ? this.slow + 1 : 0;
    if (this.slow >= 2) { this.slow = 0; if (this.i < this.caps.length - 1 && this.caps[this.i + 1] < DPR) { this.i++; this.base = fps; this.wait = 2; PCAP = this.caps[this.i]; resize(); } else this.done = true; }
  },
};
