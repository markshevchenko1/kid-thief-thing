// ===== HANDS: everything the thief does with their hands, so that no wait is just a ring filling up =====
// Bagging cash, the drill, clearing the safe, cracking the wall safe and map pranks all go through `workOn`: the thief steps beside the thing,
// kneels or leans in, and the hands really go to it. The rule is the same everywhere: stand still to work, and walking cancels it (from zero again).
// The candy snatch is the one thing done on the run: one arm reaches out, grabs, and throws it over the shoulder into the duffel.
// Nothing here changes how fast you walk. A pose is `look.hands` + `look.crouch` + `look.leanF` (people.js), looked at only for the thief.
const PRANK_T = .9, SNATCH_T = .42;
const steering = () => { // where the player is pushing, or null. A tapped path counts too
  const p = G.p, x = (KEYS.d || KEYS.arrowright ? 1 : 0) - (KEYS.a || KEYS.arrowleft ? 1 : 0), y = (KEYS.s || KEYS.arrowdown ? 1 : 0) - (KEYS.w || KEYS.arrowup ? 1 : 0);
  if (x || y) return [x, y]; if (p.steer && Math.hypot(p.steer[0], p.steer[1]) > 14) return p.steer; return p.path.length ? [p.path[0][0] - p.x, p.path[0][1] - p.y] : null;
};
const standing = () => !G.p.moving && !steering() && !(G.p.dashT > 0);
const handsFree = () => { const p = G.p; return !p.hidden && !p.crawl && !p.swim && !G.swap && !G.over; };

// ---------- the job in hand ----------
const WORK_SIDE = { // where to stand, seen from the thing (x to the side, y towards you). Tried on both sides
  bag: [[15, 2]], drill: [[26, 13], [23, 27], [15, 28]], fix: [[26, 13], [23, 27], [15, 28]], empty: [[26, 13], [23, 27], [15, 28]], crack: [[20, -5], [18, 2]], prank: [[21, -5], [18, 2]],
};
function workOn(kind, q, k, x, y, o) { // called every frame while the work goes on. k: how far, x/y: the thing's place on the floor, o: extras for the pose
  let W = G.work; const p = G.p;
  if (!W || W.q !== q || W.kind !== kind || W.off) {
    const spots = []; if (o.stand) spots.push(o.stand); else for (const [a, b] of WORK_SIDE[kind]) for (const s of o.left || p.x < x ? [-1, 1] : [1, -1]) spots.push([x + a * s, y + b]);
    const free = ([a, b]) => [[0, 0], [-8, 0], [8, 0], [0, -8], [0, 8]].every(([u, v]) => !solidPx(a + u, b + v)) && !waterAt(a, b), at = spots.find(free) || [p.x, p.y];
    W = G.work = { kind, q, x, y, at, o, w: 0, age: 0, side: at[0] < x ? -1 : 1, bag: null };
  }
  W.k = k; W.on = true; return W;
}
function workUpdate(dt) { // last of the things that use hands
  const W = G.work, p = G.p; snatchUpdate(dt);
  const look = G.ch.look; look.sackB = Math.max(0, (look.sackB || 0) - dt * 3.2); if (p.disg) { p.disg.sackB = look.sackB; p.disg.packF = look.sack || 0; }
  if (!W) return; W.age += dt;
  if (W.on) { // a short step to the right place, then down to it
    W.on = false; W.w = Math.min(1, W.w + dt * 8); const d = dist(p.x, p.y, ...W.at); W.step = d > 2.5 && W.age < .5; if (d > .5 && W.age < .5) { const s = Math.min(d, 135 * dt); moveEnt(p, (W.at[0] - p.x) / d * s, (W.at[1] - p.y) / d * s, 8, solidP); }
    p.face = lerpA(p.face, workFace(W), dt * 14); return;
  }
  if (!W.off) { W.off = true; W.done = W.k >= .97; W.red = W.done ? 0 : .3; W.step = false; if (!W.done && W.k > .06) SFX.sound('cloth', .3, .8); }
  W.red = Math.max(0, W.red - dt); W.w -= dt * (W.done ? 5 : 9); if (W.w <= 0 && W.red <= 0) G.work = null;
}
const sackBump = () => { G.ch.look.sackB = 1; };
function sackFill() { // how full the bag is: candy, cash and the golden candy all take room. It only ever looks heavy
  const L = G.loot, c = G.stolen / Math.max(1, G.total); return .06 + (L ? .42 * c + .42 * L.got / L.all : .84 * c) + (G.vault && G.vault.gold ? .2 : 0);
}
function workFace(W) { const s = W.side, o = W.o; if (o.face !== undefined) return o.face; return Math.atan2(W.kind === 'bag' ? .3 : W.kind === 'crack' || W.kind === 'prank' ? -.5 : -.12, -s); }

// ---------- the pose ----------
// Hands are given as places on the screen; `reach` turns one into the thief's own units. g: how far it is behind (-) or in front (+) of the thief.
function busy(p, look, t, s) { // the look and the thing in the hands while something is going on, or null
  const W = G.work && G.work.w > 0 ? G.work : null, S = p.snatch, M = !S && !W && p.maskOn && p.maskOn.t > 0 ? p.maskOn : null, N = !S && !W && !M && G.near; if (!W && !S && !M && !(N && N.w > .03)) return null;
  const B = p.busy && p.busy.of === look ? p.busy : (p.busy = { of: look, look: Object.assign({}, look), hold: {} }), lk = B.look; for (const k of BAG_LIVE) lk[k] = look[k];
  const reach = (x, y, g, w = 1) => [(x - p.x) / s, g * TILT - (y - p.y) / s, g, w], H = lk.hands = {}; lk.crouch = lk.leanF = 0; lk.sackOff = false; B.hold = {};
  if (W) workPose(W, p, lk, H, B, reach, t, s); else if (S) snatchPose(S, p, H, B, reach, s); else if (M) maskPose(M, p, H); else H[N.d] = reach(N.k.x, N.k.y - 17, clamp((N.k.y - p.y) / s, -9, 9), N.w);
  B.extra = (c, fl, back, st, A) => { for (const d of [-1, 1]) { const h = B.hold[d]; if (!h) continue; const at = d === 1 ? A.right : A.left; c.save(); c.translate(at[0], at[1]); h(c); c.restore(); } };
  return B;
}
const holdCash = c => { c.scale(.82, .82); bundle(c, 0, 0, .2); };
function workPose(W, p, lk, H, B, reach, t, s) {
  const k = W.k, w = easeInOut(clamp(W.w, 0, 1)), q = W.q, side = W.side, near = -side, A = Math.cos(p.face) < 0 ? -1 : 1, O = -A; // A: the hand that does the work, on the side you can see, O: the other one
  const put = (d, x, y, g = 0, v = 1) => { H[d] = reach(x, y, g, w * v); };
  if (W.kind === 'bag' || W.kind === 'empty') { // scoop after scoop, from the pile into the open bag on the floor
    const safe = W.kind === 'empty', high = W.o.high, n = safe ? 3 : 2, u = Math.min(n - .001, k * n), i = Math.floor(u), f = u - i, d = i % 2 ? O : A, bx = W.bag ? W.bag.x : p.x, by = W.bag ? W.bag.y : p.y;
    const tx = safe ? q.x + side * 5 : q.x, ty = safe ? q.y + 3 - (i % 2) * 6 : q.y - 4, go = f < .42 ? 1 - easeInOut(f / .42) : easeInOut((f - .42) / .58), arc = Math.sin(go * Math.PI) * 7;
    lk.crouch = w * (high ? .12 : safe ? .82 : .95); lk.leanF = w * (high ? 2.6 : 3.4); lk.sackOff = w > .3;
    put(d, tx + (bx - tx) * go, ty + (by - 9 - ty) * go - arc, clamp((W.y - p.y) / s, -7, 7) * (1 - go) + 4 * go); put(-d, bx - side * 5, by - 9, 5, .9); // the free hand holds the bag open
    if (f > .42 && f < .94 && !W.off) B.hold[d] = holdCash;
  } else if (W.kind === 'drill' || W.kind === 'fix') {
    const X = q.x, Y = q.y + 13, fix = W.kind === 'fix', a = fix ? 1 : easeInOut(clamp(k / .36, 0, 1)), dx = drillAt(q); lk.crouch = w * .78; lk.leanF = w * 2.6;
    if (a < 1) { put(A, dx[0] - side * 3, dx[1] - 15, 2); put(O, dx[0] + side * 6, dx[1] - 8, 4); } // carrying it over
    else if (fix) { const hit = Math.max(0, Math.sin(k * 18.85)) ** 2; put(A, X + side * 5 + side * hit * 9, Y - 17 - hit * 13, 3); put(O, X + side * 13, Y - 8, 3); } // three hard knocks
    else { const r = k * 26; put(A, X + side * 14 + Math.cos(r) * 2.4, Y - 19.5 + Math.sin(r) * 2.4, 3); put(O, X + side * 8, Y - 8, 4); } // clamps
  } else if (W.kind === 'crack') { // ear to the steel, one hand on the dial, the other flat on the wall
    const x = q.wx, y = q.wy + 8, last = clamp((k - .88) / .12, 0, 1), r = -1.57 + Math.sin(k * CRACK_T * 5) * 3; lk.crouch = w * .3; lk.leanF = w * (3.6 - last * 5);
    put(A, x - 2.6 + Math.cos(r) * 2.6 + side * last * 7, y + .2 + Math.sin(r) * 2.6 + last * 2, -5); put(O, x + side * 14, y - 9, -5, 1 - last);
  } else { // pranks: four different jobs
    const x = q.wx, y = q.wy + 8, m = W.o.move; lk.crouch = w * .1; lk.leanF = w * 2;
    if (m === 'turn') { const r = -k * 11; put(1, x + Math.cos(r) * 6, y + Math.sin(r) * 6, -4); put(-1, x - Math.cos(r) * 6, y - Math.sin(r) * 6, -4); lk.leanF = w * (2 + Math.sin(r) * 1.2); }
    else if (m === 'cut') { const c = Math.sin(k * 25); put(O, x + side * 9, y - 6, -4); put(A, x + side * 2 + c * 1.5, y + 2 + Math.abs(c) * 1.5, -4); if (!W.off) B.hold[A] = q => { q.strokeStyle = '#07070c'; q.lineWidth = 1.9; q.beginPath(); const o = Math.abs(c) * 1.3; q.moveTo(0, -.6 - o); q.lineTo(near * 5, .8 + o * .6); q.moveTo(0, .6 + o); q.lineTo(near * 5, -.8 - o * .6); q.stroke(); q.strokeStyle = '#a02a24'; q.lineWidth = 1; q.stroke(); }; } // side cutters
    else if (m === 'pull') { const u = k < .45 ? easeOut(k / .45) : 1 - easeInOut((k - .45) / .55) * .2, dn = k > .55 ? easeInOut((k - .55) / .45) * 10 : 0; put(A, x + side * 2, y - 9 * u + dn, -4); put(O, x + side * 13, y - 1, -4, .8); lk.leanF = w * (1 + dn * .3); }
    else { const c = Math.sin(k * 15.7), h = Math.max(0, c) * 7; put(A, x + side * (3 + h), y + 1, -4); put(O, x + side * (4 + Math.max(0, -c) * 7), y - 6, -4); lk.leanF = w * (3 - Math.abs(c) * 1.4); } // shoving it with both hands
  }
}
const drillAt = S => { const W = G.work, k = W && W.q === S && W.kind === 'drill' ? easeInOut(clamp(W.k / .36, 0, 1)) : 1; if (k >= 1) return [S.x, S.y + 13, 1]; const p = G.p; return [p.x + (S.x - p.x) * k, p.y - 14 + (S.y + 27 - p.y) * k - Math.sin(k * 3.14) * 5, k]; }; // out of the bag, on to the door

// ---------- the open bag on the floor ----------
function workBag(t) { // drawn with the people, just in front of the thief
  const W = G.work; if (!W || (W.kind !== 'bag' && W.kind !== 'empty') || W.w < .3) return null; const p = G.p, s = W.side;
  if (!W.bag || W.step) W.bag = W.o.high ? { x: p.x + s * 15, y: p.y + 5 } : { x: p.x - s * 2, y: p.y + 11 }; return W.bag;
}
function drawBag(B, t) {
  const look = G.p.disg || G.ch.look, f = clamp(G.ch.look.sack || .1, .06, 1.1), W = G.work, c = ctx, col = G.p.disg ? look.backpack : look.sackC || '#23262b', a = 9.5 + f * 4.6, h = 6.4 + f * 5.4, drop = (1 - clamp((W.w - .3) / .5, 0, 1)) * 12, sq = 1 + .1 * Math.sin(W.k * 19) * W.w;
  c.save(); c.translate(B.x, B.y - drop); c.lineJoin = c.lineCap = 'round'; ell(c, 1.5, drop + .4, a + 1.5, 4); c.fillStyle = 'rgba(2,2,8,.4)'; c.fill(); c.scale(1 / Math.sqrt(sq), sq);
  c.beginPath(); c.moveTo(-a * .8, -h); c.quadraticCurveTo(-a * 1.18, -h * .4, -a * .92, .6); c.quadraticCurveTo(0, 2.6, a * .92, .6); c.quadraticCurveTo(a * 1.18, -h * .4, a * .8, -h); c.closePath(); fs(c, lg(c, -a, 0, a, 0, shd(col, .28), col, shd(col, -.42)), OL, 1.2);
  ell(c, 0, -h, a * .84, 3); fs(c, '#07080b', shd(col, .3), 1); c.save(); ell(c, 0, -h, a * .8, 2.7); c.clip(); if (look.cash) for (const [x, r] of [[-3.6, .3], [3.4, -.25], [0, .05]]) bundle(c, x * a * .1, -h + 2.2 - f, r); c.restore();
  c.strokeStyle = shd(col, .16); c.lineWidth = 1.2; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(-a * .4, -h + d * 2.2); c.quadraticCurveTo(0, -h + d * 2.2 + 6 + d, a * .4, -h + d * 2.2); c.stroke(); } c.restore();
}
function workOver(t) { // the ring beside your head: fills while you work, goes red and drops away when you walk off
  const W = G.work; if (!W || G.over || G.intro || W.done) return; const c = ctx, p = G.p, off = W.off, a = off ? W.red / .3 : Math.min(1, W.w * 2); if (a <= 0 || W.kind === 'crack' && !off) return;
  const x = p.x + W.side * 21, y = p.y - 56 + (off ? (1 - a) * 9 : 0), col = off ? '#e0443c' : W.kind === 'fix' ? '#ff6a5e' : W.kind === 'drill' ? '#e6e9ee' : W.kind === 'prank' ? '#e0a040' : '#a9cf9f';
  c.save(); c.globalAlpha = a; circ(c, x, y, 9); c.fillStyle = 'rgba(6,7,12,.78)'; c.fill(); c.strokeStyle = '#ffffff30'; c.lineWidth = 2.4; circ(c, x, y, 6.6); c.stroke(); c.strokeStyle = col; c.beginPath(); c.arc(x, y, 6.6, -1.571, -1.571 + 6.283 * Math.min(1, W.k)); c.stroke();
  if (off) { c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - 2.4, y - 2.4); c.lineTo(x + 2.4, y + 2.4); c.moveTo(x + 2.4, y - 2.4); c.lineTo(x - 2.4, y + 2.4); c.stroke(); } c.restore();
}

// ---------- the snatch: on the run, legs keep going ----------
const armFor = (p, x, y) => (x - p.x) * -Math.sin(p.face) + (y - p.y) * Math.cos(p.face) < -2 ? -1 : 1; // the arm on that side
function snatchStart(k) { const p = G.p; k.face = Math.atan2(p.y - k.y, p.x - k.x); p.snatch = { k, t: 0, d: G.near && G.near.k === k ? G.near.d : armFor(p, k.x, k.y), type: k.type, big: k.giant, in: false }; }
function snatchUpdate(dt) {
  const p = G.p, S = p.snatch; if (S) { S.t += dt; if (!S.in && S.t > SNATCH_T * .74) { S.in = true; sackBump(); SFX.sound('cloth', .26, 1.3); } if (S.t >= SNATCH_T || p.hidden || p.crawl || p.swim || G.swap) p.snatch = null; }
  let N = G.near, best = null, bd = 1e9; const R = 30 * G.mods.reach; if (handsFree() && !S && !G.work && !(G.ms && G.ms.carry)) for (const k of G.kids) if (!k.stolen && !k.noCandy) { const d = dist(k.x, k.y - 6, p.x, p.y); if (d < R + 26 && d < bd) { bd = d; best = k; } }
  if (best) { if (!N || N.k !== best) N = G.near = { k: best, w: N ? N.w : 0, d: armFor(p, best.x, best.y) }; N.w += (easeInOut(clamp((R + 26 - bd) / 26, 0, 1)) - N.w) * Math.min(1, dt * 16); } else if (N && (N.w -= dt * 6) <= 0) G.near = null; // the hand is already on its way
}
function snatchPose(S, p, H, B, reach, s) {
  const u = S.t / SNATCH_T, k = S.k, fx = Math.cos(p.face), fy = Math.sin(p.face), a = [k.x, k.y - 17], b = [p.x - fx * 7 * s, p.y - (40 + fy * 2) * s]; let x, y, g, w = 1;
  if (u < .2) { x = a[0]; y = a[1]; g = clamp((k.y - p.y) / s, -9, 9); } else { const e = easeInOut(clamp((u - .2) / .54, 0, 1)); x = p.x + (S.x ?? 0) * (1 - e) + (b[0] - p.x) * e; y = p.y + (S.y ?? 0) * (1 - e) + (b[1] - p.y) * e - Math.sin(e * Math.PI) * 15 * s; g = S.g * (1 - e) - fy * 6 * e; w = 1 - easeInOut(clamp((u - .78) / .22, 0, 1)); }
  if (u < .2) { const v = [x - p.x, y - p.y + 36 * s], l = Math.hypot(...v), m = Math.min(1, 19 * s / l); S.x = v[0] * m; S.y = v[1] * m - 36 * s; S.g = g; } // where the arm ends, so the way back starts there and not at the kid
  H[S.d] = reach(x, y, g, w); if (u < .74) B.hold[S.d] = c => drawCandy(c, S.big ? 'wrap' : S.type, 0, -1.4, S.big ? 24 : 13, u * 5);
}

// ---------- things flying into the bag ----------
function flyTo(q, a, draw) { const k = 1 - a, e = k * k * (3 - 2 * k), p = q.tx; ctx.save(); ctx.translate(q.x + (p.x - q.x) * e, q.y + (p.y - 38 - q.y) * e - Math.sin(k * Math.PI) * 26); draw(ctx, 1 - e * .45, k); ctx.restore(); }

// ===== VENTS =====
// In: kneel beside the grate, lever it up, push it off, sit on the edge, a look round, drop, and a hand pulls it shut. Through: you see yourself crawl
// along the duct, as if the floor were glass. Out: the grate lifts a crack, two eyes look both ways, it slides off and you climb out.
// Until your legs are in the hole you can still walk away.
const VENT_OPEN = .44, VENT_OUT = .85;
function ventUpdate(p, dt) {
  if (p.ventOff && dist(p.x, p.y, ...p.ventOff) > 18) p.ventOff = null; if (G.lid && (G.lid.t += dt) > .3) G.lid = null;
  const C = p.crawl; if (!C) return; if (!C.sd) ventPlan(C); C.t += dt; p.moving = false; const k = C.t / VENT_CLIMB, was = k - dt / VENT_CLIMB, at = q => was < q && k >= q;
  if (C.phase === 'in') {
    const go = steering(); if (!go) C.free = true; const turned = go && C.dir && (go[0] * C.dir[0] + go[1] * C.dir[1]) / (Math.hypot(...go) * Math.hypot(...C.dir) || 1) < .2;
    if (k < VENT_OPEN && go && (C.free || turned)) { p.crawl = null; p.ventCd = .4; p.ventOff = C.from; G.lid = { x: C.from[0], y: C.from[1], t: 0, o: grateAt(k).o * C.sd }; SFX.vent(); return; }
    if (!C.seen && !G.tut && (G.policeIn || G.exposed)) { const wit = G.cops.find(c => c.stun <= 0 && !(c.enterDelay > 0) && !c.decoy && canSee(c, p.x, p.y, true)); if (wit) { C.seen = wit; ventSeen(wit, C.v, C.to); } }
    if (k < .3 && Math.random() < dt * 6) SFX.creak(); if (at(.17) || at(.28)) { SFX.sound('clank', .2, 1.9); G.parts.push({ x: C.from[0] + (k < .2 ? -11 : 11), y: C.from[1] - 6, vx: k < .2 ? -45 : 45, vy: -95, g: 420, life: .4, max: .4, col: '#b9c0c8', s: 1.2, k: 'dot' }); } // two screws
    if (at(.31)) SFX.sweep('bandpass', 700, 1500, .22, .07, .02, 0, 1.6); if (at(.84)) SFX.sweep('bandpass', 1400, 700, .2, .06, .02, 0, 1.6);
    if (k >= 1) { if (closeCop(p.x, p.y)) closeCall(); C.phase = 'tunnel'; C.t = 0; G.stat.vent++; SFX.sound('thud', .3, .8); }
  } else if (C.phase === 'tunnel') {
    const step = Math.floor(ductAt(C).ph * 2); if (step !== C.step) { C.step = step; SFX.sound('clank', .07, .55 + Math.random() * .15); SFX.sound('cloth', .1, .8); } if (Math.random() < dt * 16) { const [x, y] = ventSpot(C); G.parts.push({ x: x + rnd(-6, 6), y: y + rnd(-4, 4), vx: rnd(-10, 10), vy: rnd(-26, -8), life: .4, max: .4, col: '#8d95a1', s: 1.4, k: 'dot' }); }
    if (C.t >= C.dur) { C.phase = 'out'; C.t = 0; p.x = C.to[0]; p.y = C.to[1]; p.svx = p.svy = 0; SFX.vent(); if (C.seen) { for (const c of G.cops) if (c.state === 'chase' || c === C.seen) { c.last = [p.x, p.y]; c.lost = 0; c.path = null; c.repath = 0; } } else for (const c of G.cops) if (c.state === 'chase') { c.lost = 99; copSay(c); } }
  } else {
    const q = C.t / VENT_OUT, hit = v => q >= v && q - dt / VENT_OUT < v; p.face = Math.PI / 2; if (hit(.3)) { SFX.sound('clank', .2, 1.1); SFX.sweep('bandpass', 700, 1500, .2, .07, .02, 0, 1.6); for (let i = 0; i < 6; i++) G.parts.push({ x: p.x + rnd(-10, 10), y: p.y + rnd(-6, 6), vx: rnd(-22, 22), vy: rnd(-24, -4), life: .6, max: .6, soft: [130, 138, 150], s: rnd(4, 7), k: 'smoke' }); } if (hit(.5)) SFX.sound('cloth', .25, .9);
    if (q >= 1 || (q > .86 && steering())) { p.crawl = null; p.ventCd = 3; G.lid = { x: C.to[0], y: C.to[1], t: 0, o: C.se }; } // the last bit is only straightening up: push the stick and you are off
  }
}
function ventPlan(C) { // which side to kneel on, the way the duct runs (along one wall, one bend) and how long it takes
  const side = ([x, y]) => [-1, 1].find(d => [[17, 0], [21, 4], [21, -5], [12, 5]].every(([a, b]) => !solidPx(x + d * a, y + b))) || -1; C.sd = -side(C.from); C.se = -side(C.to); // sd, se: where the grate goes
  const [a, b] = [C.from, C.to], w = Math.abs(b[0] - a[0]), h = Math.abs(b[1] - a[1]); C.way = w < 24 || h < 24 ? [a, b] : [a, w > h ? [b[0], a[1]] : [a[0], b[1]], b]; C.len = 0; for (let i = 1; i < C.way.length; i++) C.len += dist(...C.way[i - 1], ...C.way[i]); C.dur = clamp(C.len / 420, .9, 1.5);
}
const wayAt = (C, s) => { s = clamp(s, 0, C.len); for (let i = 1; i < C.way.length; i++) { const a = C.way[i - 1], b = C.way[i], l = dist(...a, ...b); if (s <= l || i === C.way.length - 1) { const k = Math.min(1, s / l); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } s -= l; } };
const ductAt = C => { const u = clamp(C.t / C.dur, 0, 1), n = Math.round(C.dur * 2.6); return { s: C.len * (u - Math.sin(u * n * 12.566) / (n * 12.566) * .55), ph: u * n }; }; // s: how far along, a pull with each arm. ph: arms and knees
const ventSpot = C => wayAt(C, ductAt(C).s);
const grateAt = k => ({ o: k < .3 ? 0 : k < .84 ? easeInOut(clamp((k - .3) / .13, 0, 1)) : 1 - easeInOut(clamp((k - .84) / .15, 0, 1)), lift: k < .3 ? clamp((k - .08) / .2, 0, 1) * (.6 + .4 * Math.sin(k * 90)) : 0 }); // o: slid off, lift: one edge levered up
function holeAt(x, y, round) { // the opening: a dark shaft with a lit rim
  const c = ctx; if (round) { circ(c, x, y, 13); fs(c, '#050608', '#4a4e56', 2); return; } rr(c, x - 13, y - 11, 26, 22, 2); fs(c, '#050608', '#565d67', 1.6); c.fillStyle = lg(c, 0, y - 10, 0, y + 6, '#2a2f37', '#07080b'); c.fillRect(x - 11.4, y - 9.4, 22.8, 8); c.fillStyle = 'rgba(255,255,255,.07)'; for (const q of [-6, 0, 6]) c.fillRect(x + q, y - 9.4, .7, 8);
}
const gratePic = c => { bit(c, '#0a0b0d', -13, -11, 26, 22); solid(c, -13, -11, 26, 22, 1.4, '#747b84', '#3b3f45'); bit(c, '#050608', -10.4, -8.6, 20.8, 17); for (let i = 0; i < 6; i++) { bit(c, '#868d95', -10.4, -8 + i * 2.9, 20.8, 1.3); bit(c, '#3f444a', -10.4, -6.7 + i * 2.9, 20.8, .5); } for (const a of [-3.6, 3.4]) bit(c, '#5b6168', a, -8.6, 1.2, 17); }, lidPic = c => { circ(c, 0, 0, 12.4); fs(c, lg(c, -12, -12, 12, 12, '#6c7078', '#44474e', '#26282d'), OL, 1.6); c.strokeStyle = '#1f2125'; c.lineWidth = 1.3; for (let i = -2; i <= 2; i++) { const w = Math.sqrt(100 - i * i * 14); c.beginPath(); c.moveTo(-w, i * 3.8); c.lineTo(w, i * 3.8); c.stroke(); } c.strokeStyle = '#8b9099'; c.lineWidth = .7; circ(c, 0, 0, 10.6); c.stroke(); };
function drawGrate(x, y, o, lift = 0, round = false) { // o: 0 = shut, 1 = to the right of the hole, -1 = to the left. It leans while it is levered up
  const c = ctx, m = Math.abs(o); if (m > 0 || lift > 0) { ell(c, x + o * 25 + 2, y + 3 + lift * 2, 14, 11); c.fillStyle = 'rgba(2,2,8,.35)'; c.fill(); } c.save(); c.translate(x + o * 25, y - lift * 3.4 - Math.sin(m * 3.14) * 4); c.rotate(o * .16 - lift * .05); c.scale(1, 1 - lift * .16); stamp(c, round ? 'manlid' : 'ventlid', 30, 28, round ? lidPic : gratePic); c.restore();
}
function sinkInto(x, y, sink, look, t, s, face, hands) { // somebody in a hole up to a height: 0 = standing, 1 = gone
  const c = ctx; c.save(); if (sink > 0) { c.beginPath(); c.rect(x - 60, y - 130, 120, 130); c.ellipse(x, y, 12.4, 6.5, 0, 0, 7); c.clip(); } drawPerson(c, Object.assign({}, look, { hands, noShadow: sink > 0 }), x, y + sink * 68, t, face, s, false); c.restore();
}
const glove = (x, y, look, r = 2) => { circ(ctx, x, y, r); fs(ctx, look.glove || look.skin, OL, .8); };
function drawClimb(p, t) { // both ends of the crawl
  const C = p.crawl, look = p.disg || G.ch.look, s = p.disg ? 1.08 : 1.12, dn = Math.PI / 2, c = ctx, on = (u, a, b) => easeInOut(clamp((u - a) / (b - a), 0, 1)), rim = (h, w, a = 11) => ({ [-1]: [a, h, 4, w], 1: [-a, h, 4, w] }); if (!C.sd) ventPlan(C);
  if (C.phase === 'out') {
    const k = C.t / VENT_OUT, [x, y] = C.to, peek = on(k, 0, .12) * (1 - on(k, .26, .34)), off = on(k, .28, .44), up = on(k, .4, .84), look2 = Math.sin(clamp((k - .08) / .2, 0, 1) * 6.283) * .75;
    if (off <= 0) { // a crack: fingers and eyes, one look each way
      bit(c, '#050608', x - 12, y - 10, 24, 20); c.save(); c.beginPath(); c.rect(x - 11, y - 9, 22, 19); c.clip(); drawPerson(c, Object.assign({}, look, { noShadow: true }), x, y + 62, t, dn + look2, s, false); c.restore();
      drawGrate(x, y - peek * 6, 0, peek); glove(x - 7, y + 10 - peek * 3, look); glove(x + 7, y + 10 - peek * 3, look); return;
    }
    holeAt(x, y); drawGrate(x, y, off * C.se); const sink = 1 - (.42 * on(k, .36, .56) + .58 * on(k, .58, .84)), knee = Math.sin(on(k, .56, .9) * 3.14), h = 14 + sink * 58; // elbows first, then a push and a knee over the edge
    sinkInto(x, y, up >= 1 ? 0 : sink, Object.assign({}, look, { crouch: .75 * knee + .35 * (1 - on(k, .84, 1)) * up, leanF: 3 * knee }), t, s, dn, k < .8 ? rim(h, 1 - on(k, .66, .8), 12) : null); return;
  }
  const k = Math.min(1, C.t / VENT_CLIMB), [x, y] = C.from, { o, lift } = grateAt(k), d = C.sd; if (o > 0) holeAt(x, y); else if (lift > 0) bit(c, '#050608', x - 12, y - 10, 24, 20);
  const hx = x + d * o * 25, step = on(k, .43, .53);
  if (k < .53) { // on one knee beside it: a short bar under the edge, then both hands push it away
    const w = on(k, 0, .08) * (1 - step), pry = k < .3 ? Math.max(0, Math.sin(k * 62)) : 0, px = x - d * 21 * (1 - step), py = y + 2 * (1 - step), face = lerpA(d > 0 ? .3 : Math.PI - .3, dn, step), H = (X, Y, g) => [(X - px) / s, g * TILT - (Y - py) / s, g, w];
    const bx = x - d * 12, by = y - 1, tip = [x - d * 19, y - 11 + pry * 9], hands = k < .3 ? { [-1]: H(tip[0], tip[1], d > 0 ? -2 : 3), 1: H(tip[0] - d * 2, tip[1] - 2, d > 0 ? 3 : -2) } : { [-1]: H(hx - d * 10, y - 5, -2), 1: H(hx - d * 10, y + 3, 4) };
    drawGrate(x, y, o * d, lift * (.5 + .5 * pry)); drawPerson(c, Object.assign({}, look, { crouch: .92 * w, leanF: (3 + pry * 2) * w, hands }), px, py - Math.sin(step * 3.14) * 6, t, face, s, false);
    if (k > .06 && k < .3) { c.lineCap = 'round'; c.strokeStyle = OL; c.lineWidth = 3.2; c.beginPath(); c.moveTo(tip[0] - d * 3, tip[1] - 2); c.lineTo(bx - d * 2, by - 3); c.lineTo(bx + d * 3, by - 1 - lift * 3); c.stroke(); c.strokeStyle = '#a83a32'; c.lineWidth = 1.7; c.stroke(); glove(...tip, look, 1.9); } // crowbar
    return;
  }
  const sit = on(k, .53, .62), drop = clamp((k - .7) / .1, 0, 1), sink = .46 * sit + .54 * drop * drop, peek = Math.sin(clamp((k - .6) / .12, 0, 1) * 6.283) * .8, shut = k > .82; // down to the waist, one look round, and gone
  if (sink < 1) sinkInto(x, y, sink, Object.assign({}, look, { crouch: .3 * (1 - sit) }), t, s, dn + peek, rim(12 + sink * 52, 1 - .4 * drop));
  drawGrate(x, y, o * d); if (shut && o > .06) for (const q of [-3, 4]) { const gx = x + d * (o * 25 - 12); rr(c, gx - 2.5, y + q, 5, 3.4, 1.4); fs(c, look.glove || look.skin, OL, .8); }
}
function drawVentLight(t) { // the grate falling shut behind you
  if (G.lid) { const L = G.lid, o = L.o * (1 - easeInOut(clamp(L.t / .3, 0, 1))); if (o) { holeAt(L.x, L.y); drawGrate(L.x, L.y, o); } }
}
function drawDuct(p, t) { // while you crawl: a stretch of the duct round you, seen through the floor. Drawn after the night, so it carries its own light
  const C = p.crawl; if (!C || C.phase !== 'tunnel' || G.over || !C.way) return; const c = ctx, { s, ph } = ductAt(C), look = p.disg || G.ch.look, [x, y] = wayAt(C, s), u = wayAt(C, s - 11), v = wayAt(C, s + 13), a = Math.atan2(v[1] - u[1], v[0] - u[0]), fade = clamp(C.t / .15, 0, 1) * clamp((C.dur - C.t) / .15, 0, 1), W = 34;
  c.save(); c.lineCap = 'butt'; c.lineJoin = 'miter';
  const strip = (q0, q1, w, col) => { const A = wayAt(C, q0), B = wayAt(C, q1); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(...A); let n = 0; for (let i = 1; i < C.way.length - 1; i++) { n += dist(...C.way[i - 1], ...C.way[i]); if (n > q0 && n < q1) c.lineTo(...C.way[i]); } c.lineTo(...B); c.stroke(); };
  const near = Math.max(0, s - 62), far = Math.min(C.len, s + 100); c.globalAlpha = .34 * fade; strip(Math.max(0, s - 92), Math.min(C.len, s + 130), W + 5, '#04050a'); c.globalAlpha = .97 * fade; strip(near, far, W + 5, '#07090d'); strip(near, far, W, '#4a525d'); strip(near, far, W - 5, '#22272f');
  for (let q = Math.ceil(near / 24) * 24; q < far; q += 24) { const A = wayAt(C, q), B = wayAt(C, q + 1), e = Math.atan2(B[1] - A[1], B[0] - A[0]), nx = -Math.sin(e), ny = Math.cos(e), r = W / 2 - 2.5; c.lineWidth = 2.4; c.strokeStyle = '#12151a'; c.beginPath(); c.moveTo(A[0] - nx * r, A[1] - ny * r); c.lineTo(A[0] + nx * r, A[1] + ny * r); c.stroke(); c.lineWidth = .8; c.strokeStyle = '#59626e'; c.stroke(); } // joints
  c.globalCompositeOperation = 'lighter'; const lx = Math.cos(a), ly = Math.sin(a), wob = Math.sin(ph * 6.283) * 2; for (const [d, r, k] of [[24, 24, .75], [44, 26, .5], [68, 28, .28]]) { const q = wayAt(C, s + d); if (s + d < C.len + 14) glow(c, q[0] - ly * wob, q[1] + lx * wob, r, [255, 226, 170], k * fade); } glow(c, x, y, 26, [150, 170, 200], .35 * fade); c.globalCompositeOperation = 'source-over';
  c.globalAlpha = fade; c.translate(x, y); c.rotate(a); c.scale(1.1, 1.1); c.lineCap = c.lineJoin = 'round'; // the thief from above, on elbows and knees
  const top = shd(look.jacket || look.shirt, .16), pants = shd(look.pants || '#23252e', .14), cap = shd(p.disg ? look.hatC : '#1b1d24', .12), sk = look.glove || look.skin, w = Math.sin(ph * 6.283), roll = w * .09, bone = (P, r, col) => { c.beginPath(); P.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.strokeStyle = OL; c.lineWidth = r + 1.4; c.stroke(); c.strokeStyle = col; c.lineWidth = r; c.stroke(); };
  for (const d of [-1, 1]) { const g = d * w * 4.6; bone([[-9, d * 3.2], [-13 + g, d * 8.6], [-24 + g * .7, d * 5]], 5, pants); bone([[-25 + g * .7, d * 5], [-28 + g * .7, d * 5.6]], 3.6, look.shoe || '#17171c'); } // one knee comes up while the other pushes
  for (const d of [-1, 1]) { const g = -d * w * 5; bone([[5, d * 6.4], [8 + g, d * 11.2], [17 + g, d * 5.4]], 4.2, top); if (d === 1) { c.strokeStyle = OL; c.lineWidth = 3.4; c.beginPath(); c.moveTo(17 + g, 5.4); c.lineTo(23 + g, 4.6); c.stroke(); c.fillStyle = '#fff2c8'; circ(c, 23.6 + g, 4.5, 1.6); c.fill(); } circ(c, 18 + g, d * 5.2, 2.3); fs(c, sk, OL, .8); }
  c.save(); c.rotate(roll); c.beginPath(); c.moveTo(9, -5.4); c.quadraticCurveTo(6, -9, 0, -7.4); c.quadraticCurveTo(-7, -5.6, -12, -5.6); c.quadraticCurveTo(-14, 0, -12, 5.6); c.quadraticCurveTo(-7, 5.6, 0, 7.4); c.quadraticCurveTo(6, 9, 9, 5.4); c.closePath(); fs(c, lg(c, 0, -8, 0, 8, shd(top, .16), top, shd(top, -.4)), OL, 1); // back
  { const f = clamp(look.sack || .1, .06, 1), r = 5 + f * 3.4, col = (p.disg ? look.backpack : look.sackC) || '#23262b'; rr(c, -8 - f * 4, -r, 10 + f * 6, r * 2, 3.4); fs(c, lg(c, 0, -r, 0, r, shd(col, .4), shd(col, .1), shd(col, -.35)), OL, 1); c.strokeStyle = '#8b8f98'; c.lineWidth = .7; c.beginPath(); c.moveTo(-3 - f, -r + 1.4); c.lineTo(-3 - f, r - 1.4); c.stroke(); }
  c.restore(); ell(c, 11.5, w * .8, 5.6, 5); fs(c, lg(c, 0, -5, 0, 5, shd(cap, .3), cap, shd(cap, -.4)), OL, 1); c.restore();
}

// ===== THE VAN =====
// It comes down the street along the wall, throws its tail round with the handbrake and stops with its back to the gate. Same move for the drop-off.
const VAN_IN = 1.2, VAN_BOARD = .42;
function vanWay(v) { if (v.way) return v.way; const s = (v.dx ? v.ty > MH / 2 : v.tx > MW / 2) ? -1 : 1, px = v.dx ? 0 : s, py = v.dx ? s : 0, out = Math.atan2(v.dy, v.dx), h0 = Math.atan2(-py, -px); return v.way = { px, py, out, h0, turn: Math.atan2(Math.sin(out - h0), Math.cos(out - h0)) }; } // it comes from the longer side of the street
function vanPose(v, a, age = 9) { // a: 0 = far down the street, 1 = parked. age: seconds since it stopped
  const w = vanWay(v), e = 1 - (1 - a) ** 2.3, r = easeInOut(clamp((a - .42) / .5, 0, 1)), rock = a >= 1 ? Math.exp(-age * 6) * Math.sin(age * 22) * .035 : 0;
  return { x: v.px + w.px * 430 * (1 - e) + v.dx * 7 * Math.sin(r * 3.14), y: v.py + w.py * 430 * (1 - e) + v.dy * 7 * Math.sin(r * 3.14), ang: w.h0 + w.turn * (r + .1 * Math.sin(r * 3.14)) + rock, brake: a > .4 && (a < 1 || age < .4), slide: a > .45 && a < .9 };
}
function vanGo(v, k) { // k: 0 = parked, 1 = gone: wheels spin, it swings back on to the street
  const w = vanWay(v), e = k * k, r = easeInOut(clamp(k * 1.9, 0, 1)); return { x: v.px - w.px * 470 * e + v.dx * 16 * Math.sin(r * 3.14), y: v.py - w.py * 470 * e + v.dy * 16 * Math.sin(r * 3.14), ang: w.out - w.turn * r, slide: k > 0 && k < .4 };
}
function vanTyres(P, dt) { // rubber on the road and smoke off the back wheels
  if (!P.slide) return; const S = G.skid || (G.skid = []), c = Math.cos(P.ang), s = Math.sin(P.ang), W = [-1, 1].map(q => [P.x - c * 21 - s * q * 15, P.y - s * 21 + c * q * 15]); if (S.length < 90) S.push([W, P.x, P.y, G.t]);
  if (Math.random() < dt * 26) { const [x, y] = pick(W); G.parts.push({ x, y, vx: rnd(-16, 16), vy: rnd(-22, 2), life: .7, max: .7, soft: [112, 118, 130], s: rnd(6, 10), k: 'smoke' }); }
}
function drawSkid() { const S = G.skid; if (!S || S.length < 2 || !onScreen(G.van.px, G.van.py, 260)) return; const c = ctx; c.save(); c.strokeStyle = 'rgba(4,5,8,.42)'; c.lineWidth = 4.4; c.lineCap = 'butt'; c.beginPath(); for (const i of [0, 1]) for (let n = 0; n < S.length; n++) { const q = S[n][0][i]; n && S[n][3] - S[n - 1][3] < .2 ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); c.restore(); }
function drawVanAt(P, t, door) { // with the lights it throws: brake lights behind
  const c = ctx, x = P.x, y = P.y, ca = Math.cos(P.ang), sa = Math.sin(P.ang); drawVanTop(c, x, y, P.ang, t, door); if (!P.brake) return; c.save(); c.globalCompositeOperation = 'lighter'; for (const q of [-11, 11]) glow(c, x - ca * 37 - sa * q, y - sa * 37 + ca * q, 20, [255, 40, 30], .8); c.restore();
}
function vanUpdate(dt) { // the getaway: tyres, the stop, the engine ticking over
  const v = G.van; if (G.over === 'win') { G.vanNow = G.viaExit ? vanPose(v, 1) : vanGo(v, clamp((G.overT - VAN_BOARD - .12) / .95, 0, 1)); if (!G.viaExit) { const b = G.overT - VAN_BOARD; if (b >= 0 && !G.boarded) { G.boarded = true; SFX.sound('slam', .4, 1.1); SFX.horn(); } vanTyres(G.vanNow, dt); } return; }
  if (G.vanT < 0) { G.vanNow = null; return; } const was = G.vanWas || 0, a = G.vanArr; G.vanWas = a; G.vanAge = a >= 1 ? (G.vanAge || 0) + dt : 0; const P = G.vanNow = vanPose(v, a, G.vanAge); vanTyres(P, dt);
  if (was < .42 && a >= .42) vanScreech(); if (was < 1 && a >= 1) { SFX.sound('thud', .45, .7); SFX.sound('clank', .16, .5, .12, .2); }
  if (a >= 1 && Math.random() < dt * 3) G.parts.push({ x: P.x - Math.cos(P.ang) * 38 - Math.sin(P.ang) * 10, y: P.y - Math.sin(P.ang) * 38 + Math.cos(P.ang) * 10, vx: rnd(-6, 6), vy: -14, life: .8, max: .8, soft: [90, 96, 108], s: 4, k: 'smoke' });
}
const vanScreech = () => { SFX.sweep('bandpass', 1900, 1100, .42, .05, .008, 0, 7); SFX.sweep('bandpass', 2600, 1500, .36, .03, .004, .03, 9); };
function gateMark(x, y, col, t) { // where to go: four corners on the floor
  const c = ctx, r = 15 + Math.sin(t * 5) * 1.6; c.save(); c.globalAlpha = .85; c.strokeStyle = col; c.lineWidth = 2.4; c.beginPath(); for (const a of [-1, 1]) for (const b of [-1, 1]) { c.moveTo(x + a * r, y + b * (r - 7)); c.lineTo(x + a * r, y + b * r); c.lineTo(x + a * (r - 7), y + b * r); } c.stroke(); c.restore();
}
function drawGetaway(t) { // you got away: into the back of the van, or down the manhole
  const p = G.p, T = G.overT, look = p.disg || G.ch.look, s = p.disg ? 1.08 : 1.12;
  if (G.viaExit) { const e = G.exit2, k = clamp(T / .22, 0, 1), sink = easeInOut(clamp((T - .2) / .45, 0, 1)), x = p.x + (e.x - p.x) * k, y = p.y + (e.y - p.y) * k; holeAt(e.x, e.y, true); if (sink < 1) k < 1 ? drawPerson(ctx, look, x, y - Math.sin(k * 3.14) * 6, T, Math.atan2(e.y - p.y, e.x - p.x), s, 'run') : sinkInto(e.x, e.y, sink, look, t, s, Math.PI / 2, { [-1]: [11, 16 + sink * 50, 4, 1], 1: [-11, 16 + sink * 50, 4, 1] }); drawGrate(e.x, e.y, 1 - easeInOut(clamp((T - .62) / .3, 0, 1)), 0, true); return; }
  if (T >= VAN_BOARD) return; const v = G.van, k = easeInOut(T / VAN_BOARD), x = p.x + (v.px - v.dx * 14 - p.x) * k, y = p.y + (v.py - v.dy * 14 - p.y) * k; drawPerson(ctx, look, x, y - Math.sin(k * 3.14) * 11, T * 1.1, Math.atan2(v.dy, v.dx), s * (1 - .12 * k), 'run');
}
