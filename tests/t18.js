const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { KT.start(4, 0, 'front'); const G = KT.G; G.intro = null; KT.HUD.start(); for (const c of G.cops) c.stun = 99; const k = G.kids[0]; k.wT = 99; G.p.x = k.x + 18; G.p.y = k.y; const log = [];
    for (let i = 0; i < 10; i++) KT.step(1/60); log.push(['a', G.stolen, G.over]); KT.swap(); for (let i = 0; i < 150; i++) KT.step(1/60); log.push(['b', G.stolen, G.over, !!G.p.disg]); for (let i = 0; i < 200; i++) { KT.step(1/60); if (G.over) { log.push(['over at', i, G.over, G.why, G.vanT]); break; } } return log; });
  console.log(JSON.stringify(r), errs); await b.close();
})();
