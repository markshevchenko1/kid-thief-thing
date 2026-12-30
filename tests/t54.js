// Stormy nights: where it can rain, lightning before thunder, two seconds in which nobody hears a snatch, no flicker, sound that starts and stops
const { chromium } = require('playwright'), shots = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), errs = [], p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: shots ? 2 : 1 }); p.on('pageerror', e => errs.push(e.message)); await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(400); await p.mouse.click(5, 5);
  const r = await p.evaluate(async () => {
    const out = [], ok = (v, s) => { if (!v) out.push(s); }, S = KT.SAVE, wait = ms => new Promise(f => setTimeout(f, ms)); let G; Object.assign(S, { tutDone: true, introStyle: 'plan', camTip: true, vaultTip: true, prankTip: true, shadeTip: true, lootTip: true, radTip: true, snd: false });
    const go = (m, storm, d = 1) => { KT.start(m, d, 'front', storm); KT.UI.cur = 'game'; KT.HUD.paused = true; G = KT.G; G.intro = null; G.folk = []; G.dog = null; G.p.ventCd = 9; }, step = n => { for (let i = 0; i < n; i++) KT.step(1 / 60); };
    const away = () => { for (const c of G.cops) { c.x = c.y = 40; c.stun = 99; } }, grab = () => { const k = G.kids.find(k => !k.stolen); for (const o of G.kids) if (o !== k && !o.stolen) { o.x = o.hx = o.tx = 780; o.y = o.hy = o.ty = 480; } k.x = k.hx = k.tx = G.p.x; k.y = k.hy = k.ty = G.p.y + 6; k.wT = 9; KT.step(1 / 60); return k.stolen; };
    const until = f => { for (let i = 0; i < 60 * 30; i++) { if (f()) return true; away(); KT.step(1 / 60); } return false; };
    // where
    for (let m = 0; m < 12; m++) { go(m, true); ok(!!G.storm === [0, 2, 10].includes(m), `map ${m + 1}: storm ${!!G.storm}`); go(m, false); ok(!G.storm, `map ${m + 1}: rains when it should not`); }
    for (const m of [0, 2, 10]) { KT.run('remix', m, 1, 'front', true); ok(KT.G.storm, 'no storm in a remix'); KT.run('night', m, 2, 'front', true); ok(!KT.G.storm, 'storm in nightmare mode'); }
    KT.start(-1, 0, 'front', true); ok(!KT.G.storm, 'storm in the tutorial'); let n = 0; for (let i = 0; i < 80; i++) { KT.start(0, 1, 'front', null); if (KT.G.storm) n++; } ok(n > 14 && n < 52, `rains in ${n} of 80 jobs`);
    // rhythm: lightning, then thunder, and never a flicker
    S.stormTip = false; go(0, true); let L = [], T = [], wb = 0, wt = 0, len = 0; for (let i = 0; i < 60 * 70; i++) { away(); KT.step(1 / 60); G.over = null; const B = KT.bolt(), t = KT.thunder(); if (B > .5 && wb <= .5) L.push(G.t); if (t > 0 && !wt) T.push(G.t); if (t > 0 && T.length === 1) len++; wb = B; wt = t > 0; if (i % 60 === 0) KT.draw(); }
    ok(L.length >= 4 && L.length <= 6, `${L.length} strikes in 70 s`); ok(Math.abs(L.length - T.length) < 2 && T.every((t, i) => t - L[i] > 1 && t - L[i] < 1.4), 'thunder is not just after the lightning'); for (let i = 1; i < L.length; i++) ok(L[i] - L[i - 1] >= 11.9, 'strikes too close together'); ok(Math.abs(len - 120) < 4, `cover of ${len} frames`); ok(S.stormTip, 'no tip');
    // a snatch: under thunder, outside it, and in front of an officer
    for (const m of [0, 2, 10]) {
      go(m, true); ok(until(() => KT.thunder() > .8), 'no thunder'); away(); const a = G.alarm && G.alarm.v; ok(grab(), 'not taken'); ok(!(G.alertT > 0) && !G.policeIn && G.stolen === 1, `map ${m + 1}: heard under thunder`); ok(G.floats.some(f => /UNHEARD/.test(f.txt)), 'does not say so'); if (G.alarm) ok(G.alarm.v - a < .02, 'alarm rose');
      go(m, true); step(30); away(); ok(!KT.thunder() && grab() && G.alertT > 4 && G.policeIn, `map ${m + 1}: a normal snatch stays quiet`);
      go(m, true); until(() => KT.thunder() > .8); const c = G.cops[0]; Object.assign(c, { x: G.p.x + 20, y: G.p.y, stun: 0, blind: 0, face: Math.PI }); ok(grab() && G.alertT > 4 && G.policeIn, `map ${m + 1}: an officer who sees it does nothing`);
      go(m, true); until(() => KT.thunder() > 0); until(() => !KT.thunder()); away(); ok(grab() && G.alertT > 4, `map ${m + 1}: still covered after the thunder`);
    }
    // whole job under thunder: the van still comes
    go(0, true); while (G.stolen < G.total && until(() => KT.thunder() > .5)) { step(8); away(); if (!grab()) break; } ok(G.stolen === G.total && G.vanT > 0 && !G.policeIn, 'quiet job: no van'); G.p.x = G.van.x; G.p.y = G.van.y; ok(until(() => G.over === 'win' || G.over === 'done'), 'quiet job: cannot leave');
    // half a minute on every outdoor map with everything drawn, in and out of a chase
    let ms = 0, base = 0; for (const m of [0, 2, 10]) { for (const st of [false, true]) { go(m, st, 2); for (let i = 0; i < 900; i++) { if (i === 200) { away(); grab(); } KT.step(1 / 60); G.over = null; if (i % 15 === 0) { const t0 = performance.now(); KT.draw(); if (st) ms += performance.now() - t0; else base += performance.now() - t0; } } } }
    // sound
    S.snd = true; KT.SFX.init(); for (let i = 0; i < 30 && KT.SFX.ac.state !== 'running'; i++) await wait(100); go(0, true); G.cops = []; KT.HUD.paused = false; for (let i = 0; i < 20 && !KT.RAIN.v; i++) { await wait(50); KT.SFX.live(); } const why = JSON.stringify([KT.SFX.ac.state, KT.UI.cur]); const R = KT.RAIN, was = R.v; KT.HUD.paused = true; KT.SFX.live(); const quiet = R.v; R.off = 0; KT.SFX.live(); const gone = !R.n; ok(was > 0, 'no rain sound'); { ok(quiet === 0, 'rain in the pause menu'); ok(gone, 'rain nodes stay'); } const d = KT.SYN.get(KT.SFX.ac, 'thunder').getChannelData(0); ok(d.every(Number.isFinite), 'broken thunder');
    KT.HUD.paused = true; KT.mode(KT.MODES[0].id, 0); ok(!KT.G.storm, 'storm in a mode'); // stays in that mode from here on
    return { out: [...new Set(out)], draw: `draw ms: dry ${(base / 180).toFixed(2)}, storm ${(ms / 180).toFixed(2)}`, rain: was, why };
  });
  errs.push(...r.out); console.log(r.draw, 'rain level', r.rain, r.why);
  if (shots) { await p.reload(); await p.waitForTimeout(400); }
  if (shots) for (const [m, name] of [[0, 'park'], [2, 'pool'], [10, 'fair']]) for (const [w, at] of [['rain', 0], ['lightning', 1], ['thunder', 2]]) {
    await p.evaluate(([m, at]) => { KT.SAVE.snd = false; KT.SAVE.stormTip = true; KT.start(m, 1, 'front', true); KT.UI.cur = 'game'; KT.HUD.paused = true; const G = KT.G; G.intro = null; let n = 0; const go = () => at === 0 ? n > 120 : at === 1 ? KT.bolt() > .85 : KT.thunder() > .1 && KT.thunder() < .7; while (!go() && n++ < 2000) { for (const c of G.cops) { c.x = G.p.x + 150; c.y = G.p.y; c.stun = 0; c.sus = 0; c.state = 'patrol'; c.face = -1; } KT.step(1 / 60); } KT.draw(); }, [m, at]);
    await p.evaluate(() => { for (const id of ['title', 'menu']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } }); await p.evaluate(() => KT.draw()); await p.screenshot({ path: `${shots}/${name}-${w}.png` });
  }
  console.log('errors', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
