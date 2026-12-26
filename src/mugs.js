// ===== GEAR: each thief's table (main menu, crew cards, saves, calling card) and the textures behind the screens =====
// There are no faces on purpose: Mark turned down every portrait. The pictures are 3D renders, stored in gear.js. tools/gear-table.frag makes them.
let GRAIN = null; // a tile of fine noise, shared by the masks and the paper, steel and concrete behind the screens
function grainTile() {
  if (GRAIN) return GRAIN; const v = GRAIN = document.createElement('canvas'); v.width = v.height = 192; const c = v.getContext('2d'), d = c.createImageData(192, 192);
  for (let i = 0; i < d.data.length; i += 4) { const n = Math.random(), k = n < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = k; d.data[i + 3] = Math.abs(n - .5) * 2 * 60; }
  c.putImageData(d, 0, 0); return v;
}
const GEAR = {}; // the pictures by thief id. They are ready a moment after the page opens
const gearReady = id => !!(GEAR[id] && GEAR[id].naturalWidth);
for (const id in GEAR_PIC) { const im = GEAR[id] = new Image(); im.onload = () => { MS.w = 0; delete cardMugs[id]; if (typeof UI !== 'undefined' && UI.cur === 'saves') UI.renderSaves(); }; }
setTimeout(() => { for (const id in GEAR) GEAR[id].src = GEAR_PIC[id]; });
const GEAR_MASK = [96, 446, 390, 390]; // where the mask lies in the picture (x, y, w, h of 800 x 1000)
function drawGear(c, id, sx, sy, sw, sh, x, y, w, h) { c.fillStyle = '#07080c'; c.fillRect(x, y, w, h); if (gearReady(id)) { c.imageSmoothingQuality = 'high'; c.drawImage(GEAR[id], sx, sy, sw, sh, x, y, w, h); } }
const maskName = ch => (MASKS[ch.look.mask] || { name: 'Balaclava' }).name;

// ===== pictures the screens share: cash, candy and the paper, cork and steel behind them =====
const mkCv = (w, h) => { const v = document.createElement('canvas'); v.width = Math.max(1, Math.round(w)); v.height = Math.max(1, Math.round(h)); return v; };
const CASH_ICON = (() => { // the cash mark: a banded stack of notes
  const v = mkCv(72, 72), c = v.getContext('2d'); c.lineJoin = 'round'; const P = (d, col) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); c.strokeStyle = '#11150f'; c.lineWidth = 1.6; c.stroke(p); };
  for (let i = 0; i < 4; i++) { const y = 52 - i * 8; P(`M5 ${y - 9}V${y - 2}L31 ${y + 12}L67 ${y - 7}V${y - 14}Z`, i % 2 ? '#6d7d5c' : '#7d8f69'); P(`M5 ${y - 9}L41 ${y - 27}L67 ${y - 14}L31 ${y + 5}Z`, '#a3b48c'); }
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#e6d9b8'; c.fill(new Path2D('M17 13L51-5L60 0L26 18V52L17 47Z')); c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#4f5f42'; c.lineWidth = 1.4; c.stroke(new Path2D('M12 19L39 5M33 27L60 13')); return v.toDataURL(); })();
const TAKE_ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ebe5d8' stroke-width='1.7' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='4.6'/%3E%3Cpath d='M7.6 10.6 2.5 7.5v9l5.1-3.1M16.4 10.6l5.1-3.1v9l-5.1-3.1M10 9.5c1.800.6 3.600 2.800 4 5'/%3E%3C/svg%3E"; // what the kids carry
// paper, cork, steel and grain behind the screens: painted once at start-up and handed to the CSS as pictures
function bakeTextures() {
  const set = (n, v, q) => document.documentElement.style.setProperty(n, `url(${v.toDataURL(q ? 'image/jpeg' : 'image/png', q)})`), noise = (c, w, h, a) => { c.save(); c.globalAlpha = a; c.fillStyle = c.createPattern(grainTile(), 'repeat'); c.fillRect(0, 0, w, h); c.restore(); };
  { const v = mkCv(192, 192); noise(v.getContext('2d'), 192, 192, .16); set('--grain', v); }
  { const v = mkCv(560, 560), c = v.getContext('2d'); c.fillStyle = '#d3cab6'; c.fillRect(0, 0, 560, 560); // worn paper: stains, fibres, two folds
    for (let i = 0; i < 34; i++) { const x = hsh(i, 1) * 560, y = hsh(i, 2) * 560, r = 30 + hsh(i, 3) * 120; for (const ox of [-560, 0, 560]) for (const oy of [-560, 0, 560]) { const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r), k = i % 3 ? '96,74,40' : '255,250,235'; g.addColorStop(0, `rgba(${k},.1)`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
    for (let i = 0; i < 260; i++) { const x = hsh(i, 5) * 560, y = hsh(i, 6) * 560, a = hsh(i, 7) * 6.283, l = 3 + hsh(i, 8) * 9; c.strokeStyle = i % 2 ? '#5b48291f' : '#fffaee40'; c.lineWidth = .7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + .6) * l * 1.6, y + Math.sin(a + .6) * l * 1.6); c.stroke(); }
    for (const q of [187, 412]) { c.fillStyle = '#3d2f180f'; c.fillRect(0, q, 560, 3); c.fillStyle = '#fffaee38'; c.fillRect(0, q + 3, 560, 1.4); } noise(c, 560, 560, .22); set('--paper', v, .82); }
  { const v = mkCv(384, 384), c = v.getContext('2d'); c.fillStyle = '#1b1715'; c.fillRect(0, 0, 384, 384); for (let i = 0; i < 7000; i++) { const x = hsh(i, 11) * 384, y = hsh(i, 12) * 384, r = .4 + hsh(i, 13) ** 3 * 1.7, k = hsh(i, 14); c.fillStyle = k < .5 ? '#0e0c0a' : k < .85 ? '#28211b' : '#352b23'; c.globalAlpha = .4 + k * .35; ell(c, x, y, r * 1.4, r); c.fill(); } c.globalAlpha = 1; noise(c, 384, 384, .2); set('--cork', v, .8); }
  { const v = mkCv(384, 256), c = v.getContext('2d'); for (let i = 0; i < 420; i++) { const y = hsh(i, 21) * 256, x = hsh(i, 22) * 384, w = 40 + hsh(i, 23) * 240, k = hsh(i, 24); c.fillStyle = k < .5 ? `rgba(0,0,0,${.03 + k * .1})` : `rgba(255,255,255,${.008 + (k - .5) * .03})`; for (const o of [0, -384]) c.fillRect(x + o, y, w, .6 + k); } for (let i = 0; i < 14; i++) { c.strokeStyle = i % 3 ? '#00000040' : '#ffffff12'; c.lineWidth = .8; const x = hsh(i, 31) * 340, y = hsh(i, 32) * 220; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8 + hsh(i, 33) * 40, y + hsh(i, 34) * 26 - 8); c.stroke(); } noise(c, 384, 256, .1); set('--plate', v); } // brushed steel, see-through
}
