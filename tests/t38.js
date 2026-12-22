// Shadows hide you, and the police dog (place 8 onwards) tracks, barks and can be fooled.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1024, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); const ok = (n, v) => { console.log(n, v ? 'ok' : 'FAIL'); if (!v) errs.push(n); };
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(600);
  await p.evaluate(() => {
    window.go = (mi, d = 0) => { KT.SAVE.introStyle = 'plan'; KT.start(mi, d, 'front'); KT.HUD.paused = true; KT.G.intro = null; return KT.G; };
    window.run = (s, f) => { for (let i = 0; i < s * 60; i++) { f && f(i); KT.step(1 / 60); if (KT.G.over) return; } };
    // calm level with one far-away handler + the dog already on duty
    window.dogUp = mi => { const G = go(mi); G.policeIn = true; KT.spawn(1); G.alertT = 0; const D = G.dog; if (!D) return null; D.wait = 0; D.cd = 0; G.cops = [D.h]; D.h.enterDelay = 0; D.h.state = 'patrol'; D.h.blind = 99; return D; };
  });
  const cov = await p.evaluate(() => [...Array(12)].map((_, i) => { const G = go(i); let f = 0, n = 0; for (let y = 0; y < 136; y++) for (let x = 0; x < 208; x++) if ('.,'.includes(G.grid[y >> 3][x >> 3])) { f++; if (G.shade[y * 208 + x] > 120) n++; } return Math.round(n / f * 100); }));
  console.log('dark floor % per map', cov.join(' ')); ok('every map has some shadow', cov.every(c => c >= 5 && c <= 40));
  // every shadow touches something solid: no loose patches (flood each dark blob, it must reach a wall, plant or piece of furniture)
  const loose = await p.evaluate(() => [...Array(12)].map((_, i) => { const G = go(i), S = G.shade, seen = new Uint8Array(S.length); let bad = 0; for (let s = 0; s < S.length; s++) { if (S[s] <= 120 || seen[s]) continue; const q = [s]; seen[s] = 1; let touch = false, n = 0; while (q.length) { const k = q.pop(), x = k % 208, y = k / 208 | 0; n++; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X > 207 || Y > 135) continue; if ('#TtH'.includes(G.grid[Y >> 3][X >> 3])) touch = true; const j = Y * 208 + X; if (S[j] > 120 && !seen[j]) { seen[j] = 1; q.push(j); } } } if (!touch && n > 3) bad++; } return bad; }));
  console.log('loose shadows', loose.join(' ')); ok('every shadow belongs to an object', loose.every(n => !n));
  // same cop, same distance: time until chase in the light vs in a dark patch
  const spot = await p.evaluate(() => { const T = shade => { const G = go(3); const c = G.cops[0]; G.cops = [c]; G.policeIn = true; const pl = G.p; let s = 0; 
      for (const v of [...Array(26 * 17).keys()]) { const x = v % 26 * 32 + 16, y = Math.floor(v / 26) * 32 + 16; if (KT.solid(x, y) || KT.solid(x + 32, y) || KT.solid(x + 64, y)) continue; pl.x = x; pl.y = y; c.x = x + 60; c.y = y; break; }
      G.shade.fill(shade ? 255 : 0); G.kids = []; const x0 = pl.x, y0 = pl.y;
      for (let i = 0; i < 900; i++) { c.x = x0 + 60; c.y = y0; c.face = Math.PI; pl.x = x0; pl.y = y0; KT.step(1 / 60); s += 1 / 60; if (c.state === 'chase') return s; } return 99; }; return [T(false), T(true)]; });
  console.log('seconds to be spotted, light vs dark', spot.map(x => x.toFixed(2)).join(' ')); ok('dark is at least twice as slow', spot[1] > spot[0] * 2);
  const none = await p.evaluate(() => [0, 6].map(i => { const G = go(i); KT.spawn(1); return !!G.dog; })), has = await p.evaluate(() => [7, 8, 9, 10, 11].map(i => { const G = go(i); KT.spawn(1); return !!G.dog; }));
  ok('no dog before place 8', none.every(x => !x)); ok('dog from place 8 on', has.every(Boolean));
  // lay a trail by walking to a spot, put the dog on its start, see how it ends
  const trial = kind => p.evaluate(kind => { const out = []; for (const mi of [7, 8, 9, 10, 11]) {
      const D = dogUp(mi), G = KT.G, pl = G.p; G.kids = []; if (kind !== 'vent') G.vents = []; const x0 = pl.x, y0 = pl.y; D.cd = 99; const hold = () => { D.x = D.h.x = 40; D.h.y = D.y = 40; D.wait = .1; D.h.state = 'patrol'; D.h.wait = 9; };
      const far = kind === 'hide' ? G.hides.filter(h => KT.astar(pl.x, pl.y, h.x, h.y)).sort((a, b) => Math.hypot(a.x - x0, a.y - y0) - Math.hypot(b.x - x0, b.y - y0)).find(h => Math.hypot(h.x - x0, h.y - y0) > 150) : null;
      if (kind === 'hide') KT.goHide(far); else if (kind === 'vent') { const v = G.vents[0]; pl.path = KT.astar(pl.x, pl.y, v.a[0], v.a[1]); } else { const w = G.wps.filter(w => Math.hypot(w.x - x0, w.y - y0) > 200)[0]; pl.path = KT.astar(x0, y0, w.x, w.y); }
      for (let i = 0; i < 60 * 14 && (pl.path.length || pl.crawl); i++) { hold(); if (pl.hidden) pl.hidden.t = 0; KT.step(1 / 60); }
      pl.ventCd = 99; // don't crawl straight back
      if (kind === 'swap') { pl.disg = Object.assign({}, G.ch.look); }
      const s0 = kind === 'vent' ? G.scent.filter(s => Math.hypot(s.x - G.scent[0].x, s.y - G.scent[0].y) < 150)[0] : G.scent[0]; D.wait = 0; D.cd = 0; D.x = D.h.x = s0.x; D.y = D.h.y = s0.y; let track = false, bark = false, t = 0;
      for (; t < 16 && !bark; t += 1 / 60) { if (pl.hidden) pl.hidden.t = 0; D.h.blind = 9; KT.step(1 / 60); if (D.state === 'track') track = true; if (D.state === 'bark') bark = true; if (track && D.state === 'heel') break; if (G.over) break; }
      out.push([mi + 1, track, bark, +t.toFixed(1)]); } return out; }, kind);
  for (const [k, want] of [['open', true], ['hide', true], ['vent', false], ['swap', false]]) { const r = await trial(k); console.log(k, JSON.stringify(r)); ok(k + (want ? ': dog finds you' : ': dog is fooled'), r.every(x => x[2] === want)); }
  await b.close(); console.log('errors', errs);
})();
