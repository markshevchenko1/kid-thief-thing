// ===== SETS: the rooms, streets and film light behind every scene around a heist =====
// Scenes work in person units: the floor is y = 0, a grown-up is 56 tall, up is negative. stage() gives the scale for a screen.
// Everything that never moves is painted once per screen size (baked), so a frame is a few drawImage calls plus the people.
const BAKED = new Map();
function baked(key, w, h, k, paint) { // w and h in screen px, k = pixels per screen px
  let v = BAKED.get(key); if (v) { BAKED.delete(key); BAKED.set(key, v); return v; }
  while (BAKED.size > 7) { const [q, old] = BAKED.entries().next().value; old.width = old.height = 0; BAKED.delete(q); } // iPad: give the memory back at once
  v = document.createElement('canvas'); v.width = Math.max(1, Math.round(w * k)); v.height = Math.max(1, Math.round(h * k)); const c = v.getContext('2d'); c.scale(v.width / w, v.height / h); c.lineJoin = c.lineCap = 'round'; paint(c); BAKED.set(key, v); return v;
}
const BK = () => Math.min(1.5, devicePixelRatio || 1);
// wide screens keep the right third free for the report sheet, tall ones the bottom half
function stage(W, H, full, zoom = 1) {
  const wide = W > H * 1.1, fy = wide ? H * .78 : H * (full ? .62 : .5), cx = wide && !full ? W * .34 : W / 2, K = Math.min((wide && !full ? W * .66 : W) / (wide ? 122 : 112), fy / 104) * zoom;
  return { W, H, wide, cx, fy, K, L: -cx / K, R: (W - cx) / K, T: -fy / K, B: (H - fy) / K, id: `${W}x${H}${full ? 'f' : ''}${zoom === 1 ? '' : zoom}` };
}
const setArt = (c, name, V, paint) => c.drawImage(baked(name + V.id, V.W, V.H, BK(), q => { q.translate(V.cx, V.fy); q.scale(V.K, V.K); paint(q, V); }), 0, 0, V.W, V.H);
const inUnits = (c, V, f) => { c.save(); c.translate(V.cx, V.fy); c.scale(V.K, V.K); f(c); c.restore(); };
const box = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const shape = (c, col, ...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); };
const softGlow = (c, x, y, r, col, a) => { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, r, col, a); c.restore(); };
const AMBER = [255, 186, 104], COLD = [120, 160, 220], P_RED = [255, 40, 48], P_BLUE = [46, 92, 255];

// ---------- actors under film light ----------
// A person is painted into their own picture a few times a second, then darkened away from the lamp and given a bright edge on the lit side.
// L: { side: -1 light from the left / 1 from the right, dark: 0..1, rim: [r,g,b], edge: 0..1, flat: colour for a pure silhouette, box: what to paint }
const FILM = new Map(), FBOX = { hw: 25, up: 74, down: 7 }; let FRIM = null;
function filmPerson(c, id, look, x, y, t, face, s, moving, L = {}, extra) {
  const b = L.box || FBOX, q0 = s * (L.px || 1), k = q0 * Math.min(devicePixelRatio || 1, 2) * (q0 > 7 ? .7 : 1), w = Math.ceil(b.hw * 2 * k), h = Math.ceil((b.up + b.down) * k), fr = Math.floor(t * (moving || look.cheer ? 24 : 10)), sig = `${fr}|${face.toFixed(2)}|${w}|${h}|${L.side}|${L.dark}|${L.ek || ''}`;
  let S = FILM.get(id); if (!S) { S = { cv: document.createElement('canvas') }; FILM.set(id, S); if (FILM.size > 9) { const q = FILM.keys().next().value; FILM.get(q).cv.width = 0; FILM.delete(q); } }
  if (S.sig !== sig || S.look !== look) {
    if (S.w !== w || S.h !== h) { S.cv.width = S.w = w; S.cv.height = S.h = h; } S.sig = sig; if (S.look !== look) { S.look = look; S.o = Object.assign({}, look, { noShadow: true }); }
    const q = S.cv.getContext('2d'), side = L.side || -1, X0 = b.hw * k; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, w, h);
    q.setTransform(k, 0, 0, k, X0, b.up * k); if (L.pose) L.pose(q, S.o, fr / 10, face); else drawPerson(q, S.o, 0, 0, fr / (moving || look.cheer ? 24 : 10), face, 1, moving, extra);
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop';
    if (L.flat) { q.fillStyle = L.flat; q.fillRect(0, 0, w, h); }
    else { const d = L.dark ?? .6, a = L.amb || '4,6,14'; q.fillStyle = lg(q, X0 + side * 13 * k, 0, X0 - side * 12 * k, 0, `rgba(${a},${d * .12})`, `rgba(${a},${d * .62})`, `rgba(${a},${d})`); q.fillRect(0, 0, w, h); q.fillStyle = lg(q, 0, (b.up - 40) * k, 0, b.up * k, `rgba(${a},0)`, `rgba(${a},${d * .7})`); q.fillRect(0, 0, w, h); }
    if (L.rim) { // the lit edge: the figure minus itself moved a little away from the lamp
      const e = (L.w || .5) * k, F = FRIM || (FRIM = document.createElement('canvas')); if (F.width < w || F.height < h) { F.width = Math.max(F.width, w); F.height = Math.max(F.height, h); } const f = F.getContext('2d'); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, F.width, F.height); f.drawImage(S.cv, 0, 0); f.globalCompositeOperation = 'source-in'; f.fillStyle = `rgb(${L.rim})`; f.fillRect(0, 0, w, h); f.globalCompositeOperation = 'destination-out'; f.drawImage(S.cv, -side * e, e * .45);
      q.globalAlpha = L.edge ?? .6; q.drawImage(F, 0, 0, w, h, 0, 0, w, h); q.globalAlpha = 1;
    }
  }
  c.drawImage(S.cv, x - b.hw * s, y - b.up * s, b.hw * 2 * s, (b.up + b.down) * s);
}
function act(c, V, id, look, x, y, t, face, s = 1, moving = false, L, extra) { // the same, but placed in units on a set, with a shadow
  if (!(L && (L.flat || L.noShade))) castDown(c, V.cx + x * V.K, V.fy + y * V.K, s * V.K, (L && L.side) || -1, .42); filmPerson(c, id, look, V.cx + x * V.K, V.fy + y * V.K, t, face, s * V.K, moving, L, extra || (look.coat ? coatTail(look, face) : undefined));
}
function coatTail(o, face) { // a long coat: covers the legs to the knee, hands in the pockets
  return c => {
    const fx = Math.cos(face), rx = -Math.sin(face), back = Math.sin(face) < -.6, col = o.jacket, w0 = Math.hypot(6.6 * rx, 4.4 * fx), w1 = Math.hypot(9.6 * rx, 6.4 * fx), cx = fx * .5, m = back ? 0 : fx * 5, tail = () => { c.beginPath(); c.moveTo(cx - w0, -31.5); c.quadraticCurveTo(cx - w1 * .92, -23, cx - w1, -12.6); c.quadraticCurveTo(cx, -10.6, cx + w1, -12.6); c.quadraticCurveTo(cx + w1 * .92, -23, cx + w0, -31.5); c.closePath(); };
    tail(); c.fillStyle = lg(c, cx - w1, 0, cx + w1, 0, shd(col, .13), col, shd(col, -.38)); c.fill(); c.save(); tail(); c.clip(); c.fillStyle = lg(c, 0, -31, 0, -11, 'rgba(0,0,0,0)', 'rgba(0,0,0,.36)'); c.fillRect(-12, -32, 24, 22); c.restore(); c.strokeStyle = INK; c.lineWidth = .6; c.beginPath(); c.moveTo(cx - w0, -31.5); c.quadraticCurveTo(cx - w1 * .92, -23, cx - w1, -12.6); c.quadraticCurveTo(cx, -10.6, cx + w1, -12.6); c.quadraticCurveTo(cx + w1 * .92, -23, cx + w0, -31.5); c.stroke();
    c.strokeStyle = shd(col, -.55); c.lineWidth = .5; c.beginPath(); c.moveTo(m, -31); c.lineTo(m * 1.15, -11.4); c.stroke(); c.lineWidth = .35; for (const d of [-.62, .55]) { c.beginPath(); c.moveTo(cx + w0 * d, -27); c.lineTo(cx + w1 * d, -12.4); c.stroke(); } if (!back) { c.lineWidth = .8; for (const d of [-1, 1]) if (Math.abs(rx) > .3) { c.beginPath(); c.moveTo(cx + d * w0 * .74, -27.4); c.lineTo(cx + d * w0 * .98, -22.6); c.stroke(); } }
    if (o.coatBelt) { c.strokeStyle = INK; c.lineWidth = 2.9; c.beginPath(); c.moveTo(cx - w0, -31.6); c.quadraticCurveTo(cx, -30.2, cx + w0, -31.6); c.stroke(); c.strokeStyle = shd(col, -.22); c.lineWidth = 2.1; c.stroke(); if (!back) { c.fillStyle = '#23211c'; c.fillRect(m - 1.3, -32.1, 2.6, 2.6); c.fillStyle = shd(col, -.22); c.fillRect(m - .7, -31.5, 1.4, 1.4); } }
  };
}
function castDown(c, x, y, s, side, a = .5) { // shadow on the floor, away from the lamp
  c.save(); c.globalAlpha = a; c.fillStyle = '#020308'; ell(c, x, y, 9 * s, 2.6 * s); c.fill(); c.globalAlpha = a * .45; c.beginPath(); c.moveTo(x - 6 * s, y); c.lineTo(x + 6 * s, y); c.lineTo(x - side * 26 * s + 5 * s, y + 9 * s); c.lineTo(x - side * 26 * s - 8 * s, y + 9 * s); c.closePath(); c.fill(); c.restore();
}
function sitPose(q, o, t, face) { // drawPerson has no chair: the upper body comes down, the legs are drawn bent
  const pants = o.pants || '#23252e', shoe = o.shoe || '#17171c', seg = (a, r1, b, r2, col) => { q.strokeStyle = INK; q.lineWidth = r1 + r2 + .9; q.beginPath(); q.moveTo(...a); q.lineTo(...b); q.stroke(); q.strokeStyle = lg(q, a[0] - r1, 0, a[0] + r1, 0, shd(col, .14), col, shd(col, -.35)); q.lineWidth = r1 + r2; q.stroke(); };
  q.lineCap = 'round'; q.save(); q.beginPath(); q.rect(-40, -80, 80, 80 - 13.4); q.clip(); drawPerson(q, o, 0, 12.6, t, face, 1, false); q.restore();
  for (const d of [-1, 1]) { const kx = d * 5.4 + Math.cos(face) * 5, ky = -9.6; seg([kx, ky], 2.7, [kx + d * .5, 1.2], 2.1, pants); seg([kx + d * .4 - .2, 2.6], 1.7, [kx + d * 1.2, 4], 1.5, shoe); seg([d * 3.4, -14.4], 3.3, [kx, ky], 2.9, pants); }
}
// ---------- type: titles, typewriter lines and subtitles ----------
function spaced(c, txt, x, y, gap, align = 0) { // canvas letter-spacing does not work in Safari; align 0 left, .5 middle, 1 right
  const L = [...txt].map(ch => c.measureText(ch).width + gap), tot = L.reduce((a, b) => a + b, -gap); c.textAlign = 'left'; let q = x - tot * align; [...txt].forEach((ch, i) => { c.fillText(ch, q, y); q += L[i]; }); return tot;
}
function filmTitle(c, txt, x, y, size, t, o = {}) { // hard white type with one thin red line, no bounce
  if (t <= 0) return; const k = easeOut(clamp(t / .45, 0, 1)), a = o.align ?? .5; c.save(); c.globalAlpha = k; c.font = `${Math.round(size)}px Anton`; c.textBaseline = 'middle'; const gap = size * (.05 + .12 * (1 - k)); c.fillStyle = 'rgba(0,0,0,.6)'; spaced(c, txt, x + size * .035, y + size * .05, gap, a); c.fillStyle = o.col || '#eceae4'; const w = spaced(c, txt, x, y, gap, a);
  const rw = w * k; c.fillStyle = o.rule || '#b3141f'; c.fillRect(x - w * a + (w - rw) * a, y + size * .68, rw, Math.max(2, size * .055)); c.restore();
}
const fitTitle = (txt, W, max) => Math.min(max, W * .9 / (txt.length * .56));
function typeLine(c, txt, x, y, size, t, o = {}) { // typed one letter at a time, with a block cursor while it runs
  const n = Math.floor(t * (o.cps || 26)); if (n <= 0) return; c.save(); c.globalAlpha = o.a ?? 1; c.font = `${Math.round(size)}px 'Special Elite', monospace`; c.textBaseline = 'middle'; c.textAlign = 'left'; const w = c.measureText(txt).width, x0 = x - w * (o.align || 0), s = txt.slice(0, n);
  if (o.plate) { c.fillStyle = o.plate; c.fillRect(x0 - size * .5, y - size * .85, (n >= txt.length ? w : c.measureText(s).width + size * .5) + size, size * 1.65); } c.fillStyle = o.col || '#dcdad2'; c.fillText(s, x0, y); if (n < txt.length || o.cur && Math.sin(t * 7) > 0) c.fillRect(x0 + c.measureText(s).width + size * .1, y - size * .42, size * .5, size * .8); c.restore();
}
function subtitle(c, V, who, txt, a = 1, vo) { // film subtitle: who speaks in small capitals, then the line. vo: whose voice says it
  if (a <= 0) return; if (vo) VOX.sub(vo, txt); const f = Math.round(clamp(V.W / 48, 14, 20)), y = V.H - Math.max(24, V.H * .075) - f * 1.2; c.save(); c.globalAlpha = Math.min(1, a); c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = `700 ${Math.round(f * .72)}px Oswald`; const nw = who ? c.measureText(who).width + f * .8 : 0; c.font = `500 ${f}px Rubik`; const tw = Math.min(c.measureText(txt).width, V.W - 40 - nw), x = (V.W - nw - tw) / 2;
  c.fillStyle = 'rgba(4,5,9,.72)'; c.fillRect(x - f * .7, y - f * .95, nw + tw + f * 1.4, f * 1.9); if (who) { c.fillStyle = '#d0a24a'; c.font = `700 ${Math.round(f * .72)}px Oswald`; c.fillText(who, x, y + 1); } c.fillStyle = '#ecebe6'; c.font = `500 ${f}px Rubik`; c.fillText(txt, x + nw, y + 1, tw); c.restore();
}
function letterbox(c, W, H, k = 1) { const h = Math.max(20, H * .065) * k; if (h > 0) { c.fillStyle = '#000'; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); } }
const vignette = (c, W, H, a = 1) => { c.save(); c.globalAlpha = a; c.drawImage(FX.vig, -W * .04, -H * .04, W * 1.08, H * 1.08); c.restore(); };
const fadeTop = (c, W, h, a) => { if (a <= 0) return; c.save(); c.globalAlpha = Math.min(1, a); c.drawImage(baked('fade', 4, 64, 1, q => { q.fillStyle = lg(q, 0, 0, 0, 64, 'rgba(3,4,9,.92)', 'rgba(3,4,9,.74)', 'rgba(3,4,9,0)'); q.fillRect(0, 0, 4, 64); }), 0, 0, W, h); c.restore(); }; // keeps a title readable
const cutBlack = (c, W, H, a) => { if (a > 0) { c.fillStyle = `rgba(0,0,0,${Math.min(1, a)})`; c.fillRect(0, 0, W, H); } };
const beacon = (t, s = 0) => Math.pow(Math.max(0, Math.sin(t * 2.6 + s)), 1.6); // a police light that turns slowly, well under one flash a second
function motes(c, t, x, y, w, h, n, col, a) { c.fillStyle = col; for (let i = 0; i < n; i++) { const q = (hsh(i, 3, 91) + t * (.012 + hsh(i, 4, 91) * .02)) % 1, X = x + ((hsh(i, 5, 91) + Math.sin(t * .3 + i) * .03) % 1) * w, s = .22 + hsh(i, 6, 91) * .3; c.globalAlpha = a * Math.sin(q * 3.1416) * (.4 + hsh(i, 7, 91) * .6); c.fillRect(X, y + h * (1 - q), s, s); } c.globalAlpha = 1; }
function rain(c, W, H, t, n, a) { c.strokeStyle = `rgba(170,190,220,${a})`; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < n; i++) { const v = 1.5 + hsh(i, 1, 55) * .8, y = ((hsh(i, 2, 55) + t * v) % 1.1) * H, x = ((hsh(i, 3, 55) * 1.2 - y / H * .06 + 1.2) % 1.2) * W, l = H * (.025 + hsh(i, 4, 55) * .03); c.moveTo(x, y); c.lineTo(x - l * .1, y + l); } c.stroke(); }

// ---------- props ----------
function grit(c, x, y, w, h, n, seed, a = .1) { for (let i = 0; i < n; i++) { const s = hsh(i, seed, 1); c.fillStyle = s > .5 ? `rgba(255,255,255,${a * .35})` : `rgba(0,0,0,${a})`; c.fillRect(x + hsh(i, seed, 2) * w, y + hsh(i, seed, 3) * h, .3 + s * 1.2, .3 + hsh(i, seed, 4) * .5); } }
function blockWall(c, x0, y0, x1, y1, bw, bh, base, seed) { box(c, x0, y0, x1 - x0, y1 - y0, base); for (let r = 0, y = y1; y > y0; y -= bh, r++) for (let i = Math.floor(x0 / bw) - 1; i * bw < x1; i++) { const X = i * bw + (r % 2) * bw / 2, h = hsh(i, r, seed); c.fillStyle = h > .5 ? `rgba(255,255,255,${(h - .5) * .05})` : `rgba(0,0,0,${(.5 - h) * .3})`; c.fillRect(X + .2, y - bh + .2, bw - .4, bh - .4); c.fillStyle = 'rgba(255,255,255,.028)'; c.fillRect(X + .2, y - bh + .2, bw - .4, .25); } }
function crate(c, x, y, w, h, col = '#4a3a28', open) { // wooden crate, y = its bottom
  box(c, x, y - h, w, h, lg(c, x, 0, x + w, 0, shd(col, .1), shd(col, -.35))); c.fillStyle = 'rgba(0,0,0,.4)'; const n = Math.max(2, Math.round(h / 4)); for (let i = 1; i < n; i++) c.fillRect(x, y - h + i * h / n, w, .35); box(c, x, y - h, 1.6, h, shd(col, .2)); box(c, x + w - 1.6, y - h, 1.6, h, shd(col, -.45)); box(c, x, y - h, w, .5, 'rgba(255,220,160,.16)'); c.fillStyle = 'rgba(0,0,0,.55)'; for (const a of [.8, w - .8]) for (const b of [1.2, h - 1.2]) c.fillRect(x + a - .2, y - h + b, .4, .4);
  if (open) { box(c, x + .8, y - h - .4, w - 1.6, 1.2, '#0c0a08'); sweets(c, x + 1.6, y - h + .4, w - 3.2, Math.round(w / 1.7), x); }
}
const SWEET_C = ['#7d3a4b', '#94753c', '#43616f', '#5c4668', '#6f4433', '#52694b'];
function sweets(c, x, y, w, n, seed) { for (let i = 0; i < n; i++) { const h = hsh(i, Math.round(seed) + 200, 12), X = x + (i + .5) / n * w, Y = y - .8 - hsh(i, Math.round(seed) + 200, 13) * 1.6, col = SWEET_C[Math.floor(h * 6)]; c.save(); c.translate(X, Y); c.rotate(h * 6); shape(c, shd(col, -.2), -2.3, -1, -1, 0, -2.3, 1); shape(c, shd(col, -.2), 2.3, -1, 1, 0, 2.3, 1); circ(c, 0, 0, 1.25); c.fillStyle = col; c.fill(); c.fillStyle = 'rgba(255,240,210,.35)'; c.fillRect(-.7, -.7, .7, .35); c.restore(); } }
function lootPiece(c, i, x, y, s) { // one stolen sweet on the table: foil and paper under a lamp, about 7 units wide
  const col = SWEET_C[(i * 5 + 1) % 6], k = i % 4; c.save(); c.translate(x, y); c.rotate((hsh(i, 4) - .5) * .5); c.scale(s, s);
  if (k === 0) { for (const d of [-1, 1]) shape(c, shd(col, d < 0 ? .1 : -.25), d * 1.6, 0, d * 3.7, -1.5, d * 3.3, 0, d * 3.8, 1.4); ell(c, 0, 0, 2, 1.6); c.fillStyle = lg(c, 0, -1.6, 0, 1.6, shd(col, .4), col, shd(col, -.45)); c.fill(); box(c, -1.1, -1, 1.3, .35, 'rgba(255,240,210,.55)'); }
  else if (k === 1) { box(c, -3.2, -1.5, 6.4, 3, lg(c, -3.2, 0, 3.2, 0, shd(col, .2), col, shd(col, -.35))); box(c, 1.7, -1.5, 1.5, 3, '#b9b4a8'); box(c, 1.7, -1.5, .35, 3, '#77736a'); box(c, -2.6, -.6, 3.4, .5, 'rgba(235,225,200,.55)'); box(c, -3.2, -1.5, 6.4, .3, 'rgba(255,240,210,.3)'); }
  else if (k === 2) { box(c, .4, -.25, 3.8, .5, '#c9c3b3'); circ(c, -1.1, 0, 1.9); c.fillStyle = lg(c, -3, -2, 1, 2, shd(col, .4), col, shd(col, -.4)); c.fill(); c.strokeStyle = 'rgba(235,225,205,.5)'; c.lineWidth = .4; c.beginPath(); c.arc(-1.1, 0, 1.1, 0, 4.4); c.stroke(); }
  else { rr(c, -2.4, -2, 4.8, 3.6, .7); c.fillStyle = lg(c, -2.4, 0, 2.4, 0, '#8d877a', '#5d594f', '#2c2a26'); c.fill(); ell(c, 0, -2, 2.4, .75); c.fillStyle = '#a29c8e'; c.fill(); box(c, -2.4, -.8, 4.8, 1.5, col); }
  c.restore();
}
function cashStack(c, x, y, n = 3, s = 1) { // banded notes, y = bottom, one bundle 5.6 wide
  for (let i = 0; i < n; i++) { const Y = y - i * 1.5 * s, X = x + (hsh(i, Math.round(x * 3), 8) - .5) * .7; box(c, X, Y - 1.4 * s, 5.6 * s, 1.4 * s, '#5f7558'); box(c, X, Y - 1.4 * s, 5.6 * s, .4 * s, '#8da082'); box(c, X, Y - .5 * s, 5.6 * s, .2 * s, 'rgba(0,0,0,.35)'); box(c, X + 2.2 * s, Y - 1.4 * s, 1.2 * s, 1.4 * s, '#b9ab86'); }
}
function duffelBag(c, x, y, s = 1, open = 0, col = '#1d2024') { // y = bottom, about 24 wide
  c.save(); c.translate(x, y); c.scale(s, s); rr(c, -12, -9.4, 24, 9.4, 3.6); fs(c, lg(c, 0, -9.4, 0, 0, shd(col, .3), col, shd(col, -.5)), '#050608', .5); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = .7; for (const a of [-6.5, 6.5]) { c.beginPath(); c.moveTo(a, -9.3); c.quadraticCurveTo(a * 1.1, -4, a, -.2); c.stroke(); } c.strokeStyle = shd(col, .22); c.lineWidth = .9; c.beginPath(); c.moveTo(-6.5, -6); c.quadraticCurveTo(-5, -14.6, 0, -14.6); c.quadraticCurveTo(5, -14.6, 6.5, -6); c.stroke();
  if (open) { ell(c, 0, -9.2, 9, 1.7); c.fillStyle = '#050507'; c.fill(); sweets(c, -7, -8.8, 14, 7, x + 3); } else { c.strokeStyle = '#7c8089'; c.lineWidth = .3; c.beginPath(); c.moveTo(-10, -8); c.lineTo(10, -8); c.stroke(); } c.restore();
}
function planBoard(c, x, y, w, h, o = {}) { // cork board: street plan, photos, notes and red string
  box(c, x - 1.2, y - 1.2, w + 2.4, h + 2.4, '#15110d'); box(c, x, y, w, h, lg(c, x, y, x + w, y + h, '#4a3a2a', '#33281d')); grit(c, x, y, w, h, 90, 71, .22);
  const pw = w * .46, ph = h * .68, px = x + w * .27, py = y + h * .12; c.save(); c.translate(px, py); c.rotate(-.015); box(c, 0, 0, pw, ph, '#1b2a3e'); c.strokeStyle = 'rgba(170,200,230,.5)'; c.lineWidth = .3; for (const [a, b, d, e] of [[.08, .1, .4, .34], [.52, .1, .4, .22], [.52, .4, .18, .48], [.08, .54, .36, .34], [.76, .4, .16, .48]]) c.strokeRect(a * pw, b * ph, d * pw, e * ph); c.setLineDash([.8, .8]); c.strokeStyle = '#c9525a'; c.beginPath(); c.moveTo(.02 * pw, .95 * ph); c.lineTo(.48 * pw, .92 * ph); c.lineTo(.48 * pw, .47 * ph); c.lineTo(.73 * pw, .36 * ph); c.lineTo(.73 * pw, .06 * ph); c.stroke(); c.setLineDash([]); c.restore();
  const pins = []; for (const [i, [a, b, ww, hh]] of [[.04, .1, .16, .34], [.07, .56, .15, .32], [.79, .08, .16, .34], [.81, .55, .14, .34]].entries()) { const X = x + a * w, Y = y + b * h, W1 = ww * w, H1 = hh * h; c.save(); c.translate(X, Y); c.rotate((hsh(i, 5, 60) - .5) * .16); box(c, .35, .45, W1, H1, 'rgba(0,0,0,.4)'); box(c, 0, 0, W1, H1, '#b9b2a0'); box(c, W1 * .1, H1 * .09, W1 * .8, H1 * .64, ['#3a4048', '#2f3a42', '#443a36', '#363842'][i]); c.fillStyle = 'rgba(8,8,12,.75)'; circ(c, W1 * .5, H1 * .34, W1 * .14); c.fill(); c.beginPath(); c.ellipse(W1 * .5, H1 * .73, W1 * .28, H1 * .24, 0, Math.PI, 0); c.fill(); if (i === 2) { c.strokeStyle = '#b3222c'; c.lineWidth = .5; circ(c, W1 * .5, H1 * .4, W1 * .36); c.stroke(); } box(c, W1 * .14, H1 * .82, W1 * .6, .35, '#4a463e'); c.restore(); pins.push([X + W1 / 2, Y + .8]); }
  c.strokeStyle = '#a3222b'; c.lineWidth = .28; c.beginPath(); c.moveTo(...pins[0]); c.lineTo(px + pw * .3, py + ph * .3); c.lineTo(...pins[2]); c.moveTo(...pins[1]); c.lineTo(px + pw * .3, py + ph * .3); c.moveTo(...pins[3]); c.lineTo(px + pw * .73, py + ph * .36); c.stroke(); for (const [a, b] of pins) { circ(c, a, b, .55); c.fillStyle = '#c23a3a'; c.fill(); }
  for (const [a, b, r, col] of [[.3, .84, -.06, '#b8a877'], [.46, .85, .05, '#a9a692'], [.63, .83, -.03, '#b8a877']]) { c.save(); c.translate(x + a * w, y + b * h); c.rotate(r); box(c, 0, 0, w * .11, h * .12, col); for (let i = 0; i < 3; i++) box(c, .5, .7 + i * h * .03, w * .11 - 1.4 - i * .6, .25, 'rgba(30,28,24,.7)'); c.restore(); } void o;
}
function hangLamp(c, x, top, y) { box(c, x - .2, top, .4, y - top, '#05060a'); shape(c, '#1f242b', x - 1.4, y - 1.6, x + 1.4, y - 1.6, x + 7.4, y + 3.4, x - 7.4, y + 3.4); shape(c, '#3a424c', x - 1.4, y - 1.6, x - .6, y - 1.6, x - 5, y + 3.4, x - 7.4, y + 3.4); ell(c, x, y + 3.4, 7.2, 1.1); c.fillStyle = '#fff0cd'; c.fill(); }
function lampCone(c, x, y, half, len, col, a) { c.save(); c.globalCompositeOperation = 'lighter'; for (const [k, m] of [[1, .45], [.72, .35], [.42, .3]]) { c.fillStyle = lg(c, 0, y, 0, y + len, `rgba(${col},${a * m})`, `rgba(${col},0)`); shape(c, c.fillStyle, x - 7 * k, y, x + 7 * k, y, x + half * k, y + len, x - half * k, y + len); } c.restore(); }
function concreteFloor(c, V, a = '#1a1e25', b = '#07080c') { box(c, V.L, 0, V.R - V.L, V.B + 1, lg(c, 0, 0, 0, Math.max(26, V.B), a, b)); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .3; for (let x = Math.ceil(V.L / 30) * 30; x < V.R; x += 30) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x * 1.9, V.B); c.stroke(); } for (let y = 9; y < V.B; y *= 2.3) { c.beginPath(); c.moveTo(V.L, y); c.lineTo(V.R, y); c.stroke(); } grit(c, V.L, 0, V.R - V.L, V.B, 220, 31, .18); box(c, V.L, -.3, V.R - V.L, 1.4, 'rgba(0,0,0,.55)'); }

// ---------- hideout: the back room of a closed sweet shop, one lamp on ----------
function paintHideout(c, V) {
  const { L, R, T } = V; blockWall(c, L, T, R, 0, 13, 6.4, '#1c2129', 21);
  c.fillStyle = lg(c, 0, T, 0, 0, 'rgba(2,3,8,.72)', 'rgba(2,3,8,.12)'); c.fillRect(L, T, R - L, -T); // the ceiling is lost in the dark
  for (let i = 0; i < 16; i++) { const x = L + hsh(i, 1, 33) * (R - L), h = 14 + hsh(i, 2, 33) * 40; c.fillStyle = lg(c, 0, T, 0, T + h, 'rgba(0,0,0,.28)', 'rgba(0,0,0,0)'); c.fillRect(x, T, 1 + hsh(i, 3, 33) * 3, h); } // damp
  softGlow(c, 0, -52, 92, AMBER, .34); softGlow(c, 0, -30, 60, AMBER, .16);
  // high window with the city behind it
  { const x = -62, y = -94, w = 27, h = 21; box(c, x - 1.4, y - 1.4, w + 2.8, h + 2.8, '#0b0d12'); box(c, x, y, w, h, lg(c, 0, y, 0, y + h, '#16233d', '#38485f')); for (let i = 0; i < 7; i++) box(c, x + i * 4, y + h - 4 - hsh(i, 9) * 9, 3.6, 14, '#0c1424'); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < 16; i++) box(c, x + hsh(i, 1, 9) * w, y + h - 1 - hsh(i, 2, 9) * 10, .5, .7, '#c8a45c'); c.restore(); c.fillStyle = '#0b0d12'; for (let i = 1; i < 4; i++) c.fillRect(x + i * w / 4 - .4, y, .8, h); c.fillRect(x, y + h / 2 - .4, w, .8); lampCone(c, x + w / 2 + 6, y + h, 34, 72, COLD, .1); }
  // pipes and a cable tray
  for (const [y, r] of [[-99, 1.5], [-95.6, .8]]) { box(c, L, y - r, R - L, r * 2, lg(c, 0, y - r, 0, y + r, '#39414b', '#0d1015')); for (let x = Math.ceil(L / 26) * 26; x < R; x += 26) box(c, x, y - r - .5, 1.4, r * 2 + 1, '#20262e'); } box(c, 33, -99, 2.4, 99, lg(c, 33, 0, 35.4, 0, '#333b45', '#0c0f14'));
  planBoard(c, -27, -91, 54, 35); softGlow(c, -2, -82, 36, AMBER, .2);
  // steel shelves with crates, sweets and cash
  { const x = 41, w = 40; for (const y of [-20, -44, -67]) { let q = x + 2; for (let i = 0; i < 3; i++) { const cw = 10 + hsh(i, y, 5) * 4, ch = 9 + hsh(i, y, 6) * 8; crate(c, q, y, cw, ch, ['#4c3b27', '#3d3d3a', '#55412a'][(i - y) % 3 | 0] || '#4c3b27', hsh(i, y, 7) > .3 && y > -60); q += cw + 1; } box(c, x, y, w, 1.6, lg(c, 0, y, 0, y + 1.6, '#4a525d', '#1a1f26')); box(c, x, y + 1.6, w, 3, 'rgba(0,0,0,.4)'); } for (const a of [x, x + w - 1.6]) box(c, a, -84, 1.6, 84, lg(c, a, 0, a + 1.6, 0, '#48505b', '#171b21')); cashStack(c, x + 3, 0, 5, 1.3); cashStack(c, x + 11, 0, 7, 1.3); cashStack(c, x + 19, 0, 4, 1.3); crate(c, x + 28, 0, 13, 13, '#4c3b27', true); }
  // crates on the left
  crate(c, -78, 0, 21, 17, '#4f3d29'); crate(c, -56, 0, 17, 14, '#443629', true); crate(c, -74, -17, 18, 14, '#46423a'); duffelBag(c, -64, -31, .85); crate(c, -96, 0, 17, 26, '#3b3428');
  concreteFloor(c, V, '#1d2128'); c.save(); c.scale(1, .24); softGlow(c, 0, 30, 70, AMBER, .3); c.restore(); for (const [x, y, w] of [[-34, 14, 13], [28, 22, 17]]) { c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, x, y, w, w * .16); c.fill(); }
  c.fillStyle = lg(c, L, 0, R, 0, 'rgba(0,0,0,.5)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.45)'); c.fillRect(L, T, R - L, V.B - T); lampCone(c, 0, -80, 46, 84, AMBER, .16); hangLamp(c, 0, T, -84);
}
function hideoutBG(c, V, t) { setArt(c, 'hide', V, paintHideout); inUnits(c, V, () => { motes(c, t, -34, -78, 68, 76, 34, '#ffe2b0', .8); softGlow(c, 0, -80, 22, AMBER, .38 + Math.sin(t * 11) * .012); }); }
function paintTable(c, w, h, top = 9) { // steel table seen slightly from above; its far edge is y = 0
  shape(c, lg(c, -w / 2, 0, w / 2, 0, '#23272e', '#4c4842', '#20242b'), -w / 2 + 5, 0, w / 2 - 5, 0, w / 2, top, -w / 2, top); box(c, -w / 2, top, w, 1.8, '#565c66'); box(c, -w / 2, top + 1.6, w, 1, '#0d0f13'); box(c, -w / 2 + 2, top + 2.6, w - 4, h, lg(c, 0, top, 0, top + h, '#0e1015', '#050609')); for (const a of [-w / 2 + 3, w / 2 - 6]) box(c, a, top + 2.6, 3, h, lg(c, a, 0, a + 3, 0, '#3a4049', '#101318')); grit(c, -w / 2 + 6, .6, w - 12, top - 1, 60, 12, .3); softGlow(c, 0, top * .4, 34, AMBER, .22);
}

// ---------- wet street at night: three strips that scroll at different speeds ----------
const ST_W = 440, SKY_W = 260; // width of one repeat, in units
function litWindows(c, x, y, w, h, cw, ch, seed, k = .22) { for (let j = 0; j * ch < h - ch * .5; j++) for (let i = 0; i * cw < w - cw * .5; i++) { const q = hsh(i, j, seed), X = x + i * cw + cw * .2, Y = y + j * ch + ch * .2; box(c, X, Y, cw * .6, ch * .6, q < k ? ['#c99a52', '#b98a4a', '#7f9bb8'][Math.floor(q / k * 3)] : '#0a0e16'); if (q < k) box(c, X, Y + ch * .36, cw * .6, ch * .24, 'rgba(0,0,0,.35)'); } }
function skyline(c, w, y, seed, tall, col, k) { for (let x = 0, i = 0; x < w; i++) { const bw = 9 + hsh(i, 1, seed) * 17, h = tall * (.3 + hsh(i, 2, seed) ** 1.4 * .7), W1 = Math.min(bw, w - x); box(c, x, y - h, W1, h, col); if (hsh(i, 3, seed) > .7) box(c, x + W1 * .5, y - h - 5, .5, 5, col); for (let a = x + 1.2; a < x + W1 - 1; a += 2.3) for (let b = y - h + 2; b < y - 1; b += 3.1) if (hsh(Math.round(a * 9), Math.round(b * 9), seed) < k) box(c, a, b, 1, 1.3, hsh(Math.round(a * 7), Math.round(b * 5), seed) > .3 ? 'rgba(222,176,104,.75)' : 'rgba(150,186,224,.7)'); x += bw + (hsh(i, 4, seed) > .8 ? 3 : 0); } }
function paintSky(c, V) { const { L, R, T } = V; box(c, L, T, R - L, V.B - T, lg(c, 0, T, 0, 0, '#04060d', '#0c1322', '#1d2433')); for (let i = 0; i < 9; i++) softGlow(c, L + hsh(i, 1, 14) * (R - L), T * (.35 + hsh(i, 2, 14) * .6), 38, [70, 84, 120], .1); softGlow(c, 0, 2, 120, [150, 104, 70], .2); }
function lampPost(c, x) { box(c, x - .7, -86, 1.4, 88, lg(c, x - .7, 0, x + .7, 0, '#454b55', '#101318')); c.strokeStyle = '#2a2f37'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, -85); c.quadraticCurveTo(x + 2, -91, x + 12, -91); c.stroke(); shape(c, '#20242b', x + 8, -93, x + 19, -92, x + 18, -89.8, x + 9, -89.8); box(c, x + 9.6, -90, 8, .8, '#ffe0a6'); softGlow(c, x + 13.6, -88, 30, [255, 170, 84], .55); lampCone(c, x + 13.6, -89, 30, 92, '255,170,84', .17); c.save(); c.translate(x + 13.6, 3); c.scale(1, .16); softGlow(c, 0, 0, 44, [255, 170, 84], .5); c.restore(); }
function shutter(c, x, w, h, col = '#2b3038') { box(c, x - 1, -h - 6, w + 2, 6, '#15181d'); box(c, x, -h, w, h, lg(c, x, 0, x + w, 0, shd(col, -.2), col, shd(col, -.4))); for (let y = -h; y < 0; y += 2.4) { box(c, x, y, w, .6, 'rgba(0,0,0,.45)'); box(c, x, y + .7, w, .3, 'rgba(255,255,255,.05)'); } }
function paintStreet(c) { // buildings, pavement and lamps of one repeat; y = 0 is the kerb line at their feet
  const wall = (x, w, h, col, seed) => { c.save(); c.beginPath(); c.rect(x, -h, w, h); c.clip(); blockWall(c, x, -h, x + w, 0, 7, 3.2, col, seed); c.restore(); box(c, x, -h - 1.6, w, 1.8, shd(col, .12)); c.fillStyle = lg(c, 0, -h, 0, 0, 'rgba(0,0,0,.62)', 'rgba(0,0,0,.18)'); c.fillRect(x, -h, w, h); };
  wall(0, 82, 96, '#2b2724', 51); litWindows(c, 5, -90, 74, 34, 12, 16, 61, .16); shutter(c, 9, 42, 38); box(c, 9, -48, 42, 5, '#1a1d22'); box(c, 59, -36, 15, 36, '#101216'); box(c, 60.4, -34, 12, 34, lg(c, 60, 0, 73, 0, '#2a2e35', '#16191e')); softGlow(c, 66, -40, 18, [255, 190, 120], .5); box(c, 64, -41.5, 5, 1.6, '#ffe3b4');
  wall(82, 74, 118, '#23272e', 52); litWindows(c, 86, -112, 68, 62, 11, 15, 62, .26); shutter(c, 88, 26, 34, '#31343a'); box(c, 120, -34, 30, 34, '#0b0d11'); box(c, 121.5, -32, 27, 25, lg(c, 121, -32, 148, -7, '#26343c', '#131a20')); softGlow(c, 134, -20, 26, [96, 176, 190], .32); box(c, 121.5, -20, 27, .5, 'rgba(0,0,0,.6)');
  { const x = 142, y = -100; box(c, x - 4, y + 4, 5, 1, '#20242b'); box(c, x - 4, y + 38, 5, 1, '#20242b'); box(c, x, y, 8, 44, '#0c0e12'); c.font = '700 6.6px Oswald'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e8806a'; [...'HOTEL'].forEach((q, i) => c.fillText(q, x + 4, y + 5 + i * 8.4)); softGlow(c, x + 4, y + 22, 30, [255, 84, 60], .5); }
  box(c, 156, -110, 38, 110, '#07090d'); for (let i = 0; i < 4; i++) { box(c, 160, -96 + i * 22, 22, .8, '#262b33'); for (let j = 0; j < 6; j++) box(c, 160 + j * 4.2, -103 + i * 22, .4, 7, '#1f242b'); c.strokeStyle = '#20252c'; c.lineWidth = .7; c.beginPath(); c.moveTo(162 + (i % 2) * 16, -96 + i * 22); c.lineTo(178 - (i % 2) * 16, -74 + i * 22); c.stroke(); } softGlow(c, 176, -30, 28, [110, 140, 180], .22); rr(c, 162, -17, 24, 17, 1); c.fillStyle = lg(c, 0, -17, 0, 0, '#2d3a38', '#10161a'); c.fill(); box(c, 161, -18.6, 26, 2.6, '#1c2526');
  wall(194, 96, 112, '#302a2a', 53); litWindows(c, 199, -106, 88, 78, 13.4, 17, 63, .3); box(c, 233, -30, 18, 30, '#0d0f13'); box(c, 235, -27, 14, 27, lg(c, 235, 0, 249, 0, '#33261d', '#1a140f')); box(c, 229, -33, 26, 3, '#191c21'); softGlow(c, 242, -34, 20, [255, 196, 128], .5); box(c, 230, -2.4, 24, 2.4, '#3a3d42');
  c.strokeStyle = 'rgba(120,132,148,.34)'; c.lineWidth = .3; c.beginPath(); for (let x = 288; x < 366; x += 3) { c.moveTo(x, 0); c.lineTo(x + 28, -34); c.moveTo(x + 28, 0); c.lineTo(x, -34); } c.save(); c.rect(0, 0, 0, 0); c.stroke(); c.restore(); for (let x = 290; x < 372; x += 20) box(c, x, -37, 1.1, 37, '#2d333b'); box(c, 290, -35, 78, .8, '#39404a'); // yard behind a fence, the city shows through
  wall(368, 72, 104, '#262a30', 54); litWindows(c, 372, -98, 64, 46, 10.6, 15, 64, .2); shutter(c, 374, 34, 36, '#2a2f2c'); box(c, 412, -36, 20, 36, '#0b0d10'); { const x = 428, y = -58; box(c, x - 5, y - 5, 11, 11, '#0c1210'); box(c, x - .9, y - 4, 2.8, 9, '#63c79a'); box(c, x - 4, y - .9, 9, 2.8, '#63c79a'); softGlow(c, x + .5, y + .5, 24, [70, 220, 150], .5); }
  box(c, 0, -.6, ST_W, 5.4, lg(c, 0, 0, 0, 5, '#262a31', '#1b1f26')); for (let x = 0; x < ST_W; x += 11) box(c, x, 0, .3, 4, 'rgba(0,0,0,.4)'); box(c, 0, 4, ST_W, 1.3, '#3a4048'); for (const x of [24, 118, 262, 356]) lampPost(c, x);
}
function streetTile(V) { return baked('street' + V.id, ST_W * V.K, 124 * V.K, BK() * .8, c => { c.scale(V.K, V.K); c.translate(0, 118); paintStreet(c); }); }
function roadTile(V) { // wet asphalt: the street again, upside down and smeared
  const h = Math.max(20, V.B) + 1; return baked('road' + V.id, ST_W * V.K, h * V.K, BK() * .7, c => {
    c.scale(V.K, V.K); box(c, 0, 0, ST_W, h, '#0b0e13'); const s = streetTile(V); c.save(); c.scale(1, -1); for (let i = 0; i < 5; i++) { c.globalAlpha = .13; c.drawImage(s, 0, 0, s.width, s.height * 118 / 124, (i - 2) * .5, -h * (1.05 + i * .06), ST_W, h * (1.05 + i * .06)); } c.restore();
    c.fillStyle = lg(c, 0, 0, 0, h, 'rgba(4,6,11,.1)', 'rgba(4,6,11,.72)'); c.fillRect(0, 0, ST_W, h); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(6,8,14,${.18 + hsh(i, 1, 15) * .3})`; ell(c, hsh(i, 2, 15) * ST_W, hsh(i, 3, 15) * h, 8 + hsh(i, 4, 15) * 20, .5 + hsh(i, 5, 15) * 1.2); c.fill(); }
    for (let x = 10; x < ST_W; x += 55) shape(c, 'rgba(196,190,170,.3)', x, h * .56, x + 24, h * .56, x + 22, h * .56 + 1.5, x - 2, h * .56 + 1.5); grit(c, 0, 0, ST_W, h, 400, 77, .2);
  });
}
function drawStreet(c, V, t, off, heat = 1) { // off = how far the camera has travelled, heat = how strong the police lights in the distance are
  setArt(c, 'sky', V, paintSky); const span = V.R - V.L, far = baked('far' + V.id, SKY_W * V.K, 100 * V.K, BK() * .7, q => { q.scale(V.K, V.K); skyline(q, SKY_W, 100, 81, 92, '#101725', .13); skyline(q, SKY_W, 100, 82, 58, '#0b101b', .2); });
  inUnits(c, V, () => {
    const tile = (img, w, y, h, o) => { for (let x = V.L - ((o % w) + w) % w; x < V.R; x += w) c.drawImage(img, x, y, w + .05, h); }; tile(far, SKY_W, -100, 100, off * .12 + 40);
    if (heat > 0) { const r = beacon(t), b = beacon(t, 3.14); softGlow(c, V.L + span * .12, -24, 74, P_RED, r * .5 * heat); softGlow(c, V.L + span * .12 + 16, -24, 74, P_BLUE, b * .6 * heat); }
    tile(streetTile(V), ST_W, -118, 124, off); tile(roadTile(V), ST_W, 5, Math.max(20, V.B) + 1, off);
    if (heat > 0) { const r = beacon(t), b = beacon(t, 3.14); softGlow(c, V.L - 6, -30, 92, P_RED, r * .34 * heat); softGlow(c, V.L + 10, -30, 92, P_BLUE, b * .42 * heat); c.save(); c.translate(V.L, 12); c.scale(1, .3); softGlow(c, 0, 0, 100, P_RED, r * .42 * heat); softGlow(c, 18, 0, 100, P_BLUE, b * .5 * heat); c.restore(); }
  });
}

// ---------- the crew's van, from the side ----------
// Facing right, y = 0 on the road, about 152 long and 66 tall. The body is a baked picture; wheels, door and lights move.
function vanBody(c) {
  const shell = () => { c.beginPath(); c.moveTo(-74, -13); c.lineTo(-75, -58); c.quadraticCurveTo(-75, -64, -69, -65); c.quadraticCurveTo(-20, -68, 20, -66); c.quadraticCurveTo(27, -65.6, 31, -61); c.lineTo(48, -40); c.lineTo(68, -34.5); c.quadraticCurveTo(75, -32, 75.6, -25); c.lineTo(76, -13); c.quadraticCurveTo(76, -9, 72, -9); c.lineTo(-71, -9); c.quadraticCurveTo(-74, -9, -74, -13); c.closePath(); };
  box(c, -66, -11, 134, 5, '#050608'); shell(); fs(c, lg(c, 0, -67, 0, -9, '#3b4049', '#23272e', '#16191e', '#0c0e12'), '#030406', .6);
  c.save(); shell(); c.clip(); box(c, -80, -66.6, 112, 1.3, 'rgba(255,196,126,.42)'); c.fillStyle = lg(c, 0, -36, 0, -30, 'rgba(255,220,170,0)', 'rgba(170,190,220,.17)', 'rgba(255,220,170,0)'); c.fillRect(-80, -37, 160, 8); box(c, -80, -24, 160, 15, 'rgba(0,0,0,.34)'); box(c, -80, -24.4, 160, .6, 'rgba(255,255,255,.08)'); grit(c, -78, -22, 156, 13, 160, 44, .3);
  c.strokeStyle = 'rgba(0,0,0,.75)'; c.lineWidth = .7; for (const p of [[12, -65, 12, -11], [-68, -60, -68, -13], [50, -39, 50, -12]]) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = .4; c.strokeRect(-64, -58, 24, 30); c.restore();
  const win = () => { c.beginPath(); c.moveTo(16, -60.5); c.lineTo(25, -60.5); c.quadraticCurveTo(28, -60, 30, -57.4); c.lineTo(42, -41.6); c.quadraticCurveTo(43, -39.6, 40.6, -39.6); c.lineTo(17, -39.6); c.quadraticCurveTo(15, -39.6, 15, -41.6); c.lineTo(15, -59); c.closePath(); }; win(); fs(c, lg(c, 15, -60, 42, -40, '#26313f', '#0b1018'), '#030406', .8);
  c.save(); win(); c.clip(); c.fillStyle = '#05070b'; ell(c, 26, -47.5, 4.2, 5.2); c.fill(); shape(c, '#05070b', 16, -38, 18, -43, 34, -43, 37, -38); c.strokeStyle = 'rgba(255,190,120,.5)'; c.lineWidth = .5; c.beginPath(); c.arc(26, -47.5, 4.7, -2.4, -.5); c.stroke(); shape(c, 'rgba(255,255,255,.07)', 31, -62, 37, -62, 22, -38, 16, -38); c.restore(); // the driver is only a shape
  c.fillStyle = '#0a0c10'; rr(c, 40, -47, 4.4, 7.6, 1.4); c.fill(); box(c, 17, -34, 5, 1.2, '#5b626c'); rr(c, 67.5, -31, 7.4, 7, 2); c.fillStyle = '#d9d2ba'; c.fill(); rr(c, -75.4, -38, 3.2, 13, 1); c.fillStyle = '#6a1016'; c.fill(); rr(c, 56, -15.5, 21, 5.6, 1.6); fs(c, lg(c, 0, -15.5, 0, -10, '#343a43', '#0c0e12')); rr(c, -78, -15.5, 14, 5.6, 1.6); c.fill();
  box(c, -58, -69.6, 66, .9, '#20242b'); for (const x of [-56, -26, 4]) box(c, x, -69.6, .9, 3, '#20242b'); box(c, -52, -71.4, 50, 1.8, '#2b3038'); for (let x = -50; x < -2; x += 5) box(c, x, -72, .7, 2.6, '#3a414b'); // roof rack and a ladder
  for (const x of [-45, 46]) { c.beginPath(); c.arc(x, -11, 14, Math.PI, 0); c.lineTo(x + 14, -8.6); c.lineTo(x - 14, -8.6); c.closePath(); c.fillStyle = '#030406'; c.fill(); }
}
function drawVanNight(c, K, o) { // c is already in units; K only picks the picture size
  const { spin = 0, door = 0, brake = 0, lights = 1, drop = 0, pitch = 0 } = o; c.save(); c.fillStyle = 'rgba(0,0,0,.6)'; ell(c, 0, 1.4, 84, 4.6); c.fill();
  c.save(); c.translate(0, drop); c.rotate(pitch); const img = baked('van' + Math.round(K * 10), 170 * K, 84 * K, BK(), q => { q.scale(K, K); q.translate(85, 78); vanBody(q); }); c.drawImage(img, -85, -78, 170, 84);
  if (door > 0) { box(c, -30, -61, 40, 49, '#07080b'); box(c, -30, -61, 40, 49, lg(c, 0, -61, 0, -12, 'rgba(255,190,110,.34)', 'rgba(120,70,30,.06)')); crate(c, -28, -12, 13, 12, '#3f3223'); duffelBag(c, -2, -12, .7); box(c, -30, -61, 40, 1, '#000'); if (o.inside) o.inside(); } // the hold
  { const x = -30 - 38 * door; box(c, -68, -37.6, 78, .5, '#050608'); rr(c, x, -62, 40, 51, 1.2); fs(c, lg(c, 0, -62, 0, -11, '#363b44', '#1d2127', '#14171c', '#0b0d11'), '#020304', door ? .9 : .6); box(c, x + 1, -61.4, 38, .5, 'rgba(255,196,126,.25)'); box(c, x + 33, -36, 3.6, 5, '#4b525c'); box(c, x + 1, -24.4, 38, .5, 'rgba(255,255,255,.07)'); }
  if (lights > 0) { softGlow(c, 74, -27.5, 15, [255, 236, 190], .95 * lights); c.save(); c.globalCompositeOperation = 'lighter'; shape(c, lg(c, 74, 0, 190, 0, `rgba(255,232,180,${.3 * lights})`, 'rgba(255,232,180,0)'), 74, -30, 190, -44, 190, 9, 74, -24); c.restore(); } softGlow(c, -74, -31.5, 9 + brake * 11, P_RED, .4 + brake * .55); c.restore();
  for (const x of [-45, 46]) { c.save(); c.translate(x, -11); circ(c, 0, 0, 11); c.fillStyle = '#0a0b0e'; c.fill(); c.strokeStyle = '#1e2228'; c.lineWidth = .8; circ(c, 0, 0, 10); c.stroke(); circ(c, 0, 0, 6.6); c.fillStyle = '#3b424c'; c.fill(); c.rotate(spin); c.fillStyle = '#12151a'; for (let i = 0; i < 6; i++) { c.rotate(1.0472); c.fillRect(2.4, -1, 3.2, 2); } circ(c, 0, 0, 1.6); c.fillStyle = '#6b737e'; c.fill(); c.restore(); } c.restore();
}

// ---------- police: the booking wall and the cell ----------
function paintBooking(c, V) {
  const { L, R, T, B } = V; box(c, L, T, R - L, B - T, lg(c, 0, T, 0, 0, '#59616b', '#7b848e')); grit(c, L, T, R - L, -T, 500, 91, .1); c.font = '700 4.4px Oswald'; c.textBaseline = 'middle'; for (let i = 0; i < 9; i++) { const y = -24 - i * 9; box(c, L, y, R - L, i % 2 ? .3 : .7, i % 2 ? 'rgba(20,24,30,.4)' : 'rgba(20,24,30,.75)'); if (!(i % 2)) { c.fillStyle = 'rgba(20,24,30,.85)'; for (const x of [-37, 37]) { c.textAlign = 'center'; box(c, x - 6, y - 7, 12, 5.6, '#99a1a9'); c.fillStyle = '#15181d'; c.fillText(120 + i * 10, x, y - 4); } } }
  box(c, L, -3, R - L, 3, '#23272d'); box(c, L, 0, R - L, B, lg(c, 0, 0, 0, B, '#2a2e35', '#0c0e12')); c.fillStyle = lg(c, L, 0, R, 0, 'rgba(4,6,12,.8)', 'rgba(4,6,12,.12)', 'rgba(4,6,12,.12)', 'rgba(4,6,12,.8)'); c.fillRect(L, T, R - L, B - T);
}
function paintCell(c, V) { // bare concrete, one barred window high up on the left, a steel bunk
  const { L, R, T, B } = V; blockWall(c, L, T, R, -6, 17, 8, '#2a3038', 41); c.fillStyle = lg(c, 0, T, 0, 0, 'rgba(2,3,8,.8)', 'rgba(2,3,8,.42)'); c.fillRect(L, T, R - L, -T); box(c, L, -44, R - L, 44, 'rgba(20,34,40,.35)'); box(c, L, -44, R - L, .5, 'rgba(0,0,0,.4)');
  box(c, L, -6, R - L, B + 6, lg(c, 0, -6, 0, B, '#232931', '#08090d')); grit(c, L, -6, R - L, B, 260, 42, .2);
  const wx = -52, wy = -94, ww = 30, wh = 24; box(c, wx - 2.4, wy - 2.4, ww + 4.8, wh + 4.8, '#12161c'); box(c, wx, wy, ww, wh, lg(c, wx, wy, wx + ww, wy + wh, '#5d7797', '#a9c0d8')); softGlow(c, wx + 15, wy + 12, 46, COLD, .5); c.fillStyle = '#0a0d12'; for (let i = 0; i < 5; i++) c.fillRect(wx + 3 + i * 6, wy, 1.7, wh); c.fillRect(wx, wy + 11, ww, 1.4);
  c.save(); c.globalCompositeOperation = 'lighter'; const g = lg(c, wx + 16, wy + 20, 34, 6, 'rgba(120,160,215,.32)', 'rgba(120,160,215,.05)'); for (let i = 0; i < 6; i++) { const a = wx + i * 6 - 1.5 + 1.8, b = a + 4.2, y0 = wy + wh, x0 = -8 + i * 11; shape(c, g, a, wy + 2, b, wy + 2, x0 + 7.4, 3, x0, 3); } for (let i = 0; i < 6; i++) { const x0 = -8 + i * 11; shape(c, 'rgba(130,170,220,.2)', x0, -5, x0 + 7.4, -5, x0 + 16, B * .62, x0 + 7, B * .62); } c.restore(); // slats of light, cut up by the bars
  box(c, 0, -17, 62, 3.4, lg(c, 0, -17, 0, -13.6, '#5a626d', '#262b33')); box(c, 0, -20.6, 62, 4, lg(c, 0, -21, 0, -16, '#555a55', '#2c302e')); box(c, 0, -13.6, 62, 13, 'rgba(0,0,0,.42)'); for (const x of [2, 57]) box(c, x, -14, 2.4, 15, '#20252c'); for (const x of [4, 52]) { c.strokeStyle = '#3a414b'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, -20); c.lineTo(x + 3, -48); c.stroke(); } // bunk on chains
  c.strokeStyle = 'rgba(200,210,220,.16)'; c.lineWidth = .4; for (let i = 0; i < 13; i++) { c.beginPath(); c.moveTo(20 + i * 1.9 + Math.floor(i / 5) * 2, -58); c.lineTo(20.4 + i * 1.9 + Math.floor(i / 5) * 2, -52); c.stroke(); } c.fillStyle = lg(c, L, 0, R, 0, 'rgba(0,0,0,.5)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.6)'); c.fillRect(L, T, R - L, B - T);
}
function cellBar(c, x, y0, y1, w = 2.5) { box(c, x - w / 2, y0, w, y1 - y0, lg(c, x - w / 2, 0, x + w / 2, 0, '#8094ab', '#2b323b', '#0b0e12', '#05070a')); }
function evidenceBag(c, x, y, s, look) { // clear bag with the mask in it and a numbered tag
  c.save(); c.translate(x, y); c.scale(s, s); rr(c, -10, -25, 20, 25, 1); c.fillStyle = 'rgba(150,175,200,.16)'; c.fill(); c.save(); c.beginPath(); c.rect(-9, -19, 18, 16.6); c.clip(); drawPerson(c, Object.assign({}, look, { noShadow: true, hat: null, cape: null, sack: false }), 0, 45, 0, Math.PI / 2, 1.08, false); c.fillStyle = 'rgba(6,9,16,.3)'; c.fillRect(-10, -20, 20, 20); c.restore();
  c.fillStyle = 'rgba(8,10,14,.85)'; c.fillRect(-9.4, -4.4, 18.8, 4); c.strokeStyle = 'rgba(210,226,245,.5)'; c.lineWidth = .5; rr(c, -10, -25, 20, 25, 1); c.stroke(); shape(c, 'rgba(235,245,255,.13)', -8, -24, -3, -24, -7, -2, -9.6, -2); box(c, -10, -25, 20, 3.4, '#a3222b'); c.fillStyle = '#e6e2d8'; c.font = '700 2.4px Oswald'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EVIDENCE', 0, -23.2); box(c, -8.6, -4, 17.2, 3.4, '#c8c1ae'); c.fillStyle = '#16181c'; c.font = "2.4px 'Special Elite'"; c.fillText('ITEM 01', 0, -2.2); c.restore();
}

// ---------- the other side: Gumdrop's office, the Council's boardroom, the airfield and a roof at first light ----------
function paintPrecinct(c, V) {
  const { L, R, T, B } = V; box(c, L, T, R - L, B - T, lg(c, L, 0, R, 0, '#12181b', '#20282a', '#101417')); grit(c, L, T, R - L, B - T, 240, 95, .12);
  { const x = -46, y = -92, w = 34, h = 48; box(c, x - 1.6, y - 1.6, w + 3.2, h + 3.2, '#090b0e'); box(c, x, y, w, h, lg(c, 0, y, 0, y + h, '#2f4258', '#8a6a44')); for (let i = 0; i < 20; i++) box(c, x, y + i * 2.4, w, 1.3, lg(c, x, 0, x + w, 0, '#15191e', '#2a2f35', '#101317')); box(c, x + 6, y, .4, h, '#0a0c0f'); box(c, x + w - 6, y, .4, h, '#0a0c0f'); softGlow(c, x + w / 2, y + h / 2, 44, [150, 160, 170], .18); }
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 11; i++) shape(c, 'rgba(210,170,110,.075)', -10, -90 + i * 5.4, 44, -74 + i * 5.4, 44, -71.6 + i * 5.4, -10, -87.6 + i * 5.4); c.restore(); // street light through the blinds
  planBoard(c, 2, -88, 44, 32); for (const [x, h] of [[-66, 50], [-84, 50]]) { box(c, x, -h, 16, h, lg(c, x, 0, x + 16, 0, '#3a423f', '#1c2220')); for (let i = 0; i < 4; i++) { box(c, x + 1, -h + 1.4 + i * 12, 14, 10.8, 'rgba(0,0,0,.24)'); box(c, x + 5.6, -h + 5 + i * 12, 4.8, 1.2, '#7b837e'); } } crate(c, -80, -50, 13, 8, '#6a5a40'); crate(c, -63, -50, 12, 10, '#5d503c');
  box(c, 52, -78, 26, 78, lg(c, 52, 0, 78, 0, '#262d2c', '#141819')); box(c, 54.5, -75, 21, 34, lg(c, 0, -75, 0, -41, '#3b4a4c', '#1c2526')); softGlow(c, 64, -58, 28, [120, 180, 170], .2);
  c.fillStyle = lg(c, 0, T, 0, B, 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.6)'); c.fillRect(L, T, R - L, B - T); softGlow(c, 30, -20, 60, AMBER, .18);
}
function paintBoardroom(c, V) { // the whole city behind glass
  const { L, R, T, B } = V; box(c, L, T, R - L, B - T, lg(c, 0, T, 0, -10, '#060812', '#131a2c', '#2a2638')); softGlow(c, 10, -26, 90, [150, 96, 70], .32); c.save(); c.translate(L, 0); skyline(c, R - L, -30, 83, 44, '#141a2a', .22); skyline(c, R - L, -18, 84, 32, '#0c111d', .34); c.restore();
  for (let x = Math.ceil(L / 25) * 25; x < R; x += 25) box(c, x - .8, T, 1.6, -T, lg(c, x - .8, 0, x + .8, 0, '#2a2f3a', '#07080c')); box(c, L, -58, R - L, .8, '#0a0c12'); for (let i = 0; i < 3; i++) shape(c, 'rgba(190,205,235,.035)', L + 20 + i * 48, T, L + 34 + i * 48, T, L + 2 + i * 48, 0, L - 12 + i * 48, 0);
  box(c, L, -19, R - L, B + 20, lg(c, 0, -19, 0, 6, '#0d0f16', '#050609')); for (const [x, s] of [[-40, 1], [-27, .96], [40, .98]]) { c.fillStyle = '#06080d'; circ(c, x, -50 * s, 4.6); c.fill(); rr(c, x - 8.4, -45 * s, 16.8, 46, 5); c.fill(); c.strokeStyle = 'rgba(140,150,190,.28)'; c.lineWidth = .4; c.beginPath(); c.arc(x, -50 * s, 4.7, -2.6, -.6); c.stroke(); } // the Council, waiting
  shape(c, lg(c, 0, -14, 0, 2, '#3a2c22', '#120d0a'), L, -10, R, -10, R, 0, L, 0); box(c, L, -10.4, R - L, .7, 'rgba(255,214,160,.3)'); c.fillStyle = lg(c, L, 0, R, 0, 'rgba(0,0,0,.55)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.55)'); c.fillRect(L, T, R - L, B - T);
}
function paintRunway(c, V) {
  const { L, R, T, B } = V; box(c, L, T, R - L, -T, lg(c, 0, T, 0, 0, '#04060d', '#0e1524', '#27303f')); c.save(); c.translate(L, 0); skyline(c, R - L, 0, 85, 18, '#0d121d', .2); c.restore(); softGlow(c, 0, -4, 130, [120, 110, 100], .16);
  shape(c, '#12161e', R - 92, 0, R - 92, -52, R - 74, -66, R + 2, -66, R + 2, 0); shape(c, '#1a1f29', R - 84, 0, R - 84, -44, R + 2, -44, R + 2, 0); box(c, R - 82, -42, 90, 42, lg(c, 0, -42, 0, 0, '#5b5648', '#8d8061')); for (let i = 0; i < 6; i++) box(c, R - 82 + i * 15, -42, .8, 42, 'rgba(0,0,0,.5)'); softGlow(c, R - 50, -18, 66, [255, 220, 160], .34);
  box(c, L, 0, R - L, B, lg(c, 0, 0, 0, B, '#1b2028', '#08090d')); grit(c, L, 0, R - L, B, 300, 97, .2); for (let i = 0; i < 9; i++) { const x = L + 10 + i * 34; box(c, x, 5, 1.4, .8, '#7fb4ff'); softGlow(c, x + .7, 5, 9, [70, 130, 255], .8); } shape(c, 'rgba(210,190,120,.32)', L, B * .6, R, B * .5, R, B * .53, L, B * .64);
  // the jet, stairs down, hold open
  c.save(); c.translate(-8, -2); shape(c, '#aab1ba', -84, -62, -70, -62, -50, -33, -76, -33); c.beginPath(); c.moveTo(-88, -33); c.quadraticCurveTo(-60, -40, -30, -41); c.lineTo(52, -41); c.quadraticCurveTo(76, -39, 86, -25); c.quadraticCurveTo(76, -17, 52, -16); c.lineTo(-34, -16); c.quadraticCurveTo(-66, -18, -88, -33); c.closePath(); fs(c, lg(c, 0, -41, 0, -16, '#d2d6da', '#8b939d', '#343a44'));
  box(c, -60, -29.6, 138, .9, '#6d1a24'); for (let i = 0; i < 9; i++) { rr(c, -28 + i * 8.6, -35, 4, 4.6, 1.5); c.fillStyle = i % 4 ? '#1a2230' : '#e2b468'; c.fill(); } shape(c, '#1a2230', 66, -36, 72, -35, 78, -29.4, 70, -30); shape(c, '#59616c', -14, -22, 18, -22, -26, -6, -46, -6); rr(c, -52, -31, 24, 9, 4); fs(c, lg(c, 0, -31, 0, -22, '#a7aeb7', '#3a414c')); for (const x of [-20, 58]) { box(c, x, -17, 1.4, 14, '#4a525d'); circ(c, x + .7, -2, 3.2); c.fillStyle = '#0a0b0f'; c.fill(); }
  shape(c, '#0b0d12', 30, -37, 39, -37, 39, -17, 30, -17); shape(c, '#353c46', 30, -17, 39, -17, 50, 1, 41, 1); for (let i = 0; i < 5; i++) box(c, 31.4 + i * 2.1, -14.6 + i * 3.4, 9, .8, '#79828e'); c.restore();
  for (const [x, w, h, o] of [[-92, 17, 14, 1], [-74, 15, 12, 0], [-88, 15, 12, 0]]) crate(c, x, x === -88 ? -14 : 1, w, h, '#4c3b27', !!o);
}
function carSide(c, x, y, s, flip) { // patrol car, parked, no markings of any real force
  c.save(); c.translate(x, y); c.scale(s * (flip ? -1 : 1), s); c.fillStyle = 'rgba(0,0,0,.6)'; ell(c, 0, .6, 50, 3); c.fill(); c.beginPath(); c.moveTo(-47, -7); c.lineTo(-47, -18); c.quadraticCurveTo(-46, -22, -34, -23); c.lineTo(-24, -34); c.quadraticCurveTo(-22, -36, -18, -36); c.lineTo(8, -36); c.quadraticCurveTo(12, -36, 15, -33); c.lineTo(25, -23.4); c.quadraticCurveTo(45, -21, 47, -15); c.lineTo(48, -7); c.closePath(); fs(c, lg(c, 0, -36, 0, -7, '#2f3540', '#14171d', '#0a0b0f'), '#030406', .6);
  c.save(); c.clip(); box(c, -20, -23, 33, 17, '#aab0b8'); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-20, -14, 33, 8); c.restore(); shape(c, '#0d131c', -30, -23.6, -21, -33.4, -6, -33.4, -6, -23.6); shape(c, '#0d131c', -4, -23.6, -4, -33.4, 8, -33.4, 21, -23.6); c.fillStyle = '#1b1f26'; c.font = '700 5px Oswald'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (flip) c.scale(-1, 1); c.fillText('POLICE', flip ? 4 : -4, -18); if (flip) c.scale(-1, 1);
  box(c, 45, -18, 3, 4, '#e6dfc6'); box(c, -47.6, -19, 2, 5, '#7a1219'); for (const a of [-30, 30]) { circ(c, a, -7, 7.6); c.fillStyle = '#08090c'; c.fill(); circ(c, a, -7, 4); c.fillStyle = '#4b535e'; c.fill(); } box(c, -12, -39, 16, 3, '#101319'); c.restore();
}
const carLights = (c, x, y, s, t, k = 1) => { const r = beacon(t), b = beacon(t, 3.14); softGlow(c, x - 8 * s, y - 38 * s, 34 * s, P_RED, r * .85 * k); softGlow(c, x + 1 * s, y - 38 * s, 34 * s, P_BLUE, b * .9 * k); };
function paintRoof(c, V) { // first light over the city
  const { L, R, T, B } = V; box(c, L, T, R - L, B - T, lg(c, 0, T, 0, -8, '#0a1020', '#1d2740', '#574a58', '#b0754f')); softGlow(c, 22, -14, 100, [255, 170, 100], .5); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(${i % 2 ? '22,28,50' : '206,140,104'},.05)`; ell(c, L + hsh(i, 1, 16) * (R - L), T * (.2 + hsh(i, 2, 16) * .5), 30 + hsh(i, 3, 16) * 46, .5 + hsh(i, 4, 16) * 3); c.fill(); }
  c.save(); c.translate(L, 0); skyline(c, R - L, 6, 86, 58, '#4a4152', .06); skyline(c, R - L, 6, 87, 40, '#2b2a3a', .16); skyline(c, R - L, 6, 88, 25, '#171826', .24); c.restore();
  c.fillStyle = '#0c0e15'; for (const x of [L + 16]) { c.beginPath(); c.moveTo(x, -46); c.lineTo(x + 12, -54); c.lineTo(x + 24, -46); c.closePath(); c.fill(); c.fillRect(x + 1.6, -46, 21, 22); for (const a of [2, 11, 20]) c.fillRect(x + a, -24, 1.4, 26); } // water tower
  box(c, L, -12, R - L, 13, lg(c, 0, -12, 0, 1, '#2a2b36', '#12131a')); box(c, L, -13, R - L, 1.5, '#5d5159'); box(c, L, 1, R - L, B, lg(c, 0, 1, 0, B, '#191a22', '#08090d')); grit(c, L, 1, R - L, B, 260, 98, .2);
}

// ---------- people who only appear in scenes, and what they say ----------
const SC_KIDS = [{ kid: true, skin: '#7a4a22', hair: '#1b120a', hs: 'short', shirt: '#6a5a34', pants: '#26303c' }, { kid: true, skin: '#d3a273', hair: '#3a2416', hs: 'pony', shirt: '#3f5a6a', pants: '#2a2630' }];
const SC_FOLK = [{ skin: '#bf8a55', hair: '#17161a', hs: 'long', jacket: '#3a4450', shirt: '#8f8a80', pants: '#1f232b' }, { skin: '#d8b090', hair: '#5a564f', hs: 'short', jacket: '#4a4032', shirt: '#7c7a74', pants: '#24262c', glasses: true }];
function sayNear(c, V, x, y, txt, a, vo) { // a line of talk beside the one who says it: a plain dark plate, no balloon
  if (a <= 0) return; if (vo) VOX.sub(vo, txt); const f = clamp(V.W / 62, 12, 17); c.save(); c.globalAlpha = Math.min(1, a); c.font = `500 ${f}px Rubik`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(txt).width + 18, X = clamp(V.cx + x * V.K, w / 2 + 6, (V.wide ? V.W * .68 : V.W) - w / 2 - 6), Y = V.fy + y * V.K; c.fillStyle = 'rgba(5,7,11,.8)'; c.fillRect(X - w / 2, Y - f, w, f * 2); c.fillStyle = '#ecebe6'; c.fillText(txt, X, Y + 1); c.restore();
}
const plainStar = (c, x, y, r, col) => { c.beginPath(); for (let j = 0; j < 10; j++) { const a = j * .6283 - 1.571, q = j % 2 ? r * .43 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); };
