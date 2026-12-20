const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-600-normal.woff2',600],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [w, h, n] of [[390, 844, 'phone'], [1080, 810, 'ipad']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: n === 'phone' }); const e = []; p.on('pageerror', x => e.push(x.message));
    await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
    await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(700);
    await p.evaluate(() => { KT.SAVE.storyDone = 5; KT.UI.go('story'); }); await p.waitForTimeout(1000);
    await p.screenshot({ path: `/home/claude/shots/st_list_${n}.png` });
    await p.tap('.chap[data-ch="5"]'); await p.waitForTimeout(400); for (let i = 0; i < 3; i++) { await p.tap('#dlg', { position: { x: w / 2, y: h / 2 } }); await p.waitForTimeout(150); }
    await p.waitForTimeout(1600); await p.screenshot({ path: `/home/claude/shots/st_dlg_${n}.png` });
    console.log(n, e); await p.close();
  }
  await b.close();
})();
