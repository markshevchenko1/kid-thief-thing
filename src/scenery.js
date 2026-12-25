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
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; for (const [a, b] of [[0, 0], [7, 4], [-7, 5], [0, 9], [5, -5], [-5, -5]]) { c.globalAlpha = .13; c.drawImage(v, a, b, MW * TILE, MH * TILE); } c.restore();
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
    c.moveTo(w * 1.45, -36); c.ellipse(0, -36, w * 1.45, 11.5 + g, 0, 0, 7); c.moveTo(4.6 + g, -51); c.ellipse(0, -51, 4.6 + g, 5.8 + g, 0, 0, 7); if (sack) { c.moveTo(-4 + g, -36); c.ellipse(-8, -36, 5 + g, 7 + g, 0, 0, 7); } c.fill(); }
  c.restore();
}
function drawCastShadows() {
  const c = ctx, on = (e, m = 60) => onScreen(e.x, e.y, m), p = G.p;
  const one = (e, s, wide, sack, a = 1) => { if (!on(e) || e.swim) return; castPerson(c, e.x, e.y, BODY_SUN, s, e.moving ? Math.sin((G.t + (e.ph || 0)) * 12) : 0, wide, sack, .17 * a * (e !== p && inShade(e.x, e.y) ? .2 : 1)); };
  const tiny = G.mode && G.mode.mut.tiny ? .62 : 1;
  for (const k of G.kids) one(k, .68, 1.05, false);
  for (const o of G.cops) if (!(o.enterDelay > 0)) one(o, 1.18 * tiny, o.trait === 'fat' || o.trait === 'fatty' ? 1.7 : o.trait === 'skinny' ? .7 : 1.05, false);
  for (const d of G.decoys) one(d, 1.12, 1, false, .8);
  for (const f of G.folk || []) one(f, 1.12, f.look.body === 'fat' ? 1.7 : 1, false);
  if (!p.hidden && !p.crawl && !(G.intro && G.intro.hideP) && G.over !== 'win') one(p, 1.12, 1, !p.disg, (p.invis > 0 ? .3 : 1) * (1 - .85 * (p.shadeK || 0)));
  const D = G.dog; if (D && !(D.wait > 0) && on(D)) { const v = BODY_SUN; c.save(); c.fillStyle = `rgba(13,14,56,${inShade(D.x, D.y) ? .05 : .26})`; c.beginPath(); const X = D.x, Y = D.y; hullPts(ovalPts(X, Y - 1, 14 * tiny, 3).concat(ovalPts(X + v.x * 17, Y + v.y * 17, 13 * tiny, 4))).forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); const hx = X + D.side * 14 + v.x * 23, hy = Y + v.y * 23; c.moveTo(hx + 7, hy); c.arc(hx, hy, 7 * tiny, 0, 7); c.fill('nonzero'); c.restore(); }
}
function onScreen(x, y, m) { const [cx, cy, Z] = G.camInfo; return Math.abs(x - cx) < VW / 2 / Z + m && Math.abs(y - cy) < VH / 2 / Z + m; }

// ---------- plants that sway in the wind ----------
// Leaf clumps are painted once as little pictures, then a few of them are drawn per plant, each moving on its own beat.
let LIVE = null; // while a level's floor is painted, plants go in this list instead of onto the floor
const LEAF = { tree: ['#10291c', '#1a3b26', '#264b2f', '#35603a', '#4f7c4c'], bush: ['#0f2619', '#183824', '#22492d', '#305c38', '#49754a'], hedge: ['#122a1b', '#1a3b25', '#254a2e', '#325c38', '#486f46'] };
const SPR = new Map();
function leafSprite(kind, r, seed, k, fruit) {
  const key = [kind, r, seed, k, fruit].join(); if (SPR.has(key)) return SPR.get(key);
  const pad = 4, R = r + pad, cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(R * 2 * k); const c = cv.getContext('2d'); c.scale(k, k); c.translate(R, R);
  const cols = LEAF[kind], n = Math.round(r * r * .42), L = [];
  for (let i = 0; i < n; i++) { const a = hsh(i, seed, 1) * 6.283, d = Math.sqrt(hsh(i, seed, 2)) * r * .94; L.push([Math.cos(a) * d, Math.sin(a) * d, a]); }
  const bumps = [...Array(9)].map((_, i) => [Math.cos(i * .698 + seed) * r * .74, Math.sin(i * .698 + seed) * r * .74, r * (.27 + hsh(i, seed, 4) * .1)]);
  const blob = g => { c.beginPath(); c.arc(0, 0, r * .8 + g, 0, 7); for (const [x, y, q] of bumps) { c.moveTo(x + q + g, y); c.arc(x, y, q + g, 0, 7); } };
  blob(.9); c.fillStyle = OL; c.fill(); blob(0); c.fillStyle = cols[0]; c.fill(); c.save(); blob(0); c.clip();
  L.sort((a, b) => (b[0] + b[1]) - (a[0] + a[1])); // light comes from the top left
  for (const [x, y, a] of L) { const l = clamp(.5 - (x + y) / (r * 2.3) + (hsh(x * 9 | 0, y * 9 | 0, seed) - .5) * .5, 0, .999); c.save(); c.translate(x, y); c.rotate(a + .6); c.fillStyle = cols[Math.floor(l * 5)]; c.beginPath(); c.moveTo(-2.9, 0); c.quadraticCurveTo(0, -2.1, 2.9, 0); c.quadraticCurveTo(0, 2.1, -2.9, 0); c.fill(); c.restore(); }
  const g = c.createRadialGradient(-r * .4, -r * .5, 0, -r * .4, -r * .5, r * 1.7); g.addColorStop(0, 'rgba(190,215,255,.2)'); g.addColorStop(.45, 'rgba(190,215,255,0)'); g.addColorStop(1, 'rgba(10,12,60,.42)'); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); c.restore();
  if (fruit) for (let i = 0; i < 4; i++) { const x = (hsh(i, seed, 6) - .5) * r * 1.3, y = (hsh(i, seed, 7) - .5) * r * 1.3; circ(c, x, y, fruit === 'apple' ? 2.5 : 1.8); fs(c, fruit === 'apple' ? '#6e2226' : ['#7a5563', '#8d8088'][i % 2], OL, .8); }
  const o = { cv, R }; SPR.set(key, o); return o;
}
function hedgeSprite(v, k) { // two tufts in one picture, because a hedge has a lot of tiles
  const key = 'hg' + v + ',' + k; if (SPR.has(key)) return SPR.get(key);
  const cv = document.createElement('canvas'); cv.width = Math.ceil(40 * k); cv.height = Math.ceil(30 * k); const c = cv.getContext('2d'); c.scale(k, k); c.translate(4, 10);
  putLeaf(c, leafSprite('hedge', 7, v, k), 8, 2 + v); putLeaf(c, leafSprite('hedge', 8, v + 4, k), 23, 9 - v); SPR.set(key, cv); return cv;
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
    putLeaf(c, leafSprite('tree', 14, vr, k), cx - 7 + w * 1.3, cy + 5 + f * .5); putLeaf(c, leafSprite('tree', 14, vr + 4, k, s < .5 ? 'apple' : ''), cx + 8 + w * 1.6, cy + 4 - f * .5);
    putLeaf(c, leafSprite('tree', 15, vr + 8, k, s < .5 ? 'apple' : ''), cx + w * 3, cy - 5 + f * .6, w * .05);
  } else if (P.kind === 'bush') {
    const cx = X + 16, cy = Y + 16;
    putLeaf(c, leafSprite('bush', 10, vr, k), cx - 7 + w * .8, cy + 5 + f * .3); putLeaf(c, leafSprite('bush', 10, vr + 4, k, 'flower'), cx + 7 + w * .9, cy + 5 - f * .3); putLeaf(c, leafSprite('bush', 12, vr + 8, k, 'flower'), cx + w * 1.9, cy - 3 + f * .5, w * .06);
  } else if (P.kind === 'planter') {
    for (let i = 0; i < 3; i++) putLeaf(c, leafSprite('bush', 7, (v + i) % 4, k, i === 1 ? 'flower' : ''), X + 9 + i * 7 + w * (i === 1 ? 1.6 : 1), Y + 9 - (i % 2) * 4 + f * .3);
  } else if (P.kind === 'hedge') { // loose tufts along the top of the hedge walls
    const g = hedgeSprite(vr, k); c.drawImage(g, X - 4 + w * 1.2, Y - 10 + f * .3, 40, 30);
  } else if (P.kind === 'pot') {
    c.fillStyle = '#43a047'; c.strokeStyle = OL; c.lineWidth = .8; for (let i = 0; i < 5; i++) { c.save(); c.translate(X, Y - 1); c.rotate(-1.3 + i * .65 + w * .1 + Math.sin(t * 2.4 + i * 1.7 + s * 9) * .045); c.fillStyle = i % 2 ? '#43a047' : '#5cb860'; ell(c, 0, -6, 2.2, 6); c.fill(); c.stroke(); c.restore(); }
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
    const near = P.kind !== 'hedge' && !p.crawl && p.moving && (small(P) ? dist(p.x, p.y, P.x, P.y) < 15 : dist(p.x, p.y, P.x + 16, P.y + 18) < 30); P.push = clamp((P.push || 0) + (near ? .12 : -.04) * st, 0, 1); drawPlant(c, P, t, k, P.push);
  }
}

// ---------- the getaway van, from above (in the levels) ----------
function drawVanTop(c, x, y, ang, t, door) {
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round'; const ca = Math.cos(ang), sa = Math.sin(ang), W = (a, b) => [a * ca - b * sa, a * sa + b * ca];
  for (let i = 0; i < 4; i++) { const L = 9 + i * 2.4, P = [[-34, -16], [34, -16], [34, 16], [-34, 16]].map(q => W(...q)); c.fillStyle = 'rgba(13,14,56,.1)'; c.beginPath(); hullPts(P.concat(P.map(([a, b]) => [a + SUN.x * L, b + SUN.y * L]))).forEach(([a, b], n) => n ? c.lineTo(a, b) : c.moveTo(a, b)); c.fill(); }
  c.rotate(ang);
  const g0 = c.createRadialGradient(0, 0, 14, 0, 0, 52); g0.addColorStop(0, 'rgba(255,60,200,.42)'); g0.addColorStop(1, 'rgba(160,60,255,0)'); c.fillStyle = g0; c.save(); c.scale(1, .68); circ(c, 0, 0, 52); c.fill(); c.restore(); // neon underglow
  for (const s of [-1, 1]) { const b = c.createLinearGradient(34, 0, 96, 0); b.addColorStop(0, 'rgba(255,240,180,.5)'); b.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = b; c.beginPath(); c.moveTo(33, s * 8); c.lineTo(96, s * 8 - 15); c.lineTo(96, s * 8 + 15); c.closePath(); c.fill(); }
  c.fillStyle = '#15131c'; for (const wx of [-21, 20]) for (const s of [-1, 1]) { rr(c, wx - 7, s * 16 - 3.5, 14, 7, 2.5); fs(c, '#1b1a22', OL, 1.2); }
  for (const s of [-1, 1]) { rr(c, 17, s * 20 - 2.5, 6, 5, 2); fs(c, '#2b2540', OL, 1.4); } // mirrors
  c.beginPath(); c.moveTo(-32, -16); c.lineTo(20, -17); c.quadraticCurveTo(33, -16, 35, -9); c.lineTo(35, 9); c.quadraticCurveTo(33, 16, 20, 17); c.lineTo(-32, 16); c.quadraticCurveTo(-35, 15, -35, 11); c.lineTo(-35, -11); c.quadraticCurveTo(-35, -15, -32, -16); c.closePath();
  const g = c.createLinearGradient(0, -17, 0, 17); g.addColorStop(0, '#8d55ff'); g.addColorStop(.22, '#6a2ee0'); g.addColorStop(.7, '#45199f'); g.addColorStop(1, '#2a0d6b'); fs(c, g, OL, 2.4);
  c.save(); c.clip(); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff4f9e'; c.fillRect(-36 + i * 6, -17, 6, 3.4); c.fillRect(-36 + i * 6, 13.6, 6, 3.4); } c.restore(); // candy-stripe edges
  c.beginPath(); c.moveTo(14, -13); c.quadraticCurveTo(25, -12, 26, 0); c.quadraticCurveTo(25, 12, 14, 13); c.quadraticCurveTo(17, 0, 14, -13); c.closePath(); const gw = c.createLinearGradient(14, -13, 26, 13); gw.addColorStop(0, '#d9f4ff'); gw.addColorStop(.45, '#5fb4e6'); gw.addColorStop(1, '#173a66'); fs(c, gw, OL, 1.8);
  c.strokeStyle = '#ffffffb0'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(18.5, -8); c.lineTo(20.5, -1); c.stroke(); c.strokeStyle = '#ffffff30'; c.lineWidth = 1; c.beginPath(); c.moveTo(29, -9); c.lineTo(29, 9); c.stroke();
  rr(c, -29, -11, 39, 22, 3.5); fs(c, '#38148a', '#1c0a4b', 1.3); c.strokeStyle = '#c9c3dd'; c.lineWidth = 1.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-30, s * 10.5); c.lineTo(11, s * 10.5); c.stroke(); } for (const a of [-26, -9.5, 7]) { c.beginPath(); c.moveTo(a, -10.5); c.lineTo(a, 10.5); c.stroke(); } // roof rack
  circ(c, -20, -3, 6); fs(c, '#d8ab69', OL, 1.4); circ(c, -17, 5, 5); fs(c, '#c9954f', OL, 1.4); c.fillStyle = '#7a4a1c'; c.font = 'bold 7px Rubik'; c.textAlign = 'center'; c.fillText('$', -20, -.6); // loot sacks
  drawLolly(c, -1, 0, 8.5, t * 1.4);
  for (const s of [-1, 1]) { rr(c, 32, s * 11 - 2.6, 4, 5.2, 1.6); fs(c, '#fff3b8', OL, 1); rr(c, -36, s * 11 - 2.6, 3, 5.2, 1); fs(c, '#ff2f55', OL, 1); }
  if (door) { c.fillStyle = '#ffd98a'; rr(c, -15, 13, 24, 5, 1); fs(c, '#ffd98a', OL, 1.2); rr(c, -33, 17, 20, 3.4, 1.5); fs(c, '#6a2ee0', OL, 1.2); const gl = c.createRadialGradient(-3, 18, 1, -3, 18, 24); gl.addColorStop(0, 'rgba(255,205,110,.55)'); gl.addColorStop(1, 'rgba(255,205,110,0)'); c.fillStyle = gl; c.beginPath(); c.moveTo(-15, 18); c.lineTo(9, 18); c.lineTo(19, 40); c.lineTo(-25, 40); c.fill(); }
  c.restore();
}
function drawLolly(c, x, y, r, a) { // big spinning swirl lollipop
  c.save(); c.translate(x, y); circ(c, 0, 0, r); fs(c, '#fff'); c.save(); circ(c, 0, 0, r); c.clip(); c.rotate(a);
  for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.fillStyle = i % 2 ? '#ff4f9e' : '#ffd21f'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .75, -r * .1, r * .85, r * .75); c.lineTo(r * .25, r * 1.15); c.quadraticCurveTo(r * .42, r * .4, 0, 0); c.fill(); } c.restore();
  c.strokeStyle = OL; c.lineWidth = Math.max(1.4, r * .15); circ(c, 0, 0, r); c.stroke(); c.strokeStyle = '#ffffffc0'; c.lineWidth = r * .14; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, r * .72, 3.6, 4.6); c.stroke(); c.restore();
}

// ---------- the getaway van, from the side (win scene) ----------
// Origin: on the ground, middle of the van, facing right. About 148 wide and 105 tall.
function drawVanSide(c, o) {
  const { t, spin = 0, door = 0, pitch = 0, drop = 0, brake = 0, lights = 1, shake = 0 } = o, lin = (x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([k, v]) => g.addColorStop(k, v)); return g; };
  c.save(); c.lineJoin = c.lineCap = 'round';
  // shadow, neon glow on the floor, headlight beam
  for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(4,3,16,.2)'; ell(c, 7 + i * 2, 2, 74 + i * 4, 5 + i * 2.2); c.fill(); }
  c.save(); c.scale(1, .16); const ng = c.createRadialGradient(0, 0, 10, 0, 0, 96); const nk = .55 + .12 * Math.sin(t * 5); ng.addColorStop(0, `rgba(255,60,200,${nk})`); ng.addColorStop(.6, `rgba(150,60,255,${nk * .55})`); ng.addColorStop(1, 'rgba(120,60,255,0)'); c.fillStyle = ng; circ(c, 0, 0, 96); c.fill(); c.restore();
  if (lights > 0) { c.fillStyle = lin(72, 0, 190, 0, [0, `rgba(255,240,180,${.42 * lights})`], [1, 'rgba(255,240,180,0)']); c.beginPath(); c.moveTo(71, -29); c.lineTo(190, -46); c.lineTo(190, 5); c.lineTo(71, -21); c.closePath(); c.fill(); }
  const wheel = wx => {
    circ(c, wx, -12.5, 12.8); fs(c, '#17161d', '#08070c', 2.4); c.save(); c.translate(wx, -12.5); c.rotate(spin); c.strokeStyle = '#34323d'; c.lineWidth = 1.6; for (let i = 0; i < 14; i++) { c.rotate(.4488); c.beginPath(); c.moveTo(11, 0); c.lineTo(12.6, .6); c.stroke(); }
    circ(c, 0, 0, 8.4); fs(c, lin(-8, -8, 8, 8, [0, '#fff'], [.5, '#a7a4b8'], [1, '#5b5870']), '#08070c', 1.4); for (let i = 0; i < 5; i++) { c.rotate(1.2566); c.beginPath(); c.moveTo(1.4, -1.8); c.lineTo(7.4, -2.8); c.lineTo(7.4, 1.2); c.closePath(); c.fillStyle = '#28203f'; c.fill(); } circ(c, 0, 0, 2.7); fs(c, '#ffd21f', '#08070c', 1); c.restore();
  };
  // body (rocks on its springs, wheels stay on the floor)
  c.save(); c.translate(Math.sin(t * 47) * shake, drop + Math.sin(t * 31) * shake); c.translate(0, -14); c.rotate(pitch); c.translate(0, 14);
  c.fillStyle = '#0d0a16'; rr(c, -66, -19, 130, 10, 3); c.fill(); // underbody
  rr(c, -76, -13, 12, 4, 2); fs(c, lin(0, -13, 0, -9, [0, '#e9e7f2'], [1, '#6e6b80']), OL, 1.2); // exhaust
  // things on the roof
  c.save(); c.translate(-61, -78); c.rotate(-.12 + Math.sin(t * 7) * (.04 + shake * .1)); c.strokeStyle = OL; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -19); c.stroke(); c.beginPath(); c.moveTo(0, -19); c.quadraticCurveTo(-7, -20 + Math.sin(t * 9) * 2, -13, -15); c.lineTo(0, -11); c.closePath(); fs(c, '#ff4f9e', OL, 1.3); c.restore();
  for (const [x, r, col] of [[-43, 9, '#d8ab69'], [-27, 8, '#c9954f']]) { c.beginPath(); c.moveTo(x - r, -80); c.quadraticCurveTo(x - r * 1.1, -80 - r * 1.3, x - 2.5, -80 - r * 1.5); c.lineTo(x - 4.5, -80 - r * 1.95); c.lineTo(x + 4.5, -80 - r * 1.95); c.lineTo(x + 2.5, -80 - r * 1.5); c.quadraticCurveTo(x + r * 1.1, -80 - r * 1.3, x + r, -80); c.closePath(); fs(c, lin(x - r, 0, x + r, 0, [0, shade(col, .25)], [1, shade(col, -.25)]), OL, 1.8); c.strokeStyle = '#7a4a1c'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - 3, -80 - r * 1.52); c.lineTo(x + 3, -80 - r * 1.52); c.stroke(); c.fillStyle = '#6b3f16'; c.font = `bold ${r}px Rubik`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('$', x, -80 - r * .35); }
  c.save(); c.translate(4, -79); c.rotate(Math.sin(t * 6) * .03 - pitch * 1.5); c.strokeStyle = OL; c.lineWidth = 4.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -10); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.stroke(); drawLolly(c, 0, -20, 12, t * 1.6); c.restore();
  c.strokeStyle = OL; c.lineWidth = 4; c.beginPath(); c.moveTo(-56, -81); c.lineTo(18, -81); c.stroke(); c.strokeStyle = '#d6d2e6'; c.lineWidth = 2; c.stroke(); for (const x of [-54, -18, 16]) { c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.moveTo(x, -80); c.lineTo(x, -76); c.stroke(); } // rack
  // shell
  const shell = () => { c.beginPath(); c.moveTo(-66, -77); c.lineTo(22, -77); c.quadraticCurveTo(33, -77, 39, -68); c.lineTo(51, -46); c.quadraticCurveTo(69, -43, 72, -34); c.lineTo(73, -14); c.quadraticCurveTo(73, -11, 69, -11); c.lineTo(-69, -11); c.quadraticCurveTo(-73, -11, -73, -15); c.lineTo(-72, -70); c.quadraticCurveTo(-71, -77, -66, -77); c.closePath(); };
  shell(); fs(c, lin(0, -77, 0, -11, [0, '#9d68ff'], [.09, '#7a3df2'], [.42, '#5a24cc'], [.7, '#3b1296'], [1, '#1f0859']), OL, 3.2);
  c.save(); shell(); c.clip();
  c.fillStyle = '#17102e'; c.fillRect(-80, -30, 160, 22); // dark lower half with a gold line and candy stripes
  for (let i = 0; i < 17; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff4f9e'; c.beginPath(); c.moveTo(-80 + i * 10, -30); c.lineTo(-70 + i * 10, -30); c.lineTo(-74 + i * 10, -24.5); c.lineTo(-84 + i * 10, -24.5); c.fill(); } c.fillStyle = '#ffd21f'; c.fillRect(-80, -31.6, 160, 1.7);
  c.fillStyle = lin(0, -77, 0, -66, [0, '#ffffff90'], [1, '#ffffff00']); c.fillRect(-72, -77, 112, 11); // gloss
  const sw = ((t * 34) % 420) - 130; c.fillStyle = '#ffffff1c'; c.beginPath(); c.moveTo(sw, -80); c.lineTo(sw + 15, -80); c.lineTo(sw - 7, -8); c.lineTo(sw - 22, -8); c.fill(); // moving reflection
  c.restore();
  // cab window with the driver
  const win = () => { c.beginPath(); c.moveTo(16, -69); c.lineTo(27, -69); c.quadraticCurveTo(31, -69, 34, -64); c.lineTo(43, -47); c.quadraticCurveTo(43.5, -45, 41, -45); c.lineTo(16, -45); c.quadraticCurveTo(14, -45, 14, -47); c.lineTo(14, -67); c.quadraticCurveTo(14, -69, 16, -69); c.closePath(); };
  win(); fs(c, lin(14, -69, 40, -45, [0, '#28385f'], [1, '#0d1430']), OL, 2.4); c.save(); win(); c.clip();
  { const hy = -52 - drop * .6 + Math.sin(t * 5) * .5; c.fillStyle = '#1d1a28'; rr(c, 15, hy + 5, 17, 14, 5); c.fill(); circ(c, 24, hy, 7.2); fs(c, '#e8b88a', OL, 1.5); c.beginPath(); c.arc(24, hy - .8, 7.5, Math.PI, 0); c.closePath(); fs(c, '#16151d', OL, 1.4); circ(c, 24, hy - 9, 1.9); c.fillStyle = '#e3001b'; c.fill(); c.fillStyle = '#16151d'; c.fillRect(18, hy - 1.6, 13, 4); for (const ex of [25, 29]) { circ(c, ex, hy + .3, 1.3); c.fillStyle = '#fff'; c.fill(); } c.strokeStyle = '#0a0912'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(37, -44); c.lineTo(34, -53); c.stroke(); }
  c.fillStyle = '#ffffff38'; c.beginPath(); c.moveTo(29, -70); c.lineTo(35, -70); c.lineTo(23, -44); c.lineTo(17, -44); c.fill(); c.restore();
  c.strokeStyle = '#0f0636'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(11, -73); c.lineTo(11, -14); c.moveTo(47, -45); c.lineTo(47, -29); c.stroke(); rr(c, 15, -39, 8, 2.8, 1.4); fs(c, '#e6e3f2', OL, 1); rr(c, 39, -52, 6, 9, 2.4); fs(c, '#2b2540', OL, 1.5); // door lines, handle, mirror
  // the hold: warm light, shelves of candy
  if (door > 0) { const w = 39 * door; c.save(); rr(c, -46, -71, w, 57, 2); fs(c, lin(0, -71, 0, -14, [0, '#ffe2a0'], [.5, '#c9783a'], [1, '#4a2030']), OL, 2.2); rr(c, -46, -71, w, 57, 2); c.clip();
    for (const [y, n] of [[-52, 4], [-34, 4]]) { c.fillStyle = '#5b2f1c'; c.fillRect(-46, y, 40, 2.6); for (let i = 0; i < n; i++) drawCandy(c, CANDY_TYPES[(i + (y < -40 ? 0 : 2)) % 4], -41 + i * 10, y - 6.5, 13, 0); }
    circ(c, -26, -69, 2.6); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  // sliding side door (rolls back along its rail)
  c.fillStyle = '#12082f'; c.fillRect(-70, -45, 64, 1.8);
  { const dx = -46 - 22 * door; c.save(); c.translate(dx, 0); shellDoor(); c.restore(); }
  function shellDoor() { rr(c, 0, -72, 39, 59, 3); const op = door > .02; fs(c, lin(0, -72, 0, -13, [0, '#8a4dff'], [.4, '#5f28d4'], [.66, '#3d149a'], [1, '#22095f']), OL, op ? 2.4 : 1.6);
    c.save(); rr(c, 0, -72, 39, 59, 3); c.clip(); c.fillStyle = '#17102e'; c.fillRect(0, -30, 39, 18); c.fillStyle = '#ffd21f'; c.fillRect(0, -31.6, 39, 1.7); for (let i = -1; i < 5; i++) { c.fillStyle = (i + 5) % 2 ? '#fff' : '#ff4f9e'; c.beginPath(); c.moveTo(i * 10 + 4, -30); c.lineTo(i * 10 + 14, -30); c.lineTo(i * 10 + 10, -24.5); c.lineTo(i * 10, -24.5); c.fill(); } c.restore();
    rr(c, 31, -43, 4.5, 8, 1.5); fs(c, '#e6e3f2', OL, 1); }
  // painted sign, across the body when shut, on the door and tail when open
  if (door < .5) { c.save(); c.globalAlpha = 1 - door * 2; c.translate(-30, -53); c.rotate(-.045); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = '#12082f'; c.font = '11px Anton'; c.strokeText('TOTALLY NOT A', 0, -10); c.fillStyle = '#fff'; c.fillText('TOTALLY NOT A', 0, -10); c.font = '19px Anton'; c.strokeText('CANDY VAN', 0, 4); c.fillStyle = '#ffd21f'; c.fillText('CANDY VAN', 0, 4); c.restore(); }
  // front and back details
  rr(c, 66, -34, 7, 11, 3); fs(c, lights > 0 ? '#fff6cf' : '#cfc9b8', OL, 1.7); if (lights > 0) { const g = c.createRadialGradient(71, -28, 0, 71, -28, 17); g.addColorStop(0, `rgba(255,245,190,${.95 * lights})`); g.addColorStop(1, 'rgba(255,245,190,0)'); c.fillStyle = g; circ(c, 71, -28, 17); c.fill(); }
  rr(c, -74.5, -41, 5.5, 12, 2); fs(c, brake > 0 ? '#ff5a76' : '#c21233', OL, 1.5); if (brake > 0) { const g = c.createRadialGradient(-73, -35, 0, -73, -35, 20); g.addColorStop(0, `rgba(255,40,80,${.8 * brake})`); g.addColorStop(1, 'rgba(255,40,80,0)'); c.fillStyle = g; circ(c, -73, -35, 20); c.fill(); }
  for (const [x, w] of [[58, 18], [-76, 14]]) { rr(c, x, -17, w, 6.5, 2.6); fs(c, lin(0, -17, 0, -10.5, [0, '#fff'], [.5, '#a9a6bb'], [1, '#55526a']), OL, 1.6); }
  rr(c, -22, -20.5, 24, 8, 1.6); fs(c, '#ffd21f', OL, 1.2); c.fillStyle = '#17102e'; c.font = 'bold 6px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('5W33T', -10, -16.2);
  for (const wx of [-46, 46]) { c.beginPath(); c.arc(wx, -12.5, 16.6, Math.PI, 0); c.lineTo(wx + 16.6, -10); c.lineTo(wx - 16.6, -10); c.closePath(); c.fillStyle = '#08060f'; c.fill(); c.strokeStyle = '#8a4dff'; c.lineWidth = 2; c.beginPath(); c.arc(wx, -12.5, 17.2, Math.PI + .06, -.06); c.stroke(); }
  c.restore();
  wheel(-46); wheel(46);
  c.restore();
}
