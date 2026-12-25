// ===== FLOORS: textured ground for every place, the seams between two floors, and the tall grass and flowers that sway =====
// Everything here is painted once into the level picture, except the grass tufts and flowers (they go in G.plants and sway).

const vnoise = (x, y, s, k = 0) => { // smooth noise 0..1, s = size of a blob in px
  x /= s; y /= s; const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hsh(xi, yi, k), b = hsh(xi + 1, yi, k), d = hsh(xi, yi + 1, k), e = hsh(xi + 1, yi + 1, k); return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v;
};
const lg = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(s.length > 1 ? i / (s.length - 1) : 0, v)); return g; };
function mottle(c, col, X, Y, amp, s, k, n = 4) { // soft lighter and darker patches so a big floor never looks flat
  const q = TILE / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = shade(col, (vnoise(X + i * q + q / 2, Y + j * q + q / 2, s, k) - .5) * amp); c.fillRect(X + i * q, Y + j * q, q + .4, q + .4); }
}

function drawFloor(c, kind, c1, c2, x, y, tx, ty, theme) {
  const r = hsh(tx, ty, 7), H = (i) => hsh(tx, ty, i);
  c.fillStyle = c1; c.fillRect(x, y, TILE, TILE);
  if (kind === 'grass') {
    mottle(c, c1, x, y, .22, 74, 1); c.lineWidth = 1.1; c.lineCap = 'round';
    for (let i = 0; i < 18; i++) { const a = x + 1 + H(i) * 30, b = y + 4 + H(i + 20) * 27, l = H(i + 40); c.strokeStyle = l < .4 ? shade(c1, -.17) : l < .78 ? shade(c1, .16) : shade(c1, -.08); c.beginPath(); c.moveTo(a, b); c.lineTo(a + (l - .5) * 2.6, b - 2.6 - l * 2.4); c.stroke(); }
    if (r < .2) { c.fillStyle = shade(c1, -.13); for (let i = 0; i < 3; i++) { const a = x + 8 + H(60) * 16 + Math.cos(i * 2.1) * 2.3, b = y + 8 + H(61) * 16 + Math.sin(i * 2.1) * 2.3; circ(c, a, b, 1.9); c.fill(); } } // clover
  } else if (kind === 'sand') {
    mottle(c, c1, x, y, .13, 60, 2);
    c.strokeStyle = shade(c1, -.1); c.lineWidth = 1; for (let i = 0; i < 3; i++) { const b = y + 5 + i * 10 + H(i) * 4, a = x + H(i + 5) * 10; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + 6, b - 2.4, a + 12, b); c.quadraticCurveTo(a + 17, b + 2, a + 21, b); c.stroke(); }
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 3 ? c2 : shade(c1, .3); c.fillRect(x + H(i + 10) * 30, y + H(i + 30) * 30, 1.6, 1.6); }
    if (r < .1) { c.fillStyle = '#b9b3a6'; ell(c, x + 8 + H(50) * 16, y + 8 + H(51) * 16, 2.6, 1.9); c.fill(); c.fillStyle = '#e4dfd3'; ell(c, x + 7.4 + H(50) * 16, y + 7.5 + H(51) * 16, 1.2, .8); c.fill(); }
  } else if (kind === 'wood') { // boards with their own tint, staggered ends and a bit of grain
    for (let i = 0; i < 4; i++) {
      const gy = ty * 4 + i, Y = y + i * 8, L = 52, off = hsh(gy, 3, 1) * L, X0 = tx * TILE + off; let a = 0;
      while (a < TILE) { const id = Math.floor((X0 + a) / L), e = Math.min(TILE, (id + 1) * L - X0), t = hsh(id, gy, 2); c.fillStyle = shade(c1, (t - .5) * .2); c.fillRect(x + a, Y, e - a + .3, 8);
        if (a > 0) { c.fillStyle = shade(c2, -.25); c.fillRect(x + a - .5, Y, 1, 8); } a = e; }
      c.fillStyle = shade(c2, -.12); c.fillRect(x, Y + 7.2, TILE, .9); c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(x, Y, TILE, .8);
      c.strokeStyle = shade(c2, -.06); c.lineWidth = .6; for (let k = 0; k < 2; k++) { const a0 = x + hsh(tx, gy, k + 4) * 20, b = Y + 2.4 + k * 2.6; c.beginPath(); c.moveTo(a0, b); c.quadraticCurveTo(a0 + 5, b + (k ? -1 : 1), a0 + 11, b); c.stroke(); }
      if (hsh(tx, gy, 9) < .06) { ell(c, x + 6 + hsh(tx, gy, 10) * 20, Y + 4, 1.8, 1.2); c.fillStyle = shade(c2, -.3); c.fill(); }
    }
  } else if (kind === 'tile') {
    const n = theme === 'pool' ? 2 : 1, q = TILE / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const X = x + i * q, Y = y + j * q, gx = tx * n + i, gy = ty * n + j, col = shade((gx + gy) % 2 ? c2 : c1, (hsh(gx, gy, 3) - .5) * .05);
      c.fillStyle = col; c.fillRect(X, Y, q, q); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(X + 1, Y + 1, q - 2, 1); c.fillRect(X + 1, Y + 1, 1, q - 2);
      c.fillStyle = shade(col, -.1); c.fillRect(X + 1, Y + q - 1.6, q - 1, 1); c.fillRect(X + q - 1.6, Y + 1, 1, q - 1);
      c.fillStyle = shade(c2, -.24); c.fillRect(X, Y, q, .8); c.fillRect(X, Y, .8, q);
      if (n === 1 && hsh(gx, gy, 5) < .3) { c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + 7, Y + 21); c.lineTo(X + 17, Y + 8); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(X + 13, Y + 23); c.lineTo(X + 21, Y + 12.5); c.stroke(); }
    }
    if (theme === 'pool' && r < .5) { c.fillStyle = 'rgba(120,200,235,.2)'; ell(c, x + 8 + H(1) * 16, y + 8 + H(2) * 16, 5 + H(3) * 5, 3 + H(4) * 2); c.fill(); }
  } else if (kind === 'marble') { // polished slabs with veins and little dark diamonds where four slabs meet
    const col = (tx + ty) % 2 ? c2 : c1; c.fillStyle = col; c.fillRect(x, y, TILE, TILE);
    c.save(); c.beginPath(); c.rect(x, y, TILE, TILE); c.clip();
    c.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 2; i++) { const a = x - 20 + vnoise(tx * 32, ty * 32, 90, i + 4) * 50 + i * 22; c.beginPath(); c.moveTo(a, y + TILE); c.lineTo(a + 26, y); c.lineTo(a + 31 + i * 3, y); c.lineTo(a + 5 + i * 3, y + TILE); c.fill(); }
    for (let i = 0; i < 2; i++) { c.strokeStyle = `rgba(118,104,92,${.07 + H(i + 20) * .1})`; c.lineWidth = .6 + H(i + 30) * .8; c.beginPath(); c.moveTo(x + H(i) * 32, y - 1); c.bezierCurveTo(x + H(i + 3) * 32, y + 10, x + H(i + 6) * 32, y + 20, x + H(i + 9) * 32, y + 33); c.stroke(); }
    c.restore(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + .8, y + .8, TILE - 1, .9); c.fillStyle = shade(c2, -.2); c.fillRect(x, y, TILE, .8); c.fillRect(x, y, .8, TILE);
    c.fillStyle = shade(c2, -.42); c.beginPath(); c.moveTo(x, y - 3.4); c.lineTo(x + 3.4, y); c.lineTo(x, y + 3.4); c.lineTo(x - 3.4, y); c.fill();
  } else if (kind === 'carpet' || kind === 'rug') {
    mottle(c, c1, x, y, .1, 80, 3);
    c.fillStyle = c2; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) c.fillRect(x + i * 4 + 1.4, y + j * 4 + 1.4, 1.1, 1.1); // weave
    const hi = shade(c1, .2), lo = shade(c1, -.25);
    if (kind === 'rug') { const cols = ['#ffd54f', '#ff8a65', '#aed581', '#f8bbd0', '#fff']; c.globalAlpha = .9; circ(c, x + 16, y + 16, 5.4); c.fillStyle = cols[(tx * 3 + ty * 5) % 5]; c.fill(); c.globalAlpha = 1; c.fillStyle = c1; circ(c, x + 16, y + 16, 2.6); c.fill(); c.fillStyle = hi; for (const [a, b] of [[0, 0], [32, 0], [0, 32], [32, 32]]) { circ(c, x + a, y + b, 2.4); c.fill(); } }
    else if (theme === 'library') { c.strokeStyle = lo; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 16, y); c.lineTo(x + 32, y + 16); c.lineTo(x + 16, y + 32); c.lineTo(x, y + 16); c.closePath(); c.stroke(); c.fillStyle = '#d9a441'; c.globalAlpha = .75; for (const [a, b] of [[16, 16], [0, 0], [32, 0], [0, 32], [32, 32]]) { c.beginPath(); c.moveTo(x + a, y + b - 3); c.lineTo(x + a + 3, y + b); c.lineTo(x + a, y + b + 3); c.lineTo(x + a - 3, y + b); c.fill(); } c.globalAlpha = 1; }
    else if (theme === 'cinema') { c.fillStyle = '#ffcf5a'; c.globalAlpha = (tx + ty) % 2 ? .5 : .28; const s = (tx + ty) % 2 ? 4.4 : 3; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? s * .45 : s; c.lineTo(x + 16 + Math.cos(a) * q, y + 16 + Math.sin(a) * q); } c.fill(); c.globalAlpha = .5; c.strokeStyle = hi; c.lineWidth = 1; c.beginPath(); c.arc(x, y, 9, 0, Math.PI / 2); c.stroke(); c.beginPath(); c.arc(x + 32, y + 32, 9, Math.PI, Math.PI * 1.5); c.stroke(); c.globalAlpha = 1; }
    else if (theme === 'airport') { c.strokeStyle = hi; c.lineWidth = 1.6; c.globalAlpha = .55; c.beginPath(); c.moveTo(x + 4, y + 20); c.lineTo(x + 16, y + 10); c.lineTo(x + 28, y + 20); c.stroke(); c.globalAlpha = 1; c.fillStyle = lo; c.fillRect(x, y + 31, TILE, 1); }
    else if (theme === 'museum') { c.fillStyle = hi; c.globalAlpha = .35; c.fillRect(x, y + 15, TILE, 2); c.fillRect(x + 15, y, 2, TILE); c.globalAlpha = 1; }
    else { c.strokeStyle = (tx + ty) % 2 ? hi : lo; c.globalAlpha = .45; c.lineWidth = 1; c.beginPath(); for (let i = -32; i < 32; i += 8) { if ((tx + ty) % 2) { c.moveTo(x + i, y + 32); c.lineTo(x + i + 32, y); } else { c.moveTo(x + i, y); c.lineTo(x + i + 32, y + 32); } } c.save(); c.beginPath(); c.rect(x, y, TILE, TILE); c.clip(); c.beginPath(); for (let i = -32; i < 32; i += 8) { if ((tx + ty) % 2) { c.moveTo(x + i, y + 32); c.lineTo(x + i + 32, y); } else { c.moveTo(x + i, y); c.lineTo(x + i + 32, y + 32); } } c.stroke(); c.restore(); c.globalAlpha = 1; c.fillStyle = lo; c.fillRect(x, y, TILE, .8); c.fillRect(x, y, .8, TILE); } // office carpet tiles
  } else if (kind === 'concrete') { // big paving slabs
    mottle(c, c1, x, y, .12, 56, 4);
    for (let i = 0; i < 12; i++) { c.fillStyle = i % 3 ? c2 : shade(c1, .25); c.fillRect(x + H(i) * 31, y + H(i + 40) * 31, 1.4, 1.4); }
    c.fillStyle = shade(c2, -.28); if (tx % 2 === 0) c.fillRect(x, y, 1.2, TILE); if (ty % 2 === 0) c.fillRect(x, y, TILE, 1.2); c.fillStyle = 'rgba(255,255,255,.22)'; if (tx % 2 === 0) c.fillRect(x + 1.2, y, .9, TILE); if (ty % 2 === 0) c.fillRect(x, y + 1.2, TILE, .9);
    if (r < .12) { c.fillStyle = 'rgba(70,60,50,.13)'; ell(c, x + 16, y + 16, 9 + H(2) * 5, 6 + H(3) * 4); c.fill(); }
  } else if (kind === 'asphalt') {
    mottle(c, c1, x, y, .16, 64, 5);
    for (let i = 0; i < 22; i++) { c.fillStyle = i % 4 === 0 ? shade(c1, .3) : i % 4 === 1 ? shade(c1, -.3) : c2; c.fillRect(x + H(i) * 31, y + H(i + 40) * 31, 1.3, 1.3); }
    if (r < .1) { c.strokeStyle = shade(c1, -.38); c.lineWidth = .9; c.beginPath(); c.moveTo(x + 3, y + H(1) * 30); c.lineTo(x + 12, y + H(2) * 30); c.lineTo(x + 20, y + H(3) * 30); c.lineTo(x + 30, y + H(4) * 30); c.stroke(); }
  } else if (kind === 'brick') { // paving bricks, every one a slightly different colour
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const gy = ty * 4 + i, o = gy % 2 ? 8 : 0, X = x + j * 16 - o, id = tx * 2 + j - (gy % 2); c.fillStyle = shade(c1, (hsh(id, gy, 2) - .5) * .26);
      for (const a of (o && j === 0 ? [X, X + 32] : [X])) { const l = Math.max(x, a), e = Math.min(x + TILE, a + 16); if (e <= l) continue; if (a !== X) c.fillStyle = shade(c1, (hsh(id + 2, gy, 2) - .5) * .26); c.fillRect(l, y + i * 8, e - l, 8); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(l, y + i * 8 + .8, e - l, .8); c.fillStyle = shade(c2, -.3); if (a >= x) c.fillRect(a, y + i * 8, .9, 8); }
      c.fillStyle = shade(c2, -.3); c.fillRect(x, y + i * 8, TILE, .9); }
  }
}

// which tiles use the second floor of the place (rug, sand pit, red carpet...)
function altGrid(at) {
  return [...Array(MH)].map((_, y) => [...Array(MW)].map((_, x) => { const ch = at(x, y); return ch === ',' || (ch !== '.' && ch !== '#' && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => at(x + a, y + b) === ',').length >= 2); }));
}
// the seam where the second floor meets the main one: grass creeping onto sand, a rug's border and fringe, gold trim on a red carpet
function floorEdges(c, map, th, at, alt) {
  const kind = th.alt[0], A = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && alt[y][x], c1 = th.alt[1];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (!alt[y][x]) continue; const X = x * TILE, Y = y * TILE;
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy], d) => {
      if (A(x + dx, y + dy) || at(x + dx, y + dy) === '#') return;
      c.save(); c.translate(X + 16, Y + 16); c.rotate(d * Math.PI / 2); // now the edge is the top side: y = -16, x from -16 to 16
      if (kind === 'sand') { c.fillStyle = shade(th.alt[2], -.16); c.fillRect(-16, -16, 32, 1.6); for (let i = 0; i < 7; i++) { const a = -16 + i * 4.6 + hsh(x * 4 + d, y, i) * 3, h = 2.5 + hsh(x, y * 4 + d, i) * 4.5; c.fillStyle = i % 2 ? th.floor[1] : shade(th.floor[1], -.14); c.beginPath(); c.moveTo(a - 2.2, -16.5); c.lineTo(a + (hsh(i, x, y) - .5) * 3, -16 + h); c.lineTo(a + 2.2, -16.5); c.fill(); } }
      else if (kind === 'rug') { c.fillStyle = shade(c1, -.35); c.fillRect(-16, -16, 32, 1.2); c.fillStyle = '#ffd54f'; c.fillRect(-16, -14.8, 32, 2.6); c.fillStyle = '#fff'; c.fillRect(-16, -11.4, 32, 1); c.strokeStyle = '#f3ead2'; c.lineWidth = 1.1; if (d % 2 === 1) { c.beginPath(); for (let i = -14; i < 16; i += 3.4) { c.moveTo(i, -16); c.lineTo(i + .6, -19.6); } c.stroke(); } }
      else if (kind === 'carpet') { const gold = map.theme !== 'airport'; c.fillStyle = shade(c1, -.4); c.fillRect(-16, -16, 32, 1); c.fillStyle = gold ? '#e2b64c' : shade(c1, .45); c.fillRect(-16, -15, 32, 2); c.fillStyle = gold ? '#fff0b3' : '#fff'; c.globalAlpha = .6; c.fillRect(-16, -15, 32, .7); }
      else { c.fillStyle = shade(th.alt[2], -.32); c.fillRect(-16, -16, 32, 1.3); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-16, -14.7, 32, 1); }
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
