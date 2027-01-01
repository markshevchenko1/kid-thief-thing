// ===== NIGHT: every level is dark, and light cuts holes in the dark =====
// One small see-through picture (the "night layer") holds the darkness. Lamps, torches and police lights rub holes in it and add a
// little colour, then it is laid over the level once per frame. That is a single plain drawImage: no 'multiply', no WebGL, no full-screen
// gradients (those made the iPad stutter). The layer is a bit bigger than the screen, so it can be repainted less often than the screen.
// dark: how black the dark is, amb: its colour, lamp: colour of the wall lamps, n: how many, r: how far they reach.
const NIGHT = {
  park: { dark: .45, amb: [10, 20, 46], lamp: [255, 158, 66], n: 6, r: 170 }, school: { dark: .5, amb: [9, 18, 36], lamp: [206, 238, 226], n: 6, r: 170 }, // sodium outdoors, cold tubes at school
  pool: { dark: .5, amb: [6, 22, 42], lamp: [164, 226, 255], n: 5, r: 165 }, mall: { dark: .53, amb: [16, 12, 42], lamp: [255, 74, 172], n: 6, r: 155, alt: [54, 190, 255] },
  market: { dark: .52, amb: [8, 17, 32], lamp: [216, 238, 255], n: 6, r: 175 }, library: { dark: .5, amb: [20, 14, 26], lamp: [255, 178, 92], n: 6, r: 160 },
  office: { dark: .52, amb: [8, 17, 42], lamp: [170, 208, 255], n: 6, r: 165 }, cinema: { dark: .52, amb: [22, 9, 26], lamp: [255, 58, 52], n: 6, r: 145 },
  station: { dark: .5, amb: [13, 16, 32], lamp: [255, 152, 58], n: 7, r: 165 }, museum: { dark: .54, amb: [12, 14, 32], lamp: [255, 214, 156], n: 5, r: 150 },
  fair: { dark: .52, amb: [16, 12, 42], lamp: [255, 126, 54], n: 6, r: 155, alt: [104, 96, 255] }, airport: { dark: .5, amb: [9, 17, 38], lamp: [186, 216, 255], n: 7, r: 175 },
};
const LQ = { high: { k: .36, every: 1, rays: 34, bloom: true }, normal: { k: .27, every: 2, rays: 26, bloom: false }, low: { k: .2, every: 3, rays: 16, bloom: false } };
const lightQ = () => LQ[SHADE.dead ? { high: 'high', medium: 'normal' }[SHADE.level()] || 'low' : 'low']; // the plain night: shaders off, or a device without WebGL
const DANGER = () => Math.max(G.chasedT || 0, G.alertT > 0 ? .7 : 0);
const GTEX = new Map();
function glowTex(r, g, b) { // a soft round light, painted once per colour
  const key = r << 16 | g << 8 | b; let v = GTEX.get(key); if (v) return v;
  v = document.createElement('canvas'); v.width = v.height = 96; const c = v.getContext('2d'), q = c.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [s, a] of [[0, 1], [.12, .86], [.28, .56], [.48, .27], [.7, .09], [1, 0]]) q.addColorStop(s, `rgba(${r},${g},${b},${a})`); c.fillStyle = q; c.fillRect(0, 0, 96, 96); GTEX.set(key, v); return v;
}
const glow = (c, x, y, r, col, a) => { if (a <= .004) return; c.globalAlpha = Math.min(1, a); c.drawImage(glowTex(...col), x - r, y - r, r * 2, r * 2); };
const reach = (x, y, a, R, past = 9) => { const d = castRay(x, y, a, R); return d < R ? Math.min(R, d + past) : R; }; // light also catches the front of whatever stops it
function lightPoly(x, y, r, dir, half, n, past) { const pts = [[x, y]]; for (let i = 0; i <= n; i++) { const a = dir - half + 2 * half * i / n, d = reach(x, y, a, r, past); pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); } return pts; }
const tracePts = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };

const TORCH_CUT = [[0, .2], [.12, .78], [.45, .86], [.8, .55], [1, .06]], TORCH_TINT = [[0, 0], [.12, .2], [1, .02]], TGRAD = new Map();
function torchFill(c, o, b, col, stops) { // one gradient per colour and reach, kept for good and moved to whoever holds the torch
  const R = Math.round(b.R), key = col + R + stops.length; let g = TGRAD.get(key); if (!g) { g = c.createRadialGradient(0, 0, 6, 0, 0, R); for (const [s, a] of stops) g.addColorStop(s, `rgba(${col},${a})`); if (TGRAD.size > 60) TGRAD.clear(); TGRAD.set(key, g); }
  c.globalAlpha = 1; tracePts(c, b.pts); c.save(); c.translate(o.x, o.y); c.fillStyle = g; c.fill(); c.restore();
}

// ---------- what both nights share (the plain one here and the one in shader.js) ----------
const badLamp = (l, t) => Math.sin(t * 3.1 + l.ph) + Math.sin(t * 7.7 + l.ph * 2) > .5 ? 1 : .08; // the one broken lamp per place
const torchOn = o => !(o.enterDelay > 0 || o.stun > 0 || o.blind > 0);
const policeBeat = t => [0, Math.PI].map(s => Math.pow(Math.max(0, Math.sin(t * 6.6 + s)), 2) * (.9 + .1 * Math.sin(t * 9))); // how bright red and blue are now
function revealed() { // [x, y, reach, strength] of everybody and everything you must be able to see in the dark
  const p = G.p, L = [[p.x, p.y - 14, p.hidden ? 88 : 128, (p.invis > 0 ? .3 : .6) * (1 - .38 * (p.shadeK || 0))]];
  for (const e of G.kids) if (!e.stolen) L.push([e.x, e.y - 16, 58, .5]); for (const e of G.folk || []) L.push([e.x, e.y - 20, 46, .3]); for (const e of G.glints || []) L.push([e.x, e.y, e.r || 40, e.k || .45]); // loot and other things worth finding
  for (const o of G.cops) if (!(o.enterDelay > 0)) L.push([o.x, o.y - 24, 54, .5]); if (G.dog && !(G.dog.wait > 0)) L.push([G.dog.x, G.dog.y - 8, 44, .5]); return L;
}

const FX = {
  ok: true, on: true, res: 2, L: null, n: 0, x: 0, y: 0, w: 0, h: 0, m: 46, g: null,
  init() { this.L = document.createElement('canvas'); this.c = this.L.getContext('2d'); this.vig = document.createElement('canvas'); this.vig.width = this.vig.height = 128; const v = this.vig.getContext('2d'), g = v.createRadialGradient(64, 64, 26, 64, 64, 84); g.addColorStop(0, 'rgba(2,2,8,0)'); g.addColorStop(.6, 'rgba(2,2,8,.3)'); g.addColorStop(1, 'rgba(2,2,8,.78)'); v.fillStyle = g; v.fillRect(0, 0, 128, 128); },
  enabled() { return true; },
  show(on) { if (FXON !== on) { FXON = on; resize(); } SHADE.show(on); },
  level() { // lamps that never move are painted once: `hole` = how much dark they rub out, `tint` = the colour they add
    const N = G.night = NIGHT[G.map.theme] || NIGHT.park, k = .4, mk = () => { const v = document.createElement('canvas'); v.width = Math.ceil(MW * TILE * k); v.height = Math.ceil(MH * TILE * k); const c = v.getContext('2d'); c.scale(k, k); c.globalCompositeOperation = 'lighter'; return c; };
    const H = mk(), T = mk(), L = G.lamps = placeLamps(N); this.g = null;
    for (const l of L) { if (l.dead) continue;
      for (const [c, a, col] of [[H, l.k, [255, 255, 255]], [T, l.k * (l.tk ?? .3), l.col]]) { c.save(); if (l.poly) { tracePts(c, l.poly); c.clip(); } glow(c, l.x, l.y, l.r, col, a); c.restore(); } }
    G.holes = H.canvas; G.tints = T.canvas; paintFixtures(L);
  },
  paint(q, W, H) { // the night layer for what is on screen now
    const c = this.c, k = q.k, t = G.t, p = G.p, N = G.night, [cx, cy, Z] = G.camInfo, vw = VW / Z, vh = VH / Z, off = G.blackT > 0;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    const dk = Math.min(.92, N.dark + (off ? .1 : 0)); c.fillStyle = `rgba(${N.amb},${dk})`; c.fillRect(0, 0, W, H);
    c.setTransform(k, 0, 0, k, -this.x * k, -this.y * k); const seen = (x, y, r) => x + r > this.x && x - r < this.x + this.w && y + r > this.y && y - r < this.y + this.h;
    // ----- rub out the dark -----
    c.globalCompositeOperation = 'destination-out'; const W1 = [255, 255, 255], fl = .965 + Math.sin(t * 9) * .012 + Math.sin(t * 23.7) * .012;
    if (!off) { c.globalAlpha = fl; c.drawImage(G.holes, 0, 0, MW * TILE, MH * TILE); }
    for (const l of G.lamps) if (l.dead && !off && seen(l.x, l.y, l.r)) { l.on = badLamp(l, t); c.save(); tracePts(c, l.poly); c.clip(); glow(c, l.x, l.y, l.r, W1, l.k * l.on); c.restore(); } // one broken lamp per place
    for (const [x, y, r, a] of revealed()) if (seen(x, y, r)) glow(c, x, y, r, W1, a);
    const beams = [];
    for (const o of G.cops) {
      if (!torchOn(o) || !seen(o.x, o.y, G.cop.viewR)) continue;
      const b = torchBeam(o, q.rays); torchFill(c, o, b, '255,255,255', TORCH_CUT); beams.push([o, b]);
    }
    // ----- colour -----
    c.globalCompositeOperation = 'lighter'; if (!off) { c.globalAlpha = fl; c.drawImage(G.tints, 0, 0, MW * TILE, MH * TILE); } for (const l of G.lamps) if (l.dead && l.on > .5 && !off) glow(c, l.x, l.y, l.r * .7, l.col, l.k * .2);
    for (const [o, b] of beams) { const col = b.hot ? '255,64,48' : b.sus ? '255,170,70' : '255,236,190'; torchFill(c, o, b, col, TORCH_TINT); }
    if (G.vanT >= 0 && G.vanArr > 0) { const v = G.van, V = G.vanNow; c.globalCompositeOperation = 'destination-out'; if (V) glow(c, V.x + Math.cos(V.ang) * 34, V.y + Math.sin(V.ang) * 34, 110, W1, .8); glow(c, v.x, v.y, 120, W1, .6 * G.vanArr); c.globalCompositeOperation = 'lighter'; glow(c, v.x, v.y, 130, G.hot ? [255, 50, 40] : [120, 255, 160], .3 * G.vanArr); }
    // police lights: red and blue flashing from the door they came through, and washing over the edges of the screen in a chase
    if (G.policeIn && !G.tut) {
      const [rd, bl] = policeBeat(t), d = G.door, dg = DANGER(), near = clamp(1.15 - dist(p.x, p.y, d.x, d.y) / 900, .25, 1);
      for (const [a, col, s] of [[rd, [255, 26, 40], -1], [bl, [40, 84, 255], 1]]) { glow(c, d.x + s * 16 - d.dx * 20, d.y - d.dy * 20, 330, col, a * (hunted() ? .3 : .62)); glow(c, this.x + this.w * (.5 + s * .56), cy - vh * .1, vw * .5, col, a * (.08 + .12 * dg) * near); }
    }
    const dg = DANGER(); if (dg > 0 && !G.over) { c.globalAlpha = dg * (.05 + .03 * Math.sin(t * 9)); c.fillStyle = '#ff1424'; c.fillRect(this.x, this.y, this.w, this.h); }
    // dark edges, like looking through the eye holes of a mask
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.drawImage(this.vig, cx - vw / 2 - 12, cy - vh / 2 - 12, vw + 24, vh + 24);
    const hw = HEAT.weight(); if (hw > 0) { c.globalAlpha = Math.min(1, hw); c.drawImage(HEAT.pic(), cx - vw * .53, cy - vh * .53, vw * 1.06, vh * 1.06); } // darker still while they are after you
  },
  frame() { // called with the camera already set, after everything in the level is drawn
    if (SHADE.on()) return SHADE.frame();
    const q = lightQ(), [cx, cy, Z] = G.camInfo, m = this.m, w = VW / Z / 2 + m, h = VH / Z / 2 + m, W = Math.ceil(w * 2 * q.k), H = Math.ceil(h * 2 * q.k), plan = !!(G.intro && G.intro.mode === 'plan'); if (plan && Z < ZOOM * .98 && w * 2 * q.k > 900) return;
    const size = this.L.width !== W || this.L.height !== H; if (size) { this.L.width = W; this.L.height = H; }
    if (size || this.g !== G || (this.n = (this.n + 1) % q.every) === 0 || Math.abs(cx - this.x - w) > m * .8 || Math.abs(cy - this.y - h) > m * .8) { this.g = G; this.x = Math.round(cx - w); this.y = Math.round(cy - h); this.w = W / q.k; this.h = H / q.k; this.paint(q, W, H); }
    const c = ctx; c.save(); c.imageSmoothingEnabled = true; c.globalAlpha = 1 - .6 * boltLight(); c.drawImage(this.L, this.x, this.y, this.w, this.h);
    if (q.bloom) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .28; c.drawImage(G.tints, 0, 0, MW * TILE, MH * TILE); }
    c.restore();
  },
};
function torchBeam(c, rays) { // the lit area in front of a cop: worked out once per frame and shared by the light and the edge line
  if (c.beam && c.beam.t === G.t && c.beam.pts.length >= rays) return c.beam;
  const R = G.cop.viewR * G.mods.stealth * (G.blackT > 0 ? .4 : 1) * (c.eatT > 0 ? .6 : 1); return c.beam = { t: G.t, R, pts: lightPoly(c.x, c.y, R, c.face, G.cop.viewA, rays, 7), hot: c.state === 'chase' || !!c.decoy, sus: c.sus > 0 || c.state === 'sus' || c.state === 'invest' || c.state === 'bsearch' };
}

// ---------- lamps: always on something real (a wall, a bench, a screen), so every light has a source ----------
function placeLamps(N) {
  const L = [], g = G.grid, at = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH ? '#' : g[y][x], free = (x, y) => '.,'.includes(at(x, y)), out = OUTDOOR[G.map.theme], spots = [];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const X = x * TILE + 16;
    if (at(x, y) === '#' && free(x, y + 1) && (x === 0 || at(x - 1, y) === '#') && (x === MW - 1 || at(x + 1, y) === '#')) spots.push({ x: X, y: (y + 1) * TILE + 8, fx: X, fy: (y + 1) * TILE - 9, kind: out ? 'post' : 'wall', k: hsh(x, y, 41) });
    if (out && at(x, y) === 't' && free(x, y + 1)) spots.push({ x: X, y: (y + 1) * TILE + 6, fx: x * TILE + 4, fy: y * TILE + 14, kind: 'post', k: hsh(x, y, 42) + .5 });
    if (y === MH - 1 && at(x, y) === '#' && free(x, y - 1) && x % 2) spots.push({ x: X, y: y * TILE - 8, fx: X, fy: y * TILE + 4, kind: 'low', k: hsh(x, y, 43) - .1 });
  }
  const busy = [...(G.cams || []).map(c => [c.x, c.y]), ...(G.vault ? [[G.vault.safe.wx, G.vault.safe.wy]] : []), [G.van.x, G.van.y], [G.door.x, G.door.y]]; spots.sort((a, b) => b.k - a.k);
  for (const gap of [230, 170, 130]) for (const s of spots) { if (L.length >= N.n) break; if (busy.some(b => dist(b[0], b[1], s.fx, s.fy) < 56) || L.some(l => dist(l.x, l.y, s.x, s.y) < gap)) continue; L.push({ ...s, r: N.r, col: N.alt && L.length % 2 ? N.alt : N.lamp, k: .8, ph: L.length * 1.7, poly: lightPoly(s.x, s.y, N.r, 0, Math.PI, 60, 10) }); }
  if (L.length > 3) L[L.length - 1].dead = true;
  const add = (x, y, r, col, k, tk) => L.push({ x, y, r, col, k, tk, kind: '', ph: 0 });
  add(G.door.x - G.door.dx * 20, G.door.y - G.door.dy * 20, 62, [90, 130, 255], .5, .35); if (G.exit2) add(G.exit2.x - G.exit2.dx * 14, G.exit2.y - G.exit2.dy * 14, 74, [70, 255, 140], .5, .3); add(G.van.x - G.van.dx * 14, G.van.y - G.van.dy * 14, 80, [255, 214, 150], .5, .16);
  const th = G.th; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const ch = g[y][x], X = x * TILE + 16, Y = y * TILE + 14, h = hsh(x, y, 44);
    if (ch === 'W') { if (th.W === 'screen') { if (at(x, y + 1) !== 'W') { add(X, Y + 10, 60, [255, 226, 170], .55, .4); if (x % 3 === 0) add(X, Y + 80, 130, [255, 214, 160], .4, .25); } } else if (th.W !== 'tracks' && th.W !== 'belt') { if ((x + y) % 2 === 0) add(X, Y, 52, th.W === 'pool' ? [40, 170, 255] : [60, 140, 220], th.W === 'pool' ? .5 : .3, .42); } else if (th.W === 'tracks' && h < .06) add(X, Y, 60, [255, 40, 40], .3, .4); }
    else if (ch === 'T') { if (th.T === 'exhibit') add(X, Y, 48, [255, 232, 190], .62, .22); else if (th.T === 'kiosk' && h < .5) add(X, Y + 8, 70, h < .25 ? [80, 200, 255] : [255, 90, 200], .4, .4); else if (th.T === 'ride' && h < .22) add(X, Y, 84, h < .11 ? [255, 90, 70] : [110, 120, 255], .45, .4); else if (th.T === 'checkin' && h < .4) add(X, Y, 46, [90, 180, 255], .45, .4); else if (th.T === 'counter' && h < .4) add(X, Y, 54, [255, 190, 90], .5, .3); }
    else if (ch === 't') { if (th.t === 'odesk' && h < .55) add(X, Y, 50, [110, 190, 255], .5, .4); else if (th.t === 'table' && h < .6) add(X + 8, Y - 4, 48, [255, 200, 110], .6, .3); } }
  return L;
}
const TUBES = { school: 1, office: 1, market: 1, pool: 1, airport: 1 };
function paintFixtures(L) { // the lamps themselves, painted into the level picture: tubes, brass picture lights, neon, lit signs, caged bulkheads and lamp posts
  const pr = G.pr, th = G.map.theme, c = pr.cv.getContext('2d'); c.save(); c.setTransform(pr.scale, 0, 0, pr.scale, pr.pad * TILE * pr.scale, pr.pad * TILE * pr.scale); c.lineJoin = c.lineCap = 'round';
  // Clear wall behind the lamps: whatever hung there makes room. All the pieces are copied out first, in one go: a canvas drawn onto itself is copied whole every time, which made the bigger places slow to load.
  const D = DECOR[th], k = pr.scale, clear = new Map(), from = [], bits = document.createElement('canvas');
  if (D && th !== 'mall') for (const l of L) { if (l.kind !== 'wall') continue; const tx = (l.fx - 16) / TILE, ty = Math.floor(l.fy / TILE), row = G.grid[ty + 1] || ''; if (!(tx % 2) || hsh(tx * 3, ty * 5, 91) > D.wn * 1.9) continue; const s = [1, -1].find(d => '.,'.includes(row[tx + d] || '#')); if (s) { clear.set(l, from.length); from.push([tx + s, ty]); } }
  if (from.length) { bits.width = from.length * TILE * k; bits.height = FACE * k; const b = bits.getContext('2d'); from.forEach(([x, y], i) => b.drawImage(pr.cv, (x + pr.pad) * TILE * k, ((y + 1 + pr.pad) * TILE - FACE) * k, TILE * k, FACE * k, i * TILE * k, 0, TILE * k, FACE * k)); }
  L.forEach((l, i) => { if (!l.kind) return; const x = l.fx, y = l.fy - 1, col = `rgb(${l.col})`, hot = l.dead ? '#4c515a' : `rgb(${l.col.map(v => Math.round(v + (255 - v) * .72))})`, halo = (r, a) => { if (!l.dead) glow(c, x, y, r, l.col, a); c.globalAlpha = 1; };
    if (l.kind === 'post') { // a steel post with a flat head
      const h = 34, hx = x + 11; oval(c, 'rgba(0,0,0,.45)', x + 1, y + 10, 5, 2.4); c.fillStyle = lg(c, x - 2, 0, x + 2, 0, '#7b838d', '#454b54', '#1b1e23'); c.fillRect(x - 1.7, y - h + 6, 3.4, h + 3); bit(c, '#2a2d33', x - 3.4, y + 6.6, 6.8, 3.4); bit(c, '#767d86', x - 3.4, y + 6.6, 6.8, .7); bit(c, '#2f343b', x - 1.9, y - 2, 3.8, 5); bit(c, '#a8852c', x - 1.2, y - .6, 2.4, 1.6);
      wire(c, '#454b54', 2.2, x, y - h + 7, x + 1.6, y - h + 3.4, x + 7, y - h + 2.4); poly(c, '#5a616b', hx - 6, y - h + .6, hx + 6.4, y - h - .2, hx + 7.4, y - h + 3.6, hx - 6, y - h + 4); poly(c, '#23262c', hx - 6, y - h + 4, hx + 7.4, y - h + 3.6, hx + 6, y - h + 6, hx - 5, y - h + 6); if (!l.dead) { glow(c, hx, y - h + 7, 15, l.col, .55); c.globalAlpha = 1; } bit(c, hot, hx - 4.4, y - h + 5.2, 9.6, 1.6); return; }
    const tx = (x - 16) / TILE, ty = Math.floor(l.fy / TILE);
    if (clear.has(l)) c.drawImage(bits, clear.get(l) * TILE * k, 0, TILE * k, FACE * k, tx * TILE, (ty + 1) * TILE - FACE, TILE, FACE);
    halo(l.kind === 'low' ? 16 : 20, .4);
    if (th === 'mall' || th === 'cinema') { const s = th === 'mall' ? ['ARCADE', 'CAFE', 'SALE', '24H'][i % 4] : 'SCREEN ' + (1 + i % 5), w = s.length * 3.1 + 8; bit(c, 'rgba(0,0,0,.5)', x - w / 2 + .8, y - 3.8, w, 9.4); bit(c, '#131419', x - w / 2, y - 4.6, w, 9.2); c.strokeStyle = l.dead ? '#3a3d45' : col; c.lineWidth = .8; c.strokeRect(x - w / 2 + 1.2, y - 3.4, w - 2.4, 6.8); word(c, s, x, y + .4, 5, hot); return; } // neon and lit signs
    if (th === 'library' || th === 'museum') { bit(c, 'rgba(0,0,0,.4)', x - 7, y + .4, 16, 3); wire(c, '#5d4a26', 1.4, x, y - 5, x, y - 1); c.fillStyle = lg(c, 0, y - 2, 0, y + 1.6, '#a68a4e', '#4d3c1f'); c.fillRect(x - 8, y - 2, 16, 3.4); bit(c, hot, x - 7, y + 1.2, 14, 1.2); return; } // a brass picture light
    if (TUBES[th]) { bit(c, 'rgba(0,0,0,.45)', x - 12.4, y - 1.8, 26, 6); bit(c, '#767d86', x - 13, y - 3, 26, 5.4); bit(c, '#a8afb6', x - 13, y - 3, 26, .7); bit(c, '#3a3f47', x - 13, y - 3, 1.8, 5.4); bit(c, '#3a3f47', x + 11.2, y - 3, 1.8, 5.4); bit(c, hot, x - 10.6, y - 1.4, 21.2, 2.4); return; } // a fluorescent tube
    bit(c, 'rgba(0,0,0,.45)', x - 8.4, y - 3.2, 18, 8.6); bit(c, '#30343a', x - 9, y - 4.2, 18, 8.4); bit(c, '#6d747d', x - 9, y - 4.2, 18, .7); rr(c, x - 7, y - 2.6, 14, 5.2, 2); c.fillStyle = hot; c.fill(); for (const a of [-3.6, 0, 3.6]) bit(c, '#1b1d22', x + a - .4, y - 3, .8, 6); bit(c, '#1b1d22', x - 7.4, y - .4, 14.8, .8); // a caged bulkhead
  });
  c.restore();
}
