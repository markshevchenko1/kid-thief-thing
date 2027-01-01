// The calm chase screen and the way people walk: feet stay on the floor, faster means running, only the needed signs in a chase
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), errs = [], ok = (c, m) => { console.log(c ? 'ok  ' : 'BAD ', m); if (!c) errs.push(m); };
  for (const [name, w, h] of [['ipad', 1180, 820], ['upright', 820, 1180], ['phone', 390, 780]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(e.message)); await p.route('**/fonts.g*/**', r => r.abort());
    await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(300); await p.addStyleTag({ content: '#hud *{animation:none!important}' });
    const r = await p.evaluate(() => { KT.SAVE.shader = 'off'; // on a machine without a graphics chip the pages still open would starve the next one
      const $ = id => document.getElementById(id), up = id => { const q = $(id).getBoundingClientRect(); return q.width > 0 && getComputedStyle($(id)).display !== 'none'; }, box = id => $(id).getBoundingClientRect(), hit = (a, c) => !(a.right <= c.left || c.right <= a.left || a.bottom <= c.top || c.bottom <= a.top);
      KT.SAVE.tutDone = true; KT.start(2, 1); KT.UI.cur = 'game'; KT.HUD.paused = true; const G = KT.G, P = G.p, out = {}; G.intro = null; const run = n => { for (let i = 0; i < n; i++) { G.over = null; KT.step(1 / 60); KT.draw(); KT.HUD.tick(1 / 60); } };
      const cops = G.cops; G.cops = []; run(5); out.before = ['hInfo', 'hVault', 'hCandy'].map(up); G.policeIn = true; G.alertT = 4; run(3); out.chase = ['hInfo', 'hVault', 'hAlarm', 'hint', 'bSwap'].filter(up); out.keep = ['spot', 'hCandy', 'hPause', 'mini', 'bAbil'].filter(i => !up(i));
      out.over = ['hCandy', 'hLoot', 'hPause', 'mini'].filter(i => up(i) && hit(box('spot'), box(i))); out.inside = box('spot').left >= 0 && box('spot').right <= innerWidth;
      G.alertT = 0; run(120); out.after = up('hInfo') && !$('hud').classList.contains('hot');
      // walking: speed decides the step, and the distance walked decides how far through the stride somebody is
      G.cops = cops; const c = cops[0]; c.state = 'patrol'; const go = (v, st) => { c.gait = null; c.state = st; for (let i = 0; i < 60; i++) { G.t += 1 / 60; c.x += v / 60; c.moving = true; P.x = c.x; P.y = c.y + 30; KT.draw(); } return [c.gait.run, c.gait.u - .2]; };
      out.walk = go(60, 'patrol'); out.run = go(150, 'patrol'); out.chaseRun = go(105, 'chase'); return out; });
    ok(r.before.every(Boolean), name + ': the full top row is there while nobody is after you'); ok(!r.chase.length, name + ': put away in a chase, still up: ' + r.chase); ok(!r.keep.length, name + ': kept in a chase, missing: ' + r.keep);
    ok(!r.over.length && r.inside, name + ': the sign covers nothing: ' + r.over); ok(r.after, name + ': everything comes back'); ok(!r.walk[0] && r.run[0] && r.chaseRun[0], name + ': slow walks, fast runs, a chasing officer always runs');
    ok(r.walk[1] > 1.1 && r.walk[1] < 1.8 && r.run[1] > 1.6 && r.run[1] < 2.5, name + `: strides in a second ${r.walk[1].toFixed(2)} walking, ${r.run[1].toFixed(2)} running`); await p.close();
  }
  console.log('errors', errs); await b.close();
})();
