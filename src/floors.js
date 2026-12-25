// ===== FLOORS: textured ground for every place, the seams between two floors, and the tall grass and flowers that sway =====
// Everything here is painted once into the level picture, except the grass tufts and flowers (they go in G.plants and sway).

const vnoise = (x, y, s, k = 0) => { // smooth noise 0..1, s = size of a blob in px
  x /= s; y /= s; const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hsh(xi, yi, k), b = hsh(xi + 1, yi, k), d = hsh(xi, yi + 1, k), e = hsh(xi + 1, yi + 1, k); return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
};
const lg = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(s.length > 1 ? i / (s.length - 1) : 0, v)); return g; };

// One piece of floor, 8 by 8 tiles, is painted once and then repeated. Dirt, puddles and worn paths go on top, so you never see it repeat.
const TEX = new Map(), TS8 = 256;
function floorTex(kind, c1, c2, res, theme) {
  const key = [kind, c1, res, theme].join(); let v = TEX.get(key); if (v) return v; if (TEX.size > 9) TEX.delete(TEX.keys().next().value);
  v = document.createElement('canvas'); v.width = v.height = TS8 * res; const c = v.getContext('2d'); c.scale(res, res); c.fillStyle = c1; c.fillRect(0, 0, TS8, TS8); c.lineCap = 'round'; paintTex(c, kind, c1, c2, theme); TEX.set(key, v); return v;
}
function texFill(c, kind, c1, c2, path) { // fill a path with a floor
  const k = c.__k || 1, res = Math.max(1, Math.min(3, Math.ceil(k))), v = floorTex(kind, c1, c2, res, c.__th); c.save(); c.beginPath(); path(); c.scale(1 / res, 1 / res); c.fillStyle = c.createPattern(v, 'repeat'); c.fill(); c.restore();
}
function paintTex(c, kind, c1, c2, theme) {
  const N = TS8, H = (i, k) => hsh(i, k, 61), dots = (n, col, w, h, k) => { c.fillStyle = col; for (let i = 0; i < n; i++) c.fillRect(H(i, k) * N, H(i, k + 1) * N, w, h); }, L = shade(c1, .14), D = shade(c1, -.22), DD = shade(c1, -.42), cell = (q, f) => { for (let y = 0; y < N / q; y++) for (let x = 0; x < N / q; x++) f(x * q, y * q, x, y); };
  const lines = (col, w, q, o = 0) => { c.fillStyle = col; for (let a = o; a < N; a += q) { c.fillRect(a, 0, w, N); c.fillRect(0, a, N, w); } };
  const veil = (n, r, a, k) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? `rgba(0,0,0,${a})` : `rgba(210,220,235,${a * .55})`; const x = H(i, k) * N, y = H(i, k + 1) * N, q = r * (.5 + H(i, k + 2)); for (const [u, v] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) { c.beginPath(); c.ellipse(x + u, y + v, q, q * .7, H(i, k + 3) * 3, 0, 7); c.fill(); } } }; // broad uneven patches
  if (kind === 'grass') {
    veil(26, 30, .05, 1); for (const [n, col, l, k] of [[1100, shade(c1, -.32), 3.2, 10], [900, shade(c1, .1), 2.8, 20], [560, shade(c1, -.14), 3.8, 30], [260, shade(c1, .22), 2.6, 40]]) { c.strokeStyle = col; c.lineWidth = .8; c.beginPath(); for (let i = 0; i < n; i++) { const x = H(i, k) * N, y = 3 + H(i, k + 1) * N, q = l * (.6 + H(i, k + 2) * .8); c.moveTo(x, y); c.lineTo(x + (H(i, k + 3) - .5) * 3, y - q); } c.stroke(); } dots(60, shade(c1, .34), 1, .8, 50); dots(90, '#2b2419', 1.3, 1, 52);
  } else if (kind === 'gravel') {
    veil(18, 34, .06, 1); for (const [n, f, w] of [[1500, -.34, 1.3], [1200, .1, 1.2], [700, .26, 1], [300, -.5, 1.7]]) dots(n, shade(c1, f), w, w * .8, n); for (let i = 0; i < 60; i++) { const x = H(i, 7) * 250, y = H(i, 8) * 250, q = 1 + H(i, 9) * 1.4; oval(c, 'rgba(0,0,0,.35)', x + .6, y + .7, q, q * .7); oval(c, shade(c1, .06 + H(i, 5) * .2), x, y, q, q * .7); }
  } else if (kind === 'wood') { // worn boards, staggered ends
    for (let r = 0; r < 32; r++) { const o = Math.floor(H(r, 1) * 8) * 8; for (let i = -1; i < 4; i++) { const x = i * 64 + o, t = hsh(i & 3, r, 2); c.fillStyle = shade(c1, (t - .55) * .22); c.fillRect(x, r * 8, 64, 8); c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(x, r * 8, .8, 8); c.fillRect(x + 2, r * 8 + 2, .7, .7); c.fillRect(x + 2, r * 8 + 5.4, .7, .7); } }
    c.fillStyle = 'rgba(0,0,0,.42)'; for (let r = 0; r < 32; r++) c.fillRect(0, r * 8 + 7.3, N, .7); c.fillStyle = LITE + '.07)'; for (let r = 0; r < 32; r++) c.fillRect(0, r * 8, N, .6); c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = .5; c.beginPath(); for (let i = 0; i < 180; i++) { const x = H(i, 3) * 236, y = Math.floor(H(i, 4) * 32) * 8 + 1.6 + H(i, 5) * 4.4, q = 6 + H(i, 6) * 14; c.moveTo(x, y); c.quadraticCurveTo(x + q / 2, y + (H(i, 7) - .5) * 1.6, x + q, y); } c.stroke();
  } else if (kind === 'lino') { // school vinyl: marbled tiles, waxed too often
    cell(32, (x, y, i, j) => { c.fillStyle = shade((i + j) % 2 ? c2 : c1, (hsh(i, j, 3) - .5) * .06); c.fillRect(x, y, 32, 32); }); dots(900, L, 1.6, .6, 11); dots(900, D, 1.6, .6, 13); dots(200, DD, 2.2, .7, 15); lines('rgba(0,0,0,.34)', .7, 32); lines(LITE + '.09)', .6, 32, .8);
  } else if (kind === 'tile') {
    const q = 32; cell(q, (x, y, i, j) => { const h = hsh(i, j, 3); c.fillStyle = shade((i + j) % 2 && theme !== 'airport' ? c2 : c1, (h - .5) * .09); c.fillRect(x, y, q, q); if (h > .93) { c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(x, y, q, q); } }); dots(500, D, 1, .8, 11); dots(500, L, 1, .8, 13); lines(LITE + '.12)', .7, q, .9); lines('rgba(0,0,0,.42)', .9, q); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .6; c.beginPath(); for (let i = 0; i < 4; i++) { const x = 32 * Math.floor(H(i, 5) * 8), y = 32 * Math.floor(H(i, 6) * 8); c.moveTo(x + 4, y); c.lineTo(x + 14, y + 12); c.lineTo(x + 12, y + 20); c.lineTo(x + 26, y + 32); } c.stroke();
  } else if (kind === 'decktile') { // small non-slip tiles round the pool
    cell(16, (x, y, i, j) => { const h = hsh(i, j, 3); c.fillStyle = shade(h < .5 ? c1 : c2, (hsh(i, j, 4) - .5) * .12); c.fillRect(x, y, 16, 16); if (h > .95) { c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x, y, 16, 16); } }); c.fillStyle = 'rgba(0,0,0,.1)'; for (let a = 4; a < N; a += 4) if (a % 16) { c.fillRect(a, 0, .7, N); } lines(LITE + '.13)', .6, 16, .8); lines('rgba(8,14,18,.5)', .9, 16); dots(240, 'rgba(14,24,26,.3)', 2, 1, 21);
  } else if (kind === 'rubber') { cell(8, (x, y) => { c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.arc(x + 4, y + 4, 1.7, 0, 7); c.fill(); }); lines('rgba(0,0,0,.45)', 1, 64); lines(LITE + '.1)', .7, 64, 1);
  } else if (kind === 'terrazzo') { // polished chips in big panels with brass strips
    cell(64, (x, y, i, j) => { c.fillStyle = shade((i + j) % 2 ? c2 : c1, (hsh(i, j, 3) - .5) * .06); c.fillRect(x, y, 64, 64); }); for (const [n, col, w] of [[1300, L, 1.2], [1300, D, 1.3], [420, DD, 1.6], [260, '#8f8478', 1.6], [200, '#5b6066', 1.8]]) dots(n, col, w, w * .8, n + w * 10); lines('rgba(0,0,0,.4)', 1.5, 64); lines('rgba(156,138,92,.5)', .7, 64, .4);
  } else if (kind === 'marble') { // honed stone with fine veins
    cell(64, (x, y, i, j) => { c.fillStyle = shade((i + j) % 2 ? c2 : c1, (hsh(i, j, 3) - .5) * .08); c.fillRect(x, y, 64, 64); c.save(); c.beginPath(); c.rect(x, y, 64, 64); c.clip(); for (let k = 0; k < 4; k++) { const a = x + hsh(i, j, k + 5) * 90 - 14; c.strokeStyle = k % 2 ? 'rgba(30,26,22,.2)' : 'rgba(214,206,190,.16)'; c.lineWidth = .5 + hsh(i, j, k + 12) * .9; c.beginPath(); c.moveTo(a, y); c.bezierCurveTo(a + 16 - hsh(i, k, j) * 30, y + 20, a - 16 + hsh(j, k, i) * 30, y + 42, a - 20 + hsh(i + k, j, 9) * 30, y + 64); c.stroke(); } c.restore(); }); lines('rgba(0,0,0,.42)', .9, 64); lines(LITE + '.12)', .6, 64, 1); cell(64, (x, y) => { for (const [u, v] of [[0, 0], [N, 0], [0, N], [N, N]]) if (x + u <= N && y + v <= N && (x || y || (!u && !v) || 1)) poly(c, '#35302b', x, y - 4, x + 4, y, x, y + 4, x - 4, y); });
  } else if (kind === 'carpet') {
    dots(1900, D, 1, .7, 11); dots(1500, L, .9, .6, 13); veil(12, 36, .05, 3);
    if (theme === 'office') { cell(32, (x, y, i, j) => { if ((i + j) % 2) { c.fillStyle = 'rgba(0,0,0,.09)'; c.fillRect(x, y, 32, 32); } c.fillStyle = 'rgba(0,0,0,.1)'; for (let a = 3; a < 32; a += 4) (i + j) % 2 ? c.fillRect(x + a, y + 1, .8, 30) : c.fillRect(x + 1, y + a, 30, .8); }); lines('rgba(0,0,0,.3)', .7, 32); }
    else if (theme === 'cinema') { c.strokeStyle = shade(c1, .18); c.lineWidth = .8; c.beginPath(); for (let a = -N; a < N; a += 32) { c.moveTo(a, 0); c.lineTo(a + N, N); c.moveTo(a + N, 0); c.lineTo(a, N); } c.stroke(); cell(32, (x, y) => { poly(c, shade(c1, -.3), x + 16, y - 3 + 16, x + 19, y + 16, x + 16, y + 19, x + 13, y + 16); }); }
    else if (theme === 'library') { cell(32, (x, y) => { c.strokeStyle = shade(c1, -.28); c.lineWidth = .9; c.strokeRect(x + 5, y + 5, 22, 22); poly(c, shade(c1, .13), x, y - 3, x + 3, y, x, y + 3, x - 3, y); }); }
    else if (theme === 'airport') { c.fillStyle = shade(c1, .1); for (let i = 0; i < 220; i++) c.fillRect(Math.floor(H(i, 5) * 64) * 4, Math.floor(H(i, 6) * 32) * 8, 9, 1.1); }
    else { c.fillStyle = 'rgba(0,0,0,.12)'; for (let a = 0; a < N; a += 8) c.fillRect(0, a, N, .8); }
  } else if (kind === 'concrete') { // cast slabs with saw cuts
    veil(24, 30, .05, 1); dots(900, D, 1.1, .9, 11); dots(700, L, 1, .8, 13); dots(120, DD, 1.5, 1.2, 15); lines('rgba(0,0,0,.45)', 1.1, 64); lines(LITE + '.12)', .7, 64, 1.2); cell(64, (x, y, i, j) => { if (hsh(i, j, 8) < .3) { c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x, y, 64, 64); } });
  } else if (kind === 'asphalt') {
    veil(24, 28, .06, 1); for (const [n, f, w] of [[1700, -.34, 1.1], [1500, .12, 1], [600, .3, .8], [500, -.55, 1.3]]) dots(n, shade(c1, f), w, w * .85, n); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .8; c.beginPath(); for (const o of [[10, 40], [150, 190]]) { let [x, y] = o; c.moveTo(x, y); for (let i = 0; i < 9; i++) { x += 6 + H(i, o[0]) * 9; y += (H(i, o[1]) - .5) * 14; c.lineTo(x, y); } } c.stroke();
  } else if (kind === 'paver') { // block paving, moss in the joints
    for (let r = 0; r < 32; r++) for (let i = -1; i < 16; i++) { const x = i * 16 + (r % 2) * 8; c.fillStyle = shade(hsh(i & 15, r, 2) < .5 ? c1 : c2, (hsh(i & 15, r, 3) - .5) * .2); c.fillRect(x, r * 8, 16, 8); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x, r * 8, .9, 8); c.fillStyle = LITE + '.08)'; c.fillRect(x + .9, r * 8 + .9, 15, .6); } c.fillStyle = 'rgba(0,0,0,.45)'; for (let r = 0; r < 32; r++) c.fillRect(0, r * 8, N, .9); dots(500, D, 1, .8, 11); dots(90, 'rgba(58,70,44,.7)', 3, 1, 15);
  }
}

// which tiles use the second floor of the place (rug, sand pit, red carpet...)
function altGrid(at) {
  return [...Array(MH)].map((_, y) => [...Array(MW)].map((_, x) => { const ch = at(x, y); return ch === ',' || (ch !== '.' && ch !== '#' && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => at(x + a, y + b) === ',').length >= 2); }));
}
const SHINY = { lino: .05, tile: .055, decktile: .05, terrazzo: .06, marble: .06 };
function drawFloor(c, map, th, at, alt) {
  const W = MW * TILE, H = MH * TILE; texFill(c, ...th.floor, () => c.rect(0, 0, W, H));
  texFill(c, ...th.alt, () => { for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (alt[y][x]) c.rect(x * TILE, y * TILE, TILE, TILE); });
  const a = SHINY[th.floor[0]]; if (a && (c.__k || 1) >= 1) { c.save(); c.beginPath(); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!alt[y][x] || SHINY[th.alt[0]]) c.rect(x * TILE, y * TILE, TILE, TILE); c.clip(); for (let i = 0; i < 11; i++) { const x = hsh(i, 1, 33) * (W + 200) - 60, w = 10 + hsh(i, 2, 33) * 40; poly(c, `rgba(206,222,255,${a * (.5 + hsh(i, 3, 33) * .6)})`, x, 0, x + w, 0, x + w - H * .42, H, x - H * .42, H); } c.restore(); } // dull reflections on polished floors
}
// where everybody walks: from the start to the van, the front door and the side exit. Grass is trodden to mud, hard floors lose their shine
function wornPath(c, map, th, at) {
  const find = ch => { for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(x, y) === ch) return [x, y]; }, V = find('V'), solid0 = '#TtHW'; if (!V) return; const soft = th.floor[0] === 'grass';
  const D = [...Array(MH)].map(() => Array(MW).fill(-1)), q = [V]; D[V[1]][V[0]] = 0; for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = y + b; if (u >= 0 && v >= 0 && u < MW && v < MH && D[v][u] < 0 && !solid0.includes(at(u, v))) { D[v][u] = D[y][x] + 1; q.push([u, v]); } } }
  const k = .2, v = document.createElement('canvas'); v.width = MW * TILE * k; v.height = MH * TILE * k; const o = v.getContext('2d'); o.scale(k, k); o.lineCap = o.lineJoin = 'round'; // painted small, so that it is soft when stretched
  for (const T of [find('C'), find('X'), find('P')]) { if (!T || D[T[1]][T[0]] < 0) continue; let [x, y] = T, last = 0; const pts = [[x, y]]; while (D[y][x] > 0) { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b], i) => [x + a, y + b, i]).filter(([a, b]) => a >= 0 && b >= 0 && a < MW && b < MH && D[b][a] === D[y][x] - 1).sort((a, b) => (a[2] === last) - (b[2] === last))[0]; last = n[2]; x = n[0]; y = n[1]; pts.push([x, y]); }
    const P = ([a, b]) => [a * TILE + 16 + (hsh(a, b, 51) - .5) * 10, b * TILE + 18 + (hsh(a, b, 52) - .5) * 10]; o.beginPath(); o.moveTo(...P(pts[0])); for (let i = 1; i < pts.length; i++) { const [u, w] = P(pts[i - 1]), [e, f] = P(pts[i]); o.quadraticCurveTo(u, w, (u + e) / 2, (w + f) / 2); } for (const [w, q] of [[34, .5], [18, .8]]) { o.strokeStyle = soft ? `rgba(60,49,35,${.42 * q})` : `rgba(12,12,16,${.13 * q})`; o.lineWidth = w; o.stroke(); } }
  c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(v, 0, 0, MW * TILE, MH * TILE);
  c.restore();
}
// the seam where the second floor meets the main one: grass creeping onto the path, a brass strip, a rubber edge
function floorEdges(c, map, th, at, alt) {
  const kind = th.alt[0], A = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && alt[y][x], grass = th.floor[0] === 'grass', lit = ['carpet', 'wood'].includes(kind) || ['carpet'].includes(th.floor[0]);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (!alt[y][x]) continue; const X = x * TILE + 16, Y = y * TILE + 16;
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy], d) => {
      if (A(x + dx, y + dy) || at(x + dx, y + dy) === '#') return; c.save(); c.translate(X, Y); c.rotate(d * Math.PI / 2); // now the edge is the top side: y = -16, x from -16 to 16
      if (grass) { bit(c, 'rgba(24,20,14,.4)', -16, -16, 32, 2); for (const [k, col] of [[0, shd(th.floor[1], -.25)], [1, shd(th.floor[1], .08)]]) { c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); for (let i = k; i < 20; i += 2) { const a = -16 + i * 1.7, l = 1.6 + hsh(x * 4 + d, y, i) * 5; c.moveTo(a, -17); c.lineTo(a + (hsh(i, x, y) - .5) * 4, -16 + l); } c.stroke(); } }
      else if (lit) { bit(c, 'rgba(0,0,0,.5)', -16, -16.8, 32, 3); bit(c, '#6d6148', -16, -16.2, 32, 1.7); bit(c, LITE + '.22)', -16, -16.2, 32, .5); }
      else { bit(c, 'rgba(0,0,0,.45)', -16, -16.4, 32, 1.8); bit(c, LITE + '.13)', -16, -14.6, 32, .7); }
      c.restore();
    });
  }
}

// ---------- tall grass and flowers (the park): painted once as small pictures, then leaned over by the wind ----------
const FLOWERS = ['poppy', 'dandelion', 'daisy', 'cornflower', 'tulip', 'allium'];
function coverSprite(kind, v, k, dark) {
  const key = ['cv', kind, v, k, dark].join(); if (SPR.has(key)) return SPR.get(key);
  const W = 22, H = 24, cv = document.createElement('canvas'); cv.width = Math.ceil(W * k); cv.height = Math.ceil(H * k); const c = cv.getContext('2d'); c.scale(k, k); c.translate(W / 2, H - 2); c.lineJoin = c.lineCap = 'round';
  const G4 = ['#1b3a24', '#2c5230', '#3d683c', '#5d8452'];
  const blade = (bx, lean, h, w, col) => { c.beginPath(); c.moveTo(bx - w, 0); c.quadraticCurveTo(bx - w * .4 + lean * .3, -h * .55, bx + lean, -h); c.quadraticCurveTo(bx + w * .7 + lean * .3, -h * .5, bx + w, 0); c.closePath(); c.fillStyle = col; c.fill(); };
  if (kind === 'tgrass') {
    const n = 6 + v % 3; for (let i = 0; i < n; i++) { const q = hsh(i, v, 31), bx = (i - (n - 1) / 2) * 2.1 + (q - .5) * 1.6, lean = (i - (n - 1) / 2) * 1.5 + (hsh(i, v, 32) - .5) * 3, h = 7.5 + hsh(i, v, 33) * 8.5; blade(bx, lean, h + 1.2, 1.9, G4[0]); }
    for (let i = 0; i < n; i++) { const q = hsh(i, v, 31), bx = (i - (n - 1) / 2) * 2.1 + (q - .5) * 1.6, lean = (i - (n - 1) / 2) * 1.5 + (hsh(i, v, 32) - .5) * 3, h = 7.5 + hsh(i, v, 33) * 8.5; blade(bx, lean, h, 1.25, G4[1 + (i + v) % 3]); }
    if (v % 4 === 3) { c.strokeStyle = '#d8c46a'; c.lineWidth = 1; c.beginPath(); c.moveTo(.5, -2); c.quadraticCurveTo(1.6, -11, 3.4, -17); c.stroke(); c.fillStyle = '#e9d98a'; for (let i = 0; i < 4; i++) { ell(c, 2.3 + i * .45, -11.5 - i * 1.8, 1.25, .8); c.fill(); } } // a seed head now and then
  } else { // flower
    const f = FLOWERS[v % FLOWERS.length], h = 11 + (v >> 3) % 4, sx = ((v >> 2) % 3 - 1) * 1.4;
    blade(-2.6, -3.4, 6, 1.3, G4[1]); blade(2.4, 3.2, 5, 1.3, G4[2]);
    c.strokeStyle = G4[0]; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sx * .3, -h * .5, sx, -h); c.stroke(); c.strokeStyle = G4[1]; c.lineWidth = 1; c.stroke();
    c.translate(sx, -h); const ol = (col) => { c.fillStyle = col; c.fill(); c.strokeStyle = '#2a1620'; c.lineWidth = .7; c.stroke(); };
    if (f === 'poppy') { for (let i = 0; i < 4; i++) { ell(c, Math.cos(i * 1.57 + .5) * 2.3, Math.sin(i * 1.57 + .5) * 2.1, 2.6, 2.3); ol(i % 2 ? '#7d2a28' : '#8a3a24'); } circ(c, 0, 0, 1.4); c.fillStyle = '#2a1620'; c.fill(); }
    else if (f === 'dandelion') { circ(c, 0, 0, 3.5); ol('#8f7a2a'); c.fillStyle = '#7a5a12'; circ(c, .4, .5, 1.9); c.fill(); c.fillStyle = '#b5a868'; circ(c, -1, -1.1, 1); c.fill(); }
    else if (f === 'daisy') { for (let i = 0; i < 7; i++) { c.save(); c.rotate(i * .898); ell(c, 0, -2.9, 1.3, 2.3); ol('#a9adb5'); c.restore(); } circ(c, 0, 0, 1.7); ol('#8a7224'); }
    else if (f === 'cornflower') { for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.047); c.beginPath(); c.moveTo(0, 0); c.lineTo(-1.6, -3.9); c.lineTo(0, -3); c.lineTo(1.6, -3.9); c.closePath(); ol('#3d4c8f'); c.restore(); } circ(c, 0, 0, 1.3); c.fillStyle = '#312e81'; c.fill(); }
    else if (f === 'tulip') { c.beginPath(); c.moveTo(-3, -4.4); c.lineTo(-1.4, -2.4); c.lineTo(0, -5); c.lineTo(1.4, -2.4); c.lineTo(3, -4.4); c.quadraticCurveTo(3.6, 1.8, 0, 2); c.quadraticCurveTo(-3.6, 1.8, -3, -4.4); c.closePath(); ol(['#7d3a4e', '#86592a', '#5f4580'][(v >> 4) % 3]); c.fillStyle = '#ffffff66'; ell(c, -1.2, -1, .7, 1.8); c.fill(); }
    else { circ(c, 0, 0, 3.6); ol('#5b3f75'); c.fillStyle = '#8a6ea0'; for (let i = 0; i < 6; i++) { circ(c, Math.cos(i * 1.2) * 1.9 - .5, Math.sin(i * 1.2) * 1.9 - .5, .75); c.fill(); } }
  }
  if (dark) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(52,48,110,.4)'; c.fillRect(0, 0, cv.width, cv.height); } // standing in a shadow
  const o = { cv, W, H }; SPR.set(key, o); return o;
}
function drawCover(c, P, t, k, push) { // P.x, P.y = where it grows from
  const s = coverSprite(P.kind, P.v, k, P.dark), w = P.t0 ? 0 : windAt(P.x, P.y, t) * .16 + Math.sin(t * 3.1 + P.s * 40) * .035 + push * Math.sin(t * 21 + P.s * 9) * .3;
  c.save(); c.translate(P.x, P.y); c.transform(1, 0, -w, 1, 0, 0); c.drawImage(s.cv, -s.W / 2, -s.H + 2, s.W, s.H); c.restore();
}
function groundCover(c, map, th, at, alt) {
  if (th.floor[0] !== 'grass') return;
  const shadeAt = (x, y) => LIVE && LIVE.shade ? LIVE.shade[(y >> 2) * MW * 8 + (x >> 2)] > 120 : false;
  const list = [];
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    if (at(x, y) === '#' || at(x, y) === 'W' || at(x, y) === 'T' || alt[y][x] || at(x, y) === 'V' || at(x, y) === 'C' || at(x, y) === 'X') continue;
    const open = at(x, y) === '.' || at(x, y) === 'K' || at(x, y) === 'G' || at(x, y) === 'P', meadow = vnoise(x * 32, y * 32, 120, 11), bloom = vnoise(x * 32, y * 32, 100, 12);
    const n = open ? (meadow > .52 ? 2 + (hsh(x, y, 70) < .5 ? 1 : 0) : hsh(x, y, 71) < .3 ? 1 : 0) : 2; // round benches and bushes too
    for (let i = 0; i < n; i++) { const px = x * TILE + 3 + hsh(x, y, 72 + i) * 26, py = open ? y * TILE + 9 + hsh(x, y, 76 + i) * 22 : y * TILE + 28 + hsh(x, y, 76 + i) * 4; list.push({ kind: 'tgrass', x: px, y: py, v: Math.floor(hsh(x, y, 80 + i) * 8), s: hsh(x, y, 84 + i) }); }
    if (open && hsh(x, y, 90) < (bloom > .56 ? .2 : .02)) { const m = bloom > .56 && hsh(x, y, 91) < .4 ? 2 : 1; for (let i = 0; i < m; i++) list.push({ kind: 'flower', x: x * TILE + 4 + hsh(x, y, 92 + i) * 24, y: y * TILE + 10 + hsh(x, y, 94 + i) * 20, v: Math.floor((bloom > .56 ? vnoise(x * 32, y * 32, 60, 13) * 3 + hsh(x, y, 96 + i) * 1.6 : hsh(x, y, 96 + i) * 6)) % 6 + 8 * Math.floor(hsh(x, y, 98 + i) * 8), s: hsh(x, y, 99 + i) }); }
  }
  list.sort((a, b) => a.y - b.y);
  for (const P of list) { P.dark = shadeAt(P.x | 0, P.y - 2 | 0); if (LIVE && P.s < (P.kind === 'flower' ? .6 : .2)) LIVE.push(P); else { P.t0 = 1; drawCover(c, P, 0, 3, 0); } } // most tufts are painted into the floor, the rest sway (keeps the iPad smooth)
}
