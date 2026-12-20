const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1024, height: 768 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  await p.evaluate(() => { KT.start(0, 0, 'front'); const G = KT.G; G.intro = null; KT.HUD.start(); const c = G.cops[0]; c.x = G.p.x + 5; c.y = G.p.y; c.state = 'chase'; c.stun = 0; c.enterDelay = 0; G.policeIn = true; for (let i = 0; i < 60; i++) KT.step(1/60); });
  await p.waitForTimeout(6500);
  const ui = await p.$eval('#sceneUI', e => [e.className, e.innerText.slice(0, 120)]);
  await p.screenshot({ path: '/home/claude/shots/jail.png' }); console.log(JSON.stringify(ui), errs); await b.close();
})();
