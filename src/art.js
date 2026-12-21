// ===== ART =====
const TILE = 32, MW = 26, MH = 17, OL = '#2a1620';
const hsh = (x, y, k = 0) => { let n = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
const ell = (c, x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, Math.PI * 2); };
function fs(c, fill, stroke, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } }
function shade(hex, f) { let n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; const m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1); }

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

// ---------- PEOPLE ----------
// o: {skin, hair, hs (hair style), shirt, pants, hat, hatC, acc:[...], cape}
function drawPerson(c, o, x, y, t, face, s = 1, moving = false, extra) {
  const fx = Math.cos(face), fy = Math.sin(face), back = fy < -0.6, side = Math.abs(fx) > .45;
  const fl = fx < 0 ? -1 : 1;
  const ph = t * (o.fast ? 16 : 12);
  const bob = moving ? Math.abs(Math.sin(ph)) * 1.6 : Math.sin(t * 2.4) * .5;
  const st = moving ? Math.sin(ph) : 0;
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  if (o.ghost) c.globalAlpha *= .75;
  const fat = o.body === 'fat' || o.body === 'fatty', skinny = o.body === 'skinny';
  const bw = fat ? 1.85 : skinny ? .55 : 1, tall = skinny ? 6 : fat ? -1.5 : 0;
  if (!o.noShadow) { ell(c, 0, 0, 10 * (fat ? 1.6 : 1), 3.8); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill(); }
  c.translate(0, -bob);
  if (moving) c.rotate(st * (fat ? .09 : .05)); // little waddle
  const lw = 1.7;
  // cape / back items
  if (o.cape) { c.beginPath(); c.moveTo(-7, -17 - tall); c.quadraticCurveTo(-11 - st * 2, -2, -8, 0); c.lineTo(8, 0); c.quadraticCurveTo(11 + st * 2, -2, 7, -17 - tall); c.closePath(); fs(c, o.cape, OL, lw); }
  if (o.sack && !back) { circ(c, -fl * 10, -12 - tall + st, 7); fs(c, '#c9a36a', OL, lw); c.fillStyle = '#ffd21f'; c.font = 'bold 8px Anton'; c.textAlign = 'center'; c.fillText('$', -fl * 10, -9.5 - tall + st); }
  // legs: R6-style pendulum swing from the hips
  const legL = 8 + tall, lgx = fat ? 5.2 : skinny ? 2.1 : 3.4, legW = skinny ? 3 : fat ? 5.4 : 4.6;
  const swing = moving ? Math.sin(ph) * (o.skates ? .45 : .8) : 0;
  for (const d of [-1, 1]) {
    c.save(); c.translate(d * lgx, -legL);
    let ls = 1;
    if (side) c.rotate(swing * d * -fl); else { ls = 1 - Math.max(0, d * Math.sin(ph)) * (moving ? .28 : 0); }
    const L = legL * ls;
    rr(c, -legW / 2, -1, legW, L + 1, 1.6); fs(c, o.pants || '#334', OL, lw);
    if (o.skates) { rr(c, -3 + fl, L - 2, 6.5, 3, 1.5); fs(c, '#ff3d55', OL, 1.2); }
    else { rr(c, -legW / 2 - .6 + (side ? fl * 1.2 : 0), L - 2.6, legW + 1.2 + (side ? 1.2 : 0), 3.4, 1.6); fs(c, o.shoe || '#222', OL, 1.2); }
    c.restore();
  }
  c.translate(0, -tall);
  // body with a bit of squash and stretch
  c.save(); const sq = moving ? Math.abs(Math.sin(ph)) * .05 : 0; c.translate(0, -8); c.scale(1 + sq, 1 - sq); c.translate(0, 8);
  if (fat) { rr(c, -7.5 * bw, -19, 15 * bw, 14, 8); fs(c, o.shirt, OL, lw); }
  else { rr(c, -7.5 * bw, -18, 15 * bw, 12, skinny ? 3 : 5); fs(c, o.shirt, OL, lw); }
  if (o.stripe) { c.save(); rr(c, -7.5 * bw, -18, 15 * bw, 12, 5); c.clip(); c.fillStyle = o.stripe; for (let i = -16; i < -6; i += 4) c.fillRect(-8 * bw, i, 16 * bw, 2); c.restore(); rr(c, -7.5 * bw, -18, 15 * bw, 12, 5); fs(c, null, OL, lw); }
  if (fat && !back) { const jig = moving ? Math.sin(ph * 2) * .9 : Math.sin(t * 3) * .3; ell(c, 0, -10.5, 8.6, 6 + jig); fs(c, shade(o.shirt, .14), OL, 1.4); c.fillStyle = OL; circ(c, 0, -10 + jig * .5, .9); c.fill(); }
  if (o.badge && !back) { c.fillStyle = '#ffd21f'; const bx = fat ? -8 : -3.5 * Math.max(.7, bw); c.beginPath(); c.moveTo(bx, -15); c.lineTo(bx + 2, -13); c.lineTo(bx, -11); c.lineTo(bx - 2, -13); c.fill(); }
  if (o.belt) { c.fillStyle = '#1b1b1b'; c.fillRect(-7.4 * bw, fat ? -7 : -8.6, 14.8 * bw, 2); if (fat) { c.fillStyle = '#ffd21f'; c.fillRect(-1.5, -7.3, 3, 2.6); } }
  if (o.vest && !back) { c.fillStyle = o.vest; c.fillRect(-7 * bw, -17, 4 * Math.min(1.3, bw), 9); c.fillRect(7 * bw - 4 * Math.min(1.3, bw), -17, 4 * Math.min(1.3, bw), 9); }
  // arms: blocky R6 arms swinging from the shoulder, opposite to the legs
  const sx0 = 7.5 * bw - 1.4;
  for (const d of [-1, 1]) {
    c.save(); c.translate(d * sx0, -16.5);
    if (o.cheer) c.rotate(-d * (Math.PI - .55 + Math.sin(t * 14 + d) * .18)); // arms up, celebrating
    else if (o.cuffed) c.rotate(side ? fl * .55 : d * .5); // wrists cuffed together (behind in side view, in front otherwise)
    else if (side) c.rotate(swing * d * fl * 1.1 + (fat ? d * .25 : 0));
    else { c.rotate(d * (fat ? .45 : .14) + (moving ? 0 : Math.sin(t * 2.4) * .03 * d)); c.scale(1, 1 + (moving ? d * Math.sin(ph) * .2 : 0)); }
    const aw = skinny ? 2.8 : 3.8, al = skinny ? 8.5 : 7.5;
    rr(c, -aw / 2, -1, aw, al, 1.6); fs(c, o.shirt, OL, 1.4);
    circ(c, 0, al + .6, 2.6); fs(c, o.glove || o.skin, OL, 1.3);
    if (o.cuffed) { c.lineWidth = 2.6; c.strokeStyle = OL; circ(c, 0, al - .6, 3); c.stroke(); c.lineWidth = 1.3; c.strokeStyle = '#dfe6ee'; c.stroke(); }
    c.restore();
  }
  if (o.cuffed && !side) { const al = skinny ? 7.9 : 6.9, sw = Math.max(1, sx0 - al * Math.sin(.5)), cy = -16.5 + al * Math.cos(.5); c.strokeStyle = '#9aa4b0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-sw, cy); c.quadraticCurveTo(0, cy + 2, sw, cy); c.stroke(); }
  c.restore();
  // head
  const hy0 = -26, HR = 10.4;
  if (o.hs === 'long' || o.hs === 'pig' || o.hs === 'twin') { // back hair
    if (o.hs === 'long') { rr(c, -10.5, hy0 - 4, 21, 16, 7); fs(c, o.hair, OL, lw); }
    if (o.hs === 'twin') for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 8, hy0 - 6); c.quadraticCurveTo(d * 19, hy0 + 2 + Math.sin(t * 6 + d) * 2, d * 13, hy0 + 18); c.quadraticCurveTo(d * 11, hy0 + 6, d * 7, hy0); c.closePath(); fs(c, o.hair, OL, lw); }
  }
  circ(c, 0, hy0, HR); fs(c, o.skin, OL, lw);
  if (o.hs === 'pig') for (const d of [-1, 1]) { circ(c, d * 10.5, hy0 + 1, 4); fs(c, o.hair, OL, lw); }
  // hair top
  c.save(); circ(c, 0, hy0, HR); c.clip();
  if (o.hs !== 'bald') {
    c.fillStyle = o.hair; c.beginPath();
    if (back) c.rect(-12, hy0 - 12, 24, 24);
    else { c.moveTo(-12, hy0 + 1); c.quadraticCurveTo(-6 + fx * 3, hy0 - 4, fx * 3, hy0 - 3); c.quadraticCurveTo(6 + fx * 3, hy0 - 4, 12, hy0 + 1); c.lineTo(12, hy0 - 12); c.lineTo(-12, hy0 - 12); }
    c.fill();
  }
  c.restore();
  if (o.hs === 'spiky') { c.fillStyle = o.hair; c.beginPath(); for (let i = -3; i <= 3; i++) { c.moveTo(i * 2.6 - 2, hy0 - 7); c.lineTo(i * 2.6, hy0 - 12 - (i % 2 ? 1 : 3)); c.lineTo(i * 2.6 + 2, hy0 - 7); } c.fill(); }
  if (o.hs === 'bun') { circ(c, 0, hy0 - 10, 4); fs(c, o.hair, OL, lw); }
  circ(c, 0, hy0, HR); fs(c, null, OL, lw);
  // face
  if (!back) {
    const ex = side ? fx * 3.4 : 0, ey = hy0 + 2 + fy * 1.2;
    const eyes = side ? [ex - 2.6 * fl + fl * 1, ex + 3 * fl] : [-3.4, 3.4];
    if (o.cry) {
      c.strokeStyle = OL; c.lineWidth = 1.6;
      for (const e of eyes) { c.beginPath(); c.moveTo(e - 2, ey - 1); c.lineTo(e, ey + .5); c.lineTo(e + 2, ey - 1); c.stroke(); }
      c.beginPath(); c.ellipse(ex, ey + 5, 2.6, 2.2 + Math.abs(Math.sin(t * 9)), 0, 0, Math.PI * 2); fs(c, '#5a1a2a');
    } else if (o.mask) {
      c.beginPath(); c.moveTo(ex - 8, ey - 3); c.quadraticCurveTo(ex, ey - 5, ex + 8, ey - 3); c.lineTo(ex + 7, ey + 2.5); c.quadraticCurveTo(ex, ey + .5, ex - 7, ey + 2.5); c.closePath(); fs(c, o.mask, OL, 1);
      for (const e of eyes) { ell(c, e, ey - .3, 1.7, 1.5); c.fillStyle = '#fff'; c.fill(); }
    } else {
      const blink = Math.sin(t * .7 + (x + y) * .13) > .985;
      for (const e of eyes) {
        if (blink) { c.strokeStyle = OL; c.lineWidth = 1.3; c.beginPath(); c.moveTo(e - 1.8, ey); c.lineTo(e + 1.8, ey); c.stroke(); continue; }
        if (o.sparkle) { ell(c, e, ey, 2.4, 3.2); c.fillStyle = OL; c.fill(); ell(c, e, ey + .6, 1.8, 2.3); c.fillStyle = o.iris || '#7b5cff'; c.fill(); c.fillStyle = '#fff'; circ(c, e - .7, ey - 1.2, .9); c.fill(); circ(c, e + .8, ey + 1.2, .45); c.fill(); c.strokeStyle = OL; c.lineWidth = 1; c.beginPath(); c.moveTo(e - 2.4, ey - 2.6); c.lineTo(e - 3.4, ey - 3.6); c.stroke(); }
        else { ell(c, e, ey, 1.75, 2.35); c.fillStyle = OL; c.fill(); c.fillStyle = '#fff'; circ(c, e - .55, ey - .9, .75); c.fill(); circ(c, e + .5, ey + .7, .35); c.fill(); }
      }
    }
    if (o.shades) { c.fillStyle = '#111'; for (const e of eyes) { rr(c, e - 2.6, ey - 2, 5.2, 3.6, 1.2); c.fill(); } c.fillRect(eyes[0], ey - 1.4, eyes[1] - eyes[0], 1); }
    if (o.glasses) { c.strokeStyle = OL; c.lineWidth = 1.2; for (const e of eyes) { circ(c, e, ey, 2.7); c.stroke(); } }
    if (o.monocle) { c.strokeStyle = '#ffd21f'; c.lineWidth = 1.3; circ(c, eyes[1], ey, 3); c.stroke(); }
    if (!o.cry) { c.fillStyle = '#ff8a9a66'; ell(c, ex - 5.5, ey + 3.4, 2, 1.2); c.fill(); ell(c, ex + 5.5, ey + 3.4, 2, 1.2); c.fill(); }
    if (o.stache) { c.fillStyle = o.hair === '#e8e8e8' ? '#ccc' : '#3b2416'; c.beginPath(); c.ellipse(ex - 2, ey + 4.8, 2.6, 1.3, .3, 0, 7); c.ellipse(ex + 2, ey + 4.8, 2.6, 1.3, -.3, 0, 7); c.fill(); }
    else if (!o.cry) { c.strokeStyle = OL; c.lineWidth = 1.2; c.beginPath(); c.arc(ex, ey + 3.6, 1.8, .2, Math.PI - .2); c.stroke(); }
  }
  // hats
  const h = o.hat;
  if (h === 'police' || h === 'cap2') {
    c.beginPath(); c.ellipse(0, hy0 - 6, 10.6, 5.6, 0, Math.PI, 0); c.lineTo(10.6, hy0 - 4); c.lineTo(-10.6, hy0 - 4); c.closePath(); fs(c, o.hatC || '#1d2b5c', OL, lw);
    if (!back) { c.beginPath(); c.ellipse(fx * 4, hy0 - 3.2, 9, 2.6, 0, 0, Math.PI); fs(c, '#111', OL, 1.2); if (h === 'police') { c.fillStyle = '#ffd21f'; circ(c, fx * 3, hy0 - 8, 2); c.fill(); } }
  } else if (h === 'beanie') {
    c.beginPath(); c.arc(0, hy0 - 2, 10.2, Math.PI, 0); c.closePath(); fs(c, o.hatC || '#1a1a1a', OL, lw);
    rr(c, -10.4, hy0 - 4.5, 20.8, 4, 2); fs(c, shade(o.hatC || '#1a1a1a', .15), OL, 1.2);
    circ(c, 0, hy0 - 12.5, 2.4); fs(c, o.pom || '#e3001b', OL, 1);
  } else if (h === 'ranger') {
    ell(c, 0, hy0 - 6, 15, 4.5); fs(c, '#b8935a', OL, lw); c.beginPath(); c.ellipse(0, hy0 - 8, 7, 6, 0, Math.PI, 0); fs(c, '#c9a46a', OL, lw);
  } else if (h === 'visor') {
    if (!back) { c.beginPath(); c.ellipse(fx * 4, hy0 - 5, 10, 3, 0, 0, Math.PI); fs(c, '#fff', OL, 1.2); }
    c.fillStyle = '#fff'; c.fillRect(-9.5, hy0 - 7, 19, 2.4);
  } else if (h === 'helmet') {
    c.beginPath(); c.arc(0, hy0 - 1, 10.8, Math.PI * 1.02, -.02); c.closePath(); fs(c, o.hatC || '#29b6f6', OL, lw);
    c.fillStyle = '#fff'; c.fillRect(-1.2, hy0 - 11, 2.4, 9);
  } else if (h === 'tophat') {
    ell(c, 0, hy0 - 7, 13, 3.6); fs(c, '#1a1a1a', OL, lw); rr(c, -7, hy0 - 22, 14, 15, 2); fs(c, '#1a1a1a', OL, lw); c.fillStyle = '#e3001b'; c.fillRect(-7, hy0 - 11, 14, 3);
  } else if (h === 'hood') {
    c.save(); circ(c, 0, hy0, 10.6); c.clip(); c.fillStyle = o.hatC || '#222';
    c.fillRect(-12, hy0 - 12, 24, 24); c.globalCompositeOperation = 'destination-out';
    if (!back) { const ex = side ? fx * 3.4 : 0; rr(c, ex - 7.5, hy0 - 1, 15, 5.6, 2.6); c.fill(); }
    c.restore(); circ(c, 0, hy0, 10.6); fs(c, null, OL, lw);
    if (!back) { const ex = side ? fx * 3.4 : 0; const eyes = side ? [ex - 1.6 * fl, ex + 3 * fl] : [-3.4, 3.4]; for (const e of eyes) { ell(c, e, hy0 + 1.8, 1.4, 1.8); c.fillStyle = OL; c.fill(); } }
    if (o.ears) for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 4, hy0 - 8); c.lineTo(d * 10, hy0 - 15); c.lineTo(d * 9, hy0 - 6); fs(c, o.hatC, OL, 1.3); }
  } else if (h === 'cap') {
    c.beginPath(); c.arc(0, hy0 - 2, 10, Math.PI, 0); c.closePath(); fs(c, o.hatC || '#e3001b', OL, lw);
    if (!back) { c.beginPath(); c.ellipse(fx * 6, hy0 - 3, 8, 2.8, 0, 0, Math.PI); fs(c, shade(o.hatC || '#e3001b', -.25), OL, 1.2); }
  } else if (h === 'bow') {
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, hy0 - 9); c.lineTo(d * 7, hy0 - 14); c.lineTo(d * 7, hy0 - 5); c.closePath(); fs(c, o.hatC || '#ff4f8b', OL, 1.2); }
    circ(c, 0, hy0 - 9, 2); fs(c, o.hatC || '#ff4f8b', OL, 1);
  }
  else if (h === 'chicken') {
    for (let i = -1; i <= 1; i++) { circ(c, i * 3.2, hy0 - HR - 1 - (i === 0 ? 1.5 : 0), 3); fs(c, '#e53935', OL, 1.2); }
    if (!back) { const bx = side ? fx * 6 : 0; c.beginPath(); c.moveTo(bx - 3, hy0 + 3); c.lineTo(bx + 3, hy0 + 3); c.lineTo(bx + fl * (side ? 4 : 0), hy0 + 7); c.closePath(); fs(c, '#ffb300', OL, 1.2); ell(c, bx, hy0 + 8.5, 1.6, 2.2); fs(c, '#e53935', OL, 1); }
  } else if (h === 'kitty' || h === 'bunny') {
    for (const d of [-1, 1]) {
      c.beginPath(); if (h === 'kitty') { c.moveTo(d * 3, hy0 - 8); c.lineTo(d * 9, hy0 - 15); c.lineTo(d * 9.5, hy0 - 5); } else { c.ellipse(d * 4.5, hy0 - 16, 2.8, 8, d * .2, 0, 7); }
      c.closePath(); fs(c, o.hatC || o.skin, OL, 1.4);
      c.beginPath(); if (h === 'kitty') { c.moveTo(d * 5, hy0 - 8.5); c.lineTo(d * 8.4, hy0 - 12.5); c.lineTo(d * 8.6, hy0 - 7); } else c.ellipse(d * 4.5, hy0 - 16, 1.3, 5.8, d * .2, 0, 7); c.closePath(); c.fillStyle = '#ff9fbf'; c.fill();
    }
    if (h === 'kitty' && !back) { const ex = side ? fx * 3.4 : 0; c.fillStyle = '#ff6f91'; c.beginPath(); c.moveTo(ex - 1.2, hy0 + 4.2); c.lineTo(ex + 1.2, hy0 + 4.2); c.lineTo(ex, hy0 + 5.6); c.fill(); c.strokeStyle = OL; c.lineWidth = .8; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(ex + d * 3, hy0 + 5); c.lineTo(ex + d * 9, hy0 + 4); c.moveTo(ex + d * 3, hy0 + 6); c.lineTo(ex + d * 9, hy0 + 7); c.stroke(); } }
    if (o.minicap) { c.save(); c.translate(0, hy0 - 9); c.rotate(-.25); rr(c, -6, -3, 12, 5, 2); fs(c, '#1d2b5c', OL, 1.2); c.fillStyle = '#ffd21f'; circ(c, 0, -.5, 1.3); c.fill(); c.restore(); }
  } else if (h === 'frog') {
    for (const d of [-1, 1]) { circ(c, d * 5, hy0 - 9, 4.2); fs(c, o.skin, OL, 1.4); circ(c, d * 5, hy0 - 9.4, 2.6); c.fillStyle = '#fff'; c.fill(); circ(c, d * 5 + fx, hy0 - 9.2, 1.4); c.fillStyle = OL; c.fill(); }
    if (!back) { c.strokeStyle = OL; c.lineWidth = 1.2; c.beginPath(); c.arc(side ? fx * 3 : 0, hy0 + 2, 5, .3, Math.PI - .3); c.stroke(); }
  } else if (h === 'dino') {
    c.save(); circ(c, 0, hy0, HR + .8); c.clip(); c.fillStyle = o.hatC || '#43a047'; c.fillRect(-14, hy0 - 14, 28, back ? 28 : 9); c.restore();
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 3.6 - 2.4, hy0 - HR + 1.5); c.lineTo(i * 3.6, hy0 - HR - 4 + Math.abs(i)); c.lineTo(i * 3.6 + 2.4, hy0 - HR + 1.5); c.closePath(); fs(c, '#ffd21f', OL, 1); }
    circ(c, 0, hy0, HR + .8); fs(c, null, OL, 1.4);
  } else if (h === 'animecap') {
    c.save(); c.translate(fx * 2, hy0 - 8); c.rotate(-.3); c.beginPath(); c.ellipse(0, 0, 7.5, 4, 0, Math.PI, 0); c.closePath(); fs(c, '#1d2b5c', OL, 1.3); c.fillStyle = '#ffd21f'; circ(c, 0, -2, 1.4); c.fill(); c.restore();
    for (const d of [-1, 1]) { c.save(); c.translate(d * 9, hy0 - 8); c.rotate(d * .4); c.beginPath(); c.moveTo(0, 0); c.lineTo(d * 4, -3); c.lineTo(d * 4, 3); c.closePath(); fs(c, '#ff4f8b', OL, 1); c.restore(); }
  }
  if (extra) extra(c, fl, back, st);
  c.restore();
}

// ---------- THEMES ----------
const THEMES = {
  park:   { floor: ['grass', '#86cf5e', '#77c052'], alt: ['sand', '#f1d48f', '#e6c477'], wall: ['hedge', '#3d9142', '#2a6a31'], T: 'tree', t: 'bench', H: 'bush', W: 'pond', out: '#4e9a48', guard: { name: 'Park Ranger', shirt: '#6f8f3f', pants: '#5a4630', hat: 'ranger' } },
  school: { floor: ['wood', '#dca870', '#cf9a61'], alt: ['rug', '#4f7bd1', '#3d65b5'], wall: ['plaster', '#f3e7c9', '#b99f74'], T: 'shelf', t: 'sdesk', H: 'locker', out: '#30303f', guard: { name: 'Teacher', shirt: '#a0526d', pants: '#3b3b55', hs: 'bun', glasses: true } },
  pool:   { floor: ['tile', '#eef7f9', '#dbeef3'], alt: ['tile', '#ffe08a', '#f5d06c'], wall: ['tilewall', '#57b5d8', '#3887a8'], T: 'tower', t: 'lounge', H: 'cabin', W: 'pool', out: '#6cc4e0', guard: { name: 'Lifeguard', shirt: '#e53935', pants: '#e53935', hat: 'visor', shades: true } },
  mall:   { floor: ['marble', '#f1ece6', '#e3dcd4'], alt: ['tile', '#d9cfe6', '#cbbfdb'], wall: ['plain', '#c3b2d6', '#8f78aa'], T: 'kiosk', t: 'planter', H: 'trash', W: 'fountain', out: '#2c2238', guard: { name: 'Mall Cop', shirt: '#56606e', pants: '#2b2f36', hat: 'cap2', hatC: '#2b2f36', stache: true } },
  market: { floor: ['tile', '#f6f6f1', '#e9e9e1'], alt: ['tile', '#cfe9d6', '#bfdec8'], wall: ['plain', '#9bd3a7', '#5c9f6c'], T: 'grocery', t: 'cart', H: 'box', out: '#264d33', guard: { name: 'Store Manager', shirt: '#2a9d5c', pants: '#333', hs: 'short', vest: '#f6c945' } },
  library:{ floor: ['carpet', '#8a3f45', '#7c3840'], alt: ['wood', '#c99a66', '#bb8c58'], wall: ['woodwall', '#8b5a35', '#5c3a20'], T: 'books', t: 'table', H: 'bookcart', out: '#2a1810', guard: { name: 'Librarian', shirt: '#6d5a8c', pants: '#3a2f4a', hs: 'bun', glasses: true } },
  office: { floor: ['carpet', '#7f8ea3', '#74839a'], alt: ['wood', '#d7b98f', '#c9aa7f'], wall: ['glass', '#bfe3f5', '#5d8fb0'], T: 'cubicle', t: 'odesk', H: 'cabinet', out: '#7ec8ef', guard: { name: 'Security', shirt: '#2d2d34', pants: '#1c1c22', hat: 'cap2', hatC: '#111', shades: true } },
  cinema: { floor: ['carpet', '#5a1a2e', '#4f1628'], alt: ['carpet', '#3b1f55', '#33194b'], wall: ['plain', '#2a1b2e', '#140a17'], T: 'counter', t: 'seat', H: 'popcorn', W: 'screen', out: '#0c0610', guard: { name: 'Usher', shirt: '#b01e2f', pants: '#1a1a1a', hat: 'cap2', hatC: '#b01e2f', vest: '#1a1a1a' } },
  station:{ floor: ['concrete', '#c9c6be', '#bdb9b0'], alt: ['tile', '#e2dccd', '#d6cfbe'], wall: ['brick', '#a65a3c', '#6e3a26'], T: 'pillar', t: 'bench', H: 'locker', W: 'tracks', out: '#2d2a27', guard: { name: 'Conductor', shirt: '#203a6b', pants: '#203a6b', hat: 'police', hatC: '#203a6b', stache: true, hair: '#e8e8e8' } },
  museum: { floor: ['marble', '#ebe5d8', '#ddd5c4'], alt: ['carpet', '#7d2232', '#701d2c'], wall: ['plain', '#d8cdb4', '#9c8c68'], T: 'exhibit', t: 'rope', H: 'armor', out: '#2e2a22', guard: { name: 'Night Guard', shirt: '#3b4a6b', pants: '#222', hat: 'cap2', hatC: '#222', stache: true } },
  fair:   { floor: ['asphalt', '#8c8c94', '#83838b'], alt: ['brick', '#e3a477', '#d6956a'], wall: ['fence', '#f4f4f4', '#d6d6d6'], T: 'ride', t: 'fence', H: 'trash', W: 'pond', out: '#5daa4b', guard: { name: 'Park Staff', shirt: '#ff7a1a', pants: '#333', hat: 'cap', hatC: '#ff7a1a' } },
  airport:{ floor: ['tile', '#e9edf1', '#dde3e9'], alt: ['carpet', '#3a5b8c', '#33527e'], wall: ['glass', '#c5e6f6', '#6894b2'], T: 'checkin', t: 'seat', H: 'luggage', W: 'belt', out: '#9fd3f0', guard: { name: 'Airport Security', shirt: '#e7eef6', pants: '#1f2a44', hat: 'cap2', hatC: '#1f2a44', vest: '#1f2a44' } },
};

// ---------- MAP RENDER ----------
function parseMap(m) {
  const g = m.grid.map(r => [...r]);
  const at = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? '#' : g[y][x];
  return { g, at };
}
const isWallC = ch => ch === '#';
function drawFloor(c, kind, c1, c2, x, y, tx, ty) {
  c.fillStyle = c1; c.fillRect(x, y, TILE, TILE);
  const r = hsh(tx, ty, 7);
  if (kind === 'grass') {
    c.fillStyle = c2; for (let i = 0; i < 6; i++) { const a = hsh(tx, ty, i), b = hsh(tx, ty, i + 9); c.fillRect(x + a * 30, y + b * 30, 2, 4); }
    if (r < .12) { const fx = x + 8 + hsh(tx, ty, 3) * 16, fy = y + 8 + hsh(tx, ty, 4) * 16; c.fillStyle = ['#fff', '#ffe14d', '#ff8fb8'][Math.floor(r * 25) % 3]; for (let k = 0; k < 4; k++) { circ(c, fx + Math.cos(k * 1.57) * 2.4, fy + Math.sin(k * 1.57) * 2.4, 2); c.fill(); } c.fillStyle = '#f7b500'; circ(c, fx, fy, 1.5); c.fill(); }
  } else if (kind === 'sand') {
    c.fillStyle = c2; for (let i = 0; i < 8; i++) c.fillRect(x + hsh(tx, ty, i) * 30, y + hsh(tx, ty, i + 20) * 30, 2, 2);
  } else if (kind === 'wood') {
    c.fillStyle = c2; for (let i = 0; i < 4; i++) c.fillRect(x, y + i * 8, TILE, 1);
    for (let i = 0; i < 4; i++) c.fillRect(x + ((tx * 13 + i * 11 + ty * 7) % 32), y + i * 8, 1, 8);
  } else if (kind === 'tile') {
    c.fillStyle = (tx + ty) % 2 ? c2 : c1; c.fillRect(x, y, TILE, TILE); c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(x, y, TILE, 1); c.fillRect(x, y, 1, TILE);
  } else if (kind === 'marble') {
    c.fillStyle = (tx + ty) % 2 ? c2 : c1; c.fillRect(x, y, TILE, TILE);
    c.strokeStyle = 'rgba(120,110,100,.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + r * 32, y); c.bezierCurveTo(x + 10, y + 12, x + 24, y + 20, x + hsh(tx, ty, 2) * 32, y + 32); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, TILE, 1);
  } else if (kind === 'carpet' || kind === 'rug') {
    c.fillStyle = c2; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j + tx + ty) % 2 === 0) { c.fillRect(x + i * 8 + 3, y + j * 8 + 3, 2, 2); }
  } else if (kind === 'concrete' || kind === 'asphalt') {
    c.fillStyle = c2; for (let i = 0; i < 10; i++) c.fillRect(x + hsh(tx, ty, i) * 31, y + hsh(tx, ty, i + 40) * 31, 1.5, 1.5);
    if (kind === 'concrete' && tx % 3 === 0) { c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(x, y, 1, TILE); }
  } else if (kind === 'brick') {
    c.fillStyle = c2; for (let i = 0; i < 4; i++) { c.fillRect(x, y + i * 8, TILE, 1); c.fillRect(x + (i % 2 ? 0 : 16), y + i * 8, 1, 8); }
  }
}

function drawMapCanvas(map, scale = 2) {
  const th = THEMES[map.theme], { at } = parseMap(map), PAD = 3;
  const cv = document.createElement('canvas'); cv.width = (MW + PAD * 2) * TILE * scale; cv.height = (MH + PAD * 2) * TILE * scale;
  const c = cv.getContext('2d'); c.__seat = map.theme === 'airport' ? '#546e7a' : '#b71c1c'; c.scale(scale, scale); c.translate(PAD * TILE, PAD * TILE); c.lineJoin = 'round'; c.lineCap = 'round';
  // outside
  c.fillStyle = th.out; c.fillRect(-PAD * TILE, -PAD * TILE, (MW + PAD * 2) * TILE, (MH + PAD * 2) * TILE);
  if (map.theme === 'office' || map.theme === 'airport') { // city / sky outside
    for (let i = 0; i < 70; i++) { const bx = -PAD * TILE + hsh(i, 1) * (MW + 6) * TILE, bw = 14 + hsh(i, 2) * 30, bh = 20 + hsh(i, 3) * 60, by = hsh(i, 4) > .5 ? -PAD * TILE + hsh(i, 5) * 30 : MH * TILE + hsh(i, 5) * 40; if (map.theme !== 'office') { c.fillStyle = '#ffffffaa'; ell(c, bx, by + 10, bw, 8); c.fill(); } }
    if (map.theme === 'office') officeCity(c, PAD);
  }
  // floors (V / C use the road/door look later)
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const ch = at(x, y); const alt = ch === ',' || (ch !== '.' && ch !== '#' && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => at(x + a, y + b) === ',').length >= 2);
    const f = alt ? th.alt : th.floor; drawFloor(c, f[0], f[1], f[2], x * TILE, y * TILE, x, y);
  }
  // soft edge shadows next to walls
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(x, y) !== '#' && at(x, y - 1) === '#') { const gr = c.createLinearGradient(0, y * TILE, 0, y * TILE + 10); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x * TILE, y * TILE, TILE, 10); }
  decorFloor(c, map, th, at);
  // water
  drawWater(c, map, th, at);
  // low obstacles & hide spots & tall obstacles sorted by row for overlap
  const comps = components(at, 'T');
  const compDone = new Set();
  for (let y = 0; y < MH; y++) {
    for (let x = 0; x < MW; x++) {
      const ch = at(x, y), px = x * TILE, py = y * TILE;
      if (ch === 't') drawLow(c, th.t, px, py, x, y, at);
      if (ch === 'H') drawHide(c, th.H, px, py, x, y);
      if (ch === 'O') { // crawl vent grate
        c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, px + 4, py + 6, 26, 22, 3); c.fill();
        rr(c, px + 3, py + 4, 26, 22, 3); fs(c, '#8a93a0', OL, 2); c.fillStyle = '#2b2f36'; for (let i = 0; i < 4; i++) c.fillRect(px + 7, py + 8 + i * 4.6, 18, 2.4);
        c.fillStyle = '#d0d5dc'; for (const [sx, sy] of [[6, 7], [26, 7], [6, 23], [26, 23]]) { circ(c, px + sx, py + sy, 1.2); c.fill(); }
      }
      if (ch === 'T') { const id = comps.id[y][x]; if (!compDone.has(id)) { compDone.add(id); drawTall(c, th.T, comps.list[id], at); } }
    }
  }
  // walls on top
  drawWalls(c, th, at, map);
  decorWalls(c, map, th, at);
  return { cv, pad: PAD, scale };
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
function blockShape(c, comp, lift, fill, side, r = 6) {
  // draws a raised block over all cells of a component: shadow, side face, top face
  c.save(); c.fillStyle = 'rgba(0,0,0,.22)';
  for (const [x, y] of comp.cells) c.fillRect(x * TILE + 4, y * TILE + 4, TILE, TILE);
  c.restore();
  for (const [x, y] of comp.cells) { if (!comp.set.has(x + ',' + (y + 1))) { c.fillStyle = side; rr(c, x * TILE + (comp.set.has((x - 1) + ',' + y) ? 0 : 1), y * TILE + TILE - lift - 2, TILE - (comp.set.has((x - 1) + ',' + y) ? 0 : 1) - (comp.set.has((x + 1) + ',' + y) ? 0 : 1), lift + 2, comp.set.has((x - 1) + ',' + y) || comp.set.has((x + 1) + ',' + y) ? 0 : 4); c.fill(); } }
  for (const [x, y] of comp.cells) {
    const n = d => comp.set.has((x + d[0]) + ',' + (y + d[1]));
    const L = n([-1, 0]), R = n([1, 0]), U = n([0, -1]), D = n([0, 1]);
    const x0 = x * TILE + (L ? 0 : 1), x1 = x * TILE + TILE - (R ? 0 : 1), y0 = y * TILE - lift + (U ? 0 : 1), y1 = y * TILE + TILE - lift - (D ? -lift : 0);
    c.fillStyle = fill; c.beginPath(); c.roundRect ? c.roundRect(x0, y0, x1 - x0, y1 - y0, [!L && !U ? r : 0, !R && !U ? r : 0, !R && !D ? r : 0, !L && !D ? r : 0]) : c.rect(x0, y0, x1 - x0, y1 - y0); c.fill();
  }
  // outline edges
  c.strokeStyle = OL; c.lineWidth = 2;
  for (const [x, y] of comp.cells) {
    const n = d => comp.set.has((x + d[0]) + ',' + (y + d[1])); const X = x * TILE, Y = y * TILE - lift;
    c.beginPath();
    if (!n([0, -1])) { c.moveTo(X + (n([-1, 0]) ? 0 : 5), Y + 1); c.lineTo(X + TILE - (n([1, 0]) ? 0 : 5), Y + 1); }
    if (!n([-1, 0])) { c.moveTo(X + 1, Y + (n([0, -1]) ? 0 : 5)); c.lineTo(X + 1, Y + TILE + lift - (n([0, 1]) ? 0 : 5)); }
    if (!n([1, 0])) { c.moveTo(X + TILE - 1, Y + (n([0, -1]) ? 0 : 5)); c.lineTo(X + TILE - 1, Y + TILE + lift - (n([0, 1]) ? 0 : 5)); }
    if (!n([0, 1])) { c.moveTo(X + (n([-1, 0]) ? 0 : 5), Y + TILE + lift - 1); c.lineTo(X + TILE - (n([1, 0]) ? 0 : 5), Y + TILE + lift - 1); c.moveTo(X + (n([-1, 0]) ? 0 : 3), Y + TILE - 1); c.lineTo(X + TILE - (n([1, 0]) ? 0 : 3), Y + TILE - 1); }
    c.stroke();
  }
}
function drawTall(c, kind, comp, at) {
  const cx = (comp.x0 + comp.w / 2) * TILE, cy = (comp.y0 + comp.h / 2) * TILE;
  if (kind === 'tree') {
    for (const [x, y] of comp.cells) { c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, x * TILE + 20, y * TILE + 24, 17, 11); c.fill(); }
    for (const [x, y] of comp.cells) { rr(c, x * TILE + 12, y * TILE + 14, 8, 14, 3); fs(c, '#7a4a28', OL, 2); }
    for (const [x, y] of comp.cells) { const px = x * TILE + 16, py = y * TILE + 8; circ(c, px, py, 17); fs(c, '#3f9b45', OL, 2.4); }
    for (const [x, y] of comp.cells) { const px = x * TILE + 16, py = y * TILE + 8; circ(c, px - 4, py - 4, 10); c.fillStyle = '#56b85a'; c.fill(); circ(c, px - 7, py - 7, 4); c.fillStyle = '#7fd67d'; c.fill(); if (hsh(x, y) < .5) { c.fillStyle = '#e53935'; circ(c, px + 6, py + 2, 2.4); c.fill(); circ(c, px - 2, py + 7, 2.4); c.fill(); } }
    return;
  }
  const S = {
    shelf: ['#9c6b3e', '#6e4626', 10], books: ['#7a4a26', '#4f2e16', 12], grocery: ['#e9e4da', '#a39a8a', 12], cubicle: ['#a9b3c2', '#6f7b8d', 10],
    counter: ['#c0263b', '#7d1626', 10], pillar: ['#d8d4cc', '#9c978d', 14], exhibit: ['#f2eee6', '#b8b1a3', 8], ride: ['#ff4f8b', '#b02a5e', 8],
    kiosk: ['#ffd166', '#c79a2c', 10], tower: ['#ffffff', '#c7c7c7', 12], checkin: ['#55657f', '#333f54', 10],
  }[kind] || ['#999', '#666', 10];
  if (kind === 'ride') { // big circus tent
    blockShape(c, comp, 4, '#7e5d9e', '#563f6e');
    const r = Math.min(comp.w, comp.h) * TILE / 2 + 2; const n = 10;
    for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(cx, cy - 6); c.arc(cx, cy - 6, r, i / n * 6.283, (i + 1) / n * 6.283); c.closePath(); c.fillStyle = i % 2 ? '#fff' : (hsh(comp.x0, comp.y0) < .5 ? '#e3001b' : '#2e7de0'); c.fill(); }
    circ(c, cx, cy - 6, r); fs(c, null, OL, 2.4); circ(c, cx, cy - 6, 5); fs(c, '#ffd21f', OL, 2);
    c.fillStyle = '#ffd21f'; for (let i = 0; i < n; i++) { circ(c, cx + Math.cos(i / n * 6.283) * r, cy - 6 + Math.sin(i / n * 6.283) * r, 2.5); c.fill(); }
    return;
  }
  if (kind === 'tower') {
    blockShape(c, comp, 6, '#f5f5f5', '#c4c4c4');
    rr(c, cx - 10, cy - 18, 20, 18, 3); fs(c, '#e53935', OL, 2); c.fillStyle = '#fff'; c.font = 'bold 9px Rubik'; c.textAlign = 'center'; c.fillText('+', cx, cy - 6);
    c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(cx, cy - 20, 13, Math.PI, 0); c.fill(); c.strokeStyle = OL; c.lineWidth = 2; c.stroke();
    return;
  }
  const lift = S[2] / 2;
  blockShape(c, comp, lift, S[0], S[1]);
  for (const [x, y] of comp.cells) {
    const X = x * TILE, Y = y * TILE - lift, h = hsh(x, y);
    if (kind === 'shelf' || kind === 'books') {
      const cols = ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#8e24aa', '#fb8c00', '#00897b'];
      for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) { c.fillStyle = cols[Math.floor(hsh(x, y, i + row * 9) * 7)]; c.fillRect(X + 3 + i * 4.6, Y + 4 + row * 13, 3.6, 10 - hsh(x, y, i) * 3); }
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X, Y + 15, TILE, 2);
    } else if (kind === 'grocery') {
      const cols = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#ec407a', '#8d6e63'];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = cols[Math.floor(hsh(x * 3 + i, y * 5 + j) * 7)]; rr(c, X + 3 + i * 7, Y + 3 + j * 9, 5, 7, 1.5); c.fill(); }
    } else if (kind === 'cubicle') {
      c.fillStyle = '#5f7fa8'; c.fillRect(X + 3, Y + 3, TILE - 6, TILE - 6); c.fillStyle = '#ffffff55'; c.fillRect(X + 3, Y + 3, TILE - 6, 2);
    } else if (kind === 'counter') {
      c.fillStyle = '#ffd21f'; c.fillRect(X, Y + 12, TILE, 4); if (h < .4) { rr(c, X + 8, Y + 2, 16, 12, 2); fs(c, '#fff8', OL, 1.5); c.fillStyle = '#ffe066'; for (let i = 0; i < 6; i++) { circ(c, X + 11 + hsh(x, y, i) * 10, Y + 5 + hsh(x, y, i + 7) * 6, 2); c.fill(); } }
    } else if (kind === 'pillar') {
      circ(c, X + 16, Y + 14, 11); fs(c, '#eeebe5', OL, 2); circ(c, X + 13, Y + 11, 4); c.fillStyle = '#fff'; c.fill();
    } else if (kind === 'exhibit') {
      if (h < .33) { ell(c, X + 16, Y + 14, 7, 10); fs(c, '#4aa3a5', OL, 2); c.fillStyle = '#ffd21f'; c.fillRect(X + 10, Y + 12, 12, 2); }
      else if (h < .66) { circ(c, X + 16, Y + 12, 8); fs(c, '#c9b48a', OL, 2); c.fillStyle = OL; circ(c, X + 13, Y + 11, 1.6); c.fill(); circ(c, X + 19, Y + 11, 1.6); c.fill(); }
      else { c.strokeStyle = '#f4efe1'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(X + 6, Y + 20); c.lineTo(X + 26, Y + 6); c.stroke(); c.strokeStyle = OL; c.lineWidth = 1; c.stroke(); circ(c, X + 6, Y + 20, 3); fs(c, '#f4efe1', OL, 1.4); circ(c, X + 26, Y + 6, 3); fs(c, '#f4efe1', OL, 1.4); }
    } else if (kind === 'kiosk') {
      for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff5a5f'; c.fillRect(X + i * 8, Y, 8, 10); }
      c.fillStyle = '#7c4dff'; circ(c, X + 16, Y + 20, 5); c.fill();
    } else if (kind === 'checkin') {
      c.fillStyle = '#2c3446'; c.fillRect(X + 4, Y + 4, 24, 8); c.fillStyle = '#62d0ff'; c.fillRect(X + 6, Y + 6, 9, 4); c.fillStyle = '#ffd21f'; c.fillRect(X + 18, Y + 6, 8, 4);
    }
  }
}
function drawLow(c, kind, X, Y, x, y, at) {
  c.save(); c.lineJoin = 'round';
  const sh = () => { c.fillStyle = 'rgba(0,0,0,.2)'; rr(c, X + 6, Y + 8, 24, 22, 4); c.fill(); };
  if (kind === 'bench') { sh(); rr(c, X + 3, Y + 8, 26, 14, 3); fs(c, '#b5773e', OL, 2); c.fillStyle = '#8a5629'; c.fillRect(X + 4, Y + 13, 24, 1.5); c.fillRect(X + 4, Y + 17, 24, 1.5); rr(c, X + 3, Y + 5, 26, 4, 2); fs(c, '#6d4320', OL, 1.6); }
  else if (kind === 'sdesk') { sh(); rr(c, X + 4, Y + 4, 24, 16, 2); fs(c, '#e8c48e', OL, 2); c.fillStyle = '#fff'; c.fillRect(X + 8, Y + 7, 9, 7); c.fillStyle = '#e53935'; c.fillRect(X + 20, Y + 8, 2, 8); rr(c, X + 9, Y + 21, 14, 8, 3); fs(c, '#4f7bd1', OL, 1.6); }
  else if (kind === 'lounge') { sh(); rr(c, X + 9, Y + 2, 14, 28, 4); fs(c, '#fff', OL, 2); c.fillStyle = ['#2ec4f0', '#ff6f91', '#ffd21f'][Math.floor(hsh(x, y) * 3)]; for (let i = 0; i < 5; i++) c.fillRect(X + 11, Y + 5 + i * 5, 10, 2.5); }
  else if (kind === 'planter') { sh(); rr(c, X + 4, Y + 8, 24, 20, 4); fs(c, '#9c8c7a', OL, 2); for (let i = 0; i < 4; i++) { circ(c, X + 9 + i * 5, Y + 10 - (i % 2) * 3, 6); fs(c, '#4caf50', OL, 1.5); } }
  else if (kind === 'cart') { sh(); rr(c, X + 6, Y + 6, 20, 18, 2); fs(c, '#d7dde3', OL, 2); c.strokeStyle = '#8b97a3'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(X + 6 + i * 5, Y + 7); c.lineTo(X + 6 + i * 5, Y + 23); c.stroke(); } rr(c, X + 4, Y + 24, 24, 3, 1); fs(c, '#e53935', OL, 1.2); }
  else if (kind === 'table' || kind === 'odesk') { sh(); rr(c, X + 2, Y + 4, 28, 22, 3); fs(c, kind === 'odesk' ? '#eceff1' : '#a8743f', OL, 2); if (kind === 'odesk') { rr(c, X + 8, Y + 6, 16, 10, 1); fs(c, '#263238', OL, 1.4); c.fillStyle = '#4fc3f7'; c.fillRect(X + 10, Y + 8, 12, 6); c.fillStyle = '#90a4ae'; c.fillRect(X + 10, Y + 18, 12, 4); } else { c.fillStyle = '#fff'; c.save(); c.translate(X + 16, Y + 15); c.rotate(hsh(x, y) - .5); c.fillRect(-6, -4, 12, 8); c.restore(); } }
  else if (kind === 'seat') { const col = '#b71c1c'; sh(); rr(c, X + 3, Y + 6, 26, 20, 5); fs(c, c.__seat || col, OL, 2); rr(c, X + 3, Y + 4, 26, 6, 3); fs(c, shade(c.__seat || col, -.35), OL, 1.6); c.fillStyle = '#ffffff22'; c.fillRect(X + 15, Y + 10, 2, 14); }
  else if (kind === 'rope') { c.strokeStyle = '#b71c1c'; c.lineWidth = 3; c.beginPath(); c.moveTo(X + 2, Y + 16); c.quadraticCurveTo(X + 16, Y + 24, X + 30, Y + 16); c.stroke(); for (const px of [X + 3, X + 29]) { circ(c, px, Y + 14, 4); fs(c, '#ffd21f', OL, 1.6); } }
  else if (kind === 'fence') { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(X + 2, Y + 18, 30, 5); for (let i = 0; i < 4; i++) { rr(c, X + 2 + i * 8, Y + 6, 5, 14, 2); fs(c, '#fff', OL, 1.6); } c.fillStyle = '#ddd'; c.fillRect(X, Y + 10, TILE, 3); }
  c.restore();
}
function drawHide(c, kind, X, Y, x, y) {
  c.save(); c.lineJoin = 'round'; const cx = X + 16, cy = Y + 16;
  c.fillStyle = 'rgba(0,0,0,.22)'; ell(c, cx + 3, cy + 8, 15, 8); c.fill();
  if (kind === 'bush') { for (const [a, b, r] of [[-7, 2, 10], [7, 2, 10], [0, -5, 11], [0, 6, 10]]) { circ(c, cx + a, cy + b, r); fs(c, '#2f8f3a', OL, 2.2); } for (const [a, b, r] of [[-7, 2, 10], [7, 2, 10], [0, -5, 11], [0, 6, 10]]) { circ(c, cx + a - 2, cy + b - 2, r - 4); c.fillStyle = '#43b04d'; c.fill(); } c.fillStyle = '#ff5a8a'; for (let i = 0; i < 4; i++) { circ(c, cx - 8 + hsh(x, y, i) * 16, cy - 8 + hsh(x, y, i + 5) * 16, 1.8); c.fill(); } }
  else if (kind === 'locker') { rr(c, X + 6, Y + 1, 20, 28, 2); fs(c, ['#3f6fd8', '#e53935', '#43a047'][(x + y) % 3], OL, 2); c.fillStyle = '#0003'; for (let i = 0; i < 3; i++) c.fillRect(X + 10, Y + 5 + i * 3, 12, 1.4); c.fillStyle = '#ddd'; c.fillRect(X + 21, Y + 15, 2, 5); }
  else if (kind === 'trash') { rr(c, X + 7, Y + 6, 18, 22, 3); fs(c, '#6f8a98', OL, 2); c.fillStyle = '#0002'; c.fillRect(X + 11, Y + 10, 2, 16); c.fillRect(X + 15, Y + 10, 2, 16); c.fillRect(X + 19, Y + 10, 2, 16); ell(c, cx, Y + 7, 11, 4); fs(c, '#8aa5b4', OL, 2); rr(c, cx - 3, Y + 1, 6, 4, 2); fs(c, '#556', OL, 1.4); }
  else if (kind === 'box') { rr(c, X + 3, Y + 5, 26, 22, 2); fs(c, '#c8955c', OL, 2); c.fillStyle = '#a9773f'; c.fillRect(X + 3, Y + 14, 26, 3); c.fillStyle = '#e9d7b0'; c.fillRect(X + 14, Y + 5, 4, 22); c.fillStyle = OL; c.font = 'bold 7px Rubik'; c.fillText('FRAGILE', X + 4, Y + 25); }
  else if (kind === 'cabin') { rr(c, X + 3, Y + 1, 26, 28, 3); fs(c, '#ffb74d', OL, 2); c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) c.fillRect(X + 5 + i * 5, Y + 3, 2.6, 24); }
  else if (kind === 'bookcart') { rr(c, X + 4, Y + 5, 24, 20, 3); fs(c, '#6d4c41', OL, 2); const cl = ['#e53935', '#1e88e5', '#fdd835', '#43a047']; for (let i = 0; i < 6; i++) { c.fillStyle = cl[i % 4]; c.fillRect(X + 6 + i * 3.5, Y + 8, 3, 13); } circ(c, X + 8, Y + 27, 2.5); fs(c, '#333'); circ(c, X + 24, Y + 27, 2.5); fs(c, '#333'); }
  else if (kind === 'cabinet') { rr(c, X + 5, Y + 2, 22, 27, 2); fs(c, '#90a4ae', OL, 2); for (let i = 0; i < 3; i++) { c.fillStyle = '#0002'; c.fillRect(X + 7, Y + 4 + i * 8.5, 18, 7); c.fillStyle = '#eceff1'; c.fillRect(X + 13, Y + 7 + i * 8.5, 6, 2); } }
  else if (kind === 'popcorn') { c.beginPath(); c.moveTo(X + 7, Y + 10); c.lineTo(X + 25, Y + 10); c.lineTo(X + 22, Y + 29); c.lineTo(X + 10, Y + 29); c.closePath(); fs(c, '#fff', OL, 2); c.fillStyle = '#e53935'; for (let i = 0; i < 3; i++) c.fillRect(X + 10 + i * 5, Y + 10, 2.6, 19); for (let i = 0; i < 8; i++) { circ(c, X + 9 + hsh(x, y, i) * 14, Y + 6 + hsh(x, y, i + 3) * 5, 3.2); fs(c, '#fff3b0', OL, 1); } }
  else if (kind === 'armor') { rr(c, X + 6, Y + 26, 20, 4, 1); fs(c, '#6d4c41', OL, 1.6); rr(c, X + 9, Y + 12, 14, 15, 3); fs(c, '#b0bec5', OL, 2); circ(c, cx, Y + 9, 7); fs(c, '#cfd8dc', OL, 2); c.fillStyle = OL; c.fillRect(cx - 4, Y + 8, 8, 1.6); c.fillStyle = '#e53935'; c.beginPath(); c.moveTo(cx, Y + 2); c.lineTo(cx + 5, Y - 2); c.lineTo(cx + 2, Y + 3); c.fill(); }
  else if (kind === 'luggage') { rr(c, X + 4, Y + 6, 24, 22, 4); fs(c, ['#7e57c2', '#ef5350', '#26a69a'][(x * 3 + y) % 3], OL, 2); c.fillStyle = '#0003'; c.fillRect(X + 8, Y + 6, 2, 22); c.fillRect(X + 22, Y + 6, 2, 22); rr(c, cx - 5, Y + 2, 10, 5, 2); fs(c, null, OL, 2); c.fillStyle = '#ffd21f'; c.fillRect(X + 12, Y + 14, 8, 5); }
  c.restore();
}
function drawWater(c, map, th, at) {
  const comp = components(at, 'W');
  for (const cp of comp.list) {
    const X = cp.x0 * TILE, Y = cp.y0 * TILE, W = cp.w * TILE, H = cp.h * TILE;
    if (th.W === 'pool') {
      rr(c, X - 3, Y - 3, W + 6, H + 6, 8); fs(c, '#fff', OL, 2);
      rr(c, X, Y, W, H, 6); const g = c.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, '#36c5e8'); g.addColorStop(1, '#1c94cf'); fs(c, g);
      c.strokeStyle = '#ffffff40'; c.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const px = X + hsh(i, cp.x0) * W, py = Y + hsh(i, cp.y0 + 3) * H; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + 6, py - 3, px + 12, py); c.stroke(); }
      if (cp.h > 2) for (let i = 1; i < cp.h; i++) { c.setLineDash([5, 4]); c.strokeStyle = i % 2 ? '#e53935' : '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(X + 6, Y + i * TILE); c.lineTo(X + W - 6, Y + i * TILE); c.stroke(); c.setLineDash([]); }
    } else if (th.W === 'pond') {
      c.beginPath(); c.ellipse(X + W / 2, Y + H / 2, W / 2 + 4, H / 2 + 4, 0, 0, 7); fs(c, '#a98d63', OL, 2);
      c.beginPath(); c.ellipse(X + W / 2, Y + H / 2, W / 2, H / 2, 0, 0, 7); fs(c, '#4fb3e8');
      c.fillStyle = '#3d8f3f'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(X + W * (.3 + i * .2), Y + H * (.35 + hsh(i, 2) * .3), 5, .4, 6); c.lineTo(X + W * (.3 + i * .2), Y + H * (.35 + hsh(i, 2) * .3)); c.fill(); }
      c.strokeStyle = '#ffffff70'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(X + W / 2, Y + H / 2, W / 3, H / 3.4, 0, 3.6, 4.6); c.stroke();
    } else if (th.W === 'fountain') {
      circ(c, X + W / 2, Y + H / 2, Math.min(W, H) / 2 + 6); fs(c, '#d9d2c7', OL, 2.4);
      circ(c, X + W / 2, Y + H / 2, Math.min(W, H) / 2); fs(c, '#4fc3f7');
      circ(c, X + W / 2, Y + H / 2, 9); fs(c, '#e0dbd2', OL, 2); circ(c, X + W / 2, Y + H / 2 - 3, 4); fs(c, '#b3e5fc');
    } else if (th.W === 'tracks') {
      c.fillStyle = '#5b5249'; c.fillRect(X, Y, W, H);
      for (let i = 0; i < 30; i++) { c.fillStyle = '#6e655b'; c.fillRect(X + hsh(i, 9) * W, Y + hsh(i, 8) * H, 2, 2); }
      for (let r = 0; r < cp.h; r++) { const ry = Y + r * TILE; c.fillStyle = '#7a4e2d'; for (let x = X; x < X + W; x += 10) c.fillRect(x, ry + 6, 5, 20); c.fillStyle = '#b0b7bf'; c.fillRect(X, ry + 9, W, 3); c.fillRect(X, ry + 21, W, 3); }
      c.fillStyle = '#ffd21f'; c.fillRect(X, Y + H - 3, W, 3); c.fillRect(X, Y, W, 3);
    } else if (th.W === 'screen') {
      const g = c.createLinearGradient(0, Y, 0, Y + H + 40); g.addColorStop(0, '#fffbe6'); g.addColorStop(1, '#ffe08a'); rr(c, X, Y + 4, W, H - 8, 3); fs(c, g, OL, 2);
      c.fillStyle = 'rgba(255,240,180,.18)'; c.beginPath(); c.moveTo(X, Y + H); c.lineTo(X + W, Y + H); c.lineTo(X + W - 60, Y + H + 120); c.lineTo(X + 60, Y + H + 120); c.fill();
    } else if (th.W === 'belt') {
      rr(c, X, Y, W, H, 10); fs(c, '#455a64', OL, 2); rr(c, X + 8, Y + 8, W - 16, H - 16, 6); fs(c, '#263238');
      c.strokeStyle = '#78909c'; c.lineWidth = 1; for (let x = X + 4; x < X + W - 4; x += 6) { c.beginPath(); c.moveTo(x, Y + 2); c.lineTo(x, Y + 7); c.moveTo(x, Y + H - 7); c.lineTo(x, Y + H - 2); c.stroke(); }
      for (let i = 0; i < 4; i++) { const bx = X + 10 + hsh(i, cp.x0) * (W - 30); rr(c, bx, Y + (i % 2 ? H - 9 : 1), 12, 8, 2); fs(c, ['#ef5350', '#ffca28', '#7e57c2', '#26a69a'][i], OL, 1.2); }
    }
  }
}
function drawWalls(c, th, at, map) {
  const [kind, top, side] = th.wall;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const ch = at(x, y), X = x * TILE, Y = y * TILE;
    if (ch === 'X') { // side exit: a gap in the wall with a manhole
      c.fillStyle = '#3c3c44'; c.fillRect(X, Y - 8, TILE, TILE + 8); c.fillStyle = '#4a4a52'; for (let i = 0; i < 6; i++) c.fillRect(X + hsh(x, y, i) * 28, Y - 6 + hsh(x, y, i + 9) * 34, 2, 2);
      circ(c, X + 16, Y + 12, 10); fs(c, '#55565e', OL, 2); c.strokeStyle = '#2a2b31'; c.lineWidth = 1.4; for (let i = -6; i <= 6; i += 4) { c.beginPath(); c.moveTo(X + 10, Y + 12 + i); c.lineTo(X + 22, Y + 12 + i); c.stroke(); }
      c.fillStyle = '#7dff8a'; c.font = 'bold 7px Rubik'; c.textAlign = 'center'; c.fillText('EXIT', X + 16, Y - 1);
      continue;
    }
    if (ch === 'V' || ch === 'C') {
      if (ch === 'V') { c.fillStyle = '#4a4a52'; c.fillRect(X, Y, TILE, TILE); c.fillStyle = '#ffd21f'; c.fillRect(X + 2, Y + 2, 3, TILE - 4); c.fillRect(X + TILE - 5, Y + 2, 3, TILE - 4); }
      else { c.fillStyle = '#26324f'; c.fillRect(X, Y, TILE, TILE); c.fillStyle = '#3d5afe'; c.fillRect(X + 3, Y + 3, TILE - 6, TILE - 6); c.fillStyle = '#fff'; c.font = 'bold 7px Rubik'; c.textAlign = 'center'; c.fillText('POLICE', X + 16, Y + 19); }
      continue;
    }
    if (ch !== '#') continue;
    const below = at(x, y + 1), open = below !== '#' && y < MH - 1;
    if (kind === 'hedge') {
      c.fillStyle = top; c.fillRect(X, Y - 6, TILE, TILE); if (open) { c.fillStyle = side; c.fillRect(X, Y + TILE - 6, TILE, 6); }
      c.fillStyle = shade(top, .18); for (let i = 0; i < 3; i++) { circ(c, X + 6 + i * 10, Y - 2 + hsh(x, y, i) * 14, 5); c.fill(); }
    } else if (kind === 'glass') {
      c.fillStyle = side; c.fillRect(X, Y - 4, TILE, TILE); c.fillStyle = top; c.fillRect(X + 3, Y - 1, TILE - 6, TILE - 6);
      c.fillStyle = '#ffffff99'; c.fillRect(X + 6, Y + 1, 3, TILE - 10);
    } else if (kind === 'fence') {
      c.fillStyle = '#3d8f3f'; c.fillRect(X, Y - 4, TILE, TILE + 4); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { rr(c, X + 2 + i * 8, Y - 2, 5, TILE - 2, 2); c.fill(); } c.fillStyle = '#e53935'; c.fillRect(X, Y + 6, TILE, 3);
    } else {
      c.fillStyle = top; c.fillRect(X, Y - 8, TILE, TILE);
      if (open) {
        c.fillStyle = side; c.fillRect(X, Y + TILE - 8, TILE, 8);
        if (kind === 'brick' || kind === 'tilewall') { c.fillStyle = '#0002'; c.fillRect(X, Y + TILE - 4, TILE, 1); for (let i = 0; i < 4; i++) c.fillRect(X + i * 8 + (y % 2) * 4, Y + TILE - 8, 1, 8); }
        if (kind === 'woodwall') { c.fillStyle = '#0002'; c.fillRect(X + 15, Y + TILE - 8, 1, 8); }
      }
      if (kind === 'brick') { c.fillStyle = shade(top, -.12); for (let i = 0; i < 3; i++) c.fillRect(X, Y - 8 + i * 9 + 4, TILE, 1.4); }
    }
  }
  // outline wall mass
  c.strokeStyle = OL; c.lineWidth = 2;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (at(x, y) !== '#') continue; const X = x * TILE, Y = y * TILE, off = th.wall[0] === 'glass' ? 4 : 8;
    const isW = (a, b) => a < 0 || b < 0 || a >= MW || b >= MH || at(a, b) === '#';
    c.beginPath();
    if (!isW(x, y + 1)) { c.moveTo(X, Y + TILE); c.lineTo(X + TILE, Y + TILE); c.moveTo(X, Y + TILE - off); c.lineTo(X + TILE, Y + TILE - off); }
    if (!isW(x, y - 1)) { c.moveTo(X, Y - off); c.lineTo(X + TILE, Y - off); }
    if (!isW(x - 1, y)) { c.moveTo(X, Y - off); c.lineTo(X, Y + TILE); }
    if (!isW(x + 1, y)) { c.moveTo(X + TILE, Y - off); c.lineTo(X + TILE, Y + TILE); }
    c.stroke();
  }
}

// ---------- VEHICLES ----------
function drawVanTop(c, x, y, ang, t, door) { // top-down getaway van
  c.save(); c.translate(x, y); c.rotate(ang); c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -30, -15, 64, 34, 8); c.fill();
  rr(c, -32, -17, 64, 34, 8); fs(c, '#7b2ff7', OL, 2.4);
  rr(c, 14, -14, 14, 28, 5); fs(c, '#9fd8ff', OL, 2);
  rr(c, -26, -13, 36, 26, 4); fs(c, '#8f4dff', OL, 1.6);
  drawCandy(c, 'wrap', -8, 0, 22, Math.sin(t * 3) * .2);
  if (door) { c.fillStyle = '#111'; c.fillRect(-14, 15, 22, 5); }
  c.restore();
}
function drawCopCarTop(c, x, y, ang, t) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, -26, -11, 56, 26, 7); c.fill();
  rr(c, -28, -13, 56, 26, 7); fs(c, '#fff', OL, 2.2); rr(c, -28, -13, 14, 26, 5); fs(c, '#1d2b5c'); rr(c, 14, -13, 14, 26, 5); fs(c, '#1d2b5c');
  rr(c, -8, -11, 18, 22, 4); fs(c, '#1d2b5c', OL, 1.4);
  const on = Math.floor(t * 8) % 2; rr(c, -2, -10, 5, 9, 2); fs(c, on ? '#ff1744' : '#7f0000'); rr(c, -2, 1, 5, 9, 2); fs(c, on ? '#1e5bff' : '#0a1f66');
  c.restore();
}

// ===== MAP DECORATION (prerendered once, never blocks movement) =====
const DECOR = {
  park:    { floor: ['leaves', 'stones', 'mush', 'leaves', 'flowers'], alt: ['castle', 'chalk', 'pail'], n: .13, wall: ['birdhouse'], wn: .08 },
  school:  { floor: ['paper', 'crayon', 'paper', 'plane'], alt: ['paper'], n: .07, wall: ['poster', 'clock', 'window', 'poster', 'art'], wn: .28, sign: 'NO RUNNING!' },
  pool:    { floor: ['puddle', 'puddle', 'towel', 'duck', 'flipflop'], alt: ['puddle', 'towel'], n: .1, wall: ['sign', 'ring', 'sign'], wn: .14, sign: 'NO RUNNING' },
  mall:    { floor: ['bag', 'receipt', 'bag'], alt: ['bag'], n: .07, wall: ['neon', 'poster', 'sale'], wn: .3, sign: 'SALE' },
  market:  { floor: ['fruit', 'fruit', 'crate', 'receipt'], alt: ['fruit'], n: .08, wall: ['sale', 'sign', 'clock'], wn: .2, sign: 'FRESH!' },
  library: { floor: ['books', 'paper', 'books'], alt: ['books'], n: .07, wall: ['frame', 'sign', 'clock', 'frame'], wn: .2, sign: 'SHHH!' },
  office:  { floor: ['paper', 'coffee', 'paper', 'plant'], alt: ['coffee'], n: .07, wall: ['window', 'board', 'clock'], wn: .2, sign: '' },
  cinema:  { floor: ['popcorn', 'ticket', 'popcorn', 'cup'], alt: ['popcorn', 'ticket'], n: .1, wall: ['movie', 'neon', 'movie'], wn: .28, sign: 'NOW SHOWING' },
  station: { floor: ['news', 'crack', 'case', 'news'], alt: ['news'], n: .08, wall: ['board', 'clock', 'sign'], wn: .2, sign: 'PLATFORM 1' },
  museum:  { floor: ['rope', 'plant'], alt: ['rope'], n: .04, wall: ['frame', 'frame', 'frame', 'sign'], wn: .4, sign: 'NO TOUCHING' },
  fair:    { floor: ['confetti', 'balloon', 'ticket', 'confetti', 'cup'], alt: ['confetti', 'ticket'], n: .14, wall: [], wn: 0, bunting: true },
  airport: { floor: ['arrow', 'case', 'arrow', 'plant'], alt: ['case'], n: .07, wall: ['board', 'sign', 'window'], wn: .24, sign: 'GATE 12' },
};
function decorFloor(c, map, th, at) {
  const D = DECOR[map.theme]; if (!D) return;
  const free = (x, y) => '.,'.includes(at(x, y));
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    if (!free(x, y)) continue; const r = hsh(x * 7 + 3, y * 13 + 1, 77); if (r > D.n * 1.3) continue;
    const list = at(x, y) === ',' ? D.alt : D.floor, kind = list[Math.floor(hsh(x, y, 5) * list.length)];
    const cx = x * TILE + 8 + hsh(x, y, 8) * 16, cy = y * TILE + 8 + hsh(x, y, 9) * 16;
    c.save(); decal(c, kind, cx, cy, hsh(x, y, 11), x, y, at); c.restore();
  }
}
function decal(c, k, x, y, r, tx, ty, at) {
  const rot = r * 6.28;
  switch (k) {
    case 'leaves': for (let i = 0; i < 4; i++) { c.save(); c.translate(x + (hsh(tx, ty, i) - .5) * 14, y + (hsh(ty, tx, i) - .5) * 12); c.rotate(hsh(tx, i, ty) * 6); c.fillStyle = ['#d98b2b', '#c9a227', '#e06a2c'][i % 3]; ell(c, 0, 0, 3.4, 1.6); c.fill(); c.restore(); } break;
    case 'stones': c.fillStyle = '#9fa69a'; for (let i = 0; i < 3; i++) { ell(c, x + i * 7 - 7, y + (i % 2) * 4, 3.4, 2.4); c.fill(); } c.fillStyle = '#c4c9be'; for (let i = 0; i < 3; i++) { ell(c, x + i * 7 - 8, y - 1 + (i % 2) * 4, 1.6, 1); c.fill(); } break;
    case 'mush': c.fillStyle = '#f3ead6'; c.fillRect(x - 1.2, y - 1, 2.4, 4); c.fillStyle = '#e5473b'; c.beginPath(); c.arc(x, y - 1, 4, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; circ(c, x - 1.5, y - 2.6, .9); c.fill(); circ(c, x + 1.8, y - 2, .7); c.fill(); break;
    case 'flowers': for (let i = 0; i < 5; i++) { c.fillStyle = ['#ff7eb6', '#fff176', '#ffffff', '#b39ddb'][i % 4]; circ(c, x + (hsh(tx, ty, i + 3) - .5) * 16, y + (hsh(ty, tx, i + 3) - .5) * 14, 1.8); c.fill(); } break;
    case 'castle': c.fillStyle = '#d9b45f'; c.fillRect(x - 7, y - 4, 14, 8); c.fillRect(x - 8, y - 8, 4, 5); c.fillRect(x + 4, y - 8, 4, 5); c.fillRect(x - 2, y - 9, 4, 6); c.fillStyle = '#c29a45'; c.fillRect(x - 7, y + 3, 14, 1.5); c.fillStyle = '#e53935'; c.fillRect(x, y - 14, .8, 6); c.beginPath(); c.moveTo(x + .8, y - 14); c.lineTo(x + 5, y - 12.5); c.lineTo(x + .8, y - 11); c.fill(); break;
    case 'pail': c.fillStyle = '#29b6f6'; c.beginPath(); c.moveTo(x - 4, y - 4); c.lineTo(x + 4, y - 4); c.lineTo(x + 3, y + 3); c.lineTo(x - 3, y + 3); c.fill(); c.strokeStyle = OL; c.lineWidth = 1; c.stroke(); c.fillStyle = '#ffca28'; c.save(); c.translate(x + 7, y + 1); c.rotate(.6); c.fillRect(-1, -5, 2, 8); c.fillRect(-2.5, 2, 5, 3); c.restore(); break;
    case 'chalk': c.strokeStyle = '#ffffffb0'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) c.strokeRect(x - 5, y - 10 + i * 7, 10, 7); c.strokeRect(x - 10, y + 11, 10, 7); c.strokeRect(x, y + 11, 10, 7); break;
    case 'paper': c.translate(x, y); c.rotate(rot); c.fillStyle = '#fbfbf5'; c.fillRect(-4, -5, 8, 10); c.strokeStyle = '#0003'; c.lineWidth = .6; for (let i = -2; i < 4; i += 2) { c.beginPath(); c.moveTo(-3, i); c.lineTo(3, i); c.stroke(); } break;
    case 'plane': c.translate(x, y); c.rotate(rot); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(6, 0); c.lineTo(-5, -4); c.lineTo(-3, 0); c.lineTo(-5, 4); c.closePath(); c.fill(); c.strokeStyle = '#0004'; c.lineWidth = .7; c.stroke(); break;
    case 'crayon': c.translate(x, y); c.rotate(rot); c.fillStyle = ['#e53935', '#43a047', '#1e88e5', '#fdd835'][Math.floor(r * 4)]; c.fillRect(-5, -1.3, 9, 2.6); c.beginPath(); c.moveTo(4, -1.3); c.lineTo(6.5, 0); c.lineTo(4, 1.3); c.fill(); break;
    case 'puddle': c.fillStyle = '#9fdcf499'; ell(c, x, y, 8 + r * 4, 4 + r * 2); c.fill(); c.fillStyle = '#ffffff99'; ell(c, x - 3, y - 1, 2.4, 1); c.fill(); break;
    case 'towel': c.translate(x, y); c.rotate((r - .5) * .6); const tc = ['#ef5350', '#42a5f5', '#ffca28', '#ab47bc'][Math.floor(r * 4)]; c.fillStyle = tc; c.fillRect(-7, -10, 14, 20); c.fillStyle = '#fff'; for (let i = -7; i < 10; i += 6) c.fillRect(-7, i, 14, 2.4); c.strokeStyle = '#0003'; c.lineWidth = 1; c.strokeRect(-7, -10, 14, 20); break;
    case 'duck': c.fillStyle = '#ffd600'; ell(c, x, y, 5, 3.6); c.fill(); circ(c, x + 3.4, y - 3, 2.6); c.fill(); c.fillStyle = '#ff8f00'; c.fillRect(x + 5.4, y - 3, 2.4, 1.4); c.fillStyle = '#111'; circ(c, x + 3.8, y - 3.6, .6); c.fill(); break;
    case 'flipflop': for (const s of [-1, 1]) { c.fillStyle = '#26c6da'; ell(c, x + s * 3.5, y + s, 2.6, 5); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = .8; c.beginPath(); c.moveTo(x + s * 3.5 - 2, y + s - 1); c.lineTo(x + s * 3.5, y + s - 3); c.lineTo(x + s * 3.5 + 2, y + s - 1); c.stroke(); } break;
    case 'bag': c.fillStyle = ['#ec407a', '#7e57c2', '#26a69a', '#ffa726'][Math.floor(r * 4)]; c.fillRect(x - 5, y - 4, 10, 9); c.strokeStyle = OL; c.lineWidth = 1; c.strokeRect(x - 5, y - 4, 10, 9); c.beginPath(); c.arc(x, y - 4, 3, Math.PI, 0); c.stroke(); c.fillStyle = '#fff8'; c.fillRect(x - 3, y - 1, 6, 1.6); break;
    case 'receipt': c.translate(x, y); c.rotate(rot); c.fillStyle = '#fff'; c.fillRect(-2.5, -6, 5, 12); c.fillStyle = '#0003'; for (let i = -4; i < 5; i += 2) c.fillRect(-1.6, i, 3.2, .7); break;
    case 'fruit': for (let i = 0; i < 3; i++) { c.fillStyle = ['#e53935', '#ff9800', '#c0ca33'][i]; circ(c, x + (hsh(tx, ty, i) - .5) * 12, y + (hsh(ty, tx, i) - .5) * 10, 2.8); c.fill(); c.fillStyle = '#fff6'; circ(c, x + (hsh(tx, ty, i) - .5) * 12 - .8, y + (hsh(ty, tx, i) - .5) * 10 - .8, .9); c.fill(); } break;
    case 'crate': c.fillStyle = '#c9965a'; c.fillRect(x - 6, y - 5, 12, 10); c.strokeStyle = '#7a5428'; c.lineWidth = 1.2; c.strokeRect(x - 6, y - 5, 12, 10); c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.stroke(); c.fillStyle = '#e53935'; circ(c, x - 2, y - 3, 1.6); c.fill(); circ(c, x + 2, y - 3, 1.6); c.fill(); break;
    case 'books': for (let i = 0; i < 3; i++) { c.fillStyle = ['#c62828', '#1565c0', '#2e7d32', '#f9a825'][(i + Math.floor(r * 4)) % 4]; c.fillRect(x - 6 + i * .8, y + 3 - i * 3, 12 - i * 1.6, 3); c.fillStyle = '#fff6'; c.fillRect(x - 5 + i * .8, y + 3.6 - i * 3, 9 - i * 1.6, .7); } break;
    case 'coffee': c.fillStyle = '#fff'; circ(c, x, y, 3.4); c.fill(); c.strokeStyle = OL; c.lineWidth = 1; c.stroke(); c.fillStyle = '#6d4c41'; circ(c, x, y, 2.2); c.fill(); c.fillStyle = '#8d6e6355'; ell(c, x + 6, y + 3, 4, 2); c.fill(); break;
    case 'plant': c.fillStyle = 'rgba(0,0,0,.2)'; ell(c, x + 1, y + 5, 6, 2.5); c.fill(); c.fillStyle = '#b5653a'; c.fillRect(x - 4, y - 1, 8, 6); c.strokeStyle = OL; c.lineWidth = 1; c.strokeRect(x - 4, y - 1, 8, 6); c.fillStyle = '#43a047'; for (let i = 0; i < 5; i++) { c.save(); c.translate(x, y - 1); c.rotate(-1.3 + i * .65); ell(c, 0, -5, 2, 5); c.fill(); c.restore(); } break;
    case 'popcorn': for (let i = 0; i < 7; i++) { c.fillStyle = i % 3 ? '#fff8dc' : '#ffe082'; circ(c, x + (hsh(tx, ty, i) - .5) * 16, y + (hsh(ty, tx, i) - .5) * 12, 1.6); c.fill(); } break;
    case 'ticket': c.translate(x, y); c.rotate(rot); c.fillStyle = ['#ffca28', '#ef5350', '#4fc3f7'][Math.floor(r * 3)]; c.fillRect(-5, -2.5, 10, 5); c.fillStyle = '#0004'; c.fillRect(1.5, -2.5, .6, 5); break;
    case 'cup': c.translate(x, y); c.rotate(rot); c.fillStyle = '#e53935'; c.fillRect(-2.5, -4, 5, 8); c.fillStyle = '#fff'; c.fillRect(-2.5, -1, 5, 2); c.fillStyle = '#29b6f655'; ell(c, 5, 2, 4, 2.2); c.fill(); break;
    case 'news': c.translate(x, y); c.rotate((r - .5) * .8); c.fillStyle = '#eceae2'; c.fillRect(-7, -5, 14, 10); c.fillStyle = '#333'; c.fillRect(-6, -4, 12, 2); c.fillStyle = '#0004'; for (let i = -1; i < 4; i += 1.6) { c.fillRect(-6, i, 5.4, .6); c.fillRect(.6, i, 5.4, .6); } break;
    case 'crack': c.strokeStyle = '#0003'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 8, y - 3); c.lineTo(x - 3, y); c.lineTo(x + 1, y - 2); c.lineTo(x + 7, y + 3); c.moveTo(x + 1, y - 2); c.lineTo(x + 3, y - 7); c.stroke(); break;
    case 'case': c.fillStyle = ['#5c6bc0', '#ef5350', '#26a69a', '#8d6e63'][Math.floor(r * 4)]; rr(c, x - 6, y - 5, 12, 10, 2); c.fill(); c.strokeStyle = OL; c.lineWidth = 1; c.stroke(); c.fillStyle = '#0005'; c.fillRect(x - 2, y - 7, 4, 2); c.fillStyle = '#fff6'; c.fillRect(x - 6, y - 1, 12, 1.2); break;
    case 'arrow': c.translate(x, y); c.rotate(Math.floor(r * 4) * Math.PI / 2); c.fillStyle = '#ffd21f88'; c.beginPath(); c.moveTo(8, 0); c.lineTo(1, -6); c.lineTo(1, -2.5); c.lineTo(-8, -2.5); c.lineTo(-8, 2.5); c.lineTo(1, 2.5); c.lineTo(1, 6); c.fill(); break;
    case 'rope': c.fillStyle = '#c8a03a'; circ(c, x - 9, y, 2.2); c.fill(); circ(c, x + 9, y, 2.2); c.fill(); c.strokeStyle = '#b71c1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 9, y); c.quadraticCurveTo(x, y + 6, x + 9, y); c.stroke(); break;
    case 'confetti': for (let i = 0; i < 9; i++) { c.fillStyle = ['#ff4081', '#ffd740', '#40c4ff', '#69f0ae', '#e040fb'][i % 5]; c.save(); c.translate(x + (hsh(tx, ty, i) - .5) * 20, y + (hsh(ty, tx, i) - .5) * 18); c.rotate(i); c.fillRect(-1.5, -.8, 3, 1.6); c.restore(); } break;
    case 'balloon': c.strokeStyle = '#0006'; c.lineWidth = .7; c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x + 3, y + 8, x, y + 12); c.stroke(); c.fillStyle = ['#ff5252', '#ffd740', '#40c4ff', '#b388ff'][Math.floor(r * 4)]; ell(c, x, y, 4.5, 5.5); c.fill(); c.strokeStyle = OL; c.lineWidth = 1; c.stroke(); c.fillStyle = '#fff8'; ell(c, x - 1.6, y - 2, 1.2, 1.8); c.fill(); break;
  }
}
function decorWalls(c, map, th, at) {
  const D = DECOR[map.theme]; if (!D) return;
  if (D.bunting) { // strings of party flags along the top fence
    for (let y = 0; y < MH; y++) { const row = []; for (let x = 0; x < MW; x++) row.push(at(x, y) === '#' && '.,'.includes(at(x, y + 1)));
      for (let x = 0; x < MW; x++) { if (!row[x]) continue; let e = x; while (e + 1 < MW && row[e + 1]) e++; if (e - x >= 3 && y < 2) { const X0 = x * TILE, X1 = (e + 1) * TILE, Y0 = y * TILE + TILE - 4; c.strokeStyle = '#555'; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, Y0); for (let s = 0; s <= 12; s++) { const xx = X0 + (X1 - X0) * s / 12; c.lineTo(xx, Y0 + Math.sin(s / 12 * Math.PI * ((e - x) / 4)) * 3 + 3); } c.stroke(); for (let f = X0 + 6; f < X1 - 4; f += 10) { const fy = Y0 + 3 + Math.sin((f - X0) / (X1 - X0) * Math.PI * ((e - x) / 4)) * 3; c.fillStyle = ['#ff4081', '#ffd740', '#40c4ff', '#69f0ae'][Math.floor(f / 10) % 4]; c.beginPath(); c.moveTo(f - 3, fy); c.lineTo(f + 3, fy); c.lineTo(f, fy + 7); c.fill(); } } x = e; } }
    return;
  }
  for (let y = 0; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    if (at(x, y) !== '#' || !'.,'.includes(at(x, y + 1)) || at(x - 1, y) !== '#' || at(x + 1, y) !== '#') continue;
    if (x % 3 !== 1 || !D.wall.length) continue; // keep them spaced out
    if (hsh(x * 3, y * 5, 91) > D.wn * 1.9) continue;
    const kind = D.wall[Math.floor(hsh(x, y, 92) * D.wall.length)], X = x * TILE + 16, Y = y * TILE + TILE - 6, r = hsh(x, y, 93);
    c.save(); wallItem(c, kind, X, Y, r, D.sign); c.restore();
  }
}
function wallItem(c, k, x, y, r, sign) {
  const sh = () => { c.fillStyle = 'rgba(0,0,0,.22)'; };
  switch (k) {
    case 'poster': { const col = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28', '#ab47bc'][Math.floor(r * 5)]; sh(); c.fillRect(x - 7, y - 7, 15, 17); c.fillStyle = '#fff'; c.fillRect(x - 8, y - 9, 15, 17); c.fillStyle = col; c.fillRect(x - 6, y - 7, 11, 8); c.fillStyle = '#0005'; c.fillRect(x - 6, y + 3, 11, 1.2); c.fillRect(x - 6, y + 5.4, 7, 1.2); c.fillStyle = '#fff'; circ(c, x - .5, y - 3, 2.2); c.fill(); break; }
    case 'art': { sh(); c.fillRect(x - 8, y - 7, 17, 15); c.fillStyle = '#fff'; c.fillRect(x - 9, y - 9, 17, 15); c.strokeStyle = '#e53935'; c.lineWidth = 1.2; c.beginPath(); c.arc(x - 4, y - 4, 2.5, 0, 7); c.stroke(); c.strokeStyle = '#1e88e5'; c.beginPath(); c.moveTo(x - 7, y + 4); c.lineTo(x - 3, y); c.lineTo(x, y + 3); c.lineTo(x + 5, y - 3); c.stroke(); c.fillStyle = '#fdd835'; circ(c, x + 4, y - 5, 2); c.fill(); break; }
    case 'clock': sh(); circ(c, x + 1, y + 1, 7); c.fill(); circ(c, x, y - 1, 7); fs(c, '#fff', OL, 1.6); c.strokeStyle = '#222'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y - 1); c.lineTo(x, y - 5.5); c.moveTo(x, y - 1); c.lineTo(x + 3.5, y); c.stroke(); break;
    case 'window': sh(); c.fillRect(x - 10, y - 7, 21, 14); c.fillStyle = '#5d4037'; c.fillRect(x - 11, y - 9, 21, 14); c.fillStyle = '#b3e5fc'; c.fillRect(x - 9.5, y - 7.5, 8.5, 11); c.fillRect(x + .5, y - 7.5, 8, 11); c.fillStyle = '#fff9'; c.fillRect(x - 8, y - 6, 2, 8); break;
    case 'frame': { sh(); c.fillRect(x - 9, y - 9, 19, 17); c.fillStyle = '#c8a03a'; c.fillRect(x - 10, y - 11, 19, 17); c.fillStyle = ['#3e5c76', '#6d4c41', '#2e7d32', '#283593'][Math.floor(r * 4)]; c.fillRect(x - 8, y - 9, 15, 13); c.fillStyle = ['#ffcc80', '#fff59d', '#ef9a9a', '#b2ebf2'][Math.floor(r * 4)]; if (r > .5) { circ(c, x - .5, y - 3.5, 3.2); c.fill(); c.fillRect(x - 4, y, 7, 4); } else { c.beginPath(); c.moveTo(x - 8, y + 4); c.lineTo(x - 3, y - 4); c.lineTo(x + 1, y + 1); c.lineTo(x + 4, y - 2); c.lineTo(x + 7, y + 4); c.fill(); } break; }
    case 'sign': case 'sale': { const txt = k === 'sale' ? pick2(['SALE', '50% OFF', 'NEW!'], r) : (sign || 'SIGN'); c.font = 'bold 6.5px Rubik'; const w = Math.max(20, c.measureText(txt).width + 8); sh(); c.fillRect(x - w / 2 + 1, y - 6, w, 11); c.fillStyle = k === 'sale' ? '#e53935' : '#263238'; rr(c, x - w / 2, y - 8, w, 11, 2); c.fill(); c.fillStyle = k === 'sale' ? '#fff' : '#ffd21f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y - 2.4); break; }
    case 'neon': { const col = ['#ff4fd8', '#40c4ff', '#ffee58'][Math.floor(r * 3)]; c.shadowColor = col; c.shadowBlur = 8; c.strokeStyle = col; c.lineWidth = 2; if (r > .5) { c.beginPath(); c.arc(x, y - 3, 5, Math.PI * .1, Math.PI * 1.9); c.stroke(); } else { c.beginPath(); c.moveTo(x - 6, y - 7); c.lineTo(x - 2, y + 1); c.lineTo(x + 2, y - 7); c.lineTo(x + 6, y + 1); c.stroke(); } break; }
    case 'movie': { sh(); c.fillRect(x - 6, y - 9, 14, 19); c.fillStyle = '#111'; c.fillRect(x - 7, y - 11, 14, 19); c.fillStyle = ['#e53935', '#7e57c2', '#00897b'][Math.floor(r * 3)]; c.fillRect(x - 6, y - 10, 12, 12); c.fillStyle = '#ffd21f'; c.fillRect(x - 6, y + 3, 12, 2); c.fillStyle = '#fff'; circ(c, x, y - 4, 2.6); c.fill(); break; }
    case 'board': { sh(); c.fillRect(x - 12, y - 7, 25, 13); c.fillStyle = '#1a1d24'; c.fillRect(x - 13, y - 9, 25, 13); for (let i = 0; i < 3; i++) { c.fillStyle = '#ffb300'; c.fillRect(x - 11, y - 7 + i * 3.6, 10, 1.6); c.fillStyle = i === 1 ? '#66ff88' : '#ffffffaa'; c.fillRect(x + 1, y - 7 + i * 3.6, 8, 1.6); } break; }
    case 'ring': sh(); circ(c, x + 1, y + 1, 7); c.fill(); circ(c, x, y - 1, 7); fs(c, '#ff7043', OL, 1.5); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.save(); c.translate(x, y - 1); c.rotate(i * Math.PI / 2 + .4); c.fillRect(-1.6, -7, 3.2, 3.5); c.restore(); } c.fillStyle = '#57b5d8'; circ(c, x, y - 1, 3.4); c.fill(); break;
    case 'birdhouse': c.fillStyle = '#8d6e63'; c.fillRect(x - 4, y - 6, 8, 8); c.fillStyle = '#c62828'; c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x, y - 11); c.lineTo(x + 6, y - 6); c.fill(); c.fillStyle = '#222'; circ(c, x, y - 2.5, 1.6); c.fill(); break;
  }
}
// rooftops of the city around the office tower (seen from above)
function officeCity(c, PAD) {
  const W = (MW + PAD * 2) * TILE, H = (MH + PAD * 2) * TILE, ox = -PAD * TILE, oy = -PAD * TILE;
  c.fillStyle = '#3a4250'; c.fillRect(ox, oy, W, H); // streets
  c.fillStyle = '#f5e17a'; for (let x = ox; x < ox + W; x += 22) { c.fillRect(x, oy + 13, 10, 2); c.fillRect(x, oy + H - 15, 10, 2); }
  const roofs = ['#8d99ae', '#6c7a91', '#a3a8b4', '#7b6f8f', '#5f7c8a'];
  for (let i = 0; i < 46; i++) {
    const side = i % 4, w = 40 + hsh(i, 2) * 70, h = 34 + hsh(i, 3) * 30; let x, y;
    if (side < 2) { x = ox + (i / 2 | 0) * 58 % W; y = side ? oy + H - h - 22 : oy + 22; }
    else { x = side === 2 ? ox + 6 : ox + W - 6 - 70; y = oy + 30 + ((i / 4 | 0) * 70) % (H - 60); }
    const col = roofs[i % roofs.length];
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + 4, y + 5, w, h);
    c.fillStyle = col; c.fillRect(x, y, w, h); c.strokeStyle = shade(col, -.25); c.lineWidth = 2; c.strokeRect(x + 1, y + 1, w - 2, h - 2);
    c.fillStyle = shade(col, -.12); c.fillRect(x + 6, y + 6, 12, 9); c.fillStyle = '#cfd8dc'; circ(c, x + w - 12, y + 12, 5); c.fill(); c.strokeStyle = '#90a4ae'; c.lineWidth = 1; c.stroke();
    if (hsh(i, 9) > .6) { c.fillStyle = '#4caf50'; for (let k = 0; k < 3; k++) { circ(c, x + 10 + k * 9, y + h - 10, 4); c.fill(); } }
    if (hsh(i, 8) > .75) { c.strokeStyle = '#ffffffaa'; c.lineWidth = 1.5; c.beginPath(); c.arc(x + w / 2, y + h / 2, 7, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.font = 'bold 8px Rubik'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H', x + w / 2, y + h / 2 + .5); }
  }
}
function pick2(a, r) { return a[Math.floor(r * a.length) % a.length]; }
