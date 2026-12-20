const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { KT.start(4, 0, 'front'); const G = KT.G; G.intro = null; KT.HUD.start(); for (const c of G.cops) c.stun = 99; const k = G.kids[0]; k.wT = 99;
    // approach from 120px away by walking path toward the kid until button shows
    G.p.x = k.x + 120; G.p.y = k.y; if (KT.solid(G.p.x, G.p.y)) { G.p.x = k.x - 120; } G.p.path = KT.astar(G.p.x, G.p.y, k.x, k.y) || [];
    let shown = -1; for (let i = 0; i < 240; i++) { KT.step(1/60); if (KT.swapKid() === k) { shown = i; break; } }
    const stolenAtShow = k.stolen; KT.swap(); for (let i = 0; i < 320; i++) KT.step(1/60); KT.draw();
    return { shown, stolenAtShow, disg: !!G.p.disg, stolen: G.stolen, over: G.over, why: G.why };
  });
  console.log(JSON.stringify(r)); await p.screenshot({ path: '/home/claude/shots/disg2_phone.png' }); console.log(errs);
  await b.close();
})();
