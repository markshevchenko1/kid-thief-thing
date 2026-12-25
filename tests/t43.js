// Security cameras, alarm level, startled grown-ups, and the speed fixes
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 }); p.on('pageerror', e => errs.push(e.message)); await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(400);
  errs.push(...await p.evaluate(async () => {
    const out = [], ok = (v, m) => { if (!v) out.push(m); }, S = KT.SAVE; S.introStyle = 'plan'; S.camTip = S.vaultTip = true;
    const go = (m, d = 1) => { KT.start(m, d); KT.UI.cur = 'game'; KT.HUD.paused = true; KT.G.intro = null; return KT.G; };
    const step = (n, f) => { for (let i = 0; i < n; i++) { if (f) f(i); KT.G.over = null; KT.step(1 / 60); } };
    for (let m = 0; m < 12; m++) {
      let G = go(m); const where = G.cams.map(c => c.x + ',' + c.y).join(' '), want = m < 4 ? 0 : m < 8 ? 1 : 2; ok(G.cams.length === want, `map ${m + 1}: ${G.cams.length} cameras, want ${want}`); ok(G.alarm, 'no alarm meter'); G = go(m); ok(G.cams.map(c => c.x + ',' + c.y).join(' ') === where, 'cameras moved, map ' + (m + 1));
      if (!G.cams.length) continue;
      const c = G.cams[0], park = () => { G.p.x = c.x; G.p.y = c.y + 40; c.a = Math.PI / 2; G.alarm.v = 0; for (const o of G.cops) { o.stun = 0; o.x = G.door.x; o.y = G.door.y; } };
      G.p.shade = 0; park(); ok(KT.camSees(c), 'camera is blind, map ' + (m + 1)); G.p.crawl = {}; ok(!KT.camSees(c), 'sees into vents'); G.p.crawl = null; G.p.hidden = { h: G.hides[0], t: -9999, rustled: true }; ok(!KT.camSees(c), 'sees into hiding spots'); G.p.hidden = null; G.p.invis = 5; ok(!KT.camSees(c), 'sees invisible'); G.p.invis = 0;
      G.p.y = c.y + 110; G.p.x = c.x; G.p.shade = 1; ok(!KT.camSees(c), 'shade does not help'); G.p.shade = 0;
      G.blackT = 5; step(60, park); ok(c.cd === 0, 'works in a blackout'); G.blackT = 0; step(70, park); ok(c.cd > 0, 'never went off, map ' + (m + 1)); ok(G.cops.some(o => o.state !== 'patrol'), 'nobody came, map ' + (m + 1));
    }
    let G = go(4); G.p.hidden = { h: G.hides[0], t: -9999, rustled: true }; const pat = G.cop.patrol, n = G.cops.length, vr = G.cop.viewR; step(51 * 60, () => { G.alertT = 0; }); ok(G.alarm.lv === 1 && G.cop.patrol > pat, 'alarm 1: ' + G.alarm.lv);
    KT.alarmUp(); ok(G.cops.length === n + 1, 'no extra guard'); KT.alarmUp(); ok(G.cop.viewR > vr && G.alarm.lv === 3, 'alarm 3'); step(60); KT.draw(); ok(document.getElementById('hAlarm').className.startsWith('on lv3'), 'meter not shown'); step(55 * 60, () => { G.alertT = 0; }); ok(G.alarm.lv === 3, 'alarm above 3');
    // greedy grabs: the first candy is free, every further one while SPOTTED is up fills the meter, more each time
    G = go(1); G.cops = []; const grab = () => { const v = G.alarm.lv + G.alarm.v, k = G.kids.find(k => !k.stolen && !k.noCandy); G.p.ventCd = 9; G.p.x = k.x; G.p.y = k.y; G.alertT = Math.min(G.alertT, 4); step(14, () => { G.cops = []; if (!k.stolen) { G.p.x = k.x; G.p.y = k.y; } }); ok(k.stolen, 'not grabbed'); return G.alarm.lv + G.alarm.v - v; };
    const g1 = grab(), g2 = grab(), g3 = grab(); ok(g1 < .05, 'first candy raised the alarm ' + g1); ok(g2 > .3 && g3 > g2, `greedy grabs ${g2} ${g3}`); G.alertT = 0; step(2); G.alertT = 0; const g4 = grab(); ok(g4 < .05, 'still greedy after getting away ' + g4);
    let gasp = 0, drop = 0, back = 0; for (let r = 0; r < 12; r++) { G = go(1); const w = G.wps[3], c = G.cops[0]; G.folk.forEach((f, i) => { f.x = w.x + i * 30 - 45; f.y = w.y; f.path = []; f.swim = false; f.had = f.hold; }); step(20, () => { G.p.x = w.x + 60; G.p.y = w.y; c.x = w.x; c.y = w.y + 30; c.state = 'chase'; c.last = [G.p.x, G.p.y]; }); KT.draw(); gasp += G.folk.filter(f => f.gaspT > 0).length; const d = G.folk.filter(f => f.drop); drop += d.length; G.cops = []; G.kids.length = 1; step(330, () => { G.alertT = 0; G.p.x = G.van.x; G.p.y = G.van.y; }); back += d.filter(f => f.hold === f.had).length; }
    ok(gasp > 20, 'grown-ups do not gasp ' + gasp); ok(drop > 2, 'nothing dropped ' + drop); ok(back === drop, `picked up ${back}/${drop}`);
    // speed: people are kept as pictures, the page is left alone when nothing changes, and no leaf pictures are painted mid-game
    G = go(0); G.cops.forEach(c => c.stun = 99); step(5); KT.draw(); let w = 0, cv = 0; const wh = {}; const mo = new MutationObserver(l => { w += l.length; for (const x of l) { const e = x.target.id || x.target.parentNode.id || x.target.tagName; wh[e] = (wh[e] || 0) + 1; } }); mo.observe(document.getElementById('hud'), { subtree: true, childList: true, attributes: true, characterData: true }); const ce = document.createElement; document.createElement = function (t) { if (t === 'canvas') cv++; return ce.apply(document, arguments); };
    G.p.hidden = { h: G.hides[0], t: -9999, rustled: true }; step(5); await 0; w = 0; for (let i = 0; i < 120; i++) { step(1); G.p.x = 60 + i * 9; G.p.y = 60 + i * 5; KT.draw(); await 0; } document.createElement = ce; ok(w < 70, 'page writes ' + w + JSON.stringify(wh)); ok(cv < 30, 'new canvases mid-game ' + cv);
    const P = KT.PERF; P.done = false; P.i = P.n = P.acc = P.slow = P.wait = 0; G.over = null; G.intro = null; for (let i = 0; i < 400; i++) P.watch(1 / 30); ok(P.i === 0 && P.done, 'low power mode should stay sharp'); 
    KT.start(0, 1); KT.HUD.paused = true; return [...new Set(out)];
  }));
  console.log('errors', errs); await b.close();
})();
