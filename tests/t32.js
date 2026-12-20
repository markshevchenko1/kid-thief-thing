const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-600-normal.woff2',600],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 810 }, hasTouch: true }); const e = []; p.on('pageerror', x => e.push(x.message + ' | ' + (x.stack || '').split('\n')[1]));
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(800);
  await p.evaluate(() => { KT.SAVE.tutDone = true; });
  await p.click('#mnav .mi[data-go="story"]'); await p.waitForTimeout(900);
  await p.screenshot({ path: '/home/claude/shots/st_list.png' });
  await p.click('.chap.next'); await p.waitForTimeout(1600);
  await p.screenshot({ path: '/home/claude/shots/st_dlg.png' });
  for (let i = 0; i < 12; i++) { if (!(await p.$eval('#dlg', x => x.classList.contains('on')))) break; await p.click('#dlg'); await p.waitForTimeout(120); }
  await p.waitForTimeout(1200); const cardTxt = await p.$eval('#ccBossT', x => x.textContent); await p.screenshot({ path: '/home/claude/shots/st_card.png' });
  await p.click('#card .cc'); await p.waitForTimeout(600);
  const g = await p.evaluate(() => ({ story: KT.G.story, mi: KT.G.mi, diff: KT.G.diff }));
  // force a win
  await p.evaluate(() => { const G = KT.G; G.intro = null; G.kids.forEach(k => k.stolen = true); G.stolen = G.total; G.vanT = 20; G.vanArr = 1; G.p.x = G.van.x; G.p.y = G.van.y; for (const c of G.cops) c.stun = 99; for (let i = 0; i < 30; i++) KT.step(1/60); });
  await p.waitForTimeout(4500); await p.screenshot({ path: '/home/claude/shots/st_win.png' });
  const btns = await p.$eval('#sceneUI .btns', x => x.innerText);
  await p.click('#stCont'); await p.waitForTimeout(800); await p.click('#dlgSkip'); await p.waitForTimeout(1200);
  const after = await p.evaluate(() => ({ done: KT.SAVE.storyDone, candy: KT.SAVE.candy, cur: KT.UI.cur, next: document.querySelector('.chap.next h4')?.textContent }));
  // chapter 4: gumdrop appears
  const gum = await p.evaluate(() => { KT.SAVE.storyDone = 4; KT.UI.go('story'); return 1; });
  await p.waitForTimeout(700); await p.click('.chap[data-ch="3"]'); await p.waitForTimeout(500); await p.click('#dlgSkip'); await p.waitForTimeout(1200); await p.click('#card .cc'); await p.waitForTimeout(500);
  const gi = await p.evaluate(() => { const G = KT.G; G.intro = null; const k = G.kids[0]; G.p.x = k.x + 10; G.p.y = k.y; for (let i = 0; i < 40; i++) KT.step(1/60); const c = G.cops.find(c => c.gum); if (c) { G.p.x = c.x + 60; G.p.y = c.y; } KT.draw(); return { gum: !!c, cops: G.cops.length }; });
  await p.waitForTimeout(400); await p.screenshot({ path: '/home/claude/shots/st_gum.png' });
  console.log(JSON.stringify({ cardTxt, g, btns, after, gi }), e.slice(0, 4));
  await b.close();
})();
