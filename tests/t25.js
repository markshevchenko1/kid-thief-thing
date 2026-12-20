const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700],['Rubik','rubik/files/rubik-latin-800-normal.woff2',800]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 810 }, deviceScaleFactor: 2, hasTouch: true }); const e = []; p.on('pageerror', x => e.push(x.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') e.push(m.text()); });
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  console.log('webgl ok:', await p.evaluate(() => KT.FX.ok));
  for (const [mi, n] of [[0, 'park'], [2, 'pool'], [7, 'cinema']]) {
    await p.evaluate(mi => { KT.SAVE.fx = true; KT.SAVE.tutDone = true; KT.start(mi, 1); const G = KT.G; G.intro = null; KT.HUD.start(); document.querySelectorAll('.screen.on').forEach(s => s.classList.remove('on')); KT.FX.show(true); G.policeIn = true; KT.spawn(2); }, mi);
    await p.waitForTimeout(1500); await p.screenshot({ path: `/home/claude/shots/fx2_${n}.png` });
  }
  const info = await p.evaluate(() => ({ cv: [document.getElementById('cv').width, document.getElementById('cv').height], glc: [document.getElementById('glc').width, document.getElementById('glc').height], bloom: [KT.FX.bw, KT.FX.bh], q: KT.FX.q, on: KT.FX.on }));
  // ability pop-up
  await p.evaluate(() => { KT.G.abCd = .05; }); await p.waitForTimeout(350); await p.screenshot({ path: '/home/claude/shots/abpop.png', clip: { x: 200, y: 0, width: 680, height: 160 } });
  console.log(JSON.stringify(info), e.slice(0, 5));
  await b.close();
})();
