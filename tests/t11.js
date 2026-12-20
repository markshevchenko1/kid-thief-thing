const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Anton','anton/files/anton-latin-400-normal.woff2',400],['Archivo Black','archivo-black/files/archivo-black-latin-400-normal.woff2',400],['Permanent Marker','permanent-marker/files/permanent-marker-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700],['Rubik','rubik/files/rubik-latin-800-normal.woff2',800]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1100, height: 680 } }); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  await p.evaluate(() => { KT.SAVE.tutDone = true;
    const cv = document.createElement('canvas'); cv.width = 1100; cv.height = 680; cv.id = 'tmp'; cv.style.cssText = 'position:fixed;inset:0;z-index:999;background:#86cf5e'; document.body.appendChild(cv); const c = cv.getContext('2d');
    const cop = Object.assign({ skin: '#f1c27d', hair: '#3b2416', hs: 'short', stache: true }, KT.SK('classic').look);
    for (let i = 0; i < 6; i++) { const ph = i / 6 * Math.PI * 2 / 12; drawPerson(c, KT.CH('sam').look, 80 + i * 170, 190, ph, 0, 3, true); drawPerson(c, cop, 80 + i * 170, 400, ph, Math.PI / 2, 3, true); drawPerson(c, Object.assign({}, cop, { body: 'fat' }), 80 + i * 170, 610, ph, Math.PI, 3, true); }
  });
  await p.screenshot({ path: '/home/claude/shots/walk.png' }); await p.evaluate(() => document.getElementById('tmp').remove());
  await p.click('.mi[data-go=sel]'); await p.waitForTimeout(900); await p.click('.mcard[data-i="0"]'); await p.waitForTimeout(300); await p.click('.dopt[data-d="0"]'); await p.waitForTimeout(700); await p.click('#card');
  await p.waitForTimeout(900); await p.screenshot({ path: '/home/claude/shots/vs1.png' });
  await p.waitForTimeout(1300); await p.screenshot({ path: '/home/claude/shots/vs2.png' });
  await p.waitForTimeout(3000); console.log('vs done', await p.evaluate(() => !KT.G.intro));
  await p.evaluate(() => { KT.SAVE.introStyle = 'walk'; KT.start(3, 0); }); await p.waitForTimeout(900); await p.screenshot({ path: '/home/claude/shots/walkin.png' });
  await p.click('#pQuit', { force: true }).catch(() => {});
  await p.evaluate(() => { document.getElementById('hud').classList.remove('on'); }); 
  console.log(e); await b.close();
})();
