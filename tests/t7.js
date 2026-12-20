const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Anton','anton/files/anton-latin-400-normal.woff2',400],['Archivo Black','archivo-black/files/archivo-black-latin-400-normal.woff2',400],['Permanent Marker','permanent-marker/files/permanent-marker-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700],['Rubik','rubik/files/rubik-latin-800-normal.woff2',800]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 760 } }); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(800);
  await p.evaluate(() => { KT.SAVE.tutDone = true; KT.SAVE.candy = 900; KT.SAVE.clears.park = [true, true, true]; });
  await p.click('.mi[data-go=upgrades]'); await p.waitForTimeout(900); await p.screenshot({ path: '/home/claude/shots/dk_up.png' });
  await p.click('.tab[data-t=thieves]'); await p.waitForTimeout(500); await p.screenshot({ path: '/home/claude/shots/dk_th.png' });
  await p.click('.back >> visible=true'); await p.waitForTimeout(700);
  await p.click('.mi[data-go=sel]'); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('#sel .sbody').scrollTop = 0); await p.screenshot({ path: '/home/claude/shots/dk_sel.png' });
  console.log(e); await b.close();
})();
