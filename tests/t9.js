const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Anton','anton/files/anton-latin-400-normal.woff2',400],['Archivo Black','archivo-black/files/archivo-black-latin-400-normal.woff2',400],['Permanent Marker','permanent-marker/files/permanent-marker-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 640 } }); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  await p.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 640; cv.style.cssText = 'position:fixed;inset:0;z-index:999;background:#86cf5e'; document.body.appendChild(cv); const c = cv.getContext('2d');
    const skins = ['classic', 'chicken', 'frog', 'kitty', 'bunny', 'dino', 'anime', 'santa'];
    const base = { skin: '#f1c27d', hair: '#3b2416', hs: 'short', stache: true };
    const cs = window.KT_CS || [];
    // row 1: body types classic
    ['normal', 'fat', 'skinny', 'fatty'].forEach((b, i) => drawPerson(c, Object.assign({}, base, { shirt: '#3157b8', pants: '#1d2b5c', hat: 'police', badge: true, belt: true, body: b }), 90 + i * 130, 190, 1 + i * .3, Math.PI / 2, 2.6, i % 2 === 1));
    c.font = '22px Bangers'; c.fillStyle = '#000'; ['NORMAL', 'FAT', 'SKINNY', 'DONUT'].forEach((s, i) => c.fillText(s, 60 + i * 130, 225));
    // thieves walking
    ['sam', 'betty', 'nina', 'baron'].forEach((id, i) => drawPerson(c, Object.assign({}, KT.CH(id).look), 640 + i * 140, 190, .3 + i * .17, i % 2 ? 0 : Math.PI / 2, 2.6, true));
    // row 2: joke skins
    skins.forEach((id, i) => { const s = KT.SK(id); drawPerson(c, Object.assign({}, base, { stache: !s.joke }, s.look), 75 + i * 145, 500, 2 + i * .2, Math.PI / 2 + (i % 3 - 1) * .5, 2.6, false); c.fillStyle = '#000'; c.fillText(s.name.toUpperCase(), 25 + i * 145, 540); });
  });
  await p.screenshot({ path: '/home/claude/shots/lineup.png' });
  console.log(e); await b.close();
})();
