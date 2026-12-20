const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700],['Rubik','rubik/files/rubik-latin-800-normal.woff2',800]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1100, height: 680 } }); const e = []; p.on('pageerror', x => e.push(x.message)); p.on('console', m => { if (m.type() !== 'log' && !m.text().includes('Failed to load')) e.push(m.text()); });
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  console.log('webgl ok:', await p.evaluate(() => KT.FX.ok));
  await p.evaluate(() => { KT.SAVE.tutDone = true; KT.SAVE.introStyle = 'plan'; KT.start(0, 1); });
  await p.waitForTimeout(900); await p.screenshot({ path: '/home/claude/shots/plan1.png' });
  await p.waitForTimeout(3000); await p.screenshot({ path: '/home/claude/shots/fx_park.png' });
  for (const [mi, n] of [[2, 'pool'], [3, 'mall'], [7, 'cinema'], [8, 'station']]) {
    await p.evaluate(mi => { KT.start(mi, 1); const G = KT.G; G.intro = null; G.policeIn = true; KT.spawn(2); }, mi); await p.waitForTimeout(1800); await p.screenshot({ path: `/home/claude/shots/fx_${n}.png` });
  }
  await p.evaluate(() => { KT.SAVE.fx = false; KT.start(3, 1); KT.G.intro = null; }); await p.waitForTimeout(800); await p.screenshot({ path: '/home/claude/shots/nofx_mall.png' });
  const fps = await p.evaluate(() => new Promise(r => { KT.SAVE.fx = true; KT.start(5, 2); KT.G.intro = null; let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(n / 2); }; requestAnimationFrame(f); }));
  console.log('fps (software GL, headless):', fps, e.slice(0, 5));
  await b.close();
})();
