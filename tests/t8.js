const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1000, height: 700 } }); const e = []; p.on('pageerror', x => e.push(x.message)); p.on('console', m => { if (m.type() === 'error') e.push(m.text()); });
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(500);
  // real-time tutorial finish via the actual game loop
  await p.click('.mi[data-go=howto]'); await p.waitForTimeout(800);
  await p.evaluate(() => { const G = KT.G; for (const k of G.kids) k.stolen = true; G.stolen = 2; G.policeIn = true; G.tut.step = 5; G.vanT = 20; G.vanArr = 1; G.alertT = 0; G.cops.length = 0; G.p.x = G.van.x; G.p.y = G.van.y - 6; });
  await p.waitForTimeout(3500);
  console.log('scene shown:', await p.evaluate(() => document.getElementById('scene').classList.contains('on')));
  await p.click('#sGo'); await p.waitForTimeout(900);
  await p.click('.mcard[data-i="0"]'); await p.waitForTimeout(300); await p.click('.dopt[data-d="0"]'); await p.waitForTimeout(700); await p.click('#card'); await p.waitForTimeout(500);
  const t1 = await p.evaluate(() => KT.G.t); await p.waitForTimeout(1000); const t2 = await p.evaluate(() => KT.G.t);
  console.log('map running after tutorial:', t2 > t1, (t2 - t1).toFixed(2), 'map', await p.evaluate(() => KT.G.map.id), e);
  await b.close();
})();
