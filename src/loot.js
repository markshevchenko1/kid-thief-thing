// ===== LOOT: cash to bag and a floor safe to drill =====
// Candy is the job, this is the extra: cash lies around the place and one floor safe has to be drilled open. It only pays if you get away.
// Normal heists and Story Mode only: not in the tutorial, and not in modes (modes never pay). Amounts are candy units, shown through money().
const BAG_T = .66, RIG_T = 1, DRILL_T = 20, EMPTY_T = .8; // seconds next to it to bag cash / set the drill / clear the safe, and how long the drill runs
const CASH_CUT = .4, HEAR_R = 420; // cash on a map is worth about this much of the heist pay, and the safe the same again; how far a guard hears the drill
const CASH = { one: { w: 1, n: 3, r: 34 }, pile: { w: 1.8, n: 6, r: 38 }, box: { w: 2.6, n: 7, r: 40 }, bag: { w: 4, n: 10, r: 44 } }; // share of the money, notes that fly, glint
const ON_TOP = { sdesk: 1, table: 1, odesk: 1, bench: 1, seat: 1, counter: 2, checkin: 2 }; // furniture you can put money on (2 = only from the front)

// ---------- setup ----------
function lootSetup() { // comes last: lamps, notes, pranks and people already have their places
  const ch = G.ch; G.ch = { ...ch, look: { ...ch.look } }; if (ch.look.sack) { G.ch.look.sack = .06; G.ch.look.cash = G.ch.look.loot = G.ch.look.gold = false; } // looks are shared by the whole game: this level fills its own copy of the duffel
  G.loot = null; G.lootPaid = 0; G.glints = G.glints || []; if (G.tut || G.mode) return;
  const p = G.p, I = G.intro, V = G.vault, end = I && (I.end || (I.pts && I.pts[I.pts.length - 1])) || [p.x, p.y], win = rewardFor(G.mi, G.diff).win * G.mods.reward;
  const L = G.loot = { cash: [], safe: null, got: 0, all: 1, shown: 0, bump: 0, paid: false };
  const doors = [G.van, G.door, G.exit2, { x: end[0], y: end[1] }].filter(Boolean), tight = [...G.hides, ...G.vents.flatMap(v => [v.a, v.b].map(([x, y]) => ({ x, y }))), ...(V ? [V.safe, ...V.notes] : []), ...(G.prank ? [G.prank] : [])];
  const at = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH ? '#' : G.grid[y][x], free = (x, y) => '.,'.includes(at(x, y)), far = (x, y, d, l) => l.every(q => dist(q.x, q.y, x, y) > d);
  // ----- the safe: on the floor with its back to a wall, nearly always the same place on a map, and never where it could block the way -----
  const way = []; { const w = I && I.pts ? [[p.x, p.y], ...I.pts] : []; for (let i = 1; i < w.length; i++) for (let k = 0; k <= 8; k++) way.push({ x: w[i - 1][0] + (w[i][0] - w[i - 1][0]) * k / 8, y: w[i - 1][1] + (w[i][1] - w[i - 1][1]) * k / 8 }); }
  const lamps = (G.lamps || []).filter(l => l.kind).map(l => ({ x: l.fx, y: l.fy })), tree = G.th.T === 'tree', sites = []; let s = null;
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const X = x * TILE + 16, Y = y * TILE + 16, up = at(x, y - 1); if (!free(x, y) || !free(x, y + 1) || !(up === '#' || (up === 'T' && !tree))) continue;
    const ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]].map(([a, b]) => free(x + a, y + b)); if (ring.filter((v, i) => v && !ring[(i + 7) % 8]).length !== 1) continue; // you can still walk round it
    sites.push({ x: X, y: Y, tx: x, ty: y, k: hsh(x, y, 88) * .6 + (up === '#' ? .5 : 0) + (free(x - 1, y) && free(x + 1, y) ? 0 : .2) + (free(x, y + 2) ? .25 : 0) + Math.min(.4, dist(X, Y, G.van.x, G.van.y) / 1200) });
  }
  sites.sort((a, b) => b.k - a.k);
  // the last round is for when people stand all along the walls with room: take the place anyway, they move aside below
  for (const [f, kid, folk] of [[1, 74, 46], [.8, 59, 37], [.62, 46, 28.5], [.62, 0, 0]]) s = s || sites.find(q => far(q.x, q.y, 120 * f, doors) && far(q.x, q.y, 62 * f + 10 * (1 - f), tight) && far(q.x, q.y - 22, 38 * f, lamps) && far(q.x, q.y - 20, 44 * f, G.cams) && far(q.x, q.y, kid, G.kids) && far(q.x, q.y, folk, G.folk) && far(q.x, q.y, folk, G.cops) && far(q.x, q.y, 28, way) && astar(p.x, p.y, q.x, q.y + TILE)); // crowded place: squeeze it in
  if (s) {
    G.grid[s.ty][s.tx] = 't'; makeRoom(s, doors, tight, at); for (const w of G.wps) if (Math.floor(w.x / TILE) === s.tx && Math.floor(w.y / TILE) === s.ty) w.y += TILE; // solid from here on, so patrols stop in front of it
    L.safe = { x: s.x, y: s.y, st: 'shut', w: 0, t: 0, jamAt: DRILL_T * rnd(.25, .75), jammed: false, heard: false, ear: 0, buzz: 0, open: 0, v: Math.max(1, Math.round(win * rnd(CASH_CUT - .02, CASH_CUT + .02))), gl: glint(s.x, s.y - 2, 46, .4) }; tight.push(s);
  }
  // ----- cash: on desks and counters, or on the floor against a wall or furniture -----
  const spots = [];
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const X = x * TILE + 16, Y = y * TILE + 16; if (!free(x, y) || !far(X, Y, 84, doors) || !far(X, Y, 47, tight) || !far(X, Y, 40, G.folk)) continue; let b = null;
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
      const q = at(x + dx, y + dy), th = G.th[q], top = 'Tt'.includes(q) && ON_TOP[th]; if (!'#Tt'.includes(q) || (top === 2 && dy >= 0) || (q === 'T' && (dy > 0 || (tree && dy >= 0))) || th === 'rope' || (L.safe && x + dx === s.tx && y + dy === s.ty)) continue;
      const k = Math.random() + (dy < 0 ? .5 : dy ? 0 : .35) + (top ? .55 : 0); if (b && b.k > k) continue; const j = rnd(-4, 4);
      b = top ? { k, top, x: X + dx * 24 + (dy ? j : 0), y: top === 2 ? Y - 37 : dy < 0 ? Y - 23 : dy ? Y + 27 : Y + 3 } : { k, x: X + dx * 4 + (dy ? j : 0), y: dy < 0 ? Y - 4 : dy ? Y + 7 : Y + 6 };
    }
    if (b) spots.push({ ...b, sx: X, sy: Y });
  }
  spots.sort((a, b) => b.k - a.k); const want = 4 + Math.floor(Math.random() * 3), C = L.cash;
  for (const [gap, shy] of [[175, 100], [135, 100], [100, 84], [70, 64], [50, 50]]) for (const q of spots) { if (C.length >= want) break; if (far(q.sx, q.sy, shy, G.kids) && C.every(o => dist(o.x, o.y, q.x, q.y) > gap) && astar(p.x, p.y, q.sx, q.sy)) C.push(q); }
  const bag = C.filter(q => !q.top).sort((a, b) => dist(b.x, b.y, G.van.x, G.van.y) - dist(a.x, a.y, G.van.x, G.van.y))[0] || C[0], box = C.find(q => q !== bag && q.top !== 2) || null; // the full bag lies furthest from the van
  for (const q of C) q.pose = q.top || q.y > q.sy + 10 ? { high: !!q.top, stand: [Math.abs(q.x - q.sx) < 12 ? q.sx + (hsh(q.sx, q.sy, 4) > .5 ? 10 : -10) : q.sx, q.sy], face: Math.atan2(q.top ? (q.y < q.sy - 12 ? -1 : q.y > q.sy + 12 ? 1 : .1) : .3, Math.abs(q.x - q.sx) < 12 ? (hsh(q.sx, q.sy, 4) > .5 ? -.8 : .8) : q.x < q.sx ? -1 : 1) } : {};
  C.forEach((q, i) => { q.k = q === bag ? 'bag' : q === box ? 'box' : i % 2 ? 'pile' : 'one'; });
  const sum = Math.round(win * rnd(CASH_CUT - .025, CASH_CUT + .025)), W = C.reduce((a, q) => a + CASH[q.k].w, 0); let left = sum;
  for (const q of C) if (q !== bag) left -= q.v = Math.max(1, Math.round(sum * CASH[q.k].w / W)); if (bag) bag.v = Math.max(1, left);
  for (const q of C) { q.t = 0; q.got = false; q.ph = rnd(0, 9); q.gl = glint(q.x, q.y - 6, CASH[q.k].r, .42); }
  L.all = C.reduce((a, q) => a + q.v, 0) + (L.safe ? L.safe.v : 0); for (const k in LOOT_ART) lootPic(k); // paint the pictures now, not in the middle of the heist
}
// Whoever stands where the safe goes starts on the nearest free tile instead
function makeRoom(s, doors, tight, at) {
  const all = [...G.kids, ...G.folk, ...G.cops], open = (x, y) => '.,'.includes(at(x, y));
  for (const o of all) {
    const gap = G.kids.includes(o) ? 45 : 28; if (dist(o.x, o.y, s.x, s.y) > gap) continue; let b = null;
    for (let y = s.ty - 3; y <= s.ty + 3; y++) for (let x = s.tx - 3; x <= s.tx + 3; x++) {
      const X = x * TILE + 16, Y = y * TILE + 16, d = dist(X, Y, o.x, o.y); if (!open(x, y) || (b && b.d <= d) || dist(X, Y, s.x, s.y) < 60 || dist(X, Y, G.p.x, G.p.y) < 90 || [...doors, ...tight].some(q => dist(q.x, q.y, X, Y) < 40) || all.some(q => q !== o && dist(q.x, q.y, X, Y) < 30)) continue;
      if (astar(G.p.x, G.p.y, X, Y)) b = { x: X, y: Y, d };
    }
    if (b) { o.x = b.x; o.y = b.y; if ('hx' in o) { o.hx = o.tx = b.x; o.hy = o.ty = b.y; } if (o.path) o.path = []; }
  }
}
// What the candy taken so far is worth: exactly its share of what Scenes.van pays out for the job (without the first-time bonus).
const candyCash = (n = G.stolen) => Math.round((rewardFor(G.mi, G.diff).win + G.total * 5) * G.mods.reward * n / Math.max(1, G.total));
const glint = (x, y, r, k) => { const g = { x, y, r, k }; G.glints.push(g); return g; }, dropGlint = g => { const i = G.glints.indexOf(g); if (i >= 0) G.glints.splice(i, 1); };

// ---------- update ----------
function lootUpdate(dt) {
  const L = G.loot, p = G.p, look = G.ch.look; if (look.sack) { look.sack += (sackFill() - look.sack) * Math.min(1, dt * 5); look.loot = G.stolen > 0 && !(p.snatch && !p.snatch.in); }
  if (!L || G.over) return; const hands = handsFree() && standing();
  if (!SAVE.lootTip && !G.hot && G.alertT <= 0 && HUD.bT <= 0 && [...L.cash, ...(L.safe ? [L.safe] : [])].some(q => dist(q.x, q.y, p.x, p.y) < 130)) { SAVE.lootTip = true; persist(); HUD.banner('CASH ON SITE|stand next to it to bag it, a safe needs the drill', 3.4, true); }
  for (const q of L.cash) {
    if (q.got) continue; const near = hands && (dist(p.x, p.y, q.sx, q.sy) < 23 || dist(p.x, p.y, q.x, q.y) < 27); q.t = near ? q.t + dt : 0; // walking off starts it again from zero
    if (near) workOn('bag', q, q.t / BAG_T, q.x, q.y, q.pose);
    if (q.t >= BAG_T) { q.got = true; dropGlint(q.gl); takeCash(q.x, q.y, q.v, CASH[q.k].n); break; }
  }
  const S = L.safe; if (S && S.st !== 'empty') { safeUpdate(L, S, dt, hands && !(G.work && G.work.on) && dist(p.x, p.y, S.x, S.y + 14) < 40); }
}
function safeUpdate(L, S, dt, near) { // shut > drill > jam > drill > open > empty. Returns whether your hands are on it
  const p = G.p, ear = Math.max(.06, 1 - dist(p.x, p.y, S.x, S.y) / 430) ** 1.6, was = S.w, work = S.st === 'shut' || S.st === 'jam' || S.st === 'open'; S.open = S.st === 'open' ? Math.min(1, S.open + dt * 2) : 0;
  S.w = near && work ? S.w + dt : 0; if (S.w > 0) workOn(S.st === 'shut' ? 'drill' : S.st === 'jam' ? 'fix' : 'empty', S, S.w / (S.st === 'open' ? EMPTY_T : RIG_T), S.x, S.y, {});
  if (S.st === 'shut' || S.st === 'jam') {
    if (S.w > was && Math.floor(S.w * 7) !== Math.floor(was * 7)) SFX.tone(310 + Math.floor(S.w * 7) * 22, .03, 'square', .03); // ratchet
    if (S.st === 'jam' && (S.buzz -= dt) <= 0) { S.buzz = 1.1; SFX.tone(640, .09, 'square', .012 + .03 * ear); if (ear > .07) G.parts.push({ x: S.x + 2, y: S.y - 4, vx: rnd(-4, 8), vy: -26, life: 1, max: 1, col: '#3a3d44', s: 4, k: 'smoke' }); }
    if (S.w >= RIG_T) { S.w = 0; if (S.st === 'shut') popTxt({ x: S.x, y: S.y - 34, txt: 'DRILL RUNNING', col: '#d9dde4', life: 1.2, big: 1 }); S.st = 'drill'; S.buzz = 0; SFX.noise(.09, .1); SFX.tone(150, .16, 'square', .06, 60); }
  } else if (S.st === 'drill') {
    S.t += dt;
    if ((S.buzz -= dt) <= 0) { S.buzz = .17; const f = 88 + S.t; SFX.tone(f + rnd(-3, 3), .24, 'sawtooth', .05 * ear); SFX.tone(f * 3.02, .2, 'square', .011 * ear); if (ear > .5 && Math.random() < .4) SFX.noise(.12, .025 * ear); } // short overlapping notes: it stops by itself when the game pauses
    if (Math.random() < dt * 30 && ear > .07) G.parts.push({ x: S.x + 1.5, y: S.y - 1, vx: rnd(-70, 70), vy: rnd(-95, -10), g: 330, life: rnd(.15, .42), max: .42, col: Math.random() < .5 ? '#ffd9a0' : '#ff9a3c', s: rnd(.7, 1.6), k: 'dot' });
    if (!S.heard && S.t > 1.6 && (S.ear -= dt) <= 0) { // one guard who can hear it walks over for a look. Just one, just once
      S.ear = .5; const c = G.cops.filter(o => o.state !== 'chase' && o.state !== 'seal' && o.state !== 'bsearch' && o.stun <= 0 && !(o.enterDelay > 0) && !(o.eatT > 0) && dist(o.x, o.y, S.x, S.y) < HEAR_R).sort((a, b) => dist(a.x, a.y, S.x, S.y) - dist(b.x, b.y, S.x, S.y))[0];
      if (c) { S.heard = true; investigate(c, S.x, S.y + TILE); shout(c, '?'); if (!G.cops.some(o => o.say)) c.say = { txt: pick(LINES.drill), t: 2.4 }; }
    }
    if (!S.jammed && S.t >= S.jamAt) { S.st = 'jam'; S.jammed = true; S.buzz = .5; SFX.tone(190, .5, 'sawtooth', .05 + .03 * ear, -130); SFX.tone(640, .1, 'square', .04, 0, .4); HUD.banner('DRILL JAMMED|go back and reset it', 2.4); }
    else if (S.t >= DRILL_T) { S.st = 'open'; S.gl.r = 54; S.gl.k = .55; SFX.noise(.2, .05 + .08 * ear); SFX.tone(120, .3, 'triangle', .1, -50); SFX.tone(820, .14, 'triangle', .05, 0, .2); HUD.banner('SAFE IS OPEN|clear it out', 2.4, true); }
  } else if (S.w >= EMPTY_T) { S.st = 'empty'; S.open = 1; dropGlint(S.gl); takeCash(S.x, S.y + 4, S.v, 16); }
  return near && work;
}
function takeCash(x, y, v, n) { // notes fly into the duffel, the counter climbs
  const L = G.loot, p = G.p; L.got += v; L.bump = .35; G.ch.look.cash = true; sackBump(); G.punch = Math.max(G.punch || 0, .35);
  for (let i = 0; i < n; i++) G.parts.push({ k: 'cash', x: x + rnd(-7, 7), y: y - rnd(2, 12), vx: 0, vy: 0, r: rnd(-1.2, 1.2), h: rnd(16, 40), tx: p, life: .36 + i * .035, max: .36 });
  for (let i = 0; i < 8; i++) SFX.noise(.022, .035 + i * .004, i * .02); SFX.tone(1150, .15, 'sawtooth', .012, 900); SFX.noise(.1, .05, .2); // zip
  popTxt({ x: p.x, y: p.y - 84, txt: '+' + money(v), col: '#a9cf9f', life: 1, big: 1 });
}
function lootPay() { // called once by the win scene: what the bag is worth, in candy units
  const L = G.loot; if (!L || L.paid) return 0; L.paid = true; return G.lootPaid = L.got;
}
function lootTap(w) { // tapping loot walks you to where you can reach it
  const L = G.loot, S = L && L.safe; if (!L) return w; for (const q of L.cash) if (!q.got && dist(w[0], w[1], q.x, q.y - 6) < 20) return [q.sx, q.sy];
  return S && S.st !== 'empty' && Math.abs(w[0] - S.x) < 19 && Math.abs(w[1] - S.y) < 22 ? [S.x, S.y + 29] : w;
}

// ---------- art: every piece is painted once into a small picture, standing at 0,0 ----------
const CASH_COL = ['#73876b', '#8d9f82', '#4a5a45'], SAFE_COL = '#525c5a', LP = { k: 4, w: 52, h: 50, y: 40 }, LPICS = {};
const LOOT_ART = {
  one(c) { flat(c, 9, 3.4); bundle(c, 2.6, -1.4, .5); bundle(c, -2.4, -.6, -.22); },
  pile(c) { flat(c, 13, 4.6); bundle(c, -6.6, -3.4, .06); bundle(c, 6.4, -3.6, -.08); bundle(c, -5.6, -.2, -.1); bundle(c, 6.8, 0, .1); bundle(c, .4, -4.8, .03); bundle(c, -.6, -7.6, -.16); },
  box(c) { // steel cash box with the lid up
    flat(c, 14, 4.6); c.beginPath(); c.moveTo(-10, -11.5); c.lineTo(-11, -21); c.lineTo(11, -21); c.lineTo(10, -11.5); c.closePath(); fs(c, lg(c, 0, -21, 0, -11, '#4a5661', '#2b333b'), OL, 1.8); c.strokeStyle = '#00000055'; c.lineWidth = .8; c.strokeRect(-8.4, -19, 16.8, 6);
    c.beginPath(); c.moveTo(-10, -12); c.lineTo(10, -12); c.lineTo(11.5, -7); c.lineTo(-11.5, -7); c.closePath(); fs(c, '#0d0f13', OL, 1.4); bundle(c, -5, -8.2, .02); bundle(c, 5.4, -8.4, -.03); c.fillStyle = '#a98f4e'; for (let i = 0; i < 5; i++) { circ(c, -1 + i * .9, -7.6 - i % 2, 1); c.fill(); }
    rr(c, -11.5, -7, 23, 8, 1); fs(c, lg(c, -11, 0, 11, 0, '#4d5a65', '#39434c', '#222930'), OL, 1.8); c.fillStyle = '#ffffff22'; c.fillRect(-10.6, -6.2, 21, .8); rr(c, -2, -5.4, 4, 4.4, .6); fs(c, '#8c8f92', OL, 1); c.fillStyle = '#111'; c.fillRect(-.4, -4, .8, 1.8); scuff(c, -10.5, -5.5, 21, 6, 7, 3);
  },
  bag(c) { // full canvas deposit bag, too full to close
    flat(c, 13, 5); bundle(c, -3.4, -18.4, -.5); bundle(c, 3.6, -18.6, .45); bundle(c, .2, -20, .05);
    c.beginPath(); c.moveTo(-6.5, -17); c.quadraticCurveTo(-7, -14.5, -10.4, -9); c.quadraticCurveTo(-13.4, 0, -9.6, 1.2); c.quadraticCurveTo(0, 2.6, 9.8, 1.2); c.quadraticCurveTo(13.4, -.4, 10.4, -9); c.quadraticCurveTo(7, -14.5, 6.6, -17); c.quadraticCurveTo(0, -14.4, -6.5, -17); c.closePath(); fs(c, lg(c, -11, 0, 11, 0, '#928a76', '#7b7462', '#4a4538'), OL, 2);
    c.strokeStyle = '#3b372c'; c.lineWidth = .9; for (const [a, b, d] of [[-5, -8, -7], [0, .6, -9], [5.2, 7.6, -7.4]]) { c.beginPath(); c.moveTo(a, -14.6); c.quadraticCurveTo(a * .9, -11, b, d); c.stroke(); }
    c.strokeStyle = '#2a261d'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-7.4, -13.8); c.quadraticCurveTo(0, -11.4, 7.6, -13.8); c.stroke(); c.lineWidth = .9; c.beginPath(); c.moveTo(4, -12.6); c.quadraticCurveTo(7, -9, 5.6, -5); c.stroke(); // cord
    c.fillStyle = '#2f2b21'; c.font = '10px Anton, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = .75; c.fillText('$', -1.4, -4.4); c.fillRect(-8.6, -.4, 13, .7); c.globalAlpha = 1; scuff(c, -9, -8, 18, 8, 6, 5);
  },
  note(c) { c.translate(0, -20); rr(c, -7, -3.8, 14, 7.6, .5); fs(c, CASH_COL[1], '#2c3529', .9); c.strokeStyle = '#5b6d54'; c.lineWidth = .6; c.strokeRect(-5.8, -2.7, 11.6, 5.4); ell(c, 0, 0, 2.1, 2.4); c.fillStyle = '#5f7158'; c.fill(); },
  shut(c) { safeBody(c); safeDoor(c); }, in(c) { safeBody(c); safeHole(c, true); }, out(c) { safeBody(c); safeHole(c, false); },
  drill(c) { // clamped across the door, bit in the lock; you see the back of the motor
    c.lineCap = 'butt'; for (const y of [-19.5, -6.5]) { c.fillStyle = OL; c.fillRect(-15.6, y - 1.6, 31.2, 3.2); c.fillStyle = '#23262c'; c.fillRect(-15, y - 1, 30, 2); c.fillStyle = '#ffffff20'; c.fillRect(-15, y - 1, 30, .6); }
    for (const d of [-1, 1]) for (const y of [-19.5, -6.5]) { rr(c, d * 14.2 - 2.2, y - 2.6, 4.4, 5.2, .8); fs(c, '#33373f', OL, 1.2); circ(c, d * 14.2, y, 1); c.fillStyle = '#8b9099'; c.fill(); } // clamps
    c.strokeStyle = OL; c.lineWidth = 3; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(1.5 + d * 4, -18.5); c.lineTo(1.5 + d * 4, -7); c.stroke(); } c.strokeStyle = '#4a4f58'; c.lineWidth = 1.4; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(1.5 + d * 4, -18.5); c.lineTo(1.5 + d * 4, -7); c.stroke(); } // rails
    c.strokeStyle = '#08090b'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(5, -7); c.quadraticCurveTo(13, -2, 9, 2.4); c.quadraticCurveTo(4, 5, 13, 5); c.stroke(); // cable
    rr(c, -4.6, -18.4, 12.2, 11.8, 2.4); fs(c, lg(c, -5, 0, 8, 0, '#3a3e47', '#1c1e24', '#0b0c10'), OL, 2); for (let i = 0; i < 4; i++) { c.fillStyle = '#000'; c.fillRect(-2.6, -12.2 + i * 1.3, 8.2, .7); } c.fillStyle = '#ffffff2a'; c.fillRect(-3.2, -17.6, 9.2, .8);
    c.fillStyle = '#a8842c'; c.fillRect(-4.2, -8.2, 11.4, 1.3); c.fillStyle = '#0b0c10'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-3.6 + i * 3, -6.9); c.lineTo(-2.4 + i * 3, -8.2); c.lineTo(-1 + i * 3, -8.2); c.lineTo(-2.2 + i * 3, -6.9); c.fill(); }
    rr(c, -2.8, -21.6, 8.6, 3, 1.4); fs(c, '#17191e', OL, 1.3); // handle
  },
};
const flat = (c, w, h) => { ell(c, 2, .8, w, h); c.fillStyle = 'rgba(2,2,8,.42)'; c.fill(); }; // where it stands, a little to the right like every other shadow
const scuff = (c, x, y, w, h, n, s) => { for (let i = 0; i < n; i++) { c.strokeStyle = i % 3 ? 'rgba(210,218,214,.2)' : 'rgba(0,0,0,.3)'; c.lineWidth = .5; const a = x + hsh(i, 1, s) * w * .8, b = y + hsh(i, 2, s) * h, l = 1 + hsh(i, 3, s) * w * .2; c.beginPath(); c.moveTo(a, b); c.lineTo(a + l, b - l * (hsh(i, 4, s) - .3) * .5); c.stroke(); } };
function bundle(c, x, y, r) { // notes with a paper band
  c.save(); c.translate(x, y); c.rotate(r); rr(c, -6, -3.4, 12, 6.6, .7); fs(c, CASH_COL[2], OL, 1.5); c.fillStyle = '#7f8f74'; for (const q of [1.1, 2.1]) c.fillRect(-5.6, q, 11.2, .4); rr(c, -6, -4.6, 12, 5.4, .6); fs(c, lg(c, -6, -4, 6, 1, CASH_COL[1], CASH_COL[0]), '#2c3529', .7);
  c.strokeStyle = '#56684f'; c.lineWidth = .5; c.strokeRect(-5, -3.8, 10, 3.8); c.fillStyle = '#c3baa0'; c.fillRect(-1.5, -4.6, 3, 5.4); c.fillStyle = '#958c74'; c.fillRect(-1.5, .8, 3, 2.3); c.restore();
}
function safeBody(c) { // scuffed steel, about knee high
  ell(c, 4, 2.4, 17, 5); c.fillStyle = 'rgba(2,2,8,.5)'; c.fill(); for (const x of [-12, 8]) { rr(c, x, -.5, 5, 3.4, .6); fs(c, '#1a1c20', OL, 1.2); }
  c.beginPath(); c.moveTo(-14, -25); c.lineTo(-12.4, -31); c.lineTo(12.4, -31); c.lineTo(14, -25); c.closePath(); fs(c, lg(c, 0, -31, 0, -25, shd(SAFE_COL, .12), shd(SAFE_COL, .3)), OL, 2);
  rr(c, -14, -25.4, 28, 26, 1.4); fs(c, lg(c, -14, 0, 14, 0, shd(SAFE_COL, .14), SAFE_COL, shd(SAFE_COL, -.42)), OL, 2.2); c.fillStyle = '#ffffff2e'; c.fillRect(-13.2, -24.8, 26.4, .8); scuff(c, -13, -24, 26, 23, 16, 8);
  for (let i = 0; i < 22; i++) { const low = i < 15; c.fillStyle = i % 3 ? 'rgba(98,62,38,.5)' : 'rgba(60,38,26,.6)'; ell(c, -12.6 + hsh(i, 1, 9) * 25, low ? -.6 - hsh(i, 2, 9) ** 2 * 4 : -24.4 + hsh(i, 2, 9) * 1.6, .4 + hsh(i, 3, 9) * .9, .3 + hsh(i, 4, 9) * .5); c.fill(); } // rust along the edges
}
function safeDoor(c) { // shut: hinges on the left, dial and handle
  rr(c, -11, -22.4, 22.4, 19.8, 1); fs(c, lg(c, -11, -22, 11, -3, shd(SAFE_COL, .24), shd(SAFE_COL, .02), shd(SAFE_COL, -.3)), OL, 1.8); c.strokeStyle = '#00000050'; c.lineWidth = .8; c.strokeRect(-9.2, -20.6, 18.8, 16.2);
  for (const y of [-19.6, -8]) { rr(c, -13, y, 3, 4.4, .6); fs(c, '#2a2f31', OL, 1); } circ(c, 1.5, -14.6, 4.3); fs(c, '#1b1d21', OL, 1.4); circ(c, 1.5, -14.6, 2.7); fs(c, '#9aa19e', OL, .8); c.fillStyle = '#c9cfca'; for (let i = 0; i < 12; i++) { const a = i * .5236; c.fillRect(1.5 + Math.cos(a) * 3.5 - .2, -14.6 + Math.sin(a) * 3.5 - .2, .5, .5); }
  c.strokeStyle = OL; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-1.8, -7); c.lineTo(5.4, -7); c.stroke(); c.strokeStyle = '#a7ada9'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#b9ab7c'; c.fillRect(-8, -19, 4.6, 2.6); c.fillStyle = '#4a4331'; c.fillRect(-7.4, -18.3, 3.4, .5); c.fillRect(-7.4, -17.4, 2.4, .5); scuff(c, -10, -21, 20, 17, 14, 12);
}
function safeHole(c, full) { // the inside, with or without the money
  rr(c, -11, -22.4, 22.4, 19.8, 1); fs(c, lg(c, 0, -22, 0, -3, '#050608', '#15181b'), OL, 1.8); c.save(); rr(c, -11, -22.4, 22.4, 19.8, 1); c.clip(); c.fillStyle = '#2c3233'; c.fillRect(-11, -13.4, 23, 1.2);
  if (full) { for (const [x, y] of [[-5, -15], [6, -15], [-4.6, -17.6], [5.6, -5], [-5.4, -5], [.2, -7.8], [-5.2, -8.2]]) bundle(c, x, y + 1, 0); } else { c.save(); c.translate(4, -4.6); c.rotate(.3); c.fillStyle = '#c3baa0'; c.fillRect(-2, -.6, 4, 1.2); c.restore(); } c.restore();
}
function lootPic(k) { // the pictures are drawn once and kept
  let v = LPICS[k]; if (v) return v; v = LPICS[k] = document.createElement('canvas'); v.width = LP.w * LP.k; v.height = LP.h * LP.k; const c = v.getContext('2d'); c.scale(LP.k, LP.k); c.translate(LP.w / 2, LP.y); c.lineJoin = c.lineCap = 'round'; LOOT_ART[k](c); return v;
}
const putPic = (k, x, y) => ctx.drawImage(lootPic(k), x - LP.w / 2, y - LP.y, LP.w, LP.h);

// ---------- draw ----------
function lootDraw(t) { // on the floor, under people
  const L = G.loot; if (!L) return; for (const q of L.cash) if (!q.got && onScreen(q.x, q.y, 30)) putPic(q.k, q.x, q.y);
  const S = L.safe, c = ctx; if (!S || !onScreen(S.x, S.y, 40)) return; const x = S.x, y = S.y + 13, run = S.st === 'drill';
  if (S.st === 'open' || S.st === 'empty') { putPic(S.st === 'open' ? 'in' : 'out', x, y); const k = easeOut(S.open), w = 22.4 * (1 - k) + 6 * k; c.beginPath(); c.moveTo(x - 11, y - 22.4); c.lineTo(x - 11 + (k < .5 ? w : -w), y - 22.4 + 5 * k); c.lineTo(x - 11 + (k < .5 ? w : -w), y - 2.6 + 5 * k); c.lineTo(x - 11, y - 2.6); c.closePath(); fs(c, shd(SAFE_COL, -.16), OL, 1.8); if (k >= .5) { circ(c, x - 11 - w * .5, y - 9, 1.6); fs(c, '#0b0c10', '#8b9099', .6); } } // the door swings round to the left, with a neat hole where the lock was
  else putPic('shut', x, y);
  const rig = G.work && G.work.q === S && G.work.kind === 'drill' && !G.work.off; if (rig) { const [a, b] = drillAt(S); putPic('drill', a, b + (G.work.k > .4 ? Math.sin(t * 60) * .25 : 0)); }
  if (run || S.st === 'jam') {
    const j = run ? Math.sin(t * 90) * .45 : 0; const hit = G.work && G.work.q === S && G.work.kind === 'fix' ? Math.max(0, -Math.sin(G.work.k * 18.85)) * 1.4 : 0; putPic('drill', x + j + hit * Math.sin(t * 80), y + (run ? Math.cos(t * 77) * .3 : 0));
    c.fillStyle = run ? '#8fd694' : Math.sin(t * 9) > 0 ? '#ff3b30' : '#4a1210'; circ(c, x + 5 + j, y - 15.6, 1.15); c.fill();
  }
}
function lootOver(t) { // above the darkness: small glints and the bar over the drill
  const L = G.loot; if (!L || G.over || G.intro) return; const c = ctx, S = L.safe;
  for (const q of L.cash) {
    if (q.got || !onScreen(q.x, q.y, 30)) continue; if (q.t > 0) continue;
    const k = hunted() ? 0 : (Math.sin(t * 1.6 + q.ph) - .86) * 7; if (k > 0) { const x = q.x - 3, y = q.y - (q.k === 'bag' ? 18 : 7), r = 6 * k; c.save(); c.globalAlpha = k * .8; c.translate(x, y); c.rotate(.5); c.fillStyle = '#eef3e2'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .7854, d = i % 2 ? .55 : i % 4 ? r * .5 : r; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill(); c.restore(); }
  }
  if (!S || S.st === 'empty' || !onScreen(S.x, S.y, 50)) return;
  if (S.st === 'drill' || S.st === 'jam') { const x = S.x - 17, y = S.y - 26, jam = S.st === 'jam'; c.save(); if (jam) { if (Math.sin(t * 9) > 0) glow(c, S.x + 5, S.y - 2, 22, [255, 40, 30], .8); } else glow(c, S.x + 1, S.y - 1, 17, [255, 170, 80], .3 + .25 * Math.sin(t * 43) * Math.sin(t * 17)); c.restore(); c.fillStyle = 'rgba(6,7,12,.85)'; c.fillRect(x - 1.5, y - 1.5, 37, 6); c.fillStyle = '#ffffff26'; c.fillRect(x, y, 34, 3); c.fillStyle = jam ? (Math.sin(t * 9) > 0 ? '#ff3b30' : '#7d1d18') : '#d8dde4'; c.fillRect(x, y, 34 * S.t / DRILL_T, 3); }
}
function cashFly(q, a) { // one note on its way to the duffel (a: 1 = just left, 0 = there)
  const k = 1 - a, e = k * k, c = ctx; c.save(); c.translate(q.x + (q.tx.x - q.x) * e, q.y + (q.tx.y - 34 - q.y) * e - Math.sin(k * Math.PI) * q.h); c.rotate(q.r + k * 5); c.scale((1 - e * .5) * (.35 + .65 * Math.abs(Math.cos(k * 7 + q.r))), 1 - e * .5); c.drawImage(lootPic('note'), -LP.w / 2, 20 - LP.y, LP.w, LP.h); c.restore();
}
function lootMini(c, sx, sy, u) { // the safe on the mini-map: steel, red when the drill is stuck, green when it is open
  const S = G.loot && G.loot.safe; if (!S || S.st === 'empty') return; c.fillStyle = '#000'; c.fillRect(S.x * sx - 5.4 * u, S.y * sy - 5.4 * u, 10.8 * u, 10.8 * u); c.fillStyle = S.st === 'jam' ? '#ff4b4b' : S.st === 'open' ? '#8fd694' : '#c9d2dc'; c.fillRect(S.x * sx - 3.8 * u, S.y * sy - 3.8 * u, 7.6 * u, 7.6 * u); if (S.st === 'drill') { c.fillStyle = '#3c434d'; c.fillRect(S.x * sx - 3.8 * u, S.y * sy - 3.8 * u, 7.6 * u, 7.6 * u * (1 - S.t / DRILL_T)); }
}
function lootHud(dt) { // the money so far: candy and cash together. It appears with the first grab and climbs to the new amount
  const L = G.loot, e = $('hLoot'), all = L ? L.got + candyCash() : 0; if (!all) return setCls(e, ''); L.bump = Math.max(0, L.bump - dt); L.shown += (all - L.shown) * Math.min(1, dt * 7); if (all - L.shown < .25) L.shown = all;
  setCls(e, L.bump > 0 ? 'on bump' : 'on'); setTxt($('hLootN'), money(L.shown));
}
