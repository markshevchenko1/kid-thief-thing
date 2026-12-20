const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 810 }, deviceScaleFactor: 2 }); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  const ms = await p.evaluate(() => { KT.SAVE.fx = true; KT.SAVE.tutDone = true; KT.start(5, 2); KT.G.intro = null; KT.FX.show(true); const gl = KT.FX.gl; const px = new Uint8Array(4);
    for (let i = 0; i < 5; i++) { KT.draw(); KT.FX.frame(); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const t0 = performance.now(); for (let i = 0; i < 30; i++) { KT.step(1/60); KT.draw(); KT.FX.frame(); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const a = (performance.now() - t0) / 30; const t1 = performance.now(); for (let i = 0; i < 30; i++) { KT.step(1/60); KT.draw(); } const c = (performance.now() - t1) / 30; return [a, c]; });
  console.log('ms/frame (software GPU, 2160x1620):', ms.map(x => x.toFixed(1)).join(" ms with shaders vs ms drawing only: "), e); await b.close();
})();
