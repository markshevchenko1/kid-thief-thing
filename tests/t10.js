const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Anton','anton/files/anton-latin-400-normal.woff2',400],['Archivo Black','archivo-black/files/archivo-black-latin-400-normal.woff2',400],['Permanent Marker','permanent-marker/files/permanent-marker-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700],['Rubik','rubik/files/rubik-latin-800-normal.woff2',800]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1100, height: 680 } }); const e = []; p.on('pageerror', x => e.push(x.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().includes('Failed to load')) e.push(m.text()); });
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(500);
  await p.evaluate(() => { KT.SAVE.tutDone = true; });
  await p.click('.mi[data-go=sel]'); await p.waitForTimeout(900); await p.click('.mcard[data-i="0"]'); await p.waitForTimeout(300); await p.click('.dopt[data-d="0"]'); await p.waitForTimeout(700); await p.click('#card'); await p.waitForTimeout(700);
  await p.screenshot({ path: '/home/claude/shots/intro1.png' });
  console.log('intro active', await p.evaluate(() => !!KT.G.intro));
  await p.waitForTimeout(2200); console.log('intro done', await p.evaluate(() => !KT.G.intro));
  await p.evaluate(() => { const G = KT.G; G.policeIn = true; const c = G.cops[0]; c.x = G.p.x + 10; c.y = G.p.y; c.state = 'chase'; c.lost = 0; });
  for (const [ms, n] of [[1900, 'j1'], [900, 'j2'], [1000, 'j3'], [1500, 'j4'], [4500, 'j5']]) { await p.waitForTimeout(ms); await p.screenshot({ path: `/home/claude/shots/${n}.png` }); }
  console.log(e); await b.close();
})();
