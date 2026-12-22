const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1024, height: 768 }, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(700);
  await p.evaluate(() => KT.UI.goNow ? KT.UI.goNow('settings') : KT.UI.go('settings')); await p.waitForTimeout(900);
  await p.screenshot({ path: '/home/claude/shots/set1.png', fullPage: true });
  await p.click('[data-tab="controls"]'); await p.click('#abEditGo'); await p.waitForTimeout(300);
  const r = await p.$eval('#aeBtn', e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse.move(r[0], r[1]); await p.mouse.down(); await p.mouse.move(400, 500, { steps: 10 }); await p.mouse.move(150, 600, { steps: 10 }); await p.mouse.up();
  await p.$eval('#aeSize', e => { e.value = 120; e.dispatchEvent(new Event('input')); });
  await p.screenshot({ path: '/home/claude/shots/set2.png' });
  await p.click('#aeDone'); await p.waitForTimeout(200);
  const saved = await p.evaluate(() => KT.SAVE.abBtn);
  await p.evaluate(() => { KT.start(0, 0, 'front'); const G = KT.G; G.intro = null; KT.HUD.start(); document.querySelectorAll('.screen.on').forEach(s => s.classList.remove('on')); for (const c of G.cops) c.stun = 99; G.abCd = .3; for (let i = 0; i < 25; i++) { KT.step(1/60); KT.HUD.tick(1/60); } KT.draw(); });
  await p.waitForTimeout(250);
  const ab = await p.$eval('#bAbil', e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; });
  const note = await p.$eval('#abNote', e => [e.className, getComputedStyle(e).opacity]);
  await p.screenshot({ path: '/home/claude/shots/set3.png' });
  // tap the moved button triggers ability
  await p.evaluate(() => { KT.G.abCd = 0; }); await p.tap('#bAbil'); const cdAfter = await p.evaluate(() => KT.G.abCd);
  // off setting
  await p.evaluate(() => { KT.SAVE.abNote = false; KT.G.abCd = .1; document.getElementById('abNote').className = ''; for (let i = 0; i < 12; i++) { KT.step(1/60); KT.HUD.tick(1/60); } });
  const note2 = await p.$eval('#abNote', e => e.className);
  console.log(JSON.stringify({ saved, ab, note, cdAfter, noteWhenOff: note2 }), errs);
  await b.close();
})();
