// ===== FOLK: harmless grown-ups who belong to each place =====
// They stroll about and stop to look around. They never see you, never tattle, never block the way, and the police ignore them.
// (The guards of a place are in THEMES[..].guard and DO watch you. These people are only there to make the place feel alive.)
const FOLK_N = 4;
const GREY = '#d9d9d9';
const FOLK = {
  park: [
    { n: 'Jogger', spd: 92, look: { hat: 'phones', hatC: '#e5533d', short: 1, shorts: 1, shirt: '#29b6f6', pants: '#263238', shoe: '#ff7043', hs: 'pony' } },
    { n: 'Gardener', hold: 'can', look: { hat: 'sunhat', hatC: '#3fa35b', shirt: '#8bc34a', apron: '#5d7f3a', pants: '#6d4c41', glove: '#ffca28' } },
    { n: 'Grandpa', spd: 30, hold: 'cane', look: { hat: 'cap', hatC: '#6d6d6d', hair: GREY, stache: 1, jacket: '#8d6e63', shirt: '#f5f0e1', pants: '#5d5d5d', glasses: 1 } },
    { n: 'Mum', hold: 'icecream', look: { hat: 'sunhat', hatC: '#ff4f8b', hs: 'long', shirt: '#ffd54f', dress: '#ffd54f', short: 1, pants: '#ffd54f', shorts: 1 } },
    { n: 'Dad', hold: 'coffee', look: { shirt: '#ef5350', stripe: '#fff', short: 1, shorts: 1, pants: '#3f51b5', shades: 1 } },
    { n: 'Painter', hold: 'book', look: { hat: 'beret', hatC: '#7e57c2', scarf: '#ff8a65', shirt: '#eceff1', pants: '#455a64', hs: 'bun' } },
  ],
  school: [
    { n: 'Principal', spd: 40, hold: 'clip', look: { jacket: '#27364f', shirt: '#fff', tie: '#c62828', pants: '#27364f', glasses: 1, hair: GREY, hs: 'short', stache: 1, shoe: '#3b2416' } },
    { n: 'Teacher', hold: 'book', look: { jacket: '#7b9e6b', shirt: '#fffbe6', pants: '#5d4037', lanyard: '#1e88e5', hs: 'bun', glasses: 1 } },
    { n: 'Teacher', hold: 'coffee', look: { shirt: '#f06292', dress: '#6a4c93', pants: '#6a4c93', shorts: 1, lanyard: '#ffd21f', hs: 'long' } },
    { n: 'Teacher', hold: 'papers', look: { shirt: '#90caf9', tie: '#37474f', pants: '#455a64', lanyard: '#e53935', hs: 'short', cuff: '#fff' } },
    { n: 'Coach', spd: 70, look: { hat: 'cap', hatC: '#e53935', shirt: '#fff', stripe: '#e53935', short: 1, shorts: 1, pants: '#263238', lanyard: '#263238', shoe: '#fff' } },
    { n: 'Janitor', hold: 'mop', look: { hat: 'cap', hatC: '#546e7a', shirt: '#78909c', pants: '#546e7a', apron: '#546e7a', stache: 1, glove: '#ffca28' } },
  ],
  pool: [
    { n: 'Swimmer', swims: 1, look: { hat: 'swimcap', hatC: '#e53935', shirt: '#1565c0', short: 1, shorts: 1, pants: '#1565c0', shoe: '', barefoot: 1 } },
    { n: 'Swimmer', swims: 1, look: { hat: 'swimcap', hatC: '#ffd21f', bare: 1, short: 1, shorts: 1, pants: '#e5533d', barefoot: 1, shades: 1 } },
    { n: 'Sunbather', spd: 34, hold: 'drink', look: { hat: 'sunhat', hatC: '#29b6f6', shades: 1, shirt: '#ff7eb6', short: 1, shorts: 1, pants: '#ff7eb6', hs: 'long', barefoot: 1 } },
    { n: 'Dad', hold: 'ring', look: { bare: 1, body: 'fat', short: 1, shorts: 1, pants: '#43a047', barefoot: 1, stache: 1 } },
    { n: 'Mum', hold: 'towel', look: { shirt: '#ab47bc', short: 1, shorts: 1, pants: '#ab47bc', hs: 'bun', barefoot: 1 } },
    { n: 'Swimmer', swims: 1, look: { hat: 'swimcap', hatC: '#7e57c2', shirt: '#00897b', short: 1, shorts: 1, pants: '#00897b', barefoot: 1 } },
  ],
  mall: [
    { n: 'Shopper', hold: 'bag', look: { shirt: '#f06292', dress: '#ad1457', shorts: 1, pants: '#ad1457', hs: 'long', shades: 1 } },
    { n: 'Shopper', hold: 'bags', look: { jacket: '#c9a36a', shirt: '#fff', pants: '#3e3e5a', scarf: '#7e57c2', hs: 'bun' } },
    { n: 'Teen', hold: 'phone', look: { hat: 'phones', hatC: '#7c4dff', shirt: '#263238', pants: '#607d8b', backpack: '#ff7043', hs: 'spiky', shoe: '#fff' } },
    { n: 'Teen', hold: 'drink', look: { hat: 'cap', hatC: '#ffd21f', shirt: '#26c6da', short: 1, pants: '#37474f', hs: 'pony' } },
    { n: 'Shopper', hold: 'bag', look: { shirt: '#5c6bc0', jacket: '#37474f', pants: '#263238', glasses: 1, stache: 1 } },
    { n: 'Granny', spd: 30, hold: 'bag', look: { hair: GREY, hs: 'bun', scarf: '#e57373', shirt: '#b39ddb', dress: '#7e57c2', shorts: 1, pants: '#7e57c2', glasses: 1 } },
  ],
  market: [
    { n: 'Shopper', hold: 'basket', look: { shirt: '#ffb74d', short: 1, pants: '#5d4037', hs: 'long' } },
    { n: 'Shopper', hold: 'basket', look: { jacket: '#607d8b', shirt: '#eceff1', pants: '#37474f', hs: 'short', glasses: 1 } },
    { n: 'Stocker', hold: 'crate', look: { hat: 'cap', hatC: '#2a9d5c', shirt: '#fff', short: 1, apron: '#2a9d5c', pants: '#333' } },
    { n: 'Butcher', spd: 36, look: { hat: 'visor', shirt: '#fff', apron: '#e53935', pants: '#333', body: 'fat', stache: 1, short: 1 } },
    { n: 'Granny', spd: 30, hold: 'bag', look: { hair: GREY, hs: 'bun', scarf: '#66bb6a', shirt: '#f8bbd0', dress: '#8d6e63', shorts: 1, pants: '#8d6e63', glasses: 1 } },
    { n: 'Dad', hold: 'basket', look: { shirt: '#42a5f5', stripe: '#1565c0', short: 1, pants: '#455a64', hat: 'cap', hatC: '#263238' } },
  ],
  library: [
    { n: 'Professor', spd: 34, hold: 'book', look: { jacket: '#795548', shirt: '#f5f0e1', tie: '#2e7d32', pants: '#4e342e', glasses: 1, hair: GREY, stache: 1 } },
    { n: 'Student', hold: 'books', look: { hat: 'phones', hatC: '#ef5350', shirt: '#7986cb', pants: '#37474f', backpack: '#26a69a', hs: 'pony' } },
    { n: 'Student', hold: 'book', look: { shirt: '#ffcc80', jacket: '#5d4037', pants: '#263238', backpack: '#5c6bc0', hs: 'afro', glasses: 1 } },
    { n: 'Reader', hold: 'book', look: { shirt: '#a5d6a7', dress: '#558b2f', shorts: 1, pants: '#558b2f', scarf: '#fff59d', hs: 'long', glasses: 1 } },
    { n: 'Writer', hold: 'coffee', look: { hat: 'beret', hatC: '#263238', shirt: '#263238', scarf: '#b71c1c', pants: '#424242', hs: 'short' } },
    { n: 'Granny', spd: 28, hold: 'book', look: { hair: GREY, hs: 'bun', shirt: '#ce93d8', dress: '#8e24aa', shorts: 1, pants: '#8e24aa', glasses: 1 } },
  ],
  office: [
    { n: 'Boss', spd: 44, hold: 'case', look: { jacket: '#1f2937', shirt: '#fff', tie: '#c62828', pants: '#1f2937', hair: GREY, body: 'fat', stache: 1, shoe: '#111' } },
    { n: 'Worker', hold: 'coffee', look: { jacket: '#475569', shirt: '#e3f2fd', tie: '#1565c0', pants: '#334155', lanyard: '#ef5350', hs: 'short', glasses: 1 } },
    { n: 'Worker', hold: 'papers', look: { jacket: '#7c3a5a', shirt: '#fff', dress: '#7c3a5a', shorts: 1, pants: '#7c3a5a', hs: 'bun', lanyard: '#29b6f6' } },
    { n: 'Worker', hold: 'phone', look: { shirt: '#fff', tie: '#2e7d32', pants: '#263238', cuff: '#cfd8dc', lanyard: '#ffd21f', hs: 'spiky' } },
    { n: 'IT', hold: 'laptop', look: { hat: 'phones', hatC: '#111', shirt: '#37474f', pants: '#455a64', lanyard: '#66bb6a', hs: 'afro', glasses: 1, shoe: '#fff' } },
    { n: 'Intern', spd: 74, hold: 'coffees', look: { shirt: '#bbdefb', tie: '#f06292', pants: '#546e7a', lanyard: '#ab47bc', hs: 'pony' } },
  ],
  cinema: [
    { n: 'Moviegoer', hold: 'popcorn', look: { shirt: '#ffca28', short: 1, pants: '#37474f', shades3d: 1, hs: 'short' } },
    { n: 'Moviegoer', hold: 'drink', look: { shirt: '#ef5350', jacket: '#263238', pants: '#455a64', hs: 'long' } },
    { n: 'Moviegoer', hold: 'popcorn', look: { shirt: '#7e57c2', dress: '#4527a0', shorts: 1, pants: '#4527a0', hs: 'pony', shades3d: 1 } },
    { n: 'Moviegoer', hold: 'ticket', look: { hat: 'cap', hatC: '#26a69a', shirt: '#26a69a', stripe: '#fff', short: 1, pants: '#263238', body: 'fat' } },
    { n: 'Critic', spd: 34, hold: 'clip', look: { hat: 'beret', hatC: '#111', jacket: '#3e2723', shirt: '#fff', scarf: '#ffd21f', pants: '#212121', glasses: 1, stache: 1 } },
    { n: 'Moviegoer', hold: 'drink', look: { shirt: '#4fc3f7', pants: '#5d4037', backpack: '#ff7043', hs: 'afro' } },
  ],
  station: [
    { n: 'Commuter', spd: 66, hold: 'case', look: { jacket: '#37474f', shirt: '#fff', tie: '#1565c0', pants: '#263238', hs: 'short', shoe: '#111' } },
    { n: 'Commuter', spd: 62, hold: 'coffee', look: { jacket: '#6d4c41', shirt: '#fff8e1', pants: '#3e2723', scarf: '#c62828', hs: 'bun' } },
    { n: 'Tourist', hold: 'map', look: { hat: 'sunhat', hatC: '#29b6f6', shirt: '#ff8a65', short: 1, shorts: 1, pants: '#8d6e63', backpack: '#43a047', shades: 1 } },
    { n: 'Backpacker', hold: 'phone', look: { hat: 'beanie', hatC: '#ef6c00', pom: '#fff', shirt: '#558b2f', pants: '#455a64', backpack: '#5c6bc0', hs: 'long' } },
    { n: 'Granny', spd: 28, hold: 'roller', look: { hair: GREY, hs: 'bun', scarf: '#ab47bc', jacket: '#8d6e63', shirt: '#f8bbd0', pants: '#5d4037', glasses: 1 } },
    { n: 'Musician', spd: 40, hold: 'guitar', look: { hat: 'beret', hatC: '#5d4037', shirt: '#eceff1', jacket: '#4e342e', pants: '#263238', stache: 1, hs: 'long' } },
  ],
  museum: [
    { n: 'Tourist', hold: 'camera', look: { hat: 'sunhat', hatC: '#e53935', shirt: '#4dd0e1', short: 1, shorts: 1, pants: '#8d6e63', backpack: '#ffb300' } },
    { n: 'Artist', hold: 'book', look: { hat: 'beret', hatC: '#b71c1c', shirt: '#263238', stripe: '#fff', scarf: '#ffd54f', pants: '#212121', hs: 'long' } },
    { n: 'Guide', spd: 40, hold: 'clip', look: { jacket: '#5d1f2c', shirt: '#fff', tie: '#c8a03a', pants: '#2e2a22', lanyard: '#c8a03a', hs: 'bun' } },
    { n: 'Professor', spd: 32, hold: 'cane', look: { jacket: '#6d5a3a', shirt: '#f5f0e1', tie: '#5d1f2c', pants: '#4e342e', hair: GREY, glasses: 1, stache: 1 } },
    { n: 'Tourist', hold: 'camera', look: { hat: 'cap', hatC: '#1e88e5', shirt: '#fff59d', short: 1, pants: '#546e7a', body: 'fat', shades: 1 } },
    { n: 'Art lover', hold: 'phone', look: { shirt: '#ce93d8', dress: '#6a1b9a', shorts: 1, pants: '#6a1b9a', hs: 'pony', glasses: 1 } },
  ],
  fair: [
    { n: 'Visitor', hold: 'balloon', look: { hat: 'party', hatC: '#7c4dff', shirt: '#ffca28', short: 1, pants: '#455a64', hs: 'short' } },
    { n: 'Visitor', hold: 'cotton', look: { shirt: '#f06292', dress: '#ec407a', shorts: 1, pants: '#ec407a', hs: 'pony' } },
    { n: 'Visitor', hold: 'teddy', look: { hat: 'cap', hatC: '#e53935', shirt: '#42a5f5', short: 1, shorts: 1, pants: '#37474f', body: 'fat' } },
    { n: 'Balloon seller', spd: 34, hold: 'balloons', look: { hat: 'tophat', shirt: '#fff', stripe: '#e53935', vest: '#e53935', pants: '#263238', stache: 1 } },
    { n: 'Visitor', hold: 'icecream', look: { hat: 'sunhat', hatC: '#26c6da', shirt: '#aed581', short: 1, pants: '#6d4c41', hs: 'long', shades: 1 } },
    { n: 'Visitor', hold: 'drink', look: { hat: 'party', hatC: '#ff7043', shirt: '#7e57c2', pants: '#263238', hs: 'afro' } },
  ],
  airport: [
    { n: 'Pilot', spd: 58, hold: 'roller', look: { hat: 'police', hatC: '#f5f5f5', jacket: '#1b2a4a', shirt: '#fff', tie: '#111', epaul: '#ffd21f', cuff: '#ffd21f', pants: '#1b2a4a', shades: 1, shoe: '#111', hs: 'short' } },
    { n: 'Flight attendant', spd: 56, hold: 'roller', look: { jacket: '#1b2a4a', shirt: '#fff', scarf: '#e53935', dress: '#1b2a4a', shorts: 1, pants: '#1b2a4a', hs: 'bun', shoe: '#111' } },
    { n: 'Business traveller', spd: 64, hold: 'roller', look: { jacket: '#4b5563', shirt: '#e3f2fd', tie: '#7c3aed', pants: '#374151', glasses: 1, hs: 'short', shoe: '#111' } },
    { n: 'Business traveller', hold: 'phone', look: { jacket: '#111827', shirt: '#fff', dress: '#111827', shorts: 1, pants: '#111827', hs: 'long', shoe: '#111', cuff: '#fff' } },
    { n: 'Tourist', hold: 'map', look: { hat: 'sunhat', hatC: '#ff7043', shirt: '#ffd54f', stripe: '#ff7043', short: 1, shorts: 1, pants: '#8d6e63', backpack: '#26a69a', shades: 1 } },
    { n: 'Traveller', hold: 'roller', look: { hat: 'phones', hatC: '#ec407a', shirt: '#80cbc4', jacket: '#546e7a', pants: '#263238', backpack: '#7e57c2', hs: 'pony' } },
  ],
};

function folkSetup() {
  G.folk = []; if (G.tut) return;
  const cast = (FOLK[G.map.theme] || []).slice().sort(() => Math.random() - .5).slice(0, FOLK_N), p = G.p;
  const spots = G.wps.filter(w => dist(w.x, w.y, p.x, p.y) > 110 && G.kids.every(k => dist(k.x, k.y, w.x, w.y) > 34) && dist(w.x, w.y, G.van.x, G.van.y) > 70 && dist(w.x, w.y, G.door.x, G.door.y) > 70).sort(() => Math.random() - .5);
  cast.forEach((C, i) => {
    const s = spots[i]; if (!s) return; const skin = pick(SKINS);
    const look = Object.assign({ skin, hair: pick(HAIRS), hs: pick(['short', 'short', 'long', 'bun']), pants: '#455a64' }, C.look); if (look.bare) look.shirt = skin; if (look.barefoot) look.shoe = skin;
    G.folk.push({ n: C.n, x: s.x, y: s.y, face: rnd(0, 6.28), want: rnd(0, 6.28), look, hold: C.hold, spd: (C.spd || 48) * rnd(.9, 1.1), swims: !!C.swims, path: [], wait: rnd(0, 4), moving: false, ph: rnd(0, 10), v: Math.floor(rnd(0, 99)) });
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
function folkGasp(f, o) { // jump back, arms up, and maybe drop whatever they were holding. They still never tell on you
  const d = dist(f.x, f.y, o.x, o.y) || 1; f.jx = (f.x - o.x) / d; f.jy = (f.y - o.y) / d; f.gaspT = .75; f.path = [];
  if (!f.gaspLook) f.gaspLook = Object.assign({}, f.look, { cheer: true, gasp: true });
  if (dist(o.x, o.y, G.p.x, G.p.y) < 1 || Math.random() < .6) SFX.tone(rnd(520, 760), .12, 'triangle', .04, 260);
  if (f.hold && DROPS[f.hold] && Math.random() < .5) { f.drop = { k: f.hold, x: f.x + (Math.cos(f.face) < 0 ? -11 : 11), y: f.y + 3 }; f.dropT = 1.4; f.hold = null; }
}
function drawDrops() { // things people dropped, lying on the floor
  for (const f of G.folk || []) if (f.drop && onScreen(f.drop.x, f.drop.y, 20)) { ctx.save(); ctx.translate(f.drop.x, f.drop.y); ctx.rotate(1.25); ctx.translate(-9.4, 6); folkItem(ctx, f.drop.k, 1, false, 0, 0, f.v); ctx.restore(); }
}
function drawFolk(f) {
  const t = G.t + f.ph, c = ctx, g = f.gaspT > 0, look = g ? f.gaspLook : f.look, hop = g ? Math.sin(clamp((.75 - f.gaspT) / .35, 0, 1) * Math.PI) * 9 : 0;
  if (g) { c.save(); c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.lineCap = 'round'; for (const a of [-.55, 0, .55]) { const x = f.x + Math.sin(a) * 15, y = f.y - 46 - hop - Math.cos(a) * 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * 7, y - Math.cos(a) * 7); c.stroke(); } c.restore(); }
  swimDraw(f, () => drawActor(f, look, f.x, f.y - hop, t, f.face, 1.12, f.moving, (cc, fl, back, st) => { if (f.look.shades3d && !back) { const ex = Math.abs(Math.cos(f.face)) > .45 ? Math.cos(f.face) * 3.4 : 0; cc.fillStyle = '#fff'; rr(cc, ex - 7, -26.4, 14, 5, 1.4); cc.fill(); cc.strokeStyle = OL; cc.lineWidth = 1; cc.stroke(); cc.fillStyle = '#e53935'; cc.fillRect(ex - 5.8, -25.4, 4.8, 3); cc.fillStyle = '#29b6f6'; cc.fillRect(ex + 1, -25.4, 4.8, 3); } if (!f.swim) folkItem(cc, f.hold, fl, back, st, t, f.v); }, (f.hold || '') + (g ? 'g' : '')));
}
// what they carry, drawn at the hand on the side they face
function folkItem(c, k, fl, back, st, t, v) {
  if (!k) return; const hx = fl * 9.4, hy = -8.2, col = ['#ec407a', '#7e57c2', '#26a69a', '#ffa726', '#42a5f5'][v % 5];
  c.save(); c.lineJoin = c.lineCap = 'round';
  const bag = (x, y, col, s = 1) => { c.strokeStyle = OL; c.lineWidth = 1; c.beginPath(); c.arc(x, y - 3.6 * s, 2.2 * s, Math.PI, 0); c.stroke(); rr(c, x - 3.6 * s, y - 3.6 * s, 7.2 * s, 7.4 * s, 1); fs(c, col, OL, 1.1); c.fillStyle = '#ffffff80'; c.fillRect(x - 2.2 * s, y - 1.4 * s, 4.4 * s, 1.2 * s); };
  const cup = (x, y, col) => { c.beginPath(); c.moveTo(x - 2.3, y - 3.4); c.lineTo(x + 2.3, y - 3.4); c.lineTo(x + 1.7, y + 2.6); c.lineTo(x - 1.7, y + 2.6); c.closePath(); fs(c, col, OL, 1); c.fillStyle = '#fff'; c.fillRect(x - 2.6, y - 4.4, 5.2, 1.4); };
  const balloon = (x, y, col, sw) => { c.strokeStyle = '#00000080'; c.lineWidth = .7; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(hx + sw, y + 14, x, y + 6); c.stroke(); ell(c, x, y, 5, 6.2); fs(c, col, OL, 1.2); c.fillStyle = '#ffffffa0'; ell(c, x - 1.6, y - 2.2, 1.2, 2); c.fill(); };
  switch (k) {
    case 'bag': bag(hx, hy + 5.4, col); break;
    case 'bags': bag(hx, hy + 5.4, col); bag(-hx, hy + 5.6, '#ffd21f', .9); break;
    case 'case': c.strokeStyle = OL; c.lineWidth = 1.2; c.strokeRect(hx - 1.6, hy + .6, 3.2, 2); rr(c, hx - 5, hy + 2.4, 10, 7, 1.2); fs(c, '#5d4037', OL, 1.2); c.fillStyle = '#ffd21f'; c.fillRect(hx - .9, hy + 2.6, 1.8, 1.6); break;
    case 'coffee': cup(hx, hy - 1.4, '#8d6e63'); break;
    case 'coffees': rr(c, hx - 5.4, hy - .4, 10.8, 2.4, 1); fs(c, '#c8a97a', OL, 1); cup(hx - 2.7, hy - 3, '#8d6e63'); cup(hx + 2.7, hy - 3, '#8d6e63'); break;
    case 'drink': cup(hx, hy - 1.4, '#e53935'); c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx + .6, hy - 5); c.lineTo(hx + 2, hy - 8.4); c.stroke(); break;
    case 'popcorn': for (let i = 0; i < 5; i++) { circ(c, hx - 2.4 + i * 1.2, hy - 5 - (i % 2) * 1.2, 1.5); fs(c, '#fff3b0', OL, .6); } c.beginPath(); c.moveTo(hx - 3.4, hy - 4.4); c.lineTo(hx + 3.4, hy - 4.4); c.lineTo(hx + 2.4, hy + 2.6); c.lineTo(hx - 2.4, hy + 2.6); c.closePath(); fs(c, '#fff', OL, 1); c.fillStyle = '#e53935'; c.fillRect(hx - 2.2, hy - 3.8, 1.3, 6); c.fillRect(hx + .8, hy - 3.8, 1.3, 6); break;
    case 'book': if (back) break; rr(c, hx - 4, hy - 4.6, 7.4, 8.6, 1); fs(c, col, OL, 1.1); c.fillStyle = '#fffdf3'; c.fillRect(hx - 2.8, hy - 3.6, 1, 6.6); c.fillStyle = '#ffffffb0'; c.fillRect(hx - .6, hy - 2.6, 2.6, 1); break;
    case 'books': if (back) break; for (let i = 0; i < 3; i++) { rr(c, fl * 3 - 4.6 + i * .5, hy - 3 - i * 2.6, 9, 2.6, .7); fs(c, ['#e53935', '#1e88e5', '#fdd835'][i], OL, .9); } break;
    case 'clip': if (back) break; rr(c, hx - 4, hy - 5.4, 7.6, 9.6, 1); fs(c, '#a1887f', OL, 1.1); c.fillStyle = '#fff'; c.fillRect(hx - 3, hy - 3.8, 5.6, 7.2); c.fillStyle = '#90a4ae'; c.fillRect(hx - 1.6, hy - 6, 2.8, 1.6); c.fillStyle = '#0005'; for (let i = 0; i < 3; i++) c.fillRect(hx - 2.2, hy - 2.6 + i * 2, 4, .6); break;
    case 'papers': if (back) break; for (let i = 0; i < 3; i++) { c.save(); c.translate(fl * 4, hy - 1.6); c.rotate((i - 1) * .16); c.fillStyle = '#fff'; c.fillRect(-4, -4.6, 8, 9.4); c.strokeStyle = '#0004'; c.lineWidth = .6; c.strokeRect(-4, -4.6, 8, 9.4); c.restore(); } break;
    case 'laptop': if (back) break; rr(c, fl * 3 - 5.6, hy - 4.6, 11.2, 7.6, 1.2); fs(c, '#cfd8dc', OL, 1.1); c.fillStyle = '#90a4ae'; circ(c, fl * 3, hy - .8, 1.2); c.fill(); break;
    case 'phone': rr(c, hx - 1.7, hy - 5.4, 3.4, 6, .8); fs(c, '#263238', OL, .9); c.fillStyle = '#80d8ff'; c.fillRect(hx - 1, hy - 4.6, 2, 3.8); break;
    case 'camera': if (back) break; c.strokeStyle = '#263238'; c.lineWidth = 1; c.beginPath(); c.moveTo(-3.4, -18); c.lineTo(0, -12.6); c.lineTo(3.4, -18); c.stroke(); rr(c, -4.2, -13.6, 8.4, 5.6, 1.2); fs(c, '#37474f', OL, 1); circ(c, 0, -10.8, 2); fs(c, '#90caf9', OL, .8); c.fillStyle = '#ffd21f'; c.fillRect(2, -13, 1.4, 1); break;
    case 'map': if (back) break; c.save(); c.translate(fl * 3.4, hy - 1.6); c.fillStyle = '#fdf6d8'; c.fillRect(-6, -4.4, 12, 8.4); c.strokeStyle = OL; c.lineWidth = .9; c.strokeRect(-6, -4.4, 12, 8.4); c.strokeStyle = '#0003'; c.beginPath(); c.moveTo(-2, -4.4); c.lineTo(-2, 4); c.moveTo(2, -4.4); c.lineTo(2, 4); c.stroke(); c.strokeStyle = '#e53935'; c.lineWidth = .9; c.beginPath(); c.moveTo(-4.4, 2); c.lineTo(-1, -1.4); c.lineTo(1.6, .6); c.lineTo(4.2, -2.4); c.stroke(); c.restore(); break;
    case 'ticket': rr(c, hx - 3.4, hy - 2.4, 6.8, 3.4, .6); fs(c, '#ffca28', OL, .9); break;
    case 'icecream': c.beginPath(); c.moveTo(hx - 2.2, hy - 3); c.lineTo(hx + 2.2, hy - 3); c.lineTo(hx, hy + 3.4); c.closePath(); fs(c, '#e8963c', OL, 1); circ(c, hx, hy - 4.8, 2.8); fs(c, ['#f79aa0', '#f8d784', '#a5d6a7'][v % 3], OL, 1); break;
    case 'cotton': c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(hx, hy + 2); c.lineTo(hx, hy - 4); c.stroke(); for (const [a, b, r] of [[0, -8, 4.4], [-2.6, -6, 3], [2.6, -6.4, 3]]) { circ(c, hx + a, hy + b, r); fs(c, '#ff9ec7', OL, 1); } c.fillStyle = '#ffd1e3'; circ(c, hx - 1, hy - 9, 1.6); c.fill(); break;
    case 'teddy': circ(c, hx - 2.6, hy - 5.4, 1.5); fs(c, '#a9743f', OL, .8); circ(c, hx + 2.6, hy - 5.4, 1.5); fs(c, '#a9743f', OL, .8); circ(c, hx, hy + 1.8, 3.6); fs(c, '#b98250', OL, 1); circ(c, hx, hy - 3, 3.2); fs(c, '#b98250', OL, 1); c.fillStyle = OL; circ(c, hx - 1.1, hy - 3.4, .5); c.fill(); circ(c, hx + 1.1, hy - 3.4, .5); c.fill(); break;
    case 'balloon': balloon(hx + fl * 3 + Math.sin(t * 1.7) * 2, -44 + Math.sin(t * 2.3), col, Math.sin(t * 1.7) * 3); break;
    case 'balloons': ['#ef5350', '#ffd21f', '#42a5f5', '#66bb6a'].forEach((q, i) => balloon(hx + fl * 2 + (i - 1.5) * 6 + Math.sin(t * 1.5 + i) * 2, -46 - (i % 2) * 6 + Math.sin(t * 2 + i), q, (i - 1.5) * 2)); break;
    case 'basket': c.strokeStyle = OL; c.lineWidth = 1.2; c.beginPath(); c.arc(hx, hy + 2.4, 3.6, Math.PI, 0); c.stroke(); circ(c, hx - 1.6, hy + 2.4, 1.6); fs(c, '#e53935', OL, .6); circ(c, hx + 1.4, hy + 2, 1.6); fs(c, '#7cb342', OL, .6); rr(c, hx - 4.6, hy + 2.6, 9.2, 5.4, 1.2); fs(c, '#e53935', OL, 1.1); c.fillStyle = '#0003'; for (let i = 0; i < 3; i++) c.fillRect(hx - 3 + i * 2.6, hy + 3.6, .8, 3.4); break;
    case 'crate': if (back) break; rr(c, fl * 3 - 6, hy - 4.4, 12, 8, 1); fs(c, '#c9965a', OL, 1.1); c.fillStyle = '#7a5428'; c.fillRect(fl * 3 - 6, hy - .8, 12, .9); for (let i = 0; i < 3; i++) { circ(c, fl * 3 - 3.4 + i * 3.4, hy - 5, 1.8); fs(c, ['#e53935', '#ff9800', '#c0ca33'][i], OL, .7); } break;
    case 'roller': { const rx = -fl * 12 - st * .8; c.strokeStyle = OL; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-fl * 8.6, hy); c.lineTo(rx, hy - 2); c.lineTo(rx, hy + 1); c.stroke(); c.strokeStyle = '#cfd6dd'; c.lineWidth = 1; c.stroke(); rr(c, rx - 4, hy + 1, 8, 10.4, 1.8); fs(c, col, OL, 1.2); c.fillStyle = '#0003'; c.fillRect(rx - 1.6, hy + 2, .9, 8.4); c.fillRect(rx + .8, hy + 2, .9, 8.4); c.fillStyle = '#222'; circ(c, rx - 2.6, hy + 12, 1.1); c.fill(); circ(c, rx + 2.6, hy + 12, 1.1); c.fill(); break; }
    case 'cane': c.strokeStyle = OL; c.lineWidth = 2.6; c.beginPath(); c.moveTo(hx + fl * 1.4, 0); c.lineTo(hx + fl * .6, hy - 1); c.arc(hx - fl * 1, hy - 1, 1.7, 0, Math.PI, true); c.stroke(); c.strokeStyle = '#8d5a2b'; c.lineWidth = 1.2; c.stroke(); break;
    case 'mop': c.strokeStyle = OL; c.lineWidth = 2.6; c.beginPath(); c.moveTo(hx - fl * 1, -24); c.lineTo(hx + fl * 2.4, -1.6); c.stroke(); c.strokeStyle = '#d7b98f'; c.lineWidth = 1.2; c.stroke(); rr(c, hx + fl * 2.4 - 4.6, -2.6, 9.2, 3.4, 1.4); fs(c, '#eceff1', OL, 1); c.strokeStyle = '#b0bec5'; c.lineWidth = .7; for (let i = -3; i <= 3; i += 2) { c.beginPath(); c.moveTo(hx + fl * 2.4 + i, -2.2); c.lineTo(hx + fl * 2.4 + i, .4); c.stroke(); } break;
    case 'can': rr(c, hx - 3.4, hy - .6, 6.8, 6, 1.2); fs(c, '#4db6ac', OL, 1.1); c.strokeStyle = OL; c.lineWidth = 2.2; c.beginPath(); c.moveTo(hx + fl * 3.2, hy + 2); c.lineTo(hx + fl * 7.4, hy - 1.4); c.stroke(); c.strokeStyle = '#4db6ac'; c.lineWidth = 1; c.stroke(); break;
    case 'ring': if (back) break; c.strokeStyle = OL; c.lineWidth = 5.6; c.beginPath(); c.ellipse(0, -10, 11.6, 4.6, 0, 0, Math.PI); c.stroke(); c.strokeStyle = '#ff7043'; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3.6; c.setLineDash([3.4, 7]); c.stroke(); c.setLineDash([]); break;
    case 'towel': rr(c, hx - 2.6, hy - 9, 5.2, 12, 1.6); fs(c, '#fff', OL, 1); c.fillStyle = col; for (let i = 0; i < 3; i++) c.fillRect(hx - 2.2, hy - 7.4 + i * 3.6, 4.4, 1.5); break;
    case 'guitar': if (!back) break; c.save(); c.translate(0, -12); c.rotate(-.7); c.fillStyle = '#5d4037'; c.fillRect(-1, -15, 2, 12); ell(c, 0, 1, 5.4, 6.4); fs(c, '#c98a3d', OL, 1.2); circ(c, 0, 0, 1.7); c.fillStyle = '#3e2723'; c.fill(); c.restore(); break;
  }
  c.restore();
}
