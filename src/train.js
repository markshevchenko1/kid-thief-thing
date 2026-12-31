// ===== THE NIGHT TRAIN: about once a minute a train stands between the two platforms of Central Station (Mark picked it from the daily ideas) =====
// A bell first, then the barriers come down, then the train. It covers the whole length of the tracks, so nobody sees across, and nobody walks across.
// Normal jobs, remixes, nightmare mode and Story Mode; not in Game Modes. Nobody is ever on the crossing when it comes: whoever is still there when the
// barriers close hurries off by themselves (trainClear), long before the front gets that far. No train sets off once the van has been called, and the
// van's clock stands still while the barriers keep you on the far platform (trainHolds). All times are on a clock that starts with the job.
const RAILS = { station: { x: 12, y: 6 } }; // the crossing: its top left tile, two by two
const TRAIN_FIRST = [18, 24], TRAIN_GAP = [55, 65], BELL_T = 4.4, SHUT_AT = 3.2, ROLL_IN = 2.6, STAND_T = 5, ROLL_OUT = 3.2, HURRY = 170;
const TRAIN_L = MW * TILE, TRAIN_H = 56, CAR_L = TRAIN_L / 4; // four cars, as long as the whole place, wall to wall
const onCross = (x, y, m = 0) => { const R = RAILS[G.map.theme]; return !!R && x > R.x * TILE - m && x < (R.x + 2) * TILE + m && y > R.y * TILE - m && y < (R.y + 2) * TILE + m; };

function trainSetup() {
  G.train = null; const R = RAILS[G.map.theme]; if (!R || G.tut || G.mode) return;
  G.train = { ...R, my: (R.y + 1) * TILE, st: 'wait', t: 0, next: rnd(...TRAIN_FIRST), front: 0, shut: false, arm: 0, open: 0, v: 0, ins: new Map(), was: [], gl: [] };
  trainPaint(); trainPic();
}
const trainSpan = T => T.st === 'wait' || T.st === 'bell' ? null : [T.front - TRAIN_L, T.front];
function trainBlocks(tx, ty) { const T = G.train; if (ty < T.y || ty > T.y + 1 || T.st === 'wait' || T.st === 'bell') return false; const x = tx * TILE + 16; return x < T.front && x > T.front - TRAIN_L; } // asked by opaqueAt
const trainHolds = () => { const T = G.train; return !!T && T.shut && G.p.y < T.my; };
function trainWait(c, y) { // where somebody waits who wants to get to the other side
  const T = G.train; if (!T || !T.shut || (y < T.my) === (c.y < T.my)) return null; return [(T.x + 1) * TILE + Math.sin((c.ph || 0) * 7) * 15, c.y < T.my ? T.y * TILE - 16 : (T.y + 2) * TILE + 18];
}
function trainTap(x, y) { const w = trainWait(G.p, y); return w && astar(G.p.x, G.p.y, w[0], w[1]) || []; } // tapped across the tracks: go and wait at the barrier

function trainShut(on) {
  const T = G.train; if (T.shut === on) return; T.shut = on;
  for (let i = 0; i < 4; i++) { const x = T.x + i % 2, y = T.y + (i >> 1); if (on) { T.was[i] = G.grid[y][x]; G.grid[y][x] = 'W'; } else G.grid[y][x] = T.was[i]; } // like the tracks: you can look over it, not walk over it
  T.ins.clear(); if (on) for (const e of trainFolk()) if (trainIn(e)) T.ins.set(e, { x: e.x, y: e.y, d: Math.abs(e.vy) > 20 ? Math.sign(e.vy) : e.y < T.my ? -1 : 1 });
}
const trainFolk = () => { const p = G.p, D = G.dog; return [...(p.crawl ? [] : [p]), ...G.cops.filter(c => !(c.enterDelay > 0)), ...G.kids, ...(G.folk || []), ...(D && !(D.wait > 0) ? [D] : []), ...G.decoys]; };
const trainIn = e => { const T = G.train; return e.x > T.x * TILE - 4 && e.x < (T.x + 2) * TILE + 4 && e.y > T.y * TILE - 8 && e.y < (T.y + 2) * TILE + 8; };
function trainClear(dt) { // nobody stays on the crossing, and nobody gets onto it
  const T = G.train, p = G.p, top = T.y * TILE - 9, bot = (T.y + 2) * TILE + 9;
  for (const e of trainFolk()) {
    const I = T.ins.get(e); if (!I) { if (trainIn(e)) { e.y = e.y < T.my ? top : bot; if (e === p) p.svy = 0; else { if (e.path) e.path = []; if (e.wait !== undefined) e.wait = Math.max(e.wait || 0, 1); } } continue; }
    I.y += I.d * HURRY * dt; e.x = I.x; e.y = I.y; e.face = lerpA(e.face, I.d * Math.PI / 2, dt * 14); e.moving = true; if (e.path) e.path = [];
    if (e === p) { p.freezeT = Math.max(p.freezeT || 0, .05); p.svx = p.svy = p.dashT = 0; G.swap = null; }
    if (I.y <= top || I.y >= bot) { e.y = I.d < 0 ? top : bot; T.ins.delete(e); }
  }
}
function trainUpdate(dt) { // after everybody has moved
  const T = G.train; if (!T || G.over) return; T.t += dt; const was = T.front, near = clamp(1.15 - dist(G.p.x, G.p.y, (T.x + 1) * TILE, T.my) / 700, .4, 1);
  if (T.st === 'wait') { if (T.t >= T.next && !(G.vanT >= 0)) { T.st = 'bell'; T.t = 0; T.rung = -1; const tip = !SAVE.trainTip; if (tip) { SAVE.trainTip = true; persist(); } if (tip || HUD.bT <= 0) HUD.banner(tip ? 'TRAIN COMING|it blocks the crossing, and their view' : 'TRAIN COMING|the crossing is closing', 2.6, true); } }
  else if (T.st === 'bell') { if (T.t >= SHUT_AT) trainShut(true); if (T.t >= BELL_T) { T.st = 'in'; T.t = 0; for (let i = 0; i < 6; i++) T.gl.push(glint(-999, 0, 82, .5)); /* its windows light up the dark */ for (const f of [277, 330]) SFX.tone(f, .9, 'sawtooth', .07 * near, -5); } }
  else if (T.st === 'in') { const q = Math.min(1, T.t / ROLL_IN); T.front = TRAIN_L * (1 - (1 - q) ** 2); if (T.t >= 1.3 && !T.brake) { T.brake = true; SFX.sweep('bandpass', 2900, 1700, 1.2, .05 * near, .012, 0, 9); } if (q >= 1) { T.st = 'stand'; T.t = 0; T.brake = false; SFX.sweep('bandpass', 3000, 700, .5, .09 * near, .004); } }
  else if (T.st === 'stand') { const o = clamp(Math.min(T.t - .5, STAND_T - .7 - T.t) / .5, 0, 1); if (o > 0 && !T.open) SFX.sound('thud', .3 * near, 1.2); if (o === 0 && T.open > 0) SFX.sound('thud', .4 * near, .9); T.open = o; if (T.t >= STAND_T) { T.st = 'out'; T.t = 0; T.open = 0; } }
  else { const q = Math.min(1, T.t / ROLL_OUT); T.front = TRAIN_L * (1 + q * q); if (T.front - TRAIN_L > (T.x + 2) * TILE + 12) trainShut(false); if (q >= 1) { T.st = 'wait'; T.t = 0; for (const g of T.gl) dropGlint(g); T.gl = []; T.front = 0; T.next = rnd(...TRAIN_GAP) - BELL_T - ROLL_IN - STAND_T - ROLL_OUT; } }
  const go = T.st === 'in' || T.st === 'out'; T.v = go ? Math.min(1, Math.abs(T.front - was) / Math.max(dt, .001) / 420) : 0;
  if (go && Math.floor(T.front / 104) !== Math.floor(was / 104)) for (const d of [0, .09]) SFX.sound('thud', .26 * near, 1.25, d); // wheels over a joint
  T.bell = T.st === 'bell' || T.st === 'in'; if (T.bell) { const n = Math.floor((T.st === 'in' ? BELL_T + T.t : T.t) * 2.5); if (n !== T.rung) { T.rung = n; SFX.sound('clank', .13 * near, n % 2 ? 2.05 : 2.3, 0, .32); } }
  T.arm = clamp(T.arm + ((T.st === 'bell' && T.t > SHUT_AT - 1) || T.shut ? dt : -dt), 0, 1); if (T.shut) trainClear(dt);
  const S = trainSpan(T); T.gl.forEach((g, i) => { const x = (i + .5) * TRAIN_L / 6; g.x = S && x < S[1] && x > S[0] ? x : -999; g.y = T.my + 22; });
}

// ---------- what you see ----------
function trainPaint() { // once, into the level: a tunnel mouth in both walls, and the rails sunk into the crossing
  const T = G.train, pr = G.pr, c = pr.cv.getContext('2d'), Y = T.y * TILE, W = MW * TILE; c.save(); c.setTransform(pr.scale, 0, 0, pr.scale, pr.pad * TILE * pr.scale, pr.pad * TILE * pr.scale);
  for (const X of [0, W - TILE]) { bit(c, '#1b1816', X, Y - 6, TILE, TILE * 2 + 6); for (let r = 0; r < 2; r++) { const y = Y + r * TILE; for (let x = X + 2; x < X + TILE; x += 11) bit(c, '#3d3732', x, y + 4.4, 5.6, 23); for (const v of [8, 21.6]) { bit(c, '#2c2622', X, y + v, TILE, 3); bit(c, '#7f858b', X, y + v + .5, TILE, 1.3); } } bit(c, '#6b655c', X, Y - 8, TILE, 2.4); bit(c, 'rgba(0,0,0,.6)', X, Y - 5.6, TILE, 5); bit(c, '#6b655c', X, Y + TILE * 2 - 2, TILE, 2.4); }
  const x = T.x * TILE, w = TILE * 2; for (let r = 0; r < 2; r++) for (const v of [8, 21.6]) { bit(c, 'rgba(20,18,17,.85)', x, Y + r * TILE + v - 1, w, 5); bit(c, '#8d9399', x, Y + r * TILE + v + .5, w, 1.5); }
  for (const y of [Y + 1, Y + TILE * 2 - 4]) for (let i = 0; i < 6; i++) bit(c, 'rgba(206,200,184,.6)', x + 3 + i * 10.2, y, 6.4, 2.6); // stop lines
  c.restore(); for (const s of [1, -1]) trainMouth(c, pr, s);
}
function trainMouth(c, pr, s) { // the dark inside the tunnel: also laid over the train, so that it comes out of nothing
  const T = G.train, W = MW * TILE, k = pr ? pr.scale : 0; c.save(); if (pr) c.setTransform(k, 0, 0, k, pr.pad * TILE * k, pr.pad * TILE * k); c.translate(s > 0 ? 16 : W - 16, T.my - 3); c.scale(s, 1);
  stamp(c, 'mouth', TILE, TILE * 2 + 6, q => { q.fillStyle = lg(q, -16, 0, 16, 0, '#050507', 'rgba(5,5,7,.86)', 'rgba(5,5,7,0)'); q.fillRect(-16, -35, 32, 70); }); c.restore();
}
const DOORS = [30, 94, 158], DOOR_W = 22;
let TRAIN_CV = null;
function trainPic() { // painted once: four steel cars, side on, roof on top
  const k = Math.min(3, G.pr.scale); if (TRAIN_CV && TRAIN_CV.k === k) return TRAIN_CV; const v = TRAIN_CV = document.createElement('canvas'); v.k = k; v.width = TRAIN_L * k; v.height = TRAIN_H * k; const c = v.getContext('2d'); c.scale(k, k); c.lineCap = 'butt';
  for (let n = 0; n < 4; n++) {
    const X = n * CAR_L, head = n === 3, tail = n === 0, a = X + 2, w = CAR_L - 4; c.save();
    bit(c, '#0c0d10', X, 6, CAR_L, 46); for (let i = 0; i < 4; i++) { bit(c, '#1d2025', X + i * .9, 6, .4, 42); bit(c, '#1d2025', X + CAR_L - i * .9, 6, .4, 42); } // bellows
    if (head || tail) { c.clearRect(head ? X + CAR_L - 14 : X, 0, 14, TRAIN_H); c.beginPath(); const e = head ? a + w : a, s = head ? -1 : 1, o = head ? a : a + w; c.moveTo(o, 0); c.lineTo(e + s * 13, 0); c.quadraticCurveTo(e + s * 5, 3, e + s * 3, 20); c.lineTo(e, 34); c.lineTo(e + s, 49); c.lineTo(o, 49); c.closePath(); c.clip(); }
    c.fillStyle = lg(c, 0, 0, 0, 22, '#2a3038', '#444d57', '#343b44', '#23282f'); c.fillRect(a, 0, w, 22); for (let x = a + 5; x < a + w; x += 7) bit(c, 'rgba(0,0,0,.2)', x, 1, .7, 20); // roof
    for (const x of [50, 122]) { bit(c, 'rgba(0,0,0,.4)', a + x + 1.4, 5.6, 34, 12); c.fillStyle = lg(c, 0, 4, 0, 16, '#565f69', '#39404a'); c.fillRect(a + x, 4, 34, 12); for (let i = 0; i < 7; i++) bit(c, 'rgba(0,0,0,.5)', a + x + 3 + i * 4.2, 6, 2, 8); bit(c, 'rgba(255,255,255,.14)', a + x, 4, 34, .6); }
    for (let i = 0; i < 9; i++) oval(c, 'rgba(8,8,10,.22)', a + hsh(i, n, 61) * w, 3 + hsh(i, n, 62) * 16, 5 + hsh(i, n, 63) * 9, 2.2); // soot
    c.fillStyle = lg(c, 0, 22, 0, 49, '#66717c', '#4a545f', '#323a43', '#1f242b'); c.fillRect(a, 22, w, 27); bit(c, 'rgba(220,230,240,.35)', a, 21.6, w, .9); bit(c, 'rgba(0,0,0,.45)', a, 22.8, w, 1); // side
    for (let y = 39; y < 48; y += 1.8) bit(c, 'rgba(0,0,0,.2)', a, y, w, .6); bit(c, '#7d2629', a, 37.4, w, 1.7); bit(c, 'rgba(255,255,255,.12)', a, 37.4, w, .4);
    const win = (x, ww, on) => { bit(c, '#14171b', x - .8, 25.2, ww + 1.6, 10.8); if (on) { c.fillStyle = lg(c, 0, 26, 0, 35.2, '#fff0c4', '#e2b668', '#8a6230'); c.fillRect(x, 26, ww, 9.2); bit(c, 'rgba(60,34,14,.55)', x + 1.4, 32, ww * .36, 3.2); bit(c, 'rgba(60,34,14,.55)', x + ww * .56, 32, ww * .36, 3.2); bit(c, 'rgba(60,34,14,.6)', x + ww * .48, 26, .7, 9.2); } else { c.fillStyle = lg(c, x, 26, x + ww, 35, '#39454f', '#171c22', '#2a333c'); c.fillRect(x, 26, ww, 9.2); } bit(c, 'rgba(255,255,255,.25)', x, 26, ww, .5); };
    [[7, 18], [57, 32], [121, 32], [185, 14]].forEach(([x, ww], i) => { if (!(head && i === 3) && !(tail && i === 0)) win(X + x, ww, hsh(n, i, 64) > .22); });
    for (const x of DOORS) { bit(c, '#0f1114', X + x - 1, 24, DOOR_W + 2, 25); for (const d of [0, 1]) { const q = X + x + d * DOOR_W / 2; c.fillStyle = lg(c, 0, 24, 0, 49, '#7b858f', '#4d5661', '#2b323a'); c.fillRect(q + .3, 24.6, DOOR_W / 2 - .6, 24.4); bit(c, '#14171b', q + 2, 26.4, DOOR_W / 2 - 4, 11); bit(c, '#d8b06a', q + 2.5, 26.9, DOOR_W / 2 - 5, 10); bit(c, 'rgba(255,245,210,.5)', q + 2.5, 26.9, DOOR_W / 2 - 5, 2.4); } oval(c, '#e0a13a', X + x + DOOR_W / 2, 23.2, .9, .6); }
    word(c, 'NIGHT LINE', X + 73, 43, 4.6, 'rgba(228,223,210,.62)'); word(c, '515-' + (n + 1), X + 137, 43, 4.6, 'rgba(228,223,210,.5)');
    if (head) { poly(c, '#11161b', a + w - 21, 24, a + w - 5, 24, a + w - 2.4, 35, a + w - 21, 35); poly(c, 'rgba(150,180,205,.4)', a + w - 18, 24.6, a + w - 11, 24.6, a + w - 15, 34.4, a + w - 20, 34.4); oval(c, '#fffbe6', a + w - 2.4, 41, 1.9, 2.4); } if (tail) { poly(c, '#11161b', a + 5, 24, a + 21, 24, a + 21, 35, a + 2.4, 35); oval(c, '#ff4438', a + 2.6, 41, 1.6, 2.2); }
    c.restore(); c.save(); bit(c, '#090a0c', X + 6, 49, CAR_L - 12, 5); for (const x of [16, 34, CAR_L - 34, CAR_L - 16]) { oval(c, '#1c1f24', X + x, 51.4, 5, 4.4); oval(c, '#4c525a', X + x, 51.4, 2.2, 2); } bit(c, '#1f2329', X + 66, 49, 76, 4.4); c.restore();
  }
  return v;
}
function trainDraw() { // one picture, cut off where the walls are; sorted between the two platforms
  const T = G.train, S = trainSpan(T), c = ctx, y = T.my + 24 - TRAIN_H + 1; if (!S) return; const v = trainPic(), k = v.k, [cx, , Z] = G.camInfo, hw = VW / Z / 2 + 24, a = Math.max(0, S[0], Math.floor(cx - hw)), b = Math.min(TRAIN_L, S[1], Math.ceil(cx + hw)); /* only the part on the screen */ if (b - a < 1) return;
  bit(c, 'rgba(0,0,0,.5)', a, T.my + 23, b - a, 7); c.drawImage(v, (a - S[0]) * k, 0, (b - a) * k, TRAIN_H * k, a, y, b - a, TRAIN_H);
  if (T.open > 0) for (let n = 0; n < 4; n++) for (const d of DOORS) { const x = S[0] + n * CAR_L + d + DOOR_W / 2, w = (DOOR_W / 2 - 1) * T.open; if (!onScreen(x, T.my, 40)) continue; bit(c, '#f0d59a', x - w, y + 25, w * 2, 23.6); bit(c, '#b98d4c', x - w, y + 41, w * 2, 7.6); bit(c, '#fff3cf', x - w, y + 25, w * 2, 3); bit(c, 'rgba(70,42,18,.7)', x - .5, y + 25, 1, 20); }
  trainMouth(c, null, 1); trainMouth(c, null, -1);
}
function gateDraw(low) { // a post, a striped arm that comes down, two lamps that take turns, once a second
  const T = G.train, c = ctx, x = T.x * TILE - 6, y = low ? (T.y + 2) * TILE + 5 : T.y * TILE - 5, L = TILE * 2 + 8, k = easeInOut(T.arm), on = T.bell || T.shut, f = Math.sin(G.t * 6.283) > 0;
  c.save(); c.translate(x, y); oval(c, 'rgba(0,0,0,.4)', 1.4, .6, 5.4, 2.4); bit(c, '#23262c', -3.6, -4, 7.2, 4.4); c.fillStyle = lg(c, -2, 0, 2, 0, '#8a929b', '#4a515a', '#23272d'); c.fillRect(-1.8, -30, 3.6, 27);
  c.save(); c.translate(0, -13); c.rotate(-(1 - k) * 1.46); bit(c, '#17191d', -7, -2.4, 7, 4.8); bit(c, 'rgba(0,0,0,.45)', 0, -1.2, L, 3.4); for (let i = 0; i < 9; i++) bit(c, i % 2 ? '#b9b4a6' : '#8f2a2c', i * L / 9, -1.7, L / 9 + .1, 3.2); bit(c, 'rgba(255,255,255,.25)', 0, -1.7, L, .5); c.restore();
  bit(c, '#15171b', -7.4, -33, 14.8, 6.4); for (const s of [-1, 1]) { const lit = on && (s > 0) === f; oval(c, lit ? '#ff5a48' : '#3a1614', s * 3.7, -29.8, 2.2); } c.restore();
}
function trainEnts(L) { const T = G.train; if (!T) return; if (trainSpan(T)) L.push({ y: T.my + 24, f: trainDraw }); const x = (T.x + 1) * TILE; if (onScreen(x, T.my, 110)) L.push({ y: T.y * TILE - 5, f: () => gateDraw(false) }, { y: (T.y + 2) * TILE + 5, f: () => gateDraw(true) }); }
function trainOver() { // over the night: the light of the train and of the warning lamps
  const T = G.train; if (!T) return; const c = ctx, S = trainSpan(T); c.save(); c.globalCompositeOperation = 'lighter'; const x = T.x * TILE - 6, f = Math.sin(G.t * 6.283) > 0;
  if ((T.bell || T.shut) && onScreen(x, T.my, 120)) for (const y of [T.y * TILE - 35, (T.y + 2) * TILE - 25]) glow(c, x + (f ? 3.7 : -3.7), y, 20, [255, 60, 44], .6);
  if (S) { for (const g of T.gl) if (g.x > 0 && onScreen(g.x, g.y, 100)) glow(c, g.x, T.my + 30, 74, [255, 206, 132], .1); if (T.st === 'in' && S[1] < TRAIN_L - 20) { glow(c, S[1], T.my + 10, 42, [255, 246, 214], .7); glow(c, S[1] + 70, T.my + 16, 90, [255, 240, 200], .28); } if (T.st === 'out' && S[0] > 20) glow(c, S[0] + 4, T.my + 10, 26, [255, 50, 40], .6); }
  c.restore();
}
function trainMini(c, sx, sy) { const T = G.train; if (!T) return; const S = trainSpan(T); if (S) { const a = clamp(S[0], TILE, TRAIN_L - TILE), b = clamp(S[1], TILE, TRAIN_L - TILE); c.fillStyle = '#d9b36c'; c.fillRect(a * sx, (T.y * TILE + 14) * sy, (b - a) * sx, 36 * sy); } if (T.shut || T.st === 'bell') { c.fillStyle = '#e0383f'; for (const y of [T.y, T.y + 2]) c.fillRect(T.x * TILE * sx, (y * TILE - 5) * sy, TILE * 2 * sx, 10 * sy); } }

// ---------- the rumble: runs only while a train is moving (looked at 20 times a second by SFX.live) ----------
const RUMBLE = {
  n: null, v: 0, off: 0,
  live(a, now, on) {
    const T = on && G.train, v = T && T.v > 0 ? Math.round((.03 + .13 * T.v) * clamp(1.15 - Math.abs(G.p.y - T.my) / 600, .4, 1) * 50) / 50 : 0;
    if (v && !this.n) { const g = a.createGain(), s = a.createBufferSource(), f = a.createBiquadFilter(); g.gain.value = 0; s.buffer = SYN.get(a, 'noise'); s.loop = true; s.playbackRate.value = .7; f.type = 'lowpass'; f.frequency.value = 340; f.Q.value = .8; s.connect(f); f.connect(g); g.connect(SFX.bus()); s.start(); this.n = { g, s }; this.v = 0; }
    const N = this.n; if (!N) return; if (v !== this.v) { N.g.gain.setTargetAtTime(v, now, .15); this.v = v; } if (v) this.off = now + 2; else if (now > this.off) { N.s.stop(); N.g.disconnect(); this.n = null; }
  },
};
