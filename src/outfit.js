// ===== TAKING AN OUTFIT: five seconds you can watch =====
// The first half is a tug of war over the hoodie, then it comes free, the kid stumbles back and protests, and you put it on: hoodie, then cap.
// Nothing is final before the fifth second (update() in game.js): walk away or get seen and the looks here are simply dropped.
const TUG_T = 2.5, WEAR_T = 3.5, CAP_T = 4.3;
const TUG_SAY = [['Hey! Let go!', 'Stop! That is mine!', 'No! Get off!'], ['I said no!', 'Let go of it!', 'It is my favorite!'], ['Give it back!', 'That is so unfair!', 'I am telling on you!']];
function outfitStep(S, dt) {
  const p = G.p, k = S.k, was = S.t - dt, at = q => was < q && S.t >= q, d = dist(p.x, p.y, k.x, k.y) || 1, ux = (k.x - p.x) / d, uy = (k.y - p.y) / d; p.face = lerpA(p.face, Math.atan2(uy, ux), dt * 10); p.moving = false; S.ux = ux; S.uy = uy;
  if (S.t < TUG_T) {
    if (d > 36) moveEnt(p, ux * Math.min(110 * dt, d - 36), uy * Math.min(110 * dt, d - 36), 9, solidP); else if (d < 28) moveEnt(k, ux * 40 * dt, uy * 40 * dt, 7);
    if (at(.12) || was <= 0) k.say = { txt: pick(TUG_SAY[0]), t: 1.2 }; if (at(1.35)) k.say = { txt: pick(TUG_SAY[1]), t: 1.1 }; if (Math.floor(S.t / .42) !== Math.floor(was / .42)) { SFX.sound('cloth', .3, .7 + Math.random() * .5); SFX.sound('tap', .2, .7); }
  } else {
    if (at(TUG_T)) { SFX.sound('cloth', .6, .8); SFX.sound('thud', .4, 1.1, .05); G.punch = Math.max(G.punch || 0, .5); k.say = { txt: pick(TUG_SAY[2]), t: 1.9 }; burst((p.x + k.x) / 2, (p.y + k.y) / 2 - 24, '#8b8577', 7); S.bare = Object.assign({}, k.look, OUTFIT_LEFT); S.worn = plainClothes(G.ch.look, k.look); S.half = Object.assign({}, S.worn, { mask: G.ch.look.mask, hat: G.ch.look.hat, hatC: G.ch.look.hatC, glove: G.ch.look.glove }); }
    const b = (S.t - TUG_T) / .35; if (b < 1) moveEnt(k, ux * 60 * (1 - b) * dt, uy * 60 * (1 - b) * dt, 7); if (at(WEAR_T - .35) || at(WEAR_T)) SFX.sound('cloth', .4, 1); if (at(CAP_T)) SFX.sound('cloth', .3, 1.4);
  }
}
const OUTFIT_LEFT = { shirt: '#6d7078', short: true, hat: null, holding: false }; // what the kid still has on: the T-shirt underneath
const tugPull = S => Math.sin(S.t * 7.2) * 2.6 + Math.sin(S.t * 17) * .7; // back and forth: above 0 you are winning
function drawTugKid(k, t) {
  const S = G.swap, q = tugPull(S); if (S.t < TUG_T) return drawPerson(ctx, posed(k.look, 'pull'), k.x - (S.ux || 0) * q, k.y - (S.uy || 0) * q, t * 1.4, k.face, .92, true, (c, fl, back, st, A) => { S.h2 = [k.x - (S.ux || 0) * q + (A.hand[0] + A.other[0]) * .46, k.y - (S.uy || 0) * q + (A.hand[1] + A.other[1]) * .46]; });
  if (!S.bare) return drawPerson(ctx, k.look, k.x, k.y, t, k.face, .92, false); const a = S.t - TUG_T, hop = a < .35 ? 0 : Math.abs(Math.sin(a * 6.5)) * 5; drawPerson(ctx, posed(S.bare, a < .35 ? 'gasp' : 'cheer'), k.x, k.y - hop, t, k.face, .92, false); // hops up and down for it
}
function drawTugThief(p, t) {
  const S = G.swap, q = tugPull(S); if (S.t < TUG_T || !S.worn) return drawPerson(ctx, posed(G.ch.look, 'pull'), p.x - (S.ux || 0) * q, p.y - (S.uy || 0) * q, t, p.face, 1.12, false, (c, fl, back, st, A) => { S.h1 = [p.x - (S.ux || 0) * q + (A.hand[0] + A.other[0]) * .56, p.y - (S.uy || 0) * q + (A.hand[1] + A.other[1]) * .56]; });
  const lk = S.t < WEAR_T ? G.ch.look : S.t < CAP_T ? S.half : S.worn, up = S.t < WEAR_T || (S.t > CAP_T - .28 && S.t < CAP_T + .22); drawPerson(ctx, up ? posed(lk, 'cheer') : lk, p.x, p.y, t, 1.571, 1.12, false);
}
function drawTugCloth(p, t) { // the hoodie: stretched between two pairs of hands, then swung round your shoulders
  const S = G.swap, k = S.k, col = k.look.shirt, c = ctx, q = tugPull(S); c.save(); c.lineJoin = c.lineCap = 'round';
  if (S.t < TUG_T && S.h1 && S.h2) { // from hands to hands: where they are is noted while the two are drawn
    const [x1, y1] = S.h1, [x2, y2] = S.h2, mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 4 - Math.abs(q) * 1.4, w = 5.6 - Math.abs(q) * .5, fl = Math.sin(t * 21) * 1.3;
    for (const [a, l] of [[-.55, 9], [.5, 10]]) { const X = mx + (x2 - x1) * a * .34, Y = my + 3; c.strokeStyle = '#07070c'; c.lineWidth = 6; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + fl, Y + l * .6, X + fl * 2 - a * 4, Y + l); c.stroke(); c.strokeStyle = shd(col, -.18); c.lineWidth = 4.6; c.stroke(); } // loose sleeves
    c.beginPath(); c.moveTo(x1, y1 - 3); c.quadraticCurveTo(mx, my - w - fl * .5, x2, y2 - 3); c.lineTo(x2, y2 + 3); c.quadraticCurveTo(mx, my + w + 3 + fl, x1, y1 + 3); c.closePath(); fs(c, lg(c, 0, my - 7, 0, my + 8, shd(col, .16), col, shd(col, -.4)), '#07070c', .9);
    c.strokeStyle = shd(col, -.42); c.lineWidth = .8; for (const j of [-1.4, 1.8]) { c.beginPath(); c.moveTo(x1, y1 + j * .5); c.quadraticCurveTo(mx, my + j * 1.6, x2, y2 + j * .5); c.stroke(); } // pulled tight
  } else if (S.t < WEAR_T) {
    const a = (S.t - TUG_T) / (WEAR_T - TUG_T), e = a * a * (3 - 2 * a), x = p.x + Math.cos(e * 4.4 - .4) * 17 * (1 - e * .7), y = p.y - 62 + e * 22 + Math.sin(e * 6.3) * 5, s = 1 + .2 * Math.sin(a * 9); c.translate(x, y); c.rotate(Math.sin(e * 6.3) * .9); c.scale(s, 1);
    c.beginPath(); c.moveTo(-9, -6); c.quadraticCurveTo(0, -9, 9, -6); c.lineTo(15, 5); c.lineTo(10, 8); c.lineTo(8, 2); c.lineTo(8, 13); c.quadraticCurveTo(0, 15.5, -8, 13); c.lineTo(-8, 2); c.lineTo(-10, 8); c.lineTo(-15, 5); c.closePath(); fs(c, lg(c, -10, 0, 10, 0, shd(col, .15), col, shd(col, -.38)), '#07070c', .9);
  }
  c.restore();
}
