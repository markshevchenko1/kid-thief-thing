// ===== SNEAKING EXTRAS: hiding in the shadows + the police dog =====

// ---------- shadows ----------
// The darkest corners of each map (far from the lamps, or with a wall in the way) are real hiding places.
// Drawn as soft dark patches with lighting on or off, so what looks dark is exactly what hides you.
const SHADE_RANGE = .6, SHADE_RATE = .3; // in a dark patch: cops see you from 60% of the distance and need ~3x longer
function bakeShade() { // called once per level, after the lamps are placed
  const spots = [], lit = (x, y) => { let l = 0; for (const o of G.lamps) { const d = dist(o.x, o.y, x, y); if (d < o.r && los(o.x, o.y, x, y)) l = Math.max(l, 1 - d / o.r); } return l; };
  let floor = 0;
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) if (!solidAt(x, y)) { floor++; const l = lit(x * TILE + 16, y * TILE + 16); if (l < .16) spots.push({ x, y, l: l + hsh(x >> 1, y >> 1, G.mi) * .05 }); }
  spots.sort((a, b) => a.l - b.l); // never more than about a quarter of the floor
  let set = new Set(spots.slice(0, Math.round(floor * .26)).map(s => s.y * MW + s.x));
  const nb = i => [i - 1, i + 1, i - MW, i + MW].filter(j => set.has(j)).length;
  set = new Set([...set].filter(i => nb(i) >= 1)); set = new Set([...set].filter(i => nb(i) >= 1)); // no lonely specks
  G.shadeSet = set;
  // the picture: a smooth, uneven edge instead of blurry squares, darker in the middle, with sunlight dappling the rim
  // (leaf spots outdoors, slanted window-blind stripes indoors)
  const k = .75, w = Math.round(MW * TILE * k), h = Math.round(MH * TILE * k), a = document.createElement('canvas'); a.width = w; a.height = h;
  const c = a.getContext('2d'), im = c.createImageData(w, h), px = im.data, out = OUTDOOR[G.map.theme], F = new Float32Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { let v = set.has(y * MW + x) ? 1 : 0; if (!v && solidAt(x, y)) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) if (x + e >= 0 && x + e < MW && set.has((y + b) * MW + x + e)) v = 1; F[y * MW + x] = v; } // run right up to the walls
  const at = (x, y) => F[clamp(y, 0, MH - 1) * MW + clamp(x, 0, MW - 1)], sm = v => v * v * (3 - 2 * v);
  const noise = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), u = sm(x - X), v = sm(y - Y), p = hsh(X, Y, s), q = hsh(X + 1, Y, s), r = hsh(X, Y + 1, s), t = hsh(X + 1, Y + 1, s); return p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const wx = i / k, wy = j / k, gx = wx / TILE - .5, gy = wy / TILE - .5, X = Math.floor(gx), Y = Math.floor(gy), p = at(X, Y), q = at(X + 1, Y), r = at(X, Y + 1), t = at(X + 1, Y + 1); if (!(p || q || r || t)) continue;
    const u = gx - X, v = gy - Y, m = p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v, e = m + (noise(wx / 11, wy / 11, 3) - .5) * .26 + (noise(wx / 4, wy / 4, 5) - .5) * .1;
    let d = sm(clamp((e - .4) / .16, 0, 1)); if (d <= 0) continue; const rim = 1 - clamp((e - .5) / .45, 0, 1);
    const spot = out ? sm(clamp((noise(wx / 5.5, wy / 5.5, 9) - .62) / .12, 0, 1)) : sm(clamp((Math.sin((wx * .5 + wy) * .62) - .35) / .3, 0, 1)) * .8; d *= 1 - spot * rim * .62;
    const o = (j * w + i) * 4; px[o] = 9; px[o + 1] = 9 + rim * 9; px[o + 2] = 42 + rim * 34; px[o + 3] = d * (.62 - rim * .13) * 255;
  }
  c.putImageData(im, 0, 0);
  // painted into the floor picture once, so it costs nothing per frame (a separate full-screen layer doubled the frame time)
  if (!G.tut) { const q = G.pr.cv.getContext('2d'); q.save(); q.setTransform(G.pr.scale, 0, 0, G.pr.scale, G.pr.pad * TILE * G.pr.scale, G.pr.pad * TILE * G.pr.scale); q.imageSmoothingEnabled = true; q.drawImage(a, 0, 0, MW * TILE, MH * TILE); q.restore(); LIVE = []; try { G.pr.objects(); } finally { LIVE = null; } /* walls and furniture go back on top of the dark (the plants are already in G.plants) */ }
}
const inShade = (x, y) => !!G.shadeSet && G.shadeSet.has(Math.floor(y / TILE) * MW + Math.floor(x / TILE));
function shadeUpdate(dt) {
  const p = G.p; p.shade = !G.tut && !p.hidden && !p.crawl && !p.swim && inShade(p.x, p.y);
  p.shadeK = clamp((p.shadeK || 0) + (p.shade ? dt : -dt) * 5, 0, 1);
  if (p.shade && !G.shadeTip) { G.shadeTip = true; G.floats.push({ x: p.x, y: p.y - 66, txt: 'IN THE SHADOWS', col: '#a9b8ff', life: 1.5, big: 1 }); }
}
function drawShadeEye() { // closed eye over your head = hard to see; hidden while cops already know where you are
  const p = G.p, k = p.shadeK || 0; if (k <= 0 || p.hidden || p.crawl || G.hot || G.over || G.intro) return;
  const c = ctx; c.save(); c.globalAlpha = k; c.translate(p.x, p.y - 62 + Math.sin(G.t * 3) * 1.5); c.scale(.7 + .3 * k, .7 + .3 * k); c.lineCap = 'round';
  rr(c, -15, -10, 30, 20, 9); fs(c, '#0b0d1c', '#a9b8ff', 2);
  c.strokeStyle = '#dfe5ff'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -5, 9, .35, Math.PI - .35); c.stroke();
  c.lineWidth = 2; for (const a of [.7, 1.57, 2.44]) { c.beginPath(); c.moveTo(Math.cos(a) * 9, -5 + Math.sin(a) * 9); c.lineTo(Math.cos(a) * 12.5, -5 + Math.sin(a) * 12.5); c.stroke(); }
  c.restore();
}

// ---------- police dog (place 8 onwards) ----------
// Arrives with the first police and walks beside its handler. When it crosses your trail it follows it, and barks when it finds you.
// It never catches you itself. Hiding spots and shadows don't fool it; vents, swimming and a swapped outfit do.
const DOG_FROM = 7, SCENT_LIFE = 24, SCENT_STEP = 20;
function dogArrive() {
  if (G.dog || G.tut || G.mi < DOG_FROM) return;
  const pol = G.cops.filter(c => c.type === 'police'), h = pol.find(c => !isFat(c)) || pol[0]; if (!h) return;
  G.dog = { x: h.x, y: h.y, face: 0, side: 1, h, state: 'heel', wait: (h.enterDelay || 0) + .3, cd: 4, floor: -1, sniff: 0, bark: 0, stun: 0, stunK: '', path: null, rp: 0, moving: false, ph: Math.random() * 9, spd: 98 + G.diff * 8 };
  G.dogTip = 2.4;
}
function scentUpdate() {
  const p = G.p, S = G.scent || (G.scent = []);
  while (S.length && G.t - S[0].t > SCENT_LIFE) S.shift();
  if (p.hidden || p.crawl || p.swim || p.disg) return;
  const l = S[S.length - 1]; if (!l || dist(l.x, l.y, p.x, p.y) >= SCENT_STEP) S.push({ x: p.x, y: p.y, t: G.t });
}
function dogLose(D, txt) { D.state = 'heel'; D.floor = G.t; D.cd = 5; D.sniff = 0; D.path = null; if (txt) G.floats.push({ x: D.x, y: D.y - 34, txt, col: '#8fd6ff', life: 1.3 }); }
function dogStun(D, k, t) { D.stun = t; D.stunK = k; if (D.state === 'track') dogLose(D); }
function dogBark(D) {
  const p = G.p; D.state = 'bark'; D.bark = 1.5; D.floor = G.t; D.path = null; D.sniff = 0; SFX.bark();
  G.floats.push({ x: D.x, y: D.y - 38, txt: 'WOOF!', col: '#ffd21f', life: 1.4, big: 1 }); HUD.banner('THE DOG FOUND YOU!', 1.8);
  if (p.hidden) { p.hidden.rustled = true; G.rustleA = 1; }
  for (const c of G.cops) if (!(c.stun > 0) && !(c.enterDelay > 0) && !c.decoy && (c === D.h || dist(c.x, c.y, D.x, D.y) < 260)) { goChase(c, p.x, p.y); shout(c, '!', 1.4); }
}
function dogStep(D, tx, ty, spd, dt) {
  const d = dist(tx, ty, D.x, D.y) || 1, s = Math.min(d, spd * dt); moveEnt(D, (tx - D.x) / d * s, (ty - D.y) / d * s, 7);
  D.face = lerpA(D.face, Math.atan2(ty - D.y, tx - D.x), dt * 12); if (Math.abs(tx - D.x) > 3) D.side = tx > D.x ? 1 : -1; D.moving = true;
}
function dogUpdate(dt) {
  if (G.dogTip > 0) { G.dogTip -= dt; if (G.dogTip <= 0) HUD.banner('POLICE DOG!|vents and new outfits hide your smell', 3); }
  if (G.tut || G.mi < DOG_FROM) return;
  const p = G.p, D = G.dog; scentUpdate(); if (!D) return;
  if (p.disg && p.disg !== D.disg) { G.scent.length = 0; if (D.state === 'track') { dogLose(D, 'lost the smell'); D.cd = 8; } } D.disg = p.disg;
  D.moving = false; if (D.wait > 0) { D.wait -= dt; D.x = D.h.x; D.y = D.h.y; return; }
  if (D.stun > 0) { D.stun -= dt; if (D.stunK === 'peel') D.face += dt * 12; return; }
  D.cd = Math.max(0, D.cd - dt);
  const h = D.h, S = G.scent, slow = G.blackT > 0 ? .8 : 1;
  if (D.state === 'bark') { D.bark -= dt; D.side = p.x > D.x ? 1 : -1; if (D.bark < .8 && D.bark + dt >= .8) SFX.bark(); if (D.bark <= 0) { D.state = 'heel'; D.cd = 9; D.floor = G.t; } return; }
  if (D.state === 'heel') {
    if (D.cd <= 0 && G.alertT <= 0 && h.state !== 'chase' && !p.disg) { // crossed your trail?
      let best = null; for (let i = S.length - 1; i >= 0; i--) { const s = S[i]; if (s.t <= D.floor) break; if (G.t - s.t > 1.2 && dist(s.x, s.y, D.x, D.y) < 96 && los(D.x, D.y, s.x, s.y)) { best = s; break; } }
      if (best) { D.state = 'track'; D.at = best.t; D.prog = [D.x, D.y, G.t]; D.sniff = 0; SFX.sniff(); G.floats.push({ x: D.x, y: D.y - 34, txt: 'sniff sniff...', col: '#ffd21f', life: 1.4 }); return; }
    }
    const bx = h.x - Math.cos(h.face) * 6 + 22 * (D.hs || (D.hs = 1)), by = h.y + 4, d = dist(h.x, h.y, D.x, D.y);
    if (d < 34) { D.path = null; if (!h.moving) return; }
    let tx = bx, ty = by; if (solidPx(tx, ty)) { tx = h.x; ty = h.y; }
    if (!clearPath(D.x, D.y, tx, ty, 6)) { if ((D.rp -= dt) <= 0 || !D.path) { D.path = astar(D.x, D.y, h.x, h.y) || []; D.rp = .4; } while (D.path.length && dist(D.path[0][0], D.path[0][1], D.x, D.y) < 8) D.path.shift(); if (D.path.length) [tx, ty] = D.path[0]; } else D.path = null;
    if (dist(tx, ty, D.x, D.y) > 5) dogStep(D, tx, ty, d > 60 ? 150 : 110, dt); return;
  }
  // ----- on your trail -----
  const reach = dist(p.x, p.y, D.x, D.y), gone = p.crawl && p.crawl.phase === 'tunnel';
  if ((h.state === 'patrol' || h.state === 'invest') && !(h.stun > 0) && !h.sealJob && (D.hp = (D.hp || 0) - dt) <= 0) { D.hp = .4; h.state = 'invest'; h.last = [D.x, D.y]; h.search = []; h.scan = 0; h.path = null; h.repath = 0; } // handler jogs along behind
  if (!gone && p.invis <= 0 && !p.disg) {
    if (p.hidden && reach < 50) { // sniffs at your hiding spot: about a second and a half to slip away
      if (!D.sniff) { SFX.sniff(); G.floats.push({ x: D.x, y: D.y - 34, txt: 'sniff?', col: '#ff9800', life: 1.2 }); }
      D.sniff += dt; D.side = p.x > D.x ? 1 : -1; D.prog = [D.x, D.y, G.t]; if (D.sniff >= 1.6) dogBark(D); return;
    }
    if (!p.hidden && reach < 58 && los(D.x, D.y, p.x, p.y)) return dogBark(D);
  }
  D.sniff = 0;
  let next = null; for (const s of S) if (s.t > D.at) { next = s; break; }
  if (next && dist(next.x, next.y, D.x, D.y) > 110) return dogLose(D, 'lost the smell'); // the trail jumps: you took a vent
  if (!next) { // end of the trail
    if (p.hidden && reach < 90) next = p; else return dogLose(D, 'lost the smell');
  } else if (dist(next.x, next.y, D.x, D.y) < 12) { D.at = next.t; return dogStep(D, next.x, next.y, D.spd * slow, dt); }
  dogStep(D, next.x, next.y, D.spd * slow, dt);
  if (dist(D.x, D.y, D.prog[0], D.prog[1]) > 10) D.prog = [D.x, D.y, G.t]; else if (G.t - D.prog[2] > 1.4) dogLose(D, 'lost the smell');
}
function drawScent() { // while the dog is on your trail you can see what it smells
  const D = G.dog; if (!D || D.state !== 'track') return;
  ctx.save(); ctx.fillStyle = '#b6ff7a'; for (const s of G.scent) if (s.t > D.at) { ctx.globalAlpha = .28 + .2 * Math.sin(G.t * 6 - s.t * 5); circ(ctx, s.x, s.y - 2, 3.2); ctx.fill(); } ctx.restore();
}
function drawDogEnt(D) {
  const t = G.t + D.ph, tiny = G.mode && G.mode.mut.tiny ? .62 : 1;
  drawDog(ctx, D.x, D.y, t, D.side * (D.stun > 0 && D.stunK === 'peel' ? Math.sign(Math.cos(D.face)) || 1 : 1), 1.05 * tiny, D.moving, D.state === 'bark' ? 'bark' : D.state === 'track' ? 'sniff' : '');
  if (D.stun > 0) { for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; drawStar(ctx, D.x + Math.cos(a) * 11, D.y - 30 + Math.sin(a) * 4, 3.5, '#ffd21f'); } return; }
  if (D.state === 'heel') return; const red = D.state === 'bark';
  ctx.save(); ctx.translate(D.x, D.y - 42); circ(ctx, 0, 0, 9); fs(ctx, red ? '#e3001b' : '#ffd21f', '#000', 2); ctx.fillStyle = red ? '#fff' : '#000'; ctx.font = '15px Bangers'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(red ? '!' : '?', 0, 1);
  if (D.sniff > 0) { ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, D.sniff / 1.6)); ctx.stroke(); } ctx.restore();
}
function drawDog(c, x, y, t, side, k, moving, mood) { // cartoon German shepherd in a police vest
  const st = moving ? Math.sin(t * 15) : 0, bob = moving ? Math.abs(Math.cos(t * 15)) * 1.5 : Math.sin(t * 3) * .4, low = mood === 'sniff' ? 7 : 0, hop = mood === 'bark' ? Math.abs(Math.sin(t * 13)) * 3 : 0;
  c.save(); c.translate(x, y); c.scale(k * side, k); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, 0, 1, 16, 4.5); c.fill(); c.translate(0, -bob - hop);
  const TAN = '#c98a4b', DK = '#4a3226', leg = (lx, s, col) => { c.strokeStyle = OL; c.lineWidth = 6.4; c.beginPath(); c.moveTo(lx, -9); c.lineTo(lx + s * 4, bob + hop - 1); c.stroke(); c.strokeStyle = col; c.lineWidth = 3.4; c.stroke(); };
  leg(-8, -st, '#a06c38'); leg(7, st, '#a06c38');
  c.save(); c.translate(-12, -14); c.rotate(-.6 + Math.sin(t * (mood ? 16 : 9)) * .3); ell(c, -6, 0, 8, 3.2); fs(c, DK, OL, 2); c.restore(); // tail
  rr(c, -14, -19, 27, 12, 6); fs(c, TAN, OL, 2.2); c.save(); rr(c, -14, -19, 27, 12, 6); c.clip(); c.fillStyle = DK; c.fillRect(-14, -20, 27, 4.5); c.restore();
  rr(c, -6, -19.6, 13, 13, 3); fs(c, '#2f55b8', OL, 2); drawStar(c, .5, -13, 3.6, '#ffd21f');
  leg(-11, st, TAN); leg(10, -st, TAN);
  c.translate(14, -23 + low); c.rotate(mood === 'sniff' ? .45 + Math.sin(t * 18) * .06 : mood === 'bark' ? -.22 : 0); // head
  c.beginPath(); c.moveTo(-6, -5); c.lineTo(-5, -15); c.lineTo(1, -7); c.closePath(); fs(c, DK, OL, 2); c.beginPath(); c.moveTo(0, -6); c.lineTo(3, -15); c.lineTo(7, -5); c.closePath(); fs(c, DK, OL, 2);
  if (mood === 'bark') { rr(c, 4, 2, 9, 5, 2.4); fs(c, '#e8506a', OL, 2); }
  circ(c, 0, 0, 8.4); fs(c, TAN, OL, 2.2); rr(c, 3, -2.5, 12, mood === 'bark' ? 5 : 7, 3); fs(c, DK, OL, 2);
  circ(c, 14.5, -1.5, 2.3); c.fillStyle = '#111'; c.fill(); circ(c, 3, -3.5, 1.7); c.fill(); circ(c, 3.5, -4, .6); c.fillStyle = '#fff'; c.fill();
  c.restore();
}
