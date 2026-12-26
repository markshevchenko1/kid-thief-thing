// ===== MAP PRANKS: one big thing to set off on every map, once per heist (not in the tutorial) =====
// noise = every cop who isn't chasing you goes to look, and kids are too distracted to tattle. spill = cops slip. dark = the power goes out.
const PRANKS = {
  park: { k: 'spill', btn: 'BURST', name: 'SPRINKLER PIPE', pop: 'PIPE IS OPEN', col: '#6f93ad' }, school: { k: 'noise', btn: 'RING', name: 'SCHOOL BELL', pop: 'BELL IS ON', art: 'bell' },
  pool: { k: 'noise', btn: 'SOUND', name: 'LIFEGUARD HORN', pop: 'HORN IS ON', art: 'horn' }, mall: { k: 'dark', btn: 'CUT', name: 'FUSE BOX', pop: 'POWER IS OUT' },
  market: { k: 'spill', btn: 'BURST', name: 'MILK PIPE', pop: 'PIPE IS OPEN', col: '#dcdfe0' }, library: { k: 'noise', btn: 'PULL', name: 'FIRE ALARM', pop: 'ALARM IS ON', art: 'alarm' },
  office: { k: 'dark', btn: 'CUT', name: 'FUSE BOX', pop: 'POWER IS OUT' }, cinema: { k: 'spill', btn: 'JAM', name: 'POPCORN MACHINE', pop: 'MACHINE JAMMED', col: '#c0a763', art: 'corn' },
  station: { k: 'noise', btn: 'SPEAK', name: 'STATION SPEAKER', pop: 'SPEAKER IS ON', art: 'horn' }, museum: { k: 'noise', btn: 'PULL', name: 'DISPLAY ALARM', pop: 'ALARM IS ON', art: 'alarm' },
  fair: { k: 'dark', btn: 'CUT', name: 'GENERATOR', pop: 'POWER IS OUT' }, airport: { k: 'noise', btn: 'PULL', name: 'BAGGAGE ALARM', pop: 'ALARM IS ON', art: 'alarm' },
};
const PRANK_FUSE = { noise: 1.3, spill: .2, dark: .15 }, PRANK_MOVE = { bell: 'pull', alarm: 'pull', horn: 'push', corn: 'push', fuse: 'cut', pipe: 'turn' }, NOISE_T = 5, SPILL_T = 14, DARK_T = 7;
const prankArt = D => D.art || (D.k === 'dark' ? 'fuse' : 'pipe');
function prankSetup() {
  G.prank = null; G.noiseT = 0; const D = PRANKS[G.map.theme]; if (G.tut || !D) return;
  const p = G.p, V = G.vault && G.vault.safe, open = (x, y) => '.,'.includes(G.grid[y][x]), spots = [];
  for (let y = 0; y < MH - 1; y++) for (let x = 2; x < MW - 2; x++) {
    if (G.grid[y][x] !== '#' || !open(x, y + 1) || G.grid[y][x - 1] !== '#' || G.grid[y][x + 1] !== '#') continue;
    const X = x * TILE + 16, Y = (y + 1) * TILE + 16, far = (a, b, d) => dist(X, Y, a, b) > d;
    if (!far(G.van.x, G.van.y, 90) || (V && !far(V.x, V.y, 70)) || G.hides.some(h => !far(h.x, h.y, 40)) || G.vents.some(v => !far(...v.a, 44) || !far(...v.b, 44)) || G.cams.some(c => !far(c.x, c.y, 50))) continue;
    spots.push({ x: X, y: Y, wx: X, wy: y * TILE + 13, k: dist(X, Y, MW * 16, MH * 16) + hsh(x, y, 77) * 90 });
  }
  spots.sort((a, b) => a.k - b.k); const s = spots.find(q => astar(p.x, p.y, q.x, q.y)); if (!s) return; // always the same place on a map, so you can plan with it
  G.prank = { ...s, D, st: 'ready', t: 0, blobs: [] };
}
const nearPrank = () => { const P = G.prank, p = G.p; return P && P.st === 'ready' && !p.hidden && !p.crawl && dist(p.x, p.y, P.x, P.y) < 46 ? P : null; };
function usePrank() {
  const P = nearPrank(), p = G.p; if (!P || !handsFree()) return false; P.st = 'work'; P.t = 0; P.hold = .3; p.path = []; p.svx = p.svy = 0; SFX.rustle(); return true;
}
function prankUpdate(dt) {
  const P = G.prank, p = G.p; G.noiseT = Math.max(0, G.noiseT - dt); if (!P || G.over) return;
  if (!SAVE.prankTip && P.st === 'ready' && G.alertT <= 0 && HUD.bT <= 0 && dist(p.x, p.y, P.x, P.y) < 90) { SAVE.prankTip = true; persist(); HUD.banner(`${P.D.name}|the orange button sets it off, once per job`, 3.2, true); }
  if (P.st === 'work') { // hands on it first. Walk away and nothing has happened
    P.hold -= dt; if (!handsFree() || (!standing() && P.hold <= 0)) { P.st = 'ready'; P.t = 0; return; } const was = P.t; P.t += dt; const m = PRANK_MOVE[prankArt(P.D)], n = Math.floor(P.t * 7) !== Math.floor(was * 7); workOn('prank', P, P.t / PRANK_T, P.x, P.y, { move: m, left: prankArt(P.D) === 'horn' });
    if (n) { if (m === 'turn') SFX.creak(); else if (m === 'cut') SFX.dial(); else if (m === 'push') SFX.sound('thud', .2, 1.3); } if (m === 'cut' && Math.random() < dt * 14) G.parts.push({ x: P.wx, y: P.wy + 9, vx: rnd(-50, 50), vy: rnd(-60, 10), g: 260, life: .3, max: .3, col: '#cfe2ff', s: 1.1, k: 'dot' });
    if (P.t >= PRANK_T) { P.st = 'fuse'; P.t = PRANK_FUSE[P.D.k]; SFX.clunk(); G.shake = Math.max(G.shake, .1); } return;
  }
  if (P.st === 'fuse') { const was = P.t; P.t -= dt; if (P.D.k === 'noise' && Math.ceil(P.t * 3) !== Math.ceil(was * 3)) SFX.dial(); if (P.t <= 0) prankGo(P); return; }
  if (P.st !== 'on') return; P.t -= dt; if (P.t <= 0) { P.st = 'done'; return; }
  if (P.D.k === 'noise' && Math.floor(P.t * 4) !== Math.floor((P.t + dt) * 4)) { const hi = Math.floor(P.t * 4) % 2; SFX.ring(P.D.art, hi); }
  if (P.D.k === 'spill') {
    const wet = (x, y) => P.blobs.some(b => dist(b.x, b.y, x, y) < b.r);
    for (const c of G.cops) { c.slipCd = Math.max(0, (c.slipCd || 0) - dt); if (c.stun <= 0 && c.slipCd <= 0 && !(c.enterDelay > 0) && c.moving && wet(c.x, c.y)) { c.stun = 2; c.stunK = 'peel'; c.slipCd = 4.5; SFX.slip(); } }
    const d = G.dog; if (d && d.stun <= 0 && !(d.wait > 0) && !d.slipped && wet(d.x, d.y)) { d.slipped = true; dogStun(d, 'peel', 2.2); SFX.slip(); }
  }
}
function prankGo(P) {
  const k = P.D.k; P.st = 'on'; popTxt({ x: P.x, y: P.wy - 14, txt: P.D.pop, col: TAG_AMBER, life: 1.3, big: 1 }); G.shake = Math.max(G.shake, .25);
  if (k === 'dark') { P.t = DARK_T; G.blackT = DARK_T; G.flash = Math.max(G.flash, .14); SFX.power(); for (let i = 0; i < 16; i++) G.parts.push({ x: P.wx, y: P.wy, vx: rnd(-120, 120), vy: rnd(-90, 60), g: 260, life: rnd(.3, .7), max: .7, col: '#ffe27a', s: rnd(2, 3.4), k: 'dot' }); return; }
  if (k === 'noise') {
    P.t = G.noiseT = NOISE_T; for (const c of G.cops) if (c.state !== 'chase' && c.state !== 'seal' && c.stun <= 0 && !(c.enterDelay > 0)) { investigate(c, P.x, P.y); shout(c, '?'); }
    for (const f of G.folk || []) { f.stare = 2; f.face = Math.atan2(P.y - f.y, P.x - f.x); } return;
  }
  P.t = SPILL_T; SFX.splash(); burst(P.x, P.y, P.D.col, 26); // the puddle only covers floor that the spill can really reach
  for (let i = 0; i < 200 && P.blobs.length < 26; i++) { const a = Math.random() * 6.283, d = i ? Math.sqrt(Math.random()) * 92 : 0, x = P.x + Math.cos(a) * d, y = P.y + 26 + Math.sin(a) * d * .8, r = rnd(12, 19); if ([[0, 0], [r, 0], [-r, 0], [0, r * .7], [0, -r * .7]].every(([u, v]) => !solidPx(x + u, y + v)) && los(P.x, P.y, x, y)) P.blobs.push({ x, y, r, s: Math.random() }); }
}
const PRANK_PIC = { // the thing on the wall, as it looks before anyone touches it
  bell(c) { bit(c, '#2b2f36', -5, -10, 10, 5); oval(c, 'rgba(0,0,0,.45)', 1, 1.6, 9.4); c.fillStyle = lg(c, -7, -8, 7, 9, '#a8483e', '#6e2a26', '#3d1a1a'); circ(c, 0, .4, 9); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .6; circ(c, 0, .4, 6); c.stroke(); c.strokeStyle = 'rgba(255,220,200,.4)'; c.lineWidth = .8; c.beginPath(); c.arc(0, .4, 7.6, 3.3, 4.7); c.stroke(); oval(c, '#24262b', 0, .4, 2); oval(c, '#9aa0a8', -.3, .1, 1.2); bit(c, '#777e87', 8.4, 3, 3.4, 5); wire(c, '#1b1d22', 1, 10, -10, 10, 3); },
  horn(c) { bit(c, '#3b4048', -12, -5, 4, 10); bit(c, '#777e87', -12, -5, .8, 10); c.fillStyle = lg(c, 0, -10, 0, 10, '#b9bdc0', '#878d93', '#4c5158'); c.beginPath(); c.moveTo(-9, -3); c.lineTo(-2, -3.6); c.quadraticCurveTo(5, -5, 9, -9.6); c.lineTo(9, 9.6); c.quadraticCurveTo(5, 5, -2, 3.6); c.lineTo(-9, 3); c.closePath(); c.fill(); oval(c, '#9da2a7', 9, 0, 2.8, 9.7); oval(c, '#15171b', 9.3, 0, 2, 8.4); oval(c, '#3e434a', 9.4, 0, .9, 3); bit(c, 'rgba(0,0,0,.4)', -3.4, -3.6, .7, 7.2); wire(c, '#1b1d22', 1, -10, 5, -10, 10); wear(c, -8, -3, 14, 6, 4, 5, .3); },
  alarm(c) { bit(c, 'rgba(0,0,0,.4)', -7, -4.6, 15.6, 15); c.fillStyle = lg(c, 0, -5, 0, 10, '#a5342e', '#6b1f1d'); c.fillRect(-8, -5, 15.6, 14.6); bit(c, 'rgba(255,210,200,.4)', -8, -5, 15.6, .6); bit(c, '#cdc9bb', -5.4, -1.4, 10.4, 6.4); word(c, 'PRESS', -.2, 1.9, 3, '#5b1715'); bit(c, '#d7d2c2', -5.4, 6.4, 10.4, 1.2); oval(c, '#141519', -6.7, -3.7, .5); oval(c, '#141519', 6.3, -3.7, .5); bit(c, '#2b2e34', -4.4, -7, 8.4, 2); c.fillStyle = lg(c, 0, -11, 0, -7, '#b0473f', '#591716'); rr(c, -3.4, -10.8, 6.4, 4, 1.4); c.fill(); wire(c, '#1b1d22', 1, 9.4, 3, 7.6, 3); },
  corn(c) { solid(c, -12, -11, 24, 22, 6, '#6f3330'); c.fillStyle = lg(c, 0, -8.6, 0, 4, '#53422a', '#8a6b38'); c.fillRect(-10, -8.6, 20, 12.4); bit(c, '#7d848d', -3.4, -8.6, 6.8, 3.4); bit(c, '#3d4249', -3.4, -5.8, 6.8, .8); for (let i = 0; i < 46; i++) { const x = -9 + hsh(i, 1, 5) * 18, y = 3.2 - hsh(i, 2, 5) * 3.6 * (1 - Math.abs(x) / 16); oval(c, ['#c9b27a', '#ddcb9b', '#a88f55'][i % 3], x, y, 1.1, .9); } glassy(c, -10, -8.6, 20, 12.4, .16); bit(c, '#24262b', -10, 5.6, 20, .6); word(c, 'POPCORN', 0, 8.2, 3.4, '#c9b27a'); },
  fuse(c) { bit(c, '#34383f', -5, -11, 2.4, 4); bit(c, '#34383f', 2.6, -11, 2.4, 4); solid(c, -9.6, -8.4, 19.2, 18.8, 1.4, '#6f767e'); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .6; c.strokeRect(-7.8, -6.8, 15.6, 14); poly(c, '#0f1013', -.6, -6, -5.6, 2.8, 4.4, 2.8); poly(c, '#c39a35', -.6, -4.8, -4.6, 2.1, 3.4, 2.1); poly(c, '#141519', -.1, -3, -2, -.2, -.8, -.2, -1.4, 1.6, .8, -1, -.4, -1); bit(c, '#c9c4b4', -5.6, 4, 7, 1.8); bit(c, '#22252b', 5.6, -2, 1.6, 4.6); bit(c, '#a4abb3', 5.6, -2, .5, 4.6); wear(c, -9, -8, 18, 17, 7, 8, .3); },
  pipe(c) { c.fillStyle = lg(c, 0, -4, 0, 4, '#8f979f', '#6b727a', '#2f3339'); c.fillRect(-16, -3.6, 32, 7.2); for (const x of [-14, 11]) { c.fillStyle = lg(c, 0, -5, 0, 5, '#7d848c', '#292d33'); c.fillRect(x, -5, 3, 10); } bit(c, 'rgba(110,62,32,.5)', -11, 1.6, 5, 2); bit(c, '#3d4249', -4, -6, 8, 12); bit(c, '#737a83', -4, -6, 8, 1); },
};
const valvePic = c => { oval(c, 'rgba(0,0,0,.4)', .8, 1, 7); c.strokeStyle = '#7c2f29'; c.lineWidth = 2; circ(c, 0, 0, 6); c.stroke(); c.strokeStyle = 'rgba(255,200,185,.35)'; c.lineWidth = .6; c.beginPath(); c.arc(0, 0, 6.4, 3, 5); c.stroke(); for (let i = 0; i < 4; i++) { c.rotate(1.571); wire(c, '#7c2f29', 1.5, 0, 0, 5.6, 0); } oval(c, '#9aa0a8', 0, 0, 1.6); };
function floorPath(blobs) { // open floor around the spill, so liquid stops at walls and furniture
  const o = new Path2D(), open = (x, y) => '.,'.includes((G.grid[y] || '')[x] || '#'), done = new Set();
  for (const b of blobs) for (let y = Math.floor((b.y - b.r) / TILE); y <= (b.y + b.r) / TILE; y++) for (let x = Math.floor((b.x - b.r - 4) / TILE); x <= (b.x + b.r + 4) / TILE; x++) if (open(x, y) && !done.has(y * 99 + x)) { done.add(y * 99 + x); o.rect(x * TILE, y * TILE, TILE, open(x, y + 1) ? TILE : TILE - 8); }
  return o;
}
function prankDraw(t) {
  const P = G.prank; if (!P || !onScreen(P.x, P.y, 130)) return; const c = ctx, D = P.D, ready = P.st === 'ready', on = P.st === 'on', art = prankArt(D), hand = P.st === 'work' ? P.t / PRANK_T : 0;
  if (P.blobs.length && on) { // puddle, or a carpet of popcorn
    const grow = clamp((SPILL_T - P.t) * 3, 0, 1); c.save(); const milk = G.map.theme === 'market'; c.globalAlpha = Math.min(1, P.t / 1.5) * (art === 'corn' ? 1 : milk ? .5 : .62); c.fillStyle = art === 'corn' ? D.col : milk ? '#bfc5c9' : '#152230';
    if (art === 'corn') for (const b of P.blobs) for (let i = 0; i < 9; i++) { const x = b.x + (hsh(i, 1, b.s * 99) - .5) * b.r * 2 * grow, y = b.y + (hsh(i, 2, b.s * 99) - .5) * b.r * 1.4 * grow; bit(c, 'rgba(0,0,0,.35)', x - 1, y, 3.4, 2); bit(c, i % 3 ? '#cdbb8c' : D.col, x - 1.5, y - 1.3, 2.9, 2.3); bit(c, '#e6dbb8', x - .8, y - 1.6, 1.6, 1.3); }
    else { c.clip(P.floor || (P.floor = floorPath(P.blobs))); c.beginPath(); for (const b of P.blobs) { c.moveTo(b.x + b.r * grow * 1.06, b.y); c.ellipse(b.x, b.y, b.r * grow * 1.06, b.r * .7 * grow, 0, 0, 7); } c.fill(); c.globalAlpha *= milk ? .5 : .32; c.fillStyle = milk ? '#eef1f3' : '#9fc0d8'; for (const b of P.blobs) { const w = b.r * grow, k = b.s - .5; c.beginPath(); c.ellipse(b.x + k * w * .6, b.y - w * (.1 + k * .3), w * .52, w * .07, 0, 0, 7); c.fill(); if (b.s > .4) { c.beginPath(); c.ellipse(b.x - k * w * .7, b.y + w * .22, w * .3, w * .04, 0, 0, 7); c.fill(); } } } // wet floor: dark, with thin reflections
    c.restore();
  }
  const Y = P.wy + 8;
  if (ready) { const d = dist(G.p.x, G.p.y, P.x, P.y); if (d < 150) { c.save(); c.globalAlpha = (1 - d / 150) * (.65 + .3 * Math.sin(t * 4)); c.strokeStyle = '#e0a040'; c.lineWidth = 1.6; c.beginPath(); for (const a of [-1, 1]) for (const b of [-1, 1]) { c.moveTo(P.wx + a * 18, Y + b * 8); c.lineTo(P.wx + a * 18, Y + b * 14); c.lineTo(P.wx + a * 11, Y + b * 14); } c.stroke(); c.restore(); } }
  c.save(); c.translate(P.wx + (P.st === 'fuse' || (on && D.k === 'noise') ? Math.sin(t * 70) * .8 : art === 'corn' ? Math.sin(hand * 15.7) * hand * 1.4 : 0), Y); stamp(c, 'prank' + art, 36, 28, PRANK_PIC[art]);
  if (art === 'alarm') { if (on && Math.sin(t * 13) > 0) { bit(c, '#ffd9c8', -3.4, -10.8, 6.4, 3.8); c.globalAlpha = .3; oval(c, '#ff4a38', 0, -9, 11, 8); } }
  else if (art === 'corn') { if (on || P.st === 'fuse') for (let i = 0; i < 9; i++) bit(c, i % 2 ? '#ddcb9b' : '#c9b27a', -8 + i * 1.9, .6 - Math.abs(Math.sin(t * 14 + i)) * 7, 1.8, 1.6); }
  else if (art === 'fuse') { bit(c, ready ? '#7fd38a' : '#3a1512', 3.4, 4.2, 1.4, 1.4); if ((P.st === 'fuse' || hand > .2) && Math.sin(t * 16) > 0) { c.globalAlpha = .7; wire(c, '#e8f0ff', .8, 0, -1, 5, 3, 3, 6, 9, 10); } }
  else if (art === 'pipe') { c.rotate(.3 - (hand || (ready ? 0 : 1)) * 11); stamp(c, 'valve', 18, 18, valvePic); }
  c.restore();
}
function prankHud() { const b = $('bPrank'), P = nearPrank(); if (P) { setHtm(b, `${P.D.btn}<small>once</small>`); setCls(b, 'on'); } else setCls(b, ''); }

// ---------- trophy shelf in the hideout: every golden candy you brought home ----------
const TROPH_CSS = `<style>.troph.ev{background:radial-gradient(70% 62% at 50% -4%,#ffcf8a38,transparent 72%),repeating-linear-gradient(0deg,#0000 0 27px,#0005 27px 28px),linear-gradient(#20252d,#0d1015);box-shadow:inset 0 0 0 1px #05070b,inset 0 -40px 60px #0009;padding:0 20px 26px;border-radius:0}
.troph.ev::before{content:'';display:block;width:132px;height:15px;margin:0 auto 16px;background:#14181e;clip-path:polygon(18% 0,82% 0,100% 100%,0 100%);border-bottom:4px solid #ffe3b0}
.troph.ev p{margin:0 0 18px;font:500 14px/1.45 Rubik;color:#b4bac4}.troph.ev p b{font:400 27px/1 Anton;color:#eceae4;margin-right:10px;vertical-align:-3px}
.troph.ev .tshelf{gap:20px 0;background:none}.troph.ev .tspot{padding:10px 5px 0;background:radial-gradient(ellipse 44% 17px at 50% 78px,#000a,transparent)}.troph.ev .tspot img{width:64px;height:64px;margin:0 auto;filter:brightness(0) opacity(.32)}
.troph.ev .tspot.own{background:radial-gradient(closest-side at 50% 42px,#ffc7664d,transparent),radial-gradient(ellipse 40% 13px at 50% 76px,#000c,transparent)}.troph.ev .tspot.own img{filter:none}
.troph.ev .tspot span{display:block;margin:4px -5px 0;border:0;box-shadow:none;border-top:7px solid #434c58;background:linear-gradient(#0a0c10,#0000 26px);padding:12px 6px 0;font:500 12px/1.3 Rubik;color:#79818d}.troph.ev .tspot small{display:inline-block;margin-bottom:5px;padding:3px 7px 2px;font:400 11px/1 'Special Elite',monospace;background:#2a2f37;color:#79818d}
.troph.ev .tspot.own span{color:#eceae4}.troph.ev .tspot.own small{background:#d9d3c3;color:#1b1a17}</style>`; // evidence shelf: steel boards, paper tags, one lamp
function trophyShelf() {
  const got = SAVE.vault || {}, n = MAPS.filter(m => got[m.id]).length;
  return `${TROPH_CSS}<div class="troph ev"><p><b>${n}/${MAPS.length}</b> ${n === MAPS.length ? 'Every vault in the city is empty.' : 'golden candies. Every place hides one vault. Find the code and bring it home.'}</p><div class="tshelf">${MAPS.map((m, i) => { const own = got[m.id], un = mapUnlocked(i); return `<div class="tspot ${own ? 'own' : ''}"><img src="${goldIcon()}" alt="${own ? 'Golden candy' : 'Missing'}"><span><small>ITEM ${String(i + 1).padStart(2, '0')}</small><br>${un || own ? m.name : 'Locked'}</span></div>`; }).join('')}</div></div>`;
}
