// ===== MAP PRANKS: one big thing to set off on every map, once per heist (not in the tutorial) =====
// noise = every cop who isn't chasing you goes to look, and kids are too distracted to tattle. spill = cops slip. dark = the power goes out.
const PRANKS = {
  park: { k: 'spill', btn: 'BURST', name: 'SPRINKLER PIPE', pop: 'SPLASH!', col: '#6cc8f5' }, school: { k: 'noise', btn: 'RING', name: 'SCHOOL BELL', pop: 'RIIIING!', art: 'bell' },
  pool: { k: 'noise', btn: 'SOUND', name: 'LIFEGUARD HORN', pop: 'HOOOONK!', art: 'horn' }, mall: { k: 'dark', btn: 'CUT', name: 'FUSE BOX', pop: 'LIGHTS OUT!' },
  market: { k: 'spill', btn: 'BURST', name: 'MILK PIPE', pop: 'SPLOSH!', col: '#f4f6fb' }, library: { k: 'noise', btn: 'PULL', name: 'FIRE ALARM', pop: 'WEEE-OOO!', art: 'alarm' },
  office: { k: 'dark', btn: 'CUT', name: 'FUSE BOX', pop: 'LIGHTS OUT!' }, cinema: { k: 'spill', btn: 'JAM', name: 'POPCORN MACHINE', pop: 'POP POP POP!', col: '#ffe08a', art: 'corn' },
  station: { k: 'noise', btn: 'SPEAK', name: 'STATION SPEAKER', pop: 'BING BONG!', art: 'horn' }, museum: { k: 'noise', btn: 'PULL', name: 'DISPLAY ALARM', pop: 'WEEE-OOO!', art: 'alarm' },
  fair: { k: 'dark', btn: 'CUT', name: 'GENERATOR', pop: 'LIGHTS OUT!' }, airport: { k: 'noise', btn: 'PULL', name: 'BAGGAGE ALARM', pop: 'WEEE-OOO!', art: 'alarm' },
};
const PRANK_FUSE = { noise: 2.2, spill: .8, dark: .7 }, NOISE_T = 5, SPILL_T = 14, DARK_T = 7;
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
  const P = nearPrank(); if (!P || G.over) return false; P.st = 'fuse'; P.t = PRANK_FUSE[P.D.k]; SFX.tone(300, .08, 'square', .07); SFX.tone(180, .12, 'square', .06, 0, .07); G.shake = Math.max(G.shake, .1); return true;
}
function prankUpdate(dt) {
  const P = G.prank, p = G.p; G.noiseT = Math.max(0, G.noiseT - dt); if (!P || G.over) return;
  if (!SAVE.prankTip && P.st === 'ready' && G.alertT <= 0 && HUD.bT <= 0 && dist(p.x, p.y, P.x, P.y) < 90) { SAVE.prankTip = true; persist(); HUD.banner(`${P.D.name}|tap the orange button to set it off, once per heist`, 3.2, true); }
  if (P.st === 'fuse') { const was = P.t; P.t -= dt; if (P.D.k === 'noise' && Math.ceil(P.t * 3) !== Math.ceil(was * 3)) SFX.tone(900, .03, 'square', .04); if (P.t <= 0) prankGo(P); return; }
  if (P.st !== 'on') return; P.t -= dt; if (P.t <= 0) { P.st = 'done'; return; }
  if (P.D.k === 'noise' && Math.floor(P.t * 4) !== Math.floor((P.t + dt) * 4)) { const hi = Math.floor(P.t * 4) % 2; P.D.art === 'horn' ? SFX.tone(hi ? 392 : 330, .22, 'sawtooth', .04) : P.D.art === 'bell' ? SFX.tone(hi ? 2100 : 1900, .2, 'triangle', .06) : SFX.tone(hi ? 980 : 740, .22, 'square', .04); }
  if (P.D.k === 'spill') {
    const wet = (x, y) => P.blobs.some(b => dist(b.x, b.y, x, y) < b.r);
    for (const c of G.cops) { c.slipCd = Math.max(0, (c.slipCd || 0) - dt); if (c.stun <= 0 && c.slipCd <= 0 && !(c.enterDelay > 0) && c.moving && wet(c.x, c.y)) { c.stun = 2; c.stunK = 'peel'; c.slipCd = 4.5; SFX.slip(); popTxt({ x: c.x, y: c.y - 46, txt: 'WHOOPS!', col: '#fff', life: 1 }); } }
    const d = G.dog; if (d && d.stun <= 0 && !(d.wait > 0) && !d.slipped && wet(d.x, d.y)) { d.slipped = true; dogStun(d, 'peel', 2.2); SFX.slip(); }
  }
}
function prankGo(P) {
  const k = P.D.k; P.st = 'on'; popTxt({ x: P.x, y: P.wy - 14, txt: P.D.pop, col: '#ffb347', life: 1.3, big: 1 }); G.shake = Math.max(G.shake, .25);
  if (k === 'dark') { P.t = DARK_T; G.blackT = DARK_T; G.flash = Math.max(G.flash, .3); SFX.tone(120, .5, 'sawtooth', .08, -70); SFX.noise(.25, .12); for (let i = 0; i < 16; i++) G.parts.push({ x: P.wx, y: P.wy, vx: rnd(-120, 120), vy: rnd(-90, 60), g: 260, life: rnd(.3, .7), max: .7, col: '#ffe27a', s: rnd(2, 3.4), k: 'dot' }); return; }
  if (k === 'noise') {
    P.t = G.noiseT = NOISE_T; for (const c of G.cops) if (c.state !== 'chase' && c.state !== 'seal' && c.stun <= 0 && !(c.enterDelay > 0)) { investigate(c, P.x, P.y); shout(c, '?'); }
    for (const f of G.folk || []) { f.stare = 2; f.face = Math.atan2(P.y - f.y, P.x - f.x); } return;
  }
  P.t = SPILL_T; SFX.noise(.5, .14); burst(P.x, P.y, P.D.col, 26); // the puddle only covers floor that the spill can really reach
  for (let i = 0; i < 200 && P.blobs.length < 26; i++) { const a = Math.random() * 6.283, d = i ? Math.sqrt(Math.random()) * 92 : 0, x = P.x + Math.cos(a) * d, y = P.y + 26 + Math.sin(a) * d * .8, r = rnd(12, 19); if ([[0, 0], [r, 0], [-r, 0], [0, r * .7], [0, -r * .7]].every(([u, v]) => !solidPx(x + u, y + v)) && los(P.x, P.y, x, y)) P.blobs.push({ x, y, r, s: Math.random() }); }
}
function prankDraw(t) {
  const P = G.prank; if (!P || !onScreen(P.x, P.y, 130)) return; const c = ctx, D = P.D, ready = P.st === 'ready', on = P.st === 'on', art = D.art || (D.k === 'dark' ? 'fuse' : 'pipe');
  if (P.blobs.length && on) { // puddle, or a carpet of popcorn
    const grow = clamp((SPILL_T - P.t) * 3, 0, 1); c.save(); c.globalAlpha = Math.min(1, P.t / 1.5) * (art === 'corn' ? 1 : .72); c.fillStyle = D.col;
    if (art === 'corn') for (const b of P.blobs) for (let i = 0; i < 6; i++) { circ(c, b.x + (hsh(i, 1, b.s * 99) - .5) * b.r * 2 * grow, b.y + (hsh(i, 2, b.s * 99) - .5) * b.r * 1.4 * grow, 3); c.fillStyle = i % 3 ? '#fff3c9' : D.col; c.fill(); }
    else { c.beginPath(); for (const b of P.blobs) { c.moveTo(b.x + b.r * grow, b.y); c.ellipse(b.x, b.y, b.r * grow, b.r * .72 * grow, 0, 0, 7); } c.fill(); c.globalAlpha *= .8; c.fillStyle = '#fff'; for (const b of P.blobs) if (b.s > .5) { ell(c, b.x - b.r * .3, b.y - b.r * .25, b.r * .32 * grow, 1.6); c.fill(); } }
    c.restore();
  }
  if (ready) { const d = dist(G.p.x, G.p.y, P.x, P.y); if (d < 150) { c.save(); c.globalAlpha = (1 - d / 150) * (.6 + .3 * Math.sin(t * 5)); c.strokeStyle = '#ffa02e'; c.lineWidth = 2.5; c.setLineDash([5, 4]); rr(c, P.wx - 19, P.wy - 18, 38, 36, 6); c.stroke(); c.restore(); } }
  c.save(); c.translate(P.wx + (P.st === 'fuse' || (on && D.k === 'noise') ? Math.sin(t * 70) * 1.2 : 0), P.wy); c.lineJoin = 'round';
  if (art === 'bell') { rr(c, -10, -12, 20, 6, 2); fs(c, '#566', OL, 1.6); circ(c, 0, 1, 10.5); fs(c, '#d8343f', OL, 2.2); circ(c, 0, 1, 3); fs(c, '#ffd9a0', OL, 1.4); c.fillStyle = '#ffffff70'; ell(c, -4, -4, 3.4, 2); c.fill(); }
  else if (art === 'horn') { c.beginPath(); c.moveTo(-10, -4); c.lineTo(-3, -4); c.lineTo(10, -11); c.lineTo(10, 11); c.lineTo(-3, 4); c.lineTo(-10, 4); c.closePath(); fs(c, '#cfd5df', OL, 2.2); c.fillStyle = '#2a2f3d'; ell(c, 10, 0, 2.6, 9); c.fill(); }
  else if (art === 'alarm') { rr(c, -11, -11, 22, 22, 3); fs(c, '#d8343f', OL, 2.2); c.fillStyle = '#fff'; c.fillRect(-7, 3, 14, 4); rr(c, -4, -8, 8, 9, 2); fs(c, on && Math.sin(t * 22) > 0 ? '#fff6b0' : '#8f1a24', OL, 1.4); }
  else if (art === 'corn') { rr(c, -12, -15, 24, 29, 3); fs(c, '#d8343f', OL, 2.2); c.fillStyle = '#bfe6ff'; c.fillRect(-9, -10, 18, 13); c.fillStyle = '#ffe9a8'; for (let i = 0; i < 9; i++) { circ(c, -7 + (i % 5) * 3.6, 1 - Math.floor(i / 5) * 3.4 - (on || P.st === 'fuse' ? Math.abs(Math.sin(t * 14 + i)) * 7 : 0), 2.2); c.fill(); } c.fillStyle = '#fff'; c.fillRect(-9, 6, 18, 4); }
  else if (art === 'fuse') { rr(c, -11, -13, 22, 27, 2.5); fs(c, P.st === 'ready' ? '#707b8f' : '#3d4351', OL, 2.2); c.beginPath(); c.moveTo(2, -9); c.lineTo(-5, 2); c.lineTo(0, 2); c.lineTo(-2, 10); c.lineTo(6, -2); c.lineTo(1, -2); c.closePath(); fs(c, ready ? '#ffd21f' : '#777', OL, 1.3); }
  else { c.fillStyle = OL; c.fillRect(-15, -5, 30, 10); c.fillStyle = '#8f9bb0'; c.fillRect(-13, -3, 26, 6); circ(c, 0, 0, 8); fs(c, '#d8343f', OL, 2); c.save(); c.rotate(ready ? 0 : t * 6 * (P.st === 'fuse')); c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.moveTo(0, -6); c.lineTo(0, 6); c.stroke(); c.restore(); }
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
