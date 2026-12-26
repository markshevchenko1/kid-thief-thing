// ===== SCENERY: shader-style shadows, swaying plants, the getaway van =====

// ---------- sun shadows ----------
// One sun, one direction, one darkness. Only solid things cast a shadow, and overlapping shadows merge instead of
// stacking up. The very same picture decides where you are hidden (G.shade), so what you see is what hides you.
const SUN = { x: .74, y: .67 }; // direction shadows fall
const OUTDOOR = { park: 1, pool: 1, fair: 1 };
const SHADOW_COL = 'rgba(48,52,82,.76)'; // multiplied over the floor, so grass stays green and sand stays sandy
const LEAF_COL = 'rgba(38,44,34,.76)'; // same darkness for the swaying leaf shadows, which lie on top every frame without the slow 'multiply'
const TALL = { shelf: 36, books: 30, grocery: 24, cubicle: 30, counter: 26, pillar: 54, exhibit: 28, ride: 44, kiosk: 36, tower: 52, checkin: 28 };
const TALL_HIDE = { locker: 42, cabin: 42, cabinet: 38, armor: 38 };
function hullPts(p) { // convex hull, always the same winding so overlapping shadows merge in one fill
  p = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = q => { const h = []; for (const v of q) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); } h.pop(); return h; };
  return half(p).concat(half(p.reverse()));
}
const boxPts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const ovalPts = (x, y, a, b) => [...Array(12)].map((_, i) => [x + Math.cos(i * .5236) * a, y + Math.sin(i * .5236) * b]);
function casters(th, at) { // everything solid except plants: [footprint points, height]
  const out = [], add = (p, h) => out.push([p, h]);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const ch = at(x, y), X = x * TILE, Y = y * TILE;
    if (ch === '#') { if (!(at(x + 1, y) === '#' && at(x, y + 1) === '#' && at(x + 1, y + 1) === '#')) add(boxPts(X, Y, TILE, TILE), th.wall[0] === 'hedge' || th.wall[0] === 'fence' ? 32 : 33); }
    else if (ch === 'T' && th.T !== 'tree') add(th.T === 'pillar' ? ovalPts(X + 16, Y + 16, 13, 13) : boxPts(X + 1, Y + 1, TILE - 2, TILE - 2), TALL[th.T] || 34);
    else if (ch === 't' && th.t !== 'rope' && th.t !== 'planter') add(th.t === 'lounge' ? boxPts(X + 9, Y + 5, 14, 24) : boxPts(X + 4, Y + 8, 24, th.t === 'fence' ? 12 : 18), 10); // low things: just a short one
    else if (ch === 'H' && th.H !== 'bush') add(th.H === 'trash' || th.H === 'popcorn' ? ovalPts(X + 16, Y + 21, 10, 7) : boxPts(X + 6, Y + 10, 20, 18), TALL_HIDE[th.H] || 16);
  }
  return out;
}
function softFill(c, path) { // five almost identical suns: crisp next to the object, a little softer at the far end
  c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(0,0,0,.2)';
  for (let i = -2; i <= 2; i++) { const a = Math.atan2(SUN.y, SUN.x) + i * .022, l = 1 + i * .02; c.beginPath(); path(Math.cos(a) * l, Math.sin(a) * l, i); c.fill(); }
  c.globalCompositeOperation = 'source-over';
}
const tintShadow = (c, w, h, col = SHADOW_COL) => { c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; };
const leafSquares = (x, y, rx, ry, seed, n, f) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + hsh(i, seed, 2) * .5, d = .84 + hsh(i, seed, 3) * .3, q = 3 + hsh(i, seed, 4) * 4.5; f(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, q); } };
function plantShadowPath(c, kind, X, Y, seed, dx, dy) { // a trunk and a leafy crown with a ragged edge
  const T = kind === 'tree', h = T ? 46 : kind === 'bush' ? 17 : 14, r = T ? 23 : kind === 'bush' ? 15 : 12, bx = X + 16, by = Y + (T ? 25 : 21), cx = bx + dx * h, cy = by + dy * h;
  hullPts(ovalPts(bx, by, T ? 4 : r * .8, T ? 3 : r * .5).concat(ovalPts(cx, cy, T ? 4 : r * .8, T ? 4 : r * .6))).forEach(([x, y], n) => n ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
  c.moveTo(cx + r, cy); c.ellipse(cx, cy, r, r * .88, 0, 0, 7);
  leafSquares(cx, cy, r, r * .88, seed * 99 | 0, T ? 22 : 14, (x, y, q) => c.rect(x - q, y - q, q * 2, q * 2));
}
function sunShadows(map, th, at, k) { // -> { cv: walls and furniture, plants: one small picture per clump so it can sway }
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w * k)); cv.height = Math.max(1, Math.ceil(h * k)); return cv; };
  const W = MW * TILE, H = MH * TILE, cv = mk(W, H), c = cv.getContext('2d'), list = casters(th, at); c.scale(k, k);
  softFill(c, (dx, dy) => { for (const [p, h] of list) { hullPts(p.concat(p.map(([x, y]) => [x + dx * h, y + dy * h]))).forEach(([x, y], n) => n ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); } });
  for (let x = 0; x < MW; x++) if (at(x, MH - 1) === '#') c.clearRect(x * TILE, H - TILE, TILE, TILE); // nothing outside the bottom wall
  const groups = []; if (th.T === 'tree') for (const g of components(at, 'T').list) groups.push(['tree', g.cells]);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { if (th.H === 'bush' && at(x, y) === 'H') groups.push(['bush', [[x, y]]]); if (th.t === 'planter' && at(x, y) === 't') groups.push(['planter', [[x, y]]]); }
  const plants = [];
  for (const [kind, cells] of groups) {
    const x0 = Math.min(...cells.map(q => q[0])) * TILE - 8, y0 = Math.min(...cells.map(q => q[1])) * TILE - 4, w = Math.max(...cells.map(q => q[0])) * TILE + 100 - x0, h = Math.max(...cells.map(q => q[1])) * TILE + 96 - y0;
    const pc = mk(w, h), q = pc.getContext('2d'); q.scale(k, k); q.translate(-x0, -y0);
    softFill(q, (dx, dy) => { for (const [x, y] of cells) plantShadowPath(q, kind, x * TILE, y * TILE, hsh(x, y), dx, dy); });
    q.globalCompositeOperation = 'destination-out'; q.fillStyle = 'rgba(0,0,0,.8)'; // a few gaps between the leaves near the rim
    if (kind === 'tree') for (const [x, y] of cells) leafSquares(x * TILE + 16 + SUN.x * 46, y * TILE + 25 + SUN.y * 46, 16, 14, (hsh(x, y) * 99 | 0) + 7, 5, (a, b, s) => { ell(q, a, b, s * .5, s * .28, s); q.fill(); });
    q.fillStyle = '#000'; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(x, y) === '#') q.fillRect(x * TILE, y * TILE, TILE, TILE); // never on top of a wall
    q.drawImage(cv, 0, 0, W, H); for (const o of plants) q.drawImage(o.cv, o.x, o.y, o.w, o.h); // where another shadow already is, don't darken twice
    plants.push({ cv: pc, x: x0, y: y0, w, h, kind });
  }
  return { cv, plants };
}
function shadeGrid(sh) { // 4px cells: how dark is the floor here (0-255)
  const g = document.createElement('canvas'); g.width = MW * 8; g.height = MH * 8; const c = g.getContext('2d', { willReadFrequently: true }); c.scale(.25, .25); c.imageSmoothingQuality = 'high';
  c.drawImage(sh.cv, 0, 0, MW * TILE, MH * TILE); for (const o of sh.plants) c.drawImage(o.cv, o.x, o.y, o.w, o.h);
  const d = c.getImageData(0, 0, g.width, g.height).data, a = new Uint8Array(g.width * g.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return a;
}
function paintSunShadows(c, map, th, at, scale) {
  const W = MW * TILE, H = MH * TILE, sh = sunShadows(map, th, at, Math.min(2, scale));
  if (LIVE) LIVE.shade = shadeGrid(sh);
  tintShadow(sh.cv.getContext('2d'), W, H); for (const o of sh.plants) tintShadow(o.cv.getContext('2d'), W, H, LIVE ? LEAF_COL : SHADOW_COL);
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
  c.globalCompositeOperation = 'multiply'; c.drawImage(sh.cv, 0, 0, W, H);
  if (LIVE) LIVE.shadows = sh.plants; else for (const o of sh.plants) c.drawImage(o.cv, o.x, o.y, o.w, o.h);
  c.restore();
}

// ---------- grit: dirt in the corners and washed-out night colours, painted once per level ----------
function groundAO(c, at) { // the floor gets darker where it meets walls and furniture
  const k = 5, v = document.createElement('canvas'); v.width = MW * k; v.height = MH * k; const q = v.getContext('2d'); q.fillStyle = '#04040a';
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if ('#TtH'.includes(at(x, y))) q.fillRect(x * k - (at(x, y) === '#' ? 1 : 0), y * k - (at(x, y) === '#' ? 1 : 0), k + (at(x, y) === '#' ? 2 : 0), k + (at(x, y) === '#' ? 2 : 0));
  const m = .4, w = document.createElement('canvas'); w.width = MW * TILE * m; w.height = MH * TILE * m; const o = w.getContext('2d'); o.scale(m, m); o.globalAlpha = .13; // six soft layers, put together small, so the big picture is only painted over once
  o.imageSmoothingQuality = 'high'; for (const [a, b] of [[0, 0], [7, 4], [-7, 5], [0, 9], [5, -5], [-5, -5]]) o.drawImage(v, a, b, MW * TILE, MH * TILE);
  c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(w, 0, 0, MW * TILE, MH * TILE); c.restore();
}
let GRIME = null; const grimeTex = () => GRIME || (GRIME = (() => { // stains and uneven wear, one soft picture stretched over the whole floor
  const W = 260, H = 170, v = document.createElement('canvas'); v.width = W; v.height = H; const c = v.getContext('2d'), d = c.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = vnoise(x, y, 44, 21) * .5 + vnoise(x, y, 13, 22) * .3 + vnoise(x, y, 4, 23) * .2, i = (y * W + x) * 4; d.data[i] = 6; d.data[i + 1] = 7; d.data[i + 2] = 11; d.data[i + 3] = clamp((n - .46) * 260, 0, 58); } c.putImageData(d, 0, 0); return v; })());
function nightGrade(c, map, th, PAD, small) { // the surroundings fade out at the rim of the picture. Small photos get brighter instead, or you could not read them
  const O = -PAD * TILE, W = (MW + PAD * 2) * TILE, H = (MH + PAD * 2) * TILE;
  if (small) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .13; bit(c, '#c8d6ee', 0, 0, MW * TILE, MH * TILE); c.restore(); return; }
  const o = th.out, z = 40; for (const [x0, y0, x1, y1, a, b, w, h] of [[O, 0, O + z, 0, O, O, z, H], [O + W, 0, O + W - z, 0, O + W - z, O, z, H], [0, O, 0, O + z, O, O, W, z], [0, O + H, 0, O + H - z, O, O + H - z, W, z]]) { c.fillStyle = lg(c, x0, y0, x1, y1, o, o + '00'); c.fillRect(a, b, w, h); }
}

// ---------- shadows of everyone who moves: the real body shape, laid down in the same direction as every other shadow ----------
const BODY_SUN = { x: SUN.x * .95, y: SUN.y * .95 };
function castPerson(c, x, y, v, s, step, wide, sack, alpha) {
  const L = Math.hypot(v.x, v.y) || 1, nx = -v.y / L, ny = v.x / L, f = nx < 0 ? -1 : 1; // lay the body down along the shadow direction
  c.save(); c.transform(nx * f * .85, ny * f * .85, -v.x, -v.y, x, y); c.scale(s, s); c.fillStyle = `rgba(13,14,56,${alpha})`;
  for (const g of [0, 1.3]) { c.beginPath(); // a crisp core and a slightly bigger soft edge
    const w = 5 * wide + g; c.rect(-w * .95 + step * 3, -29, w * .72, 30); c.rect(w * .23 - step * 3, -29, w * .72, 30);
    c.moveTo(w * 1.45, -36); c.ellipse(0, -36, w * 1.45, 11.5 + g, 0, 0, 7); c.moveTo(4.6 + g, -51); c.ellipse(0, -51, 4.6 + g, 5.8 + g, 0, 0, 7); if (sack) { const f = sack === true ? .3 : sack; c.moveTo(-3 + f * 3 + g, -36); c.ellipse(-8 - f * 3, -36, 5 + f * 4 + g, 6 + f * 4 + g, 0, 0, 7); } c.fill(); }
  c.restore();
}
function drawCastShadows() {
  const c = ctx, on = (e, m = 60) => onScreen(e.x, e.y, m), p = G.p;
  const one = (e, s, wide, sack, a = 1) => { if (!on(e) || e.swim) return; castPerson(c, e.x, e.y, BODY_SUN, s, e.moving ? e.gait ? Math.cos(e.gait.u * 6.283) : Math.sin((G.t + (e.ph || 0)) * 12) : 0, wide, sack, .17 * a * (e !== p && inShade(e.x, e.y) ? .2 : 1)); };
  const tiny = G.mode && G.mode.mut.tiny ? .62 : 1;
  for (const k of G.kids) one(k, .68, 1.05, false);
  for (const o of G.cops) if (!(o.enterDelay > 0)) one(o, 1.18 * tiny, o.trait === 'fat' || o.trait === 'fatty' ? 1.7 : o.trait === 'skinny' ? .7 : 1.05, false);
  for (const d of G.decoys) one(d, 1.12, 1, false, .8);
  for (const f of G.folk || []) one(f, 1.12, f.look.body === 'fat' ? 1.7 : 1, false);
  if (!p.hidden && !p.crawl && !(G.intro && G.intro.hideP) && G.over !== 'win') one(p, 1.12, 1, G.work && G.work.w > .3 && 'bagempty'.includes(G.work.kind) ? 0 : p.disg ? p.disg.packF || .1 : G.ch.look.sack, (p.invis > 0 ? .3 : 1) * (1 - .85 * (p.shadeK || 0)));
  const D = G.dog; if (D && !(D.wait > 0) && on(D)) { const v = BODY_SUN; c.save(); c.fillStyle = `rgba(13,14,56,${inShade(D.x, D.y) ? .05 : .26})`; c.beginPath(); const X = D.x, Y = D.y; hullPts(ovalPts(X, Y - 1, 14 * tiny, 3).concat(ovalPts(X + v.x * 17, Y + v.y * 17, 13 * tiny, 4))).forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); const hx = X + D.side * 14 + v.x * 23, hy = Y + v.y * 23; c.moveTo(hx + 7, hy); c.arc(hx, hy, 7 * tiny, 0, 7); c.fill('nonzero'); c.restore(); }
}
function onScreen(x, y, m) { const [cx, cy, Z] = G.camInfo; return Math.abs(x - cx) < VW / 2 / Z + m && Math.abs(y - cy) < VH / 2 / Z + m; }

// ---------- plants that sway in the wind ----------
// Leaf clumps are painted once as little pictures, then a few of them are drawn per plant, each moving on its own beat.
let LIVE = null; // while a level's floor is painted, plants go in this list instead of onto the floor
const LEAF = { tree: ['#0b1510', '#132219', '#1c3122', '#2a432d', '#435c41'], bush: ['#0c160f', '#15241a', '#1f3424', '#2e4730', '#4a6146'] };
const SPR = new Map();
function leafSprite(kind, r, seed, k) { // a ragged clump of small leaves in three or four bunches, moonlight on the top left of each
  const key = [kind, r, seed, k].join(); if (SPR.has(key)) return SPR.get(key);
  const pad = 5, R = r + pad, cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(R * 2 * k); const c = cv.getContext('2d'); c.scale(k, k); c.translate(R, R);
  const cols = LEAF[kind], B = [...Array(6)].map((_, i) => { const a = i * 1.047 + hsh(i, seed, 4) * .8, d = i ? r * (.4 + hsh(i, seed, 5) * .22) : 0; return [Math.cos(a) * d, Math.sin(a) * d, r * (i ? .42 + hsh(i, seed, 6) * .14 : .56)]; }).sort((a, b) => (b[0] + b[1]) - (a[0] + a[1])), lay = [[], [], [], [], []];
  B.forEach(([bx, by, q], j) => { const n = Math.round(q * q * 1.15); for (let i = 0; i < n; i++) { const a = hsh(i, seed, j + 10) * 6.283, d = Math.sqrt(hsh(i, seed, j + 20)) * q * 1.12, x = Math.cos(a) * d, y = Math.sin(a) * d, l = .44 - (x + y) / (q * 2.9) - (bx + by) / (r * 5) + (hsh(i, seed, j + 30) - .5) * .5; lay[clamp(Math.floor(l * 5), 0, 4)].push([bx + x, by + y, a + hsh(i, seed, j + 40)]); } });
  c.fillStyle = cols[0]; c.beginPath(); for (const [x, y, q] of B) { c.moveTo(x + q * .96, y); c.arc(x, y, q * .96, 0, 7); } c.fill();
  lay.forEach((L, i) => { c.fillStyle = cols[i]; c.beginPath(); for (const [x, y, a] of L) { const u = Math.cos(a), v = Math.sin(a); c.moveTo(x - u * 2, y - v * 2); c.lineTo(x - v * .95, y + u * .95); c.lineTo(x + u * 2.2, y + v * 2.2); c.lineTo(x + v * .95, y - u * .95); } c.fill(); });
  const o = { cv, R }; SPR.set(key, o); return o;
}
const putLeaf = (c, s, x, y, rot = 0) => { if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(s.cv, -s.R, -s.R, s.R * 2, s.R * 2); c.restore(); } else c.drawImage(s.cv, x - s.R, y - s.R, s.R * 2, s.R * 2); };
function windAt(x, y, t) { // slow gusts rolling across the map plus a quick flutter
  const g = Math.sin(t * .9 - x * .011 - y * .007), q = .55 + .45 * Math.sin(t * .37 - x * .004); return (g * .75 + Math.sin(t * 2.3 + x * .05 + y * .03) * .3) * q;
}
function drawPlant(c, P, t, k, push = 0) { // P: {kind, x, y (tile corner), s: seed}
  if (P.kind === 'tgrass' || P.kind === 'flower') return drawCover(c, P, t, k, push);
  const { x: X, y: Y, s } = P, w = windAt(X, Y, t) + push * Math.sin(t * 19) * .9, f = Math.sin(t * 2.9 + s * 9) * .5 + push * Math.cos(t * 23) * .6, v = s * 97 | 0, vr = v % 4;
  if (P.kind === 'tree') {
    const cx = X + 16, cy = Y + 8;
    putLeaf(c, leafSprite('tree', 14, vr, k), cx - 7 + w * 1.3, cy + 5 + f * .5, s * 3); putLeaf(c, leafSprite('tree', 14, vr + 4, k), cx + 8 + w * 1.6, cy + 4 - f * .5); putLeaf(c, leafSprite('tree', 15, vr + 8, k), cx + w * 3, cy - 5 + f * .6, w * .05);
  } else if (P.kind === 'bush') { // with a dark hollow low in the leaves, where you slip in
    const cx = X + 16, cy = Y + 16;
    putLeaf(c, leafSprite('bush', 10, vr, k), cx - 7 + w * .8, cy + 5 + f * .3); putLeaf(c, leafSprite('bush', 10, vr + 4, k), cx + 7 + w * .9, cy + 5 - f * .3); putLeaf(c, leafSprite('bush', 12, vr + 8, k), cx + w * 1.9, cy - 3 + f * .5, w * .06); c.fillStyle = 'rgba(2,4,4,.78)'; c.beginPath(); c.ellipse(cx + w, cy + 9, 6.4, 4.6, 0, 0, 7); c.fill();
  } else if (P.kind === 'planter') {
    for (let i = 0; i < 3; i++) putLeaf(c, leafSprite('bush', 7, (v + i) % 4, k), X + 8 + i * 8 + w * (i === 1 ? 1.6 : 1), Y + 8 - (i % 2) * 4 + f * .3);
  }
}
function plant(c, kind, X, Y, seed) { const P = { kind, x: X, y: Y, s: seed }; if (LIVE) LIVE.push(P); else { drawPlant(c, P, 0, 2); } }
// The park has over a hundred plants in view. They are painted together onto one see-through layer 20 times a second, and the level
// just lays that layer on the floor each frame. The layer is a bit bigger than the screen, so scrolling doesn't force a repaint.
const PLY = { cv: null, c: null, k: 0, x: 0, y: 0, t: -9, g: null, m: 40 };
function drawPlants(t) {
  if (!G.plants || !G.plants.length) return; const [cx, cy, Z] = G.camInfo;
  if (G.intro || G.plants.length < 25) { paintPlants(ctx, t, 0); return; }
  const w = VW / ZOOM / 2 + PLY.m, h = VH / ZOOM / 2 + PLY.m, k = ZOOM * DPR, W = Math.ceil(w * 2 * k), H = Math.ceil(h * 2 * k), slack = PLY.m - 6 - (Z < ZOOM ? 40 : 0);
  if (!PLY.cv) { PLY.cv = document.createElement('canvas'); PLY.c = PLY.cv.getContext('2d'); }
  const size = PLY.cv.width !== W || PLY.cv.height !== H; if (size) { PLY.cv.width = W; PLY.cv.height = H; }
  if (size || PLY.g !== G || t - PLY.t >= .048 || t < PLY.t || Math.abs(cx - PLY.x) > slack || Math.abs(cy - PLY.y) > slack) {
    PLY.g = G; PLY.t = t; PLY.x = Math.round(cx * k) / k; PLY.y = Math.round(cy * k) / k; const c = PLY.c; if (!size) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); }
    c.setTransform(k, 0, 0, k, (w - PLY.x) * k, (h - PLY.y) * k); paintPlants(c, t, PLY.m);
  }
  ctx.drawImage(PLY.cv, PLY.x - w, PLY.y - h, W / k, H / k);
}
function paintPlants(c, t, m) {
  const p = G.p, k = Math.min(3, G.pr.scale), small = P => P.kind === 'tgrass' || P.kind === 'flower', st = m ? 3 : 1;
  // leaf shadows move with the same wind as the leaves (plain dark ink: 'multiply' looked the same and was slow)
  for (const o of G.plants.shadows) if (onScreen(o.x + o.w / 2, o.y + o.h / 2, Math.max(o.w, o.h) / 2 + m)) { const w = windAt(o.x, o.y, t) * (o.kind === 'tree' ? 2.4 : 1.2); c.drawImage(o.cv, o.x + w, o.y + w * .3, o.w, o.h); }
  for (const P of G.plants) if (onScreen(P.x + 16, P.y + 16, (P.kind === 'tree' ? 44 : 24) + m)) { // brushing past a plant shakes it
    const near = !p.crawl && p.moving && (small(P) ? dist(p.x, p.y, P.x, P.y) < 15 : dist(p.x, p.y, P.x + 16, P.y + 18) < 30); P.push = clamp((P.push || 0) + (near ? .12 : -.04) * st, 0, 1); drawPlant(c, P, t, k, P.push);
  }
}

// ---------- the getaway van, from above (in the levels) ----------
// Plain, dark and forgettable. Painted once, then just turned and placed.
const VAN_TOP = [];
function vanTopPic(door) {
  if (VAN_TOP[+door]) return VAN_TOP[+door]; const K = 4, v = document.createElement('canvas'); v.width = 150 * K; v.height = 90 * K; const c = v.getContext('2d'); c.scale(K, K); c.translate(48, 40); c.lineJoin = c.lineCap = 'round'; const HI = 'rgba(206,222,255,';
  for (const s of [-1, 1]) { const b = c.createLinearGradient(34, 0, 98, 0); b.addColorStop(0, 'rgba(255,238,196,.42)'); b.addColorStop(1, 'rgba(255,238,196,0)'); c.fillStyle = b; c.beginPath(); c.moveTo(33, s * 8); c.lineTo(98, s * 8 - 15); c.lineTo(98, s * 8 + 15); c.closePath(); c.fill(); }
  if (door) { const g = c.createRadialGradient(-3, 17, 1, -3, 17, 27); g.addColorStop(0, 'rgba(255,196,120,.5)'); g.addColorStop(1, 'rgba(255,196,120,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-15, 16); c.lineTo(9, 16); c.lineTo(20, 44); c.lineTo(-26, 44); c.fill(); }
  for (const x of [-21, 20]) for (const s of [-1, 1]) { rr(c, x - 7, s * 16 - 3, 14, 6, 2); fs(c, '#0c0d0f'); } for (const s of [-1, 1]) { rr(c, 18, s * 19.6 - 2.2, 5, 4.4, 1.6); fs(c, '#15171a', '#050608', .8); }
  const body = () => { c.beginPath(); c.moveTo(-33, -16); c.lineTo(20, -16.6); c.quadraticCurveTo(32, -15.6, 35, -9); c.lineTo(35, 9); c.quadraticCurveTo(32, 15.6, 20, 16.6); c.lineTo(-33, 16); c.quadraticCurveTo(-35, 15.6, -35, 13); c.lineTo(-35, -13); c.quadraticCurveTo(-35, -15.6, -33, -16); c.closePath(); };
  body(); fs(c, lg(c, -10, -17, 6, 17, '#4a4f56', '#34383e', '#272a2f', '#1a1c20'), '#040507', 1); c.save(); body(); c.clip(); c.fillStyle = HI + '.2)'; c.fillRect(-35, -16.4, 58, .9); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-35, 12.6, 70, 5);
  c.fillStyle = 'rgba(0,0,0,.3)'; for (let i = 0; i < 6; i++) c.fillRect(-31, -10.6 + i * 4.1, 42, .8); c.fillStyle = HI + '.07)'; for (let i = 0; i < 6; i++) c.fillRect(-31, -9.6 + i * 4.1, 42, .7); wear(c, -33, -15, 50, 30, 5, 16, .16); c.fillStyle = 'rgba(96,62,40,.35)'; c.fillRect(-34, 8, 5, 3); c.fillRect(-12, -15.6, 7, 1.6); c.restore();
  c.beginPath(); c.moveTo(14, -13.4); c.quadraticCurveTo(25, -12.6, 26, 0); c.quadraticCurveTo(25, 12.6, 14, 13.4); c.quadraticCurveTo(17, 0, 14, -13.4); c.closePath(); fs(c, lg(c, 14, -13, 26, 13, '#2c3a46', '#111820', '#080c10'), '#040507', .9); wire(c, HI + '.28)', 1, 18.4, -9, 20.6, -2); wire(c, 'rgba(0,0,0,.4)', .7, 28.6, -9, 28.6, 9); wire(c, HI + '.14)', .6, 27, -11, 33, -8.6);
  for (const s of [-1, 1]) { wire(c, '#050608', 2, -30, s * 12, 10, s * 12); wire(c, '#5d636a', 1, -30, s * 12, 10, s * 12); } for (const a of [-27, -10, 7]) { wire(c, '#050608', 2.2, a, -12, a, 12); wire(c, '#5d636a', 1.1, a, -12, a, 12); } // roof rack
  for (const s of [-9.6, -4.6]) { wire(c, '#050608', 2, -33, s, 12, s); wire(c, '#80868c', 1, -33, s, 12, s); } for (let i = 0; i < 9; i++) wire(c, '#80868c', .9, -31 + i * 5.2, -9.6, -31 + i * 5.2, -4.6); // ladder
  poly(c, '#050608', -25.6, -1.6, -8, -2.6, -6, 9.6, -24, 10.6); poly(c, '#3c4238', -25, -1, -8.6, -2, -6.8, 9, -23.6, 10); poly(c, 'rgba(0,0,0,.3)', -16, -1.6, -8.6, -2, -6.8, 9, -15, 9.6); wire(c, '#8a7c5a', .8, -20, -1.4, -19, 9.8); wire(c, '#8a7c5a', .8, -13, -1.8, -12, 9.4); // tarpaulin, roped down
  for (const s of [-1, 1]) { rr(c, 32, s * 11 - 2.4, 3.4, 4.8, 1.2); fs(c, '#f4ead0', '#050608', .7); rr(c, -35.6, s * 11 - 2.6, 2, 5.2, .6); fs(c, '#7c2622', '#050608', .7); }
  if (door) { rr(c, -15, 13.4, 24, 3.4, .6); fs(c, '#d8a468', '#050608', .8); rr(c, -34, 16.8, 20, 2.8, .8); fs(c, '#2c3035', '#050608', .8); }
  return VAN_TOP[+door] = v;
}
function drawVanTop(c, x, y, ang, t, door) {
  c.save(); c.translate(x, y); const ca = Math.cos(ang), sa = Math.sin(ang), W = (a, b) => [a * ca - b * sa, a * sa + b * ca];
  for (let i = 0; i < 4; i++) { const L = 9 + i * 2.4, P = [[-34, -16], [34, -16], [34, 16], [-34, 16]].map(q => W(...q)); c.fillStyle = 'rgba(6,7,16,.14)'; c.beginPath(); hullPts(P.concat(P.map(([a, b]) => [a + SUN.x * L, b + SUN.y * L]))).forEach(([a, b], n) => n ? c.lineTo(a, b) : c.moveTo(a, b)); c.fill(); }
  c.rotate(ang); c.drawImage(vanTopPic(!!door), -48, -40, 150, 90); c.restore();
}

// ---------- the getaway van, from the side (win scene) ----------
// Origin: on the ground, middle of the van, facing right. About 148 wide and 105 tall.
function drawVanSide(c, o) {
  const { t, spin = 0, door = 0, pitch = 0, drop = 0, brake = 0, lights = 1, shake = 0 } = o, INKV = '#050608', HI = 'rgba(206,222,255,', lin = (x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([k, v]) => g.addColorStop(k, v)); return g; };
  c.save(); c.lineJoin = c.lineCap = 'round';
  for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(2,3,8,.24)'; ell(c, 7 + i * 2, 2, 74 + i * 4, 5 + i * 2.2); c.fill(); } // shadow on the road, headlight beam
  if (lights > 0) { c.fillStyle = lin(72, 0, 190, 0, [0, `rgba(255,238,196,${.4 * lights})`], [1, 'rgba(255,238,196,0)']); c.beginPath(); c.moveTo(71, -29); c.lineTo(190, -46); c.lineTo(190, 5); c.lineTo(71, -21); c.closePath(); c.fill(); }
  const wheel = wx => { // steel rims, no hub caps
    circ(c, wx, -12.5, 12.6); fs(c, '#111215', INKV, 1.4); c.save(); c.translate(wx, -12.5); c.rotate(spin); circ(c, 0, 0, 7.8); fs(c, lin(-8, -8, 8, 8, [0, '#6d7277'], [.5, '#4a4e53'], [1, '#292c30']), INKV, 1); for (let i = 0; i < 8; i++) { c.rotate(.7854); circ(c, 5.2, 0, 1.2); c.fillStyle = '#121316'; c.fill(); } circ(c, 0, 0, 2.4); fs(c, '#33373b', INKV, .8); c.restore();
  };
  // body (rocks on its springs, wheels stay on the floor)
  c.save(); c.translate(Math.sin(t * 47) * shake, drop + Math.sin(t * 31) * shake); c.translate(0, -14); c.rotate(pitch); c.translate(0, 14);
  c.fillStyle = '#07080a'; rr(c, -66, -19, 130, 10, 2); c.fill(); rr(c, -75, -12.4, 11, 3.2, 1.4); fs(c, '#4e5257', INKV, 1); // underbody and exhaust
  // roof rack: a ladder and something under a tarpaulin
  c.strokeStyle = INKV; c.lineWidth = 3; c.beginPath(); c.moveTo(-60, -81); c.lineTo(20, -81); c.stroke(); c.strokeStyle = '#6a7076'; c.lineWidth = 1.5; c.stroke(); for (const x of [-56, -20, 16]) { bit(c, INKV, x - 1.2, -81, 2.4, 5); }
  bit(c, INKV, -64, -86, 88, 3.4); bit(c, '#858b91', -63.6, -85.6, 87, 1.4); for (let i = 0; i < 11; i++) bit(c, '#5f656b', -60 + i * 8, -85.4, 1.4, 2.6);
  c.beginPath(); c.moveTo(-50, -82); c.quadraticCurveTo(-51, -91, -43, -93); c.lineTo(-22, -92); c.quadraticCurveTo(-14, -91, -13, -82); c.closePath(); fs(c, lin(0, -93, 0, -82, [0, '#4c5245'], [1, '#2a2e27']), INKV, 1.2); for (const x of [-42, -30, -20]) wire(c, '#8a7c5a', 1, x, -92.4, x + (x + 31) * .12, -82);
  // shell
  const shell = () => { c.beginPath(); c.moveTo(-66, -77); c.lineTo(22, -77); c.quadraticCurveTo(33, -77, 39, -68); c.lineTo(51, -46); c.quadraticCurveTo(69, -43, 72, -34); c.lineTo(73, -14); c.quadraticCurveTo(73, -11, 69, -11); c.lineTo(-69, -11); c.quadraticCurveTo(-73, -11, -73, -15); c.lineTo(-72, -70); c.quadraticCurveTo(-71, -77, -66, -77); c.closePath(); };
  shell(); fs(c, lin(0, -77, 0, -11, [0, '#565c64'], [.07, '#434850'], [.4, '#33373d'], [.66, '#24272c'], [1, '#131518']), INKV, 1.6);
  c.save(); shell(); c.clip(); bit(c, 'rgba(0,0,0,.35)', -80, -27, 160, 20); bit(c, HI + '.12)', -80, -28, 160, .8); bit(c, 'rgba(0,0,0,.4)', -80, -47, 120, 1); bit(c, HI + '.1)', -80, -46, 120, .7); bit(c, HI + '.16)', -72, -76.4, 100, 1.2);
  wear(c, -70, -70, 78, 22, 3, 14, .2); wear(c, -70, -44, 130, 14, 8, 18, .2); c.fillStyle = 'rgba(92,58,38,.45)'; for (const [x, y, w] of [[-70, -16, 9], [-24, -14, 12], [52, -15, 9]]) { ell(c, x, y, w, 3); c.fill(); } c.fillStyle = 'rgba(96,88,74,.18)'; c.fillRect(-80, -20, 160, 10); // scratches, rust, road dirt
  const sw = ((t * 34) % 420) - 130; c.fillStyle = HI + '.06)'; c.beginPath(); c.moveTo(sw, -80); c.lineTo(sw + 15, -80); c.lineTo(sw - 7, -8); c.lineTo(sw - 22, -8); c.fill(); c.restore(); // street lights sliding over the paint
  // cab window: tinted, only the driver's outline
  const win = () => { c.beginPath(); c.moveTo(16, -69); c.lineTo(27, -69); c.quadraticCurveTo(31, -69, 34, -64); c.lineTo(43, -47); c.quadraticCurveTo(43.5, -45, 41, -45); c.lineTo(16, -45); c.quadraticCurveTo(14, -45, 14, -47); c.lineTo(14, -67); c.quadraticCurveTo(14, -69, 16, -69); c.closePath(); };
  win(); fs(c, lin(14, -69, 40, -45, [0, '#27323c'], [1, '#0a0e12']), INKV, 1.6); c.save(); win(); c.clip(); { const hy = -53 - drop * .6 + Math.sin(t * 5) * .3; c.fillStyle = '#07090b'; c.beginPath(); c.moveTo(13, -44); c.quadraticCurveTo(15, hy + 7, 23, hy + 6); c.quadraticCurveTo(32, hy + 7, 33, -44); c.fill(); ell(c, 24, hy, 4.6, 5.8); c.fill(); wire(c, '#07090b', 1.8, 36.5, -44, 34, -52); } c.fillStyle = HI + '.12)'; c.beginPath(); c.moveTo(29, -70); c.lineTo(34, -70); c.lineTo(22, -44); c.lineTo(17, -44); c.fill(); c.restore();
  wire(c, 'rgba(0,0,0,.6)', 1, 11, -73, 11, -14); wire(c, 'rgba(0,0,0,.6)', 1, 47, -45, 47, -29); rr(c, 15, -39, 7, 2.2, 1); fs(c, '#17191c', INKV, .8); rr(c, 39.5, -52, 5, 8.4, 1.6); fs(c, '#17191c', INKV, 1); // door lines, handle, mirror
  // the hold: bare metal, one work light, bags along the wall
  if (door > 0) { const w = 39 * door; c.save(); rr(c, -46, -71, w, 57, 1.4); fs(c, lin(0, -71, 0, -14, [0, '#a8865a'], [.45, '#5c4a38'], [1, '#1f1b19']), INKV, 1.4); rr(c, -46, -71, w, 57, 1.4); c.clip(); for (let i = 0; i < 5; i++) bit(c, 'rgba(0,0,0,.3)', -40 + i * 8, -71, 1, 44);
    bit(c, '#2b2723', -46, -49, 40, 2); for (const [x, h] of [[-44, 9], [-31, 11], [-19, 7]]) { solid(c, x, -49 - h, 10, h, h * .7, '#3a4147'); bit(c, '#8a8778', x + 3, -45 - h * .5, 3.4, 1.6); } for (const [x, r, col] of [[-36, 9, '#3a3f3a'], [-19, 10, '#2f3338'], [-28, 8, '#46403a']]) { c.beginPath(); c.moveTo(x - r, -14); c.quadraticCurveTo(x - r * 1.1, -14 - r * 1.1, x, -14 - r * 1.15); c.quadraticCurveTo(x + r * 1.1, -14 - r * 1.1, x + r, -14); c.closePath(); fs(c, shd(col, .06), INKV, 1); wire(c, '#121315', 1.1, x - r * .5, -14 - r, x, -14 - r * 1.6, x + r * .5, -14 - r); wire(c, HI + '.2)', .6, x - r * .7, -14 - r * .8, x + r * .6, -14 - r * .86); }
    circ(c, -26, -68.4, 1.8); c.fillStyle = '#ffe8c0'; c.fill(); c.restore(); }
  // sliding side door (rolls back along its rail)
  bit(c, '#0b0c0e', -70, -45, 64, 1.4); const op = door > .02; c.save(); c.translate(-46 - 22 * door, 0); rr(c, 0, -72, 39, 59, 1.6); fs(c, lin(0, -72, 0, -13, [0, '#474c54'], [.4, '#363a41'], [.66, '#26292e'], [1, '#15171a']), INKV, op ? 1.5 : 1); c.save(); rr(c, 0, -72, 39, 59, 1.6); c.clip(); bit(c, 'rgba(0,0,0,.35)', 0, -27, 39, 16); bit(c, HI + '.12)', 0, -28, 39, .8); bit(c, HI + '.14)', 0, -71.4, 39, .9); wear(c, 2, -66, 35, 36, 12, 12, .18); c.restore(); rr(c, 32, -43, 3, 7, 1); fs(c, '#17191c', INKV, .8); c.restore();
  // front and back details
  rr(c, 66, -34, 6.6, 9, 2); fs(c, lights > 0 ? '#f6ecd2' : '#8c8a80', INKV, 1.1); if (lights > 0) { const g = c.createRadialGradient(71, -29, 0, 71, -29, 17); g.addColorStop(0, `rgba(255,240,204,${.85 * lights})`); g.addColorStop(1, 'rgba(255,240,204,0)'); c.fillStyle = g; circ(c, 71, -29, 17); c.fill(); }
  rr(c, -74, -41, 4.6, 12, 1); fs(c, brake > 0 ? '#e0453c' : '#6c211f', INKV, 1); if (brake > 0) { const g = c.createRadialGradient(-73, -35, 0, -73, -35, 20); g.addColorStop(0, `rgba(255,50,40,${.7 * brake})`); g.addColorStop(1, 'rgba(255,50,40,0)'); c.fillStyle = g; circ(c, -73, -35, 20); c.fill(); }
  for (const [x, w] of [[58, 17], [-75, 13]]) { rr(c, x, -17, w, 6, 1.6); fs(c, lin(0, -17, 0, -11, [0, '#3a3e43'], [1, '#121417']), INKV, 1.1); }
  for (const wx of [-46, 46]) { c.beginPath(); c.arc(wx, -12.5, 15.4, Math.PI, 0); c.lineTo(wx + 15.4, -10); c.lineTo(wx - 15.4, -10); c.closePath(); c.fillStyle = '#040506'; c.fill(); c.strokeStyle = HI + '.14)'; c.lineWidth = .9; c.beginPath(); c.arc(wx, -12.5, 16, Math.PI + .06, -.06); c.stroke(); }
  c.restore();
  wheel(-46); wheel(46);
  c.restore();
}
