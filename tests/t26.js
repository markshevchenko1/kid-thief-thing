const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [w,h,n] of [[1080,810,'ipad'],[390,844,'phone']]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  const st = await p.evaluate(() => { KT.SAVE.tutDone = true; KT.start(3, 1); const G = KT.G; G.intro = null; KT.HUD.start(); document.querySelectorAll('.screen.on').forEach(s => s.classList.remove('on')); for (const c of G.cops) c.stun = 99; G.abCd = .2; return 1; });
  await p.waitForTimeout(550);
  const cls = await p.$eval('#abNote', e => [e.className, getComputedStyle(e).opacity]);
  await p.screenshot({ path: `/home/claude/shots/abpop_${n}.png`, clip: { x: 0, y: 0, width: w, height: 240 } });
  console.log(n, cls, e); await p.close(); }
  await b.close();
})();
