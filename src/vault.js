// ===== SECRET VAULT + floating lights =====
// Three clue notes are hidden in every heist. Each gives one number of the code. With all three, stand still at the wall safe
// to crack it, then escape to keep the golden candy (once per place). Not in the tutorial, and not in modes (modes never pay candy).
const VAULT_PAY = mi => 150 + 50 * mi, CRACK_T = 2.4;
function vaultSetup() {
  G.vault = null; if (G.tut || G.mode) return;
  const p = G.p, open = (x, y) => y > 0 && x > 0 && x < MW - 1 && y < MH - 1 && '.,'.includes(G.grid[y][x]), clear = (x, y, d) => !G.hides.some(h => dist(h.x, h.y, x, y) < d) && !G.vents.some(v => dist(v.a[0], v.a[1], x, y) < d || dist(v.b[0], v.b[1], x, y) < d);
  const walls = [], nooks = [];
  for (let y = 0; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const X = x * TILE + 16, Y = (y + 1) * TILE + 16;
    if (G.grid[y][x] === '#' && open(x, y + 1) && clear(X, Y, 44) && G.grid[y][x - 1] === '#' && G.grid[y][x + 1] === '#') walls.push({ x: X, y: Y, wx: X, wy: y * TILE + 13, k: hsh(x, y, G.mi + 3) - (dist(X, Y, G.van.x, G.van.y) < 200 ? 1 : 0) });
    if (open(x, y)) { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => solidAt(x + a, y + b)).length, nx = X, ny = y * TILE + 16; if (n && !onCross(nx, ny) && clear(nx, ny, 40) && dist(nx, ny, p.x, p.y) > 130) nooks.push({ x: nx, y: ny, k: Math.random() + (n > 1 ? .6 : 0) }); }
  }
  walls.sort((a, b) => b.k - a.k); nooks.sort((a, b) => b.k - a.k); // the safe is always in the same place on a map, the notes move
  const safe = walls.find(w => astar(p.x, p.y, w.x, w.y)); if (!safe) return;
  const V = G.vault = { safe, notes: [], code: [0, 0, 0].map(() => 1 + Math.floor(Math.random() * 9)), got: [], t: 0, open: 0, gold: false, done: !!(SAVE.vault || {})[G.map.id] };
  if (V.done) { V.open = 1; return; } // already emptied: the door just hangs open
  for (let gap = 190; V.notes.length < 3 && gap > 30; gap -= 40) for (const s of nooks) { if (V.notes.length >= 3) break; if (dist(s.x, s.y, safe.x, safe.y) > 90 && V.notes.every(n => dist(n.x, n.y, s.x, s.y) > gap) && astar(p.x, p.y, s.x, s.y)) V.notes.push({ x: s.x, y: s.y, r: rnd(-.5, .5), i: V.notes.length }); }
  if (V.notes.length < 3) G.vault = null;
}
function vaultUpdate(dt) {
  const V = G.vault, p = G.p; if (!V || V.done || G.over) return;
  if (V.gold) { V.open = Math.min(1, V.open + dt * 3); if (!V.in && (V.inT = (V.inT || 0) + dt) > .7) { V.in = true; G.ch.look.gold = true; sackBump(); SFX.sound('cloth', .4, .9); } return; }
  if (!SAVE.vaultTip && G.t > 6 && !G.hot && HUD.bT <= 0) { SAVE.vaultTip = true; persist(); HUD.banner('WALL SAFE|three notes on this floor hold the code', 3.4, true); }
  if (p.hidden || p.crawl || p.swim) return;
  for (const n of V.notes) if (!n.got && dist(n.x, n.y, p.x, p.y) < 24) {
    n.got = true; V.got.push(n.i); SFX.note(); G.parts.push({ k: 'page', x: n.x, y: n.y, vx: 0, vy: 0, tx: p, r: n.r, life: .42, max: .42 });
    HUD.banner(V.got.length < 3 ? `NOTE ${V.got.length} OF 3|number ${n.i + 1} is ${V.code[n.i]}` : 'CODE COMPLETE|find the wall safe', 2.2, true);
  }
  const near = dist(p.x, p.y, V.safe.x, V.safe.y) < 28;
  if (near && V.got.length < 3) { if (!V.nag) { V.nag = true; SFX.clunk(); if (!hunted()) popTxt({ x: p.x, y: p.y - 86, txt: `${3 - V.got.length} NOTE${V.got.length < 2 ? 'S' : ''} MISSING`, col: TAG_AMBER, life: 1.5, big: 1 }); } } else if (!near) V.nag = false;
  const was = V.t; V.t = near && V.got.length === 3 && handsFree() && standing() ? V.t + dt : 0; if (V.t > 0) workOn('crack', V.safe, V.t / CRACK_T, V.safe.x, V.safe.y, {}); // walking away loses the count
  if (V.t > was && Math.floor(V.t * 6) !== Math.floor(was * 6)) SFX.dial(); // dial clicks
  if (V.t >= CRACK_T) { V.gold = true; V.t = 0; SFX.vent(); burst(V.safe.wx, V.safe.wy + 6, '#ffd21f', 12); G.parts.push({ k: 'gold', x: V.safe.wx, y: V.safe.wy + 8, vx: 0, vy: 0, tx: p, life: .75, max: .75 }); HUD.banner('SAFE IS OPEN|get out to keep it', 2.6, true); }
}
function goldCandy(c, x, y, s, t = 0) { // golden wrapped candy
  c.save(); c.translate(x, y); c.scale(s / 40, s / 40); c.lineJoin = 'round'; c.rotate(-.5);
  for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 9, -3); c.quadraticCurveTo(d * 20, -16, d * 24, -11); c.lineTo(d * 20, 0); c.lineTo(d * 24, 11); c.quadraticCurveTo(d * 20, 16, d * 9, 3); c.closePath(); fs(c, '#ffc928', OL, 3); }
  const g = c.createRadialGradient(-5, -6, 1, 0, 0, 14); g.addColorStop(0, '#fffbe0'); g.addColorStop(.45, '#ffd84a'); g.addColorStop(1, '#d68a00'); circ(c, 0, 0, 12.5); fs(c, g, OL, 3);
  c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 8, 3.4, 4.6); c.stroke(); c.restore();
  if (t) { const a = Math.sin(t * 4) * .5 + .5; c.save(); c.globalAlpha = a; drawStar(c, x + s * .3, y - s * .3, s * .16, '#fff'); c.restore(); }
}
let GOLD_ICON = null; const goldIcon = () => GOLD_ICON || (GOLD_ICON = (() => { const v = document.createElement('canvas'); v.width = v.height = 72; goldCandy(v.getContext('2d'), 36, 36, 58); return v.toDataURL(); })());
function safePic(c, open) { // a small wall safe, set flush in the wall
  bit(c, 'rgba(0,0,0,.45)', -13, -10.4, 27, 22); c.fillStyle = lg(c, 0, -10, 0, 10, '#4b515b', '#23262c'); c.fillRect(-13, -10.5, 26, 20.6); bit(c, LITE + '.35)', -13, -10.5, 26, .7);
  for (const [x, y] of [[-11.6, -9], [11.6, -9], [-11.6, 8.6], [11.6, 8.6]]) { oval(c, '#14161a', x, y, .8); oval(c, '#7d858f', x - .2, y - .2, .5); }
  if (open) { c.fillStyle = lg(c, -10, 0, 10, 0, '#07080b', '#15181d'); c.fillRect(-10, -8, 20, 16); bit(c, '#2f343b', -10, .4, 20, .9); bit(c, 'rgba(0,0,0,.6)', -10, 1.3, 20, 1.6); bit(c, '#8d8877', 1, -1.4, 6, 1.8); bit(c, '#6f6a5c', 1.6, -2.2, 5, .8);
    c.fillStyle = lg(c, -19, 0, -10, 0, '#8b939d', '#4a5059'); c.beginPath(); c.moveTo(-10, -8); c.lineTo(-18.6, -5.4); c.lineTo(-18.6, 11); c.lineTo(-10, 8); c.closePath(); c.fill(); wire(c, CUT, .7, -10, -8, -18.6, -5.4, -18.6, 11, -10, 8); for (const y of [-3, 1.5, 6]) bit(c, '#b9c0c8', -20.4, y + 1.4, 2.2, 1.4); return; } // bolts stand out of the open door
  c.fillStyle = lg(c, -10, -8, 10, 8, '#9aa2ac', '#6b727c', '#4a5059'); c.fillRect(-10, -8, 20, 16); c.strokeStyle = CUT; c.lineWidth = .8; c.strokeRect(-10, -8, 20, 16); wire(c, LITE + '.4)', .5, -9.2, 7, -9.2, -7.2, 9.2, -7.2); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .5; c.strokeRect(-7.8, -6, 15.6, 12);
  for (const y of [-6, 2.6]) { bit(c, '#2a2d33', -11.4, y, 2.2, 3.6); bit(c, '#878f99', -11.4, y, .7, 3.6); } bit(c, '#1a1c21', 3.4, -4.8, 4, 6.2); for (let i = 0; i < 9; i++) bit(c, '#8d949c', 3.9 + i % 3 * 1.1, -4.2 + Math.floor(i / 3) * 1.2, .7, .7); wear(c, -9, -7, 18, 14, 9, 6, .3);
  oval(c, 'rgba(0,0,0,.4)', -2.2, .8, 5.2); oval(c, '#2a2d32', -2.6, .2, 4.9); for (let i = 0; i < 20; i++) { const a = i * .3142; wire(c, i % 5 ? '#7e858e' : '#d8d4c4', .35, -2.6 + Math.cos(a) * 3.8, .2 + Math.sin(a) * 3.8, -2.6 + Math.cos(a) * 4.6, .2 + Math.sin(a) * 4.6); }
}
function cluePic(c) { // a page from a yellow pad with one number circled in red
  bit(c, 'rgba(0,0,0,.35)', -5, -6.4, 12.4, 15); c.fillStyle = lg(c, -6, -8, 6, 8, '#f6ecb8', '#dccb84'); c.beginPath(); c.moveTo(-6, -8); c.lineTo(6, -7.6); c.lineTo(6, 4.6); c.lineTo(3, 7.8); c.lineTo(-6, 7.4); c.closePath(); c.fill(); poly(c, '#a89a58', 6, 4.6, 2.6, 4.8, 3, 7.8);
  c.fillStyle = 'rgba(60,80,110,.4)'; for (let i = 0; i < 6; i++) c.fillRect(-5, -4.6 + i * 2, i > 4 ? 6 : 10, .4); bit(c, 'rgba(160,50,40,.5)', -3.8, -7.4, .4, 14); bit(c, '#1c1e24', -3, -5.6, 5, 1.2); bit(c, '#1c1e24', -3, 3, 4, .9);
  word(c, '#', .8, -.6, 5.4, '#1f2836', 'Special Elite', 400); c.strokeStyle = '#a52a22'; c.lineWidth = .9; c.beginPath(); c.ellipse(.9, -.8, 4.2, 3.2, -.2, .4, 6.9); c.stroke(); c.strokeStyle = '#8d949c'; c.lineWidth = .6; c.strokeRect(3, -9, 1.8, 4);
}
function vaultDraw(t) { // notes on the floor, safe in the wall
  const V = G.vault; if (!V) return; const c = ctx, S = V.safe;
  if (onScreen(S.wx, S.wy, 40)) {
    c.save(); c.translate(S.wx, S.wy + 8); const shut = V.open <= 0; stamp(c, shut ? 'safe' : 'safeOpen', 44, 28, q => safePic(q, !shut));
    if (shut) { bit(c, V.got.length > 2 ? '#7fd38a' : '#c2453a', 6.4, 2.6, 1, 1); c.translate(-2.6, .2); c.rotate(V.t > 0 ? Math.sin(V.t * 5) * 3 : .4); stamp(c, 'dial', 8, 8, q => { oval(q, '#b3bac2', 0, 0, 3.1); oval(q, '#7a828b', .3, .4, 2.5); for (let i = 0; i < 3; i++) { q.rotate(2.094); wire(q, '#d5dae0', 1, 0, 0, 3.4, 0); } oval(q, '#3a3f47', 0, 0, 1); }); }
    c.restore();
  }
  for (const n of V.notes) { if (n.got || !onScreen(n.x, n.y, 20)) continue; c.save(); c.translate(n.x, n.y); c.rotate(n.r); stamp(c, 'clue', 20, 22, cluePic); const k = Math.sin(t * 2 + n.x); if (k > .5) { c.globalAlpha = (k - .5) * .5; bit(c, '#fff', -6, -7.6, 12, 12); } c.restore(); }
}
function vaultOver(t) { // above the lighting: twinkles, so notes can be found in the dark, and the code while you crack the safe
  const V = G.vault; if (!V || V.done) return; const c = ctx, p = G.p;
  if (!hunted()) for (const n of V.notes) { if (n.got) continue; const k = Math.sin(t * 2.2 + n.i * 2); if (k > .55) { c.save(); c.globalAlpha = (k - .55) * 2; drawStar(c, n.x + 5, n.y - 8, 5, '#fff'); c.restore(); } }
  if (V.t > 0) {
    const k = V.t / CRACK_T, x = p.x, y = p.y - 98; c.save(); rr(c, x - 37, y - 16, 74, 30, 5); fs(c, '#0b0b14', '#ffd21f', 2.4); c.font = '20px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) { const ok = k > (i + 1) / 3.2; c.fillStyle = ok ? '#7dff8a' : '#ffffff90'; c.fillText(ok ? V.code[i] : Math.floor(t * 18 + i * 3) % 10, x - 22 + i * 22, y - 2); } c.fillStyle = '#ffd21f'; c.fillRect(x - 34, y + 10, 68 * k, 2.6); c.restore();
  }
}
function vaultHud() { // the three code boxes next to the candy counter
  const e = $('hVault'), V = G.vault, k = !V || V.done ? '' : V.gold ? 'gold' : V.code.map((n, i) => V.got.includes(i) ? n : '?').join(''); if (e._k === k) return; e._k = k; e.className = k ? 'on' : '';
  e.innerHTML = !k ? '' : V.gold ? `<img src="${goldIcon()}" alt="Golden candy">` : `<small>CODE</small>${[...k].map(d => `<i class="${d === '?' ? '' : 'ok'}">${d}</i>`).join('')}`;
}

// ---------- fireflies outside, dust in the light inside ----------
let GLOW = null; const glowSprite = () => GLOW || (GLOW = (() => { const v = document.createElement('canvas'); v.width = v.height = 48; const c = v.getContext('2d'), g = c.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, 'rgba(255,255,190,1)'); g.addColorStop(.14, 'rgba(250,255,120,.95)'); g.addColorStop(.32, 'rgba(225,255,80,.36)'); g.addColorStop(1, 'rgba(200,255,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 48, 48); return v; })());
function drawFloaters(t) { // positions come straight from the clock, so there is nothing to simulate
  if (G.storm) return; const c = ctx, out = OUTDOOR[G.map.theme], W = (MW - 2) * TILE, H = (MH - 2) * TILE, n = out ? 16 : 90; c.save();
  if (!out) { const f = parseInt(G.th.floor[1].slice(1), 16), pale = ((f >> 16) + (f >> 8 & 255) + (f & 255)) / 3 > 170; void pale; c.fillStyle = '#ffe7ab'; }
  for (let i = 0; i < n; i++) {
    const a = hsh(i, 1, 5) * 6.283, sp = out ? 1 : .45;
    const x = TILE + ((hsh(i, 2, 5) * W + t * sp * (hsh(i, 3, 5) - .5) * 16 + Math.sin(t * .5 * sp + a) * 26) % W + W) % W, y = TILE + ((hsh(i, 4, 5) * H + t * sp * (hsh(i, 5, 5) - .6) * 12 + Math.sin(t * .8 * sp + a * 2) * 15) % H + H) % H;
    if (!onScreen(x, y, 14)) continue; const dark = inShade(x, y);
    if (out) { const b = Math.max(0, Math.sin(t * 1.5 + a * 3)); if (b < .06) continue; c.globalAlpha = b * .7; const r = 4 + 2 * b; c.drawImage(glowSprite(), x - r, y - r, r * 2, r * 2); }
    else if (!dark) { c.globalAlpha = .3 + .4 * Math.sin(t * .9 + a * 3); if (c.globalAlpha <= .05) continue; const r = 1 + hsh(i, 6, 5) * .9; c.fillRect(x - r / 2, y - r / 2, r, r); } // dust only shows where light falls
  }
  c.restore();
}
