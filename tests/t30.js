const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700],['Rubik','rubik/files/rubik-latin-800-normal.woff2',800]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 810 } }); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  for (const [mi, n] of [[0, 'park'], [2, 'pool'], [3, 'mall'], [7, 'cinema'], [8, 'station']]) {
    await p.evaluate(mi => { KT.SAVE.fx = true; KT.SAVE.tutDone = true; KT.start(mi, 1); const G = KT.G; G.intro = null; KT.HUD.start(); document.querySelectorAll('.screen.on').forEach(s => s.classList.remove('on')); KT.FX.show(true); G.policeIn = true; KT.spawn(2); }, mi);
    await p.waitForTimeout(1300); await p.screenshot({ path: `/home/claude/shots/l2d_${n}.png` });
  }
  // cost: time a full frame (draw + lighting), flushed
  const r = await p.evaluate(() => { const cv = document.getElementById('cv'), c2 = cv.getContext('2d'); let on = 0, off = 0;
    for (let i = 0; i < 40; i++) { KT.step(1/60); let t = performance.now(); KT.draw(); c2.getImageData(0, 0, 1, 1); on += performance.now() - t; }
    KT.FX.on = false; for (let i = 0; i < 40; i++) { KT.step(1/60); let t = performance.now(); KT.draw(); c2.getImageData(0, 0, 1, 1); off += performance.now() - t; } KT.FX.on = true;
    return { withLighting: (on / 40).toFixed(1), without: (off / 40).toFixed(1) }; });
  console.log(JSON.stringify(r), e); await b.close();
})();
