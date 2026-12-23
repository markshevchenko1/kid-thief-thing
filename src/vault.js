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
    if (open(x, y)) { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => solidAt(x + a, y + b)).length, nx = X, ny = y * TILE + 16; if (n && clear(nx, ny, 40) && dist(nx, ny, p.x, p.y) > 130) nooks.push({ x: nx, y: ny, k: Math.random() + (n > 1 ? .6 : 0) }); }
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
  if (V.gold) { V.open = Math.min(1, V.open + dt * 3); return; }
  if (!SAVE.vaultTip && G.t > 6 && !G.hot && HUD.bT <= 0) { SAVE.vaultTip = true; persist(); HUD.banner('SECRET VAULT|find 3 clue notes, then the wall safe', 3.4, true); }
  if (p.hidden || p.crawl || p.swim) return;
  for (const n of V.notes) if (!n.got && dist(n.x, n.y, p.x, p.y) < 24) {
    n.got = true; V.got.push(n.i); SFX.tone(700, .07, 'triangle', .08); SFX.tone(1050, .14, 'triangle', .08, 0, .08); burst(n.x, n.y - 6, '#ffe9a8', 10);
    HUD.banner(V.got.length < 3 ? `CLUE ${V.got.length} OF 3|number ${n.i + 1} is ${V.code[n.i]}` : 'YOU HAVE THE CODE!|now find the wall safe', 2.2, true);
  }
  const near = dist(p.x, p.y, V.safe.x, V.safe.y) < 28;
  if (near && V.got.length < 3) { if (!V.nag) { V.nag = true; SFX.tone(200, .12, 'square', .05); G.floats.push({ x: p.x, y: p.y - 58, txt: `NEED ${3 - V.got.length} MORE CLUE${V.got.length < 2 ? 'S' : ''}`, col: '#ffd21f', life: 1.5, big: 1 }); } } else if (!near) V.nag = false;
  const was = V.t; V.t = near && V.got.length === 3 && !p.moving ? V.t + dt : Math.max(0, V.t - dt * 3);
  if (V.t > was && Math.floor(V.t * 6) !== Math.floor(was * 6)) SFX.tone(1500 + (Math.floor(V.t * 6) % 2) * 300, .02, 'square', .04); // dial clicks
  if (V.t >= CRACK_T) { V.gold = true; V.t = 0; SFX.buy(); SFX.tone(1760, .5, 'triangle', .06, 0, .22); burst(V.safe.wx, V.safe.wy + 6, '#ffd21f', 26); HUD.banner('GOLDEN CANDY!|escape to keep it', 2.6, true); G.flash = Math.max(G.flash, .12); }
}
function goldCandy(c, x, y, s, t = 0) { // golden wrapped candy
  c.save(); c.translate(x, y); c.scale(s / 40, s / 40); c.lineJoin = 'round'; c.rotate(-.5);
  for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 9, -3); c.quadraticCurveTo(d * 20, -16, d * 24, -11); c.lineTo(d * 20, 0); c.lineTo(d * 24, 11); c.quadraticCurveTo(d * 20, 16, d * 9, 3); c.closePath(); fs(c, '#ffc928', OL, 3); }
  const g = c.createRadialGradient(-5, -6, 1, 0, 0, 14); g.addColorStop(0, '#fffbe0'); g.addColorStop(.45, '#ffd84a'); g.addColorStop(1, '#d68a00'); circ(c, 0, 0, 12.5); fs(c, g, OL, 3);
  c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 8, 3.4, 4.6); c.stroke(); c.restore();
  if (t) { const a = Math.sin(t * 4) * .5 + .5; c.save(); c.globalAlpha = a; drawStar(c, x + s * .3, y - s * .3, s * .16, '#fff'); c.restore(); }
}
let GOLD_ICON = null; const goldIcon = () => GOLD_ICON || (GOLD_ICON = (() => { const v = document.createElement('canvas'); v.width = v.height = 72; goldCandy(v.getContext('2d'), 36, 36, 58); return v.toDataURL(); })());
function vaultDraw(t) { // notes on the floor, safe in the wall
  const V = G.vault; if (!V) return; const c = ctx, S = V.safe;
  if (onScreen(S.wx, S.wy, 40)) {
    c.save(); c.translate(S.wx, S.wy); c.lineJoin = 'round'; rr(c, -14, -13, 28, 26, 3); fs(c, '#3b4252', OL, 2.4); rr(c, -11, -10, 22, 20, 2);
    if (V.open <= 0) {
      fs(c, '#7d889c', OL, 1.4); c.fillStyle = '#ffffff30'; c.fillRect(-10, -9, 20, 4); c.fillStyle = '#ffd21f'; c.fillRect(-14.5, -7, 3, 5); c.fillRect(-14.5, 3, 3, 5);
      circ(c, 0, 0, 6.4); fs(c, '#dfe5ee', OL, 1.6); c.save(); c.rotate(V.t > 0 ? Math.sin(V.t * 5) * 3 : .4); c.strokeStyle = OL; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i < 3; i++) { c.rotate(2.094); c.moveTo(0, 0); c.lineTo(5, 0); } c.stroke(); c.restore();
    } else {
      fs(c, '#0c0e17', OL, 1.4); if (!V.done && V.open < 1) goldCandy(c, 0, -V.open * 16, 20); const w = 5 + 5 * V.open; c.beginPath(); c.moveTo(-11, -10); c.lineTo(-11 - w, -7); c.lineTo(-11 - w, 14); c.lineTo(-11, 10); c.closePath(); fs(c, '#667085', OL, 1.6); // door swung open
    }
    c.restore();
  }
  for (const n of V.notes) { if (n.got || !onScreen(n.x, n.y, 20)) continue; c.save(); c.translate(n.x, n.y); c.rotate(n.r); c.fillStyle = 'rgba(13,14,56,.28)'; c.fillRect(-4, -5, 13, 15); c.fillStyle = '#fff3c9'; c.fillRect(-6, -8, 12, 15); c.strokeStyle = OL; c.lineWidth = 1.4; c.strokeRect(-6, -8, 12, 15); c.fillStyle = '#c8102e'; c.font = '11px Bangers'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, .5); c.restore(); }
}
function vaultOver(t) { // above the lighting: twinkles, so notes can be found in the dark, and the code while you crack the safe
  const V = G.vault; if (!V || V.done) return; const c = ctx, p = G.p;
  for (const n of V.notes) { if (n.got) continue; const k = Math.sin(t * 2.2 + n.i * 2); if (k > .55) { c.save(); c.globalAlpha = (k - .55) * 2; drawStar(c, n.x + 5, n.y - 8, 5, '#fff'); c.restore(); } }
  if (V.t > 0) {
    const k = V.t / CRACK_T, x = p.x, y = p.y - 104; c.save(); rr(c, x - 37, y - 16, 74, 30, 5); fs(c, '#0b0b14', '#ffd21f', 2.4); c.font = '20px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) { const ok = k > (i + 1) / 3.2; c.fillStyle = ok ? '#7dff8a' : '#ffffff90'; c.fillText(ok ? V.code[i] : Math.floor(t * 18 + i * 3) % 10, x - 22 + i * 22, y - 2); } c.fillStyle = '#ffd21f'; c.fillRect(x - 34, y + 10, 68 * k, 2.6); c.restore();
  }
  if (V.gold && !G.over) goldCandy(c, p.x + 15, p.y - 50 + Math.sin(t * 3) * 2, 17, t);
}
function vaultHud() { // the three code boxes next to the candy counter
  const e = $('hVault'), V = G.vault, k = !V || V.done ? '' : V.gold ? 'gold' : V.code.map((n, i) => V.got.includes(i) ? n : '?').join(''); if (e._k === k) return; e._k = k; e.className = k ? 'on' : '';
  e.innerHTML = !k ? '' : V.gold ? `<img src="${goldIcon()}" alt="Golden candy">` : `<small>CODE</small>${[...k].map(d => `<i class="${d === '?' ? '' : 'ok'}">${d}</i>`).join('')}`;
}

// ---------- fireflies outside, dust in the light inside ----------
let GLOW = null; const glowSprite = () => GLOW || (GLOW = (() => { const v = document.createElement('canvas'); v.width = v.height = 48; const c = v.getContext('2d'), g = c.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, 'rgba(255,255,190,1)'); g.addColorStop(.14, 'rgba(250,255,120,.95)'); g.addColorStop(.32, 'rgba(225,255,80,.36)'); g.addColorStop(1, 'rgba(200,255,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 48, 48); return v; })());
function drawFloaters(t) { // positions come straight from the clock, so there is nothing to simulate
  const c = ctx, out = OUTDOOR[G.map.theme], W = (MW - 2) * TILE, H = (MH - 2) * TILE, n = out ? 46 : 130; c.save();
  if (!out) { const f = parseInt(G.th.floor[1].slice(1), 16), pale = ((f >> 16) + (f >> 8 & 255) + (f & 255)) / 3 > 170; c.fillStyle = pale && !FX.on ? '#b98d45' : '#ffe7ab'; }
  for (let i = 0; i < n; i++) {
    const a = hsh(i, 1, 5) * 6.283, sp = out ? 1 : .45;
    const x = TILE + ((hsh(i, 2, 5) * W + t * sp * (hsh(i, 3, 5) - .5) * 16 + Math.sin(t * .5 * sp + a) * 26) % W + W) % W, y = TILE + ((hsh(i, 4, 5) * H + t * sp * (hsh(i, 5, 5) - .6) * 12 + Math.sin(t * .8 * sp + a * 2) * 15) % H + H) % H;
    if (!onScreen(x, y, 14)) continue; const dark = inShade(x, y);
    if (out) { const b = Math.max(0, Math.sin(t * 1.5 + a * 3)); if (b < .06) continue; c.globalAlpha = b * (dark || FX.on ? 1 : .8); const r = 9 + 4 * b; c.drawImage(glowSprite(), x - r, y - r, r * 2, r * 2); }
    else if (!dark) { c.globalAlpha = .3 + .4 * Math.sin(t * .9 + a * 3); if (c.globalAlpha <= .05) continue; const r = 1 + hsh(i, 6, 5) * .9; c.fillRect(x - r / 2, y - r / 2, r, r); } // dust only shows where light falls
  }
  c.restore();
}
