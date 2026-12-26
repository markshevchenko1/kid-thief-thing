// ===== PEOPLE: everyone in the game, built on a small 3D skeleton =====
// Units: feet at y = 0, a grown-up is about 56 tall, a kid (look.kid) about 41. `face` turns the whole skeleton, so a person
// looks right from every side. Clothes, faces and masks are painted ON the body with angles (0 = front, + = their right-hand side),
// so they wrap around when someone turns. In a level use drawActor (perf.js), which keeps the finished picture.
// look: skin, hair, hs (short spiky long pig bun pony twin afro bald), shirt, pants, shoe, jacket, tie, dress, apron, scarf, lanyard,
//       backpack, vest, tac (police vest text), badge, belt, epaul, short (sleeves), shorts, glove, hat + hatC, glasses, shades, stache,
//       mask (an id from MASKS below, or a colour for a plain balaclava), sack (duffel bag, 0..1 = how full), body (fat, fatty, skinny)
//       hands ({1: right, -1: left} = a place to reach for), crouch (0..1), leanF (extra lean), sackOff (bag is on the floor), sackB (bag bounces), packF (full backpack), loot, gold (what sticks out of the bag)
// poses: call (phone at the right ear), point (right arm out), pull (both arms out, leaning back), cheer, gasp, cry, cuffed, torch, holding, sneak, fast
const TILT = .34, INK = '#07070c'; // TILT: how far something nearer to you moves down the screen
const BODY = {
  adult: { hip: 28.5, sh: 45.6, neck: 47, head: 51.2, hw: 4.25, hd: 4.6, hh: 5.5, sw: 7.9, sd: 4.3, ww: 6, wd: 3.8, pw: 6.2, pd: 4.2, th: 14.4, shin: 13.2, ua: 9.4, fa: 8.8, leg: [3.5, 2.6, 2], arm: [2.7, 2.1, 1.7], hand: 1.75, foot: 4.2 },
  kid: { hip: 18.2, sh: 29.6, neck: 30.6, head: 35.6, hw: 4.7, hd: 4.9, hh: 5.6, sw: 5.5, sd: 3.4, ww: 4.7, wd: 3.3, pw: 4.8, pd: 3.4, th: 9, shin: 8.4, ua: 6.2, fa: 5.8, leg: [2.7, 2.1, 1.7], arm: [2, 1.7, 1.4], hand: 1.2, foot: 3.3 },
};
// ----- how people walk and run -----
// One stride is a left and a right step. Each line: [moment in the stride, foot ahead of the hip, ankle above the floor, foot pitch (+ heel up)].
// On the ground the foot goes back in a straight line, so it stays put on the floor while the body passes over it; hip, knee and arms follow from it.
const GAIT = {
  walk: { len: 35, keys: [[0, 10.5, .5, -.35], [.1, 7, 0, 0], [.4, -3.5, 0, .02], [.5, -7, .9, .26], [.6, -10.5, 3, .8], [.7, -6, 5.2, .9], [.8, 2, 3.8, .35], [.9, 8.8, 2, -.2]] },
  run: { len: 65, keys: [[0, 8, .4, -.1], [.08, 2.8, 0, 0], [.2, -5, .4, .16], [.34, -14, 4, .9], [.45, -17, 11, 1.35], [.58, -9, 17, 1.2], [.72, 5, 14.5, .5], [.85, 14.5, 8, 0], [.94, 13, 2.6, -.2]] },
  sprint: { len: 84, keys: [[0, 9, .5, -.12], [.07, 3.1, 0, 0], [.16, -4.4, .3, .14], [.27, -14.5, 3.2, .85], [.4, -19, 11.5, 1.4], [.53, -12, 18, 1.35], [.66, 3, 16.5, .65], [.8, 15, 10, .05], [.92, 14.5, 3.2, -.22]] }, // the thief: long, low steps with both feet off the floor in between
};
function footAt(K, u) { // smooth curve through the lines above, round and round
  u -= Math.floor(u); const n = K.length; let i = n - 1; while (K[i][0] > u) i--; const at = j => { const q = K[(j + n) % n], w = Math.floor(j / n); return [q[0] + w, q[1], q[2], q[3]]; }, a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2), h = d[0] - b[0], k = (u - b[0]) / h, k2 = k * k, k3 = k2 * k;
  return [1, 2, 3].map(v => (2 * k3 - 3 * k2 + 1) * b[v] + (k3 - 2 * k2 + k) * h * (d[v] - a[v]) / (d[0] - a[0]) + (3 * k2 - 2 * k3) * d[v] + (k3 - k2) * h * (e[v] - b[v]) / (e[0] - b[0]));
}
function strideOf(e, look, s) { // how far through a stride somebody is, from the ground they covered. Gives the time and the kind of step for drawPerson
  const g = e.gait || (e.gait = { x: e.x, y: e.y, t: G.t, u: .2, v: 0, run: false }), dt = G.t - g.t, sp = e === G.p || !!look.sack; // sp: the thief sprints, and never faster than about three strides a second, also in a dash
  if (dt > 0) {
    const d = Math.min(dist(e.x, e.y, g.x, g.y), 420 * dt); g.v += (d / dt - g.v) * Math.min(1, dt * 9); g.x = e.x; g.y = e.y; g.t = G.t;
    if (!e.moving) { g.u = .2; g.run = false; } else { const k = s * (look.kid ? .7 : 1); g.run = !e.hidden && g.v > (e.state === 'chase' ? 40 : g.run ? 84 : 98) * k; const L = (g.run ? sp ? Math.max(GAIT.sprint.len * clamp(g.v / (160 * k), .75, 1.1), g.v / (3.1 * k)) : GAIT.run.len * clamp(g.v / (140 * k), .75, 1) : GAIT.walk.len) * s * (look.kid ? .63 : 1) * (look.skates ? 1.7 : 1); g.u += Math.max(d, L * .7 * dt) / L; }
  } else if (dt < 0) g.t = G.t;
  return [g.u * 6.28319 / (look.fast ? 16 : 12), e.moving && (g.run ? sp ? 'sprint' : 'run' : true)];
}
function drawPerson(c, o, x, y, t, face, s = 1, moving = false, extra) { // moving: true walks, 'run' runs, 'sprint' is the thief's run (also for anyone with the duffel)
  const B = o.kid ? BODY.kid : BODY.adult, fat = o.body === 'fat' || o.body === 'fatty', thin = o.body === 'skinny', big = fat ? 1.17 : thin ? .88 : 1, bel = fat ? (o.body === 'fatty' ? 1.62 : 1.5) : thin ? .84 : 1; // bel = belly
  const fx = Math.cos(face), fy = Math.sin(face), rx = -fy, ry = fx, a0 = Math.atan2(ry, fy); // a0 = the angle on their body that points at you
  const fl = fx < 0 ? -1 : 1, back = fy < -.6, side = Math.abs(fx) > .45;
  const ph = t * (o.fast ? 16 : 12), st = moving ? Math.sin(ph) : 0, br = moving ? 0 : Math.sin(t * 2.4) * .3, lw = o.kid ? .55 : .6;
  const run = moving === 'run' || moving === 'sprint' || (moving && !!o.fast), spr = run && (moving === 'sprint' || !!o.sack), U = ph / 6.28319, beat = d => Math.cos((U + (d > 0 ? 0 : .5)) * 6.28319), sway = moving ? (run ? .5 : .95) * Math.cos((U - .3) * 6.28319) : 0; // beat: 1 = the leg on that side is in front. sway: the weight goes over the foot that is down
  const P = (r, f, u) => { r += sway * Math.min(1.2, Math.max(0, u) / 28); return [r * rx + f * fx, -u + (r * ry + f * fy) * TILT, r * ry + f * fy]; };
  const cl = (a, m = 0) => { // m = the middle of the thing being painted (0 front, PI back). An angle you can't see slides to the edge of what you can
    if (Math.cos(a - a0) > -.001) return a; let q = a0 - m; q -= Math.round(q / 6.28319) * 6.28319;
    return m + (Math.abs(q) <= 1.5708 ? (a - m < 0 ? q - 1.5708 : q + 1.5708) : q > 0 ? q - 1.5708 : q + 1.5708);
  };
  const sees = a => Math.cos(a - a0); // 1 = straight at you, 0 = on the edge, below 0 = round the back
  const line = pts => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); };
  const poly = (pts, fill, stroke, w) => { line(pts); c.closePath(); fs(c, fill, stroke, w); };
  const arc = (f, a, b, v, n = 6) => { const r = []; for (let i = 0; i <= n; i++) r.push(f(a + (b - a) * i / n, typeof v === 'function' ? v(i / n) : v)); return r; };
  const tube = (p, r1, q, r2, g = 0) => { const a = Math.atan2(q[1] - p[1], q[0] - p[0]); c.beginPath(); c.arc(p[0], p[1], r1 + g, a + 1.5708, a - 1.5708); c.arc(q[0], q[1], r2 + g, a - 1.5708, a + 1.5708); c.closePath(); };
  const limbs = (...L) => { // tubes that belong together (upper arm + forearm): one outline round the lot, so the joints don't show
    c.fillStyle = INK; for (const [p, r1, q, r2] of L) { tube(p, r1, q, r2, lw * .8); c.fill(); }
    for (const [p, r1, q, r2, col] of L) { tube(p, r1, q, r2); c.fillStyle = col; c.fill(); }
    for (const [p, r1, q, r2, col] of L) { // the dark side is always on the right of the screen, away from the moon
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, k = nx > 0 ? 1 : -1;
      c.strokeStyle = shd(col, -.36); c.lineWidth = r2 * .85; c.beginPath(); c.moveTo(p[0] + nx * k * r1 * .56, p[1] + ny * k * r1 * .56); c.lineTo(q[0] + nx * k * r2 * .56, q[1] + ny * k * r2 * .56); c.stroke();
      c.strokeStyle = shd(col, .2); c.lineWidth = r2 * .32; c.beginPath(); c.moveTo(p[0] - nx * k * r1 * .64, p[1] - ny * k * r1 * .64); c.lineTo(q[0] - nx * k * r2 * .64, q[1] - ny * k * r2 * .64); c.stroke(); }
  }, limb = (...a) => limbs(a);
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round'; if (o.ghost) c.globalAlpha *= .9;
  if (!o.noShadow) { ell(c, 0, 0, 9 * big, 3.4); c.fillStyle = 'rgba(0,0,0,.34)'; c.fill(); }

  // ----- skeleton -----
  const sneak = o.sneak && !o.cheer ? 1 : 0, legs = [], K = (B.th + B.shin) / 27.6, crouch = o.crouch || 0, lean = ((moving ? (spr ? 6.4 : run ? 5 : 1.5) : 0) + sneak * 2.4 + crouch * 4 + (o.leanF || 0)) * K - (o.pull ? 3.4 : 0), GT = GAIT[spr ? 'sprint' : run ? 'run' : 'walk'].keys;
  const hip = (B.th + B.shin + 1.7) * (moving ? spr ? .945 - .04 * Math.cos((U - .11) * 12.566) : run ? .93 - .05 * Math.cos((U - .15) * 12.566) : .957 + .028 * Math.cos((U - .3) * 12.566) : .985) - (sneak * 4.6 + crouch * 12.5) * K; // down on the landing leg, up between two steps
  for (const d of [-1, 1]) {
    const [f0, lift, pitch] = moving ? footAt(GT, U + (d > 0 ? 0 : .5)) : [d * (.5 + sneak * 4 + crouch * 5.4), 0, 0], R = d * B.pw * .56 * (fat ? 1.3 : 1), hf = moving ? beat(d) * (run ? 1.5 : 1) * K : 0; // hf: the hips turn with the legs
    let f = f0 * K * (sneak && moving ? .8 : 1) - hf, u = 1.7 + lift * K - hip, l = Math.hypot(f, u); const max = B.th + B.shin - .06; if (l > max) { f *= max / l; u *= max / l; l = max; }
    const a = Math.atan2(f, -u) + Math.acos(clamp((B.th * B.th + l * l - B.shin * B.shin) / (2 * B.th * l), -1, 1)); // hip and foot are known, so the knee can only be in one place
    legs.push({ d, R, hf, kf: hf + Math.sin(a) * B.th, ku: -Math.cos(a) * B.th, af: hf + f, au: u, q: pitch });
  }
  const dy = hip - B.hip, sh = B.sh + dy + br - sneak * .8, HU = B.head + dy + br - sneak * 1.6, LA = u => lean * clamp((u - hip) / (sh - hip), 0, 1.25); // LA: how far forward the body leans at a height
  const hat = o.hat, shoe = o.shoe || '#17171c', top = o.jacket || o.shirt || '#444', pants = o.pants || '#23252e';

  // ----- legs -----
  const parts = [];
  for (const L of legs) {
    const h = P(L.R, L.hf, hip), k = P(L.R, L.kf, hip + L.ku), a = P(L.R, L.af, hip + L.au);
    parts.push([k[2] + a[2] * .5, () => {
      const g = B.leg.map(v => v * (fat ? 1.24 : thin ? .84 : 1)), bare = o.shorts;
      const cq = Math.cos(L.q), sq = Math.sin(L.q), heel = P(L.R, L.af - 1.4 * cq - .5 * sq, hip + L.au + 1.4 * sq - .5 * cq), tip = P(L.R + L.d * .5, L.af + B.foot * cq - sq, hip + L.au - B.foot * sq - cq);
      if (o.skates) { const m = P(L.R, L.af + 1.4, hip + L.au - 2.4); for (const q of [-1.8, 1.8]) { circ(c, m[0] + q * fx * .9, m[1] + .6, 1.1); fs(c, '#b7bcc8', INK, .6); } }
      limb(heel, 1.8, tip, 1.35, shoe); limbs([k, g[1], a, bare ? g[2] * .92 : g[2], bare ? o.skin : pants], [h, g[0], k, g[1], pants]);
      if (!bare && !o.kid) { c.strokeStyle = shd(pants, -.4); c.lineWidth = .5; c.beginPath(); c.moveTo(k[0] - 1.6, k[1] + .4); c.quadraticCurveTo(k[0], k[1] + 1.3, k[0] + 1.4, k[1] + .3); c.stroke(); } // crease at the knee
      if (o.mule && L.d === 1) { c.fillStyle = '#0c0d12'; c.fillRect(h[0] - g[0], h[1] + 5, g[0] * 2, 1.5); }
    }]);
  }
  parts.sort((a, b) => a[0] - b[0]).forEach(p => p[1]());

  // ----- arms: worked out now, painted before or after the body depending on which side they are on -----
  const hands = {}, armOf = d => {
    const w = moving ? beat(d) : 0, tw = -w * (run ? 1.7 : .9) * K, S = P(d * (B.sw * big - 1.7), LA(sh) + tw, sh - 2.7); /* the shoulders turn against the hips */ let el, ha, spread = fat ? 3.4 : 1.3;
    if (o.cheer) { const w = Math.sin(t * 9 + d) * (o.gasp ? .5 : 1.6); el = P(d * (B.sw * big + 3.6), 1.4, sh + B.ua * .42); ha = P(d * (B.sw * big + 2.4) + w, 1.8, sh + B.ua * .42 + B.fa); }
    else if (o.call && d === 1) { el = P(B.sw * big + 2.6, 2.6, sh - B.ua * .8); ha = P(B.hw + 1.2, 1.4, HU - .8); }
    else if (o.cuffed) { el = P(d * (B.sw * big + 1), -3.2, sh - B.ua * .9); ha = P(d * 1.7, -B.wd * big - 2, sh - B.ua * .9 - B.fa * .55); }
    else {
      let a = moving ? spr ? -.42 - w * .72 : run ? -.14 - w * .8 : .03 - w * .37 : .05, e = moving ? spr ? 1.76 - w * .3 : run ? 1.38 - w * .16 : .34 - w * .2 : .22, inn = moving ? Math.max(0, -w) * (spr ? 1.5 : run ? 2.4 : .8) * K : 0; // runners bend their elbows and bring the front hand towards the middle
      if (o.torch && d === 1) { a = .42 + (moving ? -w * (run ? .2 : .07) : Math.sin(t * 1.3) * .03); e = 1.02; inn = 0; }
      else if (o.pull) { a = o.kid ? 1.4 : .78; e = .3; spread = -.6; }
      else if (o.point && d === 1) { a = 1.42; e = .06; }
      else if (o.call) { a = .5 + Math.sin(t * 4) * .3; e = 1.1 + Math.sin(t * 4 + 1) * .4; } // the free hand talks along
      else if (o.holding && d === holdD) { a = .2; e = 1.15; }
      else if (o.sack && d === -1 && o.carry) { a = -.12; e = .1; }
      if (sneak && !(o.torch && d === 1)) { a += .3; e += .75; }
      const ef = LA(sh) + tw + Math.sin(a) * B.ua, eu = sh - 2.7 - Math.cos(a) * B.ua; el = P(d * (B.sw * big + spread - 1), ef, eu); ha = P(d * (B.sw * big + spread * .5 - 1.4 - inn), ef + Math.sin(a + e) * B.fa, eu - Math.cos(a + e) * B.fa);
    }
    const H = o.hands && o.hands[d]; if (H && H[3] > 0) { // the hand goes to a given place [right, up, towards you, how much]; the elbow follows, and an arm never gets longer
      const U = q => q[2] * TILT - q[1], s0 = [S[0], U(S), S[2]], w = Math.min(1, H[3]), v = [ha[0] + (H[0] - ha[0]) * w - s0[0], U(ha) + (H[1] - U(ha)) * w - s0[1], ha[2] + (H[2] - ha[2]) * w - s0[2]]; let l = Math.hypot(...v) || 1; const m = clamp(l, 3, B.ua + B.fa - .15) / l; for (let i = 0; i < 3; i++) v[i] *= m; l *= m;
      const n = v.map(q => q / l), a = (B.ua * B.ua - B.fa * B.fa + l * l) / (2 * l), h = Math.sqrt(Math.max(0, B.ua * B.ua - a * a)), out = [d * rx * .7 - fx * .3, -1, d * ry * .7 - fy * .3], dot = out[0] * n[0] + out[1] * n[1] + out[2] * n[2], b = out.map((q, i) => q - n[i] * dot), bl = Math.hypot(...b) || 1, at = q => [q[0], q[2] * TILT - q[1], q[2]];
      el = at(s0.map((q, i) => q + n[i] * a + b[i] / bl * h)); ha = at(s0.map((q, i) => q + v[i]));
    }
    return { d, S, el, ha, z: (el[2] + ha[2]) / 2 };
  };
  const holdD = side ? (ry > 0 ? 1 : -1) : (rx * fl > 0 ? 1 : -1), arms = [armOf(-1), armOf(1)]; for (const A of arms) hands[A.d] = A.ha;
  const drawArm = A => {
    const g = B.arm.map(v => v * (fat ? 1.2 : thin ? .84 : 1)), slv = o.short ? o.skin : top;
    limbs([A.el, g[1], A.ha, g[2], slv], [A.S, g[0], A.el, g[1], slv]); if (o.short) limb(A.S, g[0] + .3, [A.S[0] + (A.el[0] - A.S[0]) * .5, A.S[1] + (A.el[1] - A.S[1]) * .5], g[0], top);
    const ux = A.ha[0] - A.el[0], uy = A.ha[1] - A.el[1], l = Math.hypot(ux, uy) || 1, wx = A.ha[0] - ux / l * .6, wy = A.ha[1] - uy / l * .6;
    if (!o.short && (o.cuff || o.jacket)) { c.strokeStyle = o.cuff || o.shirt; c.lineWidth = 1.1; c.lineCap = 'butt'; c.beginPath(); c.moveTo(wx - uy / l * g[2], wy + ux / l * g[2]); c.lineTo(wx + uy / l * g[2], wy - ux / l * g[2]); c.stroke(); c.lineCap = 'round'; }
    if (o.patch) { circ(c, A.S[0] * .6 + A.el[0] * .4, A.S[1] * .6 + A.el[1] * .4, 1.3); fs(c, o.patch, INK, .4); }
    const hx = A.ha[0] + ux / l * 1.1, hy = A.ha[1] + uy / l * 1.1, gc = o.glove || o.skin;
    if (o.torch && A.d === 1 && !o.cheer && !o.cuffed) { const q = P(A.d * (B.sw * big - .6), 0, 0), dx = fx, dY = fy * TILT + .1; void q; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(hx - dx * 2, hy - dY * 2); c.lineTo(hx + dx * 5, hy + dY * 5); c.stroke(); c.strokeStyle = '#3b3f49'; c.lineWidth = 1.7; c.stroke(); circ(c, hx + dx * 5.4, hy + dY * 5.4, 1.7); fs(c, fy > -.5 ? '#fff6d2' : '#22242b', INK, .6); }
    { const k = o.holding || o.torch || (spr && !(o.hands && o.hands[A.d])) ? .5 : 1, vx = ux / l, vy = uy / l, tx = hx - vx * .5, ty = hy - vy * .5; limbs([[tx, ty], B.hand * .92, [tx + vx * B.hand * 1.5 * k, ty + vy * B.hand * 1.5 * k], B.hand * .66, gc]); limb([tx + fx * .7, ty + .2], .55, [tx + fx * 1.5 + vx * 1.1, ty + vy * 1.2 + .3], .5, gc); }
    if (o.cuffed) { c.strokeStyle = INK; c.lineWidth = 2; circ(c, wx, wy, 1.9); c.stroke(); c.strokeStyle = '#c9d2dc'; c.lineWidth = 1; c.stroke(); }
  };
  for (const A of arms) if (A.z < 0) drawArm(A);

  // ----- things on the back -----
  const pf = (o.packF || 0) * (1 + Math.sin((o.sackB || 0) * 9) * (o.sackB || 0) * .15), pack = (col, w, h, d, u) => { const m = P(0, -B.sd * big - d * .5, u), hw = Math.hypot(w * rx, d * .62 * fx); rr(c, m[0] - hw, m[1] - h / 2, hw * 2, h, Math.min(2.6, hw)); fs(c, lg(c, m[0] - hw, 0, m[0] + hw, 0, shd(col, .16), col, shd(col, -.34)), INK, lw); return [m, hw]; };
  const duffel = () => { // the loot bag, slung across the back; it gets rounder as it fills up
    const f = o.sack === true ? .35 : o.sack, b = o.sackB || 0, jig = Math.sin(b * 9) * b, bob = spr ? Math.cos((U - .2) * 12.566) * (.5 + f * .5) : 0, bu = sh - (spr ? 7.6 : 9) - f * 1.4 - jig * .8 + bob, m = P(-1.5, LA(bu) - B.sd * big - (spr ? 1.5 : 2.4) - f * 3, bu), a = (6.6 + f * 7.2) * (1 + jig * .1), hw = Math.hypot(a * rx, (3.3 + f * 3.7) * fx) + .6, hh = (3.4 + f * 5.2) * (1 - jig * .1), col = o.sackC || '#23262b';
    c.save(); c.translate(m[0], m[1]); c.rotate(-.16 * (rx || 1) + st * (spr ? .02 : .03 + f * .035) + (spr ? .2 * fx : 0)); rr(c, -hw, -hh, hw * 2, hh * 2, hh * .8); fs(c, lg(c, 0, -hh, 0, hh, shd(col, .26), col, shd(col, -.45)), INK, lw);
    c.strokeStyle = shd(col, -.5); c.lineWidth = .7; for (const q of [-.55, .55]) { c.beginPath(); c.moveTo(hw * q, -hh); c.quadraticCurveTo(hw * q * 1.12, 0, hw * q, hh); c.stroke(); } c.strokeStyle = '#8b8f98'; c.lineWidth = .5; c.beginPath(); c.moveTo(-hw * .8, -hh * .5); c.lineTo(hw * .8, -hh * .5); c.stroke();
    if (f > .45) { c.strokeStyle = shd(col, .2); c.lineWidth = .8; for (const [q, v] of [[-.3, .35], [.24, .5]]) { c.beginPath(); c.arc(hw * q, hh * v, hh * .42, 3.5, 5.6); c.stroke(); } } // lumps
    if (o.loot && hw > 4) for (const [q, l] of [[-.62, '#b0485e'], [.6, '#4f86a8']]) { c.save(); c.translate(hw * q, -hh + .5); c.rotate(q); ell(c, 0, -.6, 1.5, 1.1); fs(c, l, INK, .4); c.beginPath(); c.moveTo(1.3, -.6); c.lineTo(3, -1.8); c.lineTo(3, .4); c.closePath(); fs(c, l, INK, .4); c.restore(); } // a wrapper or two
    if (o.gold) { circ(c, hw * .16, -hh - .6, 2.3); fs(c, lg(c, 0, -hh - 3, 0, -hh + 1.5, '#ffe9a0', '#e2a82c'), '#4a3208', .6); c.fillStyle = '#fff8dc'; circ(c, hw * .16 - .8, -hh - 1.4, .6); c.fill(); } // the golden candy doesn't quite fit
    if (f > .3 && hw > 4 && o.cash !== false) for (let i = 0; i < 3; i++) { c.save(); c.translate(-2.4 + i * 2.2, -hh + .2); c.rotate((i - 1) * .3); c.fillStyle = i % 2 ? '#7fa57a' : '#96b98c'; c.fillRect(-1.1, -1.8, 2.2, 2.6); c.restore(); } // notes sticking out
    c.restore();
  };
  const pony = o.hs === 'pony' || o.hs === 'twin' || o.hs === 'pig';
  if (fy > -.25) { if (o.sack && !o.sackOff) duffel(); if (o.backpack && !o.sackOff) pack(o.backpack, B.sw * (.8 + pf * .34), B.sh - B.hip - 3 + pf * 3, 5 + pf * 5, (sh + hip) / 2 + 2); }

  // ----- body -----
  const prof = [[sh + 1.1, 2.6, 2.6], [sh - .3, B.sw * .8 * big, B.sd * .9], [sh - 2.4, B.sw * big, B.sd * big], [(sh + hip) / 2 + 1, (B.sw * .5 + B.ww * .5) * (big + bel) / 2, (B.wd + .3) * bel * (fat ? 1.15 : 1)], [hip + 3.4, B.ww * bel, B.wd * bel * (fat ? 1.2 : 1)], [hip - (o.jacket ? 4.6 : o.dress ? 0 : 1.2), (B.pw + (o.jacket ? .5 : 0)) * (fat ? 1.32 : big), B.pd * (fat ? 1.35 : big)]];
  const at = u => { let i = 1; while (i < prof.length - 1 && prof[i][0] > u) i++; const [u0, a, b] = prof[i - 1], [u1, a1, b1] = prof[i], k = clamp((u0 - u) / (u0 - u1), 0, 1); return [a + (a1 - a) * k, b + (b1 - b) * k]; };
  const T = (a, u, out = 1, m = 0) => { a = cl(a, m); const [w, d] = at(u); return P(Math.sin(a) * w * out, Math.cos(a) * d * out + LA(u), u); }; // a point on the clothes
  const eL = prof.map(q => T(a0 - 1.5708, q[0])), eR = prof.map(q => T(a0 + 1.5708, q[0])).reverse(), trunk = () => { c.beginPath(); c.moveTo(eL[0][0], eL[0][1]); for (const q of eL.slice(1)) c.lineTo(q[0], q[1]); const b = P(0, 0, prof[prof.length - 1][0]); c.quadraticCurveTo(b[0], eL[5][1] + 1.6, eR[0][0], eR[0][1]); for (const q of eR.slice(1)) c.lineTo(q[0], q[1]); c.closePath(); };
  const wL = Math.min(...eL.map(q => q[0]), ...eR.map(q => q[0])), wR = Math.max(...eL.map(q => q[0]), ...eR.map(q => q[0]));
  if (o.cape) { const w = Math.hypot(B.sw * big * rx, 4 * fx) + 1.6, q = P(0, -3.4, 0); c.beginPath(); c.moveTo(q[0] - w * .7, -sh - .6); c.quadraticCurveTo(q[0] - w * 1.5 - st, -sh * .4, q[0] - w * 1.3 - st * 1.6, -5); c.quadraticCurveTo(q[0], -2.6, q[0] + w * 1.3 - st * 1.6, -5); c.quadraticCurveTo(q[0] + w * 1.5, -sh * .4, q[0] + w * .7, -sh - .6); c.closePath(); if (fy > -.25) fs(c, shd(o.cape, -.3), INK, lw); }
  { const n = P(0, LA(sh) * .9 + .2, sh + .4), h = P(0, LA(HU) + .4, HU - B.hh * .6); limb(n, B.hw * .56 * (fat ? 1.2 : 1), h, B.hw * .52, o.mask || hat === 'hood' ? '#15161b' : shd(o.skin, -.14)); }
  if (o.dress) { const w = Math.hypot(B.pw * 1.5 * big * rx, B.pd * 1.6 * fx), b = P(0, 0, hip - B.th * .9), q = P(0, 0, hip + 2); c.beginPath(); c.moveTo(q[0] - w * .62, q[1]); c.quadraticCurveTo(b[0] - w * .9, b[1] - 4, b[0] - w - st * .8, b[1]); c.quadraticCurveTo(b[0], b[1] + 2, b[0] + w - st * .8, b[1]); c.quadraticCurveTo(b[0] + w * .9, b[1] - 4, q[0] + w * .62, q[1]); c.closePath(); fs(c, lg(c, b[0] - w, 0, b[0] + w, 0, shd(o.dress, .12), o.dress, shd(o.dress, -.36)), INK, lw); c.strokeStyle = shd(o.dress, -.36); c.lineWidth = .6; for (const k of [-.4, .1, .5]) { c.beginPath(); c.moveTo(q[0] + w * k * .6, q[1] + 3); c.lineTo(b[0] + w * k, b[1] - .4); c.stroke(); } }
  trunk(); fs(c, lg(c, wL, 0, wR, 0, shd(top, .15), top, shd(top, -.38)));
  c.save(); trunk(); c.clip();
  if (o.stripe) { c.fillStyle = o.stripe; for (let u = sh - 4; u > hip; u -= 5) poly([...arc(T, a0 - 1.57, a0 + 1.57, u), ...arc(T, a0 + 1.57, a0 - 1.57, u - 2.2)], o.stripe); }
  const F = (pts, fill, st2, w) => { if (sees(0) > -.32) poly(pts.map(([a, u, k]) => T(a, u, k)), fill, st2, w); }; // something on the chest
  if (o.jacket) {
    const deep = o.vest || o.tac ? sh - 8 : hip + 7.5;
    F([[-.5, sh + 1], [.5, sh + 1], [.22, sh - 5], [0, deep], [-.22, sh - 5]], o.shirt); F([[-.28, sh + .6], [0, sh - 1.4], [.28, sh + .6], [.2, sh + 1.4], [-.2, sh + 1.4]], shd(o.shirt, -.16));
    if (o.tie) F([[-.13, sh - .2], [.13, sh - .2], [.08, sh - 1.7], [.16, deep + 3.4], [0, deep + 1], [-.16, deep + 3.4], [-.08, sh - 1.7]], o.tie, shd(o.tie, -.5), .35);
    for (const d of [-1, 1]) F([[d * .5, sh + 1.2], [d * .92, sh - 2.8], [d * .66, sh - 4], [d * .72, sh - 5], [0, deep], [d * .22, sh - 4.8]], shd(o.jacket, .13), shd(o.jacket, -.55), .5); // lapels
    if (sees(0) > .05) { const b = T(.14, deep - 2.2), e = T(0, prof[5][0]), m = T(0, deep); c.strokeStyle = shd(o.jacket, -.6); c.lineWidth = .55; c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(e[0], e[1] + 1.4); c.stroke(); c.fillStyle = shd(o.jacket, -.6); for (const q of [0, 3.4]) { circ(c, b[0], b[1] + q, .55); c.fill(); } const pk = T(-.95, sh - 5.8); if (sees(-.95) > .1) { c.fillStyle = o.tie || o.shirt; c.beginPath(); c.moveTo(pk[0] - 1.2, pk[1]); c.lineTo(pk[0], pk[1] - 1.5); c.lineTo(pk[0] + 1.2, pk[1]); c.fill(); } }
    for (const d of [-1, 1]) if (sees(d * .9) > .1) { const q = T(d * .9, hip + 1); c.strokeStyle = shd(o.jacket, -.5); c.lineWidth = .7; c.beginPath(); c.moveTo(q[0] - 1.6, q[1]); c.lineTo(q[0] + 1.6, q[1] + .2); c.stroke(); } // pockets
    if (sees(Math.PI) > .2) { const q = T(Math.PI, hip + 5, 1, Math.PI), e = T(Math.PI, prof[5][0], 1, Math.PI); c.strokeStyle = shd(o.jacket, -.5); c.lineWidth = .6; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(e[0], e[1] + 2); c.stroke(); } // vent at the back
  } else if (!o.bare) {
    F([[-.42, sh + 1.2], [0, sh - 2.2], [.42, sh + 1.2]], o.kid ? shd(top, -.3) : shd(o.skin, -.12));
    if (!o.kid && !o.dress && !o.tac && !o.stripe) for (const d of [-1, 1]) F([[d * .42, sh + 1.4], [d * .6, sh - .4], [d * .1, sh - 2.8], [0, sh - 1.8]], shd(top, .18), shd(top, -.45), .4); // collar
    if (o.tie) F([[-.13, sh - .6], [.13, sh - .6], [.08, sh - 2], [.17, hip + 7], [0, hip + 4.6], [-.17, hip + 7], [-.08, sh - 2]], o.tie, shd(o.tie, -.5), .35);
    if (o.kid && !o.dress && sees(0) > .1) { const a = T(-.5, hip + 5.6), b = T(.5, hip + 5.6); c.strokeStyle = shd(top, -.32); c.lineWidth = .7; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } // hoodie pocket
  } else if (sees(0) > 0) { c.strokeStyle = shd(o.skin, -.24); c.lineWidth = .6; for (const d of [-1, 1]) { line(arc(T, d * .15, d * .9, sh - 6.4, 4)); c.stroke(); } line([T(0, sh - 6), T(0, hip + 4)]); c.stroke(); }
  if (o.apron) F([[-.7, sh - 3.4], [.7, sh - 3.4], [1.15, hip + 6], [1.1, hip - 1.2], [-1.1, hip - 1.2], [-1.15, hip + 6]], o.apron, shd(o.apron, -.4), .5);
  if (o.vest) for (const d of [-1, 1]) F([[d * .3, sh + .8], [d * 1.25, sh - .4], [d * 1.35, sh - 8], [d * 1.2, hip + 3], [d * .16, hip + 3], [d * .2, sh - 6]], o.vest, shd(o.vest, -.5), .5);
  if (o.tac) { // police body armour, front and back
    for (const m of [0, Math.PI]) if (sees(m) > -.35) { const G4 = q => q.map(([a, u]) => T(m + a, u, 1.05, m)), k = Math.max(0, sees(m)); poly(G4([[-.62, sh + .6], [-.3, sh - 1.4], [.3, sh - 1.4], [.62, sh + .6], [1.02, sh - 3.6], [1.38, sh - 6], [1.42, hip + 4], [-1.42, hip + 4], [-1.38, sh - 6], [-1.02, sh - 3.6]]), o.vestC || '#14161c', '#000', .7);
      const a = T(m - .9, sh - 5, 1.06, m), b = T(m + .9, sh - 5, 1.06, m), w = Math.abs(b[0] - a[0]); if (k > .3) { const X = (a[0] + b[0]) / 2, Y = (a[1] + b[1]) / 2; c.fillStyle = '#d9dee7'; c.save(); c.translate(X, Y); c.scale(k, 1); c.font = '700 3.1px Oswald, Anton, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.tac, 0, .2, w / k * .98); c.restore(); }
      if (!m) for (const q of [-.85, -.28, .3]) { const p1 = T(q, hip + 9, 1.1), p2 = T(q + .46, hip + 5.4, 1.1); if (sees(q + .2) > .1) { c.fillStyle = '#262a33'; c.strokeStyle = '#000'; c.lineWidth = .5; const X = Math.min(p1[0], p2[0]), w2 = Math.abs(p2[0] - p1[0]); rr(c, X, p1[1], w2, 3.7, .6); c.fill(); c.stroke(); } } } // pouches
    if (sees(-.95) > .1) { const q = T(-.95, sh - 2.4, 1.1); c.fillStyle = '#0a0b0f'; rr(c, q[0] - 1, q[1] - 1.4, 2, 3.4, .5); c.fill(); c.fillStyle = Math.sin(t * 5) > .4 ? '#ff4030' : '#5a1512'; circ(c, q[0], q[1] - .8, .45); c.fill(); } // radio with a blinking light
  }
  c.fillStyle = 'rgba(0,0,0,.2)'; { const a = P(0, 0, sh - 9), w = wR - wL; c.beginPath(); c.moveTo(wL + w * .16, a[1]); c.quadraticCurveTo(wL + w * .3, a[1] + 3, wL + w * .2, a[1] + 7); c.lineTo(wL + w * .08, a[1] + 7); c.fill(); } // a soft fold
  c.restore(); trunk(); fs(c, null, INK, lw);
  if (o.badge && sees(.72) > .15) { const q = T(.72, sh - 4.2, 1.08); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, r = i % 2 ? .8 : 1.7; c.lineTo(q[0] + Math.cos(a) * r * Math.max(.4, sees(.72)), q[1] + Math.sin(a) * r); } c.closePath(); fs(c, '#d9b45a', '#3a2c08', .4); }
  if (o.belt) { const u = hip + 1.6; poly([...arc(T, a0 - 1.57, a0 + 1.57, u + 1.2), ...arc(T, a0 + 1.57, a0 - 1.57, u - 1.1)], '#0d0e12', '#000', .5); if (sees(0) > .2) { const q = T(0, u); rr(c, q[0] - 1.3 * sees(0), q[1] - 1.1, 2.6 * sees(0), 2.2, .3); fs(c, '#9a9fa9', '#000', .35); } for (const a of [-1.3, 1.25, 2.4, -2.5]) if (sees(a) > .15) { const q = T(a, u - .4, 1.12); rr(c, q[0] - 1.1, q[1] - 1.3, 2.2, 3.6, .5); fs(c, '#1b1d24', '#000', .45); } }
  if (o.epaul) for (const d of [-1, 1]) { const a = P(d * B.sw * .5 * big, LA(sh), sh + .3), b = P(d * B.sw * .92 * big, LA(sh), sh - .9); c.strokeStyle = o.epaul; c.lineWidth = 1.3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  if (o.lanyard && sees(0) > .1) { c.strokeStyle = o.lanyard; c.lineWidth = .7; line([T(-.5, sh + .8, 1.03), T(0, sh - 8, 1.05), T(.5, sh + .8, 1.03)]); c.stroke(); const q = T(0, sh - 9.4, 1.06); rr(c, q[0] - 1.5 * sees(0), q[1] - 1.4, 3 * sees(0), 3.6, .4); fs(c, '#e9edf2', INK, .5); }
  if ((o.sack || o.backpack) && !o.sackOff && sees(0) > -.2) { c.strokeStyle = shd(o.backpack || o.sackC || '#23262b', o.backpack ? -.2 : .2); c.lineWidth = o.backpack ? 1.5 : 1.9; if (o.backpack) for (const d of [-1, 1]) { line([T(d * .75, sh + .4, 1.04), T(d * .95, sh - 6, 1.05), T(d * 1.4, sh - 11, 1.04)]); c.stroke(); } else { line([T(.8, sh + .5, 1.04), T(.2, sh - 6, 1.06), T(-.9, hip + 5, 1.05)]); c.stroke(); } } // straps
  if (o.scarf) { const q = P(0, LA(sh), sh + 1.3), w = Math.hypot(4.6 * rx, 4 * fx) + .4; ell(c, q[0], q[1], w, 2.1); fs(c, o.scarf, INK, .7); if (sees(.4) > .1) { const a = T(.35, sh, 1.08), b = T(.42, sh - 9, 1.08); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.strokeStyle = o.scarf; c.lineWidth = 2; c.stroke(); } }
  if (o.cape && fy <= -.25) { const w = Math.hypot(B.sw * big * rx, 4 * fx) + 1.6; c.beginPath(); c.moveTo(-w * .7, -sh - .8); c.quadraticCurveTo(-w * 1.4 - st, -sh * .4, -w * 1.25 - st * 1.6, -4.4); c.quadraticCurveTo(0, -1.6, w * 1.25 - st * 1.6, -4.4); c.quadraticCurveTo(w * 1.4, -sh * .4, w * .7, -sh - .8); c.closePath(); fs(c, lg(c, -w, 0, w, 0, shd(o.cape, .1), o.cape, shd(o.cape, -.4)), INK, lw); }
  if (fy <= -.25 && !o.sackOff) { if (o.backpack) { const [m, hw] = pack(o.backpack, B.sw * (.84 + pf * .34), B.sh - B.hip - 2 + pf * 3, 5 + pf * 5, (sh + hip) / 2 + 2); c.strokeStyle = shd(o.backpack, -.5); c.lineWidth = .7; rr(c, m[0] - hw * .6, m[1] + .6, hw * 1.2, 4.4, 1); c.stroke(); } if (o.sack) duffel(); }

  // ----- head -----
  const HC = P(0, LA(HU) + .5, HU), hf = LA(HU) + .5, W0 = B.hw * (fat ? 1.12 : thin ? .94 : 1), D0 = B.hd * (fat ? 1.06 : 1), tuck = v => Math.sqrt(Math.max(.03, 1 - (v / (B.hh * 1.08)) ** 2)) * (v < 0 ? 1 - .26 * (v / B.hh) ** 2 : 1);
  const raw = (a, v, out = 1) => P(Math.sin(a) * W0 * tuck(v) * out, Math.cos(a) * D0 * tuck(v) * out + hf, HU + v), Hd = (a, v, out = 1, m = 0) => raw(cl(a, m), v, out); // a point on the head
  const VS = [1, .82, .6, .3, 0, -.3, -.6, -.84, -1].map(k => k * B.hh * 1.02), headPath = (out = 1, dv = 0) => { const L = VS.map(v => Hd(a0 - 1.5708, v, out)), R = VS.map(v => Hd(a0 + 1.5708, v, out)).reverse(), up = (out - 1) * B.hh + dv; c.beginPath(); c.moveTo(HC[0], HC[1] - B.hh * 1.08 - up); for (const q of L) c.lineTo(q[0], q[1] - (q === L[0] ? up * .8 : 0)); for (const q of R) c.lineTo(q[0], q[1]); c.closePath(); };
  const cap = (v0, out, top2 = B.hh * 1.14) => { // everything above a line round the head
    const f = arc((a, v) => Hd(a, v, out), a0 - 1.5708, a0 + 1.5708, v0, 8), up = [.35, .65, .85, .97].map(k => v0 + (top2 - v0) * k); c.beginPath(); f.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]));
    const wd = f[8][0] - HC[0], wl = f[0][0] - HC[0], tw = v => Math.sqrt(Math.max(0, 1 - ((v - v0) / (top2 - v0)) ** 2)) ** .8; for (const v of up) c.lineTo(HC[0] + wd * tw(v), HC[1] - v); for (const v of up.reverse()) c.lineTo(HC[0] + wl * tw(v), HC[1] - v); c.closePath();
  };
  const HP = (pts, fill, st2, w) => poly(pts.map(([a, v, k]) => Hd(a, v, k)), fill, st2, w); // a patch on the head
  const eye = (a, v, w, h, col) => { const k = sees(a); if (k < .12) return; const q = Hd(a, v, 1.02); ell(c, q[0], q[1], w * k, h); c.fillStyle = col; c.fill(); };
  const hc = o.hair || '#2b1b0e', bald = o.hs === 'bald', covered = hat === 'hood' || (o.mask && MASKS[o.mask] && MASKS[o.mask].hood), bun = (a, v, r, out = 1.35) => { const q = raw(a, v, out); circ(c, q[0], q[1], r); fs(c, lg(c, q[0] - r, 0, q[0] + r, 0, shd(hc, .16), hc, shd(hc, -.3)), INK, lw * .9); };
  const tails = near => { // hair that hangs off the head: painted before the head when it is behind it
    if (covered || bald) return; const L = [];
    if (o.hs === 'pony') L.push([Math.PI, 1, 9]); if (o.hs === 'pig') L.push([1.75, -.5, 6], [-1.75, -.5, 6]); if (o.hs === 'twin') L.push([2, 1.4, 13], [-2, 1.4, 13]);
    for (const [a, v, l] of L) { if (sees(a) > 0 !== near) continue; const q = raw(a, v, 1.12), e = raw(a, v, 1.75); limb(q, 1.9, [e[0] - st * .7, q[1] + l + Math.sin(t * 5) * .2], .9, hc); }
    if (o.hs === 'bun' && sees(Math.PI) > 0 === near) bun(Math.PI, 2.6, 2.6);
  };
  tails(false);
  if (o.hs === 'afro' && !covered) { circ(c, HC[0], HC[1] - 1.4, B.hh * 1.52); fs(c, lg(c, HC[0] - 8, 0, HC[0] + 8, 0, shd(hc, .16), hc, shd(hc, -.3)), INK, lw); }
  if (o.hs === 'long' && !covered) { const w = Math.hypot(W0 * 1.24 * rx, D0 * .9 * fx), q = P(0, hf - 1.6, HU); c.beginPath(); c.moveTo(q[0] - w, q[1] - 1); c.quadraticCurveTo(q[0] - w * 1.16, q[1] + B.hh, q[0] - w * .94, q[1] + B.hh * 2.1); c.quadraticCurveTo(q[0], q[1] + B.hh * 2.5, q[0] + w * .94, q[1] + B.hh * 2.1); c.quadraticCurveTo(q[0] + w * 1.16, q[1] + B.hh, q[0] + w, q[1] - 1); c.closePath(); fs(c, shd(hc, -.2), INK, lw); }
  if (!covered && !o.noEars) for (const d of [-1, 1]) if (Math.abs(sees(d * 1.62)) < .97) { const q = raw(d * 1.62, -.2, 1.06); if (sees(d * 1.62) < .05) { ell(c, q[0], q[1], .9, 1.5); fs(c, shd(o.skin, -.12), INK, lw * .7); } }
  // skull: all hair first, then the face is laid over the front of it
  headPath(bald ? 1 : 1.05); fs(c, lg(c, HC[0] - W0, 0, HC[0] + W0, 0, shd(bald ? o.skin : hc, .14), bald ? o.skin : hc, shd(bald ? o.skin : hc, -.34)), INK, lw);
  const skinG = () => lg(c, HC[0] - W0, 0, HC[0] + W0, 0, shd(o.skin, .08), o.skin, shd(o.skin, -.3)), fr = o.hs === 'long' || o.hs === 'twin' ? 1.02 : 1.24;
  if (sees(0) > -.85) { c.save(); headPath(1); c.clip(); if (!bald) poly([...arc(Hd, -fr, fr, k => 2.5 + Math.sin(k * 3.14) * .9, 8), Hd(fr, .6), Hd(fr + .22, -1.6), Hd(fr + .1, -B.hh * 1.1), ...arc(Hd, fr, -fr, -B.hh * 1.1, 6), Hd(-fr - .1, -B.hh * 1.1), Hd(-fr - .22, -1.6), Hd(-fr, .6)], skinG());
    const nz = sees(0); HP([[-1.1, -B.hh * .5], [0, -B.hh * .62], [1.1, -B.hh * .5], [1, -B.hh * 1.1], [-1, -B.hh * 1.1]], shd(o.skin, o.stubble ? -.32 : -.12)); // jaw
    const er = .44, ev = o.kid ? -.4 : .2;
    if (nz > -.3) { // brows, small eyes, nose, mouth
      if (o.cry) for (const d of [-1, 1]) { if (sees(d * er) > .1) { c.strokeStyle = INK; c.lineWidth = .7; line([Hd(d * (er - .2), ev - .4), Hd(d * er, ev), Hd(d * (er + .24), ev - .5)]); c.stroke(); } }
      else { const blink = Math.sin(t * .7 + (x + y) * .13) > .985; for (const d of [-1, 1]) if (sees(d * er) > .12) { if (blink) { c.strokeStyle = shd(o.skin, -.5); c.lineWidth = .5; line([Hd(d * (er - .16), ev), Hd(d * (er + .18), ev)]); c.stroke(); } else { eye(d * er, ev, .95, .62, '#e9e9e6'); eye(d * (er - .02), ev, .5, .6, o.iris || '#17120f'); } } }
      if (!o.shades) for (const d of [-1, 1]) if (sees(d * er) > .1) { c.strokeStyle = shd(bald ? '#3a2a1c' : hc, -.2); c.lineWidth = o.kid ? .5 : .75; const w = o.cry || o.gasp ? .5 : o.kid || o.calm ? .1 : -.35; line([Hd(d * (er - .2), ev + 1.35 + w * .5), Hd(d * (er + .26), ev + 1.45 - w * .4)]); c.stroke(); }
      if (Math.abs(nz) < .98) { const n1 = raw(0, .3, 1.02), n2 = raw(0, -1.5, 1.22), n3 = raw(0, -1.9, 1.02); poly([n1, n2, n3], shd(o.skin, -.1)); } else { c.strokeStyle = shd(o.skin, -.3); c.lineWidth = .55; line([Hd(.05, -.4), Hd(.13, -1.6), Hd(-.06, -1.8)]); c.stroke(); }
      if (nz > .05) { const mv = -B.hh * .58; if (o.gasp || o.cry) { const q = Hd(0, mv, 1.01); ell(c, q[0], q[1], .95 * nz, o.cry ? .7 + Math.abs(Math.sin(t * 9)) * .7 : 1.1); c.fillStyle = '#2a0c10'; c.fill(); } else { c.strokeStyle = shd(o.skin, -.52); c.lineWidth = .55; line(arc(Hd, -.3, .3, mv, 4)); c.stroke(); } }
      if (o.stache) HP([[-.42, -B.hh * .48], [0, -B.hh * .36], [.42, -B.hh * .48], [.34, -B.hh * .58], [0, -B.hh * .5], [-.34, -B.hh * .58]], o.hair === '#d9d9d9' || o.hair === '#e8e8e8' ? '#b9b9b9' : shd(hc, -.15));
    }
    c.restore();
    if (nz > -.3) {
      if (o.shades) { HP([[-.86, ev + .9], [.86, ev + .9], [.8, ev - .8], [.3, ev - .9], [.08, ev], [-.08, ev], [-.3, ev - .9], [-.8, ev - .8]], '#0b0c10', '#000', .3); if (sees(-.5) > .2) { c.strokeStyle = '#7f8ca0'; c.lineWidth = .35; line([Hd(-.7, ev + .5, 1.02), Hd(-.35, ev + .5, 1.02)]); c.stroke(); } }
      if (o.glasses) { c.strokeStyle = '#15161b'; c.lineWidth = .5; for (const d of [-1, 1]) if (sees(d * er) > .15) { const q = Hd(d * er, ev, 1.04); rr(c, q[0] - 1.35 * sees(d * er), q[1] - 1.05, 2.7 * sees(d * er), 2.1, .6); c.stroke(); c.fillStyle = 'rgba(190,220,255,.22)'; c.fill(); } line([Hd(-.16, ev, 1.05), Hd(.16, ev, 1.05)]); c.stroke(); }
    }
  }
  if (!covered && o.hs === 'spiky') { c.fillStyle = hc; c.strokeStyle = INK; c.lineWidth = lw * .7; for (let i = -2; i <= 2; i++) { const q = HC[0] + i * 1.7, b = HC[1] - B.hh * 1.02 + Math.abs(i) * .7; c.beginPath(); c.moveTo(q - 1.4, b + 1); c.lineTo(q + .5 - fx * .8, b - 2.4); c.lineTo(q + 1.4, b + 1); c.fill(); } }
  tails(true);
  const api = { c, o, t, st, fx, fy, a0, fl, side, back, P, sees, poly, line, arc, limb, Hd, raw, HP, HC, HU, hf, W0, D0, HH: B.hh, headPath, cap, eye, lw, T, hip, sh };
  if (o.mask) (MASKS[o.mask] ? drawMask : drawBalaclava)(api);
  if (hat) drawHat(api, hat);
  for (const A of arms) if (A.z >= 0) drawArm(A);
  if (extra) { const h = hands[holdD]; c.save(); extra(c, fl, back, st, { hand: h, other: hands[-holdD], right: hands[1], left: hands[-1], head: HC, u: HU }); c.restore(); }
  c.restore();
}

// ---------- hats ----------
function drawHat(A, h) {
  const { c, o, fx, fy, fl, side, back, poly, arc, raw, Hd, HC, HH, HU, W0, D0, cap, sees, a0, lw, P, hf } = A, col = (d) => o.hatC || d, g = (q, w = W0 * 1.2) => lg(c, HC[0] - w, 0, HC[0] + w, 0, shd(q, .2), q, shd(q, -.4));
  const brim = (v, out, w, col2, drop = .7) => { if (sees(0) < -.55) return; const n = 10, inn = [], outp = []; for (let i = 0; i <= n; i++) { const a = -w + 2 * w * i / n, k = Math.sin(i / n * Math.PI); inn.push(raw(a, v, 1.08)); outp.push(raw(a, v - drop * k, 1.08 + (out - 1.08) * Math.pow(k, .6))); } poly([...inn, ...outp.reverse()], g(col2), INK, lw * .8); }; // a peak sticking out at the front
  const band = (v, hgt, out, col2) => poly([...arc((a, u) => Hd(a, u, out), a0 - 1.57, a0 + 1.57, v + hgt, 8), ...arc((a, u) => Hd(a, u, out), a0 + 1.57, a0 - 1.57, v, 8)], col2, INK, lw * .6);
  if (h === 'police' || h === 'cap2') { // peaked cap
    const q = col('#141b30'), t0 = 2.1, w = Math.hypot(W0 * 1.62 * A.P(1, 0, 0)[0], D0 * 1.6 * fx), y0 = HC[1] - HH * 1.12; cap(t0, 1.12, HH * 1.1); fs(c, g(q), INK, lw);
    c.beginPath(); c.ellipse(HC[0] + fx * .7, y0 - .5 + fy * .5, w, 2.7, 0, 0, 7); fs(c, g(q, w), INK, lw); c.strokeStyle = shd(q, .3); c.lineWidth = .5; c.beginPath(); c.ellipse(HC[0] + fx * .7, y0 - .7 + fy * .5, w - .6, 2.2, 0, 3.4, 5.6); c.stroke();
    band(t0, 1.7, 1.14, shd(q, -.45)); brim(t0 + .1, 1.72, 1.12, '#0b0c11'); if (h === 'police' && sees(0) > .15) { const b = Hd(0, t0 + 2.3, 1.2); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, r = i % 2 ? .8 : 1.7; c.lineTo(b[0] + Math.cos(a) * r * sees(0), b[1] + Math.sin(a) * r); } c.closePath(); fs(c, '#d9b45a', '#3a2c08', .35); }
  } else if (h === 'beanie') { cap(1.5, 1.1, HH * 1.24); fs(c, g(col('#1b1c22')), INK, lw); band(1.3, 2, 1.15, shd(col('#1b1c22'), .12)); if (o.pom) { circ(c, HC[0], HC[1] - HH * 1.36, 1.5); fs(c, o.pom, INK, lw * .7); } }
  else if (h === 'cap') { cap(1.7, 1.1, HH * 1.16); fs(c, g(col('#7d1a22')), INK, lw); brim(1.8, 1.85, .95, shd(col('#7d1a22'), -.3), .9); }
  else if (h === 'visor') { band(1.6, 1.6, 1.12, '#d5dae2'); brim(1.7, 1.9, .95, '#c2c9d4', .9); }
  else if (h === 'helmet') { // tactical or bike helmet
    const q = col('#1b1e25'); cap(1.1, 1.24, HH * 1.34); fs(c, g(q), INK, lw); c.strokeStyle = shd(q, .4); c.lineWidth = .7; c.beginPath(); c.arc(HC[0] - W0 * .2, HC[1] - .6, HH * 1.12, 3.5, 4.5); c.stroke(); for (const d of [-1, 1]) if (sees(d * 1.45) > -.1) { const e = Hd(d * 1.45, .2, 1.28); ell(c, e[0], e[1], 1.5 * Math.max(.45, sees(d * 1.45)), 2.1); fs(c, shd(q, -.3), INK, lw * .7); }
    if (o.visor && sees(0) > -.3) poly([...arc((a, v) => Hd(a, v, 1.3), -1.2, 1.2, 1.6, 8), ...arc((a, v) => Hd(a, v, 1.3), 1.2, -1.2, -HH * .8, 8)], 'rgba(120,150,190,.34)', '#0008', .5);
  } else if (h === 'tophat') { const w = Math.hypot(W0 * 1.95 * Math.abs(fy) + .001, D0 * 1.85 * fx), y = HC[1] - 2.9; ell(c, HC[0], y, w, 2.1); fs(c, g('#17171d', w), INK, lw); const k = W0 * 1.12, top = y - 10; c.beginPath(); c.moveTo(HC[0] - k, y - .6); c.lineTo(HC[0] - k * 1.12, top); c.quadraticCurveTo(HC[0], top + 1.6, HC[0] + k * 1.12, top); c.lineTo(HC[0] + k, y - .6); c.quadraticCurveTo(HC[0], y + 1.3, HC[0] - k, y - .6); c.closePath(); fs(c, g('#17171d'), INK, lw); ell(c, HC[0], top, k * 1.12, 1.1); fs(c, '#24252d', INK, lw * .7); c.beginPath(); c.moveTo(HC[0] - k, y - .8); c.quadraticCurveTo(HC[0], y + 1.1, HC[0] + k, y - .8); c.lineTo(HC[0] + k * 1.02, y - 3); c.quadraticCurveTo(HC[0], y - 1.2, HC[0] - k * 1.02, y - 3); c.closePath(); fs(c, col('#7c1420')); }
  else if (h === 'fedora' || h === 'ranger' || h === 'sunhat') { const q = h === 'ranger' ? col('#6b5638') : h === 'sunhat' ? '#b09a68' : col('#1d1e26'), w = Math.hypot(W0 * 2.15 * Math.abs(fy) + .001, D0 * 2.1 * fx), y = HC[1] - 2.5; ell(c, HC[0] + fx * .4, y, w, 2.3); fs(c, g(q, w), INK, lw); c.save(); c.translate(0, -.6); cap(2.1, 1.1, HH * 1.42); fs(c, g(q), INK, lw); band(2.1, 1.7, 1.13, h === 'sunhat' ? col('#8a2f2a') : shd(q, -.5)); c.restore(); }
  else if (h === 'beret') { c.save(); c.translate(HC[0] - fl * .6, HC[1] - HH * .98); c.rotate(-.16 * fl); ell(c, 0, 0, W0 * 1.45, 2.5); fs(c, g(col('#5a1a20')), INK, lw); c.restore(); }
  else if (h === 'phones') { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(HC[0], HC[1], W0 * 1.16, HH * 1.16, 0, 3.3, 6.12); c.stroke(); c.strokeStyle = col('#33363f'); c.lineWidth = 1.1; c.stroke(); for (const d of [-1, 1]) if (sees(d * 1.57) > -.25) { const q = raw(d * 1.57, 0, 1.14); ell(c, q[0], q[1], 1 + Math.max(0, sees(d * 1.57)) * 1, 2); fs(c, col('#33363f'), INK, lw * .8); } }
  else if (h === 'swimcap') { cap(1.4, 1.08, HH * 1.14); fs(c, g(col('#2f6f94')), INK, lw); }
  else if (h === 'party') { c.beginPath(); c.moveTo(HC[0] - 2.8, HC[1] - HH * .9); c.lineTo(HC[0] + .5, HC[1] - HH * 2.1); c.lineTo(HC[0] + 3, HC[1] - HH * .9); c.closePath(); fs(c, g(col('#5a3f9a')), INK, lw); }
  else if (h === 'hood') { const q = col('#1a1b22'); A.headPath(1.2); fs(c, g(q), INK, lw); if (sees(0) > -.35) { poly([...arc((a, v) => Hd(a, v, 1.1), -.95, .95, k => 2.4 + Math.sin(k * 3.14) * .8, 8), ...arc((a, v) => Hd(a, v, 1.1), .95, -.95, k => -1.4 - Math.sin(k * 3.14) * .8, 8)], o.mask && MASKS[o.mask] ? '#08080c' : shd(o.skin, -.2), '#000', .6); if (!o.mask) for (const d of [-1, 1]) A.eye(d * .42, .3, .7, .6, '#e6e6e6'), A.eye(d * .4, .3, .4, .55, '#0a0a0c'); } }
  else if (h === 'bow') { const q = Hd(.9, HH * .8, 1.2); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + d * 2.6, q[1] - 1.6); c.lineTo(q[0] + d * 2.6, q[1] + 1.4); c.closePath(); fs(c, col('#a83a5c'), INK, lw * .7); } }
  else if (h === 'kitty' || h === 'bunny') for (const d of [-1, 1]) { const q = raw(d * 1.2, HH * .72, 1.1); c.beginPath(); if (h === 'kitty') { c.moveTo(q[0] - 1.8, q[1] + 1); c.lineTo(q[0] + d * .9 * Math.abs(fy), q[1] - 4); c.lineTo(q[0] + 1.8, q[1] + 1); } else c.ellipse(q[0], q[1] - 4.4, 1.5, 5, d * .12, 0, 7); c.closePath(); fs(c, g(col(o.skin)), INK, lw * .9); }
  else if (h === 'frog') for (const d of [-1, 1]) { const q = raw(d * .8, HH * .9, 1.05); circ(c, q[0], q[1], 1.9); fs(c, o.skin, INK, lw * .8); circ(c, q[0] + fx * .6, q[1] + .2, .8); c.fillStyle = '#0a0a0c'; c.fill(); }
  else if (h === 'dino') { const q = col('#3b6b45'); cap(.8, 1.16, HH * 1.24); fs(c, g(q), INK, lw); for (let i = 0; i < 3; i++) { const p = raw(Math.PI, HH * (1.1 - i * .5), 1.25), e = raw(Math.PI, HH * (1.35 - i * .5), 1.8); c.beginPath(); c.moveTo(p[0] - 1.1, p[1]); c.lineTo(e[0], e[1] - 1.6); c.lineTo(p[0] + 1.1, p[1]); c.closePath(); fs(c, '#a08b3c', INK, lw * .6); } }
  else if (h === 'chicken') { for (let i = -1; i <= 1; i++) { circ(c, HC[0] + i * 1.8 * Math.max(.4, Math.abs(fy)), HC[1] - HH * 1.16 - (i ? 0 : .9), 1.5); fs(c, '#a32020', INK, lw * .7); } if (sees(0) > -.2) { const a = raw(-.25, -.8, 1), b = raw(.25, -.8, 1), e = raw(0, -1.6, 1.7), d = raw(0, -2.4, 1); poly([a, e, b, d], '#c98a1e', INK, lw * .6); } }
  else if (h === 'animecap') { c.save(); c.translate(HC[0] + fx, HC[1] - HH * .92); c.rotate(-.2); c.beginPath(); c.ellipse(0, 0, W0 * 1.05, 2.4, 0, Math.PI, 0); c.closePath(); fs(c, g('#141b30'), INK, lw); c.restore(); }
  if (o.minicap) { c.save(); c.translate(HC[0], HC[1] - HH * 1.06); c.rotate(-.2); rr(c, -3.4, -1.8, 6.8, 2.8, 1.1); fs(c, '#141b30', INK, lw * .8); c.restore(); }
}

// ---------- masks: every thief wears their own ----------
// base = the shell, hood = a black hood covers the hair, glow = the eyes shine in the dark. paint() draws on the face with angles and heights.
const MASKS = {
  grin: { name: 'Balaclava', base: '#17191d', hood: 'knit', hoodC: '#17191d', paint: m => { m.HP([[-.86, 1.35], [-.4, 1.6], [0, 1.45], [.4, 1.6], [.86, 1.35], [.8, -.35], [0, -.2], [-.8, -.35]], '#6f4f3a', '#050507', .7); m.HP([[-.86, 1.35], [-.4, 1.6], [0, 1.45], [.4, 1.6], [.86, 1.35], [.8, .75], [0, .95], [-.8, .75]], '#0b0a0bcc'); m.hole(.42, .35, .26, .46, '#0a0808'); m.glint2(.43, .38); for (const v of [3.6, 2.6, -1.6, -2.6, -3.6]) m.line2([[-1.4, v], [-.5, v - .25], [.5, v - .25], [1.4, v]], '#ffffff0d', .35); } }, // knitted, one slot, real eyes
  doll: { name: 'The Blank', base: '#b9b6ad', hood: 'cloth', hoodC: '#16181d', paint: m => { m.hole(.42, .45, .27, .72); m.HP([[-.9, 1.7], [0, 1.2], [.9, 1.7], [.8, .9], [0, .6], [-.8, .9]], '#00000026'); m.HP([[.02, .6], [.2, -1.9], [-.02, -2.1]], '#00000040'); m.HP([[.5, -.8], [1.3, .4], [1.3, -3.4], [.3, -5]], '#00000030'); m.crack([[.62, 4.6], [.5, 3.2], [.66, 1.8]]); } }, // a plain white face with nothing on it
  sackcloth: { name: 'Burlap', base: '#85704e', hood: 'cloth', hoodC: '#6b5a3e', paint: m => { m.hole(.42, .4, .28, .8); for (const v of [3.4, 2, -1.8, -3.2]) m.line2([[-1.4, v], [0, v - .3], [1.4, v]], '#2b1f1238', .35); m.stitch([[.03, 5.4], [.0, 3], [.05, 1.4]], '#1d140b', .8); m.HP([[.5, -.8], [1.3, .4], [1.3, -3.4], [.3, -5]], '#00000038'); } }, // a sack with two holes cut in it
  gas: { name: 'Respirator', base: '#14161a', hood: 'cloth', hoodC: '#2b322f', paint: m => { m.HP([[-1.05, 1.7], [0, 1.95], [1.05, 1.7], [1, -.5], [.2, -.1], [-.2, -.1], [-1, -.5]], '#0a0b0d', '#2f343b', .55); m.HP([[-.85, 1.3], [-.2, 1.45], [-.2, .5], [-.8, .2]], '#2b3640'); m.HP([[.2, 1.45], [.85, 1.3], [.8, .2], [.2, .5]], '#161b21'); m.HP([[-.24, -.8], [.24, -.8], [.5, -3.6], [0, -4.6], [-.5, -3.6]], '#1d2025', '#000', .5); m.bars(-.16, .16, -2.4, -3.4, 3, '#050608'); } }, // ski goggles over a half mask with two filters
  goblin: { name: 'Three-Hole', base: '#3a3d28', hood: 'knit', hoodC: '#3a3d28', paint: m => { m.hole(.42, .42, .27, .72, '#0a0808'); m.glint2(.43, .4); m.HP([[-.34, -2.7], [0, -2.5], [.34, -2.7], [.3, -3.3], [0, -3.5], [-.3, -3.3]], '#0a0808', '#0006', .5); for (const v of [3.4, 2.4, -1.4, -4.2]) m.line2([[-1.4, v], [0, v - .25], [1.4, v]], '#ffffff10', .35); } }, // an olive ski mask
  oni: { name: 'Red Stripe', base: '#1b1b20', hood: 'cloth', hoodC: '#101115', paint: m => { m.HP([[-1.5, 1.5], [0, 1.1], [1.5, 1.5], [1.5, -.2], [0, -.6], [-1.5, -.2]], '#84141a'); m.hole(.42, .45, .27, .55); m.HP([[-.16, -.6], [.02, -.6], [-.02, -2.2], [-.2, -2]], '#ffffff1f'); m.HP([[.5, -.8], [1.3, .4], [1.3, -3.4], [.3, -5]], '#00000048'); } }, // black lacquer, one red stripe across the eyes
  goalie: { name: 'Hockey Mask', base: '#bdbab0', hood: 'cloth', hoodC: '#17191e', paint: m => { m.hole(.42, .5, .3, .9); for (const [a, v] of [[0, 3.6], [-.4, 3.2], [.4, 3.2], [-.2, -1.9], [.2, -1.9], [-.5, -1.7], [.5, -1.7], [-.36, -2.9], [.36, -2.9], [0, -2.9], [-.18, -3.9], [.18, -3.9]]) m.dot(a, v, .32, '#17181c'); m.HP([[-.12, 4.8], [.12, 4.8], [0, 2.7]], '#741a1e'); for (const d of [-1, 1]) m.HP([[d * .66, -.9], [d * 1.1, -.2], [d * 1.12, -.8], [d * .7, -1.5]], '#741a1e'); m.HP([[.5, -.8], [1.3, .4], [1.3, -3.4], [.3, -5]], '#00000030'); m.crack([[-.9, 2.8], [-.6, 1.8], [-.75, .9]]); } },
  split: { name: 'Half and Half', base: '#bab8b1', hood: 'cloth', hoodC: '#141519', paint: m => { m.HP([[.04, 5.6], [.7, 5], [1.55, 2], [1.55, -3], [.7, -5.4], [.02, -5.6], [.08, -3], [-.02, -1], [.08, 1.4], [0, 3.4]], '#15161a'); m.hole(.42, .45, .27, .7, '#07060a', -1); m.hole(.42, .45, .27, .7, '#000', 1); m.line2([[.16, .9], [.44, 1.3], [.7, .8]], '#4a4c54', .4); m.HP([[-.18, .5], [.02, .5], [0, -2], [-.2, -1.8]], '#0000001c'); } },
  skull: { name: 'Skull Print', base: '#17181c', hood: 'knit', hoodC: '#17181c', paint: m => { m.HP([[-1, 1.5], [-.7, 4], [0, 4.6], [.7, 4], [1, 1.5], [.95, -.6], [.62, -1.5], [.62, -3.9], [0, -4.3], [-.62, -3.9], [-.62, -1.5], [-.95, -.6]], '#a39e8d'); m.hole(.42, .4, .3, 1.05); m.HP([[-.13, -1.2], [0, -.5], [.13, -1.2]], '#101014'); m.line2([[-.6, -2.7], [0, -2.9], [.6, -2.7]], '#101014', .5); for (const a of [-.42, -.21, 0, .21, .42]) m.line2([[a, -2], [a, -3.7]], '#101014', .4); m.HP([[.5, 4.4], [1.3, 1.4], [1.3, -3.4], [.4, -4.6], [.6, -1]], '#00000038'); } }, // bone ink on a black knit
  wraith: { name: 'Steel Plate', base: '#737880', hood: 'cloth', hoodC: '#1d2026', paint: m => { m.HP([[-.66, .95], [-.18, .8], [-.18, .1], [-.66, .2]], '#050608', '#0007', .5); m.HP([[.18, .8], [.66, .95], [.66, .2], [.18, .1]], '#050608', '#0007', .5); m.line2([[-1.5, 2.3], [0, 2.1], [1.5, 2.3]], '#3a3e46', .8); m.line2([[0, 5.4], [0, -5.4]], '#3a3e46', .6); for (const [a, v] of [[-.7, 2.3], [-.35, 2.2], [.35, 2.2], [.7, 2.3], [-.2, -1.2], [.2, -1.2], [-.2, -2.6], [.2, -2.6]]) m.dot(a, v, .3, '#23262c'); m.HP([[.5, -.8], [1.3, .4], [1.3, -3.4], [.3, -5]], '#00000040'); } }, // welded plate with two slits
};
function drawMask(A) {
  const { c, o, t, HP, Hd, raw, poly, arc, line, sees, eye, HC, W0, HH, headPath, lw } = A, M = MASKS[o.mask], out = 1.1, g = q => lg(c, HC[0] - W0 * 1.1, 0, HC[0] + W0 * 1.1, 0, shd(q, .16), q, shd(q, -.42));
  if (M.hood) { headPath(1.16); fs(c, g(M.hoodC), INK, lw); if (M.hood === 'cloth') { c.strokeStyle = shd(M.hoodC, -.4); c.lineWidth = .5; for (const q of [-.5, .1, .55]) { c.beginPath(); c.moveTo(HC[0] + W0 * q, HC[1] - HH * .9); c.quadraticCurveTo(HC[0] + W0 * q * 1.5, HC[1], HC[0] + W0 * q * 1.1, HC[1] + HH); c.stroke(); } } }
  else if (sees(Math.PI) > -.7) { c.strokeStyle = '#0c0c10'; c.lineWidth = 1; line(arc((a, v) => Hd(a, v, 1.07, Math.PI), 1.4, 4.88, .6, 8)); c.stroke(); } // strap round the back of the head
  if (M.ears) for (const d of [-1, 1]) { const a = raw(d * 1.4, 1.4, 1.05), b = raw(d * 1.4, -1.2, 1.05), e = raw(d * 1.75, 2.6, 2.05); poly([a, e, b], g(M.ears), INK, lw * .8); }
  if (M.horns) for (const d of [-1, 1]) { const a = raw(d * .5, HH * .75, 1.16), b = raw(d * .95, HH * .5, 1.18), e = raw(d * .85, HH * 1.55, 1.7); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + e[0]) / 2 - d * .4, a[1] - 2, e[0], e[1]); c.quadraticCurveTo((b[0] + e[0]) / 2 + d * 1, b[1] - 1.4, b[0], b[1]); c.closePath(); fs(c, g(M.horns), INK, lw * .8); }
  if (sees(0) < -.62) return;
  const E = 1.42, shell = () => { const f = (a, v) => Hd(a, v, out), top = k => HH * (.62 + .34 * Math.sin(k * 3.1416)), bot = k => -HH * (.72 + .34 * Math.sin(k * 3.1416)); line([...arc(f, -E, E, top, 10), ...arc(f, E, E, k => HH * (.62 - 1.34 * k), 4), ...arc(f, E, -E, bot, 10), ...arc(f, -E, -E, k => HH * (-.72 + 1.34 * k), 4)]); c.closePath(); };
  shell(); fs(c, g(M.base), INK, lw); c.save(); shell(); c.clip();
  const p = (a, v) => Hd(a, v, out), H = (pts, f, s, w) => poly(pts.map(([a, v]) => p(a, v)), f, s, w), vis = a => sees(a) > .08;
  { const q = p(-.1, HH * .3); c.fillStyle = 'rgba(255,255,255,.1)'; ell(c, q[0], q[1], W0 * .5, HH * .28); c.fill(); }
  M.paint({
    HP: H, line2: (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; line(pts.map(([a, v]) => p(a, v))); c.stroke(); },
    hole: (a, v, w, h, col = '#07060a', only) => { for (const d of only ? [only] : [-1, 1]) H([...Array(10)].map((_, i) => { const q = i / 10 * 6.283; return [d * a + Math.cos(q) * w * .8, v + Math.sin(q) * h * (Math.sin(q) < 0 ? .8 : 1)]; }), col, '#0006', .5); },
    glint: (a, v, col) => { for (const d of [-1, 1]) if (vis(d * a)) { const q = p(d * a, v); circ(c, q[0], q[1], .42); c.fillStyle = col; c.fill(); } },
    glint2: (a, v) => { for (const d of [-1, 1]) if (vis(d * a)) { const q = p(d * a, v); circ(c, q[0] - .25, q[1] - .1, .26); c.fillStyle = '#d9dde2'; c.fill(); } }, // light caught in an eye
    ring: (a, v, r, col) => { c.strokeStyle = col; c.lineWidth = .35; for (const d of [-1, 1]) if (vis(d * a)) { const q = p(d * a, v); ell(c, q[0], q[1], r * sees(d * a), r); c.stroke(); } },
    brow: (col, w) => { c.strokeStyle = col; c.lineWidth = w; for (const d of [-1, 1]) { line([p(d * .16, 1.9), p(d * .5, 2.7), p(d * .92, 1.9)]); c.stroke(); } },
    dot: (a, v, r, col) => { if (vis(a)) { const q = p(a, v); ell(c, q[0], q[1], r * Math.max(.4, sees(a)), r); c.fillStyle = col; c.fill(); } },
    teeth: (a1, a2, v1, v2, n, col = '#e8e0cc') => { for (let i = 0; i < n; i++) { const k = i / n, m = Math.sin((k + .5 / n) * 3.1416), a = a1 + (a2 - a1) * k, b = a1 + (a2 - a1) * (k + .86 / n), u = v1 - m * .35, l = v2 - m * .3; H([[a, u], [b, u], [b, l + (1 - m) * .5], [a, l + (1 - m) * .5]], col); } },
    bars: (a1, a2, v1, v2, n, col) => { c.strokeStyle = col; c.lineWidth = .45; for (let i = 0; i < n; i++) { const v = v1 + (v2 - v1) * i / (n - 1); line([p(a1, v), p(a2, v)]); c.stroke(); } },
    crack: pts => { c.strokeStyle = '#2a2320'; c.lineWidth = .42; line(pts.map(([a, v]) => p(a, v))); c.stroke(); },
    stitch: (pts, col, l) => { c.strokeStyle = col; c.lineWidth = .55; const q = pts.map(([a, v]) => p(a, v)); line(q); c.stroke(); for (let i = 0; i < q.length - 1; i++) for (const k of [.25, .75]) { const X = q[i][0] + (q[i + 1][0] - q[i][0]) * k, Y = q[i][1] + (q[i + 1][1] - q[i][1]) * k, a = Math.atan2(q[i + 1][1] - q[i][1], q[i + 1][0] - q[i][0]) + 1.57; c.beginPath(); c.moveTo(X - Math.cos(a) * l * .7, Y - Math.sin(a) * l * .7); c.lineTo(X + Math.cos(a) * l * .7, Y + Math.sin(a) * l * .7); c.stroke(); } },
    lens: (a, v, r, col, hi) => { if (!vis(a)) return; const q = p(a, v), k = Math.max(.35, sees(a)); ell(c, q[0], q[1], r * k + .5, r + .5); fs(c, '#0b0c0f', '#000', .4); ell(c, q[0], q[1], r * k, r); c.fillStyle = lg(c, q[0] - r, q[1] - r, q[0] + r, q[1] + r, hi, col, shd(col, -.6)); c.fill(); },
    can: () => { },
  });
  c.restore(); shell(); fs(c, null, INK, lw);
  if (o.mask === 'gas') for (const d of [-1, 1]) if (sees(d * .8) > -.15) { const q = raw(d * .8, -3, 1.42), b = raw(d * .8, -2.7, 1.05); A.limb(b, 1.3, q, 1.5, '#343841'); circ(c, q[0], q[1], 1.5); fs(c, '#4b505b', INK, .6); circ(c, q[0], q[1], .7); c.fillStyle = '#16181c'; c.fill(); }
}
function drawBalaclava(A) { // a plain knitted mask with an eye slot
  const { c, o, Hd, arc, poly, sees, eye, headPath, HC, W0, HH, lw } = A; headPath(1.1); fs(c, lg(c, HC[0] - W0, 0, HC[0] + W0, 0, shd(o.mask, .2), o.mask, shd(o.mask, -.4)), INK, lw); if (sees(0) < -.35) return;
  const f = (a, v) => Hd(a, v, 1.1); poly([...arc(f, -.82, .82, 1.7, 6), ...arc(f, .82, -.82, -.9, 6)], shd(o.skin, -.15), '#000', .5); for (const d of [-1, 1]) { eye(d * .42, .35, .9, .6, '#e9e9e6'); eye(d * .4, .35, .48, .58, '#120e0c'); }
}
