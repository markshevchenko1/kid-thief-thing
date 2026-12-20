const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Anton','anton/files/anton-latin-400-normal.woff2',400],['Archivo Black','archivo-black/files/archivo-black-latin-400-normal.woff2',400],['Permanent Marker','permanent-marker/files/permanent-marker-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700],['Rubik','rubik/files/rubik-latin-800-normal.woff2',800]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [n, vp, mob] of [['desk', { width: 1280, height: 800 }, false], ['phone', { width: 400, height: 860 }, true]]) {
    const p = await b.newPage({ viewport: vp, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob ? 2 : 1 }); const e = []; p.on('pageerror', x => e.push(x.message));
    await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
    await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
    await p.evaluate(() => { KT.SAVE.tutDone = true; KT.SAVE.clears.park = [true, true, true]; KT.SAVE.clears.class = [true, false, false]; });
    await p.click('.mi[data-go=sel]'); await p.waitForTimeout(1300);
    await p.evaluate(() => document.querySelector('#sel .sbody').scrollTop = 0); await p.waitForTimeout(200);
    await p.screenshot({ path: `/home/claude/shots/board_${n}.png` });
    await p.click('.mcard[data-i="1"]'); await p.waitForTimeout(600); await p.screenshot({ path: `/home/claude/shots/board_${n}_file.png` });
    console.log(n, e); await p.close();
  }
  await b.close();
})();
