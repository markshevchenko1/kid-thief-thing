// ===== FOLK: the grown-ups who belong to each place =====
// They stroll about and stop to look around, and never block the way. They only matter when you steal right next to them: see witness.js.
// (The guards of a place are in THEMES[..].guard and watch you all the time.)
const FOLK_N = 4;
const GREY = '#a9a9ad';
const FOLK = {
  park: [
    { n: 'Jogger', spd: 92, look: { hat: 'phones', hatC: '#984f44', short: 1, shorts: 1, shirt: '#3b80a0', pants: '#2b3134', shoe: '#b4593c', hs: 'pony' } },
    { n: 'Gardener', hold: 'can', look: { hat: 'sunhat', hatC: '#466e52', shirt: '#6a824e', apron: '#4e5c3f', pants: '#544641', glove: '#a88c38' } },
    { n: 'Grandpa', spd: 30, hold: 'cane', look: { hat: 'cap', hatC: '#585858', hair: GREY, stache: 1, jacket: '#675b57', shirt: '#bcb190', pants: '#4e4e4e', glasses: 1 } },
    { n: 'Mum', hold: 'icecream', look: { hat: 'sunhat', hatC: '#ba3e68', hs: 'long', shirt: '#ba9c3e', dress: '#ba9c3e', short: 1, pants: '#ba9c3e', shorts: 1 } },
    { n: 'Dad', hold: 'coffee', look: { shirt: '#a94846', stripe: '#b2b2b2', short: 1, shorts: 1, pants: '#495077', shades: 1 } },
    { n: 'Painter', hold: 'book', look: { hat: 'beret', hatC: '#655285', scarf: '#c16245', shirt: '#a2aaaf', pants: '#424b4f', hs: 'bun' } },
  ],
  school: [
    { n: 'Principal', spd: 40, hold: 'clip', look: { jacket: '#303844', shirt: '#b2b2b2', tie: '#7d3f3f', pants: '#303844', glasses: 1, hair: GREY, hs: 'short', stache: 1, shoe: '#332720' } },
    { n: 'Teacher', hold: 'book', look: { jacket: '#63715c', shirt: '#d5c781', pants: '#51433e', lanyard: '#3d678d', hs: 'bun', glasses: 1 } },
    { n: 'Teacher', hold: 'coffee', look: { shirt: '#b14a6c', dress: '#574b68', pants: '#574b68', shorts: 1, lanyard: '#a48e37', hs: 'long' } },
    { n: 'Teacher', hold: 'papers', look: { shirt: '#5c94c1', tie: '#3c4347', pants: '#424b4f', lanyard: '#954442', hs: 'short', cuff: '#b2b2b2' } },
    { n: 'Coach', spd: 70, look: { hat: 'cap', hatC: '#954442', shirt: '#b2b2b2', stripe: '#954442', short: 1, shorts: 1, pants: '#2b3134', lanyard: '#2b3134', shoe: '#b2b2b2' } },
    { n: 'Janitor', hold: 'mop', look: { hat: 'cap', hatC: '#4c575c', shirt: '#626d72', pants: '#4c575c', apron: '#4c575c', stache: 1, glove: '#a88c38' } },
  ],
  pool: [
    { n: 'Swimmer', swims: 1, look: { hat: 'swimcap', hatC: '#954442', shirt: '#345479', short: 1, shorts: 1, pants: '#345479', shoe: '', barefoot: 1 } },
    { n: 'Swimmer', swims: 1, look: { hat: 'swimcap', hatC: '#a48e37', bare: 1, short: 1, shorts: 1, pants: '#984f44', barefoot: 1, shades: 1 } },
    { n: 'Sunbather', spd: 34, hold: 'drink', look: { hat: 'sunhat', hatC: '#3b80a0', shades: 1, shirt: '#c55083', short: 1, shorts: 1, pants: '#c55083', hs: 'long', barefoot: 1 } },
    { n: 'Dad', hold: 'ring', look: { bare: 1, body: 'fat', short: 1, shorts: 1, pants: '#486d4a', barefoot: 1, stache: 1 } },
    { n: 'Mum', hold: 'towel', look: { shirt: '#754d7c', short: 1, shorts: 1, pants: '#754d7c', hs: 'bun', barefoot: 1 } },
    { n: 'Swimmer', swims: 1, look: { hat: 'swimcap', hatC: '#655285', shirt: '#21645d', short: 1, shorts: 1, pants: '#21645d', barefoot: 1 } },
  ],
  mall: [
    { n: 'Shopper', hold: 'bag', look: { shirt: '#b14a6c', dress: '#70304c', shorts: 1, pants: '#70304c', hs: 'long', shades: 1 } },
    { n: 'Shopper', hold: 'bags', look: { jacket: '#8f7959', shirt: '#b2b2b2', pants: '#434350', scarf: '#655285', hs: 'bun' } },
    { n: 'Teen', hold: 'phone', look: { hat: 'phones', hatC: '#5e3eb9', shirt: '#2b3134', pants: '#556066', backpack: '#b4593c', hs: 'spiky', shoe: '#b2b2b2' } },
    { n: 'Teen', hold: 'drink', look: { hat: 'cap', hatC: '#a48e37', shirt: '#407f87', short: 1, pants: '#3c4347', hs: 'pony' } },
    { n: 'Shopper', hold: 'bag', look: { shirt: '#545c84', jacket: '#3c4347', pants: '#2b3134', glasses: 1, stache: 1 } },
    { n: 'Granny', spd: 30, hold: 'bag', look: { hair: GREY, hs: 'bun', scarf: '#ab5353', shirt: '#816ea4', dress: '#655285', shorts: 1, pants: '#655285', glasses: 1 } },
  ],
  market: [
    { n: 'Shopper', hold: 'basket', look: { shirt: '#b9873e', short: 1, pants: '#51433e', hs: 'long' } },
    { n: 'Shopper', hold: 'basket', look: { jacket: '#556066', shirt: '#a2aaaf', pants: '#3c4347', hs: 'short', glasses: 1 } },
    { n: 'Stocker', hold: 'crate', look: { hat: 'cap', hatC: '#3a6a4f', shirt: '#b2b2b2', short: 1, apron: '#3a6a4f', pants: '#333333' } },
    { n: 'Butcher', spd: 36, look: { hat: 'visor', shirt: '#b2b2b2', apron: '#954442', pants: '#333333', body: 'fat', stache: 1, short: 1 } },
    { n: 'Granny', spd: 30, hold: 'bag', look: { hair: GREY, hs: 'bun', scarf: '#59835b', shirt: '#c4738f', dress: '#675b57', shorts: 1, pants: '#675b57', glasses: 1 } },
    { n: 'Dad', hold: 'basket', look: { shirt: '#407aa9', stripe: '#345479', short: 1, pants: '#424b4f', hat: 'cap', hatC: '#2b3134' } },
  ],
  library: [
    { n: 'Professor', spd: 34, hold: 'book', look: { jacket: '#5a4b46', shirt: '#bcb190', tie: '#385a3a', pants: '#453835', glasses: 1, hair: GREY, stache: 1 } },
    { n: 'Student', hold: 'books', look: { hat: 'phones', hatC: '#a94846', shirt: '#5e6793', pants: '#3c4347', backpack: '#396e69', hs: 'pony' } },
    { n: 'Student', hold: 'book', look: { shirt: '#c59751', jacket: '#51433e', pants: '#2b3134', backpack: '#545c84', hs: 'afro', glasses: 1 } },
    { n: 'Reader', hold: 'book', look: { shirt: '#74a076', dress: '#4b613b', shorts: 1, pants: '#4b613b', scarf: '#cabf5f', hs: 'long', glasses: 1 } },
    { n: 'Writer', hold: 'coffee', look: { hat: 'beret', hatC: '#2b3134', shirt: '#2b3134', scarf: '#753636', pants: '#414141', hs: 'short' } },
    { n: 'Granny', spd: 28, hold: 'book', look: { hair: GREY, hs: 'bun', shirt: '#9968a2', dress: '#643970', shorts: 1, pants: '#643970', glasses: 1 } },
  ],
  office: [
    { n: 'Boss', spd: 44, hold: 'case', look: { jacket: '#262b32', shirt: '#b2b2b2', tie: '#7d3f3f', pants: '#262b32', hair: GREY, body: 'fat', stache: 1, shoe: '#141414' } },
    { n: 'Worker', hold: 'coffee', look: { jacket: '#444a52', shirt: '#84afce', tie: '#345479', pants: '#3a414b', lanyard: '#a94846', hs: 'short', glasses: 1 } },
    { n: 'Worker', hold: 'papers', look: { jacket: '#5b3f4c', shirt: '#b2b2b2', dress: '#5b3f4c', shorts: 1, pants: '#5b3f4c', hs: 'bun', lanyard: '#3b80a0' } },
    { n: 'Worker', hold: 'phone', look: { shirt: '#b2b2b2', tie: '#385a3a', pants: '#2b3134', cuff: '#919ca1', lanyard: '#a48e37', hs: 'spiky' } },
    { n: 'IT', hold: 'laptop', look: { hat: 'phones', hatC: '#141414', shirt: '#3c4347', pants: '#424b4f', lanyard: '#59835b', hs: 'afro', glasses: 1, shoe: '#b2b2b2' } },
    { n: 'Intern', spd: 74, hold: 'coffees', look: { shirt: '#70a0c8', tie: '#b14a6c', pants: '#4c575c', lanyard: '#754d7c', hs: 'pony' } },
  ],
  cinema: [
    { n: 'Moviegoer', hold: 'popcorn', look: { shirt: '#a88c38', short: 1, pants: '#3c4347', shades3d: 1, hs: 'short' } },
    { n: 'Moviegoer', hold: 'drink', look: { shirt: '#a94846', jacket: '#2b3134', pants: '#424b4f', hs: 'long' } },
    { n: 'Moviegoer', hold: 'popcorn', look: { shirt: '#655285', dress: '#46396b', shorts: 1, pants: '#46396b', hs: 'pony', shades3d: 1 } },
    { n: 'Moviegoer', hold: 'ticket', look: { hat: 'cap', hatC: '#396e69', shirt: '#396e69', stripe: '#b2b2b2', short: 1, pants: '#2b3134', body: 'fat' } },
    { n: 'Critic', spd: 34, hold: 'clip', look: { hat: 'beret', hatC: '#141414', jacket: '#382c2a', shirt: '#b2b2b2', scarf: '#a48e37', pants: '#232323', glasses: 1, stache: 1 } },
    { n: 'Moviegoer', hold: 'drink', look: { shirt: '#428fb1', pants: '#51433e', backpack: '#b4593c', hs: 'afro' } },
  ],
  station: [
    { n: 'Commuter', spd: 66, hold: 'case', look: { jacket: '#3c4347', shirt: '#b2b2b2', tie: '#345479', pants: '#2b3134', hs: 'short', shoe: '#141414' } },
    { n: 'Commuter', spd: 62, hold: 'coffee', look: { jacket: '#544641', shirt: '#d4c07e', pants: '#382c2a', scarf: '#7d3f3f', hs: 'bun' } },
    { n: 'Tourist', hold: 'map', look: { hat: 'sunhat', hatC: '#3b80a0', shirt: '#c16245', short: 1, shorts: 1, pants: '#675b57', backpack: '#486d4a', shades: 1 } },
    { n: 'Backpacker', hold: 'phone', look: { hat: 'beanie', hatC: '#8e5a2f', pom: '#b2b2b2', shirt: '#4b613b', pants: '#424b4f', backpack: '#545c84', hs: 'long' } },
    { n: 'Granny', spd: 28, hold: 'roller', look: { hair: GREY, hs: 'bun', scarf: '#754d7c', jacket: '#675b57', shirt: '#c4738f', pants: '#51433e', glasses: 1 } },
    { n: 'Musician', spd: 40, hold: 'guitar', look: { hat: 'beret', hatC: '#51433e', shirt: '#a2aaaf', jacket: '#453835', pants: '#2b3134', stache: 1, hs: 'long' } },
  ],
  museum: [
    { n: 'Tourist', hold: 'camera', look: { hat: 'sunhat', hatC: '#954442', shirt: '#49919b', short: 1, shorts: 1, pants: '#675b57', backpack: '#957832' } },
    { n: 'Artist', hold: 'book', look: { hat: 'beret', hatC: '#753636', shirt: '#2b3134', stripe: '#b2b2b2', scarf: '#ba9c3e', pants: '#232323', hs: 'long' } },
    { n: 'Guide', spd: 40, hold: 'clip', look: { jacket: '#4c2e34', shirt: '#b2b2b2', tie: '#817148', pants: '#2c2a26', lanyard: '#817148', hs: 'bun' } },
    { n: 'Professor', spd: 32, hold: 'cane', look: { jacket: '#534b3d', shirt: '#bcb190', tie: '#4c2e34', pants: '#453835', hair: GREY, glasses: 1, stache: 1 } },
    { n: 'Tourist', hold: 'camera', look: { hat: 'cap', hatC: '#3d678d', shirt: '#cabf5f', short: 1, pants: '#4c575c', body: 'fat', shades: 1 } },
    { n: 'Art lover', hold: 'phone', look: { shirt: '#9968a2', dress: '#533267', shorts: 1, pants: '#533267', hs: 'pony', glasses: 1 } },
  ],
  fair: [
    { n: 'Visitor', hold: 'balloon', look: { hat: 'party', hatC: '#5e3eb9', shirt: '#a88c38', short: 1, pants: '#424b4f', hs: 'short' } },
    { n: 'Visitor', hold: 'cotton', look: { shirt: '#b14a6c', dress: '#a04362', shorts: 1, pants: '#a04362', hs: 'pony' } },
    { n: 'Visitor', hold: 'teddy', look: { hat: 'cap', hatC: '#954442', shirt: '#407aa9', short: 1, shorts: 1, pants: '#3c4347', body: 'fat' } },
    { n: 'Balloon seller', spd: 34, hold: 'balloons', look: { hat: 'tophat', shirt: '#b2b2b2', stripe: '#954442', vest: '#954442', pants: '#2b3134', stache: 1 } },
    { n: 'Visitor', hold: 'icecream', look: { hat: 'sunhat', hatC: '#407f87', shirt: '#819e5f', short: 1, pants: '#544641', hs: 'long', shades: 1 } },
    { n: 'Visitor', hold: 'drink', look: { hat: 'party', hatC: '#b4593c', shirt: '#655285', pants: '#2b3134', hs: 'afro' } },
  ],
  airport: [
    { n: 'Pilot', spd: 58, hold: 'roller', look: { hat: 'police', hatC: '#acacac', jacket: '#272e3e', shirt: '#b2b2b2', tie: '#141414', epaul: '#a48e37', cuff: '#a48e37', pants: '#272e3e', shades: 1, shoe: '#141414', hs: 'short' } },
    { n: 'Flight attendant', spd: 56, hold: 'roller', look: { jacket: '#272e3e', shirt: '#b2b2b2', scarf: '#954442', dress: '#272e3e', shorts: 1, pants: '#272e3e', hs: 'bun', shoe: '#141414' } },
    { n: 'Business traveller', spd: 64, hold: 'roller', look: { jacket: '#45494f', shirt: '#84afce', tie: '#64419e', pants: '#3c4149', glasses: 1, hs: 'short', shoe: '#141414' } },
    { n: 'Business traveller', hold: 'phone', look: { jacket: '#181c24', shirt: '#b2b2b2', dress: '#181c24', shorts: 1, pants: '#181c24', hs: 'long', shoe: '#141414', cuff: '#b2b2b2' } },
    { n: 'Tourist', hold: 'map', look: { hat: 'sunhat', hatC: '#b4593c', shirt: '#ba9c3e', stripe: '#b4593c', short: 1, shorts: 1, pants: '#675b57', backpack: '#396e69', shades: 1 } },
    { n: 'Traveller', hold: 'roller', look: { hat: 'phones', hatC: '#a04362', shirt: '#619590', jacket: '#4c575c', pants: '#2b3134', backpack: '#655285', hs: 'pony' } },
  ],
};

function folkSetup() {
  G.folk = []; if (G.tut) return;
  const cast = (FOLK[G.map.theme] || []).slice().sort(() => Math.random() - .5).slice(0, FOLK_N), p = G.p;
  const spots = G.wps.filter(w => dist(w.x, w.y, p.x, p.y) > 110 && G.kids.every(k => dist(k.x, k.y, w.x, w.y) > 34) && dist(w.x, w.y, G.van.x, G.van.y) > 70 && dist(w.x, w.y, G.door.x, G.door.y) > 70).sort(() => Math.random() - .5);
  cast.forEach((C, i) => {
    const s = spots[i]; if (!s) return; const skin = pick(SKINS);
    const look = Object.assign({ skin, hair: pick(HAIRS), hs: pick(['short', 'short', 'long', 'bun']), pants: '#2f3a42', calm: true, holding: !!C.hold && !['case', 'bag', 'bags', 'basket', 'cane', 'roller', 'camera', 'ring', 'guitar', 'can'].includes(C.hold) }, C.look); if (look.bare) look.shirt = skin; if (look.barefoot) look.shoe = skin;
    G.folk.push({ n: C.n, vo: folkVoice(C), x: s.x, y: s.y, face: rnd(0, 6.28), want: rnd(0, 6.28), look, hold: C.hold, spd: (C.spd || 48) * rnd(.9, 1.1), swims: !!C.swims, path: [], wait: rnd(0, 4), moving: false, ph: rnd(0, 10), v: Math.floor(rnd(0, 99)) });
  });
}
function folkTarget(f) { // somewhere to stroll to: not on top of a kid, a hiding spot or the doors
  for (let i = 0; i < 8; i++) {
    const w = pick(G.wps), [x, y] = Math.random() < .5 ? randomFloorNear(f.x, f.y, 150) : [w.x, w.y];
    if (f.swims && Math.random() < .6) { const wt = []; for (let ty = 1; ty < MH - 1; ty++) for (let tx = 1; tx < MW - 1; tx++) if (G.grid[ty][tx] === 'W') wt.push([tx * TILE + 16, ty * TILE + 16]); if (wt.length) return pick(wt); }
    if (G.kids.some(k => dist(k.x, k.y, x, y) < 36) || G.hides.some(h => dist(h.x, h.y, x, y) < 40) || dist(x, y, G.van.x, G.van.y) < 60 || dist(x, y, G.door.x, G.door.y) < 60 || G.folk.some(o => o !== f && dist(o.x, o.y, x, y) < 30)) continue;
    return [x, y];
  }
  return null;
}
function folkUpdate(dt) {
  const p = G.p; if (!G.folk) return;
  for (const f of G.folk) {
    if (f.say && (f.say.t -= dt) <= 0) f.say = null; if (f.wit) { witUpdate(f, dt); continue; }
    const d = dist(f.x, f.y, p.x, p.y), cop = G.cops.find(c => c.state === 'chase' && dist(c.x, c.y, f.x, f.y) < 120);
    if ((cop || (G.hot && d < 130)) && !f.swim) { if (!(f.stare > 0) && !(f.calm > 0)) folkGasp(f, cop || p); f.stare = 1.2; f.calm = 5; } // a chase runs past: stop and stare
    f.gaspT = Math.max(0, (f.gaspT || 0) - dt); if (!(f.stare > 0)) f.calm = Math.max(0, (f.calm || 0) - dt);
    if (f.drop && !(f.stare > 0) && (f.dropT -= dt) <= 0) { f.hold = f.drop.k; f.drop = null; } // calm again: pick it up
    if (f.stare > 0) { f.stare -= dt; if (f.gaspT > .35) moveEnt(f, f.jx * 75 * dt, f.jy * 75 * dt, 8); f.moving = false; const o = cop && d > 130 ? cop : p; f.face = lerpA(f.face, Math.atan2(o.y - f.y, o.x - f.x), dt * 8); continue; }
    if (f.path.length) {
      const [tx, ty] = f.path[0], q = dist(tx, ty, f.x, f.y), sp = f.spd * (f.swim ? .7 : 1);
      if (q < 3) f.path.shift(); else { const s = Math.min(q, sp * dt); f.x += (tx - f.x) / q * s; f.y += (ty - f.y) / q * s; f.face = lerpA(f.face, Math.atan2(ty - f.y, tx - f.x), dt * 9); }
      f.moving = f.path.length > 0; if (!f.moving) { f.wait = f.swim ? rnd(.3, 1.5) : rnd(2, 7); f.want = f.face + rnd(-1.5, 1.5); f.lookT = rnd(1, 3); }
    } else {
      f.moving = false; f.wait -= dt; f.face = lerpA(f.face, f.want, dt * 4);
      if ((f.lookT -= dt) <= 0) { f.lookT = rnd(1.2, 3.5); f.want = Math.random() < .3 && d < 200 ? Math.atan2(p.y - f.y, p.x - f.x) : f.face + rnd(-1.6, 1.6); } // look around
      if (f.wait <= 0) { const t = folkTarget(f); f.wait = 1; if (t) { G.waterOK = f.swims && POOL(); try { f.path = astar(f.x, f.y, t[0], t[1]) || []; } finally { G.waterOK = false; } } }
    }
    f.swim = f.swims && waterAt(f.x, f.y);
  }
}
const DROPS = { bag: 1, bags: 1, case: 1, coffee: 1, coffees: 1, drink: 1, popcorn: 1, book: 1, books: 1, clip: 1, papers: 1, phone: 1, ticket: 1, icecream: 1, cotton: 1, teddy: 1, basket: 1, crate: 1, can: 1, towel: 1, map: 1 };
function folkGasp(f, o) { // jump back, arms up, and maybe drop whatever they were holding. 
  const d = dist(f.x, f.y, o.x, o.y) || 1; f.jx = (f.x - o.x) / d; f.jy = (f.y - o.y) / d; f.gaspT = .75; f.path = [];
  if (!f.gaspLook) f.gaspLook = Object.assign({}, f.look, { cheer: true, gasp: true });
  if (dist(o.x, o.y, G.p.x, G.p.y) < 1 || Math.random() < .6) SFX.gasp();
  if (f.hold && DROPS[f.hold] && Math.random() < .5) { f.drop = { k: f.hold, x: f.x + (Math.cos(f.face) < 0 ? -11 : 11), y: f.y + 3 }; f.dropT = 1.4; f.hold = null; }
}
function drawDrops() { // things people dropped, lying on the floor
  for (const f of G.folk || []) if (f.drop && onScreen(f.drop.x, f.drop.y, 20)) { ctx.save(); ctx.translate(f.drop.x, f.drop.y); ctx.rotate(1.25); folkItem(ctx, f.drop.k, 1, false, 0, 0, f.v, { hand: [0, 0], other: [-6, 0] }); ctx.restore(); }
}
function drawFolk(f) {
  const t = G.t + f.ph, c = ctx, g = f.gaspT > 0, wp = witPose(f), look = g ? f.gaspLook : wp ? posed(f.look, wp) : f.look, hop = g ? Math.sin(clamp((.75 - f.gaspT) / .35, 0, 1) * Math.PI) * 9 : 0;
  if (g) { c.save(); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.lineCap = 'round'; for (const a of [-.55, 0, .55]) { const x = f.x + Math.sin(a) * 15, y = f.y - 70 - hop - Math.cos(a) * 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * 7, y - Math.cos(a) * 7); c.stroke(); } c.restore(); }
  swimDraw(f, () => drawActor(f, look, f.x, f.y - hop, t, f.face, 1.12, f.moving, (cc, fl, back, st, A) => { if (f.look.shades3d && !back) { const ex = A.head[0] + Math.cos(f.face) * 2.4, w = 2.1 + 2.1 * Math.abs(Math.sin(f.face)), y = A.head[1] - 1.3; cc.fillStyle = '#c9cbd2'; rr(cc, ex - w, y, w * 2, 2.2, .6); cc.fill(); cc.fillStyle = '#8a2a2c'; cc.fillRect(ex - w + .5, y + .5, w - .8, 1.2); cc.fillStyle = '#2b6a8a'; cc.fillRect(ex + .3, y + .5, w - .8, 1.2); } if (wp === 'call') { if (Math.cos(f.face) > -.2) earPhone(cc, A); } else if (!f.swim) folkItem(cc, wp === 'holding' ? 'phone' : f.hold, fl, back, st, t, f.v, A); }, (f.hold || '') + (g ? 'g' : '') + (wp || '')));
}
// what they carry, drawn at the hand on the side they face
function folkItem(c, k, fl, back, st, t, v, A) {
  if (!k) return; const [hx, hy] = A.hand, [ox, oy] = A.other, mx = (hx + ox) / 2 + fl, col = ['#7d3049', '#4d3a75', '#1f5f57', '#8a5e22', '#2d5a80'][v % 5]; // mx = between both hands
  c.save(); c.lineJoin = c.lineCap = 'round';
  const bag = (x, y, col, s = 1) => { c.strokeStyle = OL; c.lineWidth = 1; c.beginPath(); c.arc(x, y - 3.6 * s, 2.2 * s, Math.PI, 0); c.stroke(); rr(c, x - 3.6 * s, y - 3.6 * s, 7.2 * s, 7.4 * s, 1); fs(c, col, OL, 1.1); c.fillStyle = '#ffffff80'; c.fillRect(x - 2.2 * s, y - 1.4 * s, 4.4 * s, 1.2 * s); };
  const cup = (x, y, col) => { c.beginPath(); c.moveTo(x - 2.3, y - 3.4); c.lineTo(x + 2.3, y - 3.4); c.lineTo(x + 1.7, y + 2.6); c.lineTo(x - 1.7, y + 2.6); c.closePath(); fs(c, col, OL, 1); c.fillStyle = '#fff'; c.fillRect(x - 2.6, y - 4.4, 5.2, 1.4); };
  const balloon = (x, y, col, sw) => { c.strokeStyle = '#00000080'; c.lineWidth = .7; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(hx + sw, y + 14, x, y + 6); c.stroke(); ell(c, x, y, 5, 6.2); fs(c, col, OL, 1.2); c.fillStyle = '#ffffffa0'; ell(c, x - 1.6, y - 2.2, 1.2, 2); c.fill(); };
  switch (k) {
    case 'bag': bag(hx, hy + 5.4, col); break;
    case 'bags': bag(hx, hy + 5.4, col); bag(ox, oy + 5.6, '#61583b', .9); break;
    case 'case': c.strokeStyle = OL; c.lineWidth = 1.2; c.strokeRect(hx - 1.6, hy + .6, 3.2, 2); rr(c, hx - 5, hy + 2.4, 10, 7, 1.2); fs(c, '#51433e', OL, 1.2); c.fillStyle = '#a48e37'; c.fillRect(hx - .9, hy + 2.6, 1.8, 1.6); break;
    case 'coffee': cup(hx, hy - 1.4, '#675b57'); break;
    case 'coffees': rr(c, hx - 5.4, hy - .4, 10.8, 2.4, 1); fs(c, '#917d5f', OL, 1); cup(hx - 2.7, hy - 3, '#675b57'); cup(hx + 2.7, hy - 3, '#675b57'); break;
    case 'drink': cup(hx, hy - 1.4, '#954442'); c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx + .6, hy - 5); c.lineTo(hx + 2, hy - 8.4); c.stroke(); break;
    case 'popcorn': for (let i = 0; i < 5; i++) { circ(c, hx - 2.4 + i * 1.2, hy - 5 - (i % 2) * 1.2, 1.5); fs(c, '#cdbd68', OL, .6); } c.beginPath(); c.moveTo(hx - 3.4, hy - 4.4); c.lineTo(hx + 3.4, hy - 4.4); c.lineTo(hx + 2.4, hy + 2.6); c.lineTo(hx - 2.4, hy + 2.6); c.closePath(); fs(c, '#fff', OL, 1); c.fillStyle = '#954442'; c.fillRect(hx - 2.2, hy - 3.8, 1.3, 6); c.fillRect(hx + .8, hy - 3.8, 1.3, 6); break;
    case 'book': if (back) break; rr(c, hx - 4, hy - 4.6, 7.4, 8.6, 1); fs(c, col, OL, 1.1); c.fillStyle = '#d7ca87'; c.fillRect(hx - 2.8, hy - 3.6, 1, 6.6); c.fillStyle = '#ffffffb0'; c.fillRect(hx - .6, hy - 2.6, 2.6, 1); break;
    case 'books': if (back) break; for (let i = 0; i < 3; i++) { rr(c, mx - 4.6 + i * .5, hy - 3 - i * 2.6, 9, 2.6, .7); fs(c, ['#954442', '#3d678d', '#ac973b'][i], OL, .9); } break;
    case 'clip': if (back) break; rr(c, hx - 4, hy - 5.4, 7.6, 9.6, 1); fs(c, '#766a65', OL, 1.1); c.fillStyle = '#fff'; c.fillRect(hx - 3, hy - 3.8, 5.6, 7.2); c.fillStyle = '#6e7a80'; c.fillRect(hx - 1.6, hy - 6, 2.8, 1.6); c.fillStyle = '#0005'; for (let i = 0; i < 3; i++) c.fillRect(hx - 2.2, hy - 2.6 + i * 2, 4, .6); break;
    case 'papers': if (back) break; for (let i = 0; i < 3; i++) { c.save(); c.translate(mx, hy - 1.6); c.rotate((i - 1) * .16); c.fillStyle = '#fff'; c.fillRect(-4, -4.6, 8, 9.4); c.strokeStyle = '#0004'; c.lineWidth = .6; c.strokeRect(-4, -4.6, 8, 9.4); c.restore(); } break;
    case 'laptop': if (back) break; rr(c, mx - 5.6, hy - 4.6, 11.2, 7.6, 1.2); fs(c, '#919ca1', OL, 1.1); c.fillStyle = '#6e7a80'; circ(c, mx, hy - .8, 1.2); c.fill(); break;
    case 'phone': rr(c, hx - 1.7, hy - 5.4, 3.4, 6, .8); fs(c, '#2b3134', OL, .9); c.fillStyle = '#51a1c5'; c.fillRect(hx - 1, hy - 4.6, 2, 3.8); break;
    case 'camera': if (back) break; c.strokeStyle = '#2b3134'; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -45); c.lineTo(0, -37); c.lineTo(3, -45); c.stroke(); c.translate(0, -26); rr(c, -4.2, -13.6, 8.4, 5.6, 1.2); fs(c, '#3c4347', OL, 1); circ(c, 0, -10.8, 2); fs(c, '#5c94c1', OL, .8); c.fillStyle = '#a48e37'; c.fillRect(2, -13, 1.4, 1); break;
    case 'map': if (back) break; c.save(); c.translate(mx, hy - 1.6); c.fillStyle = '#cebf7e'; c.fillRect(-6, -4.4, 12, 8.4); c.strokeStyle = OL; c.lineWidth = .9; c.strokeRect(-6, -4.4, 12, 8.4); c.strokeStyle = '#0003'; c.beginPath(); c.moveTo(-2, -4.4); c.lineTo(-2, 4); c.moveTo(2, -4.4); c.lineTo(2, 4); c.stroke(); c.strokeStyle = '#954442'; c.lineWidth = .9; c.beginPath(); c.moveTo(-4.4, 2); c.lineTo(-1, -1.4); c.lineTo(1.6, .6); c.lineTo(4.2, -2.4); c.stroke(); c.restore(); break;
    case 'ticket': rr(c, hx - 3.4, hy - 2.4, 6.8, 3.4, .6); fs(c, '#a88c38', OL, .9); break;
    case 'icecream': c.beginPath(); c.moveTo(hx - 2.2, hy - 3); c.lineTo(hx + 2.2, hy - 3); c.lineTo(hx, hy + 3.4); c.closePath(); fs(c, '#9b7143', OL, 1); circ(c, hx, hy - 4.8, 2.8); fs(c, ['#c06268', '#bea156', '#74a076'][v % 3], OL, 1); break;
    case 'cotton': c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(hx, hy + 2); c.lineTo(hx, hy - 4); c.stroke(); for (const [a, b, r] of [[0, -8, 4.4], [-2.6, -6, 3], [2.6, -6.4, 3]]) { circ(c, hx + a, hy + b, r); fs(c, '#ca5f8c', OL, 1); } c.fillStyle = '#d2779a'; circ(c, hx - 1, hy - 9, 1.6); c.fill(); break;
    case 'teddy': circ(c, hx - 2.6, hy - 5.4, 1.5); fs(c, '#715c47', OL, .8); circ(c, hx + 2.6, hy - 5.4, 1.5); fs(c, '#715c47', OL, .8); circ(c, hx, hy + 1.8, 3.6); fs(c, '#7d6651', OL, 1); circ(c, hx, hy - 3, 3.2); fs(c, '#7d6651', OL, 1); c.fillStyle = OL; circ(c, hx - 1.1, hy - 3.4, .5); c.fill(); circ(c, hx + 1.1, hy - 3.4, .5); c.fill(); break;
    case 'balloon': balloon(hx + fl * 3 + Math.sin(t * 1.7) * 2, -66 + Math.sin(t * 2.3), col, Math.sin(t * 1.7) * 3); break;
    case 'balloons': ['#a94846', '#a48e37', '#407aa9', '#59835b'].forEach((q, i) => balloon(hx + fl * 2 + (i - 1.5) * 6 + Math.sin(t * 1.5 + i) * 2, -66 - (i % 2) * 5 + Math.sin(t * 2 + i), q, (i - 1.5) * 2)); break;
    case 'basket': c.strokeStyle = OL; c.lineWidth = 1.2; c.beginPath(); c.arc(hx, hy + 2.4, 3.6, Math.PI, 0); c.stroke(); circ(c, hx - 1.6, hy + 2.4, 1.6); fs(c, '#954442', OL, .6); circ(c, hx + 1.4, hy + 2, 1.6); fs(c, '#61774a', OL, .6); rr(c, hx - 4.6, hy + 2.6, 9.2, 5.4, 1.2); fs(c, '#954442', OL, 1.1); c.fillStyle = '#0003'; for (let i = 0; i < 3; i++) c.fillRect(hx - 3 + i * 2.6, hy + 3.6, .8, 3.4); break;
    case 'crate': if (back) break; rr(c, mx - 6, hy - 4.4, 12, 8, 1); fs(c, '#8b7153', OL, 1.1); c.fillStyle = '#584835'; c.fillRect(mx - 6, hy - .8, 12, .9); for (let i = 0; i < 3; i++) { circ(c, mx - 3.4 + i * 3.4, hy - 5, 1.8); fs(c, ['#954442', '#956d32', '#7c8045'][i], OL, .7); } break;
    case 'roller': { const rx = -fl * 12 - st * .8; c.strokeStyle = OL; c.lineWidth = 2.2; c.beginPath(); c.moveTo(ox, oy); c.lineTo(rx, -14); c.lineTo(rx, -11); c.stroke(); c.strokeStyle = '#9099a2'; c.lineWidth = 1; c.stroke(); rr(c, rx - 4, -12, 8, 10.4, 1.8); fs(c, col, OL, 1.2); c.fillStyle = '#0003'; c.fillRect(rx - 1.6, -11, .9, 8.4); c.fillRect(rx + .8, -11, .9, 8.4); c.fillStyle = '#222'; circ(c, rx - 2.6, -1, 1.1); c.fill(); circ(c, rx + 2.6, -1, 1.1); c.fill(); break; }
    case 'cane': c.strokeStyle = OL; c.lineWidth = 2.6; c.beginPath(); c.moveTo(hx + fl * 1.4, 0); c.lineTo(hx + fl * .6, hy - 1); c.arc(hx - fl * 1, hy - 1, 1.7, 0, Math.PI, true); c.stroke(); c.strokeStyle = '#624d39'; c.lineWidth = 1.2; c.stroke(); break;
    case 'mop': c.strokeStyle = OL; c.lineWidth = 2.6; c.beginPath(); c.moveTo(hx - fl * 1, -46); c.lineTo(hx + fl * 2.4, -1.6); c.stroke(); c.strokeStyle = '#a18866'; c.lineWidth = 1.2; c.stroke(); rr(c, hx + fl * 2.4 - 4.6, -2.6, 9.2, 3.4, 1.4); fs(c, '#a2aaaf', OL, 1); c.strokeStyle = '#7f8b91'; c.lineWidth = .7; for (let i = -3; i <= 3; i += 2) { c.beginPath(); c.moveTo(hx + fl * 2.4 + i, -2.2); c.lineTo(hx + fl * 2.4 + i, .4); c.stroke(); } break;
    case 'can': rr(c, hx - 3.4, hy - .6, 6.8, 6, 1.2); fs(c, '#507a76', OL, 1.1); c.strokeStyle = OL; c.lineWidth = 2.2; c.beginPath(); c.moveTo(hx + fl * 3.2, hy + 2); c.lineTo(hx + fl * 7.4, hy - 1.4); c.stroke(); c.strokeStyle = '#507a76'; c.lineWidth = 1; c.stroke(); break;
    case 'ring': if (back) break; c.strokeStyle = OL; c.lineWidth = 5.6; c.beginPath(); c.ellipse(0, -28, 11, 4.4, 0, 0, Math.PI); c.stroke(); c.strokeStyle = '#b4593c'; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3.6; c.setLineDash([3.4, 7]); c.stroke(); c.setLineDash([]); break;
    case 'towel': rr(c, hx - 2.6, hy - 9, 5.2, 12, 1.6); fs(c, '#fff', OL, 1); c.fillStyle = col; for (let i = 0; i < 3; i++) c.fillRect(hx - 2.2, hy - 7.4 + i * 3.6, 4.4, 1.5); break;
    case 'guitar': if (!back) break; c.save(); c.translate(0, -36); c.rotate(-.7); c.fillStyle = '#51433e'; c.fillRect(-1, -15, 2, 12); ell(c, 0, 1, 5.4, 6.4); fs(c, '#826849', OL, 1.2); circ(c, 0, 0, 1.7); c.fillStyle = '#382c2a'; c.fill(); c.restore(); break;
  }
  c.restore();
}
