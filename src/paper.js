// ===== THE MORNING PRESS (Mark picked it from the daily ideas): after a job a newspaper lands on the table =====
// The front page is about what you really did: every headline and sentence in NEWS has a test, and only true ones are printed.
// Heists and second visits only: Story Mode tells its own story, modes and the tutorial have their own endings. Shown inside Scenes.van.
const PAPER_T = 7, PAPER_NAME = 'The Morning Ledger';
const NEWS = [ // the best story first. on: is it true, h: headlines, s: the line under it, b: the same fact as a sentence further down
  { id: 'gold', on: F => F.gold, h: ['GOLDEN CANDY GONE', 'WALL SAFE OPENED, GOLD GONE'], s: F => `The thief knew the code. ${F.at} will not say how.`, b: 'The wall safe was opened with the right code.' },
  { id: 'ghost', on: F => F.ghost, h: ['{P} ROBBED, NOBODY SAW A THING', 'NO WITNESSES AT {P}'], s: () => 'Not one person saw the thief come or go.', b: 'Nobody reported seeing the thief.' },
  { id: 'safe', on: F => F.safe, h: ['SAFE DRILLED OPEN AT {P}', '{P} SAFE FOUND EMPTY'], s: () => 'The drill ran for twenty seconds. Nobody stopped it.', b: 'A floor safe was drilled open and emptied.', pic: 'safe' },
  { id: 'radio', on: F => F.radio, h: ['THIEF ANSWERED POLICE RADIO', 'POLICE CAR SENT HOME BY THIEF'], s: () => 'A calm voice called it a false alarm. It was not an officer.', b: 'A voice on the police radio sent a patrol car away.' },
  { id: 'chase', on: F => F.chased > 2, h: ['THIEF ESCAPES AFTER LONG CHASE', '{P}: LONG CHASE, NO ARREST'], s: F => `Police had the thief in sight ${F.chased} times and lost them each time.`, b: F => `Police gave chase ${F.chased} times.`, pic: 'chase' },
  { id: 'hole', on: F => F.hole, h: ['THIEF GONE THROUGH A MANHOLE', 'ESCAPE UNDER {P}'], s: () => 'The van waited at the gate for nobody.', b: 'The thief left through a manhole.' },
  { id: 'close', on: F => F.close, h: ['POLICE WERE A STEP AWAY', 'SO CLOSE AT {P}'], s: () => 'An officer almost had the thief, then had nobody.', b: 'One officer came within a step of an arrest.', pic: 'chase' },
  { id: 'hoodie', on: F => F.disg, h: ['THIEF WORE A STOLEN HOODIE', 'POLICE LOOKED FOR THE WRONG CLOTHES'], s: () => 'The thief changed clothes in the middle of the job.', b: 'A hoodie is also missing.' },
  { id: 'vent', on: F => F.vents > 1, h: ['THIEF USED THE VENTS', 'SOMEBODY IN THE WALLS AT {P}'], s: F => `Officers counted ${F.vents} trips through the air ducts.`, b: 'The thief moved around through the air vents.' },
  { id: 'fast', on: F => F.secs < 75, h: ['OVER IN {T} SECONDS', '{P} EMPTIED IN {T} SECONDS'], s: () => 'The van was gone before most people looked up.', b: '' },
  { id: 'run', on: F => F.chased > 0, h: ['THIEF OUTRUNS POLICE', 'POLICE LOSE THIEF AT {P}'], s: () => 'Officers gave chase on foot. They came back alone.', b: 'Police gave chase and lost the thief.', pic: 'chase' },
  { id: 'told', on: F => F.told, h: ['WITNESSES TALKED, THIEF WALKED', 'POLICE WARNED AT {P}, TOO LATE'], s: () => 'People told the officers where to look. It did not help.', b: 'Witnesses pointed the thief out to officers.' },
  { id: 'plain', on: () => true, h: ['{P} ROBBED IN THE NIGHT', 'MASKED THIEF HITS {P}'], s: () => 'Police have no name and no face to show.', b: '' },
];
function paperNews(total) { // called once, when the job is won and everything about it is known
  if (G.tut || G.mode || G.story != null) return null; const S = G.stat, L = G.loot, told = S.tattled + (S.told || 0), m = G.map;
  const F = { at: m.name.split(',')[0], gold: !!(G.vault && G.vault.gold), safe: !!(L && L.safe && L.safe.st === 'empty'), radio: !!(G.rad && G.rad.left < ASK_MAX), chased: S.chased, hole: !!G.viaExit, close: S.close || 0, disg: S.disgSnatch > 0, vents: S.vent, secs: Math.round(G.t), told: told > 0, ghost: S.chased === 0 && !told && !S.call };
  const all = NEWS.filter(q => q.on(F)), top = all.find(q => q.id !== SAVE.paper) || all[0]; SAVE.paper = top.id; // never the same story twice in a row, if there is another one
  const mins = Math.floor(F.secs / 60), sec = F.secs % 60, time = [mins && `${mins} minute${mins > 1 ? 's' : ''}`, sec && `${sec} second${sec > 1 ? 's' : ''}`].filter(Boolean).join(' and ');
  const body = [`${G.total} children had their pockets emptied in ${time || 'no time'}.`, ...all.filter(q => q !== top && q.b && !(top.id === 'chase' && q.id === 'run') && !(q.id === 'run' && F.chased > 2)).slice(0, 2).map(q => typeof q.b === 'function' ? q.b(F) : q.b), 'The thief wore a mask.'];
  const pic = top.pic || (F.chased && !F.ghost ? 'chase' : 'scene');
  return { id: top.id, head: pick(top.h).replace('{P}', F.at.toUpperCase()).replace('{T}', F.secs), sub: top.s(F), body, pic, cap: { safe: 'The safe, as the police found it.', chase: 'The only picture of the thief.', scene: `${F.at}, the morning after.` }[pic], take: money(total), no: fileNo(), rain: !!G.storm, seed: Math.floor(Math.random() * 999) };
}

// ----- the picture: a corner of the real level, printed in one ink -----
function paperSpot(seed) { // an open bit of floor with a lot standing around it
  const open = (x, y) => !solidAt(x, y) && 'WHO'.indexOf(G.grid[y][x]) < 0, L = [];
  for (let y = 4; y < MH - 3; y++) for (let x = 5; x < MW - 5; x++) { if (![-2, -1, 0, 1, 2].every(d => open(x + d, y) && open(x + d, y - 1))) continue; let n = 0; for (let b = -3; b < 2; b++) for (let a = -4; a < 5; a++) { const q = G.grid[y + b][x + a]; n += 'tTH'.includes(q) ? 1 : q === '#' || q === 'W' ? -.4 : 0; } L.push([n, x * TILE + 16, y * TILE + 20]); }
  L.sort((a, b) => b[0] - a[0]); return L.length ? L[seed % Math.min(6, L.length)].slice(1) : [MW * TILE / 2, MH * TILE / 2];
}
function paperPhoto(N, w, h) {
  const cv = document.createElement('canvas'); cv.width = w = Math.round(w); cv.height = h = Math.round(h); const c = cv.getContext('2d', { willReadFrequently: true }), S = G.loot && G.loot.safe, safe = N.pic === 'safe' && S, [x, y] = safe ? [S.x, S.y + 30] : paperSpot(N.seed);
  const vw = 236, k = w / vw, vh = h / k, x0 = clamp(x - vw / 2, -40, MW * TILE + 40 - vw), y0 = clamp(y - Math.max(vh * .68, Math.min(vh - 16, 80)), -40, MH * TILE + 40 - vh), pr = G.pr; c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.save(); c.scale(k, k); c.translate(-x0, -y0); c.lineJoin = c.lineCap = 'round';
  c.drawImage(pr.cv, -pr.pad * TILE, -pr.pad * TILE, pr.cv.width / pr.scale, pr.cv.height / pr.scale);
  const cop = Object.assign({ skin: '#b98a62', hair: '#1d1712', hs: 'short' }, (COPSKINS.find(q => q.id === (SAVE.eqSkins || [])[0]) || COPSKINS[0]).look, { torch: false }), who = (o, a, b, t, f, mv, e) => { ell(c, a, b + 1, 11, 4); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); drawPerson(c, o, a, b, t, f, 1.12, mv, e); };
  if (N.pic === 'chase') { // caught on the move: the thief smeared, the officer a few steps behind
    who(cop, x + 62, y - 3, 1.1, Math.PI * .94, 'run'); for (const [d, a] of [[13, .2], [8, .3], [3.5, .5], [0, 1]]) { c.globalAlpha = a; drawPerson(c, Object.assign({}, G.ch.look, { sack: G.ch.look.sack ? .9 : false }), x - 26 + d, y + 8, .42, Math.PI * .9, 1.12, 'sprint'); } c.globalAlpha = 1;
  } else {
    if (safe) { c.drawImage(lootPic('out'), S.x - LP.w / 2, S.y + 13 - LP.y, LP.w, LP.h); shape(c, shd(SAFE_COL, -.16), S.x - 11, S.y - 9.4, S.x - 17, S.y - 4.4, S.x - 17, S.y + 15.4, S.x - 11, S.y + 10.4); }
    who(cop, x + (safe ? 44 : 34), y - 2, 4.2, Math.PI * .8, false); if (!safe) who(Object.assign({}, cop, { hat: null, hs: 'short', hair: '#2b2119' }), x - 58, y - 12, 5.1, .5, false);
    [[-22, 6], [6, 13], [-42, 14]].forEach(([a, b], i) => { const X = x + a, Y = y + b; c.fillStyle = 'rgba(0,0,0,.5)'; ell(c, X + 1, Y + .6, 7, 2.2); c.fill(); shape(c, '#e9e2c6', X - 5, Y, X - 3.4, Y - 9, X + 3.4, Y - 9, X + 5, Y); c.fillStyle = '#111'; c.font = '700 8px Oswald, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(i + 1, X, Y - 1.4); }); // numbered markers
  }
  c.restore();
  const im = c.getImageData(0, 0, w, h), D = im.data, H = new Uint32Array(256), n = w * h, V = new Float32Array(n), cx = w * .5, cy = h * .58, R = w * .62;
  for (let i = 0; i < n; i++) { const l = V[i] = D[i * 4] * .3 + D[i * 4 + 1] * .59 + D[i * 4 + 2] * .11; H[l | 0]++; }
  let lo = 0, hi = 255, a = 0; while ((a += H[lo]) < n * .03) lo++; a = 0; while ((a += H[hi]) < n * .015) hi--; const g = Math.max(20, hi - lo), dot = Math.max(2.2, w / 210) * 1.5708;
  for (let i = 0; i < n; i++) { const X = i % w, Y = (i / w) | 0, r = Math.hypot(X - cx, (Y - cy) * 1.25) / R; let v = clamp((V[i] - lo) / g, 0, 1); v = Math.pow(v, .72) * (1.12 - .62 * r * r); // flash in the middle, dark corners
    v += (hsh(X, Y, 5) - .5) * .13 + Math.sin((X + Y) / dot) * Math.sin((X - Y) / dot) * .06; v = clamp(v, 0, 1); D[i * 4] = 26 + 186 * v; D[i * 4 + 1] = 25 + 180 * v; D[i * 4 + 2] = 24 + 160 * v; }
  c.putImageData(im, 0, 0); return cv;
}

// ----- the front page: u is a hundredth of its width. Wide screens get the picture beside the text, tall ones above it -----
const PRESS = { cv: null, key: '' }, SERIF = "Georgia, 'Times New Roman', serif", INKP = '#1c1a17';
const paperBox = (W, H) => { const wide = W > H * 1.1, r = wide ? .7 : 1.3, w = Math.min(W * (wide ? .84 : .93), H * (wide ? .84 : .82) / r, 980); return { wide, w, h: w * r }; };
function wrapTxt(c, txt, w) { const L = []; let s = ''; for (const q of txt.split(' ')) { const n = s ? s + ' ' + q : q; if (s && c.measureText(n).width > w) { L.push(s); s = q; } else s = n; } if (s) L.push(s); return L; }
function headLines(c, txt, w, max) { // one or two lines, as big as they fit
  const f = "Anton, 'Arial Narrow', sans-serif", W1 = txt.split(' '); c.font = `100px ${f}`; const m = s => c.measureText(s).width / 100; let best = [[txt], Math.min(max, w / m(txt))], even = 1e9;
  for (let i = 1; i < W1.length; i++) { const L = [W1.slice(0, i).join(' '), W1.slice(i).join(' ')], W2 = Math.max(m(L[0]), m(L[1])), z = Math.min(max, w / W2), q = W2 * (/[:,]$/.test(L[0]) ? .75 : 1); if (best[0].length < 2 ? z > best[1] * 1.12 : q < even) { best = [L, z]; even = q; } } c.font = `${best[1]}px ${f}`; return best;
}
function paperPage(N, B, k) {
  const { w, h, wide } = B, u = w / 100, cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); const c = cv.getContext('2d'); c.scale(k, k);
  c.fillStyle = lg(c, 0, 0, w, h, '#d6cdb8', '#cdc4ae', '#bdb39b'); c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = hsh(i, 1, 6) > .5 ? 'rgba(255,250,235,.12)' : 'rgba(60,45,25,.09)'; c.fillRect(hsh(i, 2, 6) * w, hsh(i, 3, 6) * h, u * (.2 + hsh(i, 4, 6) * 1.3), u * .16); }
  const rule = (y, t) => { c.fillStyle = INKP; c.fillRect(u * 3, y, u * 94, Math.max(.7, t * u)); }, put = (s, x, y, font, al = 'left', col = INKP) => { c.font = font; c.textAlign = al; c.fillStyle = col; c.fillText(s, x, y); }; c.textBaseline = 'alphabetic';
  const M = wide ? 1 : 1.25, sm = u * 1.9 * M; put(PAPER_NAME, w / 2, u * (wide ? 8.4 : 10), `700 ${u * (wide ? 7.4 : 9)}px ${SERIF}`, 'center'); // small print in the corners only where there is room for it
  if (wide) { put('WEATHER', u * 3.4, u * 5, `700 ${sm}px Oswald, sans-serif`); put(N.rain ? 'Rain, thunder.' : 'Cold, dark.', u * 3.4, u * 7.6, `italic ${sm}px ${SERIF}`); put('PRICE', u * 96.6, u * 5, `700 ${sm}px Oswald, sans-serif`, 'right'); put('50 cents', u * 96.6, u * 7.6, `italic ${sm}px ${SERIF}`, 'right'); }
  let y = u * (wide ? 10 : 12.4); rule(y, .4); rule(y + u * .75, .13); y += u * (.9 + 2.1 * M); put(`No. ${N.no}`, u * 3.4, y, `${sm}px ${SERIF}`); put('LATE CITY EDITION', w / 2, y, `700 ${sm}px Oswald, sans-serif`, 'center'); put(wide ? 'Late job, early paper' : '50 cents', u * 96.6, y, `italic ${sm}px ${SERIF}`, 'right'); y += u * .8 * M; rule(y, .13);
  const [L, z] = headLines(c, N.head, u * 93, u * (wide ? 9 : 14.5)); c.fillStyle = INKP; c.textAlign = 'center'; y += u * 1.4; for (const s of L) { y += z * 1.02; c.fillText(s, w / 2, y); } y += u * 1.9;
  const photo = (x, y, pw, ph) => { c.drawImage(paperPhoto(N, pw * k, ph * k), x, y, pw, ph); c.strokeStyle = 'rgba(20,18,15,.8)'; c.lineWidth = u * .14; c.strokeRect(x, y, pw, ph); };
  const para = (T, x, y, pw, z, font, lh = 1.28) => { c.font = `${font} ${z}px ${SERIF}`; c.textAlign = 'left'; c.fillStyle = INKP; for (const s of wrapTxt(c, T, pw)) { y += z * lh; c.fillText(s, x, y); } return y; };
  const take = (x, y, pw, z) => { // what is gone, with a ring of red marker somebody on the crew has put round it
    put('STILL MISSING', x + pw / 2, y + z * .5, `700 ${z * .42}px Oswald, sans-serif`, 'center'); put(N.take, x + pw / 2, y + z * 1.62, `${z}px Anton, sans-serif`, 'center'); const tw = Math.min(pw * .5, c.measureText(N.take).width / 2 + z * .42); c.strokeStyle = 'rgba(176,20,30,.82)'; c.lineWidth = z * .085; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 44; i++) { const a = -2.2 + i / 44 * 6.75, q = 1 + i * .0022; c.lineTo(x + pw / 2 + Math.cos(a) * tw * q, y + z * 1.23 + Math.sin(a) * z * .68 * q); } c.stroke(); };
  if (wide) {
    const pw = u * 53, ph = h - y - u * 5.6; photo(u * 3, y, pw, ph); put(N.cap, u * 3, h - u * 2.7, `italic ${u * 2.15}px ${SERIF}`);
    const x = u * 59, tw = u * 38; let b = para(N.sub, x, y - u * .9, tw, u * 3.1, '700', 1.2) + u * 1.3; c.fillStyle = INKP; c.fillRect(x, b, tw, u * .13); const T = N.body.slice(); c.font = `400 ${u * 2.4}px ${SERIF}`; while (T.length > 1 && b + u * .3 + wrapTxt(c, T.join(' '), tw).length * u * 3.07 > h - u * 13.4) T.splice(T.length > 2 ? T.length - 2 : 1, 1); para(T.join(' '), x, b + u * .3, tw, u * 2.4, '400'); take(x, h - u * 11.8, tw, u * 5.6); // what does not fit is not printed
  } else {
    y = para(N.sub, u * 3.4, y - u * 2, u * 93, u * 4.5, '700', 1.2) + u * 2.2; const ph = Math.min(u * 52, h - y - u * 29.5); photo(u * 3, y, u * 94, ph); y += ph + u * 3.9; put(N.cap, u * 3, y, `italic ${u * 3.3}px ${SERIF}`); y += u * 1.4; rule(y, .13); para(N.body.join(' '), u * 3.4, y, u * 52, u * 3.6, '400'); take(u * 60, y + u * 6, u * 36, u * 8);
  }
  c.fillStyle = lg(c, 0, h * .9, 0, h, 'rgba(40,30,15,0)', 'rgba(40,30,15,.3)'); c.fillRect(0, h * .9, w, h * .1); const q = c.createLinearGradient(w * .47, 0, w * .53, 0); q.addColorStop(0, 'rgba(60,45,25,0)'); q.addColorStop(.49, 'rgba(60,45,25,.12)'); q.addColorStop(.51, 'rgba(255,250,235,.07)'); q.addColorStop(1, 'rgba(255,250,235,0)'); c.fillStyle = q; c.fillRect(w * .47, 0, w * .06, h); // the fold at the bottom, and the crease from the post
  return cv;
}
function paintDesk(c, W, H) { // the hideout table from straight above: dark boards, one lamp
  const bh = Math.max(54, H / 7); for (let i = 0; i * bh < H; i++) { const y = i * bh; c.fillStyle = shd('#2a2019', (hsh(i, 1, 8) - .5) * .12); c.fillRect(0, y, W, bh); for (let j = 0; j < 26; j++) { c.fillStyle = `rgba(${hsh(i, j, 9) > .6 ? '120,92,64' : '0,0,0'},${.05 + hsh(i, j, 10) * .1})`; c.fillRect(hsh(i, j, 11) * W * 1.2 - W * .2, y + hsh(i, j, 12) * bh, W * (.1 + hsh(i, j, 13) * .5), .6 + hsh(i, j, 14) * 1.6); } c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, y, W, 2); c.fillStyle = 'rgba(255,220,170,.05)'; c.fillRect(0, y + 2, W, 1); }
  const g = c.createRadialGradient(W * .5, H * .42, 0, W * .5, H * .42, Math.max(W, H) * .62); g.addColorStop(0, 'rgba(255,196,120,.2)'); g.addColorStop(.45, 'rgba(120,80,40,.05)'); g.addColorStop(1, 'rgba(2,2,5,.86)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function paperShot(c, W, H, t, N, once) { // thrown onto the table, then it lies still so you can read it
  const B = paperBox(W, H), key = `${W}x${H}`; if (PRESS.of !== N || PRESS.key !== key) { paperGone(); PRESS.of = N; PRESS.key = key; PRESS.cv = paperPage(N, B, Math.min(2, devicePixelRatio || 1)); }
  c.drawImage(baked('desk' + key, W, H, 1, q => paintDesk(q, W, H)), 0, 0, W, H); const T = .42, a = clamp((t - .1) / T, 0, 1), e = a * a * (1.6 - .6 * a), up = 1 - e, after = Math.max(0, t - .1 - T), s = 1 + up * .75 + after * .0022 - Math.sin(Math.min(1, after / .16) * 3.14) * .008, r = -.022 - up * .55, x = W / 2 + up * W * .3, y = H * .485 + up * H * .75;
  if (a >= 1) once('paper', () => { SFX.sound('paper', .8, .8); SFX.sound('slam', .3, .7); SFX.sound('thud', .6, .9); });
  if (a > 0) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); for (const [d, o] of [[5, .3], [12, .2], [22, .12]]) { const q = d * (.45 + up * 5); c.fillStyle = `rgba(0,0,0,${o})`; c.fillRect(-B.w / 2 - q * .4 + q * .5, -B.h / 2 + q * .5, B.w + q * .8, B.h + q * .5); } for (const [d, col] of [[3, '#8d846f'], [1.6, '#aaa08a']]) { c.fillStyle = col; c.fillRect(-B.w / 2 + d * .4, -B.h / 2 + d, B.w, B.h); } c.drawImage(PRESS.cv, -B.w / 2, -B.h / 2, B.w, B.h); c.restore(); }
  c.save(); c.globalAlpha = .75; vignette(c, W, H, .6); c.restore(); const h = clamp((t - 1.4) * 3, 0, 1); if (h) { c.save(); c.globalAlpha = h * .8; c.font = `500 ${clamp(W / 60, 12, 15)}px Oswald, sans-serif`; c.fillStyle = '#d8d2c2'; c.textBaseline = 'middle'; spaced(c, 'TAP TO CONTINUE', W / 2, H - Math.max(16, H * .035), 2, .5); c.restore(); }
  cutBlack(c, W, H, Math.max(1 - t * 6, (t - PAPER_T + .2) * 5));
}
function paperGone() { if (PRESS.cv) PRESS.cv.width = PRESS.cv.height = 0; PRESS.cv = PRESS.of = null; } // give the memory back
