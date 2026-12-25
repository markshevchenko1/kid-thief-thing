// ===== ART =====
const TILE = 32, MW = 26, MH = 17, OL = '#0e0b12';
const hsh = (x, y, k = 0) => { let n = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
const ell = (c, x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, Math.PI * 2); };
function fs(c, fill, stroke, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = stroke === OL ? Math.max(.7, (lw || 2) * .55) : lw || 2; c.stroke(); } } // things in the world get a thin dark edge, not a thick cartoon one
function shade(hex, f) { if (hex.length < 6) hex = '#' + [...hex.slice(1, 4)].map(q => q + q).join(''); let n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; const m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1); }

// ---------- CANDY (styled after the reference art: thick dark outline, glossy highlights) ----------
const CANDY_TYPES = ['wrap', 'cone', 'choco', 'lolly'];
function drawCandy(c, type, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); const k = s / 40; c.scale(k, k); c.lineJoin = 'round'; c.lineCap = 'round';
  const lw = 3.2;
  if (type === 'wrap') {
    c.rotate(-0.7);
    for (const d of [-1, 1]) { // bow ends
      c.beginPath(); c.moveTo(d * 10, -3); c.quadraticCurveTo(d * 20, -16, d * 24, -12); c.quadraticCurveTo(d * 21, 0, d * 24, 12); c.quadraticCurveTo(d * 20, 16, d * 10, 3); c.closePath();
      fs(c, '#f598c2', OL, lw);
      c.beginPath(); c.moveTo(d * 13, -1); c.lineTo(d * 20, -7); c.moveTo(d * 13, 2); c.lineTo(d * 20, 7); c.strokeStyle = OL; c.lineWidth = 1.8; c.stroke();
    }
    circ(c, 0, 0, 12); fs(c, '#f598c2');
    c.save(); circ(c, 0, 0, 12); c.clip(); c.fillStyle = '#8b80be'; c.beginPath(); c.moveTo(-14, -6); c.lineTo(14, 2); c.lineTo(14, 9); c.lineTo(-14, 1); c.fill();
    c.fillStyle = '#ee69a6'; c.beginPath(); c.arc(4, 4, 12, 0, Math.PI * 2); c.arc(0, 0, 12, 0, Math.PI * 2, true); c.fill(); c.restore();
    circ(c, 0, 0, 12); fs(c, null, OL, lw);
    c.beginPath(); c.moveTo(-14, -6); c.lineTo(14, 2); c.moveTo(-14, 1); c.lineTo(14, 9); c.strokeStyle = OL; c.lineWidth = 2; c.save(); circ(c, 0, 0, 12); c.clip(); c.stroke(); c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, 8, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
  } else if (type === 'cone') {
    c.beginPath(); c.moveTo(-10, -2); c.lineTo(10, -2); c.lineTo(0, 22); c.closePath(); fs(c, '#e8963c', OL, lw);
    c.save(); c.clip(); c.strokeStyle = '#a85a1c'; c.lineWidth = 1.4; for (let i = -20; i < 30; i += 5) { c.beginPath(); c.moveTo(i, -4); c.lineTo(i + 14, 24); c.moveTo(i, -4); c.lineTo(i - 14, 24); c.stroke(); } c.restore();
    const sc = [['#f8d784', -6, -6], ['#f79aa0', 6, -7], ['#a5532f', 0, -15]];
    for (const [col, sx, sy] of sc) { circ(c, sx, sy, 8); fs(c, col, OL, lw); c.fillStyle = shade(col, -.2); c.fillRect(sx - 3, sy - 1, 1.5, 1.5); c.fillRect(sx + 2, sy - 3, 1.5, 1.5); c.fillStyle = '#fff8'; circ(c, sx - 3, sy - 3, 2); c.fill(); }
    c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(-6, 6, -8, 7); c.strokeStyle = '#f8d784'; c.lineWidth = 3; c.stroke();
  } else if (type === 'choco') {
    c.rotate(0.35);
    rr(c, -11, -16, 22, 24, 3); fs(c, '#7d3f33', OL, lw);
    for (const [bx, by] of [[-9, -14], [1, -14], [-9, -5], [1, -5]]) { rr(c, bx, by, 8, 8, 2); fs(c, '#9a5546', OL, 1.4); c.fillStyle = '#c98a78'; c.fillRect(bx + 1.5, by + 1.5, 4, 1.2); }
    c.fillStyle = '#7d3f33'; circ(c, 11, -16, 4); c.fill();
    c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(0, -4, 12, -1); c.lineTo(12, 18); c.lineTo(-12, 18); c.closePath(); fs(c, '#ff3d55', OL, lw);
    c.beginPath(); c.moveTo(-9, 4); c.lineTo(9, 3); c.lineTo(9, 14); c.lineTo(-9, 14); c.closePath(); fs(c, '#ffe551');
    c.beginPath(); c.moveTo(-12, 0); c.lineTo(0, 9); c.lineTo(12, -1); c.strokeStyle = OL; c.lineWidth = 2; c.stroke();
  } else { // lollipop
    c.beginPath(); c.moveTo(0, 4); c.lineTo(0, 22); c.strokeStyle = OL; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
    circ(c, 0, -6, 13); fs(c, '#fff', OL, lw);
    c.save(); circ(c, 0, -6, 12); c.clip(); c.lineWidth = 4.5;
    const cols = ['#ff4f8b', '#2ec4f0', '#ffd21f'];
    for (let i = 0; i < 3; i++) { c.strokeStyle = cols[i]; c.beginPath(); for (let a = 0; a < 12; a += .2) { const r = a * 1.05; c.lineTo(Math.cos(a + i * 2.1) * r, -6 + Math.sin(a + i * 2.1) * r); } c.stroke(); }
    c.restore(); circ(c, 0, -6, 13); fs(c, null, OL, lw);
    c.strokeStyle = '#fffc'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, -6, 9, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
  }
  c.restore();
}
function candyIcon(type = 'wrap', px = 64) { const cv = document.createElement('canvas'); cv.width = cv.height = px; drawCandy(cv.getContext('2d'), type, px / 2, px / 2, px * .9); return cv.toDataURL(); }

const SHC = new Map(), shd = (hex, f) => { const k = hex + f; let v = SHC.get(k); if (!v) { v = shade(hex.slice(0, 7), f); SHC.set(k, v); } return v; };
// ---------- MATERIALS: every solid thing is a box seen from above and in front, lit by the moon from the top left ----------
const CUT = 'rgba(5,6,10,.9)', LITE = 'rgba(206,222,255,', STEEL = '#626973', IRON = '#33373e', PAPER = '#bdb9aa', CARD = '#80643f';
const bit = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const wire = (c, col, lw, ...p) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const oval = (c, col, x, y, a, b = a) => { ell(c, x, y, a, b); c.fillStyle = col; c.fill(); };
const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const word = (c, t, x, y, px, col, f = 'Oswald', w = 700) => { c.fillStyle = col; c.font = `${w} ${px}px ${f}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); };
const led = (c, x, y, col, r = .8) => { c.globalAlpha = .3; oval(c, col, x, y, r * 2.8); c.globalAlpha = 1; oval(c, col, x, y, r); };
function solid(c, x, y, w, h, f, top, front = shd(top, -.36)) { // x, y, w, h: the whole outline; f: how much of the height is the front face
  const t = h - f; if (t > 0) { c.fillStyle = lg(c, x, y, x + Math.min(w, 60) * .7, y + t, shd(top, .1), top, shd(top, -.14)); c.fillRect(x, y, w, t); }
  if (f > 0) { c.fillStyle = lg(c, 0, y + t, 0, y + h, front, shd(front, -.34)); c.fillRect(x, y + t, w, f); if (t > 0) bit(c, LITE + '.24)', x, y + t - .3, w, .8); }
  bit(c, LITE + '.22)', x, y, w, .8); bit(c, LITE + '.12)', x, y, .8, h); bit(c, 'rgba(0,0,0,.34)', x + w - .9, y, .9, h); bit(c, 'rgba(0,0,0,.4)', x, y + h - 1.4, w, 1.4);
  c.strokeStyle = CUT; c.lineWidth = .8; c.strokeRect(x, y, w, h);
}
function wear(c, x, y, w, h, s, n = 5, a = .2) { // chips, scratches and dirt: half of them light, half dark
  for (const d of [0, 1]) { c.strokeStyle = d ? `rgba(0,0,0,${a * 1.5})` : LITE + a + ')'; c.lineWidth = .5; c.beginPath(); for (let i = 0; i < n; i++) { const a0 = x + hsh(i, s, 3 + d) * (w - 3) + 1, b0 = y + hsh(i, s, 5 + d) * (h - 2) + 1, l = 1 + hsh(i, s, 7 + d) * Math.min(6, w * .3); c.moveTo(a0, b0); c.lineTo(Math.min(x + w - .6, a0 + l), Math.min(y + h - .5, b0 + (hsh(i, s, 9 + d) - .4) * 2.4)); } c.stroke(); }
}
function slats(c, x, y, w, n, gap = 1.8) { for (let i = 0; i < n; i++) { bit(c, 'rgba(0,0,0,.5)', x, y + i * gap, w, gap * .45); bit(c, LITE + '.13)', x, y + i * gap + gap * .5, w, .4); } }
function glassy(c, x, y, w, h, a = .13) { const q = Math.min(w, h * 1.6); poly(c, LITE + a + ')', x + q * .1, y + h, x + q * .42, y, x + q * .62, y, x + q * .3, y + h); poly(c, LITE + a * .6 + ')', x + q * .42, y + h, x + q * .74, y, x + q * .8, y, x + q * .48, y + h); }
function screen(c, x, y, w, h, s, on = true, col = '#2c5f6b') { // a monitor: a dull picture, never a bright toy
  bit(c, '#0b0e12', x - .8, y - .8, w + 1.6, h + 1.6); if (!on) { bit(c, '#14181d', x, y, w, h); glassy(c, x, y, w, h, .08); return; }
  c.fillStyle = lg(c, x, y, x, y + h, shd(col, .18), shd(col, -.3)); c.fillRect(x, y, w, h);
  for (let i = 0; i < h / 1.7 - 1; i++) bit(c, i % 3 ? '#a9c9c855' : '#d6e6dc88', x + .8, y + .8 + i * 1.7, (w - 1.6) * (.3 + hsh(i, s, 4) * .65), .6);
}
const hazard = (c, x, y, w, h, a = .8) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha *= a; bit(c, '#a8852c', x, y, w, h); c.fillStyle = '#15161a'; for (let i = -h; i < w; i += h * 1.5) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); c.lineTo(x + i + h * 1.7, y); c.lineTo(x + i + h * .7, y + h); c.fill(); } c.restore(); };
const plate = (c, t, x, y, w, h, col, ink, px) => { bit(c, 'rgba(0,0,0,.35)', x - w / 2 + .7, y - h / 2 + .9, w, h); bit(c, col, x - w / 2, y - h / 2, w, h); bit(c, LITE + '.2)', x - w / 2, y - h / 2, w, .6); word(c, t, x, y + px * .06, px, ink); }; // an enamel sign
const carton = (c, x, y, w, h, s) => { solid(c, x, y, w, h, h * .45, '#8a6c45'); bit(c, '#a48e66', x + w * .42, y, w * .16, h * .7); if (s > .5) bit(c, '#cfc9b4', x + 1.5, y + h * .62, w * .28, h * .2); };
const sheet = (c, x, y, a, w = 6, h = 8) => { c.save(); c.translate(x, y); c.rotate(a); bit(c, 'rgba(0,0,0,.3)', -w / 2 + .5, -h / 2 + .7, w, h); bit(c, PAPER, -w / 2, -h / 2, w, h); c.fillStyle = 'rgba(30,34,44,.45)'; for (let i = 1.4; i < h - 1; i += 1.3) c.fillRect(-w / 2 + .9, -h / 2 + i, (w - 1.8) * (i > h - 3 ? .5 : 1), .45); c.restore(); };
const mug = (c, x, y) => { oval(c, 'rgba(0,0,0,.3)', x + .7, y + .8, 1.9, 1.5); oval(c, '#a9a69c', x, y, 1.8); oval(c, '#2b1c13', x, y, 1.25); };
const PROP = new Map(); // things that are drawn every frame: painted once in full detail, then stamped
function stamp(c, key, w, h, draw) { let v = PROP.get(key); if (!v) { v = document.createElement('canvas'); v.width = w * 4; v.height = h * 4; const q = v.getContext('2d'); q.scale(4, 4); q.translate(w / 2, h / 2); q.lineJoin = q.lineCap = 'round'; draw(q); PROP.set(key, v); } c.drawImage(v, -w / 2, -h / 2, w, h); }
function chalk(c, X, Y) { // the crew has marked every hiding place: worn chalk corners on the floor around it
  c.strokeStyle = 'rgba(158,206,176,.62)'; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath();
  for (const [x, y, u, v] of [[.8, 1.5, 1, 1], [31.2, 1.5, -1, 1], [.8, 31.4, 1, -1], [31.2, 31.4, -1, -1]]) { c.moveTo(X + x + u * 5.4, Y + y); c.lineTo(X + x + u * 3.6, Y + y + v * .3); c.moveTo(X + x + u * 2.8, Y + y); c.lineTo(X + x, Y + y); c.lineTo(X + x, Y + y + v * 5.2); } c.stroke();
}
// ---------- THEMES ----------
const THEMES = {
  park:   { floor: ['grass', '#46543a', '#3c4a33'], alt: ['gravel', '#6a6252', '#5a5345'], wall: ['hedge', '#1b2a1e', '#223324'], T: 'tree', t: 'bench', H: 'bush', W: 'pond', out: '#10160f', guard: { name: 'Park Ranger', shirt: '#4a5230', pants: '#33291d', hat: 'ranger', hatC: '#4e4028', badge: true, belt: true, torch: true } },
  school: { floor: ['lino', '#7e8076', '#73766d'], alt: ['carpet', '#3c4857', '#34404e'], wall: ['plaster', '#24262b', '#8d897b'], T: 'shelf', t: 'sdesk', H: 'locker', out: '#101217', guard: { name: 'Night Janitor', shirt: '#4d3a30', pants: '#2a2a36', hs: 'short', hat: 'beanie', belt: true, lanyard: '#8a7430', torch: true } },
  pool:   { floor: ['decktile', '#76848a', '#6c7a81'], alt: ['rubber', '#4f5a5f', '#465157'], wall: ['tilewall', '#29333a', '#8b9ba1'], T: 'tower', t: 'lounge', H: 'cabin', W: 'pool', out: '#0f1519', guard: { name: 'Lifeguard', shirt: '#7a2426', pants: '#2a1a1e', hat: 'cap', hatC: '#7a2426', belt: true, torch: true } },
  mall:   { floor: ['terrazzo', '#77727a', '#6d6871'], alt: ['tile', '#625d68', '#5a5560'], wall: ['shops', '#201d27', '#4b4654'], T: 'kiosk', t: 'planter', H: 'trash', W: 'fountain', out: '#0e0c13', guard: { name: 'Mall Cop', shirt: '#3a434f', pants: '#20232a', hat: 'cap2', hatC: '#1d2026', stache: true, badge: true, belt: true, torch: true } },
  market: { floor: ['tile', '#83867f', '#7a7d77'], alt: ['tile', '#5f6a63', '#57625b'], wall: ['panel', '#242926', '#7c837c'], T: 'grocery', t: 'cart', H: 'box', out: '#0e1211', guard: { name: 'Night Manager', shirt: '#2a4a38', pants: '#22242a', vest: '#6a5a24', belt: true, stubble: true, torch: true } },
  library:{ floor: ['carpet', '#4a2c2e', '#412628'], alt: ['wood', '#6b5138', '#5d4630'], wall: ['woodwall', '#221813', '#543c28'], T: 'books', t: 'table', H: 'bookcart', out: '#0f0b09', guard: { name: 'Night Watchman', shirt: '#3d3450', pants: '#26222f', hat: 'cap2', hatC: '#26222f', glasses: true, belt: true, torch: true } },
  office: { floor: ['carpet', '#4d545f', '#454c57'], alt: ['wood', '#6f6152', '#625546'], wall: ['glass', '#272c34', '#58697a'], T: 'cubicle', t: 'odesk', H: 'cabinet', out: '#0b0e14', guard: { name: 'Security', jacket: '#17181d', shirt: '#b9bdc6', tie: '#0f1013', pants: '#17181d', shades: true, torch: true } },
  cinema: { floor: ['carpet', '#43232a', '#3a1d24'], alt: ['carpet', '#322c3e', '#2a2535'], wall: ['drape', '#131016', '#33232a'], T: 'counter', t: 'seat', H: 'popcorn', W: 'screen', out: '#09070b', guard: { name: 'Usher', shirt: '#5a1822', pants: '#17171b', hat: 'cap2', hatC: '#5a1822', vest: '#17171b', belt: true, torch: true } },
  station:{ floor: ['concrete', '#74726c', '#6a6862'], alt: ['tile', '#7a766b', '#706c62'], wall: ['brick', '#251e1b', '#5f4437'], T: 'pillar', t: 'bench', H: 'locker', W: 'tracks', out: '#0f0e0e', guard: { name: 'Conductor', shirt: '#1f2f4d', pants: '#1a2338', hat: 'police', hatC: '#1f2f4d', stache: true, hair: '#a9a9ad', belt: true, torch: true } },
  museum: { floor: ['marble', '#7d796f', '#716d64'], alt: ['carpet', '#4a2329', '#401d23'], wall: ['stone', '#25231f', '#7d7566'], T: 'exhibit', t: 'rope', H: 'armor', out: '#0e0d0b', guard: { name: 'Night Guard', shirt: '#2a3448', pants: '#1c1d22', hat: 'cap2', hatC: '#1c1d22', stache: true, badge: true, belt: true, torch: true } },
  fair:   { floor: ['asphalt', '#51525a', '#494a52'], alt: ['paver', '#6a5a50', '#5c4e45'], wall: ['fence', '#24272b', '#565c60'], T: 'ride', t: 'fence', H: 'trash', W: 'pond', out: '#101210', guard: { name: 'Fairground Security', shirt: '#6a3a1c', pants: '#22242a', vest: '#17181d', belt: true, stubble: true, torch: true } },
  airport:{ floor: ['tile', '#7e848b', '#757b83'], alt: ['carpet', '#36435a', '#2f3b50'], wall: ['glass', '#282d34', '#5b6b7a'], T: 'checkin', t: 'seat', H: 'luggage', W: 'belt', out: '#0b0f15', guard: { name: 'Airport Security', shirt: '#8d97a3', pants: '#1a2233', hat: 'cap2', hatC: '#1a2233', tac: 'SECURITY', belt: true, torch: true } },
};

// ---------- MAP RENDER ----------
function parseMap(m) {
  const g = m.grid.map(r => [...r]);
  const at = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? '#' : g[y][x];
  return { g, at };
}
const isWallC = ch => ch === '#';
function drawMapCanvas(map, scale = 2, live = null) { // live: array that collects the plants, to be drawn swaying
  LIVE = live; try { return paintMap(map, scale); } finally { LIVE = null; }
}
function paintMap(map, scale) { // under scale 1 it is a small photo (mini-map, map list): no grime, and brighter
  const th = THEMES[map.theme], { at } = parseMap(map), PAD = 3, small = scale < 1;
  const cv = document.createElement('canvas'); cv.width = (MW + PAD * 2) * TILE * scale; cv.height = (MH + PAD * 2) * TILE * scale;
  const c = cv.getContext('2d'); c.__th = map.theme; c.__k = scale; c.scale(scale, scale); c.translate(PAD * TILE, PAD * TILE); c.lineJoin = 'round'; c.lineCap = 'butt';
  if (small) bit(c, th.out, -PAD * TILE, -PAD * TILE, cv.width / scale, cv.height / scale); else outside(c, map, th, PAD);
  const alt = altGrid(at); drawFloor(c, map, th, at, alt); floorEdges(c, map, th, at, alt);
  if (!small) { wornPath(c, map, th, at); c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(grimeTex(), 0, 0, MW * TILE, MH * TILE); c.restore(); }
  decorFloor(c, map, th, at); drawWater(c, map, th, at);
  groundAO(c, at); paintSunShadows(c, map, th, at, scale);
  groundCover(c, map, th, at, alt);
  paintObjects(c, map, th, at);
  nightGrade(c, map, th, PAD, small);
  return { cv, pad: PAD, scale };
}
function paintObjects(c, map, th, at) { // everything that stands on the floor
  drawWalls(c, th, at, map); decorWalls(c, map, th, at); const comps = components(at, 'T'), done = new Set(); // things stand in front of the wall behind them, row by row
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const ch = at(x, y), X = x * TILE, Y = y * TILE; if (!'tHOT'.includes(ch)) continue; const id = ch === 'T' ? comps.id[y][x] : -1; if (done.has(id)) continue; if (id >= 0) done.add(id);
    const y1 = id < 0 ? y : comps.list[id].y1, cut = at(x, y1 + 1) === '#'; c.save(); c.lineCap = 'butt'; if (cut) { c.beginPath(); c.rect(X - 40, Y - 60, 400, (y1 + 1) * TILE - 8 - Y + 60); c.clip(); } // a wall in front hides the foot
    if (ch === 't') drawLow(c, th.t, X, Y, x, y, at); else if (ch === 'H') drawHide(c, th.H, X, Y, x, y); else if (ch === 'O') drawVent(c, X, Y, x, y); else drawTall(c, th.T, comps.list[id], at); c.restore();
  }
}
function drawVent(c, X, Y, x, y) { // crawl vent: a steel grate, one screw missing
  bit(c, 'rgba(0,0,0,.4)', X + 3, Y + 5, 28, 25); bit(c, '#0a0b0d', X + 3, Y + 4, 26, 23); solid(c, X + 2, Y + 3, 28, 25, 1.6, '#6a7078', '#3b3f45'); bit(c, '#050608', X + 5.4, Y + 6.4, 21.2, 17.4);
  for (let i = 0; i < 6; i++) { bit(c, '#7f868e', X + 5.4, Y + 7 + i * 2.9, 21.2, 1.3); bit(c, '#3f444a', X + 5.4, Y + 8.3 + i * 2.9, 21.2, .5); } for (const a of [12, 19]) bit(c, '#5b6168', X + a, Y + 6.4, 1.2, 17.4);
  for (const [a, b] of [[3.7, 4.8], [28.3, 4.8], [3.7, 25]]) { oval(c, '#23262a', X + a, Y + b, .9); bit(c, '#8d939a', X + a - .5, Y + b - .2, 1, .4); } oval(c, '#050607', X + 28.3, Y + 25, .8); wear(c, X + 3, Y + 4, 26, 3, x * 7 + y, 4, .3); wire(c, LITE + '.2)', .5, X + 27, Y + 28.6, X + 31, Y + 30);
}
function components(at, ch) {
  const id = [...Array(MH)].map(() => Array(MW).fill(-1)), list = [];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(x, y) === ch && id[y][x] < 0) {
    const cells = [], q = [[x, y]]; id[y][x] = list.length;
    while (q.length) { const [a, b] = q.pop(); cells.push([a, b]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = a + dx, ny = b + dy; if (at(nx, ny) === ch && id[ny][nx] < 0) { id[ny][nx] = list.length; q.push([nx, ny]); } } }
    let x0 = 99, y0 = 99, x1 = 0, y1 = 0; for (const [a, b] of cells) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    list.push({ cells, x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1, set: new Set(cells.map(p => p + '')) });
  }
  return { id, list };
}

// ---------- TALL THINGS: each group of T tiles is one real object ----------
const SPINES = ['#54302d', '#2c3b4d', '#2f4438', '#6a5936', '#40304a', '#5f452c', '#2b4547', '#66645c', '#33363c', '#4a3a30', '#6b6148', '#3b2a2a'];
const GOODS = ['#5f3a35', '#6c5d3c', '#3b4f5f', '#435244', '#77756c', '#4d4356', '#674a35', '#36434a', '#7d7763', '#53363c'];
function shelving(c, X, Y, W, H, col, fill, F = 29, rows = 3) { // a rack we look at from the front: narrow top, uprights, boards, whatever `fill` puts on them
  const x = X + 1, y = Y - 9, w = W - 2, b = Y + H - 1, rh = (F - 3) / rows; solid(c, x, y, w, b - y, F, col); bit(c, '#08080b', x + 1.4, b - F + 1, w - 2.8, F - 3);
  for (let r = 0; r < rows; r++) { const by = b - F + 1 + (r + 1) * rh; fill(x + 2, by, w - 4, rh, r); bit(c, shd(col, .08), x + 1, by - .1, w - 2, 1.1); bit(c, 'rgba(0,0,0,.45)', x + 1.4, by + 1, w - 2.8, 1); }
  for (let a = 0; a <= W; a += TILE) { const q = Math.min(Math.max(x, X + a - 1), x + w - 1.6); bit(c, shd(col, .04), q, b - F, 1.6, F - 1); bit(c, 'rgba(0,0,0,.4)', q + 1.6, b - F + 1, .7, F - 3); }
}
function bookRow(c, x, by, w, rh, s, r, gap = .06) {
  let a = x, i = 0; while (a < x + w - 1.4) { const q = hsh(i, s, r + 3), bw = Math.min(x + w - a, 1.7 + q * 1.9), bh = rh * (.56 + hsh(i, s, r + 6) * .34);
    if (q < gap) { a += 3.6; i++; continue; } if (q > .965 && x + w - a > 6) { poly(c, SPINES[i % 12], a, by, a + 4.4, by - bh * .8, a + 6, by - bh * .72, a + 1.8, by); a += 6.2; i++; continue; }
    const col = SPINES[Math.floor(hsh(i >> 1, s, r + 9) * 12)]; bit(c, col, a, by - bh, bw - .35, bh); bit(c, LITE + '.14)', a, by - bh, .4, bh); if (bw > 2.4) bit(c, 'rgba(190,176,134,.4)', a + .5, by - bh * .74, bw - 1.5, .7); a += bw; i++; }
}
function drawTall(c, kind, comp, at) {
  const X = comp.x0 * TILE, Y = comp.y0 * TILE, W = comp.w * TILE, H = comp.h * TILE, x0 = comp.x0, y0 = comp.y0, s = x0 * 31 + y0 * 7, h = hsh(x0, y0), w1 = comp.w === 1, b = Y + H - 1, lit = (i, j, k) => hsh(x0 + i, y0 + j, 44) < k; // lit: the same tiles that get a small lamp in fx.js
  if (kind === 'tree') {
    for (const [x, y] of comp.cells) { const a = x * TILE + 16, q = y * TILE + 27; oval(c, 'rgba(8,8,6,.4)', a + 1, q, 9, 4.4); wire(c, '#231a13', 1.6, a - 6, q + 1.6, a - 2, q - 2, a, q - 6, a + 3, q - 1, a + 7, q + 1); bit(c, '#2c2118', a - 3, q - 14, 6, 13); bit(c, '#453527', a - 2.4, q - 14, 1.5, 12); }
    for (const [x, y] of comp.cells) plant(c, 'tree', x * TILE, y * TILE, hsh(x, y));
  } else if (kind === 'shelf' || kind === 'books') {
    const lib = kind === 'books', col = lib ? '#4b3323' : '#5d5347';
    if (!lib && w1 && comp.h === 1) return vending(c, X, Y, s);
    if (!lib && comp.w === 2) return trophyCase(c, X, Y, W, s);
    shelving(c, X, Y, W, H, col, (x, by, w, rh, r) => { if (lib || r !== 2) bookRow(c, x, by, w, rh, s, r, lib ? .04 : .12); else for (let a = 0; a < w - 7; a += 10) { const q = hsh(a, s, 2); if (q > .85) continue; solid(c, x + a + .4, by - 6.4, 9, 6.4, 5, ['#4a5560', '#5f5a4c', '#54474a'][Math.floor(q * 3.5) % 3]); bit(c, '#a9a593', x + a + 3, by - 4, 3.6, 1.7); } });
    const tx = X + 6 + h * 6, ty = Y - 7; if (lib) { for (let i = 0; i < comp.w; i++) if (hsh(i, s, 8) < .5) { bit(c, '#33281f', X + i * 32 + 8, ty + .4, 9, 4); bit(c, SPINES[(i * 5 + s) % 12], X + i * 32 + 8.6, ty, 8, 3.2); } plate(c, `${String.fromCharCode(65 + (s % 20))} ${100 + s % 800}`, X + W - 12, b - 31, 15, 4.6, '#6d6a5c', '#14120f', 3.8); }
    else { carton(c, tx, ty - 2, 13, 8, h); if (W > 64) { bit(c, '#6c6a60', X + W - 26, ty + 1, 14, 3.4); bit(c, '#8b887c', X + W - 25, ty, 13, 3); } }
    wear(c, X + 2, Y - 8, W - 4, H - 22, s, comp.w * 3);
  } else if (kind === 'grocery') {
    shelving(c, X, Y, W, H, '#6c7074', (x, by, w, rh, r) => { let a = x, i = 0; while (a < x + w - 3) { const q = hsh(i, s, r + 2), n = 3 + Math.floor(q * 4), pw = 2.2 + hsh(i, s, r + 4) * 2.4, ph = rh * (.55 + hsh(i, s, r + 6) * .33), col = GOODS[Math.floor(hsh(i, s, r + 8) * 10)];
        for (let k = 0; k < n && a < x + w - pw; k++) { if (hsh(k, i, s + r) > .1) { bit(c, k % 2 ? col : shd(col, -.1), a, by - ph, pw - .35, ph); bit(c, LITE + '.2)', a, by - ph, .4, ph); if (i % 3) bit(c, 'rgba(206,202,184,.5)', a + .4, by - ph * .62, pw - 1.1, ph * .26); else bit(c, 'rgba(0,0,0,.35)', a + pw * .3, by - ph - .5, pw * .4, .7); } a += pw; } a += .8; i++; }
      bit(c, '#a9aca4', x - 1, by + .1, w + 2, 1.2); c.fillStyle = '#6b2b28'; for (let q = 0; q < w; q += 8.6) c.fillRect(x + q, by + .2, 2.6, 1); });
    for (let i = 0; i < comp.w; i++) { const q = hsh(i, s, 7); if (q < .36) carton(c, X + i * 32 + 4, Y - 11, 12 + q * 20, 7.5, q * 2.4); else if (q > .8) { bit(c, '#9b9c9640', X + i * 32 + 6, Y - 8, 20, 5); wire(c, LITE + '.2)', .4, X + i * 32 + 6, Y - 8, X + i * 32 + 26, Y - 3.4); } } // stock and shrink wrap on top
    plate(c, String(1 + s % 18), X + W - 7, Y - 5, 8, 6, '#2f4a3c', '#c9c8b8', 5);
  } else if (kind === 'cubicle') cubicles(c, comp, s);
  else if (kind === 'counter') {
    if (comp.h > 1) { // the closed box office: a small room with a roller shutter
      solid(c, X + 1, Y - 9, W - 2, H + 8, 28, '#3d3436', '#2c2023'); for (let i = 0; i < 3; i++) wire(c, 'rgba(0,0,0,.35)', .6, X + 3, Y + 2 + i * 9, X + W - 3, Y + 2 + i * 9); solid(c, X + 8, Y - 4, 17, 12, 3, '#565a60'); slats(c, X + 10, Y - 2.4, 13, 4, 1.7); wire(c, '#17181c', 1.8, X + 25, Y + 3, X + 36, Y + 3, X + 40, Y + 12, X + 52, Y + 12);
      bit(c, '#17191d', X + 7, b - 22, W - 14, 14); slats(c, X + 7.5, b - 21.6, W - 15, 7, 1.9); bit(c, '#6b6f74', X + 7, b - 9, W - 14, 1.6); oval(c, '#8a8d90', X + W / 2, b - 8.2, 1.4); plate(c, 'TICKETS', X + W / 2, b - 25, 30, 5.4, '#57262a', '#cfc3a4', 4.6); sheet(c, X + 16, b - 15, -.08, 6, 7); wear(c, X + 2, Y - 8, W - 4, 40, s, 9); return;
    }
    solid(c, X + 1, Y - 8, W - 2, H + 7, 21, '#232326', '#3a2327'); bit(c, LITE + '.1)', X + 3, Y - 6.6, W - 6, 1.6);
    for (let i = 0; i < comp.w; i++) { const a = X + i * 32, on = lit(i, 0, .4), q = hsh(x0 + i, y0, 12);
      bit(c, '#0a0a0d', a + 3, b - 18, 26, 11); if (on) { c.fillStyle = lg(c, 0, b - 18, 0, b - 7, 'rgba(214,158,82,.62)', 'rgba(120,74,34,.35)'); c.fillRect(a + 3, b - 18, 26, 11); }
      for (let r = 0; r < 2; r++) { let k = a + 4; while (k < a + 27) { const v = hsh(k | 0, r, s); bit(c, shd(GOODS[Math.floor(v * 10)], on ? .05 : -.45), k, b - 13.4 + r * 5.6, 3 + v * 2, 3.4); k += 5.4; } bit(c, '#6b6d70', a + 3, b - 10 + r * 5.6, 26, .6); } glassy(c, a + 3, b - 18, 26, 11, .1); bit(c, '#75706a', a + 3, b - 5.4, 26, 1.2);
      if (q < .3) { solid(c, a + 7, Y - 15, 18, 15, 11, '#6b2b2e', '#4b2023'); bit(c, '#0c0a0a', a + 9, Y - 10.4, 14, 7.2); oval(c, '#a89b70', a + 16, Y - 4.4, 6, 1.9); glassy(c, a + 9, Y - 10.4, 14, 7.2, .2); } // the popcorn machine, switched off
      else if (q < .56) { solid(c, a + 9, Y - 9, 13, 8, 4, '#3c4046'); screen(c, a + 10.6, Y - 13, 9, 5, s, false); bit(c, '#c4bfae', a + 18, Y - 3, 3, 3.4); } // till with a paper roll
      else if (q < .8) for (let k = 0; k < 4; k++) { oval(c, '#8d8a80', a + 8 + k * 5, Y - 2, 2); bit(c, '#777469', a + 6 + k * 5, Y - 8, 4, 6); oval(c, '#a39f92', a + 8 + k * 5, Y - 8, 2, 1); } // cups
      else { mug(c, a + 10, Y - 1); sheet(c, a + 20, Y - .5, .3, 5, 6); } }
  } else if (kind === 'pillar') {
    if (comp.w > 1) { for (let i = 0; i < comp.w; i++) ticketMachine(c, X + i * 32, Y, s + i); return; }
    oval(c, 'rgba(0,0,0,.35)', X + 17, Y + 24, 14.6, 8.4); solid(c, X + 3, Y + 14, 26, 17, 4, '#5a5a58'); for (const [u, v] of [[5.4, 16.6], [26.6, 16.6], [5.4, 25], [26.6, 25]]) oval(c, '#24262a', X + u, Y + v, 1.1);
    c.fillStyle = lg(c, X + 6, 0, X + 26, 0, '#777a7c', '#5c6064', '#3d4146', '#24272b'); c.fillRect(X + 6, Y - 7, 20, 31); bit(c, LITE + '.12)', X + 7, Y - 7, 1, 31); for (let i = 0; i < 6; i++) for (const u of [8.4, 23.6]) oval(c, 'rgba(10,11,14,.7)', X + u, Y - 3 + i * 5, .6); // riveted steel
    hazard(c, X + 6, Y + 16, 20, 5, .75); ell(c, X + 16, Y - 7, 10, 3.4); fs(c, '#6d7174'); c.strokeStyle = CUT; c.lineWidth = .8; ell(c, X + 16, Y - 7, 10, 3.4); c.stroke(); wire(c, CUT, .8, X + 6, Y - 7, X + 6, Y + 24, X + 26, Y + 24, X + 26, Y - 7);
    if (h < .5) { bit(c, '#8c8777', X + 11, Y - 1, 10, 13); bit(c, '#39434c', X + 12, Y, 8, 6); bit(c, '#4a463d', X + 12, Y + 7.4, 7, .8); bit(c, '#4a463d', X + 12, Y + 9.4, 5, .8); poly(c, '#4b4f53', X + 21, Y - 1, X + 17, Y - 1, X + 21, Y + 4); } else word(c, String(1 + s % 9), X + 16, Y + 6, 9, 'rgba(206,204,192,.55)'); wear(c, X + 7, Y - 6, 18, 22, s, 6);
  } else if (kind === 'exhibit') exhibits(c, comp, X, Y, W, H, s, h);
  else if (kind === 'ride') fairground(c, comp, X, Y, W, H, s, h, lit);
  else if (kind === 'kiosk') {
    if (comp.h > 1) { // a kiosk in the hall, shut for the night
      solid(c, X + 1, Y - 9, W - 2, H + 8, 26, '#3a3842', '#2b2932'); solid(c, X + 6, Y - 3, 13, 11, 3, '#5a5d64'); slats(c, X + 8, Y - 1.4, 9, 4, 1.7); wire(c, '#17171b', 1.2, X + 19, Y + 4, X + 27, Y + 4, X + 27, Y + 22); bit(c, '#1b1c21', X + 4, b - 20, W - 8, 15); slats(c, X + 4.4, b - 19.6, W - 8.8, 8, 1.8); bit(c, '#7a7d82', X + 4, b - 6, W - 8, 1.4); oval(c, '#9a9ca0', X + 16, b - 5.4, 1.5);
      const on = lit(0, 0, .5) || lit(0, 1, .5), col = hsh(x0, y0, 44) < .25 ? '#6fc3de' : '#d777b0'; bit(c, '#141318', X + 3, b - 27, W - 6, 6); word(c, h < .5 ? 'PHONES' : 'WATCHES', X + 16, b - 23.8, 4.8, on ? col : '#5a5862'); wear(c, X + 2, Y - 8, W - 4, H - 20, s, 7); return;
    }
    if (w1) { // cash machine and lockable display, back to back
      solid(c, X + 3, Y - 8, 26, H + 7, 29, '#474a51', '#33363c'); screen(c, X + 8, Y + 6, 12, 7, s, lit(0, 0, .5)); bit(c, '#0a0b0d', X + 8, Y + 15.4, 12, 1.4); for (let i = 0; i < 9; i++) bit(c, '#85888c', X + 22 + (i % 3) * 1.9, Y + 6 + Math.floor(i / 3) * 2, 1.2, 1.2); bit(c, '#1a1c20', X + 8, Y + 19, 14, 3); plate(c, 'CASH', X + 16, Y + 1.8, 22, 4.6, '#2c3d4c', '#b9c4c8', 4.2); led(c, X + 25, Y + 20, '#5fbf82', .7); wear(c, X + 4, Y + 12, 24, 16, s, 6); return;
    }
    solid(c, X + 1, Y - 7, W - 2, H + 6, 19, '#4c4a52', '#2d2b32'); c.fillStyle = lg(c, X, Y, X + W, Y + 10, 'rgba(120,140,150,.32)', 'rgba(60,72,84,.4)'); c.fillRect(X + 3, Y - 5, W - 6, 15); // glass display counter
    for (let i = 0; i < W / 7 - 1; i++) { const q = hsh(i, s, 2), a = X + 6 + i * 7; if (q < .16) continue; bit(c, '#1e1d22', a - 2, Y - 2.6, 5, 4); q < .6 ? oval(c, ['#9a8a5a', '#8a8d92', '#7a5a44'][i % 3], a + .5, Y - .7, 1.3, .9) : bit(c, '#83868c', a - .8, Y - 1.8, 2.8, 2.2); bit(c, '#1e1d22', a - 2, Y + 3.6, 5, 4); if (q > .3) bit(c, '#6d7076', a - 1, Y + 4.6, 3, 1.8); }
    glassy(c, X + 3, Y - 5, W - 6, 15, .16); for (let i = 1; i < comp.w * 2; i++) bit(c, 'rgba(0,0,0,.4)', X + i * 16, Y - 5, .7, 15); for (let i = 0; i < comp.w; i++) { if (lit(i, 0, .5)) { const col = hsh(x0 + i, y0, 44) < .25 ? '94,190,220' : '214,104,170'; c.fillStyle = lg(c, 0, b - 18, 0, b - 4, `rgba(${col},.55)`, `rgba(${col},0)`); c.fillRect(X + i * 32 + 2, b - 18, 28, 14); } wire(c, 'rgba(0,0,0,.4)', .7, X + i * 32 + 16, b - 17, X + i * 32 + 16, b - 2); oval(c, '#8d9096', X + i * 32 + 13.6, b - 10, .9); } sheet(c, X + W - 10, Y + 1, .2, 5, 6);
  } else if (kind === 'tower') {
    if (w1) { // lifeguard's chair with a flotation tube
      for (const a of [X + 5, X + 25]) { wire(c, CUT, 3, a, Y - 2, a + (a < X + 16 ? -2 : 2), b); wire(c, '#8d9396', 1.8, a, Y - 2, a + (a < X + 16 ? -2 : 2), b); } for (let i = 0; i < 5; i++) { wire(c, CUT, 2.6, X + 5, Y + 22 + i * 9, X + 27, Y + 22 + i * 9); wire(c, '#7e8488', 1.4, X + 5, Y + 22 + i * 9, X + 27, Y + 22 + i * 9); }
      solid(c, X + 3, Y - 9, 26, 28, 7, '#6f767a', '#4d5458'); solid(c, X + 6, Y - 9, 20, 9, 5, '#8c9194'); for (let i = 0; i < 4; i++) bit(c, 'rgba(0,0,0,.28)', X + 5, Y + 2 + i * 3, 22, .7); c.save(); c.translate(X + 27, Y + 30); c.rotate(.12); rr(c, -2.6, -11, 5.2, 22, 2.6); fs(c, '#7c332c', CUT, 1.2); bit(c, '#a9a399', -2.6, -2, 5.2, 2.4); c.restore(); plate(c, 'LIFEGUARD', X + 16, Y + 15.4, 23, 4.4, '#a5a69c', '#5a2320', 3.9); return;
    }
    solid(c, X + 1, Y - 9, W - 2, H + 8, 27, '#5c656a', '#48525a'); wire(c, 'rgba(0,0,0,.3)', .7, X + 32, Y - 8, X + 32, b - 27); solid(c, X + 6, Y - 3, 20, 18, 4, '#777e82'); circ(c, X + 16, Y + 4, 6.4); fs(c, '#1c2024', CUT, 1.2); for (let i = 0; i < 4; i++) wire(c, '#5d6468', .7, X + 16 + Math.cos(i * .785) * 6, Y + 4 + Math.sin(i * .785) * 6, X + 16 - Math.cos(i * .785) * 6, Y + 4 - Math.sin(i * .785) * 6); // the pump house: fan, pipes, locked doors
    for (const v of [0, 7]) { wire(c, CUT, 4, X + 38, Y - 2 + v, X + 55, Y - 2 + v, X + 55, b - 28); wire(c, v ? '#7b8488' : '#4f6b78', 2.4, X + 38, Y - 2 + v, X + 55 - v, Y - 2 + v, X + 55 - v, b - 28); } oval(c, '#6b2f2a', X + 40, Y + 5, 3); wire(c, '#2a1513', .8, X + 37.4, Y + 5, X + 42.6, Y + 5);
    bit(c, '#2e363c', X + 12, b - 23, 40, 22); for (const a of [13, 32.6]) { solid(c, X + a, b - 22, 18.4, 21, 21, '#57636b', '#525e66'); slats(c, X + a + 3, b - 19, 12, 5); } bit(c, '#9fa5a8', X + 28.6, b - 11, 1.6, 4); bit(c, '#9fa5a8', X + 34, b - 11, 1.6, 4); wire(c, '#80868a', 1, X + 29, b - 8.5, X + 32, b - 6.4, X + 35, b - 8.5); plate(c, 'PLANT ROOM', X + 32, b - 25.4, 30, 4.4, '#8d8f86', '#1b1d20', 3.9); poly(c, '#a8872e', X + 20, b - 10, X + 23.4, b - 4, X + 16.6, b - 4); wear(c, X + 2, Y - 8, W - 4, H, s, 14);
  } else if (kind === 'checkin') {
    if (comp.h > 1) { // x-ray machine
      solid(c, X + 6, Y - 9, W - 12, H + 8, 27, '#697078', '#4b5159'); solid(c, X + 14, Y - 4, 26, 13, 3, '#7b828a'); slats(c, X + 17, Y - 2, 20, 4, 2); bit(c, '#12151a', X + 14, b - 23, 36, 15); for (let i = 0; i < 9; i++) bit(c, i % 2 ? '#23272d' : '#2e333a', X + 14 + i * 4, b - 23, 3.6, 14 - hsh(i, s) * 2); bit(c, '#1a1d22', X + 1, b - 8, W - 2, 7); for (let i = 0; i < 12; i++) bit(c, '#7f868d', X + 3 + i * 5, b - 6.6, 3.2, 4); plate(c, 'X-RAY', X + 24, b - 25.4, 18, 4.4, '#8b8a7c', '#17191d', 4); led(c, X + 46, b - 25, '#c0483e', 1); screen(c, X + 42, Y - 6, 13, 9, s, lit(1, 0, .4)); wear(c, X + 7, Y - 8, W - 14, 34, s, 9); return;
    }
    solid(c, X + 1, Y - 9, W - 2, H + 8, 20, '#565d66', '#343c48'); bit(c, '#1d2126', X + 2, Y - 8, W - 4, 5); for (let a = 0; a < W - 6; a += 5) bit(c, '#2d3238', X + 3 + a, Y - 7.6, 4, 4.2); // the bag belt behind the desks
    for (let i = 0; i < comp.w; i++) { const a = X + i * 32, on = lit(i, 0, .4); screen(c, a + 6, Y - 5, 11, 7, s + i, on, '#2e5a78'); bit(c, '#15181d', a + 10, Y + 2, 3, 1.6); bit(c, '#2a2e34', a + 6, Y + 5, 11, 3.4); solid(c, a + 20, Y + 1, 8, 6, 3, '#3d434b'); bit(c, '#0d0f12', a + 31.4, b - 19, 1.2, 18); bit(c, on ? '#8fb4c8' : '#59636c', a + 3, b - 18, 26, 5); word(c, String(10 + (x0 + i) % 40), a + 16, b - 15.2, 4.6, on ? '#0d1a24' : '#1d242b'); bit(c, '#22272e', a + 4, b - 11, 24, 8.4); bit(c, LITE + '.12)', a + 4, b - 11, 24, .6); if (hsh(i, s, 5) < .4) sheet(c, a + 24, Y + 11, .2, 5, 6); else if (hsh(i, s, 5) > .8) mug(c, a + 4, Y + 8); }
  }
}
function vending(c, X, Y, s) { solid(c, X + 3, Y - 9, 26, 40, 34, '#3f434a', '#2d3138'); bit(c, '#0e1216', X + 5, Y - 1, 17, 22); c.fillStyle = lg(c, 0, Y, 0, Y + 21, 'rgba(120,170,176,.4)', 'rgba(50,80,90,.25)'); c.fillRect(X + 5, Y - 1, 17, 22); for (let r = 0; r < 4; r++) { for (let i = 0; i < 5; i++) if (hsh(i, r, s) > .16) bit(c, GOODS[Math.floor(hsh(i, r, s + 3) * 10)], X + 6 + i * 3.2, Y + r * 5.2, 2.4, 3.8); bit(c, '#7d8488', X + 5, Y + 4 + r * 5.2, 17, .6); } glassy(c, X + 5, Y - 1, 17, 22, .12); bit(c, '#14171b', X + 23.4, Y + 2, 4, 6); led(c, X + 25.4, Y + 10.4, '#c9a64a', .6); bit(c, '#0a0c0e', X + 6, Y + 24, 14, 4); wear(c, X + 4, Y + 20, 24, 10, s, 4); }
function trophyCase(c, X, Y, W, s) { solid(c, X + 2, Y - 9, W - 4, 40, 33, '#4a3a2c', '#3a2c21'); bit(c, '#0f0d0c', X + 5, Y - .4, W - 10, 21); for (let r = 0; r < 2; r++) { for (let i = 0; i < 6; i++) { const q = hsh(i, r, s), a = X + 10 + i * 8.6, y = Y + 9.4 + r * 10; if (q < .2) continue; if (q < .7) { bit(c, '#7d6c3f', a - .6, y - 4, 1.2, 4); poly(c, '#93804c', a - 2.2, y - 7.4, a + 2.2, y - 7.4, a + 1.2, y - 3.6, a - 1.2, y - 3.6); bit(c, '#241c15', a - 2, y - 1.2, 4, 1.4); } else { bit(c, '#6d6a5c', a - 3, y - 6, 6, 5); bit(c, '#3a4048', a - 2.2, y - 5.2, 4.4, 3.4); } } bit(c, '#6b5742', X + 5, Y + 9.6 + r * 10, W - 10, .8); } glassy(c, X + 5, Y - .4, W - 10, 21, .14); bit(c, '#1a130e', X + W / 2 - .5, Y - .4, 1, 21); bit(c, '#8a7a52', X + W / 2 + 2, Y + 9, 1.4, 3); wear(c, X + 3, Y + 22, W - 6, 8, s, 4); }
function ticketMachine(c, X, Y, s) { solid(c, X + 3, Y - 9, 26, 40, 33, '#4a4e54', '#363a40'); bit(c, '#6b3b1f', X + 3, Y - 1.6, 26, 4.6); word(c, 'TICKETS', X + 16, Y + .9, 4.2, '#d2c4a4'); screen(c, X + 7, Y + 5.4, 11, 8, s, s % 2 === 0, '#35606a'); for (let i = 0; i < 6; i++) bit(c, '#8b8f92', X + 21 + (i % 2) * 3, Y + 6 + (i >> 1) * 2.6, 2, 1.6); bit(c, '#0b0c0f', X + 8, Y + 16, 9, 1.2); bit(c, '#0b0c0f', X + 20, Y + 15.6, 6, 2); bit(c, '#14161a', X + 9, Y + 21, 14, 5); led(c, X + 26, Y + 19.6, s % 2 ? '#b24a3c' : '#5fae7c', .6); wear(c, X + 4, Y + 12, 24, 17, s, 6); }
function cubicles(c, comp, s) { // screens and storage around the desks: one mass, whatever its shape
  const has = (x, y) => comp.set.has(x + ',' + y), F = 23;
  for (const [x, y] of comp.cells) { const X = x * TILE, Y = y * TILE, open = !has(x, y + 1), L = has(x - 1, y) ? 0 : 1, R = has(x + 1, y) ? 0 : 1, h = hsh(x, y), t = open ? TILE + 8 - F : TILE;
    c.fillStyle = lg(c, X, Y - 8, X + 24, Y + t - 8, '#5b626c', '#4e555f', '#454b54'); c.fillRect(X + L, Y - 8, TILE - L - R, t + .4);
    if (h < .34) { solid(c, X + 5, Y - 6, 21, 13, 3, '#6a7079'); bit(c, 'rgba(0,0,0,.4)', X + 15.2, Y - 5.4, .8, 10); } else if (h < .52) { for (let i = 0; i < 3; i++) bit(c, ['#8d8a7e', '#a5a194', '#77756b'][i], X + 8 + i * .8, Y - i * 1.1, 11, 6); } else if (h < .68) carton(c, X + 7, Y - 6, 15, 12, h); else if (h < .8) { mug(c, X + 9, Y); sheet(c, X + 20, Y + .5, h * 3); }
    if (open) { const b = Y + TILE - 1; c.fillStyle = lg(c, 0, b - F, 0, b, '#4a5668', '#38424f', '#262d37'); c.fillRect(X + L, b - F, TILE - L - R, F); bit(c, '#9aa1a8', X + L, b - F, TILE - L - R, 1.2); bit(c, '#1a1e24', X + L, b - 3.4, TILE - L - R, 3.4); for (let i = 0; i < 4; i++) bit(c, 'rgba(255,255,255,.025)', X + L, b - F + 4 + i * 4, TILE - L - R, 1.4); bit(c, 'rgba(0,0,0,.4)', X + TILE - .6, b - F, .8, F);
      if (h > .3 && h < .62) sheet(c, X + 9 + h * 10, b - 12, h - .4, 7, 8.4); if (h > .5) bit(c, '#9c8f55', X + 22, b - 15, 4, 4); else if (h < .16) { bit(c, '#1b1e23', X + 8, b - 17, 14, 9); bit(c, '#6d7278', X + 8, b - 17, 14, .7); } } }
  c.strokeStyle = CUT; c.lineWidth = .9; c.beginPath(); for (const [x, y] of comp.cells) { const X = x * TILE, Y = y * TILE - 8; if (!has(x, y - 1)) { c.moveTo(X, Y); c.lineTo(X + 32, Y); } if (!has(x, y + 1)) { c.moveTo(X, Y + 39); c.lineTo(X + 32, Y + 39); } if (!has(x - 1, y)) { c.moveTo(X + 1, Y); c.lineTo(X + 1, Y + 39); } if (!has(x + 1, y)) { c.moveTo(X + 31, Y); c.lineTo(X + 31, Y + 39); } } c.stroke();
  c.fillStyle = LITE + '.24)'; for (const [x, y] of comp.cells) if (!has(x, y - 1)) c.fillRect(x * TILE + 1, y * TILE - 7.6, 30, .8); void s;
}
function exhibits(c, comp, X, Y, W, H, s, h) { // plinths and glass cases, each with something worth a crew's while
  const b = Y + H - 1; solid(c, X + 2, Y - 1, W - 4, H, 13, '#4f4b45', '#38352f'); bit(c, '#6f675a', X + 2, b - 3, W - 4, 1.4); bit(c, '#121110', X + 4, Y + 1, W - 8, H - 16);
  const cg = c.createRadialGradient(X + W / 2, Y + H / 2 - 8, 2, X + W / 2, Y + H / 2 - 8, W * .5 + 4); cg.addColorStop(0, 'rgba(226,204,160,.34)'); cg.addColorStop(1, 'rgba(226,204,160,.03)'); c.fillStyle = cg; c.fillRect(X + 4, Y + 1, W - 8, H - 16);
  if (comp.w > 3) fossil(c, X + 10, Y + 24, W - 20); else if (comp.w > 1 && comp.h > 1) { // the big stone on its cushion
    const x = X + W / 2, y = Y + 19; solid(c, x - 15, y - 1, 30, 16, 6, '#3f2329'); poly(c, '#24424d', x - 9, y, x - 5.4, y - 5, x + 5.4, y - 5, x + 9, y, x, y + 9); poly(c, '#58808b', x - 9, y, x - 5.4, y - 5, x - 2.4, y); poly(c, '#89a9ae', x - 5.4, y - 5, x + 5.4, y - 5, x + 2.4, y, x - 2.4, y); poly(c, '#3f6671', x - 2.4, y, x + 2.4, y, x, y + 9); wire(c, 'rgba(210,232,236,.6)', .5, x - 9, y, x + 9, y); for (const v of [8, 34]) wire(c, 'rgba(196,58,48,.5)', .6, X + 5, Y + v, X + W - 5, Y + v); }
  else for (const [cx, cy] of comp.cells) { const x = cx * TILE + 16, y = cy * TILE + (comp.h > 1 ? 14 : 13) - (comp.h > 1 && cy === comp.y1 ? 4 : 0), k = (Math.floor(cx / 4) + cy) % 6; treasure(c, k, x, y); }
  for (const [u, v] of [[X + 3, Y - 9], [X + W - 3, Y - 9]]) wire(c, LITE + '.42)', .8, u, v, u, b - 13); c.fillStyle = 'rgba(150,176,186,.09)'; c.fillRect(X + 3, Y - 9, W - 6, H - 5); wire(c, LITE + '.5)', .9, X + 3, Y - 9, X + W - 3, Y - 9); wire(c, LITE + '.3)', .7, X + 3, b - 13, X + W - 3, b - 13); glassy(c, X + 3.5, Y - 8.4, Math.min(W - 7, 60), Math.min(H - 8, 30), .12);
  bit(c, '#8d7a49', X + W / 2 - 7, b - 9.4, 14, 4.4); bit(c, 'rgba(20,16,8,.6)', X + W / 2 - 5.4, b - 8.2, 10.8, .7); bit(c, 'rgba(20,16,8,.6)', X + W / 2 - 5.4, b - 6.6, 7, .7); led(c, X + W - 6, b - 7, '#b8463c', .6); void h;
}
function treasure(c, k, x, y) {
  oval(c, 'rgba(0,0,0,.45)', x + 1, y + 4.6, 7.4, 2.4);
  if (k === 0) { poly(c, '#6b4a34', x - 2.4, y - 14, x + 2.4, y - 14, x + 1.8, y - 11, x + 5.8, y - 6, x + 3, y + 4, x - 3, y + 4, x - 5.8, y - 6, x - 1.8, y - 11); poly(c, 'rgba(0,0,0,.3)', x + 1, y - 14, x + 2.4, y - 14, x + 1.8, y - 11, x + 5.8, y - 6, x + 3, y + 4, x + .6, y + 4); bit(c, '#1f1714', x - 5, y - 6.4, 10, 1); bit(c, '#1f1714', x - 4.4, y - 3.6, 8.8, .8); wire(c, '#6b4a34', 1, x - 2.4, y - 13, x - 5, y - 11, x - 5, y - 7.4); wire(c, '#4a3223', 1, x + 2.4, y - 13, x + 5, y - 11, x + 5, y - 7.4); } // amphora
  else if (k === 1) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) { const a = x - 7.6 + j * 5.2 + i * 2.6, q = y + 1 - i * 3; poly(c, '#6e5a2a', a, q + 3, a + 4.8, q + 3, a + 4.2, q, a + .6, q); poly(c, '#a88f4c', a + .6, q, a + 4.2, q, a + 3.8, q - .9, a + 1, q - .9); } } // gold bars
  else if (k === 2) { wire(c, '#2a2320', 1.2, x - 6, y + 4, x - 6, y - 3); wire(c, '#2a2320', 1.2, x + 6, y + 4, x + 6, y - 5); c.save(); c.translate(x, y - 5); c.rotate(-.14); poly(c, '#8d9499', -4, -1, 11, -.8, 13.4, 0, 11, .8, -4, 1); bit(c, '#5a6066', -4, .2, 15, .8); bit(c, '#7d6a3a', -5.2, -3.4, 1.6, 6.8); bit(c, '#33231a', -11, -1, 6, 2); oval(c, '#7d6a3a', -11.6, 0, 1.4); c.restore(); } // dagger on a stand
  else if (k === 3) { poly(c, '#24211f', x - 5, y + 4, x - 6, y - 5, x - 2, y - 11, x + 2, y - 11, x + 6, y - 5, x + 5, y + 4); c.strokeStyle = '#a3936a'; c.lineWidth = .8; c.beginPath(); c.arc(x, y - 7, 5, .5, 2.64); c.stroke(); for (let i = 0; i < 5; i++) oval(c, i === 2 ? '#5d8a90' : '#a99a70', x + Math.cos(.6 + i * .485) * 5, y - 7 + Math.sin(.6 + i * .485) * 5, i === 2 ? 1.6 : .9); } // necklace on a bust
  else if (k === 4) { bit(c, '#2f2226', x - 9, y - 7, 18, 11); for (let i = 0; i < 12; i++) if (i !== 7) oval(c, i % 3 ? '#8a7440' : '#80858a', x - 6.6 + (i % 4) * 4.4, y - 4.8 + Math.floor(i / 4) * 3.4, 1.4); } // coins, one missing
  else { c.strokeStyle = '#7b7162'; c.lineWidth = 2.6; c.beginPath(); for (let a = 0; a < 14; a += .3) c.lineTo(x + Math.cos(a) * a * .55, y - 4 + Math.sin(a) * a * .5); c.stroke(); c.strokeStyle = 'rgba(20,18,14,.5)'; c.lineWidth = .6; c.stroke(); } // ammonite
}
function fossil(c, x, y, w) { // a long sea reptile, laid out on its stand
  const bone = '#938a76', dk = '#5f584a', Yb = a => y + Math.sin(a * 3.4) * 5; c.strokeStyle = dk; c.lineWidth = 3.4; c.beginPath(); for (let a = 0; a <= 1; a += .05) c.lineTo(x + 16 + a * (w - 18), Yb(a) + .8); c.stroke(); c.strokeStyle = bone; c.lineWidth = 2.2; c.stroke();
  for (let i = 1; i < 26; i++) { const a = i / 27, px = x + 16 + a * (w - 18), l = a < .56 ? 9 * Math.sin(a / .56 * 2.7 + .3) + 2 : 1.6; wire(c, bone, 1, px, Yb(a), px + l * .3, Yb(a) - l * .8); wire(c, dk, 1.1, px, Yb(a), px + l * .5, Yb(a) + l); }
  poly(c, bone, x, y + 1, x + 9, y - 4, x + 18, y - 3, x + 18, y + 3, x + 9, y + 3); wire(c, '#2a261f', .8, x + 1, y + 1.4, x + 12, y); oval(c, '#1d1a15', x + 13, y - 1.6, 1.4); for (const [u, v] of [[.2, 1], [.5, 1]]) { const px = x + 16 + u * (w - 18); poly(c, bone, px, Yb(u) + 2, px + 9, Yb(u) + 12 * v, px + 13, Yb(u) + 13 * v, px + 5, Yb(u) + 2); }
}
function fairground(c, comp, X, Y, W, H, s, h, lit) { // everything is packed up for the night
  const b = Y + H - 1, big = comp.w > 2 && comp.h > 2, on = comp.cells.some(([x, y]) => hsh(x, y, 44) < .22);
  if (big) { // a carousel under its tarpaulin
    const cx = X + W / 2, cy = Y + H / 2 - 6, rx = W / 2 - 1, ry = H / 2 - 3, n = 14; ell(c, cx, cy + 9, rx, ry); c.fillStyle = '#16181b'; c.fill(); solid(c, X + 2, Y + H * .55, W - 4, H * .45 - 1, 13, '#24272b', '#33373b'); for (let i = 0; i < W / 9 - 1; i++) bit(c, 'rgba(0,0,0,.35)', X + 6 + i * 9, b - 13, .8, 12);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.4, e = (i + 1) / n * 6.283 - 1.4, l = .5 - (Math.cos((a + e) / 2) + Math.sin((a + e) / 2)) * .3; c.beginPath(); c.moveTo(cx, cy - 8); c.ellipse(cx, cy, rx, ry, 0, a, e); c.closePath(); c.fillStyle = shd(h < .5 ? (i % 2 ? '#4c3a37' : '#442f2f') : i % 2 ? '#3f4649' : '#364046', (l - .5) * .6); c.fill(); wire(c, 'rgba(0,0,0,.4)', .7, cx, cy - 8, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); }
    ell(c, cx, cy, rx, ry); c.strokeStyle = CUT; c.lineWidth = 1; c.stroke(); for (let i = 0; i < 20; i++) { const a = i * .3142; oval(c, on && i % 3 ? '#c69a58' : '#3a3630', cx + Math.cos(a) * (rx - 1.6), cy + Math.sin(a) * (ry - 1.6), .9); } solid(c, cx - 4, cy - 14, 8, 8, 4, '#6d675b'); wire(c, '#8b8370', .8, cx - rx * .7, cy + ry * .72, cx - rx * .8, b); wire(c, '#8b8370', .8, cx + rx * .7, cy + ry * .72, cx + rx * .8, b); plate(c, 'CLOSED', cx, b - 6, 24, 6, '#5f2a27', '#c6bfa8', 5); wear(c, cx - rx * .7, cy - ry * .7, rx * 1.4, ry * 1.4, s, 12, .12); return;
  }
  if (comp.w > 2) { // a flatbed trailer with a generator and roped-down loads
    solid(c, X + 1, Y + 6, W - 2, H - 7, 9, '#3c3a37', '#26282b'); for (let i = 1; i < 12; i++) bit(c, 'rgba(0,0,0,.35)', X + i * 8, Y + 7, .8, H - 17); for (const a of [14, 26, W - 24, W - 12]) { oval(c, '#0b0c0e', X + a, b - 3, 5, 4.4); oval(c, '#4c5054', X + a, b - 3, 2, 1.8); }
    solid(c, X + 4, Y - 9, 34, 38, 17, '#6b6440', '#504b33'); slats(c, X + 7, Y + 14, 14, 7, 1.8); screen(c, X + 26, Y + 14, 7, 5, s, on, '#6b5a2a'); led(c, X + 28, Y + 23, on ? '#c9a64a' : '#4a3a24', .8); hazard(c, X + 5, Y + 26, 32, 2.4); oval(c, '#17181b', X + 12, Y - 3, 3, 2.2); solid(c, X + 22, Y - 6, 10, 9, 2, '#545040');
    poly(c, '#343d3a', X + 42, Y + 2, X + 60, Y - 9, X + 82, Y - 7, X + 92, Y + 4, X + 93, b - 10, X + 41, b - 10); poly(c, 'rgba(0,0,0,.3)', X + 42, Y + 20, X + 93, Y + 16, X + 93, b - 10, X + 41, b - 10); for (const a of [52, 66, 80]) wire(c, '#87795a', .9, X + a, Y - 6, X + a + 2, Y + 18, X + a, b - 9); wire(c, LITE + '.15)', .9, X + 43, Y + 2, X + 60, Y - 8.4, X + 82, Y - 6.4); wire(c, '#0e0f11', 1.6, X + 20, b - 10, X + 34, b - 4, X + 60, b - 6, X + 90, b - 2); return;
  }
  solid(c, X + 1, Y - 9, W - 2, H + 8, 28, h < .5 ? '#3c4a50' : '#4c3a34', '#2f3438'); for (let i = 1; i < 7; i++) bit(c, 'rgba(0,0,0,.24)', X + i * 9, Y - 8, 1, H - 21); // a stall with its shutter down
  poly(c, shd(h < .5 ? '#3c4a50' : '#4c3a34', -.3), X - 1, b - 30, X + W + 1, b - 30, X + W + 2, b - 24, X - 2, b - 24); for (let i = 0; i < 8; i++) bit(c, i % 2 ? '#5d584c' : h < .5 ? '#33434b' : '#5a3430', X - 1 + i * 8.3, b - 24, 8.3, 3.4); bit(c, '#15171a', X + 6, b - 20, W - 12, 13); slats(c, X + 6.4, b - 19.6, W - 12.8, 7, 1.8); bit(c, '#75797c', X + 6, b - 7, W - 12, 1.4); oval(c, '#94979a', X + W / 2, b - 6.3, 1.4); poly(c, 'rgba(150,146,132,.5)', X + 12, b - 9, X + 18, b - 17, X + 21, b - 10, X + 29, b - 18, X + 26, b - 9, X + 22, b - 8); word(c, h < .5 ? 'HOT FOOD' : 'PRIZES', X + W / 2, b - 27, 4.8, on ? '#d09a5c' : '#857f70'); wire(c, '#111215', 1.2, X + W - 6, Y, X + W - 6, Y + 12, X + W + 1, Y + 20); wear(c, X + 2, Y - 8, W - 4, H, s, 10); void lit;
}

// ---------- LOW THINGS: they block the way, not the view ----------
function drawLow(c, kind, X, Y, x, y, at) {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'butt'; const h = hsh(x, y), s = x * 17 + y * 29, on = hsh(x, y, 44), mate = (a, b) => at && at(x + a, y + b) === 't';
  if (kind === 'bench') {
    if (c.__th === 'station') { // steel platform bench
      for (const a of [5, 25]) { bit(c, '#1b1d21', X + a, Y + 14, 2.2, 14); bit(c, '#1b1d21', X + a - 2, Y + 27, 6, 1.6); } solid(c, X + 1, Y + 1, 30, 11, 9, '#7a7f84', '#565b61'); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) bit(c, 'rgba(8,9,12,.6)', X + 3.4 + i * 2.2, Y + 4.4 + j * 2.2, 1, 1); solid(c, X + 1, Y + 11.6, 30, 11, 2.6, '#80858a'); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) bit(c, 'rgba(8,9,12,.5)', X + 3.4 + i * 2.2, Y + 13.4 + j * 2.2, 1, 1); for (const a of [.6, 10.4, 20.4, 29.8]) bit(c, '#2c3036', X + a, Y + 10, 1.6, 10); if (hsh(x, y, 3) < .22) sheet(c, X + 10 + h * 12, Y + 16, .2 - h * .5, 9, 6);
    } else { // park bench: cast iron and weathered slats
      for (const a of [4, 26]) { bit(c, '#15171a', X + a, Y + 4, 2, 24); bit(c, '#15171a', X + a - 1, Y + 27, 4, 1.4); } for (let i = 0; i < 3; i++) { bit(c, '#101113', X + 1, Y + 2.4 + i * 3.6, 30, 3); bit(c, ['#5f5140', '#54473a', '#4b4035'][i], X + 1, Y + 2 + i * 3.6, 30, 2.7); bit(c, LITE + '.16)', X + 1, Y + 2 + i * 3.6, 30, .5); }
      for (let i = 0; i < 4; i++) { bit(c, '#101113', X + 1, Y + 13.4 + i * 2.9, 30, 2.6); bit(c, i % 2 ? '#665746' : '#5b4d3d', X + 1, Y + 13 + i * 2.9, 30, 2.3); bit(c, LITE + '.14)', X + 1, Y + 13 + i * 2.9, 30, .4); } bit(c, '#433a2f', X + 1, Y + 24.4, 30, 1.8); for (const a of [2, 27.6]) { wire(c, '#0f1114', 2.4, X + a + 1, Y + 10, X + a + 1, Y + 24); wire(c, '#3a3f45', .7, X + a + .6, Y + 10, X + a + .6, Y + 23); } wear(c, X + 2, Y + 2, 28, 22, s, 6); if (hsh(x, y, 3) < .16) sheet(c, X + 10 + h * 12, Y + 18, .3 - h * .6, 9, 6);
    }
  } else if (kind === 'sdesk') { // steel frame, scratched laminate, plastic chair
    for (const a of [10.4, 20.6]) bit(c, '#1c1e22', X + a, Y + 24, 1.2, 6.6); solid(c, X + 9, Y + 19, 14, 9, 6, '#4a5258', '#3b4248'); for (const a of [4.4, 26.4]) { bit(c, '#17191c', X + a, Y + 16, 1.3, 9.4); }
    solid(c, X + 2.5, Y + 1, 27, 17, 3, '#8a7a61', '#4d4437'); bit(c, 'rgba(0,0,0,.28)', X + 5, Y + 3, 22, .9); wear(c, X + 3, Y + 2, 26, 12, s, 6); const q = Math.floor(h * 6);
    if (q < 3) sheet(c, X + 11 + q * 3, Y + 9, (h * 9) % 1 - .5, 7, 9); if (q === 1 || q === 4) { bit(c, 'rgba(0,0,0,.3)', X + 18.6, Y + 6.8, 8, 6); bit(c, SPINES[s % 12], X + 18, Y + 6, 8, 6); bit(c, PAPER, X + 18, Y + 11.6, 8, .7); } if (q === 3) wire(c, '#8d7736', .8, X + 8, Y + 11, X + 14, Y + 8); if (q === 5) { solid(c, X + 9, Y + 4, 12, 8, 1.6, '#33373e'); screen(c, X + 10, Y + 4.8, 10, 4.6, s, false); }
  } else if (kind === 'lounge') { // steel sunbeds with the backrest up, some folded flat and stacked
    const flat = h < .22; for (const [a, b] of [[7, 27], [23.6, 27]]) bit(c, '#1b2023', X + a, Y + b, 1.6, 3.6); bit(c, 'rgba(0,0,0,.4)', X + 8, Y + 12, 17, 17);
    if (flat) for (let k = 0; k < 4; k++) { solid(c, X + 6 + (k % 2), Y + 14 - k * 3.4, 19, 13, 2.4, '#767f82', '#4c555a'); bit(c, 'rgba(0,0,0,.4)', X + 9, Y + 15.4 - k * 3.4, 13, 8); for (let i = 0; i < 4; i++) bit(c, '#8b9393', X + 9, Y + 15.8 - k * 3.4 + i * 2, 13, 1.3); }
    else { wire(c, CUT, 2.4, X + 7, Y + 11, X + 7, Y + 28, X + 25, Y + 28, X + 25, Y + 11); wire(c, '#8a9296', 1.3, X + 7, Y + 11, X + 7, Y + 28, X + 25, Y + 28, X + 25, Y + 11); bit(c, '#4d5a62', X + 8.4, Y + 12, 15.2, 15); for (let i = 0; i < 5; i++) { bit(c, 'rgba(0,0,0,.3)', X + 8.4, Y + 14.6 + i * 2.8, 15.2, .7); bit(c, LITE + '.1)', X + 8.4, Y + 15.4 + i * 2.8, 15.2, .5); }
      poly(c, CUT, X + 6, Y + 12.4, X + 6.6, Y - 3, X + 25.4, Y - 3, X + 26, Y + 12.4); c.fillStyle = lg(c, X, Y - 3, X + 20, Y + 12, '#74848c', '#56656d', '#414e55'); c.beginPath(); c.moveTo(X + 7, Y + 11.6); c.lineTo(X + 7.6, Y - 2.2); c.lineTo(X + 24.4, Y - 2.2); c.lineTo(X + 25, Y + 11.6); c.closePath(); c.fill(); for (let i = 0; i < 3; i++) bit(c, 'rgba(0,0,0,.28)', X + 7.4, Y + 1.6 + i * 3.6, 17.2, .7); bit(c, LITE + '.26)', X + 7.8, Y - 2.2, 16.4, .7); if (h > .72) { bit(c, 'rgba(0,0,0,.3)', X + 10, Y + 13.4, 12.6, 9); bit(c, '#7b8387', X + 9.4, Y + 12.6, 12.6, 9); bit(c, '#5e676c', X + 9.4, Y + 15, 12.6, 1.4); } }
    wear(c, X + 8, Y, 16, 26, s, 4, .12);
  } else if (kind === 'planter') { const L = mate(-1, 0), R = mate(1, 0); // a concrete trough
    solid(c, X + (L ? 0 : 2), Y + 5, 32 - (L ? 0 : 2) - (R ? 0 : 2), 25, 13, '#74726f', '#565451'); bit(c, '#1d1813', X + (L ? 0 : 5), Y + 7, 32 - (L ? 0 : 5) - (R ? 0 : 5), 8.4); if (L) bit(c, 'rgba(0,0,0,.4)', X - .4, Y + 17, .8, 12); oval(c, '#2a2723', X + 10, Y + 24, .8); oval(c, '#2a2723', X + 22, Y + 24, .8); bit(c, 'rgba(20,24,18,.35)', X + 13, Y + 17, 2.4, 10); wear(c, X + 3, Y + 17, 26, 11, s, 5); if (h < .4) bit(c, '#8c8a80', X + 24, Y + 9, 3, 2); plant(c, 'planter', X, Y, h);
  } else if (kind === 'cart') { // shopping trolley: wire basket on a frame
    for (const [a, b] of [[7, 27.4], [25, 27.4], [9, 8], [23, 8]]) { oval(c, '#0d0e11', X + a, Y + b, 2, 1.7); oval(c, '#4a4e53', X + a, Y + b, .8); } bit(c, 'rgba(0,0,0,.45)', X + 6, Y + 9, 20, 16); poly(c, 'rgba(20,23,27,.75)', X + 7, Y + 3, X + 25, Y + 3, X + 27, Y + 21, X + 5, Y + 21);
    if (h < .45) for (let i = 0; i < 4; i++) { const g = GOODS[Math.floor(hsh(x, y, i + 8) * 10)], a = X + 8.5 + (i % 2) * 8, q = Y + 6 + (i >> 1) * 6.6; bit(c, shd(g, -.35), a, q + 4, 6, 2); bit(c, g, a, q, 6, 4.4); bit(c, LITE + '.2)', a, q, 6, .5); } else if (h > .8) sheet(c, X + 15, Y + 14, .5, 7, 9);
    c.strokeStyle = 'rgba(168,176,184,.62)'; c.lineWidth = .55; c.beginPath(); for (let i = 0; i <= 8; i++) { c.moveTo(X + 7 + i * 2.25, Y + 3); c.lineTo(X + 5 + i * 2.75, Y + 21); c.lineTo(X + 6 + i * 2.5, Y + 26); } for (let i = 0; i <= 6; i++) { c.moveTo(X + 7 - i * .33, Y + 3 + i * 3); c.lineTo(X + 25 + i * .33, Y + 3 + i * 3); } c.moveTo(X + 5.4, Y + 23.6); c.lineTo(X + 26.6, Y + 23.6); c.stroke(); wire(c, '#8b9298', 1.2, X + 7, Y + 3, X + 25, Y + 3, X + 27, Y + 21, X + 5, Y + 21, X + 7, Y + 3); bit(c, CUT, X + 3, Y + 21.4, 26, 3.4); bit(c, '#4b2a28', X + 3.6, Y + 21.8, 24.8, 2.4); bit(c, LITE + '.22)', X + 3.6, Y + 21.8, 24.8, .6);
  } else if (kind === 'table') { const L = mate(-1, 0), R = mate(1, 0), a0 = L ? 0 : 1, w = 32 - a0 - (R ? 0 : 1); // long oak reading table with brass lamps
    for (const a of (L && R ? [] : L ? [27] : R ? [3] : [3, 27])) bit(c, '#1b120c', X + a, Y + 22, 3, 8); solid(c, X + a0, Y + 2, w, 23, 5, '#5a4029', '#35251a'); wire(c, 'rgba(0,0,0,.22)', .5, X + 3, Y + 8, X + 28, Y + 7.4); wire(c, 'rgba(0,0,0,.18)', .5, X + 4, Y + 15, X + 29, Y + 15.4); bit(c, '#2a3b32', X + 6, Y + 6.4, 19, 11); bit(c, 'rgba(0,0,0,.35)', X + 6, Y + 6.4, 19, .7);
    if (h < .62) { c.save(); c.translate(X + 14, Y + 13); c.rotate((h - .3) * .6); bit(c, 'rgba(0,0,0,.35)', -6.6, -3.6, 14.4, 9); bit(c, '#3a2622', -7, -4.4, 14, 9); bit(c, '#b3ad97', -6.4, -4, 6.1, 8); bit(c, '#a9a38e', .3, -4, 6.1, 8); c.fillStyle = 'rgba(30,26,20,.4)'; for (let i = -2.8; i < 3.4; i += 1.3) { c.fillRect(-5.6, i, 4.4, .45); c.fillRect(1.2, i, 4.4, .45); } c.restore(); } else { for (let i = 0; i < 3; i++) { bit(c, SPINES[(s + i * 3) % 12], X + 8 + i * .7, Y + 13 - i * 2.4, 11, 3); bit(c, PAPER, X + 8 + i * .7, Y + 15.4 - i * 2.4, 11, .5); } }
    oval(c, 'rgba(0,0,0,.35)', X + 25, Y + 10.4, 3.4, 1.8); wire(c, '#8a713c', 1, X + 24.6, Y + 10, X + 24.6, Y + 2); poly(c, on < .6 ? '#4f7d5f' : '#28402f', X + 19.4, Y + 3.4, X + 21, Y - .6, X + 28.4, Y - .6, X + 30, Y + 3.4); bit(c, on < .6 ? '#e2cf94' : '#1d241f', X + 20, Y + 3, 9.4, 1);
  } else if (kind === 'odesk') { const L = mate(-1, 0), R = mate(1, 0), a0 = L ? 0 : 1; // desk, two screens, a chair pushed in
    oval(c, 'rgba(0,0,0,.35)', X + 17, Y + 28, 7, 3); solid(c, X + 10.4, Y + 21, 12, 8.6, 6.4, '#30343a', '#23262b'); solid(c, X + a0, Y + 2, 32 - a0 - (R ? 0 : 1), 20, 4, '#7c7f80', '#3c4046'); if (L) bit(c, 'rgba(0,0,0,.35)', X, Y + 2, .7, 20);
    const lit = on < .55; for (const a of [5.4, 16.8]) { bit(c, '#14161a', X + a + 3.6, Y + 6, 2.6, 2.4); screen(c, X + a, Y - 2.6, 10, 8.2, s + a, lit, a > 9 ? '#34566c' : '#2c5f6b'); } if (lit) { c.fillStyle = 'rgba(120,186,206,.14)'; c.fillRect(X + 4, Y + 6, 24, 8); }
    bit(c, '#1d2024', X + 8, Y + 11, 13, 4.4); c.fillStyle = '#5b6066'; for (let i = 0; i < 3; i++) c.fillRect(X + 8.8, Y + 11.6 + i * 1.3, 11.4, .7); oval(c, '#23262a', X + 23.6, Y + 13, 1.1, 1.6); if (h < .4) mug(c, X + 27, Y + 9); else if (h < .7) sheet(c, X + 27, Y + 11, .16, 5, 7); if (h > .84) bit(c, '#a2935a', X + 4, Y + 10, 3.4, 3.4); if (h > .55 && h < .8) { bit(c, '#1a1c20', X + 3, Y + 9, 4, 6); bit(c, '#6f7378', X + 3.6, Y + 9.6, 2.8, 1.6); }
  } else if (kind === 'seat') {
    if (c.__th === 'airport') { const L = mate(-1, 0), R = mate(1, 0); // beam seating
      bit(c, '#17191d', X + (L ? 0 : 4), Y + 22, 32 - (L ? 0 : 4) - (R ? 0 : 4), 2); if (!L) { bit(c, '#6f757b', X + 5, Y + 22, 2, 7); bit(c, '#6f757b', X + 3, Y + 28, 6, 1.4); } if (!R) { bit(c, '#6f757b', X + 25, Y + 22, 2, 7); bit(c, '#6f757b', X + 23, Y + 28, 6, 1.4); }
      solid(c, X + 3.4, Y + 1, 25.2, 12, 10, '#3a3f46', '#2b2f35'); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) bit(c, 'rgba(0,0,0,.5)', X + 6 + i * 2.4, Y + 4.4 + j * 2.4, 1, 1); solid(c, X + 3.4, Y + 12.6, 25.2, 10.6, 2.6, '#474d55', '#24282d'); wire(c, 'rgba(0,0,0,.35)', .6, X + 16, Y + 13.4, X + 16, Y + 20); for (const a of [1, 28.8]) { bit(c, CUT, X + a - .3, Y + 8, 2.6, 11); bit(c, '#80878d', X + a, Y + 8.4, 2, 10); } if (hsh(x, y, 3) < .08) sheet(c, X + 11 + h * 8, Y + 16, .4 - h, 9, 6); else if (h > .95) { solid(c, X + 9, Y + 6, 13, 13, 7, '#39424c'); wire(c, '#1b1f24', 1, X + 12, Y + 7, X + 13, Y + 3.4, X + 18, Y + 3.4, X + 19, Y + 7); }
    } else { // tip-up cinema seat, seen from behind
      const up = h > .16, R = mate(1, 0); solid(c, X + 4.6, Y + 4, 22.8, up ? 7 : 13, 2, '#4a2027', '#32151a'); if (up) bit(c, 'rgba(0,0,0,.5)', X + 6, Y + 9.6, 20, 3); for (const a of R ? [.4] : [.4, 28.4]) { solid(c, X + a, Y + 8, 3.4, 20, 11, '#4a4240', '#1a1718'); oval(c, '#0b0b0d', X + a + 1.7, Y + 11, 1.2); }
      rr(c, X + 4, Y + 12, 24, 17, 3); fs(c, lg(c, X, Y + 12, X, Y + 29, '#4b242a', '#3a1a20', '#240f13')); c.strokeStyle = CUT; c.lineWidth = .8; c.stroke(); bit(c, LITE + '.2)', X + 6.6, Y + 12.4, 18.8, .7); bit(c, 'rgba(0,0,0,.32)', X + 5, Y + 24.4, 22, .7); bit(c, '#1c1c20', X + 7, Y + 28.4, 18, 1.8); word(c, String(1 + x % 24), X + 16, Y + 27, 2.7, 'rgba(200,180,130,.75)'); wear(c, X + 5, Y + 14, 22, 9, s, 3, .1);
    }
  } else if (kind === 'rope') { const R = mate(1, 0); // museum barrier posts with a dark rope
    for (const a of R ? [4] : [4, 28]) { oval(c, 'rgba(0,0,0,.4)', X + a + 1, Y + 26, 5, 2.4); oval(c, '#50483a', X + a, Y + 25, 4.4, 2.2); oval(c, '#7f7355', X + a, Y + 24.4, 4, 1.8); bit(c, '#2d281e', X + a - 1.4, Y + 7, 2.8, 17.6); bit(c, '#8b7e5e', X + a - 1.1, Y + 7, 1.1, 17.4); oval(c, '#9a8c66', X + a, Y + 6.6, 2, 1.7); }
    c.lineCap = 'round'; for (const [col, lw] of [[CUT, 4], ['#4b2226', 2.9], ['rgba(170,110,106,.4)', .7]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(X + 5, Y + 10); c.quadraticCurveTo(X + 16, Y + 21, X + (R ? 36 : 27), Y + 10); c.stroke(); }
  } else if (kind === 'fence') { // steel crowd barrier
    for (const a of [5, 25]) { bit(c, '#101214', X + a - 2.4, Y + 25.4, 7, 2.2); bit(c, '#6d7378', X + a - 2.4, Y + 25, 7, 1.4); } c.lineCap = 'round'; rr(c, X + 1.6, Y + 5, 28.8, 18, 3); c.strokeStyle = CUT; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#80868b'; c.lineWidth = 1.7; c.stroke(); for (let i = 0; i < 7; i++) { wire(c, CUT, 1.8, X + 5.4 + i * 3.6, Y + 6, X + 5.4 + i * 3.6, Y + 22); wire(c, '#747a80', .9, X + 5.2 + i * 3.6, Y + 6, X + 5.2 + i * 3.6, Y + 22); } if (h < .5) { bit(c, '#8b8a7e', X + 8, Y + 10, 16, 7.4); word(c, 'NO ENTRY', X + 16, Y + 13.9, 3.6, '#5a2622'); } else if (h > .75) for (let i = 0; i < 6; i++) bit(c, i % 2 ? '#8d8a7c' : '#6b2f28', X + 3 + i * 4.4, Y + 11, 4.4, 2.6);
  }
  c.restore();
}

// ---------- HIDING PLACES: always the same cue, chalk corners on the floor and a dark gap to slip into ----------
function drawHide(c, kind, X, Y, x, y) {
  c.save(); c.lineJoin = 'round'; c.lineCap = 'butt'; const h = hsh(x, y), s = x * 13 + y * 37; chalk(c, X, Y);
  const gap = (gx, gy, w, d) => { c.fillStyle = lg(c, gx, gy, gx + w, gy, '#000', '#0a0b0e'); c.fillRect(gx, gy, w, d); }; // the way in
  if (kind === 'bush') { oval(c, 'rgba(0,0,0,.45)', X + 17, Y + 25, 13, 5.4); plant(c, 'bush', X, Y, h); }
  else if (kind === 'locker') { // two tall steel doors, the right one left ajar
    const st = c.__th === 'station' || (typeof G !== 'undefined' && G && !c.__th && G.map.theme === 'station'), col = st ? '#55503f' : '#4b5964'; solid(c, X + 4, Y - 8, 24, 38, 33, shd(col, .1), shd(col, -.2)); bit(c, '#0d0f12', X + 4.6, Y + 27.4, 22.8, 2.4); c.fillStyle = lg(c, X, 0, X + 17, 0, shd(col, .06), shd(col, -.14)); c.fillRect(X + 5.2, Y - 1.6, 10.6, 28.4); slats(c, X + 7.4, Y + .6, 6.4, 4, 1.7); slats(c, X + 7.4, Y + 21, 6.4, 3, 1.7); bit(c, '#9da2a5', X + 13.4, Y + 11, 1.2, 4.4); bit(c, PAPER, X + 7.4, Y + 9.4, 4.6, 2.6); word(c, String(10 + (x * 7 + y * 3) % 80), X + 9.7, Y + 10.8, 2.6, '#22262b');
    gap(X + 16.6, Y - 1.6, 10.8, 28.4); bit(c, '#24282d', X + 17.6, Y + 5, 9, .7); bit(c, '#1d2024', X + 19, Y + 7, 3.4, 10); poly(c, shd(col, -.05), X + 27, Y - 1.8, X + 31, Y - .2, X + 31, Y + 29.4, X + 27, Y + 27); wire(c, CUT, .7, X + 27, Y - 1.8, X + 31, Y - .2, X + 31, Y + 29.4, X + 27, Y + 27, X + 27, Y - 1.8); slats(c, X + 27.8, Y + 3, 2.6, 4, 1.8); wear(c, X + 5, Y - 1, 11, 28, s, 6);
  } else if (kind === 'trash') { // four-wheeled refuse container with the lid propped open
    const col = h < .5 ? '#3b443f' : '#3a4148'; for (const a of [7, 25]) { oval(c, '#08090b', X + a, Y + 28.6, 2.4, 2.2); oval(c, '#4d5257', X + a, Y + 28.6, 1); } poly(c, shd(col, .06), X + 2.6, Y - 9, X + 29.4, Y - 9, X + 30.6, Y - 1, X + 1.4, Y - 1); wire(c, LITE + '.24)', .8, X + 2.6, Y - 8.8, X + 29.4, Y - 8.8); for (const a of [9, 16, 23]) wire(c, 'rgba(0,0,0,.3)', .8, X + a, Y - 8.6, X + a, Y - 1.4); wire(c, CUT, .8, X + 1.4, Y - 1, X + 2.6, Y - 9, X + 29.4, Y - 9, X + 30.6, Y - 1);
    c.fillStyle = '#050607'; c.fillRect(X + 2, Y - 1, 28, 6.4); poly(c, '#17191c', X + 5, Y + 5, X + 9, Y + 1, X + 13, Y + 5); poly(c, '#1d2024', X + 18, Y + 5, X + 23, Y + .4, X + 27, Y + 5); c.fillStyle = lg(c, 0, Y + 4, 0, Y + 28, shd(col, .12), col, shd(col, -.4)); c.beginPath(); c.moveTo(X + 1.6, Y + 4.4); c.lineTo(X + 30.4, Y + 4.4); c.lineTo(X + 28.4, Y + 28); c.lineTo(X + 3.6, Y + 28); c.closePath(); c.fill(); c.strokeStyle = CUT; c.lineWidth = .8; c.stroke(); bit(c, LITE + '.22)', X + 1.8, Y + 4.4, 28.4, .9);
    for (const a of [8.6, 16, 23.4]) { bit(c, 'rgba(0,0,0,.3)', X + a, Y + 8, .9, 18); bit(c, LITE + '.08)', X + a + .9, Y + 8, .7, 18); } bit(c, '#101215', X + .6, Y + 8, 2.6, 5); bit(c, '#101215', X + 28.8, Y + 8, 2.6, 5); word(c, 'GENERAL WASTE', X + 16, Y + 16, 3.1, 'rgba(204,206,196,.6)'); hazard(c, X + 5, Y + 23, 22, 2, .55); wear(c, X + 4, Y + 6, 24, 20, s, 9);
  } else if (kind === 'box') { // a pallet box big enough to climb into
    bit(c, '#1a130c', X + 3, Y + 26, 26, 4.4); for (const a of [3, 13, 23]) bit(c, '#6a5338', X + a, Y + 26.4, 6, 3.6); bit(c, '#7a6243', X + 2, Y + 25, 28, 1.8); poly(c, '#7c6241', X + 3, Y + 1, X + .8, Y - 6, X + 14, Y - 6, X + 14.6, Y + 1); poly(c, '#6a5338', X + 29, Y + 1, X + 31.4, Y - 5, X + 18, Y - 7, X + 17, Y + 1); wire(c, CUT, .6, X + 3, Y + 1, X + .8, Y - 6, X + 14, Y - 6, X + 14.6, Y + 1); wire(c, CUT, .6, X + 29, Y + 1, X + 31.4, Y - 5, X + 18, Y - 7, X + 17, Y + 1); bit(c, '#060504', X + 3, Y - .6, 26, 7.6); // flaps up, black inside
    solid(c, X + 2.6, Y + 5.4, 26.8, 20, 20, CARD, '#846746'); bit(c, 'rgba(0,0,0,.22)', X + 2.6, Y + 15, 26.8, .7); bit(c, '#a3916d', X + 13.6, Y + 5.6, 4.4, 9); c.strokeStyle = 'rgba(30,20,10,.75)'; c.lineWidth = .8; c.beginPath(); for (const a of [6.6, 10.4]) { c.moveTo(X + a, Y + 23); c.lineTo(X + a, Y + 18); c.moveTo(X + a - 1.2, Y + 19.6); c.lineTo(X + a, Y + 18); c.lineTo(X + a + 1.2, Y + 19.6); } c.stroke(); word(c, 'THIS WAY UP', X + 21, Y + 20.4, 3, 'rgba(30,20,10,.75)'); poly(c, 'rgba(24,16,8,.35)', X + 3, Y + 25, X + 9, Y + 22.6, X + 14, Y + 25); wear(c, X + 3, Y + 6, 26, 18, s, 5, .12);
  } else if (kind === 'cabin') { // changing cubicle: laminate panels on steel feet
    for (const a of [4, 26.6]) { bit(c, '#7c8387', X + a, Y + 25, 1.6, 5); bit(c, '#24282c', X + a - 1, Y + 29.4, 3.6, 1.2); } solid(c, X + 2.6, Y - 9, 26.8, 36, 30, '#5d6b72', '#46565e'); bit(c, '#101519', X + 4.6, Y - 7.4, 22.8, 3.4); bit(c, '#8b9296', X + 2.6, Y - 3.4, 26.8, 1.3); gap(X + 12.4, Y - 1.6, 12.6, 28); solid(c, X + 4.4, Y - 1.6, 8, 28, 28, '#51626a', '#51626a'); poly(c, '#5f727b', X + 24.6, Y - 1.8, X + 30.4, Y + .6, X + 30.4, Y + 29, X + 24.6, Y + 26.4); wire(c, CUT, .7, X + 24.6, Y - 1.8, X + 30.4, Y + .6, X + 30.4, Y + 29, X + 24.6, Y + 26.4, X + 24.6, Y - 1.8); bit(c, '#9aa0a3', X + 28.4, Y + 12, 1, 3); bit(c, '#7c8387', X + 16, Y + 1, 4, .8); poly(c, '#22292e', X + 16.4, Y + 1.6, X + 20.6, Y + 1.6, X + 21.4, Y + 14, X + 15.6, Y + 14); word(c, String(1 + (x + y * 3) % 12), X + 8.4, Y + 5, 5, 'rgba(206,214,216,.65)'); wear(c, X + 5, Y, 7, 25, s, 5);
  } else if (kind === 'bookcart') { // shelving under a dust sheet, lifted at one corner
    for (const a of [6, 26]) { oval(c, '#0b0b0d', X + a, Y + 28.6, 2, 1.8); oval(c, '#55585c', X + a, Y + 28.6, .8); } bit(c, '#241a13', X + 4, Y + 4, 24, 23); gap(X + 5, Y + 7, 22, 20); for (let i = 0; i < 4; i++) bit(c, SPINES[(s + i * 5) % 12], X + 20 + i * 1.8, Y + 8.4, 1.6, 6); bit(c, '#3d2c20', X + 18, Y + 14.4, 10, 1);
    c.beginPath(); c.moveTo(X + 3.4, Y - 5); c.lineTo(X + 10, Y - 8.4); c.lineTo(X + 27, Y - 7.6); c.lineTo(X + 30, Y - 3); c.lineTo(X + 29.4, Y + 8); c.quadraticCurveTo(X + 22, Y + 9, X + 19, Y + 16); c.quadraticCurveTo(X + 17.4, Y + 22, X + 15.4, Y + 28.6); c.lineTo(X + 11, Y + 27); c.lineTo(X + 7, Y + 29); c.lineTo(X + 2.4, Y + 27); c.closePath(); fs(c, lg(c, X + 2, Y - 8, X + 24, Y + 28, '#7d786c', '#645f55', '#4a463f')); c.strokeStyle = CUT; c.lineWidth = .8; c.stroke(); wire(c, LITE + '.2)', .8, X + 4, Y - 4.6, X + 10, Y - 8, X + 27, Y - 7.2); for (const [a, b, q, d] of [[5.4, 0, 4.6, 27], [9.4, 1, 8.6, 27], [13.6, 0, 12.6, 27], [18, 0, 15.6, 18], [23, 0, 21, 9], [27, 0, 26.4, 7]]) { wire(c, 'rgba(0,0,0,.3)', 1.1, X + a, Y + b, X + q, Y + d); wire(c, LITE + '.1)', .7, X + a - 1, Y + b, X + q - 1, Y + d); } wire(c, 'rgba(0,0,0,.28)', .8, X + 3, Y + .6, X + 29.8, Y + .8); bit(c, '#8d8773', X + 5.4, Y + 9, 7, 4.4); word(c, 'RETURNS', X + 8.9, Y + 11.3, 1.9, '#26221a');
  } else if (kind === 'cabinet') { // stationery cupboard, one door open
    solid(c, X + 3, Y - 9, 26, 39, 33, '#6d747b', '#4f565e'); bit(c, '#0e1013', X + 4, Y + 27.6, 24, 2.2); gap(X + 5, Y - 1.6, 11, 28.6); for (let r = 0; r < 2; r++) { bit(c, '#2f343a', X + 5, Y + 5.6 + r * 6, 5.4, .8); for (let i = 0; i < 3; i++) bit(c, SPINES[(s + i + r * 4) % 12], X + 5.4 + i * 1.6, Y + 1 + r * 6, 1.4, 4.6); } solid(c, X + 16, Y - 1.6, 12, 28.6, 28.6, '#5b636b', '#5b636b'); bit(c, '#a3a7aa', X + 17.6, Y + 10, 1.3, 5); poly(c, '#626a73', X + 5, Y - 1.8, X + .8, Y + .4, X + .8, Y + 29.4, X + 5, Y + 27); wire(c, CUT, .7, X + 5, Y - 1.8, X + .8, Y + .4, X + .8, Y + 29.4, X + 5, Y + 27, X + 5, Y - 1.8); bit(c, PAPER, X + 21, Y + 3, 5, 3.4); bit(c, 'rgba(30,34,44,.6)', X + 21.8, Y + 4, 3.4, .5); bit(c, 'rgba(30,34,44,.6)', X + 21.8, Y + 5, 2.4, .5); carton(c, X + 7, Y - 13, 14, 8, h); wear(c, X + 17, Y, 10, 26, s, 5);
  } else if (kind === 'popcorn') { // heavy curtains on a steel frame, not quite closed
    solid(c, X + 2, Y - 9, 28, 6, 3, '#4b4d52', '#2b2d31'); gap(X + 3, Y - 3, 26, 31); for (const a of [2.4, 28]) bit(c, '#5d6066', X + a, Y - 4, 1.6, 33); bit(c, '#0e0c0e', X + 2, Y + 28.6, 28, 1.6);
    for (const [a, w, q] of [[3.6, 11.6, -1.4], [20, 8.4, 1.6]]) { c.beginPath(); c.moveTo(X + a, Y - 3); c.lineTo(X + a + w, Y - 3); c.quadraticCurveTo(X + a + w + q * 1.6, Y + 12, X + a + w + q, Y + 28); c.lineTo(X + a + (q > 0 ? q * -1 : 0), Y + 29); c.closePath(); fs(c, lg(c, 0, Y - 3, 0, Y + 29, '#5b2529', '#48191f', '#2b0f13')); c.save(); c.clip(); for (let i = 0; i < w / 2.4 + 1; i++) { bit(c, 'rgba(0,0,0,.34)', X + a + i * 2.4 - 1, Y - 3, 1.1, 32); bit(c, 'rgba(222,160,150,.12)', X + a + i * 2.4 + .3, Y - 3, .7, 32); } c.restore(); } for (let i = 0; i < 9; i++) oval(c, '#8b8e93', X + 4.6 + i * 2.9, Y - 3.4, .7); if (h < .5) plate(c, 'STAFF', X + 9, Y + 9, 9, 3.8, '#1b1a1e', '#b3a57e', 3);
  } else if (kind === 'armor') { // transport crate, lid pushed aside
    poly(c, '#060504', X + 3, Y - 6, X + 29, Y - 6, X + 29, Y + 4, X + 3, Y + 4); poly(c, '#75603f', X + 9, Y - 9, X + 32, Y - 7, X + 31, Y + 1, X + 8, Y - 1.4); for (const [a, b] of [[15, .4], [21, .6], [26, .8]]) wire(c, 'rgba(0,0,0,.35)', .7, X + a, Y - 9 + b, X + a - .8, Y - 1.6 + b); wire(c, CUT, .8, X + 9, Y - 9, X + 32, Y - 7, X + 31, Y + 1, X + 8, Y - 1.4, X + 9, Y - 9); wire(c, LITE + '.22)', .8, X + 9.4, Y - 8.6, X + 31.6, Y - 6.6);
    solid(c, X + 2.4, Y + 2.6, 27.2, 27, 27, '#77613f', '#77613f'); for (let i = 1; i < 6; i++) bit(c, 'rgba(0,0,0,.32)', X + 2.4 + i * 4.5, Y + 3, .7, 26); for (const v of [3, 24.8]) { bit(c, '#8b7350', X + 2.4, Y + v, 27.2, 4.4); bit(c, 'rgba(0,0,0,.4)', X + 2.4, Y + v + 4.2, 27.2, .7); bit(c, LITE + '.14)', X + 2.4, Y + v, 27.2, .6); } for (const a of [2.4, 25.4]) { bit(c, '#846c49', X + a, Y + 3, 4.2, 26); for (const v of [5, 26.6]) oval(c, '#24201a', X + a + 2.1, Y + v, .7); } word(c, 'FRAGILE', X + 16, Y + 12.4, 5, 'rgba(28,18,10,.8)'); word(c, `LOT ${100 + s % 800}`, X + 16, Y + 18, 3.6, 'rgba(28,18,10,.7)'); wire(c, 'rgba(28,18,10,.6)', .6, X + 9, Y + 21.4, X + 23, Y + 21.4); wear(c, X + 3, Y + 4, 26, 24, s, 8, .14);
  } else if (kind === 'luggage') { // air cargo container, canvas door unzipped
    solid(c, X + 1.6, Y - 9, 28.8, 38.6, 31, '#8a9095', '#646b71'); for (let i = 0; i < 4; i++) bit(c, 'rgba(0,0,0,.22)', X + 4 + i * 7, Y - 8, .8, 6); bit(c, '#3b4046', X + 1.6, Y + 26.6, 28.8, 3); gap(X + 5, Y, 22, 26); bit(c, '#1c2025', X + 7, Y + 15, 9, 11); bit(c, '#262b31', X + 14, Y + 18, 9, 8);
    c.beginPath(); c.moveTo(X + 4.4, Y - .6); c.lineTo(X + 19, Y - .6); c.quadraticCurveTo(X + 15, Y + 11, X + 13.4, Y + 26.4); c.lineTo(X + 4.4, Y + 26.4); c.closePath(); fs(c, lg(c, X, Y, X + 18, Y + 20, '#4a5866', '#35414d')); c.strokeStyle = CUT; c.lineWidth = .7; c.stroke(); for (let i = 0; i < 3; i++) wire(c, '#7f7a5c', .9, X + 4.6, Y + 5 + i * 7, X + 16.6 - i * 1.3, Y + 5 + i * 7); poly(c, '#3d4956', X + 27.2, Y - .6, X + 22.4, Y - .6, X + 26, Y + 5); for (const a of [2.2, 27.6]) { bit(c, '#7c8389', X + a, Y - 1, 2.2, 27); for (let i = 0; i < 6; i++) oval(c, 'rgba(0,0,0,.45)', X + a + 1.1, Y + 1.4 + i * 4.8, .5); } bit(c, '#a4a596', X + 5.6, Y + 13, 7, 4.4); word(c, `AKE ${10 + s % 80}`, X + 9.1, Y + 15.3, 2.3, '#1d2126'); hazard(c, X + 2, Y + 27.4, 28, 1.7, .6); wear(c, X + 2, Y - 8, 28, 7, s, 5);
  }
  c.restore();
}

function drawWater(c, map, th, at) {
  for (const cp of components(at, 'W').list) {
    const X = cp.x0 * TILE, Y = cp.y0 * TILE, W = cp.w * TILE, H = cp.h * TILE, s = cp.x0 * 7 + cp.y0, cx = X + W / 2, cy = Y + H / 2;
    if (th.W === 'pool') { // tiled basin, still water, lane ropes
      bit(c, '#4b575e', X - 5, Y - 5, W + 10, H + 10); for (let a = X - 5; a < X + W + 4; a += 4) { bit(c, '#171d21', a + 1, Y - 3.6, 2, 2.6); bit(c, '#171d21', a + 1, Y + H + 1.4, 2, 2.6); } bit(c, LITE + '.2)', X - 5, Y - 5, W + 10, .8); c.strokeStyle = CUT; c.lineWidth = .8; c.strokeRect(X - 5, Y - 5, W + 10, H + 10); // the overflow grate
      c.fillStyle = lg(c, X, Y, X + W * .3, Y + H, '#2b5f70', '#1f4c60', '#143647'); c.fillRect(X, Y, W, H); c.fillStyle = 'rgba(180,214,220,.1)'; for (let a = X; a < X + W; a += 16) c.fillRect(a, Y, .7, H); for (let b = Y; b < Y + H; b += 16) c.fillRect(X, b, W, .7);
      if (cp.w > 5) for (let i = 0; i < cp.h; i++) { bit(c, 'rgba(8,24,38,.5)', X + 16, Y + i * TILE + 13, W - 32, 5); bit(c, 'rgba(8,24,38,.5)', X + 16, Y + i * TILE + 7, 4, 17); bit(c, 'rgba(8,24,38,.5)', X + W - 20, Y + i * TILE + 7, 4, 17); } // lane marks on the bottom
      c.fillStyle = lg(c, 0, Y, 0, Y + 9, '#59747c', '#2f525f'); c.fillRect(X, Y, W, 7); for (let a = X; a < X + W; a += 5) bit(c, 'rgba(0,0,0,.25)', a, Y, .6, 7); bit(c, 'rgba(0,0,0,.35)', X, Y, 3, H); bit(c, 'rgba(200,226,230,.3)', X, Y + 7, W, .7);
      c.strokeStyle = 'rgba(176,216,222,.13)'; c.lineWidth = .8; c.beginPath(); for (let i = 0; i < W * H / 900; i++) { const a = X + 4 + hsh(i, s, 1) * (W - 26), b = Y + 12 + hsh(i, s, 2) * (H - 18), q = 5 + hsh(i, s, 3) * 9; c.moveTo(a, b); c.quadraticCurveTo(a + q * .5, b - 2.6, a + q, b); c.quadraticCurveTo(a + q * 1.4, b + 2, a + q * 1.8, b - .6); } c.stroke(); // the net of light on the bottom
      if (cp.w > 5) for (let i = 1; i < cp.h; i++) { const b = Y + i * TILE; bit(c, 'rgba(0,0,0,.28)', X + 2, b + 3, W - 4, 1.6); for (let a = X + 2; a < X + W - 4; a += 5) bit(c, Math.floor((a - X) / 25) % 2 ? '#8e9596' : '#6a3330', a, b - 1, 4, 2.2); }
      for (const [a, d] of [[X + 12, 1], [X + W - 24, 1]]) { for (const q of [0, 9]) { wire(c, CUT, 3, a + q, Y - 9 * d, a + q, Y + 10 * d); wire(c, '#9aa3a7', 1.7, a + q, Y - 9 * d, a + q, Y + 10 * d); } wire(c, '#9aa3a7', 1.4, a, Y + 5, a + 9, Y + 5); }
      for (let i = 0; i < cp.w; i += 5) word(c, cp.w > 5 ? '2.0 m' : '0.6 m', X + 52 + i * TILE, Y + H + 10, 5, 'rgba(30,40,46,.75)');
    } else if (th.W === 'pond') {
      const town = map.theme === 'fair', edgeP = g => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, w = town ? 0 : (vnoise(Math.cos(a) * 60 + 200, Math.sin(a) * 60 + 200, 26, s) - .5) * 9; c.lineTo(cx + Math.cos(a) * (W / 2 + g + w), cy + Math.sin(a) * (H / 2 + g + w)); } c.closePath(); };
      edgeP(8); c.fillStyle = town ? '#66655f' : '#3a3226'; c.fill(); if (town) { c.strokeStyle = CUT; c.lineWidth = .8; c.stroke(); for (let i = 0; i < 40; i++) { const a = i * .157; wire(c, 'rgba(0,0,0,.35)', .7, cx + Math.cos(a) * (W / 2 + 2), cy + Math.sin(a) * (H / 2 + 2), cx + Math.cos(a) * (W / 2 + 8), cy + Math.sin(a) * (H / 2 + 8)); } } else { edgeP(4); c.fillStyle = '#292419'; c.fill(); }
      edgeP(1); c.save(); c.fillStyle = lg(c, X, Y, X + W * .5, Y + H, '#1c313b', '#152730', '#0d1a22'); c.fill(); c.clip(); c.strokeStyle = 'rgba(160,190,205,.16)'; c.lineWidth = .9; c.beginPath(); for (let i = 0; i < 26; i++) { const a = X + hsh(i, s, 1) * W, b = Y + hsh(i, s, 2) * H, l = 5 + hsh(i, s, 3) * 16; c.moveTo(a, b); c.quadraticCurveTo(a + l * .5, b - 1, a + l, b); } c.stroke(); oval(c, 'rgba(190,206,222,.12)', X + W * .3, Y + H * .3, W * .16, H * .06); c.globalAlpha = .5; edgeP(-1); c.strokeStyle = '#05090c'; c.lineWidth = 4; c.stroke(); c.restore();
      if (town) { for (let i = 0; i < 3; i++) { const a = X + W * (.3 + i * .2), b = Y + H * (.42 + hsh(i, s) * .2); oval(c, 'rgba(0,0,0,.4)', a + 2, b + 2, 12, 5); oval(c, ['#4b3431', '#33434a', '#4a4634'][i], a, b, 11.6, 5); oval(c, '#15181a', a, b - .4, 9, 3.4); bit(c, '#5a5348', a - 1.4, b - 3.4, 3, 6); } wire(c, '#6b6552', .7, X + W * .3, Y + H * .5, X + W * .5, Y + H * .55, X + W * .72, Y + H * .5); } // boats roped together
      else { for (let i = 0; i < 9; i++) { const a = X + W * (.22 + hsh(i, 4) * .5), b = Y + H * (.45 + hsh(i, 5) * .4); oval(c, i % 2 ? '#2b3d2a' : '#354832', a, b, 3.8, 2.2); wire(c, '#15252b', .8, a, b, a + 3, b - 1); } for (let i = 0; i < 22; i++) { const a = 1.9 + i * .1 + (i > 11 ? 2.4 : 0), px = cx + Math.cos(a) * (W / 2 + 1), py = cy + Math.sin(a) * (H / 2 + 1), l = 9 + hsh(i, 8) * 9; wire(c, ['#2f3f28', '#3e4b2e', '#27331f'][i % 3], 1, px, py + 3, px + 1, py - l * .5, px + 2.4 - hsh(i, 9) * 4, py - l); if (i % 4 === 0) wire(c, '#3c2a1c', 1.8, px + 1, py - l, px + 1.2, py - l - 4); } }
    } else if (th.W === 'fountain') { // drained down for the night
      const r = Math.min(W, H) / 2; circ(c, cx + 2, cy + 4, r + 6); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(); circ(c, cx, cy, r + 6); fs(c, lg(c, X, Y, X + W, Y + H, '#8d8883', '#66625f', '#45423f')); c.strokeStyle = CUT; c.lineWidth = .9; c.stroke(); for (let i = 0; i < 18; i++) { const a = i * .349; wire(c, 'rgba(0,0,0,.35)', .7, cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6)); }
      circ(c, cx, cy, r - 1); c.fillStyle = lg(c, X, Y, X + W, Y + H, '#1b3a48', '#142c38', '#0d1d27'); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2; c.stroke(); for (let i = 0; i < 26; i++) { const a = hsh(i, 3) * 6.283, q = 14 + hsh(i, 4) * (r - 18); oval(c, i % 3 ? 'rgba(168,140,84,.6)' : 'rgba(150,156,160,.6)', cx + Math.cos(a) * q, cy + Math.sin(a) * q, 1, .8); } // coins
      c.strokeStyle = 'rgba(166,200,214,.16)'; c.lineWidth = .8; for (const q of [18, 27, 36]) { c.beginPath(); c.arc(cx, cy, q, 3.4, 5.2); c.stroke(); } oval(c, 'rgba(0,0,0,.4)', cx + 2, cy + 5, 13, 11); circ(c, cx, cy, 12); fs(c, lg(c, cx - 10, cy - 10, cx + 10, cy + 10, '#86817c', '#5c5855')); c.strokeStyle = CUT; c.stroke(); circ(c, cx, cy - 4, 7); fs(c, '#77726d'); c.stroke(); circ(c, cx, cy - 4, 4.6); fs(c, '#1b2a31'); for (let i = 0; i < 6; i++) oval(c, '#4a4f53', cx + Math.cos(i * 1.047) * 9.4, cy + Math.sin(i * 1.047) * 9, 1);
    } else if (th.W === 'tracks') {
      bit(c, '#2f2b28', X, Y, W, H); for (let i = 0; i < W * H / 26; i++) bit(c, ['#4a4540', '#3b3733', '#5a544d', '#25211f'][i & 3], X + hsh(i, 9, s) * W, Y + hsh(i, 8, s) * H, 1.8, 1.4);
      for (let r = 0; r < cp.h; r++) { const y = Y + r * TILE; for (let x = X + 3; x < X + W - 3; x += 11) { bit(c, 'rgba(0,0,0,.4)', x + .8, y + 5, 6, 23); bit(c, hsh(x, r) < .3 ? '#4d463e' : '#57504a', x, y + 4.4, 5.6, 23); bit(c, LITE + '.08)', x, y + 4.4, .7, 23); } for (const v of [8, 21.6]) { bit(c, 'rgba(0,0,0,.5)', X, y + v + 1.6, W, 2.6); bit(c, '#3b332d', X, y + v, W, 3); bit(c, '#9aa0a6', X, y + v + .5, W, 1.3); } oval(c, 'rgba(8,7,8,.45)', X + (hsh(r, s) * .7 + .1) * W, y + 16, 26, 7); }
      const edgeY = Y + H; if (cp.y0 > 1) { bit(c, 'rgba(0,0,0,.5)', X, Y, W, 4); bit(c, '#7b7770', X, Y - 3, W, 3.4); bit(c, 'rgba(178,146,56,.75)', X, Y - 7, W, 2.6); } bit(c, '#807c74', X, edgeY - 3, W, 3); c.fillStyle = 'rgba(178,146,56,.75)'; c.fillRect(X, edgeY + 2, W, 2.6); for (let a = X + 4; a < X + W; a += 9) bit(c, 'rgba(40,38,34,.35)', a + hsh(a, s) * 5, edgeY + 2, 3, 2.6);
    } else if (th.W === 'screen') { // the projector is still running
      bit(c, '#0b0a0d', X - 2, Y - 8, W + 4, H + 4); c.fillStyle = lg(c, X, 0, X + W, 0, '#4a4d4e', '#8d918b', '#a6a89d', '#8d918b', '#4a4d4e'); c.fillRect(X + 26, Y - 4, W - 52, H - 4); c.fillStyle = 'rgba(30,34,36,.3)'; for (let i = 0; i < 5; i++) c.fillRect(X + 40 + hsh(i, 2) * (W - 90), Y - 4, .7, H - 4); circ(c, cx, Y + 10, 10); c.strokeStyle = 'rgba(30,32,34,.45)'; c.lineWidth = 1; c.stroke(); wire(c, 'rgba(30,32,34,.35)', .7, cx - 40, Y + 10, cx + 40, Y + 10); wire(c, 'rgba(30,32,34,.35)', .7, cx, Y - 4, cx, Y + 24); word(c, '3', cx, Y + 10.6, 13, 'rgba(26,28,30,.55)');
      for (const [a, w] of [[X, 28], [X + W - 28, 28]]) for (let i = 0; i < w / 4; i++) { bit(c, i % 2 ? '#34151a' : '#4a1f25', a + i * 4, Y - 7, 4, H + 2); bit(c, 'rgba(0,0,0,.35)', a + i * 4 + 3, Y - 7, 1, H + 2); } solid(c, X, Y + H - 6, W, 6, 5, '#2a2324'); c.fillStyle = lg(c, 0, Y + H, 0, Y + H + 110, 'rgba(210,206,180,.14)', 'rgba(210,206,180,0)'); c.beginPath(); c.moveTo(X + 20, Y + H); c.lineTo(X + W - 20, Y + H); c.lineTo(X + W - 70, Y + H + 110); c.lineTo(X + 70, Y + H + 110); c.fill();
    } else if (th.W === 'belt') { // baggage carousel: overlapping rubber plates round a steel island
      rr(c, X, Y, W, H, 14); fs(c, lg(c, 0, Y, 0, Y + H, '#7b8288', '#585f65', '#3b4045')); c.strokeStyle = CUT; c.lineWidth = .9; c.stroke(); rr(c, X + 3, Y + 3, W - 6, H - 9, 12); fs(c, '#17191c'); const P = (d, o) => { const w = W - 44, h2 = H - 50, r = 14 + o, L = 2 * (w + h2) + 6.283 * 14; d = ((d % L) + L) % L; const q = 14 * 1.571, S = [[w, 0], [h2, 1], [w, 2], [h2, 3]], cs = [[X + W - 22, Y + 20], [X + W - 22, Y + H - 26], [X + 22, Y + H - 26], [X + 22, Y + 20]]; for (const [l, k] of S) { const a0 = -1.571 + k * 1.571; if (d < l) { const p = cs[(k + 3) % 4], dx = [1, 0, -1, 0][k], dy = [0, 1, 0, -1][k]; return [p[0] + Math.cos(a0) * r + dx * d, p[1] + Math.sin(a0) * r + dy * d]; } d -= l; if (d < q) { const a = a0 + d / 14, p = cs[k]; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; } d -= q; } return cs[0]; };
      const L = 2 * (W - 44 + H - 50) + 6.283 * 14; c.strokeStyle = '#33383d'; c.lineWidth = 1; c.beginPath(); for (let d = 0; d < L; d += 7) { const a = P(d, -10), b = P(d + 3, -1), e = P(d, 5); c.moveTo(...a); c.quadraticCurveTo(...b, ...e); } c.stroke(); rr(c, X + 26, Y + 25, W - 52, H - 58, 7); fs(c, lg(c, X, Y, X + W, Y + H, '#6b7177', '#4a5055')); c.strokeStyle = CUT; c.lineWidth = .8; c.stroke(); for (let a = X + 40; a < X + W - 30; a += 22) bit(c, 'rgba(0,0,0,.28)', a, Y + 26, .7, H - 60);
      for (let i = 0; i < 6; i++) { const p = P(hsh(i, cp.x0, 4) * L, -2), v = hsh(i, cp.x0, 5), w = 12 + v * 6; solid(c, p[0] - w / 2, p[1] - 8, w, 12, 5, ['#2f3740', '#4a3a30', '#3f4a3e', '#55302f', '#33363b', '#51503f'][i]); bit(c, 'rgba(0,0,0,.35)', p[0] - w / 2 + 3, p[1] - 7.6, .8, 11); bit(c, 'rgba(0,0,0,.35)', p[0] + w / 2 - 4, p[1] - 7.6, .8, 11); if (v > .5) bit(c, PAPER, p[0] - 1, p[1] - .6, 4, 2.2); } const n = cp.x0 < 10 ? '1' : '2'; solid(c, cx - 11, cy - 16, 22, 15, 9, '#2b3036'); word(c, 'BELT ' + n, cx, cy - 5.6, 5.4, '#b39a55');
    }
  }
}

// ---------- WALLS ----------
const FACE = 22; // how much of a wall's front you see
function drawWalls(c, th, at, map) {
  const [kind, cap, face] = th.wall, wall = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && at(x, y) === '#', front = (x, y) => y === MH - 1 || !wall(x, y + 1);
  c.lineCap = 'butt'; c.fillStyle = cap; c.beginPath(); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (wall(x, y)) c.rect(x * TILE - .1, y * TILE - 8, TILE + .2, front(x, y) ? 40 - FACE : TILE + .2); c.fill();
  c.save(); c.clip(); if (kind === 'hedge') { for (const [k, col] of [[0, '#0d150f'], [1, '#2a3d29'], [2, '#3b5036']]) { c.strokeStyle = col; c.lineWidth = 1.7; c.beginPath(); for (let i = 0; i < 6600; i++) if (i % 3 === k) { const o = i % 4, a = o < 2 ? hsh(i, 1, 9) * MW * TILE : (o - 2) * (MW - 1) * TILE + hsh(i, 1, 9) * TILE, b = o < 2 ? o * (MH - 1) * TILE - 8 + hsh(i, 2, 9) * TILE : hsh(i, 2, 9) * MH * TILE - 8, r = hsh(i, 3, 9) * 6.283; c.moveTo(a, b); c.lineTo(a + Math.cos(r) * 2.8, b + Math.sin(r) * 2.2); } c.stroke(); } }
  else { for (const [k, col] of [[0, 'rgba(0,0,0,.22)'], [1, LITE + '.05)']]) { c.fillStyle = col; for (let i = k; i < 1500; i += 2) c.fillRect(hsh(i, 1, 9) * MW * TILE, hsh(i, 2, 9) * MH * TILE - 8, 2 + hsh(i, 3, 9) * 3, 1); } } c.restore();
  const E = [[], []]; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (wall(x, y)) { const X = x * TILE, Y = y * TILE - 8, h = front(x, y) ? 40 - FACE : TILE; if (!wall(x, y - 1)) E[0].push([X, Y, X + TILE, Y, 0, 1]); if (!wall(x - 1, y)) E[0].push([X, Y, X, Y + h, 1, 0]); if (!wall(x + 1, y)) E[1].push([X + TILE, Y, X + TILE, Y + h, -1, 0]); if (front(x, y)) E[1].push([X, Y + h, X + TILE, Y + h, 0, -1]); }
  for (const [L, o, col, lw] of [[E[0], 0, CUT, 1.2], [E[1], 0, CUT, 1.2], [E[0], 1.1, LITE + '.3)', .9], [E[1], 1.1, LITE + '.14)', .8], [E[0], 4, 'rgba(0,0,0,.3)', .7], [E[1], 4, 'rgba(0,0,0,.3)', .7]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (const [a, b, d, e, u, v] of L) { c.moveTo(a + u * o, b + v * o); c.lineTo(d + u * o, e + v * o); } c.stroke(); } // the edge of the wall top and the coping line
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (wall(x, y) && front(x, y) && !(x && wall(x - 1, y) && front(x - 1, y))) { let e = x; while (e + 1 < MW && wall(e + 1, y) && front(e + 1, y)) e++; wallFace(c, kind, face, x * TILE, y * TILE + TILE - FACE, (e - x + 1) * TILE, x, y, y === MH - 1, [...Array(MW - 2)].filter((_, i) => !wall(i + 1, y + 1)).length > 21); }
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const ch = at(x, y); if (ch === 'X' || ch === 'V' || ch === 'C') doorway(c, ch, x, y); }
}
function wallFace(c, kind, col, X, Y, W, x, y, outer, hall) { // one stretch of wall seen from the front, Y = its top, FACE high
  const B = Y + FACE, s = x * 11 + y * 5; c.fillStyle = lg(c, 0, Y, 0, B, shd(col, .06), col, shd(col, -.2)); c.fillRect(X, Y, W, FACE);
  if (kind === 'panel' && y === 0) return fridges(c, X, Y, W, s); if (kind === 'shops' && !hall) return slatWall(c, X, Y, W, s);
  if (outer) { bit(c, 'rgba(4,5,8,.55)', X, Y, W, FACE); bit(c, 'rgba(0,0,0,.4)', X, B - 3, W, 3); if (kind === 'brick' || kind === 'plaster') for (let b = 0; b < 4; b++) bit(c, 'rgba(0,0,0,.3)', X, Y + 4 + b * 5, W, .7); return; }
  if (kind === 'hedge') { for (const [k, q] of [[0, '#121c13'], [1, '#2c3e29'], [2, '#1b2a1b']]) { c.strokeStyle = q; c.lineWidth = 1.4; c.beginPath(); for (let i = k; i < W / 2; i += 3) { const a = X + hsh(i, s, 1) * W, b = Y + hsh(i, s, 2) * 17; c.moveTo(a, b); c.lineTo(a + (hsh(i, s, 3) - .5) * 4, b + 2.6); } c.stroke(); } bit(c, 'rgba(0,0,0,.4)', X, B - 3, W, 3); for (const v of [4, 17]) { bit(c, '#0b0d0e', X, Y + v, W, 1.6); bit(c, '#3a4044', X, Y + v, W, .5); } c.fillStyle = '#0d0f11'; for (let a = X + 3; a < X + W; a += 5.4) { c.fillRect(a, Y + 1, 1.3, 20); c.fillRect(a - .5, Y - .6, 2.3, 2); } for (let a = X; a < X + W; a += 128) { solid(c, a, Y - 6, 9, 27.4, 22, '#6a5e52', '#54483e'); for (let i = 0; i < 4; i++) bit(c, 'rgba(0,0,0,.35)', a + .6, Y + 3 + i * 5, 8, .6); } } // railings and brick piers in front of the hedge
  else if (kind === 'fence') { for (let a = X; a < X + W; a += 4) { bit(c, 'rgba(0,0,0,.26)', a, Y, 1.5, FACE); bit(c, LITE + '.09)', a + 2, Y, .8, FACE); } for (let a = X; a < X + W; a += 64) { const q = hsh(a, s); if (q < .4) bit(c, q < .2 ? 'rgba(52,72,84,.55)' : 'rgba(92,62,50,.5)', a, Y, Math.min(64, X + W - a), FACE); wire(c, 'rgba(0,0,0,.5)', .8, a, Y, a, B); } bit(c, '#3a3f43', X, Y + 2.4, W, 1.8); bit(c, 'rgba(40,24,14,.4)', X, B - 4, W, 4); } // corrugated hoarding
  else if (kind === 'glass') { c.fillStyle = lg(c, 0, Y, 0, B, '#2b3a48', '#1c2732', '#161d25'); c.fillRect(X, Y, W, FACE); for (let i = 0; i < W / 9; i++) { const v = hsh(i, s, 4); if (v < .5) bit(c, v < .12 ? 'rgba(214,170,100,.5)' : 'rgba(140,170,196,.26)', X + hsh(i, s, 5) * W, Y + 5 + hsh(i, s, 6) * 9, 1.4, 1); } for (let a = X; a < X + W; a += 32) { poly(c, LITE + '.09)', a + 5, B - 4, a + 13, Y + 2, a + 18, Y + 2, a + 10, B - 4); bit(c, CUT, a - 1, Y, 2.6, FACE); bit(c, '#727b84', a - .6, Y, 1, FACE); } bit(c, '#5f6871', X, Y, W, 1.8); bit(c, 'rgba(180,196,206,.16)', X, Y + 11, W, 4); bit(c, '#495058', X, B - 4, W, 4); bit(c, LITE + '.2)', X, B - 4, W, .7); }
  else if (kind === 'shops') shopFronts(c, X, Y, W, s, y);
  else {
    if (kind === 'brick') { c.fillStyle = 'rgba(0,0,0,.34)'; for (let r = 0; r < 6; r++) c.fillRect(X, Y + r * 3.7, W, .6); for (let r = 0; r < 6; r++) for (let a = X + (r % 2) * 4.5; a < X + W; a += 9) { const v = hsh(a | 0, r, s); if (v < .22) { bit(c, v < .1 ? 'rgba(20,12,10,.35)' : 'rgba(160,120,100,.18)', a, Y + r * 3.7, 9, 3.2); } bit(c, 'rgba(0,0,0,.3)', a, Y + r * 3.7, .6, 3.4); } bit(c, '#3a4440', X, B - 7, W, 7); bit(c, LITE + '.14)', X, B - 7, W, .6); }
    if (kind === 'plaster') { bit(c, '#4a5a55', X, Y + 10, W, FACE - 10); bit(c, '#262d2b', X, Y + 9.4, W, .9); bit(c, LITE + '.12)', X, Y + 10.4, W, .5); } // gloss paint to shoulder height
    if (kind === 'tilewall') { c.fillStyle = 'rgba(20,30,36,.4)'; for (let r = 1; r < 5; r++) c.fillRect(X, Y + r * 4.4, W, .5); for (let a = X; a < X + W; a += 4.4) c.fillRect(a, Y, .5, FACE); bit(c, 'rgba(38,74,92,.75)', X, Y + 8.8, W, 4.4); for (let i = 0; i < W / 40; i++) bit(c, 'rgba(12,18,20,.3)', X + Math.floor(hsh(i, s) * W / 4.4) * 4.4, Y + Math.floor(hsh(i, s, 2) * 5) * 4.4, 4.4, 4.4); }
    if (kind === 'panel') { for (let a = X; a < X + W; a += 48) bit(c, 'rgba(0,0,0,.3)', a, Y, .7, FACE); bit(c, '#34463c', X, Y + 3, W, 4.4); bit(c, LITE + '.12)', X, Y + 3, W, .5); bit(c, '#51585a', X, B - 7, W, 2.4); }
    if (kind === 'woodwall') { bit(c, shd(col, .14), X, Y, W, 2.2); for (let a = X + 2; a < X + W - 6; a += 16) { bit(c, 'rgba(0,0,0,.32)', a, Y + 4.6, 12, 12.4); bit(c, shd(col, .03), a + 1, Y + 5.6, 10.4, 10.8); bit(c, LITE + '.1)', a + 1, Y + 5.6, 10.4, .6); } }
    if (kind === 'stone') { for (let a = X; a < X + W; a += 40) bit(c, 'rgba(0,0,0,.2)', a, Y, .6, FACE - 5); bit(c, 'rgba(0,0,0,.18)', X, Y + 8, W, .6); bit(c, shd(col, .1), X, Y, W, 1.8); bit(c, shd(col, -.3), X, B - 5, W, 5); bit(c, LITE + '.18)', X, B - 5, W, .6); }
    if (kind === 'drape') { for (let a = X; a < X + W; a += 3) { bit(c, 'rgba(0,0,0,.34)', a, Y, 1.2, FACE); bit(c, 'rgba(210,150,150,.05)', a + 1.4, Y, .8, FACE); } bit(c, '#1b1518', X, Y, W, 2); bit(c, '#6b5a36', X, Y + 2, W, .7); }
    bit(c, 'rgba(0,0,0,.42)', X, B - 2.6, W, 2.6); for (let i = 0; i < W / 50; i++) { const a = X + hsh(i, s, 7) * (W - 4); c.fillStyle = lg(c, 0, Y, 0, B - 4, 'rgba(8,8,10,.3)', 'rgba(8,8,10,0)'); c.fillRect(a, Y, 2 + hsh(i, s, 8) * 3, FACE - 6); } // damp runs down the wall
  }
  bit(c, 'rgba(0,0,0,.35)', X, Y, W, 1); wire(c, CUT, .9, X, Y, X, B, X + W, B, X + W, Y);
}
function fridges(c, X, Y, W, s) { // a row of glass-door fridges, still humming
  bit(c, '#1d2225', X, Y, W, FACE); for (let i = 0; i * 16 < W - 3; i++) { const a = X + i * 16, w = Math.min(16, X + W - a), off = hsh(i, s, 4) < .16; bit(c, '#30373b', a, Y, w, 3); c.fillStyle = off ? '#12171a' : lg(c, 0, Y + 3, 0, Y + 20, 'rgba(160,192,194,.62)', 'rgba(92,122,128,.5)'); c.fillRect(a + 1, Y + 3.4, w - 2, 15.6); for (let q = 0; q < 3; q++) { for (let k = 0; k * 2.7 < w - 5; k++) if (hsh(k + i * 7, q, s) > .14) bit(c, shd(GOODS[Math.floor(hsh((k >> 1) + i * 5, q, s + 2) * 10)], off ? -.6 : .02), a + 2 + k * 2.7, Y + 5 + q * 5.1, 2.1, 3.5); bit(c, 'rgba(20,28,30,.6)', a + 1, Y + 8.5 + q * 5.1, w - 2, .6); } bit(c, '#11151a', a + w - .8, Y + 3, .9, 17); bit(c, '#9da4a6', a + w - 3, Y + 8, .8, 6.4); glassy(c, a + 1, Y + 3.4, w - 2, 15.6, .09); } bit(c, '#3f474a', X, Y + FACE - 3, W, 3); bit(c, LITE + '.2)', X, Y, W, .7); wire(c, CUT, .9, X, Y, X, Y + FACE, X + W, Y + FACE, X + W, Y);
}
function slatWall(c, X, Y, W, s) { // inside a shop: slatted wall with stock on hooks
  c.fillStyle = lg(c, 0, Y, 0, Y + FACE, '#4e4957', '#3b3743'); c.fillRect(X, Y, W, FACE); for (let i = 0; i < 6; i++) bit(c, 'rgba(0,0,0,.32)', X, Y + 2 + i * 3.4, W, .9); for (let i = 0; i * 9 < W - 10; i++) { const v = hsh(i, s, 5), a = X + 4 + i * 9; if (v < .3) continue; if (v < .6) { bit(c, '#15151a', a, Y + 5, 6, 8.4); bit(c, GOODS[Math.floor(v * 33) % 10], a + .7, Y + 6, 4.6, 4.4); bit(c, PAPER, a + 1.4, Y + 11, 3.2, 1); } else if (v < .8) { bit(c, '#6e6a74', a - .6, Y + 10.4, 8, .9); bit(c, GOODS[(i * 3) % 10], a, Y + 6, 3, 4.4); bit(c, GOODS[(i * 7) % 10], a + 3.4, Y + 7, 3, 3.4); } else poly(c, GOODS[(i * 5) % 10], a, Y + 4, a + 6, Y + 4, a + 7, Y + 16, a - 1, Y + 16); }
  bit(c, '#25232b', X, Y + FACE - 3, W, 3); bit(c, LITE + '.16)', X, Y, W, .7); wire(c, CUT, .9, X, Y, X, Y + FACE, X + W, Y + FACE, X + W, Y);
}
function shopFronts(c, X, Y, W, s, y) { // dark shops: shutters, black glass, dead signs
  const B = Y + FACE; let a = X, i = 0; while (a < X + W - 4) { const left = X + W - a, w = left < 90 ? left : 64, q = hsh(i, s, 3); bit(c, '#1a1a1f', a, Y, w, 6.6); bit(c, '#111216', a + 2.4, Y + 6.6, w - 4.8, FACE - 7.6);
    if (q < .55) { bit(c, '#4a4d54', a + 2.4, Y + 6.6, w - 4.8, 11.6); slats(c, a + 2.4, Y + 6.8, w - 4.8, 6, 1.9); bit(c, '#7d8188', a + 2.4, B - 4, w - 4.8, 1.3); for (const u of [.25, .75]) oval(c, '#96999e', a + w * u, B - 3.4, 1.1); if (q < .2) wire(c, 'rgba(168,160,150,.35)', 1, a + w * .4, B - 7, a + w * .45, Y + 9, a + w * .5, B - 8, a + w * .56, Y + 10, a + w * .6, B - 6); }
    else { c.fillStyle = lg(c, 0, Y + 6, 0, B, '#1f2831', '#12171d'); c.fillRect(a + 2.4, Y + 6.6, w - 4.8, 12.4); for (let k = 0; k < w / 13 - 1; k++) { const p = a + 8 + k * 12, v = hsh(k, s, i + 6); if (v < .4) { oval(c, '#0a0c10', p, Y + 10, 1.8, 1.9); poly(c, '#0a0c10', p - 3, B - 3, p - 3.6, Y + 12.4, p + 3.6, Y + 12.4, p + 3, B - 3); } else if (v < .75) bit(c, '#0b0e12', p - 4, B - 8, 8, 5); } glassy(c, a + 3, Y + 6.6, w - 6, 12.4, .1); if (w > 34) { bit(c, '#3a3d44', a + w * .5, Y + 6.6, 1.2, 13); bit(c, '#8b8f95', a + w * .5 + 2.6, Y + 11, .9, 4); } }
    if (w > 22) word(c, ['OPTICIAN', 'SHOES', 'JEWELLER', 'RECORDS', 'TAILOR', 'CAMERAS', 'BAKERY', 'TRAVEL'][(i * 3 + s + y) % 8], a + w / 2, Y + 3.7, 5, ['#74707c', '#8a6f86', '#6b8790', '#857c66'][(i + s) % 4]); bit(c, '#2c2b32', a, Y, 2.4, FACE); a += w; i++; }
  bit(c, 'rgba(0,0,0,.4)', X, B - 1.8, W, 1.8);
}
function doorway(c, ch, x, y) { // ways in and out: a street gate for the van, the front doors for the police, a manhole
  const X = x * TILE, Y = y * TILE, side = x === 0 || x === MW - 1, top = y === 0; bit(c, '#232427', X, Y - 8, TILE, TILE + 8); for (let i = 0; i < 26; i++) bit(c, i % 2 ? '#34363a' : '#1a1b1e', X + hsh(x, y, i) * 30.6, Y - 7 + hsh(x, y, i + 9) * 37, 1.4, 1.2);
  for (const v of side ? [] : [X - 1.4, X + 30.4]) { bit(c, CUT, v - .4, Y - 8, 2.8, 40); bit(c, '#5d6166', v, Y - 8, 1.6, 39); }
  if (ch === 'X') {
    oval(c, 'rgba(0,0,0,.5)', X + 16.6, Y + 18.6, 11, 10.4); circ(c, X + 16, Y + 17.6, 10); fs(c, lg(c, X + 8, Y + 8, X + 24, Y + 28, '#5b5f63', '#44474b', '#2d3033')); c.strokeStyle = CUT; c.lineWidth = 1; c.stroke(); circ(c, X + 16, Y + 17.6, 8); c.strokeStyle = '#1b1d20'; c.lineWidth = .8; c.stroke(); for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) if (i * i + j * j < 7) bit(c, 'rgba(12,13,15,.75)', X + 15 + i * 3.1, Y + 16.6 + j * 3.1, 1.8, 1.8); for (const u of [-6.6, 6.6]) oval(c, '#0d0e10', X + 16 + u, Y + 17.6, 1, .8);
    bit(c, '#0e1512', X + 5, Y - 7, 22, 9); bit(c, '#2f7a52', X + 5.8, Y - 6.2, 20.4, 7.4); word(c, 'EXIT', X + 16, Y - 2.2, 6.2, '#d8f0dc'); return;
  }
  if (ch === 'V') { hazard(c, X + 1, side ? Y - 6 : Y - 7, side ? 30 : 3.4, side ? 3 : 38, .7); hazard(c, side ? X + 1 : X + 27.6, side ? Y + 27 : Y - 7, side ? 30 : 3.4, side ? 3 : 38, .7); for (const [a, b] of side ? [[X + 5, Y - 3], [X + 5, Y + 27]] : [[X + 4, Y + 4], [X + 28, Y + 4]]) { oval(c, 'rgba(0,0,0,.4)', a + 1, b + 1, 3, 2.4); bit(c, '#1b1c1f', a - 2.2, b - 9, 4.4, 10); bit(c, '#9b8238', a - 2.2, b - 7, 4.4, 2.4); oval(c, '#4b4e52', a, b - 9, 2.2, 1.4); } word(c, 'LOADING', X + 16, Y + 15, 5.4, 'rgba(190,184,160,.42)'); return; }
  bit(c, '#15181e', X + 2, Y + 11, 28, 20); for (let i = 0; i < 7; i++) bit(c, '#22262e', X + 3, Y + 12.6 + i * 2.6, 26, 1); // the front doors
  if (top) for (const a of [X + 1.6, X + 16.6]) { solid(c, a, Y - 7, 13.8, 24, 21, '#4c545e', '#363d46'); c.fillStyle = lg(c, a, Y, a + 10, Y + 12, 'rgba(110,140,190,.5)', 'rgba(50,70,110,.4)'); c.fillRect(a + 2, Y - 1.4, 9.8, 9); for (let i = 1; i < 4; i++) bit(c, 'rgba(0,0,0,.35)', a + 2 + i * 2.5, Y - 1.4, .4, 9); bit(c, '#9a9fa5', a + 1.6, Y + 10, 10.6, 1.4); }
  bit(c, '#0f1420', X + 1, Y + (top ? -8 : 8), 30, 8); bit(c, '#223a6b', X + 1.8, Y + (top ? -7.2 : 8.8), 28.4, 6.4); word(c, 'POLICE', X + 16, Y + (top ? -3.8 : 12.2), 5.8, '#c9d3e6'); for (const a of [4, 28]) led(c, X + a, Y + (top ? -3.9 : 12), '#5d8be0', .9);
}

// ---------- VEHICLES ----------
function drawCopCarTop(c, x, y, ang, t) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -26, -11, 56, 26, 7); c.fill();
  rr(c, -28, -13, 56, 26, 7); fs(c, '#fff', OL, 2.2); rr(c, -28, -13, 14, 26, 5); fs(c, '#1d2b5c'); rr(c, 14, -13, 14, 26, 5); fs(c, '#1d2b5c');
  rr(c, -8, -11, 18, 22, 4); fs(c, '#1d2b5c', OL, 1.4);
  const on = Math.floor(t * 8) % 2; rr(c, -2, -10, 5, 9, 2); fs(c, on ? '#ff1744' : '#7f0000'); rr(c, -2, 1, 5, 9, 2); fs(c, on ? '#1e5bff' : '#0a1f66');
  c.restore();
}

// ===== MAP DECORATION (prerendered once, never blocks movement) =====
// floor: what lies about on the main floor, alt: on the second floor, n: how much of it. wall: what hangs on the walls.
const DECOR = {
  park:    { floor: ['leaves', 'twigs', 'stones', 'leaves', 'can'], alt: ['leaves', 'butts', 'cap', 'puddle', 'paper'], n: .1, wall: ['notice', 'sign'], wn: .08, sign: ['CLOSED AT DUSK', 'NO CYCLING', 'CCTV IN USE'] },
  school:  { floor: ['paper', 'scuff', 'paper', 'pencil', 'scuff'], alt: ['paper', 'books'], n: .09, wall: ['cork', 'door', 'exting', 'clock', 'cork', 'window'], wn: .5, sign: ['ROOM 4B'] },
  pool:    { floor: ['puddle', 'scuff', 'drain', 'towel', 'puddle', 'cone'], alt: ['drain'], n: .085, wall: ['sign', 'ring', 'hose', 'shower', 'sign'], wn: .24, sign: ['DEEP WATER', 'NO DIVING'] },
  mall:    { floor: ['scuff', 'receipt', 'cone', 'scuff', 'bag'], alt: ['receipt'], n: .06, wall: [], wn: 0 },
  market:  { floor: ['scuff', 'receipt', 'crate', 'pallet', 'scuff', 'cone'], alt: ['receipt'], n: .07, wall: ['sign', 'door', 'exting', 'sign'], wn: .3, sign: ['STAFF ONLY', 'CHILLED', 'FROZEN'] },
  library: { floor: ['books', 'paper', 'scuff'], alt: ['books', 'scuff'], n: .06, wall: ['frame', 'sign', 'clock', 'frame'], wn: .3, sign: ['QUIET', 'ARCHIVE'] },
  office:  { floor: ['paper', 'coffee', 'cable', 'paper', 'bin'], alt: ['coffee', 'scuff'], n: .07, wall: ['pinboard', 'keypad', 'clock', 'exting', 'cctv'], wn: .26, sign: ['LEVEL 88'] },
  cinema:  { floor: ['ticket', 'spill', 'cup', 'ticket'], alt: ['ticket', 'spill', 'cup'], n: .08, wall: ['movie', 'door', 'movie', 'movie', 'exting'], wn: .6, sign: ['SCREEN 1'] },
  station: { floor: ['news', 'crack', 'butts', 'stain', 'cup'], alt: ['news', 'crack', 'butts', 'cone'], n: .1, wall: ['board', 'poster', 'sign', 'clock', 'pipes'], wn: .36, sign: ['PLATFORM 1', 'WAY OUT'] },
  museum:  { floor: ['scuff', 'leaflet', 'scuff', 'cone', 'scuff', 'toolbag'], alt: ['leaflet'], n: .04, wall: ['frame', 'frame', 'sign', 'frame', 'cctv'], wn: .5, sign: ['EAST WING'] },
  fair:    { floor: ['puddle', 'cable', 'ticket', 'crack', 'cup', 'stain'], alt: ['ticket', 'butts', 'cup', 'puddle', 'leaves'], n: .1, wall: ['poster', 'sign', 'tag', 'bulbs'], wn: .3, sign: ['KEEP OUT', 'NO ENTRY'] },
  airport: { floor: ['scuff', 'tag', 'arrow', 'cone', 'scuff'], alt: ['tag', 'scuff'], n: .06, wall: ['board', 'sign', 'cctv', 'exting'], wn: .34, sign: ['GATE 12', 'SECURITY'] },
};
function decorFloor(c, map, th, at) {
  const D = DECOR[map.theme]; if (!D) return; const free = (x, y) => '.,'.includes(at(x, y)); c.lineCap = 'butt';
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    if (!free(x, y)) continue; const r = hsh(x * 7 + 3, y * 13 + 1, 77); if (r > D.n * 1.3) continue;
    const list = at(x, y) === ',' ? D.alt : D.floor, kind = list[Math.floor(hsh(x, y, 5) * list.length)]; c.save(); decal(c, kind, x * TILE + 8 + hsh(x, y, 8) * 16, y * TILE + 8 + hsh(x, y, 9) * 16, hsh(x, y, 11), x, y); c.restore();
  }
}
function puddle(c, x, y, r, s) { // still water: near black, with a thin cold rim where it catches the sky
  const P = (g, dy = 0) => { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, q = r * (.84 + Math.sin(a * 2 + s) * .14 + Math.sin(a * 3 + s * 2.3) * .13 + Math.sin(a * 5 + s * 1.7) * .05) + g; c.lineTo(x + Math.cos(a) * q, y + dy + Math.sin(a) * q * .56); } c.closePath(); };
  P(2.4); c.fillStyle = 'rgba(8,11,16,.2)'; c.fill(); P(0, .7); c.fillStyle = LITE + '.2)'; c.fill(); P(0); c.fillStyle = lg(c, x - r, y - r * .5, x + r, y + r * .5, 'rgba(40,54,68,.92)', 'rgba(17,24,32,.92)', 'rgba(10,15,20,.92)'); c.fill(); wire(c, LITE + '.22)', .7, x - r * .45, y - r * .12, x - r * .1, y - r * .16); wire(c, LITE + '.12)', .6, x - r * .2, y + r * .06, x + r * .2, y + r * .02);
}
function decal(c, k, x, y, r, tx, ty) {
  const rot = r * 6.28, J = (i, n) => (hsh(tx, ty, i) - .5) * n;
  switch (k) {
    case 'leaves': for (let i = 0; i < 7; i++) { c.save(); c.translate(x + J(i, 22), y + J(i + 9, 18)); c.rotate(J(i + 20, 6)); poly(c, ['#5b4424', '#493a22', '#63502c', '#3b3420'][i % 4], -3, 0, -.4, -1.4, 3, 0, -.4, 1.4); c.restore(); } break;
    case 'twigs': for (let i = 0; i < 3; i++) { const a = x + J(i, 14), b = y + J(i + 4, 12), q = J(i + 8, 6); wire(c, '#2a2118', 1, a, b, a + Math.cos(q) * 7, b + Math.sin(q) * 5, a + Math.cos(q) * 10, b + Math.sin(q) * 5 + 2); } break;
    case 'stones': for (let i = 0; i < 5; i++) { const a = x + J(i, 16), b = y + J(i + 4, 10), q = 1.2 + hsh(tx, ty, i + 9) * 1.8; oval(c, 'rgba(0,0,0,.3)', a + .8, b + .8, q, q * .7); oval(c, '#6b6d67', a, b, q, q * .7); oval(c, '#85877f', a - q * .3, b - q * .25, q * .4, q * .26); } break;
    case 'can': c.translate(x, y); c.rotate(rot); bit(c, 'rgba(0,0,0,.35)', -2.6, -1.2, 6.4, 3.8); bit(c, '#5e666c', -3, -1.8, 6, 3.6); bit(c, '#6b3a36', -1.8, -1.8, 3.4, 3.6); bit(c, LITE + '.3)', -3, -1.3, 6, .6); break;
    case 'cap': case 'butts': for (let i = 0; i < 4; i++) { c.save(); c.translate(x + J(i, 13), y + J(i + 5, 9)); c.rotate(J(i + 3, 6)); bit(c, '#8d8878', -1.6, -.5, 2.4, 1); bit(c, '#8a5f36', .8, -.5, 1.2, 1); c.restore(); } break;
    case 'paper': for (let i = 0; i < 1 + (r > .6); i++) sheet(c, x + i * 6, y + i * 3, rot + i, 7, 9); break;
    case 'leaflet': sheet(c, x, y, rot, 5, 8); break;
    case 'pencil': c.translate(x, y); c.rotate(rot); bit(c, 'rgba(0,0,0,.3)', -4, .2, 9, 1); bit(c, '#7d6a2c', -4, -.6, 7.4, 1.1); bit(c, '#2a2622', 3.4, -.4, 1.4, .7); break;
    case 'scuff': c.strokeStyle = 'rgba(10,10,14,.2)'; c.lineWidth = 1.1; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = x + J(i, 20), b = y + J(i + 5, 14); c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + 5, b + J(i + 9, 5), a + 9 + J(i, 6), b + J(i + 12, 6)); c.stroke(); } break;
    case 'puddle': puddle(c, x, y, 8 + r * 9, tx * 3 + ty); break;
    case 'drain': bit(c, 'rgba(0,0,0,.35)', x - 6.4, y - 6, 14, 13.4); bit(c, '#3b4247', x - 7, y - 7, 14, 14); c.strokeStyle = CUT; c.lineWidth = .8; c.strokeRect(x - 7, y - 7, 14, 14); for (let i = 0; i < 5; i++) bit(c, '#090b0d', x - 5, y - 5 + i * 2.2, 10, 1.2); break;
    case 'towel': c.translate(x, y); c.rotate((r - .5) * .7); bit(c, 'rgba(0,0,0,.35)', -6, -8, 14, 19); bit(c, '#59676f', -7, -9, 14, 19); for (const v of [-7, -5.4, 6.6]) bit(c, '#7d8a90', -7, v, 14, .8); poly(c, '#46525a', 7, 10, 1, 10, 7, 4); bit(c, LITE + '.14)', -7, -9, 14, .7); wire(c, 'rgba(0,0,0,.2)', 1, -3, -9, -2, 0, -4, 10); break;
    case 'cone': oval(c, 'rgba(0,0,0,.35)', x + 2, y + 5.4, 7, 2.6); poly(c, '#6f5e26', x - 6, y + 5, x - 3, y - 9, x + 3, y - 9, x + 6, y + 5); poly(c, '#8f7a30', x - 5, y + 4, x - 2.4, y - 8, x + 2, y - 8, x + 3, y + 4); poly(c, '#1a1a18', x - .4, y - 5.4, x + 2, y - 1, x - 2.8, y - 1); bit(c, '#1a1a18', x - 2.6, y + 1, 4.6, .8); break; // wet floor sign
    case 'bag': c.translate(x, y); c.rotate(r - .5); poly(c, 'rgba(0,0,0,.35)', -4, -4, 7, -4, 8, 6, -3, 6); poly(c, '#4a464e', -5, -5, 5, -6, 6, 5, -5, 5); wire(c, '#8b8790', .7, -2, -5.4, -1, -9, 2, -9, 2.6, -5.6); bit(c, 'rgba(200,196,206,.3)', -2.6, -1, 5, 1.6); break;
    case 'receipt': c.translate(x, y); c.rotate(rot); bit(c, 'rgba(0,0,0,.3)', -1.4, -4.6, 3.4, 10); bit(c, PAPER, -1.8, -5, 3.4, 10); for (let i = 0; i < 5; i++) bit(c, 'rgba(30,34,44,.45)', -1.2, -4 + i * 1.7, 2.2, .5); break;
    case 'crate': solid(c, x - 8, y - 7, 16, 14, 7, '#3b4a52', '#2d3940'); bit(c, '#101417', x - 6.6, y - 5.8, 13.2, 4.8); for (let i = 0; i < 4; i++) bit(c, '#0f1316', x - 6 + i * 3.4, y + 2, 2, 2.6); break;
    case 'pallet': bit(c, 'rgba(0,0,0,.4)', x - 9, y - 6, 21, 15); for (let i = 0; i < 5; i++) { bit(c, '#5f4c34', x - 10, y - 8 + i * 3.1, 20, 2.3); bit(c, LITE + '.12)', x - 10, y - 8 + i * 3.1, 20, .4); } bit(c, '#4a3b28', x - 10, y + 7.4, 20, 1.8); break;
    case 'books': for (let i = 0; i < 3; i++) { bit(c, SPINES[(tx + i * 3 + ty) % 12], x - 6 + i * 1.1, y + 3 - i * 2.8, 11 - i, 3); bit(c, PAPER, x - 6 + i * 1.1, y + 5.2 - i * 2.8, 11 - i, .5); } break;
    case 'coffee': c.strokeStyle = 'rgba(40,24,14,.4)'; c.lineWidth = .8; circ(c, x + 5, y + 3, 2.6); c.stroke(); mug(c, x, y); break;
    case 'cable': c.strokeStyle = '#101114'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 14, y + J(1, 14)); c.bezierCurveTo(x - 4, y - 12, x + 2, y + 12, x + 14, y + J(2, 14)); c.stroke(); c.strokeStyle = LITE + '.12)'; c.lineWidth = .4; c.stroke(); break;
    case 'bin': oval(c, 'rgba(0,0,0,.35)', x + 2, y + 5, 6, 3); poly(c, '#33383f', x - 5, y - 4, x + 5, y - 4, x + 4, y + 6, x - 4, y + 6); oval(c, '#0c0d10', x, y - 4, 5, 2); poly(c, PAPER, x - 2, y - 4, x, y - 6.4, x + 2.4, y - 4); break;
    case 'ticket': for (let i = 0; i < 2; i++) { c.save(); c.translate(x + J(i, 14), y + J(i + 4, 10)); c.rotate(rot + i); bit(c, 'rgba(0,0,0,.3)', -3, -1.2, 7, 3.4); bit(c, i ? '#8c8468' : '#7a4a44', -3.4, -1.7, 7, 3.4); bit(c, 'rgba(0,0,0,.35)', 1.4, -1.7, .5, 3.4); c.restore(); } break;
    case 'spill': oval(c, 'rgba(10,8,10,.28)', x, y, 9 + r * 5, 5 + r * 3); for (let i = 0; i < 9; i++) oval(c, i % 3 ? '#8f8a78' : '#7c7252', x + J(i, 18), y + J(i + 9, 12), 1.1, .9); break;
    case 'cup': c.translate(x, y); c.rotate(rot); oval(c, 'rgba(14,10,10,.35)', 6, 1, 5, 2.8); bit(c, '#8d897c', -3.4, -2, 6.4, 4); bit(c, '#58302e', -1.6, -2, 2.4, 4); oval(c, '#1a1412', 3, 0, .9, 2); break;
    case 'news': c.translate(x, y); c.rotate(r - .5); bit(c, 'rgba(0,0,0,.35)', -7, -4.6, 15, 11); bit(c, '#98948a', -8, -5.6, 15, 11); bit(c, 'rgba(0,0,0,.2)', -.8, -5.6, .7, 11); bit(c, '#2d2d30', -7, -4.6, 5.6, 1.6); for (let i = 0; i < 5; i++) { bit(c, 'rgba(20,20,24,.45)', -7, -2 + i * 1.4, 5.4, .6); bit(c, 'rgba(20,20,24,.45)', .8, -4.6 + i * 1.8, 5.2, .6); } break;
    case 'crack': wire(c, 'rgba(8,8,10,.5)', .8, x - 13, y - 5, x - 6, y - 1, x - 1, y - 3, x + 5, y + 3, x + 13, y + 4); wire(c, 'rgba(8,8,10,.4)', .6, x - 1, y - 3, x + 2, y - 10); wire(c, 'rgba(8,8,10,.4)', .6, x + 5, y + 3, x + 3, y + 10); break;
    case 'stain': for (let i = 0; i < 3; i++) oval(c, 'rgba(8,8,10,.14)', x + J(i, 12), y + J(i + 3, 8), 6 + r * 7, 4 + r * 4); break;
    case 'toolbag': oval(c, 'rgba(0,0,0,.4)', x + 2, y + 4, 11, 4.4); solid(c, x - 9, y - 5, 18, 10, 6, '#3a3f44', '#2a2e32'); wire(c, '#17191c', 1.2, x - 4, y - 4, x - 3, y - 8, x + 3, y - 8, x + 4, y - 4); bit(c, '#8c5c2c', x + 5, y - 7, 1.4, 5); break;
    case 'tag': c.translate(x, y); c.rotate(rot); bit(c, 'rgba(0,0,0,.3)', -4, -1.4, 9, 3.6); bit(c, '#a3a598', -4.6, -2, 9, 3.6); bit(c, '#4d5b63', 1.6, -2, 2.2, 3.6); wire(c, '#8d8f86', .5, -4.6, 0, -8, 2); break;
    case 'arrow': c.globalAlpha = .4; c.translate(x, y); c.rotate(Math.floor(r * 4) * Math.PI / 2); poly(c, '#a38b46', 9, 0, 2, -5, 2, -1.8, -9, -1.8, -9, 1.8, 2, 1.8, 2, 5); break;
  }
}
function decorWalls(c, map, th, at) {
  const D = DECOR[map.theme]; if (!D || !D.wall.length) return;
  for (let y = 0; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    if (at(x, y) !== '#' || !'.,'.includes(at(x, y + 1)) || at(x - 1, y) !== '#' || at(x + 1, y) !== '#' || x % 2 !== 1) continue; // keep them spaced out
    if (hsh(x * 3, y * 5, 91) > D.wn * 1.9) continue; c.save(); c.lineCap = 'butt'; wallItem(c, D.wall[Math.floor(hsh(x, y, 92) * D.wall.length)], x * TILE + 16, y * TILE + TILE - FACE, hsh(x, y, 93), D.sign, x >> 1); c.restore();
  }
}
function wallItem(c, k, x, y, r, sign, n = 0) { // x: middle, y: top of the wall's front, FACE high
  const sh = (a, b, w, h) => bit(c, 'rgba(0,0,0,.34)', a + 1, b + 1.2, w, h);
  switch (k) {
    case 'cork': case 'pinboard': case 'notice': { const w = k === 'notice' ? 16 : 26; sh(x - w / 2, y + 3, w, 13); bit(c, '#3a2c20', x - w / 2, y + 3, w, 13); bit(c, k === 'cork' ? '#6b5136' : '#4e5257', x - w / 2 + 1, y + 4, w - 2, 11); for (let i = 0; i < w / 5 - 1; i++) { const q = hsh(i, r * 99 | 0, 2); sheet(c, x - w / 2 + 5 + i * 5, y + 8 + q * 3, q - .5, 4, 5.4); oval(c, '#7c2f2a', x - w / 2 + 5 + i * 5, y + 5.8 + q * 3, .6); } break; }
    case 'door': sh(x - 12, y + 1, 24, 21); solid(c, x - 12, y + 1, 24, 21, 21, '#54504a', '#54504a'); c.fillStyle = lg(c, x - 9, y, x, y + 10, '#2f3b44', '#1a2229'); c.fillRect(x - 8, y + 3.4, 11, 7.4); for (let i = 1; i < 4; i++) bit(c, 'rgba(200,210,214,.14)', x - 8 + i * 2.8, y + 3.4, .4, 7.4); bit(c, '#8a8d8f', x + 6.4, y + 11, 3.4, 1.2); bit(c, '#777a7c', x - 11, y + 18.4, 22, 2.6); bit(c, '#17181b', x + 15, y + 8, 4, 6); led(c, x + 17, y + 9.6, '#b8463c', .6); if (sign) word(c, sign[0], x - 2.6, y + 14.4, 3.4, 'rgba(206,202,186,.7)'); break;
    case 'window': sh(x - 13, y + 2, 26, 13); bit(c, '#3d3f3e', x - 13, y + 2, 26, 13); c.fillStyle = lg(c, x - 12, y, x + 12, y + 14, '#33475a', '#151f2b'); c.fillRect(x - 12, y + 3, 24, 11); for (let i = 0; i < 6; i++) bit(c, 'rgba(0,0,0,.4)', x - 12, y + 3 + i * 1.8, 24, .8); bit(c, '#4a4c4a', x - .5, y + 3, 1, 11); break; // blinds down
    case 'clock': oval(c, 'rgba(0,0,0,.35)', x + 1, y + 10.2, 6, 6); circ(c, x, y + 9, 5.8); fs(c, '#9b9a90', CUT, 1.4); wire(c, '#191a1d', 1, x, y + 9, x - 2, y + 5.6); wire(c, '#191a1d', .7, x, y + 9, x + 4, y + 8.4); for (let i = 0; i < 12; i++) bit(c, '#33343a', x + Math.sin(i * .5236) * 4.8 - .3, y + 9 - Math.cos(i * .5236) * 4.8 - .3, .6, .6); break;
    case 'exting': bit(c, 'rgba(0,0,0,.35)', x - 2, y + 6, 7, 14); bit(c, '#6d2a27', x - 3, y + 6.4, 6, 12.6); bit(c, 'rgba(255,200,190,.18)', x - 2.2, y + 6.4, 1, 12.6); bit(c, '#b0ab9c', x - 3, y + 10, 6, 3.6); bit(c, '#17181b', x - 1.6, y + 3.6, 3.4, 2.8); wire(c, '#17181b', 1, x + 1.6, y + 5, x + 4.4, y + 7, x + 4.2, y + 14); plate(c, 'FIRE', x + 11, y + 7, 8, 4, '#5c2522', '#c9bfae', 3); break;
    case 'hose': sh(x - 8, y + 2, 16, 16); solid(c, x - 8, y + 2, 16, 16, 16, '#5c2825', '#5c2825'); circ(c, x, y + 10, 5.4); c.strokeStyle = '#8b8574'; c.lineWidth = 1.4; c.stroke(); circ(c, x, y + 10, 3); c.stroke(); break;
    case 'ring': circ(c, x + .8, y + 11, 6.4); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3.4; c.stroke(); circ(c, x, y + 10, 6.4); c.strokeStyle = CUT; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = '#7a4030'; c.lineWidth = 3.2; c.stroke(); c.setLineDash([3, 7]); c.strokeStyle = '#a5a49b'; c.stroke(); c.setLineDash([]); break;
    case 'shower': wire(c, '#8d9599', 1.4, x - 5, y + 20, x - 5, y + 4, x + 1, y + 4); poly(c, '#8d9599', x, y + 3, x + 4, y + 3, x + 5.4, y + 6.4, x - 1.4, y + 6.4); oval(c, '#8d9599', x - 5, y + 14, 1.8); bit(c, 'rgba(10,16,20,.35)', x - 7, y + 19, 16, 3); break;
    case 'sign': { const t = sign[n % sign.length], w = t.length * 2.9 + 7; plate(c, t, x, y + 8, w, 8, '#24332e', '#c3c2b0', 5.2); break; }
    case 'fridge': for (const a of [-14, 0]) { bit(c, '#2a2f33', x + a, y + 1, 14, 21); c.fillStyle = lg(c, 0, y + 2, 0, y + 18, 'rgba(150,186,190,.5)', 'rgba(80,110,118,.4)'); c.fillRect(x + a + 1.2, y + 2.4, 11.6, 15.6); for (let q = 0; q < 3; q++) for (let i = 0; i < 4; i++) bit(c, GOODS[Math.floor(hsh(i, q, r * 99 + a | 0) * 10)], x + a + 2 + i * 2.6, y + 4.2 + q * 5, 2, 3); bit(c, '#9aa0a3', x + a + 12, y + 6, .9, 8); } glassy(c, x - 13, y + 2.4, 25, 15.6, .1); break;
    case 'frame': { const w = r > .5 ? 26 : 18; sh(x - w / 2, y + 2, w, 14); bit(c, '#6e5a30', x - w / 2, y + 2, w, 14); bit(c, '#42351d', x - w / 2 + 1.2, y + 3.2, w - 2.4, 11.6); c.fillStyle = lg(c, 0, y + 4, 0, y + 14, ['#5c6b70', '#6a5a4a', '#4a5560'][Math.floor(r * 9) % 3], '#2b2c2a'); c.fillRect(x - w / 2 + 2, y + 4, w - 4, 10); poly(c, '#262b26', x - w / 2 + 2, y + 14, x - w / 2 + 2, y + 10, x - w * .15, y + 7.6, x + w * .1, y + 10.4, x + w * .26, y + 8.8, x + w / 2 - 2, y + 11, x + w / 2 - 2, y + 14); bit(c, 'rgba(220,196,140,.3)', x - w * .3, y + 5.4, w * .2, 1.2); bit(c, '#8a7748', x - 5, y + .2, 10, 1.3); bit(c, '#8c8468', x + w / 2 + 2, y + 11, 3.4, 2.4); break; }
    case 'movie': case 'poster': { const lit = k === 'movie', w = 16; sh(x - w / 2, y + 1.4, w, 18); bit(c, lit ? '#57503f' : '#6c685c', x - w / 2, y + 1.4, w, 18); const a = ['#3a4a56', '#5a2c2a', '#3f4a3c', '#544a34'][(n >> 1) % 4]; c.fillStyle = lg(c, x, y + 2, x, y + 18, shd(a, .22), a, shd(a, -.5)); c.fillRect(x - w / 2 + 1.2, y + 2.6, w - 2.4, 15.6); r > .5 ? poly(c, '#0d0e11', x - 5, y + 14, x - 2, y + 7, x + 1, y + 11, x + 3, y + 6, x + 6, y + 14) : (oval(c, 'rgba(210,196,160,.4)', x + 1, y + 7.4, 2.6), poly(c, '#0d0e11', x - 6, y + 14, x - 1, y + 10, x + 6, y + 12.4, x + 6, y + 14)); word(c, ['NIGHT RUN', 'THE VAULT', 'LAST TRAIN', 'COLD CITY'][n % 4], x, y + 16.2, 3, '#b9b19c'); if (!lit) poly(c, shd('#5f4437', -.1), x + w / 2, y + 1.4, x + w / 2 - 4, y + 1.4, x + w / 2, y + 6); break; }
    case 'board': sh(x - 15, y + 2, 30, 14); bit(c, '#1a1c20', x - 15, y + 2, 30, 14); bit(c, '#0b0c0f', x - 14, y + 3, 28, 12); for (let i = 0; i < 4; i++) { bit(c, 'rgba(202,150,58,.85)', x - 13, y + 4.2 + i * 2.7, 4, 1.1); bit(c, 'rgba(202,150,58,.6)', x - 7.6, y + 4.2 + i * 2.7, 8 + hsh(i, r * 99 | 0) * 4, 1.1); bit(c, i === 1 ? 'rgba(190,74,58,.9)' : 'rgba(202,150,58,.6)', x + 7, y + 4.2 + i * 2.7, 6, 1.1); } break;
    case 'pipes': for (const [v, col] of [[4, '#5b5f62'], [8, '#6a4a38']]) { bit(c, CUT, x - 32, y + v - .6, 64, 3.2); bit(c, col, x - 32, y + v, 64, 2); bit(c, LITE + '.18)', x - 32, y + v, 64, .5); } for (const a of [-24, 0, 24]) bit(c, '#2c2f32', x + a, y + 2.6, 2, 9); solid(c, x + 6, y + 1.4, 11, 13, 13, '#5a5f62', '#5a5f62'); bit(c, '#1b1d20', x + 13.8, y + 7, 1, 3); poly(c, '#a8872e', x + 9.6, y + 9, x + 11.4, y + 5, x + 13, y + 9); break; // pipes and a fuse box
    case 'keypad': sh(x - 4, y + 4, 8, 11); solid(c, x - 4, y + 4, 8, 11, 11, '#4a4f55', '#4a4f55'); bit(c, '#0d1210', x - 2.8, y + 5.2, 5.6, 2.2); for (let i = 0; i < 9; i++) bit(c, '#9ea2a4', x - 2.6 + (i % 3) * 2, y + 8.6 + Math.floor(i / 3) * 1.8, 1.2, 1); led(c, x + 2, y + 6.3, '#b8463c', .5); break;
    case 'cctv': sh(x - 13, y + 2, 26, 12); for (const a of [-13, .6]) screen(c, x + a + .8, y + 2.8, 11, 7.6, r * 99 + a | 0, true, '#3c4c4a'); for (const a of [-13, .6]) { bit(c, 'rgba(10,14,14,.55)', x + a + 3, y + 7, 5, 3); word(c, 'REC', x + a + 9.4, y + 4.2, 2, '#b8463c'); } bit(c, '#111316', x - 9, y + 12, 18, 1.6); break; // the guards' monitors
    case 'tag': c.globalAlpha = .5; c.lineCap = 'round'; for (const [col, lw] of [['#8b8f8a', 2.2], ['#39545e', 1]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x - 13, y + 15); c.bezierCurveTo(x - 10, y, x - 6, y + 2, x - 6, y + 14); c.bezierCurveTo(x - 2, y + 2, x + 2, y + 4, x, y + 14); c.bezierCurveTo(x + 6, y + 4, x + 10, y + 4, x + 8, y + 11); c.lineTo(x + 14, y + 8); c.stroke(); } break;
    case 'bulbs': c.strokeStyle = '#0d0e10'; c.lineWidth = .8; c.beginPath(); c.moveTo(x - 32, y + 1); c.quadraticCurveTo(x, y + 13, x + 32, y + 1); c.stroke(); for (let i = 1; i < 10; i++) { const u = i / 10, b = y + 1 + 24 * u * (1 - u); bit(c, '#17181b', x - 32 + u * 64 - .6, b, 1.2, 1.4); oval(c, i % 4 === 1 ? '#c79a55' : '#4b463c', x - 32 + u * 64, b + 2.4, 1.2, 1.4); } break;
  }
}
// ---------- what lies around the building ----------
function outside(c, map, th, PAD) {
  const O = -PAD * TILE, W = (MW + PAD * 2) * TILE, H = (MH + PAD * 2) * TILE, w = MW * TILE, h = MH * TILE; bit(c, th.out, O, O, W, H);
  if (map.theme === 'office') return officeCity(c, O, W, H);
  const field = map.theme === 'park', ap = map.theme === 'airport'; texFill(c, field ? 'grass' : 'asphalt', field ? '#2a3326' : '#26282c', field ? '#242c20' : '#212327', () => c.rect(O, O, W, H));
  if (!field) { bit(c, ap ? '#33363b' : '#3a3a3a', -26, -34, w + 52, h + 60); c.fillStyle = 'rgba(0,0,0,.3)'; for (let a = -26; a < w + 26; a += 26) c.fillRect(a, -34, .8, h + 60); for (let b = -34; b < h + 26; b += 26) c.fillRect(-26, b, w + 52, .8); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2; c.strokeRect(-26, -34, w + 52, h + 60); c.strokeStyle = LITE + '.14)'; c.lineWidth = .8; c.strokeRect(-25, -33, w + 50, h + 58); } // pavement and kerb
  c.fillStyle = ap ? 'rgba(170,142,60,.5)' : 'rgba(170,170,160,.28)'; if (!field) for (let a = O; a < O + W; a += ap ? 3 : 34) { c.fillRect(a, h + 58, ap ? 3 : 18, 1.8); c.fillRect(a, -66, ap ? 3 : 18, 1.8); }
  if (ap) for (let a = O + 20; a < O + W; a += 60) { led(c, a, h + 72, '#4a78c8', 1.2); led(c, a, -80, '#4a78c8', 1.2); }
  for (let i = 0; i < 9; i++) { const q = hsh(i, w, 3); if (!field && !ap) puddle(c, O + q * W, i % 2 ? h + 44 + hsh(i, 2) * 30 : -50 - hsh(i, 2) * 30, 9 + q * 9, i); }
  bit(c, 'rgba(0,0,0,.5)', 0, h, w + 12, 12); bit(c, 'rgba(0,0,0,.5)', w, 0, 12, h); // the building's own shadow
}
function officeCity(c, ox, W, H) { // floor 88: rooftops and streets far below
  const oy = ox; bit(c, '#0d1118', ox, oy, W, H); for (const y of [oy + 14, oy + H - 16]) { bit(c, '#171c25', ox, y - 8, W, 16); for (let i = 0; i < 46; i++) { const a = ox + hsh(i, y | 0) * W; bit(c, i % 2 ? 'rgba(216,176,108,.6)' : 'rgba(170,58,48,.6)', a, y + (i % 2 ? -4 : 3), 3.4, 1.1); } }
  for (let i = 0; i < 54; i++) { const side = i % 4, w = 40 + hsh(i, 2) * 60, h = 30 + hsh(i, 3) * 30; let x, y; if (side < 2) { x = ox + (i / 2 | 0) * 44 % W; y = side ? oy + H - h - 26 : oy + 26; } else { x = side === 2 ? ox + 4 : ox + W - 78; y = oy + 24 + ((i / 4 | 0) * 58) % (H - 60); }
    const col = ['#1c222c', '#181d26', '#20262f', '#1a2029'][i & 3]; bit(c, 'rgba(0,0,0,.6)', x + 5, y + 6, w, h); bit(c, col, x, y, w, h); c.strokeStyle = 'rgba(150,170,200,.12)'; c.lineWidth = 1; c.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); bit(c, '#10141b', x + 7, y + 7, 13, 9); bit(c, 'rgba(150,170,200,.14)', x + 7, y + 7, 13, .8); circ(c, x + w - 12, y + 12, 4); c.strokeStyle = 'rgba(150,170,200,.16)'; c.stroke();
    for (let k = 0; k < 12; k++) if (hsh(i, k, 5) < .5) bit(c, k % 4 ? 'rgba(206,168,100,.5)' : 'rgba(150,186,214,.45)', x + 5 + (k % 6) * (w - 10) / 6, y + h - 7 + (k > 5 ? 3 : 0), 1.8, 1.2); if (hsh(i, 8) > .8) led(c, x + w / 2, y + h / 2, '#a83a32', 1); }
}
const pick2 = (a, r) => a[Math.floor(r * a.length) % a.length];
