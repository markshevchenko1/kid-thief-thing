// ===== DATA =====
const CHARS = [
  { id: 'sam', name: 'Sneaky Sam', cost: 0, tier: 'Starter', look: { skin: '#d8a878', hair: '#1c1410', hs: 'short', jacket: '#17181f', shirt: '#d9dbe0', tie: '#8f1620', pants: '#14151a', glove: '#2a4a8a', mask: 'grin', sack: true }, passive: 'No passive. Pure talent.', abil: { id: 'dash', name: 'Dash', cd: 8, desc: 'Quick burst forward.' }, mods: {} },
  { id: 'betty', name: 'Bubblegum Betty', cost: 200, tier: 'Budget', look: { skin: '#e0b898', hair: '#5a2438', hs: 'pony', jacket: '#2a2028', shirt: '#cfc4c8', tie: '#a03a62', pants: '#201a20', glove: '#15131a', mask: 'doll', sack: true, sackC: '#3a2430' }, passive: '+5% move speed.', abil: { id: 'gum', name: 'Gum Trap', cd: 14, desc: 'Drop gum. The first cop to step in is stuck for 2.5s.' }, mods: { speed: .05 } },
  { id: 'bo', name: 'Butterfingers Bo', cost: 350, tier: 'Budget', look: { skin: '#a86b36', hair: '#1a1a1a', hs: 'short', jacket: '#4a3524', shirt: '#b8a98c', pants: '#2c2119', glove: '#7a6a4a', mask: 'sackcloth', sack: true, sackC: '#4a3f2c' }, passive: '+25% snatch reach, but 5% slower.', abil: { id: 'smoke', name: 'Smoke Puff', cd: 15, desc: 'Cops close to you lose sight of you.' }, mods: { reach: .25, speed: -.05 } },
  { id: 'pockets', name: "Lil' Pockets", cost: 500, tier: 'Budget', look: { skin: '#7a4a22', hair: '#1b120a', hs: 'short', jacket: '#1d2738', shirt: '#9aa7b8', tie: '#11151d', pants: '#171c26', glove: '#111', mask: 'gas', sack: true }, passive: '+15% candy rewards.', abil: { id: 'dash', name: 'Dash', cd: 10, desc: 'Quick burst forward.' }, mods: { reward: .15 } },
  { id: 'gus', name: 'Gus the Goblin', cost: 800, tier: 'Budget', look: { skin: '#caa27a', hair: '#222', hs: 'short', jacket: '#2f3424', shirt: '#a7a58a', tie: '#1d2015', pants: '#22241b', glove: '#1a1a14', mask: 'goblin', sack: true, sackC: '#2b2f20' }, passive: 'Hides 0.3s longer before rustling.', abil: { id: 'peel', name: 'Banana Peel', cd: 12, desc: 'Cops who step on it slip for 2s.' }, mods: { hide: .3 } },
  { id: 'nina', name: 'Ninja Nina', cost: 1500, tier: 'Pro', look: { skin: '#e0b898', hair: '#111', hs: 'long', jacket: '#101116', shirt: '#1c1d24', tie: '#7c1218', pants: '#0f1015', glove: '#7c1218', mask: 'oni', sack: true, sackC: '#17181d' }, passive: 'Cops see 15% less far.', abil: { id: 'vanish', name: 'Vanish', cd: 20, desc: 'Turn invisible for 2.5s.' }, mods: { stealth: .15 } },
  { id: 'rex', name: 'Rollerblade Rex', cost: 2500, tier: 'Pro', look: { skin: '#d8a878', hair: '#8a6a30', hs: 'spiky', jacket: '#3b4250', shirt: '#7fa0c0', tie: '#8f1a20', pants: '#2a2f3a', glove: '#1a1a1f', mask: 'goalie', sack: true, fast: true, skates: true }, passive: '+10% move speed.', abil: { id: 'turbo', name: 'Turbo', cd: 14, desc: '1.7x speed for 2.5s.' }, mods: { speed: .10 } },
  { id: 'dana', name: 'Decoy Dana', cost: 4000, tier: 'Pro', look: { skin: '#e0b898', hair: '#c0a060', hs: 'bun', jacket: '#c4c5ca', shirt: '#15161b', tie: '#c4c5ca', pants: '#15161b', glove: '#c4c5ca', mask: 'split', sack: true }, passive: 'Backup takes 14s instead of 10s.', abil: { id: 'decoy', name: 'Decoy', cd: 18, desc: 'A fake thief runs off and pulls cops after it.' }, mods: { backup: 4 } },
  { id: 'baron', name: 'The Candy Baron', cost: 6500, tier: 'Legend', look: { skin: '#e0b898', hair: '#ccc', hs: 'short', jacket: '#3a1018', shirt: '#d9d2c3', tie: '#b8923e', pants: '#1a0c10', glove: '#e6e0d2', hat: 'tophat', mask: 'skull', cape: '#1a0a10' }, passive: '+30% candy rewards.', abil: { id: 'bomb', name: 'Candy Bomb', cd: 20, desc: 'Toss candy. Nearby cops stop to eat it for 3s.' }, mods: { reward: .30 } },
  { id: 'phil', name: 'Phantom Phil', cost: 10000, tier: 'Legend', look: { skin: '#aab0b8', hair: '#889', hs: 'bald', jacket: '#3c4350', shirt: '#161920', tie: '#8ff0ff', pants: '#2b303b', glove: '#0c0d12', mask: 'wraith', sack: true, ghost: true }, passive: 'Hides 0.6s longer. Spots recharge in 6s.', abil: { id: 'blackout', name: 'Blackout', cd: 24, desc: 'All cop vision shrinks and they slow down for 4s.' }, mods: { hide: .6, hideCd: 4 } },
];
const UPGRADES = [
  { id: 'speed', name: 'Sneakers', desc: '+4% move speed per level' },
  { id: 'reach', name: 'Long Arms', desc: '+12% snatch reach per level' },
  { id: 'reward', name: 'Sweet Tooth', desc: '+10% candy rewards per level' },
  { id: 'stealth', name: 'Shadow Step', desc: 'Cop vision 5% shorter per level' },
  { id: 'hide', name: 'Steady Nerves', desc: '+0.1s before rustling per level' },
  { id: 'cd', name: 'Quick Hands', desc: 'Ability cooldown 6% shorter per level' },
];
const UP_COST = [150, 300, 600, 1000, 1600];
const CRY = [
  { id: 'classic', name: 'Classic Tears', cost: 0, desc: 'Two streams and a loud WAAAH.' },
  { id: 'fountain', name: 'Waterworks', cost: 300, desc: 'Tears shoot out like garden hoses.' },
  { id: 'tantrum', name: 'Full Tantrum', cost: 600, desc: 'Stomping, shaking, dust clouds.' },
  { id: 'snot', name: 'Snot Bubble', cost: 900, desc: 'A giant bubble that grows and pops.' },
  { id: 'faint', name: 'Dramatic Faint', cost: 1500, desc: 'Falls over. Sees stars. Very theatrical.' },
  { id: 'rainbow', name: 'Rainbow Sob', cost: 3000, desc: 'Sparkly rainbow tears.' },
  { id: 'flood', name: 'Tear Flood', cost: 5000, desc: 'Cries a puddle big enough for a rubber duck.' },
];
const COPSKINS = [
  { id: 'classic', name: 'Classic Blue', cost: 0, look: { shirt: '#1d2a4a', pants: '#12172a', tac: 'POLICE', hat: 'police', hatC: '#141b30', badge: true, belt: true, glove: '#111217', torch: true } },
  { id: 'sheriff', name: 'Sheriff', cost: 250, look: { shirt: '#7a6544', pants: '#3a2e20', hat: 'ranger', hatC: '#4e3c26', tac: 'SHERIFF', vestC: '#2b2419', badge: true, belt: true, torch: true } },
  { id: 'clown', name: 'Clown Patrol', cost: 450, look: { shirt: '#8f7a2a', stripe: '#7d2424', pants: '#24476b', hat: 'cap', hatC: '#7d2424', belt: true, mask: 'doll', torch: true } },
  { id: 'mountie', name: 'Mountie', cost: 700, look: { shirt: '#7d2224', pants: '#161a33', hat: 'ranger', hatC: '#5a4a30', belt: true, badge: true, torch: true } },
  { id: 'swat', name: 'SWAT', cost: 1000, look: { shirt: '#23262e', pants: '#16181e', hat: 'helmet', hatC: '#17191f', visor: true, mask: '#15161b', belt: true, tac: 'SWAT', glove: '#0d0d10', torch: true } },
  { id: 'pirate', name: 'Pirate Cop', cost: 1400, look: { shirt: '#b9b4a6', stripe: '#6e2226', pants: '#17181d', hat: 'tophat', hatC: '#6e2226', badge: true, belt: true, torch: true } },
  { id: 'santa', name: 'Santa Cop', cost: 2000, look: { shirt: '#7d1f24', pants: '#6a1a1f', hat: 'beanie', hatC: '#7d1f24', pom: '#d9dbe0', stache: true, belt: true, tac: 'POLICE', torch: true } },
  { id: 'disco', name: 'Disco Cop', cost: 2800, look: { shirt: '#7a2f6b', stripe: '#8f7a2a', pants: '#3d1f55', hat: 'cap', hatC: '#8f7a2a', shades: true, badge: true, torch: true } },
  { id: 'space', name: 'Space Cop', cost: 4000, look: { shirt: '#aeb6bf', pants: '#5c6b75', hat: 'helmet', hatC: '#6f97a3', visor: true, badge: true, belt: true, torch: true } },
  { id: 'chicken', name: 'Chicken Cop', cost: 800, joke: true, look: { skin: '#d8d4c6', hair: '#d8d4c6', hs: 'bald', shirt: '#c9c6bb', pants: '#8a6414', shoe: '#8a6414', hat: 'chicken', tac: 'POLICE', belt: true, torch: true } },
  { id: 'frog', name: 'Frog Patrol', cost: 1000, joke: true, look: { skin: '#5a8748', hair: '#5a8748', hs: 'bald', shirt: '#1d2a4a', pants: '#12172a', hat: 'frog', tac: 'POLICE', badge: true, belt: true, torch: true } },
  { id: 'kitty', name: 'Kitty Cop', cost: 1300, joke: true, look: { skin: '#d8a878', hair: '#8f5a2a', hs: 'short', shirt: '#1d2a4a', pants: '#12172a', hat: 'kitty', hatC: '#8f5a2a', minicap: true, tac: 'POLICE', belt: true, torch: true } },
  { id: 'bunny', name: 'Bunny Squad', cost: 1700, joke: true, look: { skin: '#e0b898', hair: '#c9c9cf', hs: 'short', shirt: '#7d5a68', pants: '#1d2a4a', hat: 'bunny', hatC: '#c9c9cf', minicap: true, tac: 'POLICE', belt: true, torch: true } },
  { id: 'dino', name: 'Dino Deputy', cost: 2400, joke: true, look: { skin: '#e0b898', hair: '#2c5a34', hs: 'short', shirt: '#2f5a38', pants: '#1f3d26', hat: 'dino', hatC: '#35683f', tac: 'POLICE', belt: true, torch: true } },
  { id: 'anime', name: 'Anime Girl Cop', cost: 3500, joke: true, look: { skin: '#e6c4ac', hair: '#a34a70', hs: 'twin', shirt: '#1d2a4a', pants: '#12172a', hat: 'animecap', iris: '#5a45a8', tac: 'POLICE', belt: true, torch: true } },
  { id: 'robo', name: 'Robo Officer', cost: 6000, look: { skin: '#7d8790', hair: '#6a747c', hs: 'bald', shirt: '#566069', pants: '#3b444a', hat: 'helmet', hatC: '#8f9aa2', visor: true, badge: true, belt: true, torch: true } },
];
const COP_LINES = {
  _: ["Where'd they go?!", "Not fair... should've just accepted jail!", 'They were RIGHT here!', 'Huh?! Gone again...', 'I need a vacation.', 'Anyone seen a kid with a sack?', 'This is going in my report.', 'Kids these days...', 'Was that a ghost?!', 'Come out, come out...', "I'm too old for this.", 'My boss is gonna kill me.', 'Sneaky little...!', 'Okay, okay... think.'],
  fatty: ['*munch* ...where\'d they go?', "I'll find them after this donut.", 'Too fast... need sugar.'],
  chicken: ['Baak baaak!', 'Bawk?! BAWK!', "Cluck... where'd they go?"],
  frog: ['Ribbit?', "Croak... lost 'em.", 'Ribbit ribbit?!'],
  kitty: ['Meow?!', "Hiss! Where'd they go?", 'Nya... not fair!'],
  bunny: ['*nose twitch* ...gone?', 'Hop hop... huh?'],
  dino: ['RAWR?!', 'Rawr... lost them.', 'Tiny arms... cannot catch...'],
  anime: ['Eh?! Doko?!', 'Mou~ not fair!', 'Baka thief! Come back!'],
  santa: ['Ho ho... NO!', "You're on the naughty list now!"],
  robo: ['TARGET LOST. RECALCULATING.', 'ERROR 404: THIEF NOT FOUND'],
  pirate: ['Arr?! Where be the scallywag?', 'Shiver me timbers, gone!'],
  clown: ['Honk?', "This isn't funny!"],
  swat: ['Suspect lost. Repeat, lost.', 'Go dark, they slipped us.'],
  disco: ["You can't hide from the groove!", 'Lost the beat... and the thief.'],
  space: ['Houston, we lost them.', 'No signal on the thief.'],
  sheriff: ['Varmint got away!', 'Dagnabbit!'],
  mountie: ["Sorry, eh? Where'd ya go?", 'Oh, come on, buddy!'],
  decoy: ['A DECOY?!', 'It was a fake!?', 'I chased a cardboard cutout...'],
  bush: ['Huh... nobody in there?', 'Just leaves...', 'Could have sworn...'],
};
function copSay(c, kind) {
  if (!c) return; shout(c, '?', 1.1);
  // only one officer talks at a time, with a breather between lines
  if ((c.sayCd || 0) > G.t || (G.sayNext || 0) > G.t || G.cops.some(o => o.say)) return; c.sayCd = G.t + 6; G.sayNext = G.t + 3.2;
  const own = kind ? COP_LINES[kind] : null, skin = COP_LINES[c.skin], fat = c.trait === 'fatty' ? COP_LINES.fatty : null;
  const pool = own && Math.random() < .6 ? own : skin && Math.random() < .75 ? skin : fat && Math.random() < .5 ? fat : own || COP_LINES._;
  c.say = { txt: pick(pool), t: 2.6 }; shout(c, '?', 1.1);
}
const TRAITS = { normal: { spd: 1, label: '' }, fat: { spd: .88, label: 'Fat: slower' }, skinny: { spd: 1.02, label: 'Skinny: a bit faster' }, fatty: { spd: .85, label: 'Donut lover: camps key spots' } };
const DIFFS = ['EASY', 'MEDIUM', 'HARD'], DM = [1, 1.5, 2.2];
const HIDE_NAMES = { bush: 'bush', locker: 'locker', trash: 'trash can', box: 'box', cabin: 'changing cabin', bookcart: 'book cart', cabinet: 'filing cabinet', popcorn: 'popcorn tub', armor: 'suit of armor', luggage: 'suitcase' };
const rewardFor = (mi, d) => ({ win: Math.round((40 + 12 * mi) * DM[d]), first: Math.round((120 + 40 * mi) * DM[d]) });

// ===== ENGINE =====
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
let G = null, VW = 0, VH = 0, DPR = 1, ZOOM = 1, FXON = false;
const KEYS = {};
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerpA = (a, b, t) => { let d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; return a + d * Math.min(1, t); };
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

let PCAP = 9; // PERF lowers this on slow devices
function resize() {
  if (!(innerWidth > 2 && innerHeight > 2)) return; // page hidden / zero size: keep the last good size
  DPR = Math.min(window.devicePixelRatio || 1, FXON ? FX.res : 2.5, PCAP); VW = innerWidth; VH = innerHeight;
  cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR);
  ZOOM = clamp(Math.min(VW / (12.5 * TILE), VH / (12 * TILE)), .8, 2.2);
}
addEventListener('resize', resize); resize();

const SKINS = ['#e2b994', '#d3a273', '#bf8a55', '#9c6433', '#6b4020', '#e6c3a6'];
const HAIRS = ['#33211a', '#17161a', '#8f7038', '#6b3b22', '#7d3f26', '#4e3a30', '#241810'];
const SHIRTS = ['#8d3a55', '#2f6285', '#3f6b48', '#94743a', '#5f3f74', '#96502f', '#35696f', '#8a3638'];

function solidAt(tx, ty) { if (!(tx >= 0 && ty >= 0 && tx < MW && ty < MH)) return true; const c = G.grid[ty][tx]; return c === '#' || c === 'T' || c === 't' || (c === 'W' && !G.waterOK) || c === 'H'; }
const POOL = () => G.th.W === 'pool';
function waterAt(x, y) { const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); return POOL() && tx >= 0 && ty >= 0 && tx < MW && ty < MH && G.grid[ty][tx] === 'W'; }
function opaqueAt(tx, ty) { if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true; const c = G.grid[ty][tx]; return c === '#' || c === 'T' || c === 'H'; }
const solidPx = (x, y) => solidAt(Math.floor(x / TILE), Math.floor(y / TILE));

function castRay(x, y, a, maxR) { // DDA against opaque tiles
  const dx = Math.cos(a), dy = Math.sin(a); let tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
  const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const tdx = Math.abs(TILE / (dx || 1e-9)), tdy = Math.abs(TILE / (dy || 1e-9));
  let mx = dx > 0 ? ((tx + 1) * TILE - x) / dx : (x - tx * TILE) / -dx; if (!isFinite(mx)) mx = 1e9;
  let my = dy > 0 ? ((ty + 1) * TILE - y) / dy : (y - ty * TILE) / -dy; if (!isFinite(my)) my = 1e9;
  let d = 0;
  while (d < maxR) {
    if (mx < my) { d = mx; mx += tdx; tx += sx; } else { d = my; my += tdy; ty += sy; }
    if (d >= maxR) return maxR;
    if (opaqueAt(tx, ty)) return d;
  }
  return maxR;
}
function los(x1, y1, x2, y2) { const d = dist(x1, y1, x2, y2); return castRay(x1, y1, Math.atan2(y2 - y1, x2 - x1), d) >= d - 1; }
function clearPath(x1, y1, x2, y2, r = 9) { // walkable straight segment with radius
  const d = dist(x1, y1, x2, y2), n = Math.ceil(d / 5);
  for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; if (solidPx(x - r, y - r) || solidPx(x + r, y - r) || solidPx(x - r, y + r) || solidPx(x + r, y + r)) return false; }
  return true;
}
function astar(sx, sy, gx, gy) {
  const s = [Math.floor(sx / TILE), Math.floor(sy / TILE)], g = [clamp(Math.floor(gx / TILE), 0, MW - 1), clamp(Math.floor(gy / TILE), 0, MH - 1)];
  if (solidAt(g[0], g[1])) { // snap goal to nearest walkable
    let best = null, bd = 1e9; for (let y = g[1] - 2; y <= g[1] + 2; y++) for (let x = g[0] - 2; x <= g[0] + 2; x++) if (!solidAt(x, y)) { const d = dist(x * TILE + 16, y * TILE + 16, gx, gy); if (d < bd) { bd = d; best = [x, y]; } }
    if (!best) return null; g[0] = best[0]; g[1] = best[1];
  }
  if (solidAt(s[0], s[1])) { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (!solidAt(s[0] + dx, s[1] + dy)) { s[0] += dx; s[1] += dy; break; } }
  const K = (x, y) => y * MW + x, open = [[0, s[0], s[1]]], gs = new Map([[K(s[0], s[1]), 0]]), from = new Map(), closed = new Set();
  const gk = K(g[0], g[1]); let found = false, it = 0;
  while (open.length && it++ < 3000) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
    const [, x, y] = open.splice(bi, 1)[0], k = K(x, y);
    if (k === gk) { found = true; break; } if (closed.has(k)) continue; closed.add(k);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const nx = x + dx, ny = y + dy; if (solidAt(nx, ny)) continue;
      if (dx && dy && (solidAt(x + dx, y) || solidAt(x, y + dy))) continue;
      const nk = K(nx, ny), ng = gs.get(k) + (dx && dy ? 1.414 : 1);
      if (ng < (gs.get(nk) ?? 1e9)) { gs.set(nk, ng); from.set(nk, k); const hx = Math.abs(nx - g[0]), hy = Math.abs(ny - g[1]); open.push([ng + Math.max(hx, hy) + .4142 * Math.min(hx, hy), nx, ny]); }
    }
  }
  if (!found) return null;
  const pts = []; let k = gk; while (k !== undefined && k !== K(s[0], s[1])) { pts.push([(k % MW) * TILE + 16, Math.floor(k / MW) * TILE + 16]); k = from.get(k); }
  pts.reverse(); if (pts.length) pts[pts.length - 1] = solidPx(gx, gy) ? pts[pts.length - 1] : [gx, gy];
  // string pulling
  const out = []; let cx = sx, cy = sy, i = 0;
  while (i < pts.length) { let j = pts.length - 1; while (j > i && !clearPath(cx, cy, pts[j][0], pts[j][1], 8)) j--; out.push(pts[j]); [cx, cy] = pts[j]; i = j + 1; }
  return out;
}
function moveEnt(e, dx, dy, r = 9, sf = solidAt) {
  e.x += dx; pushOut(e, r, sf); e.y += dy; pushOut(e, r, sf);
}
function pushOut(e, r, sf = solidAt) {
  const tx = Math.floor(e.x / TILE), ty = Math.floor(e.y / TILE);
  for (let y = ty - 1; y <= ty + 1; y++) for (let x = tx - 1; x <= tx + 1; x++) {
    if (!sf(x, y)) continue;
    const nx = clamp(e.x, x * TILE, x * TILE + TILE), ny = clamp(e.y, y * TILE, y * TILE + TILE);
    const dx = e.x - nx, dy = e.y - ny, d = Math.hypot(dx, dy);
    if (d < r) { if (d === 0) { e.y += r; continue; } e.x += dx / d * (r - d); e.y += dy / d * (r - d); }
  }
}
function randomFloorNear(x, y, rad) {
  for (let i = 0; i < 30; i++) { const a = Math.random() * 6.28, d = rnd(TILE, rad); const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE); if (!solidAt(tx, ty)) return [tx * TILE + 16, ty * TILE + 16]; }
  return [x, y];
}

// ---------- level setup ----------
const VENT_CLIMB = 2;
function startLevel(mi, diff, entry = 'front') {
  const tut = mi < 0, map = tut ? TUT_MAP : MAPS[mi], th = THEMES[map.theme];
  const ch = CHARS.find(c => c.id === SAVE.eq.char) || CHARS[0];
  const up = SAVE.up, S = diff * .6 + Math.max(0, mi - 1) * .35;
  const g = map.grid.map(r => [...r]);
  const plants = [];
  G = {
    plants, shade: null, mi, diff, map, th, grid: g, S, ch, t: 0, over: null, overT: 0, stolen: 0, kids: [], cops: [], hides: [], wps: [], parts: [], floats: [], items: [], decoys: [],
    policeIn: false, alertT: 0, backupT: -1, vanT: -1, vanArr: 0, blackT: 0, shake: 0, flash: 0, slow: 1, chasedT: 0, rustleA: 0,
    abCd: 0, pr: drawMapCanvas(map, Math.min(3, Math.max(2, Math.ceil(ZOOM * DPR))), plants),
    mods: {
      speed: 1 + up.speed * .04 + (ch.mods.speed || 0), reach: 1 + up.reach * .12 + (ch.mods.reach || 0),
      reward: 1 + up.reward * .1 + (ch.mods.reward || 0), stealth: 1 - up.stealth * .05 - (ch.mods.stealth || 0),
      hide: 1 + up.hide * .1 + (ch.mods.hide || 0), hideCd: 10 - (ch.mods.hideCd || 0), cd: 1 - up.cd * .06, backup: 10 + (ch.mods.backup || 0),
    },
  };
  G.shade = plants.shade;
  G.mini = drawMapCanvas(map, .6); // sharp enough for the big (tapped) mini-map
  G.cop = { // brain stats grow with S
    // harder = fewer extra bodies, but each officer sees further/wider, runs a bit faster and re-plans paths quicker
    viewR: Math.min(200, 135 + S * 10 + diff * 10), viewA: Math.min(.78, .56 + S * .035 + diff * .04), patrol: 58 + S * 6 + diff * 6,
    chase: 150 * Math.min(.86, .7 + S * .03 + diff * .03), chaseSee: 150 * Math.min(.98, .87 + S * .022 + diff * .03), detect: .7 + S * .26, memory: .35 + S * .14 + diff * .1, near: 26 + S * 7,
    maxPolice: mi <= 1 ? 1 + diff : 2 + (diff >= 1 ? 1 : 0) + (S > 3.5 ? 1 : 0), first: mi < 0 ? 1 : mi <= 1 ? (diff === 2 ? 2 : 1) : 2, backupN: 1,
    predict: S >= 1 || diff >= 1, searchHides: S >= 1.5, pullOut: S >= 2, flank: S >= 2.5 || diff === 2, radio: 120 + S * 70,
    repath: Math.max(.12, .3 - diff * .08 - S * .02), corner: mi >= 2, cornerR: 100 + Math.min(60, S * 12),
  };
  if (map.ease) { const e = map.ease; G.cop.chase *= e.spd; G.cop.chaseSee *= e.spd; G.cop.viewR *= e.view; G.cop.maxPolice = Math.max(1, G.cop.maxPolice + e.pol); G.cop.first = Math.max(1, G.cop.first + e.pol); if (e.corner === false) G.cop.corner = false; }
  if (mi <= 1) { const k = mi < 0 ? .72 : .88; /* the first two places are beginner-friendly */ G.cop.chase *= k; G.cop.chaseSee *= k; G.cop.viewR *= k; G.cop.patrol *= k; G.cop.detect *= .7; G.mods.hide *= mi < 0 ? 6 : 1.6; }
  G.tut = tut ? { step: 0, t: 0, caught: 0 } : null;
  const guardsWanted = tut ? 0 : diff === 2 ? 2 : 1;
  let gc = 0;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const c = g[y][x], px = x * TILE + 16, py = y * TILE + 16;
    if (c === 'P') { G.p = { x: px, y: py, vx: 0, vy: 0, svx: 0, svy: 0, face: 0, path: [], hidden: null, invis: 0, dashT: 0, turboT: 0, moving: false, steer: null, pendHide: null }; g[y][x] = '.'; }
    else if (c === 'K') { G.kids.push(mkKid(px, py)); g[y][x] = '.'; }
    else if (c === 'H') G.hides.push({ tx: x, ty: y, x: px, y: py, cd: 0, kind: th.H });
    else if (c === 'V') G.van = { tx: x, ty: y, x: px, y: py };
    else if (c === 'C') G.door = { x: px, y: py };
    else if (c === 'X') G.exit2 = { tx: x, ty: y, x: px, y: py, dx: x === 0 ? -1 : x === MW - 1 ? 1 : 0, dy: y === 0 ? -1 : y === MH - 1 ? 1 : 0 };
    else if (c === 'G') { g[y][x] = '.'; if (gc++ < guardsWanted) G.cops.push(mkCop('guard', px, py)); }
  }
  G.entry = entry; G.exposed = false; G.swap = null; G.story = tut ? null : STORY_ON; G.mode = tut ? null : MODE_ON; G.ms = {}; G.stat = { chased: 0, vent: 0, disgSnatch: 0, tattled: 0, hid: 0 };
  G.vents = (map.vents || []).map(([a, b]) => ({ a: [a[0] * TILE + 16, a[1] * TILE + 16], b: [b[0] * TILE + 16, b[1] * TILE + 16] }));
  if (entry === 'back' && G.exit2) { const e = G.exit2; G.p.x = e.x - e.dx * TILE; G.p.y = e.y - e.dy * TILE; }
  if (SAVE.introStyle === 'none' && !tut && !(entry === 'back' && G.exit2) && !(entry === 'vent' && G.vents.length)) { // van drop-off: you start right where the van lets you out
    const v = G.van, dx = v.tx === 0 ? -1 : v.tx === MW - 1 ? 1 : 0, dy = v.ty === 0 ? -1 : v.ty === MH - 1 ? 1 : 0, ix = v.tx - dx, iy = v.ty - dy;
    if (!solidAt(ix, iy)) { G.p.x = ix * TILE + 16; G.p.y = iy * TILE + 16; G.vanDrop = true; }
  }
  if (entry === 'vent' && G.vents.length) { // pop out of the vent end furthest from the patrols
    let best = null, bd = -1; for (const v of G.vents) for (const end of [v.a, v.b]) { const d = Math.min(...G.cops.map(c => dist(c.x, c.y, end[0], end[1])), 9999); if (d > bd) { bd = d; best = end; } }
    G.p.x = best[0]; G.p.y = best[1]; G.p.ventCd = 2.5;
  }
  if (!tut) { // kids show up in different spots every heist
    const p = G.p, open = [];
    for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
      if (solidAt(x, y)) continue; let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!solidAt(x + dx, y + dy)) n++;
      const px = x * TILE + 16, py = y * TILE + 16;
      if (n >= 6 && dist(px, py, p.x, p.y) > 190 && dist(px, py, G.van.x, G.van.y) > 90 && dist(px, py, G.door.x, G.door.y) > 110 && !G.hides.some(h => dist(h.x, h.y, px, py) < 40) && astar(p.x, p.y, px, py)) open.push([px, py]);
    }
    const spots = []; let minD = 150;
    while (spots.length < G.kids.length && minD > 40) {
      for (let tries = 0; tries < 400 && spots.length < G.kids.length; tries++) { const s = pick(open); if (s && spots.every(o => dist(o[0], o[1], s[0], s[1]) >= minD) && G.cops.every(c => dist(c.x, c.y, s[0], s[1]) > 60)) spots.push(s); }
      minD -= 25;
    }
    G.kids.forEach((k, i) => { if (spots[i]) { k.x = k.hx = k.tx = spots[i][0]; k.y = k.hy = k.ty = spots[i][1]; } });
  }
  G.prints = []; G.trkCop = null; G.total = G.kids.length; G.hideMap = {}; for (const h of G.hides) G.hideMap[h.ty * MW + h.tx] = h;
  // waypoints: farthest-point sampling over open tiles
  const cand = [];
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) { if (solidAt(x, y)) continue; let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!solidAt(x + dx, y + dy)) n++; if (n >= 6) cand.push([x * TILE + 16, y * TILE + 16]); }
  const wps = [cand[Math.floor(Math.random() * cand.length)]];
  while (wps.length < 18 && wps.length < cand.length) { let best = null, bd = -1; for (const c of cand) { let md = 1e9; for (const w of wps) md = Math.min(md, dist(c[0], c[1], w[0], w[1])); if (md > bd) { bd = md; best = c; } } if (bd < 70) break; wps.push(best); }
  for (const k of G.kids) { const [x, y] = randomFloorNear(k.x, k.y, 60); wps.push([x, y]); }
  G.wps = wps.map(([x, y]) => ({ x, y, last: -rnd(0, 20) }));
  for (const c of G.cops) newRoute(c);
  // ability state
  G.abCd = 0;
  // van side
  const v = G.van; v.dx = v.tx === 0 ? -1 : v.tx === MW - 1 ? 1 : 0; v.dy = v.ty === 0 ? -1 : v.ty === MH - 1 ? 1 : 0;
  v.px = v.x + v.dx * 56; v.py = v.y + v.dy * 50; v.ang = v.dx ? 0 : Math.PI / 2;
  const dr = G.door; dr.dx = Math.round((G.door.x - 16) / TILE) === 0 ? -1 : Math.round((dr.x - 16) / TILE) === MW - 1 ? 1 : 0; dr.dy = Math.round((dr.y - 16) / TILE) === 0 ? -1 : Math.round((dr.y - 16) / TILE) === MH - 1 ? 1 : 0;
  G.cars = []; G.lamps = []; G.staticLight = null; G.lightCfg = { amb: [1, 1, 1] };
  { // walk-in intro: you stroll in through the gate to your start spot
    const gate = entry === 'back' && G.exit2 ? G.exit2 : G.van;
    const pth = entry === 'vent' ? [] : astar(gate.x, gate.y, G.p.x, G.p.y) || [];
    const pts = entry === 'vent' ? [[G.p.x, G.p.y]] : [[gate.x + gate.dx * 40, gate.y + gate.dy * 40], [gate.x, gate.y], ...pth];
    let L = 0; for (let i = pts.length - 1; i > 0 && L < 320; i--) { L += dist(pts[i][0], pts[i][1], pts[i - 1][0], pts[i - 1][1]); if (L >= 320) { pts.splice(0, i - 1); break; } }
    const ist = SAVE.introStyle || 'plan';
    if (ist === 'none') G.intro = tut ? null : mkEnterIntro(entry, pth);
    else if (ist === 'plan') G.intro = { mode: 'plan', t: 0 };
    else if (ist === 'vs') G.intro = { mode: 'vs', t: 0, beeps: 0 };
    else { const [sx, sy] = pts.shift(); G.intro = { mode: 'walk', t: 0, pts, end: [G.p.x, G.p.y] }; G.p.x = sx; G.p.y = sy; }
  }
  folkSetup();
  if (G.mode) modeSetup();
  vaultSetup(); securitySetup(); prankSetup(); warmPlants();
  HUD.start(); FX.level(); FX.show(true);
}
const plainClothes = (me, k) => ({ skin: me.skin, hair: me.hair, hs: me.hs === 'bald' ? 'short' : me.hs, shirt: k.shirt, pants: '#2b303c', hat: 'cap', hatC: k.hatC || '#3a3f4a', backpack: '#3a3f4a', calm: true }); // your disguise: mask off, borrowed hoodie and cap
function mkKid(x, y) {
  const girl = Math.random() < .5;
  return { x, y, hx: x, hy: y, face: Math.PI / 2 + rnd(-1, 1), type: pick(CANDY_TYPES), stolen: false, cryT: 0, wT: rnd(1, 4), tx: x, ty: y, moving: false, ph: Math.random() * 10,
    look: { kid: true, holding: true, skin: pick(SKINS), hair: pick(HAIRS), hs: girl ? pick(['pig', 'long', 'bun']) : pick(['short', 'spiky', 'short']), shirt: pick(SHIRTS), pants: pick(['#2b3552', '#3d2e27', '#2a3238', '#4a2438', '#1f3f3a']), hat: Math.random() < .25 ? 'cap' : (girl && Math.random() < .4 ? 'bow' : null), hatC: pick(SHIRTS) } };
}
function mkCop(type, x, y) {
  const th = G.th, S = G.S;
  let trait = 'normal';
  if (type === 'police') { const r = Math.random(); trait = r < .2 ? 'fat' : r < .4 ? 'skinny' : r < .58 ? 'fatty' : 'normal'; }
  const eq = (SAVE.eqSkins && SAVE.eqSkins.length ? SAVE.eqSkins : ['classic']).map(id => COPSKINS.find(s => s.id === id)).filter(Boolean);
  const look = type === 'police'
    ? (() => { const sk = pick(eq.length ? eq : [COPSKINS[0]]); mkCop.skin = sk.id; return Object.assign({ skin: pick(SKINS), hair: pick(HAIRS), hs: 'short', stache: !sk.joke && Math.random() < .45, shades: !sk.joke && Math.random() < .25 }, sk.look, { body: trait }); })()
    : Object.assign({ skin: pick(SKINS), hair: pick(HAIRS), hs: 'short', belt: false }, th.guard);
  const skinId = type === 'police' ? mkCop.skin : null;
  return { type, trait, skin: skinId, x, y, face: rnd(0, 6.28), look, eatT: 0, state: 'patrol', path: [], route: [], ri: 0, wait: rnd(.3, 1.5), sus: 0, lost: 0, last: null, lastV: [0, 0], repath: 0, stun: 0, stunK: '', scan: 0, moving: false, ph: Math.random() * 10, mark: 0, markK: '', sawHide: null, search: [], blind: 0, decoy: null, name: type === 'police' ? 'Officer' : th.guard.name };
}
function newRoute(c) {
  // weighted, ever-changing patrol: favours places nobody checked recently, near candy (smarter = more)
  if (c.gum && G.mode && G.mode.id === 'duel' && duelRoute(c)) return;
  const camp = c.trait === 'fatty';
  const n = camp ? 2 + Math.floor(Math.random() * 2) : 4 + Math.floor(Math.random() * 3), route = []; let px = c.x, py = c.y;
  const taken = new Set(G.cops.filter(o => o !== c && o.route.length).map(o => o.route[o.ri]));
  for (let i = 0; i < n; i++) {
    let tot = 0; const ws = G.wps.map(w => {
      if (route.includes(w) || taken.has(w)) return 0;
      let wt = (G.t - w.last + 6);
      const near = G.kids.some(k => !k.stolen && dist(k.x, k.y, w.x, w.y) < 130); if (near) wt *= camp ? 12 : 1 + G.S * .5; else if (camp) wt *= .05;
      if (camp && G.vanT > 0) wt = dist(G.van.x, G.van.y, w.x, w.y) < 200 ? 50 : .01;
      const d = dist(px, py, w.x, w.y); wt *= 1 / (1 + d / 260); if (d < 40) wt *= .1;
      tot += wt; return wt;
    });
    let r = Math.random() * tot, sel = G.wps[0]; for (let j = 0; j < ws.length; j++) { r -= ws[j]; if (r <= 0) { sel = G.wps[j]; break; } }
    route.push(sel); px = sel.x; py = sel.y;
  }
  c.route = route; c.ri = 0; c.path = null;
}

// ---------- perception ----------
function canSee(c, x, y, ignoreHide) {
  const p = G.p;
  if (c.stun > 0 || c.blind > 0) return false;
  if (!ignoreHide && (p.hidden || p.invis > 0 || (p.crawl && p.crawl.phase === 'tunnel'))) return false;
  const d = dist(c.x, c.y, x, y);
  const R = G.cop.viewR * G.mods.stealth * (G.blackT > 0 ? .4 : 1) * (c.eatT > 0 ? .6 : 1) * (p.disg && !G.exposed && c.state !== 'chase' && x === p.x ? .65 : 1) * (p.shade && x === p.x ? (c.state === 'chase' ? SHADE_CHASE : SHADE_RANGE) : 1);
  if (d < G.cop.near * (G.blackT > 0 ? .5 : 1) && los(c.x, c.y, x, y)) return true;
  if (d > R) return false;
  const a = Math.atan2(y - c.y, x - c.x); let da = Math.abs(((a - c.face + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
  if (da > G.cop.viewA) return false;
  return los(c.x, c.y, x, y);
}
function shout(c, k, t = 1.2) { c.mark = t; c.markK = k; }
function goChase(c, x, y) { c.state = 'chase'; c.last = [x, y]; c.lost = 0; c.sus = 1; c.path = null; c.repath = 0; }
function investigate(c, x, y) {
  x = clamp(x, 40, MW * TILE - 40); y = clamp(y, 40, MH * TILE - 40);
  if (solidPx(x, y) || !astar(c.x, c.y, x, y)) { const r = randomFloorNear(x, y, 90); if (astar(c.x, c.y, r[0], r[1])) [x, y] = r; else [x, y] = randomFloorNear(c.x, c.y, 120); }
  c.state = 'invest'; c.last = [x, y]; c.path = null; c.repath = 0; c.prog = null;
  const pts = [], nS = 1 + Math.floor(G.S / 2);
  if (G.cop.searchHides) { const hs = G.hides.filter(h => dist(h.x, h.y, x, y) < 170).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y)).slice(0, 2); for (const h of hs) pts.push({ x: h.x, y: h.y, hide: h }); }
  while (pts.length < nS) { const [a, b] = randomFloorNear(x, y, 140); if (astar(x, y, a, b)) pts.push({ x: a, y: b }); else if (Math.random() < .3) break; }
  c.search = pts;
}
function radio(c, x, y) { // nearby officers hear the shout and come help
  for (const o of G.cops) if (o !== c && o.state !== 'chase' && o.stun <= 0 && dist(o.x, o.y, c.x, c.y) < G.cop.radio) { investigate(o, x, y); shout(o, '?'); }
}

// ---------- player actions ----------
function playerSpeed() { const p = G.p; let s = 160 * G.mods.speed; if (G.ms && G.ms.carry) s *= .75; if (p.turboT > 0) s *= 1.7; if (p.dashT > 0) s *= 3; return s; }
function nearHide() { if (hideBlocked()) return null; const p = G.p; let best = null, bd = 46; for (const h of G.hides) { const d = dist(p.x, p.y, h.x, h.y); if (d < bd && h.cd <= 0) { bd = d; best = h; } } return best; }
function hideAt(tx, ty) { return G.hideMap[ty * MW + tx]; }
function solidP(tx, ty) { // player can walk into available hiding spots
  if (tx >= 0 && ty >= 0 && tx < MW && ty < MH && G.grid[ty][tx] === 'H') { const h = hideAt(tx, ty); if (hideBlocked() && !(G.p.hidden && G.p.hidden.h === h)) return true; return !(h.cd <= 0 || (G.p.hidden && G.p.hidden.h === h)); }
  if (tx >= 0 && ty >= 0 && tx < MW && ty < MH && G.grid[ty][tx] === 'W' && POOL()) return false;
  return solidAt(tx, ty);
}
const pathLen = (x, y, pts) => { let L = 0; for (const [a, b] of pts) { L += dist(x, y, a, b); x = a; y = b; } return L; };
function goHide(h) { // walk straight into a spot from whichever side is quickest from where you are
  const p = G.p; if (!h || h.cd > 0 || hideBlocked()) return;
  p.pendHide = null;
  if (dist(p.x, p.y, h.x, h.y) < 50) { p.path = [[h.x, h.y]]; return; }
  let best = null, bl = 1e9;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const tx = h.tx + dx, ty = h.ty + dy; if (solidAt(tx, ty)) continue;
    const ax = tx * TILE + 16 - dx * 6, ay = ty * TILE + 16 - dy * 6;
    G.waterOK = POOL(); const pth = clearPath(p.x, p.y, ax, ay, 9) ? [[ax, ay]] : astar(p.x, p.y, ax, ay); G.waterOK = false;
    if (!pth) continue; const L = pathLen(p.x, p.y, pth) + 16; if (L < bl) { bl = L; best = pth; }
  }
  if (best) p.path = [...best, [h.x, h.y]];
}
function enterHide(h) {
  const p = G.p; if (!h || p.hidden || G.over) return; G.stat.hid++;
  p.hidden = { h, t: 0, rustled: false }; p.x = h.x; p.y = h.y; p.svx = p.svy = 0; p.path = []; p.pendHide = null; p.steer = null; p.freezeT = .3; p.hideLock = true;
  let searcher = null, bd = 1e9;
  for (const c of G.cops) {
    if (c.stun > 0 || c.enterDelay > 0) continue;
    const saw = (G.policeIn || G.exposed) && canSee(c, p.x, p.y, true) && (c.state === 'chase' || c.sus > .3 || G.alertT > 0);
    if (saw) { const d = dist(c.x, c.y, p.x, p.y); if (d < bd) { bd = d; searcher = c; } }
    if (c.state === 'chase' || saw) { c.lost = 99; c.sus = 0; shout(c, '?'); if (!saw && Math.random() < .7) copSay(c); }
  }
  if (searcher) { searcher.state = 'bsearch'; searcher.bush = h; searcher.bT = -1; searcher.path = null; }
  SFX.rustle(); burst(h.x, h.y, '#6ccf6c', 10);
}
function leaveHide() { const p = G.p; if (!p.hidden) return; const h = p.hidden.h; h.cd = G.mods.hideCd; p.hidden = null; burst(h.x, h.y, '#6ccf6c', 6); }
function exitHide(dir) { // walk out to a neighbouring tile
  const p = G.p; if (!p.hidden) return; const h = p.hidden.h; let best = null, bs = -9;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (solidAt(h.tx + dx, h.ty + dy)) continue; const s = dir ? dx * dir[0] + dy * dir[1] : Math.random(); if (s > bs) { bs = s; best = [(h.tx + dx) * TILE + 16, (h.ty + dy) * TILE + 16]; } }
  if (best) p.path = [best];
}
function useAbility() {
  if (!G || G.over || G.abCd > 0) return;
  const p = G.p, a = G.ch.abil; G.abCd = a.cd * G.mods.cd;
  const fx = Math.cos(p.face), fy = Math.sin(p.face);
  SFX.ability();
  switch (a.id) {
    case 'dash': p.dashT = .22; burst(p.x, p.y, '#fff', 10); break;
    case 'turbo': p.turboT = 2.5; break;
    case 'vanish': p.invis = 2.5; for (const c of G.cops) if (c.state === 'chase') { c.lost = 99; copSay(c); } break;
    case 'gum': G.items.push({ k: 'gum', x: p.x - fx * 14, y: p.y - fy * 14, life: 30 }); break;
    case 'peel': G.items.push({ k: 'peel', x: p.x - fx * 14, y: p.y - fy * 14, life: 30, r: Math.random() * 6 }); break;
    case 'smoke': for (let i = 0; i < 40; i++) G.parts.push({ x: p.x + rnd(-20, 20), y: p.y + rnd(-20, 20), vx: rnd(-60, 60), vy: rnd(-60, 60), life: rnd(1, 1.8), max: 1.8, col: '#cfd8dc', s: rnd(8, 16), k: 'smoke' });
      for (const c of G.cops) if (dist(c.x, c.y, p.x, p.y) < 120) { c.blind = 1.8; c.sus = 0; if (c.state === 'chase') investigate(c, p.x + rnd(-80, 80), p.y + rnd(-80, 80)); copSay(c); } if (G.dog && dist(G.dog.x, G.dog.y, p.x, p.y) < 120) dogStun(G.dog, 'smoke', 1.8); break;
    case 'bomb': { const bx = p.x + fx * 40, by = p.y + fy * 40; const t = solidPx(bx, by) ? [p.x, p.y] : [bx, by]; G.items.push({ k: 'bomb', x: t[0], y: t[1], life: 3.5 }); burst(t[0], t[1], '#ff4f8b', 24);
      for (const c of G.cops) if (dist(c.x, c.y, t[0], t[1]) < 140) { c.stun = 3; c.stunK = 'eat'; c.eat = t; c.sus = 0; c.state = 'invest'; c.search = []; c.last = [t[0], t[1]]; } if (G.dog && dist(G.dog.x, G.dog.y, t[0], t[1]) < 140) { dogStun(G.dog, 'eat', 3); popTxt({ x: G.dog.x, y: G.dog.y - 34, txt: 'nom nom', col: '#ff8fb8', life: 1.2 }); } break; }
    case 'decoy': { const d = { x: p.x, y: p.y, face: p.face, life: 4, path: null, look: G.ch.look }; let far = G.wps[0], fd = 0; for (const w of G.wps) { const dd = dist(w.x, w.y, p.x, p.y); if (dd > fd && dd < 420) { fd = dd; far = w; } } d.path = astar(p.x, p.y, far.x, far.y) || []; G.decoys.push(d);
      for (const c of G.cops) if (c.state === 'chase' || dist(c.x, c.y, p.x, p.y) < 260) { c.decoy = d; c.state = 'chase'; shout(c, '!'); } break; }
    case 'blackout': G.blackT = 4; G.flash = .6; break;
  }
}
function steal(k) {
  const p = G.p; if (p.disg) G.stat.disgSnatch++; k.stolen = true; k.cryT = 0; G.stolen++;
  SFX.steal(); HUD.hideHint(); G.shake = .18; G.hitStop = .07; G.punch = 1; k.jT = .4; HUD.bump();
  G.combo = G.t - (G.lastSteal ?? -9) < 5 ? (G.combo || 1) + 1 : 1; G.lastSteal = G.t;
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; G.parts.push({ x: k.x, y: k.y - 16, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, life: .35, max: .35, col: '#fff', s: 3, k: 'dot' }); }
  for (let i = 0; i < 14; i++) G.parts.push({ x: k.x, y: k.y - 18, vx: rnd(-90, 90), vy: rnd(-140, -30), g: 300, life: rnd(.5, .9), max: .9, col: pick(['#ff4f8b', '#ffd21f', '#fff', '#8b80be']), s: rnd(2, 4), k: 'dot' });
  G.parts.push({ k: 'candy', type: k.type, x: k.x + 8, y: k.y - 14, tx: p, life: .45, max: .45 });
  popTxt({ x: k.x, y: k.y - 58, txt: G.combo > 1 ? `x${G.combo} COMBO!` : pick(['SNATCHED!', 'YOINK!', 'MINE!', 'GOTCHA!', 'SWIPED!']), col: G.combo > 1 ? '#ff7eb6' : '#ffd21f', life: 1, big: 1 });
  const seen = G.cops.filter(c => canSee(c, p.x, p.y, true));
  if (!G.policeIn) {
    G.policeIn = true; spawnPolice(G.cop.first); HUD.banner('POLICE INBOUND!', 2.2);
  } else if (seen.length && G.backupT < 0 && G.cops.filter(c => c.type === 'police').length < G.cop.maxPolice) {
    G.backupT = G.mods.backup; HUD.banner('BACKUP CALLED!', 2.2); shout(seen[0], '!', 2);
  }
  const quiet = G.tut && p.disg && !seen.length; // tutorial: a disguised snatch nobody saw stays quiet
  greedyGrab();
  if (!quiet) { G.alertT = 5; for (const c of G.cops) if (c.stun <= 0) { goChase(c, p.x, p.y); c.decoy = null; } }
  k.tattle = null;
  if (seen.length && p.disg) { p.disg = null; popTxt({ x: p.x, y: p.y - 88, txt: 'DISGUISE BLOWN!', col: '#ff6060', life: 1.4, big: 1 }); }
  if (!G.tut) { let n = 0; for (const o of G.kids) if (o !== k && !o.stolen && !o.tattle && !(G.noiseT > 0) && ((G.mode && G.mode.mut.tattle) || (dist(o.x, o.y, p.x, p.y) < 230 && los(o.x, o.y - 10, p.x, p.y - 10)))) { o.tattle = { t: 0 }; o.say = { txt: pick(['THIEF!!', 'I SAW THAT!', "I'm telling!!"]), t: 1.6 }; n++; } if (n) HUD.banner(n > 1 ? `${n} KIDS ARE TATTLING!` : 'A KID IS TATTLING! STOP THEM!', 2.2); }
  if (G.mode) modeSteal(k);
  if (G.stolen >= G.total) { G.vanT = 20; G.vanArr = 0; HUD.banner(G.exit2 ? 'ESCAPE: VAN OR MANHOLE!' : 'GET TO THE VAN!', 2.5, true); SFX.horn(); }
}
function spawnPolice(n) {
  const d = G.door, p = G.p; SFX.siren();
  // never spawn on top of the thief: use the police door if it's far enough, otherwise the farthest edge of the map
  let sx = d.x, sy = d.y, useDoor = dist(d.x, d.y, p.x, p.y) >= 320;
  if (!useDoor) {
    const edge = [];
    for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) if ((x === 1 || y === 1 || x === MW - 2 || y === MH - 2) && !solidAt(x, y)) edge.push([x * TILE + 16, y * TILE + 16]);
    const far = edge.filter(([x, y]) => dist(x, y, p.x, p.y) >= 320 && !los(x, y, p.x, p.y));
    const pool = far.length ? far : edge.sort((a, b) => dist(b[0], b[1], p.x, p.y) - dist(a[0], a[1], p.x, p.y)).slice(0, 4);
    [sx, sy] = pick(pool);
  } else G.cars.push({ t: 0 });
  for (let i = 0; i < n; i++) {
    const c = mkCop('police', sx, sy); c.enterDelay = i * .45; G.cops.push(c); if (TRAITS[c.trait].label) setTimeout(() => G && popTxt({ x: c.x, y: c.y - 88, txt: TRAITS[c.trait].label, col: '#fff', life: 1.6 }), (c.enterDelay + .5) * 1000);
    if (!useDoor) burst(sx, sy, '#4d8bff', 12);
    goChase(c, p.x, p.y);
  }
  dogArrive(); storyGum();
}
function busted(why) {
  if (G.tut && !G.over) { // tutorial: no jail, just a reset
    const p = G.p; if (p.hidden) leaveHide(); p.x = G.tut.safe[0]; p.y = G.tut.safe[1]; p.svx = p.svy = 0; p.path = []; G.alertT = 0; G.tut.caught++;
    for (const c of G.cops) { c.x = G.door.x; c.y = G.door.y + 40; c.state = 'patrol'; c.sus = 0; c.stun = 1.5; c.stunK = 'eat'; c.eat = null; newRoute(c); }
    popTxt({ x: p.x, y: p.y - 88, txt: 'CAUGHT! (in a real heist: jail)', col: '#ff4040', life: 2, big: 1 }); SFX.alert(); return; }
  if (G.over) return; G.over = 'caught'; G.overT = 0; G.why = why;
  G.cause = /van left/i.test(why) ? 'van' : /Pulled out|Found inside/.test(why) ? 'hide' : G.vanT > 0 ? 'vanrun' : G.alertT > 0 ? 'alert' : (G.cop.corner && G.cops.some(c => c.block)) ? 'corner' : G.stolen === 0 ? 'early' : 'chase';
  G.abReady = G.abCd <= 0; SFX.busted(); G.shake = .5; HUD.banner('BUSTED!', 3); }
function escaped() { if (G.over) return; G.over = 'win'; G.overT = 0; SFX.win(); }

// ---------- update ----------
function update(dt) {
  if (G.mode && G.mode.mut.turbo && !G.over) dt *= 1.5;
  const p = G.p, cop = G.cop; G.t += dt;
  if (G.over) { G.overT += dt; G.slow = Math.max(.15, G.slow - dt * 2); dt *= G.slow; if (G.overT > 1.3) { const o = G.over; G.over = 'done'; HUD.stop(); if (G.mode) { modeEnd(o); return; } if (o === 'caught') Scenes.jail(); else if (!G.tut && SAVE.replay !== false && G.rec && G.rec.length > 8) Scenes.replay(); else Scenes.van(); return; } updateFx(dt); return; }
  G.slow = 1;
  G.punch = Math.max(0, (G.punch || 0) - dt * 5);
  if (G.hitStop > 0) { G.hitStop -= dt; updateFx(dt * .2); return; }
  // timers
  for (const k of ['alertT', 'blackT', 'shake', 'flash']) G[k] = Math.max(0, G[k] - dt);
  G.abCd = Math.max(0, G.abCd - dt); p.invis = Math.max(0, p.invis - dt); p.dashT = Math.max(0, p.dashT - dt); p.turboT = Math.max(0, p.turboT - dt);
  for (const h of G.hides) h.cd = Math.max(0, h.cd - dt);
  if (G.backupT >= 0) { G.backupT -= dt; if (G.backupT < 0) { spawnPolice(G.cop.backupN); HUD.banner('BACKUP ARRIVED|more cops on the scene', 1.8); G.backupT = -1; } }
  G.hot = (G.alertT > 0 && !p.hidden && p.invis <= 0) || G.cops.some(c => c.state === 'chase' && !c.decoy && c.stun <= 0 && !(c.enterDelay > 0) && c.lost < .6);
  folkUpdate(G.intro ? 0 : dt);
  if (G.vanT >= 0) { G.vanArr = Math.min(1, G.vanArr + dt / 1.2); if (!G.hot) G.vanT -= dt; if (G.tut) G.vanT = Math.max(G.vanT, 9); if (G.vanT <= 0) { G.vanT = 0; busted('The getaway van left without you!'); } }
  if (G.intro && G.intro.mode === 'plan') { // blueprint fly-over
    const I = G.intro; I.t += dt; if (I.t >= 3.3) { G.intro = null; HUD.banner('GO!', .8, true); SFX.horn(); }
    updateFx(dt); HUD.tick(dt); return;
  }
  if (G.intro && G.intro.mode === 'vs') { // fighter-style intro: splash, then 3-2-1-GO
    const I = G.intro; I.t += dt; const k = Math.floor((I.t - 1.7));
    if (I.t > 1.7 && k > I.beeps - 1 && I.beeps < 3) { I.beeps++; SFX.tone(440, .18, 'square', .08); }
    if (I.t >= 4.7) { G.intro = null; HUD.banner('GO!', .8, true); SFX.tone(880, .35, 'square', .09); SFX.horn(); }
    updateFx(dt); HUD.tick(dt); return;
  }
  if (G.intro && G.intro.mode === 'enter') { updateEnterIntro(G.intro, dt); for (const c of G.cops) updateCop(c, dt); updateFx(dt); HUD.tick(dt); return; }
  if (G.intro) {
    const I = G.intro; I.t += dt;
    if (!I.pts.length) { G.intro = null; p.moving = false; HUD.banner('GO!', 1, true); SFX.horn(); }
    else { const [tx, ty] = I.pts[0], d = dist(tx, ty, p.x, p.y); if (d < 4) I.pts.shift(); else { const s = Math.min(d, 175 * dt); p.x += (tx - p.x) / d * s; p.y += (ty - p.y) / d * s; p.face = lerpA(p.face, Math.atan2(ty - p.y, tx - p.x), dt * 12); p.moving = true; } }
    for (const c of G.cops) updateCop(c, dt); for (const k of G.kids) { k.ph += 0; } updateFx(dt); HUD.tick(dt); return;
  }
  // ----- getaway replay recorder: a light snapshot every 0.12s -----
  if (!G.tut) { G.recT = (G.recT || 0) - dt; if (G.recT <= 0) { G.recT = .12; const R = G.rec || (G.rec = []);
    R.push({ x: p.x, y: p.y, h: p.hidden || (p.crawl && p.crawl.phase === 'tunnel') ? 1 : 0, k: G.kids.map(k => k.stolen ? 0 : [k.x | 0, k.y | 0]), c: G.cops.filter(c => !(c.enterDelay > 0)).map(c => [c.x | 0, c.y | 0, c.state === 'chase' ? 1 : 0]), g: G.dog && !(G.dog.wait > 0) ? [G.dog.x | 0, G.dog.y | 0] : 0 });
    if (R.length > 3000) G.rec = R.filter((_, i) => i % 2 === 0); } }
  // ----- vents: crawl through to the other end -----
  p.ventCd = Math.max(0, (p.ventCd || 0) - dt); for (const v of G.vents) if (v.sealed) v.sealT = (v.sealT || 0) + dt;
  if (p.crawl && p.crawl.phase === 'in') { const C = p.crawl; C.t += dt; p.moving = false;
    if (!C.seen && !G.tut && (G.policeIn || G.exposed)) { const wit = G.cops.find(c => c.stun <= 0 && !(c.enterDelay > 0) && !c.decoy && canSee(c, p.x, p.y, true)); if (wit) { C.seen = wit; ventSeen(wit, C.v, C.to); } }
    if (Math.random() < dt * 5) SFX.tone(rnd(180, 260), .04, 'square', .02);
    if (C.t >= VENT_CLIMB) { C.phase = 'tunnel'; C.t = 0; G.stat.vent++; SFX.noise(.2, .1); burst(C.from[0], C.from[1], '#9aa3b0', 8); }
  } else if (p.crawl) { const C = p.crawl; C.t += dt; if (Math.random() < dt * 14) for (const e of [C.from, C.to]) G.parts.push({ x: e[0] + rnd(-8, 8), y: e[1] + rnd(-6, 6), vx: rnd(-20, 20), vy: rnd(-40, -10), life: .4, max: .4, col: '#9aa3b0', s: 2, k: 'dot' });
    if (C.t >= .8) { p.x = C.to[0]; p.y = C.to[1]; p.crawl = null; p.ventCd = 3; p.svx = p.svy = 0; burst(p.x, p.y, '#cfd6de', 12); SFX.noise(.15, .1); if (C.seen) { for (const c of G.cops) if (c.state === 'chase' || c === C.seen) { c.last = [p.x, p.y]; c.lost = 0; c.path = null; c.repath = 0; } } else for (const c of G.cops) if (c.state === 'chase') { c.lost = 99; copSay(c); } } }
  // ----- player movement -----
  let mx = 0, my = 0;
  if (KEYS.a || KEYS.arrowleft) mx--; if (KEYS.d || KEYS.arrowright) mx++; if (KEYS.w || KEYS.arrowup) my--; if (KEYS.s || KEYS.arrowdown) my++;
  if (p.freezeT > 0) { p.freezeT -= dt; mx = my = 0; }
  if (mx || my) { p.path = []; p.steer = null; p.pendHide = null; }
  if (p.steer) { const L = Math.hypot(p.steer[0], p.steer[1]); if (L > 8) { const m = Math.min(1, (L - 8) / 46); mx = p.steer[0] / L * m; my = p.steer[1] / L * m; } }
  if (!mx && !my && p.path.length) { const [tx, ty] = p.path[0], d = dist(tx, ty, p.x, p.y); if (d < 5) p.path.shift(); else { mx = (tx - p.x) / d; my = (ty - p.y) / d; } }
  if (p.pendHide && !p.path.length) { if (p.pendHide.cd <= 0 && dist(p.x, p.y, p.pendHide.x, p.pendHide.y) < 56) p.path = [[p.pendHide.x, p.pendHide.y]]; p.pendHide = null; }
  if (p.dashT > 0 && !mx && !my) { mx = Math.cos(p.face); my = Math.sin(p.face); }
  if (p.freezeT > 0) { mx = my = 0; }
  if (p.crawl) { mx = my = 0; p.path = []; }
  // outfit swap: hold still next to a kid for 5 seconds
  if (G.swap) {
    const S = G.swap, k = S.k, userMove = KEYS.w || KEYS.a || KEYS.s || KEYS.d || KEYS.arrowup || KEYS.arrowdown || KEYS.arrowleft || KEYS.arrowright || (p.steer && Math.hypot(p.steer[0], p.steer[1]) > 14) || p.path.length;
    if (userMove || dist(p.x, p.y, k.x, k.y) > 76 || p.hidden) { G.swap = null; popTxt({ x: p.x, y: p.y - 88, txt: 'swap cancelled', col: '#fff', life: .9 }); }
    else {
      S.t += dt; mx = my = 0; k.moving = false; k.face = Math.atan2(p.y - k.y, p.x - k.x);
      const witness = G.cops.find(c => c.stun <= 0 && !(c.enterDelay > 0) && canSee(c, p.x, p.y, true));
      if (witness) { // seen mid-swap: everyone knows who you are now
        G.swap = null; if (G.tut) { G.tut.msg = '<em>A cop SAW you swapping!</em> Get away from him, then try again where no cop is looking.'; HUD.coach(); } else G.exposed = true; goChase(witness, p.x, p.y); shout(witness, '!', 1.6); witness.say = { txt: pick(["HEY! That's the thief!", 'Why are you taking that kid\'s clothes?!', 'Suspicious much?!']), t: 2.4 }; radio(witness, p.x, p.y);
        HUD.banner('SPOTTED SWAPPING OUTFITS!', 2.2); SFX.alert();
      } else if (S.t >= 5) {
        p.disg = plainClothes(G.ch.look, k.look); k.noOutfit = true; k.look = Object.assign({}, k.look, { shirt: '#6d7078', short: true, hat: null });
        k.say = { txt: pick(['MY CLOTHES!', 'Hey! Give those back!', 'MOOOM!']), t: 2.4 }; G.swap = null;
        HUD.banner('DISGUISED!|cops barely notice you', 2, true); SFX.buy();
      }
    }
  }
  // after hopping into a spot: stay put until 0.3s pass AND you let go of the stick/keys once
  if (p.hideLock) { const held = KEYS.w || KEYS.a || KEYS.s || KEYS.d || KEYS.arrowup || KEYS.arrowdown || KEYS.arrowleft || KEYS.arrowright || PT.down; if (!held && p.freezeT <= 0) p.hideLock = false; else { mx = my = 0; p.path = []; } }
  if (!p.hidden) p.hideLock = false;
  { // smoothed velocity: quick to start, quick to stop, no jitter
    const l = Math.hypot(mx, my), sp = playerSpeed() * (p.hidden ? .6 : p.swim ? .66 : 1), m = Math.min(1, l);
    const tvx = l ? mx / l * sp * m : 0, tvy = l ? my / l * sp * m : 0, k = Math.min(1, dt * (l ? 16 : 22));
    p.svx += (tvx - p.svx) * k; p.svy += (tvy - p.svy) * k; if (p.dashT > 0) { p.svx = tvx; p.svy = tvy; }
    mx = p.svx; my = p.svy;
  }
  if (Math.hypot(mx, my) > 6) {
    const ox = p.x, oy = p.y; moveEnt(p, mx * dt, my * dt, 9, solidP);
    if (Math.abs(p.x - ox) < Math.abs(mx * dt) * .3) p.svx *= .5; if (Math.abs(p.y - oy) < Math.abs(my * dt) * .3) p.svy *= .5;
    p.face = lerpA(p.face, Math.atan2(my, mx), dt * 12); p.moving = true;
    if (!p.hidden && Math.random() < dt * (p.dashT > 0 || p.turboT > 0 ? 30 : 6)) G.parts.push({ x: p.x + rnd(-4, 4), y: p.y, vx: rnd(-10, 10), vy: rnd(-20, -5), life: .4, max: .4, col: '#ffffff88', s: rnd(2, 4), k: 'dot' });
  } else p.moving = false;
  // pool: hop in, swim, hop out dripping wet
  { const inW = waterAt(p.x, p.y);
    if (inW !== !!p.swim) {
      p.swim = inW; p.jumpT = .35; SFX.noise(.3, .16); for (let i = 0; i < 16; i++) G.parts.push({ x: p.x + rnd(-6, 6), y: p.y - 4, vx: rnd(-90, 90), vy: rnd(-150, -40), g: 360, life: .6, max: .6, col: '#bfe9ff', s: rnd(2, 4), k: 'dot' });
      if (inW) { // some chasers dive in after you, the rest go round the edge
        const ch = G.cops.filter(c => c.state === 'chase' || G.alertT > 0).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y));
        ch.slice(0, Math.ceil(ch.length / 2)).forEach(c => { c.swimmer = 14; c.path = null; popTxt({ x: c.x, y: c.y - 88, txt: 'SPLASH!', col: '#8fd6ff', life: 1 }); });
      } else { p.wetT = 20; p.lpx = null; popTxt({ x: p.x, y: p.y - 88, txt: 'DRIPPING WET!', col: '#8fd6ff', life: 1.4, big: 1 }); }
    }
    p.jumpT = Math.max(0, (p.jumpT || 0) - dt);
    if (p.wetT > 0 && !p.swim) { p.wetT -= dt; if (p.lpx === undefined || p.lpx === null) { p.lpx = p.x; p.lpy = p.y; } const ox = p.lpx, oy = p.lpy; if (dist(ox, oy, p.x, p.y) > 18) { p.lpx = p.x; p.lpy = p.y; p.side = -(p.side || 1); G.prints.push({ x: p.x + Math.cos(p.face + Math.PI / 2) * 3 * p.side, y: p.y + Math.sin(p.face + Math.PI / 2) * 3 * p.side, a: p.face, t: G.t, w: p.wetT / 20 }); if (G.prints.length > 160) G.prints.shift(); } if (Math.random() < dt * 8) G.parts.push({ x: p.x + rnd(-6, 6), y: p.y - rnd(6, 24), vx: 0, vy: 40, life: .4, max: .4, col: '#8fd6ff', s: 1.6, k: 'dot' }); }
  }
  // step onto a vent grate to crawl through
  if (!p.hidden && !p.crawl && !p.swim && p.ventCd <= 0 && !G.swap) for (const v of G.vents) if (!v.sealed) for (const [e, o] of [[v.a, v.b], [v.b, v.a]]) if (!p.crawl && dist(p.x, p.y, e[0], e[1]) < 12) { p.crawl = { from: e, to: o, t: 0, seen: null, v, phase: 'in' }; p.x = e[0]; p.y = e[1] + 2; p.svx = p.svy = 0; p.path = []; SFX.noise(.2, .08);
  }
  // in a hiding spot? (based on where your feet are)
  { const tx = Math.floor(p.x / TILE), ty = Math.floor(p.y / TILE), h = G.grid[ty] && G.grid[ty][tx] === 'H' ? hideAt(tx, ty) : null;
    if (h && p.hidden && p.hidden.h !== h) { leaveHide(); }
    if (h && !p.hidden && h.cd <= 0) enterHide(h); else if (!h && p.hidden) leaveHide(); }
  if (p.hidden) {
    p.hidden.t += dt * (p.moving ? 1 : .25); const lim = 1.0 * G.mods.hide;
    if (p.hidden.t > lim && !p.hidden.rustled) {
      p.hidden.rustled = true; G.rustleA = 1; SFX.alarm(); HUD.banner('RUSTLED!', 1.5);
      G.alertT = Math.max(G.alertT, 2.5);
      for (const c of G.cops) if (c.stun <= 0) { goChase(c, p.x, p.y); shout(c, '!'); }
    }
    if (p.moving && Math.random() < dt * 12) G.parts.push({ x: p.x + rnd(-12, 12), y: p.y + rnd(-14, 4), vx: rnd(-30, 30), vy: rnd(-50, -15), g: 120, life: .5, max: .5, col: G.th.H === 'bush' ? '#4caf50' : '#bbb', s: 2.5, k: 'dot' });
  } else {
    const reach = 30 * G.mods.reach * (p.swim || p.crawl || G.swap ? 0 : 1);
    for (const k of G.kids) if (!k.stolen && !k.noCandy && dist(k.x, k.y - 6, p.x, p.y) < reach && !(G.tut && G.tut.step < TUT_SNATCH2 && G.stolen >= 1)) steal(k);
    const atExit = (G.exit2 && dist(p.x, p.y, G.exit2.x, G.exit2.y) < 24); G.viaExit = atExit && dist(p.x, p.y, G.van.x, G.van.y) >= 26;
    if (G.vanT > 0 && G.vanArr >= 1 && (dist(p.x, p.y, G.van.x, G.van.y) < 26 || atExit)) { if (!G.hot) escaped(); else if (G.t - (G.vanNag || -9) > 1.5) { G.vanNag = G.t; popTxt({ x: p.x, y: p.y - 88, txt: 'LOSE THE COPS FIRST!', col: '#ff4040', life: 1.3, big: 1 }); SFX.horn(); } }
  }
  // ----- kids -----
  for (const k of G.kids) {
    k.jT = Math.max(0, (k.jT || 0) - dt); if (k.say && (k.say.t -= dt) <= 0) k.say = null;
    if (k.stolen) { k.cryT += dt; k.moving = false; continue; }
    if (G.swap && G.swap.k === k) continue;
    if (k.tattle) { // run to the nearest adult and point you out
      const T = k.tattle; T.t += dt; const cs = G.cops.filter(c => c.stun <= 0 && !(c.enterDelay > 0)); let c = null, cd = 1e9; for (const o of cs) { const d = dist(o.x, o.y, k.x, k.y); if (d < cd) { cd = d; c = o; } }
      if (!c || T.t > 14) { k.tattle = null; }
      else if (cd < 36) { G.stat.tattled++; goChase(c, p.x, p.y); shout(c, '!', 1.4); k.tattle = null; k.say = { txt: pick(["That kid stole my friend's candy!", 'THERE! THAT ONE!', 'Mister, a thief!']), t: 2.4 }; popTxt({ x: c.x, y: c.y - 88, txt: 'TATTLED!', col: '#ff6060', life: 1.3, big: 1 }); SFX.alert(); radio(c, p.x, p.y); k.wT = 0; }
      else { G.waterOK = false; const path = (T.rp = (T.rp || 0) - dt) <= 0 ? (T.path = astar(k.x, k.y, c.x, c.y) || [], T.rp = .5, T.path) : T.path || []; let tx = c.x, ty = c.y; if (path.length) { [tx, ty] = path[0]; if (dist(tx, ty, k.x, k.y) < 8) path.shift(); } const d = dist(tx, ty, k.x, k.y) || 1; moveEnt(k, (tx - k.x) / d * 105 * dt, (ty - k.y) / d * 105 * dt, 7); k.face = Math.atan2(ty - k.y, tx - k.x); k.moving = true; }
      continue;
    }
    k.wT -= dt;
    if (k.wT <= 0) { k.wT = rnd(2, 5); const [x, y] = randomFloorNear(k.hx, k.hy, 40); k.tx = x; k.ty = y; }
    const d = dist(k.tx, k.ty, k.x, k.y);
    if (d > 3) { k.moving = true; moveEnt(k, (k.tx - k.x) / d * 30 * dt, (k.ty - k.y) / d * 30 * dt, 7); k.face = Math.atan2(k.ty - k.y, k.tx - k.x); } else k.moving = false;
  }
  // ----- items -----
  if (G.dog && G.dog.stun <= 0 && !(G.dog.wait > 0)) for (const it of G.items) if (it.life > 0 && (it.k === 'gum' || it.k === 'peel') && dist(G.dog.x, G.dog.y, it.x, it.y) < 14) { dogStun(G.dog, it.k, 2.5); it.life = 0; SFX.slip(); break; }
  for (const it of G.items) { it.life -= dt; if (it.k === 'gum' || it.k === 'peel') for (const c of G.cops) if (c.stun <= 0 && dist(c.x, c.y, it.x, it.y) < 15) { c.stun = it.k === 'gum' ? 2.5 : 2; c.stunK = it.k; it.life = 0; popTxt({ x: c.x, y: c.y - 88, txt: it.k === 'gum' ? 'STUCK!' : 'WHOOPS!', col: '#fff', life: 1 }); SFX.slip(); } }
  G.items = G.items.filter(i => i.life > 0);
  for (const d of G.decoys) { d.life -= dt; if (d.path && d.path.length) { const [tx, ty] = d.path[0], dd = dist(tx, ty, d.x, d.y); if (dd < 6) d.path.shift(); else { d.x += (tx - d.x) / dd * 165 * dt; d.y += (ty - d.y) / dd * 165 * dt; d.face = Math.atan2(ty - d.y, tx - d.x); } } if (d.life <= 0) { burst(d.x, d.y, '#fff', 16); for (const c of G.cops) if (c.decoy === d) { c.decoy = null; investigate(c, d.x, d.y); copSay(c, 'decoy'); } } }
  G.decoys = G.decoys.filter(d => d.life > 0);
  shadeUpdate(dt); dogUpdate(dt); vaultUpdate(dt); securityUpdate(dt); prankUpdate(dt);
  // ----- cops -----
  let chased = false;
  for (const c of G.cops) { updateCop(c, dt); if (c.state === 'chase' && !c.decoy) chased = true; }
  G.chasedT = chased ? Math.min(1, G.chasedT + dt * 2) : Math.max(0, G.chasedT - dt);
  for (const car of G.cars) car.t += dt;
  // later maps: extra chasers spread out to block your escape routes instead of bunching up
  G.blockT = (G.blockT || 0) - dt;
  if (G.cop.corner && G.blockT <= 0) {
    G.blockT = .45; for (const c of G.cops) c.block = null;
    const ch = G.cops.filter(c => c.state === 'chase' && !c.decoy && c.stun <= 0 && !(c.enterDelay > 0)).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y));
    if (ch.length >= 2 && !p.hidden) {
      const lead = ch[0], R = G.cop.cornerR, outs = [];
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = p.x + Math.cos(a) * R, y = p.y + Math.sin(a) * R; if (!solidPx(x, y) && x > 20 && y > 20 && x < MW * TILE - 20 && y < MH * TILE - 20 && clearPath(p.x, p.y, x, y, 6)) outs.push({ x, y, s: dist(x, y, lead.x, lead.y) }); }
      if (G.vanT > 0) { outs.push({ x: G.van.x, y: G.van.y - 30, s: 9999 }); if (G.exit2) outs.push({ x: G.exit2.x - G.exit2.dx * 40, y: G.exit2.y - G.exit2.dy * 40, s: 9998 }); }
      outs.sort((a, b) => b.s - a.s);
      const free = ch.slice(1); const used = [];
      for (const o of outs) { if (!free.length) break; if (used.some(u => dist(u.x, u.y, o.x, o.y) < R * .9)) continue; free.sort((a, b) => dist(a.x, a.y, o.x, o.y) - dist(b.x, b.y, o.x, o.y)); const c = free.shift(); c.block = [o.x, o.y]; used.push(o); }
    }
  }
  if (G.tut) tutUpdate(dt);
  if (G.mode) modeUpdate(dt);
  updateFx(dt);
  HUD.tick(dt);
}
// a cop spotted wet footprints: the crew nearby picks ONE officer to follow them (never a fat one unless they're all fat)
const isFat = c => c.trait === 'fat' || c.trait === 'fatty';
function pickTracker(spot, f) {
  const crew = G.cops.filter(o => o === spot || (!(o.enterDelay > 0) && !(o.stun > 0) && !o.sealJob && !o.decoy && (o.state === 'patrol' || o.state === 'invest') && dist(o.x, o.y, spot.x, spot.y) < 280));
  const slim = crew.filter(o => !isFat(o)), pool = slim.length ? slim : crew;
  const go = pool.includes(spot) ? spot : pool.reduce((a, b) => dist(b.x, b.y, spot.x, spot.y) < dist(a.x, a.y, spot.x, spot.y) ? b : a);
  G.trkCop = go; go.state = 'invest'; go.last = [f.x, f.y]; go.search = []; go.path = null; go.wait = 0; go.trkT = f.t; go.trkAt = G.t;
  shout(spot, '?', 1.2); popTxt({ x: spot.x, y: spot.y - 88, txt: 'footprints!', col: '#8fd6ff', life: 1.1 });
  if (crew.length < 2 || G.t - (G.youGoT ?? -99) < 8) return; G.youGoT = G.t;
  // mini dialogue: 1-2 officers say "you go", the chosen one answers
  const others = crew.filter(o => o !== go).sort((a, b) => dist(a.x, a.y, go.x, go.y) - dist(b.x, b.y, go.x, go.y));
  const boss = others.includes(spot) ? spot : others[0];
  boss.say = { txt: isFat(boss) ? pick(['You go. My legs are tired.', 'You go, I just ate.', 'Footprints! ...you go.']) : pick(['You go.', 'You go, I\'ll keep watch.', 'Footprints! You go!']), t: 2.6 };
  const echo = others.find(o => o !== boss); if (echo) echo.sayQ = { txt: pick(['Yeah, you go.', 'Yep. You go.']), d: .55 };
  go.sayQ = { txt: isFat(go) ? pick(['Ugh... fine, I\'ll go.', 'Why is it always me?']) : pick(['On it!', 'Fine, I\'ll go.', 'I\'m on it, boss!']), d: echo ? 1.1 : .8 };
  if (boss.state === 'patrol' || boss.state === 'invest') shout(boss, '?', .8);
}
function updateCop(c, dt) {
  if (c.swimmer > 0) { c.swimmer -= dt; if (c.swimmer <= 0 && waterAt(c.x, c.y)) c.swimmer = .5; }
  const inW = waterAt(c.x, c.y); if (inW !== !!c.swim) { c.swim = inW; c.jumpT = .35; for (let i = 0; i < 10; i++) G.parts.push({ x: c.x, y: c.y - 4, vx: rnd(-80, 80), vy: rnd(-130, -30), g: 340, life: .5, max: .5, col: '#bfe9ff', s: rnd(2, 3.5), k: 'dot' }); }
  c.jumpT = Math.max(0, (c.jumpT || 0) - dt);
  G.waterOK = c.swimmer > 0 || c.swim; try { updateCopBrain(c, dt); } finally { G.waterOK = false; }
}
function updateCopBrain(c, dt) {
  const p = G.p, K = G.cop, S = G.S;
  c.mark = Math.max(0, c.mark - dt); c.blind = Math.max(0, c.blind - dt); if (c.say && (c.say.t -= dt) <= 0) c.say = null;
  if (c.sayQ && (c.sayQ.d -= dt) <= 0) { c.say = { txt: c.sayQ.txt, t: 2.6 }; c.sayQ = null; }
  if (c.enterDelay > 0) { c.enterDelay -= dt; return; }
  if (c.stun > 0) { c.stun -= dt; c.moving = false; if (c.stunK === 'peel') c.face += dt * 12; if (c.stunK === 'eat' && c.eat) { const d = dist(c.eat[0], c.eat[1], c.x, c.y); if (d > 18) { moveEnt(c, (c.eat[0] - c.x) / d * 90 * dt, (c.eat[1] - c.y) / d * 90 * dt); c.moving = true; } if (Math.random() < dt * 3) popTxt({ x: c.x, y: c.y - 88, txt: 'nom', col: '#ff8fb8', life: .7 }); } if (c.stun <= 0) investigate(c, p.x, p.y); return; }
  const slowM = G.blackT > 0 ? .8 : 1;
  // perception
  const sees = (G.policeIn || G.exposed) && canSee(c, p.x, p.y);
  if (sees && c.state === 'chase' && !c.decoy) G.stat.chased++;
  if (c.decoy && canSee(c, c.decoy.x, c.decoy.y, true)) { c.last = [c.decoy.x, c.decoy.y]; }
  if (sees && !c.decoy) {
    const d = dist(c.x, c.y, p.x, p.y), R = K.viewR * G.mods.stealth;
    const rate = (c.state === 'chase' || G.alertT > 0) ? 99 : K.detect * (1 + (1 - d / R) * 1.6) * (c.type === 'guard' ? .85 : 1) * (p.disg && !G.exposed ? .22 : 1) * (p.shade ? SHADE_RATE : 1);
    c.sus = Math.min(1, c.sus + rate * dt);
    if (c.sus >= 1 && c.state !== 'chase') { goChase(c, p.x, p.y); shout(c, '!', 1.4); SFX.alert(); radio(c, p.x, p.y); }
    else if (c.sus > 0 && c.state !== 'chase' && c.state !== 'sus') { c.state = 'sus'; shout(c, '?', 1); }
    if (c.state === 'chase') { c.last = [p.x, p.y]; c.lastV = [p.vx, p.vy]; c.lost = 0; if (p.disg && dist(c.x, c.y, p.x, p.y) < 160) { p.disg = null; popTxt({ x: p.x, y: p.y - 88, txt: 'DISGUISE BLOWN!', col: '#ff6060', life: 1.4, big: 1 }); } }
  } else if (c.state === 'sus') { c.sus -= dt * .6; if (c.sus <= 0) { c.sus = 0; investigate(c, p.x, p.y); } }
  else if (c.state !== 'chase') c.sus = Math.max(0, c.sus - dt * .4);
  // global alert = everyone knows where you are (unless hidden / invisible)
  if (G.alertT > 0 && !p.hidden && p.invis <= 0 && !c.decoy) { if (c.state !== 'chase') goChase(c, p.x, p.y); c.last = [p.x, p.y]; c.lost = 0; }
  // wet footprints: only ONE officer follows the trail ("you go"), the rest keep roaming or chasing
  { const tk = G.trkCop; if (tk && (!G.cops.includes(tk) || tk.state !== 'invest' || G.t - (tk.trkAt || 0) > 9)) { G.trkFloor = Math.max(G.trkFloor ?? -1, tk.trkT ?? -1); G.trkCop = null; } }
  if ((c.state === 'patrol' || c.state === 'invest') && G.prints.length && (!G.trkCop || G.trkCop === c) && G.t - (c.trk || 0) > .3) {
    c.trk = G.t; let best = null;
    for (let i = G.prints.length - 1; i >= Math.max(0, G.prints.length - 60); i--) { const f = G.prints[i]; if (G.t - f.t > 16 || f.t <= Math.max(c.trkT ?? -1, G.trkFloor ?? -1)) continue; if (canSee(c, f.x, f.y, true)) { best = f; break; } }
    if (best) {
      if (G.trkCop === c) { c.state = 'invest'; c.last = [best.x, best.y]; c.search = []; c.path = null; c.trkT = best.t; c.trkAt = G.t; }
      else pickTracker(c, best);
    }
  }
  // state behaviours
  let tx = null, ty = null, spd = K.patrol * slowM * TRAITS[c.trait || 'normal'].spd;
  if (c.sealJob && (c.state === 'patrol' || c.state === 'invest')) { c.state = 'seal'; c.path = null; c.repath = 0; }
  if (c.state === 'sus') { c.face = lerpA(c.face, Math.atan2(p.y - c.y, p.x - c.x), dt * 5); c.moving = false; return; }
  if (c.state === 'seal') { // walk to the vent's exit, crouch and tape it shut
    const J = c.sealJob; if (!J || J.v.sealed) { c.sealJob = null; c.state = 'patrol'; newRoute(c); return; }
    tx = J.x; ty = J.y; spd = K.patrol * 1.45 * slowM * TRAITS[c.trait || 'normal'].spd;
    if (J.t >= 0 || dist(c.x, c.y, J.x, J.y) < 20) {
      if (J.t < 0) { J.t = 0; c.path = null; J.dur = rnd(2, 3); SFX.noise(.25, .06); }
      J.t += dt; c.moving = false; c.face = lerpA(c.face, Math.atan2(J.y - c.y, J.x - c.x), dt * 8);
      if (Math.random() < dt * 6) SFX.tone(rnd(300, 420), .05, 'sawtooth', .015);
      if (J.t >= J.dur) { J.v.sealed = true; J.v.sealT = 1; J.v.sealer = null; c.sealJob = null; c.state = 'patrol'; c.wait = .4; newRoute(c); c.say = { txt: pick(['Sealed!', 'Try that again, kid.', 'Nothing gets through now.']), t: 2 }; popTxt({ x: J.x, y: J.y - 40, txt: 'VENT TAPED!', col: '#ffd21f', life: 1.4, big: 1 }); }
      return;
    }
  }
  if (c.state === 'chase') {
    spd = ((sees || G.alertT > 0) && !p.hidden ? K.chaseSee : K.chase) * slowM * (c.type === 'guard' ? .86 : 1) * TRAITS[c.trait || 'normal'].spd * (c.gum ? 1.08 : 1);
    if (c.trait === 'fatty' && !sees && Math.random() < dt * .12 && G.alertT <= 0) { c.stun = 1.3; c.stunK = 'eat'; c.eat = null; popTxt({ x: c.x, y: c.y - 88, txt: 'donut break!', col: '#ff8fb8', life: 1.1 }); return; }
    if (c.decoy) { tx = c.decoy.x; ty = c.decoy.y; }
    else {
      if (!sees && (G.alertT <= 0 || p.hidden || p.invis > 0)) {
        c.lost += dt;
        if (c.lost > K.memory) { const [lx, ly] = c.last; const gx = lx + (K.predict ? c.lastV[0] * .8 : 0), gy = ly + (K.predict ? c.lastV[1] * .8 : 0); investigate(c, clamp(gx, 20, MW * TILE - 20), clamp(gy, 20, MH * TILE - 20)); copSay(c); c.sawHide = null; return; }
        else if (c.lost < K.memory * .7 && !p.hidden && p.invis <= 0) { c.last = [p.x, p.y]; } // hunch: keeps heading your way briefly
      }
      if (tx === null) {
        [tx, ty] = c.last;
        if (K.predict && (sees || G.alertT > 0)) { const lead = Math.min(.45, dist(c.x, c.y, p.x, p.y) / 400) * Math.min(1, S / 2); tx += p.vx * lead; ty += p.vy * lead; }
        if (K.flank && (sees || G.alertT > 0)) { // second chaser cuts you off instead of following
          const chasers = G.cops.filter(o => o.state === 'chase' && !o.decoy && o.stun <= 0).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y));
          const idx = chasers.indexOf(c);
          if (idx >= 1 && dist(c.x, c.y, p.x, p.y) > 90) {
            if (G.vanT > 0) { tx = (G.van.x + p.x) / 2; ty = (G.van.y + p.y) / 2; }
            else if (Math.hypot(p.vx, p.vy) > 20) { tx = p.x + p.vx * 1.1; ty = p.y + p.vy * 1.1; }
            else { const kk = G.kids.filter(k => !k.stolen).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0]; if (kk) { tx = (kk.x + p.x) / 2; ty = (kk.y + p.y) / 2; } }
            if (solidPx(tx, ty)) [tx, ty] = c.last;
          }
        }
      }
    }
    if (c.block && G.cop.corner && !c.decoy && dist(c.x, c.y, p.x, p.y) > 70) { if (dist(c.x, c.y, c.block[0], c.block[1]) > 16) { tx = c.block[0]; ty = c.block[1]; } else { c.face = lerpA(c.face, Math.atan2(p.y - c.y, p.x - c.x), dt * 8); } }
    // caught?
    if (!p.hidden && !(p.crawl && p.crawl.phase === 'tunnel') && p.invis <= 0 && dist(c.x, c.y, p.x, p.y) < 17 && !c.decoy) return busted(`Tackled by ${c.type === 'police' ? 'a police officer' : 'the ' + c.name.toLowerCase()}!`);
    if (p.hidden && dist(c.x, c.y, p.x, p.y) < 34 && p.hidden.rustled) return busted(`Pulled out of the ${HIDE_NAMES[p.hidden.h.kind] || 'hiding spot'}!`);
  } else if (c.state === 'invest') {
    if (c.last) { tx = c.last[0]; ty = c.last[1]; spd = K.patrol * 1.35 * slowM; if (dist(c.x, c.y, tx, ty) < 14) { c.last = null; c.scan = rnd(.4, .8); c.path = null; } }
    else if (c.scan > 0) { c.scan -= dt; c.face += Math.sin(G.t * 3 + c.ph) * dt * 3; c.moving = false; return; }
    else if (c.search.length) { const s = c.search[0]; tx = s.x; ty = s.y; spd = K.patrol * 1.2 * slowM; if (dist(c.x, c.y, tx, ty) < (s.hide ? 30 : 14)) { if (s.hide && p.hidden && p.hidden.h === s.hide && p.hidden.rustled) return busted(`Found inside the ${HIDE_NAMES[s.hide.kind] || 'hiding spot'}!`); c.search.shift(); c.scan = rnd(.35, .7); c.path = null; if (s.hide) popTxt({ x: s.hide.x, y: s.hide.y - 30, txt: 'checking...', col: '#fff', life: .8 }); } }
    else { c.state = 'patrol'; c.wait = 0; newRoute(c); } // back to roaming the map
  } else if (c.state === 'bsearch') { // checks the bush you jumped into for 1 second
    const h = c.bush; tx = h.x; ty = h.y; spd = K.patrol * 1.5 * slowM;
    if (c.bT >= 0 || dist(c.x, c.y, h.x, h.y) < 42) {
      if (c.bT < 0) { c.bT = 0; c.path = null; popTxt({ x: h.x, y: h.y - 34, txt: 'searching...', col: '#fff', life: 1 }); }
      c.bT += dt; c.moving = false; c.face = lerpA(c.face, Math.atan2(h.y - c.y, h.x - c.x), dt * 8);
      if (Math.random() < dt * 10) G.parts.push({ x: h.x + rnd(-12, 12), y: h.y + rnd(-12, 6), vx: rnd(-40, 40), vy: rnd(-60, -10), g: 140, life: .5, max: .5, col: G.th.H === 'bush' ? '#4caf50' : '#bbb', s: 2.5, k: 'dot' });
      if (c.bT >= 1) {
        if (!p.hidden && p.invis <= 0 && dist(c.x, c.y, p.x, p.y) < 80 && los(c.x, c.y, p.x, p.y)) { goChase(c, p.x, p.y); shout(c, '!', 1.4); SFX.alert(); }
        else { copSay(c, 'bush'); c.sus = 0; const [a, b] = randomFloorNear(c.x, c.y, 220); investigate(c, a, b); c.search = []; }
      }
      return;
    }
  } else if (c.state !== 'seal') { // patrol
    if (c.eatT > 0) { c.eatT -= dt; c.wait = Math.max(c.wait, c.eatT); if (Math.random() < dt * 1.5) popTxt({ x: c.x, y: c.y - 88, txt: 'nom', col: '#ff8fb8', life: .7 }); }
    if (c.wait > 0) { c.wait -= dt; c.face += Math.sin(G.t * 1.7 + c.ph) * dt * 2.2; c.moving = false; return; }
    if (!c.route.length || c.ri >= c.route.length) newRoute(c);
    const w = c.route[c.ri]; tx = w.x; ty = w.y;
    if (dist(c.x, c.y, tx, ty) < 12) { w.last = G.t; c.ri++; c.wait = rnd(.5, 1.8) * (1 - Math.min(.5, S * .08)); if (c.trait === 'fatty') { c.wait = rnd(2.5, 4.5); if (Math.random() < .6) c.eatT = rnd(1.5, 3); } c.path = null; if (c.ri >= c.route.length) newRoute(c); return; }
  }
  if (tx === null) return;
  // unstick: if an officer stops making progress toward a target, give it up and move on
  if (!c.prog || dist(c.x, c.y, c.prog[0], c.prog[1]) > 10) c.prog = [c.x, c.y, G.t];
  else if (G.t - c.prog[2] > 1.6) {
    c.prog = null; c.path = null; c.repath = 0;
    if (c.state === 'invest') { if (c.last) c.last = null; else if (c.search.length) c.search.shift(); else { c.state = 'patrol'; newRoute(c); } }
    else if (c.state === 'bsearch') c.bT = 0;
    else if (c.state === 'patrol') { c.ri++; if (c.ri >= c.route.length) newRoute(c); }
    else if (c.state === 'chase') c.block = null;
    else if (c.state === 'seal' && c.sealJob) { c.sealJob.stuck = (c.sealJob.stuck || 0) + 1; if (c.sealJob.stuck > 3) { c.sealJob.v.sealer = null; c.sealJob = null; c.state = 'patrol'; newRoute(c); } }
    return;
  }
  // move: direct if clear, else A*
  c.repath -= dt;
  let mx, my;
  if (clearPath(c.x, c.y, tx, ty, 8)) { c.path = null; mx = tx - c.x; my = ty - c.y; }
  else {
    if (!c.path || c.repath <= 0 || !c.path.length) { c.path = astar(c.x, c.y, tx, ty) || []; c.repath = c.state === 'chase' ? G.cop.repath : 1.5; }
    if (c.path.length) { const [ax, ay] = c.path[0]; if (dist(ax, ay, c.x, c.y) < 8) c.path.shift(); mx = ax - c.x; my = ay - c.y; } else { mx = 0; my = 0; }
  }
  const l = Math.hypot(mx, my);
  if (l > 1) { const s = Math.min(spd * dt * (c.swim ? .72 : 1), l); const ox = c.x, oy = c.y; moveEnt(c, mx / l * s, my / l * s); c.moving = true; c.face = lerpA(c.face, Math.atan2(my, mx), dt * (6 + S)); if (dist(ox, oy, c.x, c.y) < s * .2) { c.path = null; c.repath = 0; } }
  else c.moving = false;
}
function burst(x, y, col, n) { for (let i = 0; i < n; i++) G.parts.push({ x, y, vx: rnd(-80, 80), vy: rnd(-80, 80), life: rnd(.3, .7), max: .7, col, s: rnd(2, 4), k: 'dot' }); }
// Floating words: only one at a time. Small talk (nom, sniff, footprints...) stays quiet while anything else is going on.
function popTxt(o) { if (!o.big && (G.alertT > 0 || G.hot || G.floats.length)) return; G.floats = [o]; }
function updateFx(dt) {
  for (const q of G.parts) { q.life -= dt; if (q.k === 'candy') continue; q.x += q.vx * dt; q.y += q.vy * dt; if (q.g) q.vy += q.g * dt; if (q.k === 'smoke') { q.vx *= .95; q.vy *= .95; } }
  G.parts = G.parts.filter(q => q.life > 0);
  for (const f of G.floats) { f.life -= dt; f.y -= 22 * dt; } G.floats = G.floats.filter(f => f.life > 0);
  const p = G.p; p.vx = (p.x - (p.ox ?? p.x)) / Math.max(dt, 1e-3); p.vy = (p.y - (p.oy ?? p.y)) / Math.max(dt, 1e-3); p.ox = p.x; p.oy = p.y;
}

// ---------- camera / input ----------
let FDT = 1 / 60; // real length of the last frame
function cam() {
  const p = G.p, vw = VW / ZOOM, vh = VH / ZOOM, W = MW * TILE, H = MH * TILE, vi = G.intro && G.intro.mode === 'enter' && G.intro.kind === 'van', m = vi ? 120 : 40;
  const fx = vi ? p.x + G.van.dx * 60 : p.x, fy = vi ? p.y + G.van.dy * 60 : p.y; // van drop-off: frame the van too
  let cx = W <= vw - 2 * m ? W / 2 : clamp(fx, vw / 2 - m, W - vw / 2 + m);
  let cy = H <= vh - 2 * m ? H / 2 : clamp(fy, vh / 2 - m - 40, H - vh / 2 + m + 30 + (G.tut ? 170 / ZOOM : 0));
  const lk = 1 - Math.pow(.88, FDT * 60); // same speed at any frame rate
  G.cx = G.cx === undefined ? cx : G.cx + (cx - G.cx) * lk; G.cy = G.cy === undefined ? cy : G.cy + (cy - G.cy) * lk;
  return [G.cx, G.cy];
}
function toWorld(sx, sy) { return [(sx - VW / 2) / ZOOM + G.cx, (sy - VH / 2) / ZOOM + G.cy]; }
const PT = { down: false, sx: 0, sy: 0, x: 0, y: 0, drag: false, id: null };
cv.addEventListener('pointerdown', e => { if (!G || G.over || HUD.paused || G.intro) return; PT.down = true; PT.id = e.pointerId; PT.sx = PT.x = e.clientX; PT.sy = PT.y = e.clientY; PT.drag = false; cv.setPointerCapture?.(e.pointerId); SFX.init(); });
cv.addEventListener('pointermove', e => { if (!PT.down || e.pointerId !== PT.id || !G) return; PT.x = e.clientX; PT.y = e.clientY; if (!PT.drag && Math.hypot(PT.x - PT.sx, PT.y - PT.sy) > 14) { PT.drag = true; G.p.path = []; G.p.pendHide = null; HUD.hideHint(); } if (PT.drag) { let dx = PT.x - PT.sx, dy = PT.y - PT.sy; const L = Math.hypot(dx, dy); if (L > 70) { PT.sx += dx * (L - 70) / L; PT.sy += dy * (L - 70) / L; dx = PT.x - PT.sx; dy = PT.y - PT.sy; } G.p.steer = [dx, dy]; } });
const ptrUp = e => { if (!PT.down || e.pointerId !== PT.id) return; PT.down = false; if (!G || G.over) return; const p = G.p; p.steer = null;
  if (!PT.drag) { // tap
    HUD.hideHint();
    const [wx, wy] = toWorld(e.clientX, e.clientY);
    const tx = Math.floor(wx / TILE), ty = Math.floor(wy / TILE);
    if (G.prank && dist(wx, wy, G.prank.wx, G.prank.wy) < 24 && usePrank()) return;
    const h = G.hides.find(h => (h.tx === tx && h.ty === ty) || dist(h.x, h.y, wx, wy) < 20);
    if (h && h.cd <= 0 && (!p.hidden || p.hidden.h !== h)) { goHide(h); G.tapFx = { x: h.x, y: h.y, t: .5 }; return; }
    p.pendHide = null; G.waterOK = POOL(); p.path = !solidPx(wx, wy) && clearPath(p.x, p.y, wx, wy, 9) ? [[wx, wy]] : astar(p.x, p.y, wx, wy) || []; G.waterOK = false; G.tapFx = { x: wx, y: wy, t: .5 };
  } };
cv.addEventListener('pointerup', ptrUp); cv.addEventListener('pointercancel', ptrUp);
addEventListener('keydown', e => { const k = e.key.toLowerCase(); KEYS[k] = true; if (!G || G.over) return; if (G.p.hidden && 'wasd'.includes(k) && k.length === 1) {} if (k === ' ') { useAbility(); e.preventDefault(); } if (k === 'e') { if (G.p.hidden) exitHide(); else goHide(nearHide()); } if (k === 'f') startSwap(); if (k === 'escape' || k === 'p') HUD.pause(); if (k.startsWith('arrow')) e.preventDefault(); });
addEventListener('keyup', e => { KEYS[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in KEYS) KEYS[k] = false; });

// ---------- render ----------
const CONE_COL = { bsearch: [255, 190, 70], patrol: [255, 236, 120], invest: [255, 190, 70], sus: [255, 160, 40], chase: [255, 50, 60] };
function render() {
  const p = G.p; let [cx, cy] = cam(); let ZB = ZOOM;
  if (G.intro && G.intro.mode === 'plan') {
    const zf = Math.min(VW / (MW * TILE + 60), (VH - 170) / (MH * TILE + 20)), k = easeInOut(clamp((G.intro.t - 2.1) / 1.1, 0, 1));
    ZB = zf + (ZOOM - zf) * k; cx = MW * TILE / 2 + (cx - MW * TILE / 2) * k; cy = MH * TILE / 2 - 20 / zf * (1 - k) + (cy - MH * TILE / 2) * k;
  }
  if (G.over === 'caught') { const k = easeOut(clamp(G.overT / .9, 0, 1)); ZB *= 1 + .22 * k; cx += (p.x - cx) * k; cy += (p.y - 30 - cy) * k; }
  G.camInfo = [cx, cy, ZB * (1 + .045 * (G.punch || 0))];
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = G.th.out; ctx.fillRect(0, 0, VW, VH);
  const sh = G.shake > 0 ? G.shake * 14 : 0;
  ctx.save(); ctx.translate(VW / 2 + rnd(-sh, sh), VH / 2 + rnd(-sh, sh)); const Z = G.camInfo[2]; ctx.scale(Z, Z); ctx.translate(-cx, -cy);
  const pr = G.pr; ctx.drawImage(pr.cv, -pr.pad * TILE, -pr.pad * TILE, pr.cv.width / pr.scale, pr.cv.height / pr.scale);
  const t = G.t;
  // animated water shimmer
  if (G.th.W === 'pool' || G.th.W === 'pond' || G.th.W === 'fountain') { ctx.save(); ctx.globalAlpha = .35; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (G.grid[y][x] === 'W' && (x + y) % 2 === 0) { const ox = Math.sin(t * 1.5 + x + y) * 4; ctx.beginPath(); ctx.moveTo(x * TILE + 6 + ox, y * TILE + 14); ctx.quadraticCurveTo(x * TILE + 12 + ox, y * TILE + 10, x * TILE + 18 + ox, y * TILE + 14); ctx.stroke(); } ctx.restore(); }
  drawPlants(t);
  vaultDraw(t);
  // vents: pulse when you're near
  for (const c of G.cops) if (c.state === 'seal' && c.sealJob && c.sealJob.t >= 0) { const J = c.sealJob, k = Math.min(1, J.t / J.dur); drawTape(J.x, J.y, k); ctx.save(); ctx.fillStyle = '#000b'; circ(ctx, J.x, J.y - 52, 13); ctx.fill(); ctx.strokeStyle = '#ffd21f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(J.x, J.y - 52, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.restore(); }
  for (const v of G.vents) for (const e of [v.a, v.b]) { if (v.sealed) { drawTape(e[0], e[1], 1); continue; } const d = dist(p.x, p.y, e[0], e[1]); if (d < 130 && !p.crawl) { ctx.save(); ctx.globalAlpha = (1 - d / 130) * (.5 + .3 * Math.sin(t * 5)); ctx.strokeStyle = p.ventCd > 0 ? '#888' : '#9fd0ff'; ctx.lineWidth = 2.5; ctx.setLineDash([4, 4]); ctx.strokeRect(e[0] - 15, e[1] - 13, 30, 26); ctx.restore(); } }
  // side exit opens with the van
  if (G.exit2 && (G.vanT >= 0 || G.over === 'win')) { const e = G.exit2; ctx.save(); ctx.globalAlpha = .55 + .3 * Math.sin(t * 8); ctx.fillStyle = G.hot ? '#ff4040' : '#7dff8a'; circ(ctx, e.x, e.y, 18 + Math.sin(t * 8) * 3); ctx.fill(); ctx.restore(); ctx.fillStyle = '#111'; circ(ctx, e.x, e.y + 2, 9); ctx.fill(); circ(ctx, e.x + 11, e.y - 4, 9); fs(ctx, '#55565e', OL, 2); }
  // hide spots: hint ring & cooldown
  let near = null, nd = 150; for (const h of G.hides) { const d = dist(p.x, p.y, h.x, h.y); if (h.cd <= 0 && d < nd) { nd = d; near = h; } }
  for (const h of G.hides) {
    const d = dist(p.x, p.y, h.x, h.y);
    if (h.cd > 0) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.arc(h.x, h.y, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * h.cd / G.mods.hideCd); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 11px Rubik'; ctx.textAlign = 'center'; ctx.fillText(Math.ceil(h.cd), h.x, h.y + 4); ctx.restore(); }
    else if (h === near && !p.hidden) { ctx.save(); ctx.globalAlpha = (1 - d / 150) * (.5 + .3 * Math.sin(t * 5)); ctx.strokeStyle = '#7dff8a'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); circ(ctx, h.x, h.y, 19); ctx.stroke(); ctx.restore(); }
  }
  // items
  for (const it of G.items) {
    if (it.k === 'gum') { ell(ctx, it.x, it.y, 10, 6); fs(ctx, '#ff7eb6', OL, 1.6); circ(ctx, it.x - 3, it.y - 1, 2); ctx.fillStyle = '#fff8'; ctx.fill(); }
    if (it.k === 'peel') { ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.r); for (let i = 0; i < 3; i++) { ctx.rotate(2.1); ell(ctx, 6, 0, 7, 3); fs(ctx, '#ffe14d', OL, 1.4); } ctx.restore(); }
    if (it.k === 'bomb') { for (let i = 0; i < 7; i++) drawCandy(ctx, CANDY_TYPES[i % 4], it.x + Math.cos(i * 2.4) * 12 * (i ? 1 : 0), it.y + Math.sin(i * 2.4) * 8 * (i ? 1 : 0), 16, i); }
  }
  if (G.tapFx && G.tapFx.t > 0) { G.tapFx.t -= 1 / 60; ctx.save(); ctx.globalAlpha = G.tapFx.t * 2; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; circ(ctx, G.tapFx.x, G.tapFx.y, 8 + (.5 - G.tapFx.t) * 30); ctx.stroke(); ctx.restore(); }
  // path preview
  if (p.path.length && !p.hidden) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.setLineDash([2, 8]); ctx.lineDashOffset = -t * 30; ctx.beginPath(); ctx.moveTo(p.x, p.y); for (const [x, y] of p.path) ctx.lineTo(x, y); ctx.stroke(); ctx.restore(); }
  // van & police cars
  if (G.vanT >= 0 || G.over === 'win') { const v = G.van, a = G.vanArr, ex = 220 * (1 - easeOut(a)); const vx = v.px + v.dx * ex + (v.dy ? ex * .0 : 0), vy = v.py + v.dy * ex;
    ctx.save(); ctx.globalAlpha = .5 + .3 * Math.sin(t * 8); ctx.fillStyle = '#ffd21f'; circ(ctx, v.x, v.y, 18 + Math.sin(t * 8) * 3); ctx.fill(); ctx.restore();
    drawVanTop(ctx, vx, vy, v.ang, t, a >= 1 && !G.hot);
    if (a >= 1 && G.hot) { ctx.save(); ctx.translate(vx, vy - 30); const s = 1 + Math.sin(t * 8) * .06; ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, -8, 8, Math.PI, 0); ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 3.5; ctx.stroke(); rr(ctx, -12, -8, 24, 18, 3); fs(ctx, '#ff3b3b', '#000', 2.5); ctx.fillStyle = '#000'; circ(ctx, 0, 0, 2.6); ctx.fill(); ctx.font = '15px Anton'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText('LOCKED', 0, 28); ctx.fillStyle = '#ff6060'; ctx.fillText('LOCKED', 0, 28); ctx.restore(); }
  }
  if (G.intro && G.intro.mode === 'enter' && G.intro.kind === 'van') drawEnterVan(G.intro, t);
  for (const car of G.cars) { const d = G.door, k = Math.max(0, 1 - car.t / 1.2); drawCopCarTop(ctx, d.x + d.dx * (56 + 200 * k * k) , d.y + d.dy * (50 + 200 * k * k), d.dx ? 0 : Math.PI / 2, t); }
  // wet footprints
  for (const f of G.prints) { const age = G.t - f.t; if (age > 16) continue; ctx.save(); ctx.globalAlpha = Math.min(.55, (1 - age / 16) * .7) * (.4 + .6 * f.w); ctx.translate(f.x, f.y); ctx.rotate(f.a + Math.PI / 2); ctx.fillStyle = '#3f7fbf'; ell(ctx, 0, 0, 2.6, 4.2); ctx.fill(); ell(ctx, 0, -5.5, 2, 1.8); ctx.fill(); ctx.restore(); }
  prankDraw(t); drawScent();
  // vision cones
  drawCams(t); drawDrops();
  for (const c of G.cops) if (c.enterDelay <= 0 || c.enterDelay === undefined) drawCone(c);
  drawCastShadows();
  // entities sorted
  const ents = [];
  for (const k of G.kids) if (onScreen(k.x, k.y, 90)) ents.push({ y: k.y, f: () => drawKid(ctx, k, t, SAVE.eq.cry) });
  for (const c of G.cops) if (!(c.enterDelay > 0) && onScreen(c.x, c.y, 90)) ents.push({ y: c.y, f: () => swimDraw(c, () => drawCopEnt(c)) });
  for (const f of G.folk) if (onScreen(f.x, f.y, 60)) ents.push({ y: f.y, f: () => drawFolk(f) });
  if (G.dog && !(G.dog.wait > 0)) ents.push({ y: G.dog.y, f: () => drawDogEnt(G.dog) });
  for (const d of G.decoys) ents.push({ y: d.y, f: () => { ctx.save(); ctx.globalAlpha = .85; drawPerson(ctx, d.look, d.x, d.y, t, d.face, 1.12, true); ctx.restore(); } });
  if (p.hidden && G.over !== 'win') ents.push({ y: p.hidden.h.y + 20, f: () => { const h = p.hidden.h; ctx.save(); ctx.globalAlpha = .5; drawPerson(ctx, G.ch.look, p.x, p.y, t, p.face, 1.12, p.moving); ctx.restore(); ctx.save(); const w = p.moving || p.hidden.rustled ? Math.sin(t * 40) * 1.5 : 0; ctx.translate(w, 0); ctx.globalAlpha = .8; if (h.kind === 'bush') drawPlant(ctx, { kind: 'bush', x: h.tx * TILE, y: h.ty * TILE, s: hsh(h.tx, h.ty) }, t, Math.min(3, G.pr.scale), p.moving || p.hidden.rustled ? 1 : .15); else drawHide(ctx, h.kind, h.tx * TILE, h.ty * TILE, h.tx, h.ty); ctx.restore(); } });
  if (p.crawl && p.crawl.phase === 'in' && G.over !== 'win') ents.push({ y: p.y, f: () => drawClimb(p, t) });
  const EI = G.intro && G.intro.mode === 'enter' ? G.intro : null;
  if (EI && EI.kind !== 'van') ents.push({ y: EI.at[1], f: () => drawEmerge(EI, t) });
  if (!p.hidden && !p.crawl && G.over !== 'win' && !(EI && EI.hideP)) ents.push({ y: p.y, f: () => { ctx.save(); if (p.invis > 0) ctx.globalAlpha = .28 + .1 * Math.sin(t * 20); const up = G.over === 'caught' && G.overT > .12, lk = p.disg || G.ch.look; swimDraw(p, () => drawPerson(ctx, up ? posed(lk, 'cheer') : lk, p.x, p.y - hop(p), up ? 0 : t, up ? Math.PI / 2 : p.face, p.disg ? 1.08 : 1.12, p.moving && !up)); ctx.restore(); } });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.f());
  if (G.mode) modeWorld();
  FX.frame(); // night falls over the world, under speech bubbles / UI text
  drawFloaters(t); vaultOver(t);
  if (G.mode) modeDark();
  { const placed = []; for (const c of (G.alertT > 0 ? [] : G.cops).filter(c => c.say && !(c.enterDelay > 0)).sort((a, b) => b.y - a.y)) { let dy = 0; ctx.font = '800 12px Rubik'; const w = Math.min(190, ctx.measureText(c.say.txt).width + 18); for (let k = 0; k < 6; k++) { const y = c.y - 104 - dy; const hit = placed.some(r => Math.abs(r.x - c.x) < (r.w + w) / 2 + 4 && Math.abs(r.y - y) < 28); if (!hit) break; dy += 28; } placed.push({ x: c.x, y: c.y - 104 - dy, w }); drawSay(c, dy); } }
  // hidden meter
  if (p.hidden) drawRustle(p.hidden);
  drawShadeEye();
  if (G.swap) { const k = Math.min(1, G.swap.t / 5); ctx.save(); ctx.fillStyle = '#000c'; circ(ctx, p.x, p.y - 84, 15); ctx.fill(); ctx.strokeStyle = '#c58bff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y - 84, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.font = '16px Anton'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText('getting changed...', p.x, p.y - 106); ctx.fillStyle = '#fff'; ctx.fillText('getting changed...', p.x, p.y - 106); ctx.restore(); }
  for (const c of G.cops) if (c.gum) drawGumTag(c);
  const talk = G.kids.filter(k => k.say || k.tattle).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y)); for (const k of talk.slice(1)) if (k.tattle) { ctx.save(); circ(ctx, k.x, k.y - 56, 7); fs(ctx, '#ff9800', '#000', 2); ctx.fillStyle = '#000'; ctx.font = '800 11px Rubik'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', k.x, k.y - 55.5); ctx.restore(); }
  for (const k of talk.slice(0, 1)) { const txt = k.say ? k.say.txt : 'MISTER!!'; ctx.save(); ctx.font = '800 11px Rubik'; const w = ctx.measureText(txt).width + 14, x = k.x, y = k.y - 60; rr(ctx, x - w / 2, y - 11, w, 20, 8); fs(ctx, k.tattle ? '#ffe0e0' : '#fff', '#000', 2); ctx.fillStyle = k.tattle ? '#c8102e' : '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y); ctx.restore(); }
  // particles
  for (const q of G.parts) {
    const a = clamp(q.life / q.max, 0, 1);
    if (q.k === 'candy') { const k = 1 - a, x = q.x + (q.tx.x - q.x) * k, y = q.y + (q.tx.y - 20 - q.y) * k - Math.sin(k * Math.PI) * 40; drawCandy(ctx, q.type, x, y, 18, k * 8); continue; }
    ctx.globalAlpha = q.k === 'smoke' ? a * .7 : a; ctx.fillStyle = q.col; circ(ctx, q.x, q.y, q.k === 'smoke' ? q.s * (1.6 - a * .6) : q.s); ctx.fill(); ctx.globalAlpha = 1;
  }
  if (G.intro && G.intro.mode === 'plan') drawPlan(G.intro.t);
  for (const f of G.floats) { ctx.save(); ctx.globalAlpha = clamp(f.life * 2, 0, 1); const sc = f.big ? 1 + Math.max(0, f.life - .8) * 4 : 1; ctx.font = `${Math.round(22 * (f.big ? 1.1 : .8) * sc)}px Anton`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(f.txt, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, f.y); ctx.restore(); }
  ctx.restore();
  // screen overlays: chase vignette, blackout, alert
  if (G.vanT > 0 && G.vanArr >= 1) for (const [ex, ey, lbl] of [[G.van.x, G.van.y, 'VAN'], ...(G.exit2 ? [[G.exit2.x, G.exit2.y, 'EXIT']] : [])]) { // arrows to the exits when off screen
    const sx = (ex - cx) * ZOOM + VW / 2, sy = (ey - cy) * ZOOM + VH / 2, m = 46;
    if (sx < m || sy < m + 60 || sx > VW - m || sy > VH - m) {
      const ax = clamp(sx, m, VW - m), ay = clamp(sy, m + 70, VH - m - 20), an = Math.atan2(sy - VH / 2, sx - VW / 2);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(an); const b = Math.sin(t * 8) * 4; ctx.beginPath(); ctx.moveTo(22 + b, 0); ctx.lineTo(-8 + b, -16); ctx.lineTo(-2 + b, 0); ctx.lineTo(-8 + b, 16); ctx.closePath(); fs(ctx, '#ffd21f', '#000', 3); ctx.restore();
      ctx.save(); ctx.font = '18px Anton'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(lbl, ax - Math.cos(an) * 26, ay - Math.sin(an) * 26 + 6); ctx.fillStyle = '#ffd21f'; ctx.fillText(lbl, ax - Math.cos(an) * 26, ay - Math.sin(an) * 26 + 6); ctx.restore();
    }
  }
  if (PT.down && PT.drag) { ctx.save(); ctx.globalAlpha = .55; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; circ(ctx, PT.sx, PT.sy, 54); ctx.stroke(); ctx.fillStyle = '#0004'; ctx.fill(); const dx = PT.x - PT.sx, dy = PT.y - PT.sy, L = Math.hypot(dx, dy) || 1, r = Math.min(L, 54); ctx.globalAlpha = .85; circ(ctx, PT.sx + dx / L * r, PT.sy + dy / L * r, 22); fs(ctx, '#e3001b', '#fff', 3); ctx.restore(); }
  if (G.blackT > 0) { ctx.fillStyle = `rgba(10,0,30,${Math.min(.45, G.blackT * .3)})`; ctx.fillRect(0, 0, VW, VH); }
  if (G.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${G.flash})`; ctx.fillRect(0, 0, VW, VH); }
  if (G.over === 'caught') drawCaught(cx, cy);
  if (G.tut && !G.intro) tutDraw(cx, cy, t);
  if (G.intro && G.intro.mode === 'plan') drawPlanTitle(G.intro.t); else if (G.intro) drawIntro(G.intro);
  drawMini(); HUD.spot();
}
const easeOut = x => 1 - (1 - x) ** 3;
function drawCaught(cx, cy) { // the shot closes on you while police light turns over it
  const c = ctx, W = VW, H = VH, t = G.overT, k = easeOut(clamp(t / .8, 0, 1)), Z = G.camInfo[2], x = (G.p.x - cx) * Z + W / 2, y = (G.p.y - 32 - cy) * Z + H / 2, R = Math.max(W, H);
  const A = Math.min(.42, t * .9); softGlow(c, 0, H * .3, R * .62, P_RED, A * beacon(t, 1)); softGlow(c, W, H * .3, R * .62, P_BLUE, A * beacon(t, 2.6));
  const S = R * (2.6 - 1.1 * k); c.save(); c.globalAlpha = k; c.drawImage(FX.vig, x - S / 2, y - S / 2, S, S); c.fillStyle = '#000'; c.fillRect(0, 0, W, Math.max(0, y - S / 2 + 1)); c.fillRect(0, y + S / 2 - 1, W, Math.max(0, H - y - S / 2 + 1)); c.restore(); letterbox(c, W, H, k * 1.3); cutBlack(c, W, H, (t - 1.02) * 3.6);
}
function drawCone(c) { // the edge of a torch beam. The light itself is cut out of the dark in fx.js
  if (c.stun > 0 || c.blind > 0 || !onScreen(c.x, c.y, G.cop.viewR)) return;
  const b = torchBeam(c, 26), col = CONE_COL[c.decoy ? 'chase' : c.state] || CONE_COL.patrol, al = c.state === 'chase' ? .3 : (G.policeIn || G.exposed) ? .2 : .13;
  ctx.save(); tracePts(ctx, b.pts); ctx.fillStyle = `rgba(${col},${al})`; ctx.fill(); ctx.strokeStyle = `rgba(${col},.6)`; ctx.lineWidth = 1.1; ctx.stroke(); if (c.sus > 0 && c.state !== 'chase') { ctx.fillStyle = `rgba(255,80,40,${c.sus * .35})`; ctx.fill(); } ctx.restore();
}
function drawCopEnt(c) {
  const t = G.t;
  ctx.save();
  if (c.stunK === 'gum' && c.stun > 0) { ell(ctx, c.x, c.y, 13, 7); fs(ctx, '#ff7eb6', OL, 1.4); }
  const J = c.state === 'seal' && c.sealJob && c.sealJob.t >= 0 ? c.sealJob : null;
  if (J) { const bob = Math.sin(G.t * 14) * .03; ctx.translate(c.x, c.y); ctx.scale(1.1 + bob, .74 - bob); ctx.translate(-c.x, -c.y); }
  const J0 = J, who = J0 ? (e, ...a) => drawPerson(ctx, ...a) : drawActor;
  who(c, c.look, c.x, c.y, t + c.ph, c.face, (c.type === 'police' ? 1.22 : 1.15) * (G.mode && G.mode.mut.tiny ? .62 : 1), J ? false : c.moving, (cc, fl, back, st, A) => {
    if (J && !back) { const sw = Math.sin(G.t * 12) * 5; cc.save(); cc.translate(A.hand[0] + sw * .4, A.hand[1] + sw * .3); cc.beginPath(); cc.arc(0, 0, 4.5, 0, 7); cc.fillStyle = '#ffd21f'; cc.fill(); cc.lineWidth = 1.4; cc.strokeStyle = OL; cc.stroke(); cc.beginPath(); cc.arc(0, 0, 1.8, 0, 7); cc.fillStyle = '#8a6d00'; cc.fill(); cc.restore(); }
    if (c.trait === 'fatty' && !back) { const eating = c.eatT > 0 || (c.stun > 0 && c.stunK === 'eat'), dx = eating ? A.head[0] + fl * 2 : A.hand[0], dy = eating ? A.head[1] + 2.4 + Math.sin(G.t * 10) * .6 : A.hand[1] + 1; cc.beginPath(); cc.arc(dx, dy, 2.5, 0, 7); cc.arc(dx, dy, .9, 0, 7, true); fs(cc, '#8a5a3a', OL, .8); }
  });
  // overhead icons
  const hy = c.y - (c.type === 'police' ? 86 : 80) * (G.mode && G.mode.mut.tiny ? .66 : 1);
  if (c.stun > 0 && c.stunK !== 'eat') { for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; drawStar(ctx, c.x + Math.cos(a) * 12, hy + 8 + Math.sin(a) * 4, 4, '#ffd21f'); } }
  else if (c.mark > 0 || c.state === 'chase' || c.state === 'sus' || c.state === 'bsearch') {
    const k = c.state === 'chase' ? '!' : (c.state === 'bsearch' ? '?' : (c.mark > 0 ? c.markK : '?')); const red = k === '!';
    const s = 1 + Math.max(0, c.mark - 1) * 1.5;
    ctx.save(); ctx.translate(c.x, hy); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-9, -12); ctx.lineTo(9, -12); ctx.lineTo(9, 6); ctx.lineTo(3, 6); ctx.lineTo(0, 11); ctx.lineTo(-3, 6); ctx.lineTo(-9, 6); ctx.closePath(); fs(ctx, red ? '#e3001b' : '#ffd21f', '#000', 2);
    ctx.fillStyle = red ? '#fff' : '#000'; ctx.font = '17px Anton'; ctx.textAlign = 'center'; ctx.fillText(k, 0, 3.5); ctx.restore();
    if (c.state === 'bsearch' && c.bT >= 0) { ctx.fillStyle = '#000a'; ctx.fillRect(c.x - 12, hy + 14, 24, 4); ctx.fillStyle = '#ffd21f'; ctx.fillRect(c.x - 12, hy + 14, 24 * Math.min(1, c.bT), 4); }
    if (c.state === 'sus') { ctx.fillStyle = '#000a'; ctx.fillRect(c.x - 12, hy + 14, 24, 4); ctx.fillStyle = '#ff9800'; ctx.fillRect(c.x - 12, hy + 14, 24 * c.sus, 4); }
  }
  ctx.restore();
}
function drawSay(c, dy = 0) {
  if (!c.say) return; const a = Math.min(1, c.say.t * 2, (2.6 - c.say.t) * 6); ctx.save(); ctx.globalAlpha = a;
  ctx.font = '800 12px Rubik'; const w = Math.min(190, ctx.measureText(c.say.txt).width + 18), x = c.x, y = c.y - 104 - dy - (1 - Math.min(1, (2.6 - c.say.t) * 5)) * 6;
  rr(ctx, x - w / 2, y - 14, w, 24, 10); fs(ctx, '#fff', '#000', 2.2); if (dy) { ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 10 + dy); ctx.stroke(); ctx.setLineDash([]); } else { ctx.beginPath(); ctx.moveTo(x - 5, y + 9); ctx.lineTo(x + 5, y + 9); ctx.lineTo(x, y + 17); ctx.closePath(); fs(ctx, '#fff'); ctx.strokeStyle = '#000'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 5, y + 10); ctx.lineTo(x, y + 17); ctx.lineTo(x + 5, y + 10); ctx.stroke(); }
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c.say.txt, x, y - 1, w - 12); ctx.restore();
}
function drawStar(c, x, y, r, col) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr2 = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); fs(c, col, '#000', 1); }
function drawRustle(hd) {
  const h = hd.h, lim = 1.0 * G.mods.hide, k = Math.min(1, hd.t / lim), x = h.x, y = h.y - 36, t = G.t;
  ctx.save();
  const wob = hd.rustled ? Math.sin(t * 40) * 2 : Math.sin(t * 25) * k * 1.5;
  ctx.translate(wob, 0);
  ctx.fillStyle = '#000c'; circ(ctx, x, y, 15); ctx.fill();
  ctx.strokeStyle = hd.rustled ? '#e3001b' : (k > .7 ? '#ff9800' : '#7dff8a'); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
  ctx.restore();
}
function drawKid(c, k, t, fx) {
  const look = k.stolen ? (k.cryOf === k.look ? k.cryLook : (k.cryOf = k.look, k.cryLook = Object.assign({}, k.look, { cry: true, holding: false }))) : k.look;
  const T = t + k.ph;
  if (k.noCandy && !k.stolen) { drawActor(k, look, k.x, k.y, T, k.face, .92, k.moving); return; }
  if (k.giant && !k.stolen) { drawActor(k, look, k.x, k.y, T, k.face, .92, k.moving, (cc, fl, back, st, A) => { if (!back) drawCandy(cc, 'wrap', A.hand[0], A.hand[1] - 3, 30, Math.sin(T * 2) * .1); }, 'giant'); if (Math.sin(T * 3) > .3) drawStar(c, k.x + 14, k.y - 60, 4, '#fff'); return; }
  if (!k.stolen) {
    drawActor(k, look, k.x, k.y, T, k.face, .92, k.moving, (cc, fl, back, st, A) => { drawCandy(cc, k.type, A.hand[0] + fl * .6, A.hand[1] - (k.type === 'lolly' || k.type === 'cone' ? 3.6 : 1.4), 13, fl * .25 + Math.sin(T * 2) * .08); });
        return;
  }
  const jy = k.jT > 0 ? -Math.sin((1 - k.jT / .4) * Math.PI) * 12 : 0;
  drawCryFX(c, k, look, k.x, k.y + jy, k.cryT, fx, .92);
}
// Cry animations (shared by game + shop preview)
function drawCryFX(c, k, look, x, y, ct, fx, s) {
  const tt = ct, ph = (k.ph || 0);
  const tears = (cols, spread = 1, n = 5) => { for (const d of [-1, 1]) for (let i = 0; i < n; i++) { const q = ((tt * 1.6 + i / n) % 1); const tx = x + d * (2.4 + q * 12 * spread) * s, ty = y + (-35 - Math.sin(q * Math.PI) * 7 * spread + q * 30) * s; c.fillStyle = Array.isArray(cols) ? cols[(i + (d > 0 ? 2 : 0)) % cols.length] : cols; c.beginPath(); c.ellipse(tx, ty, 1.1 * s, 1.7 * s, 0, 0, 7); c.fill(); } };
  const quiet = k.stolen && (ct < .9 || ct > 3); // in a level the words go away after a moment, the tears stay
  const bubble = (txt, col = '#fff', tc = '#000') => { if (quiet) return; const by = y - 56 * s + Math.sin(tt * 8) * 2; c.save(); c.font = `${Math.round(16 * s)}px Anton`; const w = c.measureText(txt).width + 12; c.beginPath(); c.roundRect ? c.roundRect(x - w / 2, by - 13 * s, w, 18 * s, 6) : c.rect(x - w / 2, by - 13 * s, w, 18 * s); fs(c, col, '#000', 2); c.fillStyle = tc; c.textAlign = 'center'; c.fillText(txt, x, by + 1); c.restore(); };
  if (fx === 'flood') { const r = Math.min(34, 8 + tt * 6) * s; ell(c, x, y + 2, r, r * .5); c.fillStyle = 'rgba(79,179,232,.55)'; c.fill(); if (r > 20) { const dx = x + Math.cos(tt) * r * .6, dy = y + 2 + Math.sin(tt) * r * .25; ell(c, dx, dy, 5 * s, 4 * s); fs(c, '#ffd21f', OL, 1.2); circ(c, dx + 3 * s, dy - 4 * s, 3 * s); fs(c, '#ffd21f', OL, 1.2); c.fillStyle = '#ff9800'; c.fillRect(dx + 5 * s, dy - 4 * s, 3 * s, 1.5 * s); } }
  if (fx === 'faint') {
    const fall = Math.min(1, tt * 2.5);
    c.save(); c.translate(x, y - 4 * s); c.rotate(-fall * Math.PI / 2); c.translate(-x, -(y - 4 * s));
    drawPerson(c, look, x, y, tt, Math.PI / 2, s, false); c.restore();
    for (let i = 0; i < 3; i++) { const a = tt * 5 + i * 2.1; drawStar(c, x - 34 * s + Math.cos(a) * 10 * s, y - 12 * s + Math.sin(a) * 4 * s, 4 * s, '#ffd21f'); }
    if (tt > .6) { c.save(); c.globalAlpha = .6 * (1 - ((tt * .4) % 1)); const gy = y - 20 * s - ((tt * .4) % 1) * 30 * s; c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 34 * s, gy, 6 * s, Math.PI, 0); c.lineTo(x - 28 * s, gy + 9 * s); c.lineTo(x - 40 * s, gy + 9 * s); c.fill(); c.restore(); }
    bubble('*gasp*', '#fff'); return;
  }
  let ox = 0; if (fx === 'tantrum') ox = Math.sin(tt * 30) * 2.5 * s;
  if (c === ctx && k.stolen) drawActor(k, look, x + ox, y, tt * 2, Math.PI / 2, s, fx === 'tantrum'); else drawPerson(c, look, x + ox, y, tt * 2, Math.PI / 2, s, fx === 'tantrum');
  if (fx === 'classic') { tears('#8fb4cc'); bubble(tt % 1.6 < .8 ? 'WAAAH!' : 'WAAAAH!'); }
  else if (fx === 'fountain') {
    for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const q = ((tt * 2.2 + i / 9) % 1), tx = x + d * (6 + q * 34) * s, ty = y + (-35 - Math.sin(q * Math.PI) * 16 + q * 36) * s; c.fillStyle = '#8fb4cc'; circ(c, tx, ty, (2.6 - q) * s); c.fill(); }
    c.fillStyle = 'rgba(79,179,255,.4)'; ell(c, x - 34 * s, y + 2, 9 * s, 3 * s); c.fill(); ell(c, x + 34 * s, y + 2, 9 * s, 3 * s); c.fill(); bubble('BWAAAA!');
  } else if (fx === 'tantrum') {
    for (let i = 0; i < 4; i++) { const q = (tt * 2 + i / 4) % 1; c.fillStyle = `rgba(200,180,150,${.6 * (1 - q)})`; circ(c, x + (i % 2 ? 1 : -1) * (6 + q * 16) * s, y - q * 6 * s, (3 + q * 5) * s); c.fill(); }
    tears('#8fb4cc', .7, 3);
    if (!quiet) { c.save(); c.font = `${Math.round(19 * s)}px Anton`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#000'; const j = Math.sin(tt * 25) * 2; c.strokeText('NOOOO!', x + j, y - 56 * s); c.fillStyle = '#ff3b3b'; c.fillText('NOOOO!', x + j, y - 56 * s); c.restore(); }
  } else if (fx === 'snot') {
    const q = (tt * .55) % 1, r = (2 + q * 11) * s; if (q < .93) { circ(c, x + 1.6 * s, y - 33 * s + r * .6, r); c.fillStyle = 'rgba(180,240,150,.55)'; c.fill(); c.strokeStyle = 'rgba(80,160,60,.8)'; c.lineWidth = 1.3; c.stroke(); c.fillStyle = '#fff9'; circ(c, x + 1.6 * s - r * .35, y - 33 * s + r * .3, r * .22); c.fill(); }
    else { for (let i = 0; i < 6; i++) { c.fillStyle = '#b4f096'; circ(c, x + 3 * s + Math.cos(i) * 14 * s, y - 30 * s + Math.sin(i) * 10 * s, 2 * s); c.fill(); } }
    tears('#8fb4cc', .8, 3); bubble('*sniff*');
  } else if (fx === 'rainbow') {
    tears(['#ff4f4f', '#ff9f1c', '#ffe14d', '#4cd964', '#29b6f6', '#a259ff'], 1.2, 7);
    for (let i = 0; i < 5; i++) { const a = tt * 2 + i * 1.26; drawStar(c, x + Math.cos(a) * 24 * s, y - 24 * s + Math.sin(a) * 14 * s, 3 * s, ['#ff4f8b', '#ffd21f', '#4cd964', '#29b6f6', '#a259ff'][i]); }
    bubble('WAAAH~', `hsl(${(tt * 120) % 360},90%,70%)`);
  } else if (fx === 'flood') { tears('#8fb4cc', 1, 6); bubble('BLUB BLUB'); }
  else { tears('#8fb4cc'); bubble('WAAAH!'); }
}
function drawMini() {
  if (!HUD.paused && (miniNo = (miniNo + 1) % 4) !== 0) return; // 15 times a second is plenty for dots
  const m = document.getElementById('mini'), c = m.getContext('2d'), W = m.width, H = m.height, sx = W / (MW * TILE), sy = H / (MH * TILE);
  const D = Math.min(devicePixelRatio || 1, 2), u = m.classList.contains('big') ? D * 1.7 : W / 260; // dot size: scales with the map, but stays readable when big
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); const pr = G.mini; c.drawImage(pr.cv, pr.pad * TILE * pr.scale, pr.pad * TILE * pr.scale, MW * TILE * pr.scale, MH * TILE * pr.scale, 0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, W, H);
  for (const v of G.vents) for (const e of [v.a, v.b]) { c.fillStyle = v.sealed ? '#ff5050' : v.sealer ? '#ff9800' : '#9fd0ff'; c.fillRect(e[0] * sx - 3 * u, e[1] * sy - 3 * u, 6 * u, 6 * u); }
  if (G.exit2) { c.fillStyle = G.vanT >= 0 ? '#7dff8a' : '#5a6'; c.fillRect(G.exit2.x * sx - 6 * u, G.exit2.y * sy - 6 * u, 12 * u, 12 * u); }
  for (const k of G.kids) { if (k.stolen) continue; c.fillStyle = k.tattle ? '#ff9800' : '#ff4f8b'; circ(c, k.x * sx, k.y * sy, 5 * u); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5 * u; c.stroke(); }
  for (const co of G.cops) { if (co.enterDelay > 0) continue; c.fillStyle = co.state === 'chase' ? '#ff2a2a' : (co.type === 'police' ? '#4d8bff' : '#ffb84d'); circ(c, co.x * sx, co.y * sy, 4.5 * u); c.fill(); }
  if (G.dog && !(G.dog.wait > 0)) { c.fillStyle = '#c98a4b'; circ(c, G.dog.x * sx, G.dog.y * sy, 3.6 * u); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 1.4 * u; c.stroke(); }
  if (G.vault && !G.vault.done && !G.vault.gold) { const S = G.vault.safe; c.fillStyle = '#000'; c.fillRect(S.wx * sx - 6 * u, S.wy * sy - 6 * u, 12 * u, 12 * u); c.fillStyle = '#ffd21f'; c.fillRect(S.wx * sx - 4.2 * u, S.wy * sy - 4.2 * u, 8.4 * u, 8.4 * u); }
  if (G.prank && G.prank.st === 'ready') { c.fillStyle = '#000'; c.fillRect(G.prank.wx * sx - 5 * u, G.prank.wy * sy - 5 * u, 10 * u, 10 * u); c.fillStyle = '#ffa02e'; c.fillRect(G.prank.wx * sx - 3.6 * u, G.prank.wy * sy - 3.6 * u, 7.2 * u, 7.2 * u); }
  for (const m of G.cams || []) { c.fillStyle = '#000'; c.fillRect(m.x * sx - 5 * u, m.y * sy - 9 * u, 10 * u, 8 * u); c.fillStyle = m.cd > 0 ? '#ff4b4b' : '#50e6ff'; c.fillRect(m.x * sx - 3.6 * u, m.y * sy - 7.6 * u, 7.2 * u, 5.2 * u); }
  if (G.vanT >= 0) { c.fillStyle = '#b388ff'; c.fillRect(G.van.x * sx - 7 * u, G.van.y * sy - 7 * u, 14 * u, 14 * u); }
  c.fillStyle = '#fff'; circ(c, G.p.x * sx, G.p.y * sy, 5.5 * u); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 2 * u; c.stroke();
}

// ---------- loop ----------
let last = performance.now(), running = false, frameNo = 0, miniNo = 0;
function loop(now) {
  requestAnimationFrame(loop); // schedule first so one bad frame can never stop the game
  const dt = Math.min(.05, (now - last) / 1000); last = now; FDT = dt || 1 / 60;
  if ((frameNo = (frameNo + 1) % 24) === 0 && (innerWidth !== VW || innerHeight !== VH)) resize(); // asking for the page size is slow, and the resize event covers most cases
  try { if (G && running && !HUD.paused) { update(dt); if (G && running) { render(); PERF.watch(dt); FX.watch(dt); } } }
  catch (e) { console.error(e); }
}
requestAnimationFrame(loop);

// ===== INTERACTIVE TUTORIAL =====
const TUT_STEPS = [
  { say: 'Tap the <em>yellow arrow</em> to walk there. (Or drag anywhere for a joystick.)', tag: 'WALK HERE' },
  { say: 'Walk into the kid to <em>snatch their candy!</em>', tag: 'SNATCH!' },
  { say: 'A cop is coming! Run into the <em>BUSH</em> to hide.', tag: 'HIDE HERE', danger: true },
  { say: '<em>Keep still</em> inside the bush. Moving makes it rustle. Wait for the cop to give up.', tag: 'STAY STILL' },
  { say: '<em>Shadows hide you too!</em> Stand in the <em>shadow of the tree</em>.', tag: 'STAND IN THE SHADOW' },
  { say: 'Vents are <em>secret tunnels</em>. Step on the <em>VENT GRATE</em> to crawl across the map.', tag: 'VENT' },
  { say: 'Now steal an outfit! Stand <em>next to the kid</em> and tap <em>SWAP</em>. Hold still 5 seconds where no cop can see.', tag: 'SWAP HERE' },
  { say: "You're in disguise! Cops <em>barely notice you</em> now. Snatch the candy!", tag: 'SNATCH!' },
  { say: 'Coast is clear! <em>Run to the VAN</em> to escape.', tag: 'GET IN!' },
];
const TUT_SHADE = 4, TUT_VENT = 5, TUT_SWAP = 6, TUT_SNATCH2 = 7, TUT_VAN = 8;
const TUT_SHADE_IN = 'See the <em>closed eye?</em> Cops must come <em>twice as close</em> to spot you in any shadow. Stay a moment!';
const TUT_VAN_HOT = '<em>VAN LOCKED!</em> You can NOT escape while a cop is chasing you. Break line of sight or hide in a bush until he gives up.';
function tutTarget() {
  const T = G.tut, b = G.hides[0], k = G.kids.find(k => !k.stolen);
  const p = G.p, free = G.hides.filter(h => h.cd <= 0 || (p.hidden && p.hidden.h === h)).sort((a, c) => dist(a.x, a.y, p.x, p.y) - dist(c.x, c.y, p.x, p.y))[0] || b;
  switch (T.step) {
    case 0: return [9 * TILE + 16, 5 * TILE + 16];
    case 1: case TUT_SNATCH2: return k ? [k.x, k.y - 10] : null;
    case 2: case 3: return [free.x, free.y];
    case TUT_SHADE: return T.shade || (T.shade = tutShadeSpot());
    case TUT_VENT: { if (p.crawl) return null; const v = G.vents[0]; return v ? v.a : null; }
    case TUT_SWAP: return k ? [k.x, k.y - 10] : null;
    case TUT_VAN: return [G.van.x, G.van.y];
  }
}
function tutUpdate(dt) {
  const T = G.tut, p = G.p; T.t += dt;
  if (!T.safe) T.safe = [p.x, p.y];
  const next = (txt = 'NICE!') => { T.step++; T.t = 0; T.msg = null; SFX.buy(); HUD.coach(); popTxt({ x: p.x, y: p.y - 88, txt, col: '#7dff8a', life: 1.2, big: 1 }); };
  if (T.step === 0) { const [x, y] = tutTarget(); if (dist(p.x, p.y, x, y) < 34) next(); }
  else if (T.step === 1) { if (G.stolen >= 1) { next(); T.safe = [G.hides[0].x - 40, G.hides[0].y]; } }
  else if (T.step === 2) { if (p.hidden) next(); }
  else if (T.step === 3) {
    if (!p.hidden) { T.step = 2; T.msg = 'Whoa! That spot now needs 10 SECONDS to recharge. Follow the arrow to the OTHER bush!'; popTxt({ x: p.x, y: p.y - 88, txt: '! 10 SEC RECHARGE !', col: '#ffd21f', life: 2, big: 1 }); SFX.alert(); HUD.coach(); return; }
    const busy = G.cops.some(c => c.state === 'chase' || c.state === 'bsearch' || c.enterDelay > 0);
    T.calm = busy ? 0 : (T.calm || 0) + dt;
    if (T.calm > .8 && T.t > 2) { next('HE LOST YOU!'); T.safe = [p.x, p.y + 40]; }
  }
  else if (T.step === TUT_SHADE) { // hold still in a real shadow for a moment
    if (!!T.inSh !== !!p.shade) { T.inSh = p.shade; if (p.shade || (T.sh || 0) > .4) { T.msg = p.shade ? TUT_SHADE_IN : null; HUD.coach(); } }
    T.sh = p.shade ? (T.sh || 0) + dt : 0; if (T.sh > 4) { next('HIDDEN IN THE DARK!'); T.safe = [p.x, p.y]; }
  }
  else if (T.step === TUT_VENT) { if (G.stat.vent > 0 && !p.crawl) { next('POP! OUT THE OTHER SIDE'); T.safe = [p.x + (p.x < MW * TILE / 2 ? 40 : -40), p.y]; } }
  else if (T.step === TUT_SWAP) { if (G.swap && T.msg) { T.msg = null; HUD.coach(); } if (p.disg) next('DISGUISED!'); }
  else if (T.step === TUT_SNATCH2) { if (G.stolen >= 2) next(); }
  else if (T.step === TUT_VAN) { const hot = !!G.hot; if (hot !== T.wasHot) { T.wasHot = hot; T.msg = hot ? TUT_VAN_HOT : null; HUD.coach(); if (!hot) popTxt({ x: p.x, y: p.y - 88, txt: 'COAST IS CLEAR!', col: '#7dff8a', life: 1.4, big: 1 }); } }
}
function tutDraw(cx, cy, t) {
  const tg = tutTarget(); if (!tg || (G.tut.step === TUT_SHADE && G.p.shade)) return; // in the shadow: let the closed eye be seen
  const st = G.tut.step, locked = st === TUT_VAN && G.hot;
  const tag = locked ? 'LOCKED' : (st === 3 && G.p.hidden ? 'STAY STILL' : TUT_STEPS[st].tag), col = locked ? '#ff3b3b' : '#ffd21f';
  const sx = (tg[0] - cx) * ZOOM + VW / 2, sy = (tg[1] - cy) * ZOOM + VH / 2, m = 50, b = Math.abs(Math.sin(t * 5)) * 12;
  const label = (x, y) => { ctx.font = '24px Anton'; const w = ctx.measureText(tag).width + 22; ctx.save(); ctx.translate(x, y); ctx.rotate(-.04); ctx.fillStyle = '#000'; ctx.fillRect(-w / 2 + 4, -17, w, 32); ctx.fillStyle = col; ctx.fillRect(-w / 2, -21, w, 32); ctx.fillStyle = locked ? '#fff' : '#000'; ctx.textAlign = 'center'; ctx.fillText(tag, 0, 4); ctx.restore(); };
  ctx.save();
  if (sx > m && sx < VW - m && sy > 140 && sy < VH - m) {
    for (let i = 0; i < 2; i++) { const q = (t * .9 + i / 2) % 1; ctx.globalAlpha = 1 - q; ctx.strokeStyle = col; ctx.lineWidth = 5; circ(ctx, sx, sy, (16 + q * 26) * ZOOM); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(sx, sy - 44 * ZOOM - b); ctx.scale(1.3, 1.3); ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(-16, -4); ctx.lineTo(-6, -4); ctx.lineTo(-6, -20); ctx.lineTo(6, -20); ctx.lineTo(6, -4); ctx.lineTo(16, -4); ctx.closePath(); fs(ctx, col, '#000', 3); ctx.restore();
    label(sx, sy - 44 * ZOOM - b - 46);
  } else {
    const ax = clamp(sx, m, VW - m), ay = clamp(sy, 150, VH - m - 30), an = Math.atan2(sy - VH / 2, sx - VW / 2);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(an); ctx.scale(1.3, 1.3); ctx.beginPath(); ctx.moveTo(24 + b / 2, 0); ctx.lineTo(-8, -17); ctx.lineTo(-2, 0); ctx.lineTo(-8, 17); ctx.closePath(); fs(ctx, col, '#000', 3); ctx.restore();
    label(clamp(ax - Math.cos(an) * 60, 70, VW - 70), clamp(ay - Math.sin(an) * 50, 150, VH - 60));
  }
  ctx.restore();
}

// ===== LEVEL INTROS =====
const CLOCK = ['20:12', '20:47', '21:05', '21:40', '22:15', '22:31', '23:08', '21:55', '05:11', '23:26', '22:04', '04:20'];
function drawArrival(t, k, how) { // letterbox, the place, and one typed line about how you got in
  const W = VW, H = VH, bh = H * .09 * k, s = Math.min(46, W / 11), y = H - bh - s * .75 - 34; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
  ctx.save(); ctx.globalAlpha = k; ctx.save(); ctx.translate(0, H - bh); ctx.scale(1, -1); fadeTop(ctx, W, s * 3.4, k * .8); ctx.restore(); const nm = G.map.name.toUpperCase();
  filmTitle(ctx, nm, 26, y, fitTitle(nm, W - 30, s), t - .1, { align: 0 }); typeLine(ctx, `${CLOCK[G.mi] || '20:00'}. ${how}`, 26, y + s * .72 + 20, Math.min(19, W / 23), t - .35, { cps: 34, a: k }); ctx.restore();
}
function drawIntro(I) {
  const W = VW, H = VH, t = I.t;
  if (I.mode === 'enter') return drawArrival(t, Math.min(1, t * 3, Math.max(0, (I.dur - t) * 3)), I.kind === 'van' ? 'Dropped by the van.' : I.kind === 'hole' ? 'Up through the manhole.' : 'In through the vents.');
  if (I.mode === 'walk') return drawArrival(t, Math.min(1, t * 2.5), 'On foot. Nobody has looked up yet.');
  if (t < 1.85) drawStandoff(t, t > 1.55 ? Math.max(0, 1 - (t - 1.55) / .3) : 1);
  if (t > 1.6) { // the count: a thin number, a ring that runs out, bars that open on GO
    const c = ctx, q = t - 1.7, n = 3 - Math.floor(q), f = ((q % 1) + 1) % 1, k = clamp(Math.min((t - 1.6) * 5, (4.7 - t) * 3.4), 0, 1), bh = H * .1 * k; c.fillStyle = '#000'; c.fillRect(0, 0, W, bh); c.fillRect(0, H - bh, W, bh);
    if (q > 0 && n >= 1) { const s = Math.min(150, H * .2, W * .3), a = clamp(Math.min(f * 9, (1 - f) * 7), 0, 1), z = 1.12 - .12 * easeOut(Math.min(1, f * 3)); c.save(); c.translate(W / 2, H / 2); c.globalAlpha = .62; c.fillStyle = '#05070c'; circ(c, 0, 0, s * .8); c.fill(); c.globalAlpha = 1; c.lineWidth = 2; c.strokeStyle = 'rgba(236,234,228,.22)'; circ(c, 0, 0, s * .8); c.stroke(); c.lineWidth = 4; c.strokeStyle = '#b3141f'; c.beginPath(); c.arc(0, 0, s * .8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - f)); c.stroke();
      c.scale(z, z); c.globalAlpha = a; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `500 ${Math.round(s)}px Oswald`; c.fillStyle = '#eceae4'; c.fillText(n, 0, s * .05); c.restore(); }
  }
}
function paintStandoff(c, W, H, wide) { // two rooms, one cut: warm brick for the crew, cold concrete for the law
  const side = (cold) => { const g = cold ? '#141b28' : '#231a16', S = Math.min(W, H) / 60; c.save(); c.scale(S, S); blockWall(c, 0, 0, W / S, H / S, cold ? 22 : 9, cold ? 13 : 4, g, cold ? 5 : 9); c.restore(); };
  c.save(); standCut(c, W, H, wide, -1); c.clip(); side(false); softGlow(c, wide ? W * .1 : W * .1, H * (wide ? .3 : .62), Math.max(W, H) * .5, AMBER, .42); c.restore();
  c.save(); standCut(c, W, H, wide, 1); c.clip(); side(true); softGlow(c, W * .92, H * (wide ? .3 : .14), Math.max(W, H) * .5, COLD, .3); c.restore();
}
function standCut(c, W, H, wide, s) { // the slanted cut: -1 = your half, 1 = theirs (upright screens put them on top)
  c.beginPath(); if (wide) { c.moveTo(W * .56, -4); c.lineTo(W * .44, H + 4); c.lineTo(s < 0 ? -4 : W + 4, H + 4); c.lineTo(s < 0 ? -4 : W + 4, -4); } else { c.moveTo(-4, H * .53); c.lineTo(W + 4, H * .43); c.lineTo(W + 4, s < 0 ? H + 4 : -4); c.lineTo(-4, s < 0 ? H + 4 : -4); } c.closePath();
}
function drawStandoff(t, a) { // you against whoever is on shift
  const c = ctx, W = VW, H = VH, wide = W > H * 1.1, k = easeOut(clamp(t / .5, 0, 1)), gum = G.cops.some(o => o.gum) || (G.story != null && CHAPTERS[G.story].gum) || (G.mode && G.mode.id === 'duel');
  const law = G.lawLook || (G.lawLook = gum ? GUM_LOOK : Object.assign({ skin: '#b98a62', hair: '#1d1712', hs: 'short' }, (COPSKINS.find(s => s.id === (SAVE.eqSkins || [])[0]) || COPSKINS[0]).look, { torch: false }));
  const art = baked('vs' + W + 'x' + H, W, H, BK(), q => paintStandoff(q, W, H, wide)), K = wide ? Math.min(H / 46, W / 74) : Math.min(H / 78, W / 38), f = Math.round(clamp(W / 34, 13, 24)), T = wide ? Math.min(62, W * .046) : Math.min(44, W / 9), b1 = .5 + .5 * beacon(t, 1.4), b2 = beacon(t, 3.2);
  c.save(); c.globalAlpha = a; c.fillStyle = '#030408'; c.fillRect(0, 0, W, H);
  const half = (s, id, look, x, y, face, L, name, line, tx, ty, al) => {
    c.save(); standCut(c, W, H, wide, s); c.clip(); c.drawImage(art, 0, 0, W, H); if (s > 0) { softGlow(c, W * .98, wide ? H * .16 : 0, H * .5, P_BLUE, .34 * b1); softGlow(c, wide ? W * .6 : 0, wide ? H * .1 : H * .1, H * .4, P_RED, .26 * b2); }
    const d = (1 - k) * s * W * .16 + s * -t * 3; filmPerson(c, id, look, x + d, y, t, face, K, false, L, look.coat ? coatTail(look, face) : undefined);
    c.save(); c.translate(tx, ty); const h = T * (s > 0 && !wide ? 1.5 : 2.4); c.fillStyle = lg(c, 0, -h, 0, h * .55, 'rgba(3,4,9,0)', 'rgba(3,4,9,.86)', 'rgba(3,4,9,.9)'); c.fillRect(-W, -h, W * 2, h + H * .3); c.restore();
    filmTitle(c, name, tx, ty - T * .1, fitTitle(name, wide ? W * .42 : W * .9, T), t - .3, { align: al }); typeLine(c, line, tx, ty + T * .72 + f * .55, f * .82, t - .45, { align: al, cps: 60, col: '#c3c6cd' }); c.restore();
  };
  const n = G.cops.filter(o => !(o.enterDelay > 0)).length, m = f * 1.4, base = H - Math.max(20, H * .065) - T * .72 - f * 1.7;
  half(1, 'vslaw', law, wide ? W * .76 : W * .67, H * (wide ? .085 : .075) + 68 * K, Math.PI / 2 + .55, { side: 1, dark: .62, rim: [120 + 90 * b2 | 0, 150, 255], w: .6, edge: .75, box: DLG_BOX }, gum ? 'DET. GUMDROP' : 'THE POLICE', gum ? 'He asked for this shift.' : n ? `${n} on shift. More on call.` : 'On call. Two minutes away.', wide ? W - m : m, wide ? base : H * .395, wide ? 1 : 0);
  half(-1, 'vsme', G.ch.look, wide ? W * .24 : W * .44, wide ? H * .085 + 66 * K : H * .5 + 64 * K, Math.PI / 2 - .55, { side: -1, dark: .6, rim: [255, 196, 122], w: .6, edge: .75, box: DLG_BOX }, G.ch.name.toUpperCase(), `${G.total} to take. No second try.`, m, base, 0);
  c.strokeStyle = '#030408'; c.lineWidth = Math.max(8, W * .012); c.beginPath(); if (wide) { c.moveTo(W * .56, -4); c.lineTo(W * .44, H + 4); } else { c.moveTo(-4, H * .53); c.lineTo(W + 4, H * .43); } c.stroke(); c.strokeStyle = '#b3141f'; c.lineWidth = 2; c.stroke();
  letterbox(c, W, H, 1); c.textBaseline = 'middle'; c.fillStyle = '#c9ccd3'; c.font = `700 ${Math.round(f * .74)}px Oswald`; const cap = `${G.map.name.toUpperCase()}  /  ${G.tut ? 'TRAINING' : DIFFS[G.diff]}`, lb = Math.max(20, H * .065); spaced(c, cap, W / 2, lb * .54, 3, .5); c.restore();
}

// ===== SWIMMING VISUALS =====
const hop = e => e.jumpT > 0 ? Math.sin((1 - e.jumpT / .35) * Math.PI) * 14 : 0;
function swimDraw(e, draw) {
  if (!e.swim || e.jumpT > .12) { if (e.jumpT > 0 && e !== G.p) { ctx.save(); ctx.translate(0, -hop(e)); draw(); ctx.restore(); } else draw(); return; }
  const t = G.t, wl = e.y - 13 + Math.sin(t * 4 + e.x) * 1.2;
  ctx.save(); ctx.beginPath(); ctx.rect(e.x - 40, e.y - 80, 80, wl - (e.y - 80)); ctx.clip(); ctx.translate(0, e.look && e.look.kid ? 12 : 22); draw(); ctx.restore();
  ctx.save(); ctx.strokeStyle = '#e8f8ff'; ctx.lineWidth = 2; for (let i = 0; i < 2; i++) { const q = (t * .9 + i / 2) % 1; ctx.globalAlpha = (1 - q) * .8; ell(ctx, e.x, wl + 1, 10 + q * 14, 3.5 + q * 4); ctx.stroke(); } ctx.restore();
  ctx.save(); ctx.fillStyle = '#e8f8ff'; ctx.globalAlpha = .8; const sw = Math.sin(t * 9); ell(ctx, e.x - 10 + sw * 2, wl + 1, 3, 1.5); ctx.fill(); ell(ctx, e.x + 10 - sw * 2, wl + 1, 3, 1.5); ctx.fill(); ctx.restore();
}

const easeInOut = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
const PLAN_COL = { loot: '#e2b659', law: '#d8545c', out: '#74b894', you: '#f0eee8' };
function planArt() { // the blueprint itself, drawn once per level: walls as cut lines, furniture as outlines
  if (G.planCv) return G.planCv; const W = MW * TILE, H = MH * TILE, S = Math.min(2, Math.max(1, VW / W * Math.min(2, DPR || 1))), v = document.createElement('canvas'); v.width = Math.ceil(W * S); v.height = Math.ceil(H * S); const c = v.getContext('2d'); c.scale(S, S);
  const at = (x, y) => (G.map.grid[y] || '')[x] || '#', wall = (x, y) => at(x, y) === '#'; c.fillStyle = '#0a1524'; c.fillRect(0, 0, W, H); c.fillStyle = lg(c, 0, 0, W, H, 'rgba(70,120,180,.2)', 'rgba(30,60,100,.05)', 'rgba(0,0,0,.25)'); c.fillRect(0, 0, W, H);
  c.lineWidth = .6; for (let x = 0; x <= MW; x++) { c.strokeStyle = `rgba(130,175,225,${x % 5 ? .07 : .17})`; c.beginPath(); c.moveTo(x * TILE, 0); c.lineTo(x * TILE, H); c.stroke(); } for (let y = 0; y <= MH; y++) { c.strokeStyle = `rgba(130,175,225,${y % 5 ? .07 : .17})`; c.beginPath(); c.moveTo(0, y * TILE); c.lineTo(W, y * TILE); c.stroke(); }
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const g = at(x, y), X = x * TILE, Y = y * TILE;
    if (g === '#') { c.fillStyle = 'rgba(120,165,215,.13)'; c.fillRect(X, Y, TILE, TILE); c.strokeStyle = 'rgba(150,190,232,.2)'; c.lineWidth = .8; c.save(); c.beginPath(); c.rect(X, Y, TILE, TILE); c.clip(); for (let i = -TILE; i < TILE; i += 8) { c.beginPath(); c.moveTo(X + i, Y + TILE); c.lineTo(X + i + TILE, Y); c.stroke(); } c.restore(); }
    else if (g === 'W') { c.strokeStyle = 'rgba(110,170,220,.3)'; c.lineWidth = 1; for (const o of [9, 21]) { c.beginPath(); c.moveTo(X + 3, Y + o); c.quadraticCurveTo(X + 10, Y + o - 5, X + 16, Y + o); c.quadraticCurveTo(X + 22, Y + o + 5, X + 29, Y + o); c.stroke(); } }
    else if (g === 'T' || g === 't') { c.strokeStyle = `rgba(150,190,232,${g === 'T' ? .55 : .32})`; c.lineWidth = 1.2; c.strokeRect(X + 4, Y + 4, TILE - 8, TILE - 8); if (g === 'T') { c.beginPath(); c.moveTo(X + 4, Y + 4); c.lineTo(X + TILE - 4, Y + TILE - 4); c.stroke(); } }
    else if (g === 'H') { c.strokeStyle = 'rgba(150,190,232,.6)'; c.lineWidth = 1.2; c.setLineDash([3, 3]); circ(c, X + 16, Y + 16, 10); c.stroke(); c.setLineDash([]); } }
  c.strokeStyle = '#b9d3ee'; c.lineWidth = 2.2; c.beginPath(); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (wall(x, y)) { const X = x * TILE, Y = y * TILE; if (y && !wall(x, y - 1)) { c.moveTo(X, Y); c.lineTo(X + TILE, Y); } if (y < MH - 1 && !wall(x, y + 1)) { c.moveTo(X, Y + TILE); c.lineTo(X + TILE, Y + TILE); } if (x && !wall(x - 1, y)) { c.moveTo(X, Y); c.lineTo(X, Y + TILE); } if (x < MW - 1 && !wall(x + 1, y)) { c.moveTo(X + TILE, Y); c.lineTo(X + TILE, Y + TILE); } } c.stroke(); c.lineWidth = 3; c.strokeRect(1.5, 1.5, W - 3, H - 3);
  return G.planCv = v;
}
const planPath = o => { let x = o.x, y = o.y; return o.route.slice(0, 5).flatMap(w => { const q = astar(x, y, w.x, w.y) || []; x = w.x; y = w.y; return q; }); }; // the round a guard walks, through the doors
const planFade = t => clamp(Math.min(t * 4, (3 - t) * 2.2), 0, 1);
function drawPlan(t) { // the job on paper: what to take, who walks where, how to leave (world space, type stays one size on screen)
  const a = planFade(t); if (a <= 0) { if (t > 3) G.planCv = null; return; } const c = ctx, W = MW * TILE, H = MH * TILE, u = 1 / G.camInfo[2], sw = easeInOut(clamp(t / .7, 0, 1)), p = G.p, C = PLAN_COL, art = planArt();
  c.save(); c.globalAlpha = a * .94; c.drawImage(art, 0, 0, art.width * sw, art.height, 0, 0, W * sw, H); c.globalAlpha = a; if (sw < 1) { c.fillStyle = 'rgba(190,220,250,.7)'; c.fillRect(W * sw - 1, 0, 2 * u, H); }
  const mark = (x, y, r, col) => { c.strokeStyle = col; c.lineWidth = 2.4 * u; const l = r * .55; c.beginPath(); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(x + i * r, y + j * (r - l)); c.lineTo(x + i * r, y + j * r); c.lineTo(x + i * (r - l), y + j * r); } c.stroke(); };
  const tag = (x, y, txt, col) => { const f = 13 * u; c.font = `700 ${f}px Oswald`; const w = c.measureText(txt).width + 10 * u, X = clamp(x, w / 2 + 2 * u, W - w / 2 - 2 * u); c.fillStyle = 'rgba(5,9,16,.88)'; c.fillRect(X - w / 2, y - 9 * u, w, 18 * u); c.fillStyle = col; c.fillRect(X - w / 2, y - 9 * u, 2.4 * u, 18 * u); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, X + u, y + .6 * u); };
  c.lineJoin = 'round';
  G.cops.forEach((o, i) => { const d = clamp((t - .55 - i * .1) * 3, 0, 1); if (o.enterDelay > 0 || !d) return; c.globalAlpha = a * d; c.setLineDash([7 * u, 6 * u]); c.lineDashOffset = -t * 26 * u; c.strokeStyle = C.law; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(o.x, o.y); for (const [x, y] of o.planPath || (o.planPath = planPath(o))) c.lineTo(x, y); c.stroke(); c.setLineDash([]); c.fillStyle = C.law; circ(c, o.x, o.y, 6 * u); c.fill(); c.strokeStyle = 'rgba(5,9,16,.9)'; c.lineWidth = 1.5 * u; c.stroke(); });
  G.kids.forEach((k, i) => { const d = clamp((t - .8 - i * .09) * 5, 0, 1); if (!d) return; const r = (13 + 14 * (1 - easeOut(d))) * u; c.globalAlpha = a * d; mark(k.x, k.y - 6, r, C.loot); c.fillStyle = C.loot; circ(c, k.x, k.y - 6, 3 * u); c.fill(); });
  c.globalAlpha = a * clamp((t - 1.2) * 4, 0, 1); c.strokeStyle = C.out; c.lineWidth = 2.4 * u; for (const [e, s] of [[G.van, 'VAN'], ...(G.exit2 ? [[G.exit2, 'DRAINS']] : [])]) { c.strokeRect(e.x - 14, e.y - 14, 28, 28); tag(e.x, e.y + (e.y > H / 2 ? -28 * u : 28 * u) , s, C.out); }
  c.globalAlpha = a; c.fillStyle = C.you; c.beginPath(); c.moveTo(p.x, p.y - 9 * u); c.lineTo(p.x + 7 * u, p.y + 6 * u); c.lineTo(p.x - 7 * u, p.y + 6 * u); c.closePath(); c.fill(); c.strokeStyle = 'rgba(240,238,232,.6)'; c.lineWidth = 1.5 * u; circ(c, p.x, p.y, (13 + (t * 14) % 14) * u); c.globalAlpha = a * (1 - (t % 1)); c.stroke(); c.globalAlpha = a; tag(p.x, p.y + (p.y > H / 2 ? -24 * u : 24 * u), 'YOU', C.you);
  c.restore();
}
function drawPlanTitle(t) {
  const a = planFade(t); if (a <= 0) return; const c = ctx, W = VW, H = VH, C = PLAN_COL, s = Math.min(40, W / 11), x = Math.max(16, W * .025); c.save(); c.globalAlpha = a; c.fillStyle = '#000'; c.fillRect(0, 0, W, 10 * a); c.fillRect(0, H - 10 * a, W, 10 * a);
  fadeTop(c, W, s * 4.2, a); filmTitle(c, 'THE PLAN', x, 22 + s * .6, s, t, { align: 0 }); c.globalAlpha = a; typeLine(c, `${G.map.name}. ${G.tut ? 'Training' : DIFFS[G.diff][0] + DIFFS[G.diff].slice(1).toLowerCase()}. ${CLOCK[G.mi] || '20:00'}.`, x, 22 + s * 1.75, Math.min(17, W / 24), t - .25, { cps: 44, a });
  const n = G.cops.filter(o => !(o.enterDelay > 0)).length, L = [[C.loot, `${G.total} to take`], [C.law, `${n} on patrol`], [C.out, G.exit2 ? 'two ways out' : 'way out']], f = Math.min(17, W / 27); c.font = `500 ${f}px Oswald`; c.textBaseline = 'middle'; c.textAlign = 'left';
  const w = L.reduce((q, [, s2]) => q + c.measureText(s2).width + f * 3, 0), y = H - 22 - f * 1.3; let X = (W - w) / 2 + f * .4; c.globalAlpha = a * clamp((t - .6) * 4, 0, 1); c.fillStyle = 'rgba(5,8,14,.86)'; c.beginPath(); c.moveTo(X - f + 5, y - f * 1.25); c.lineTo(X + w - f * .6 + 5, y - f * 1.25); c.lineTo(X + w - f * .6 - 5, y + f * 1.25); c.lineTo(X - f - 5, y + f * 1.25); c.closePath(); c.fill();
  for (const [col, s2] of L) { c.fillStyle = col; c.fillRect(X, y - f * .4, f * .8, f * .8); c.fillStyle = '#dcdee3'; c.fillText(s2, X + f * 1.35, y + 1); X += c.measureText(s2).width + f * 3; } c.restore();
}

// ===== OUTFIT SWAP =====
function swapKid() { const p = G.p; if (p.hidden || p.swim || p.crawl || p.disg || G.swap || G.over || G.intro) return null; let best = null, bd = 62; for (const k of G.kids) { if (k.noOutfit || k.tattle) continue; const d = dist(k.x, k.y, p.x, p.y); if (d < bd) { bd = d; best = k; } } return best; }
function startSwap() { const k = swapKid(); if (!k) return; G.swap = { k, t: 0 }; G.p.path = []; G.p.svx = G.p.svy = 0; SFX.rustle(); }

// police tape stretched over a vent grate (k = 0..1 progress)
function drawTape(x, y, k) {
  ctx.save(); ctx.translate(x, y);
  const strips = [[-.5, -4], [.5, 4], [0, 0]];
  strips.forEach(([a, off], i) => { const q = Math.max(0, Math.min(1, k * 3 - i)); if (q <= 0) return; ctx.save(); ctx.rotate(a); ctx.translate(0, off);
    const L = 40 * q; ctx.fillStyle = '#ffd21f'; ctx.fillRect(-20, -4.5, L, 9); ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(-20, -4.5, L, 9);
    ctx.beginPath(); ctx.rect(-20, -4.5, L, 9); ctx.clip(); ctx.fillStyle = '#111'; for (let s = -24; s < 22; s += 8) { ctx.beginPath(); ctx.moveTo(s, 4.5); ctx.lineTo(s + 4, -4.5); ctx.lineTo(s + 7, -4.5); ctx.lineTo(s + 3, 4.5); ctx.fill(); }
    ctx.restore(); });
  ctx.restore();
}

// a cop saw you climbing into a vent
function ventSeen(wit, v, o) {
  if (wit) { shout(wit, '!', 1.6); radio(wit, o[0], o[1]); SFX.alert(); if (!v.sealer || !G.cops.includes(v.sealer)) { v.sealer = wit; wit.sealJob = { v, x: o[0], y: o[1], t: -1 }; goChase(wit, G.p.x, G.p.y); wit.say = { txt: pick(['I saw that! Taping that vent!', 'Not in MY vents!', 'Nice try, kid!', 'Where is my tape...']), t: 2.4 }; HUD.banner('SPOTTED CLIMBING IN! THEY WILL TAPE THIS VENT', 2.2); } }
}

// a look with one pose switched on (cached, drawPerson runs every frame)
const POSED = new WeakMap();
function posed(look, pose) { let m = POSED.get(look); if (!m) POSED.set(look, m = {}); return m[pose] || (m[pose] = Object.assign({}, look, { [pose]: true })); }
// climbing into a vent: crouch, pry the grate off, drop down the hole
function drawClimb(p, t) {
  const C = p.crawl, k = Math.min(1, C.t / VENT_CLIMB), [x, y] = C.from, look = p.disg || G.ch.look;
  const pry = Math.min(1, k / .35), sink = Math.max(0, (k - .35) / .65);
  ctx.save();
  ctx.fillStyle = '#0b0c10'; rr(ctx, x - 13, y - 11, 26, 22, 3); ctx.fill(); ctx.strokeStyle = '#555c66'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.translate(x + pry * 24, y - pry * 6); ctx.rotate(pry * .5); rr(ctx, -13, -11, 26, 22, 3); fs(ctx, '#8a93a0', OL, 2); ctx.fillStyle = '#2b2f36'; for (let i = 0; i < 4; i++) ctx.fillRect(-9, -7 + i * 4.6, 18, 2.4); ctx.restore();
  const wob = Math.sin(t * 18) * (sink > 0 ? 1.5 : .6);
  ctx.save();
  if (sink > 0) { ctx.beginPath(); ctx.rect(x - 60, y - 120, 120, 124); ctx.clip(); }
  ctx.translate(x + wob * .5, y + easeInOut(sink) * 86); ctx.translate(-x, -y);
  drawPerson(ctx, posed(look, sink > 0 ? 'holding' : 'sneak'), x, y, t, sink > 0 ? Math.PI / 2 : p.face, p.disg ? 1.08 : 1.12, false);
  ctx.restore();
  ctx.fillStyle = '#000b'; circ(ctx, x, y - 84, 14); ctx.fill(); ctx.strokeStyle = C.seen ? '#ff5050' : '#9fd0ff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y - 84, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
  if (C.seen) { // Persona-style slab: black, red offset shadow, white text
    ctx.save(); ctx.translate(x, y - 89); ctx.rotate(-.07); ctx.font = '16px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText('SPOTTED!').width + 18;
    const slab = () => { ctx.beginPath(); ctx.moveTo(-w / 2, -10); ctx.lineTo(w / 2 + 2, -12); ctx.lineTo(w / 2 - 2, 11); ctx.lineTo(-w / 2 - 1, 9); ctx.closePath(); };
    ctx.save(); ctx.translate(4, 3); slab(); ctx.fillStyle = '#e3001b'; ctx.fill(); ctx.restore(); slab(); ctx.fillStyle = '#0b0b14'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillText('SPOTTED!', 0, 1); ctx.restore();
  } else { ctx.font = '15px Anton'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText('climbing in...', x, y - 84); ctx.fillStyle = '#fff'; ctx.fillText('climbing in...', x, y - 84); }
  ctx.restore();
}

// ===== ENTRY ANIMATIONS (only when LEVEL INTRO is set to NONE) =====
// van: drives up, you hop out and run to your spot while it drives off. manhole / vent: you climb out.
const EN_VAN_IN = 1.0, EN_HOP = 1.12, EN_RUN = 1.3, EN_LEAVE = 1.35, EN_RISE = 1.85;
function mkEnterIntro(entry, pth) {
  const p = G.p, kind = entry === 'vent' && G.vents.length ? 'vent' : entry === 'back' && G.exit2 ? 'hole' : 'van';
  if (kind === 'van') {
    const v = G.van, pts = G.vanDrop ? [[p.x, p.y]] : [[v.x, v.y], ...(pth || [])]; let L = 0; for (let i = 1; i < pts.length; i++) L += dist(pts[i][0], pts[i][1], pts[i - 1][0], pts[i - 1][1]);
    const spd = Math.max(175, L / 2.4), out = Math.atan2(v.dy, v.dx);
    p.x = v.x; p.y = v.y; p.face = out + Math.PI;
    return { mode: 'enter', kind, t: 0, pts, spd: G.vanDrop ? 90 : spd, out, dur: Math.max(EN_LEAVE + 1, EN_RUN + L / spd) + .1, hideP: true };
  }
  const at = kind === 'hole' ? [G.exit2.x, G.exit2.y] : [p.x, p.y], end = [p.x, p.y];
  p.face = kind === 'hole' ? Math.atan2(-G.exit2.dy, -G.exit2.dx) : Math.PI / 2;
  p.x = at[0]; p.y = at[1];
  return { mode: 'enter', kind, t: 0, at, end, dur: EN_RISE + .5, hideP: true };
}
function updateEnterIntro(I, dt) {
  const p = G.p, t0 = I.t; I.t += dt; const t = I.t, hit = x => t0 < x && t >= x; p.moving = false;
  if (I.kind === 'van') {
    if (hit(.01)) { SFX.tone(110, .9, 'sawtooth', .035, 40); }
    if (hit(EN_VAN_IN - .05)) { SFX.noise(.12, .08); SFX.tone(300, .08, 'square', .04); }
    if (hit(EN_HOP)) { I.hideP = false; burst(p.x, p.y, '#cfd6de', 8); SFX.tone(520, .06, 'square', .05); }
    if (hit(EN_LEAVE)) { SFX.horn(); SFX.tone(140, .9, 'sawtooth', .03, -60); }
    if (t >= EN_RUN && I.pts.length) { const [tx, ty] = I.pts[0], d = dist(tx, ty, p.x, p.y); if (d < 4) I.pts.shift(); else { const s = Math.min(d, I.spd * dt); p.x += (tx - p.x) / d * s; p.y += (ty - p.y) / d * s; p.face = lerpA(p.face, Math.atan2(ty - p.y, tx - p.x), dt * 12); p.moving = true; } }
  } else {
    if (t < .55 && Math.random() < dt * 10) SFX.tone(rnd(180, 260), .04, 'square', .02);
    if (hit(.55)) { SFX.noise(.2, .1); burst(I.at[0], I.at[1], '#9aa3b0', 10); }
    if (hit(EN_RISE)) { I.hideP = false; SFX.tone(600, .06, 'square', .05); }
    if (t >= EN_RISE) { const k = clamp((t - EN_RISE) / .35, 0, 1); p.x = I.at[0] + (I.end[0] - I.at[0]) * k; p.y = I.at[1] + (I.end[1] - I.at[1]) * k; p.moving = k < 1 && dist(I.at[0], I.at[1], I.end[0], I.end[1]) > 2; }
  }
  if (t >= I.dur && !(I.pts && I.pts.length)) { G.intro = null; p.moving = false; p.svx = p.svy = 0; HUD.banner('GO!', 1, true); SFX.horn(); }
}
function drawEnterVan(I, t) {
  const v = G.van, T = I.t;
  let off, ang;
  if (T < EN_LEAVE) { const a = clamp(T / EN_VAN_IN, 0, 1); off = 240 * (1 - easeOut(a)); ang = I.out + Math.PI; }
  else { const k = clamp((T - EN_LEAVE) / 1, 0, 1); off = 300 * k * k; ang = I.out + Math.PI + Math.PI * easeInOut(clamp(k * 2.2, 0, 1)); }
  if (off > 380) return;
  const bx = v.x + v.dx * 56, by = v.y + v.dy * 50, x = bx + v.dx * off, y = by + v.dy * off;
  drawVanTop(ctx, x, y, ang, t, T > EN_VAN_IN - .05 && T < EN_LEAVE);
  if (T > EN_VAN_IN - .1 && T < EN_HOP) { // you, mid-hop out of the side door
    const k = clamp((T - (EN_VAN_IN - .1)) / (EN_HOP - EN_VAN_IN + .1), 0, 1), px = x + (v.x - x) * k, py = y + (v.y - y) * k - Math.sin(k * Math.PI) * 14;
    drawPerson(ctx, posed(G.ch.look, 'sneak'), px, py, t, I.out + Math.PI, 1.12, true);
  }
}
function drawEmerge(I, t) {
  const [x, y] = I.at, T = I.t, look = G.ch.look, vent = I.kind === 'vent';
  const open = clamp((T - .45) / .25, 0, 1) * (1 - clamp((T - EN_RISE - .1) / .35, 0, 1)), rise = clamp((T - .6) / (EN_RISE - .6), 0, 1);
  ctx.save();
  // the dark hole
  ctx.fillStyle = '#0b0c10'; if (vent) { rr(ctx, x - 13, y - 11, 26, 22, 3); ctx.fill(); ctx.strokeStyle = '#555c66'; ctx.lineWidth = 2; ctx.stroke(); } else { circ(ctx, x, y, 13); ctx.fill(); }
  // you, rising out of it
  if (I.hideP && rise > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(x - 60, y - 120, 120, 124); ctx.clip();
    ctx.translate(Math.sin(t * 9) * .8 * (1 - rise), (1 - easeInOut(rise)) * 86);
    drawPerson(ctx, posed(look, rise < .9 ? 'holding' : 'sneak'), x, y, t, I.end[1] > y + 1 ? Math.PI / 2 : G.p.face, 1.12, false);
    ctx.restore();
  }
  // grate / lid: rattles, pops off, then slides back once you're out
  const sh = T < .45 ? Math.sin(t * 60) * 1.6 : 0;
  ctx.save(); ctx.translate(x + open * 24 + sh, y - open * 6); ctx.rotate(open * .5);
  if (vent) { rr(ctx, -13, -11, 26, 22, 3); fs(ctx, '#8a93a0', OL, 2); ctx.fillStyle = '#2b2f36'; for (let i = 0; i < 4; i++) ctx.fillRect(-9, -7 + i * 4.6, 18, 2.4); }
  else { circ(ctx, 0, 0, 12); fs(ctx, '#55565e', OL, 2); ctx.strokeStyle = '#3a3b42'; ctx.lineWidth = 1.5; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-8, i * 4.5); ctx.lineTo(8, i * 4.5); ctx.stroke(); } }
  ctx.restore();
  ctx.restore();
}
