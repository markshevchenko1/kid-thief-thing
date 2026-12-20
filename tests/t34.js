const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-600-normal.woff2',600],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [w, h, n] of [[1080, 810, 'ipad'], [810, 1080, 'ipadP'], [390, 844, 'phone']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); const e = []; p.on('pageerror', x => e.push(x.message));
    await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
    await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(500);
    await p.evaluate(() => { KT.SAVE.tutDone = true; KT.SAVE.chars.push('betty'); KT.SAVE.eq.char = 'betty'; }); await p.waitForTimeout(700);
    await p.screenshot({ path: `/home/claude/shots/menu_${n}.png` });
    if (n !== 'ipadP') {
      // story chapter 2 (vent objective) won without using a vent -> FAILED
      await p.evaluate(() => { KT.SAVE.storyDone = 1; KT.UI.go('story'); }); await p.waitForTimeout(600);
      await p.tap('.chap[data-ch="1"]'); await p.waitForTimeout(300); await p.tap('#dlgSkip'); await p.waitForTimeout(1300); await p.tap('#card .cc'); await p.waitForTimeout(500);
      await p.evaluate(() => { const G = KT.G; G.intro = null; G.kids.forEach(k => k.stolen = true); G.stolen = G.total; G.vanT = 20; G.vanArr = 1; G.p.x = G.van.x; G.p.y = G.van.y; for (const c of G.cops) c.stun = 99; for (let i = 0; i < 30; i++) KT.step(1/60); });
      await p.waitForTimeout(5000); await p.screenshot({ path: `/home/claude/shots/fail_${n}.png` });
    }
    console.log(n, e); await p.close();
  }
  await b.close();
})();
