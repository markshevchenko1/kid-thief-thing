const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 810 }, deviceScaleFactor: 2 }); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { KT.SAVE.shadows = 'high'; KT.SAVE.fx = true; KT.SAVE.tutDone = true; KT.start(7, 2); const G = KT.G; G.intro = null; KT.FX.show(true); G.policeIn = true; KT.spawn(3); for (let i = 0; i < 60; i++) KT.step(1/60);
    const F = KT.FX, gl = F.gl, cv = document.getElementById('cv'), px = new Uint8Array(4); const T = { draw: 0, lm: 0, upload: 0, passes: 0 }; const N = 20;
    const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (let i = 0; i < N; i++) { KT.step(1/60);
      let t = performance.now(); KT.draw(); cv.getContext('2d').getImageData(0, 0, 1, 1); T.draw += performance.now() - t;
      t = performance.now(); F.frame(); sync(); T.passes += performance.now() - t; }
    // isolate: upload only
    for (let i = 0; i < N; i++) { const t = performance.now(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.tS); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); sync(); T.upload += performance.now() - t; }
    for (let i = 0; i < N; i++) { const t = performance.now(); KT.FX.lc && (function () { })(); T.lm += 0; }
    for (const k in T) T[k] = +(T[k] / N).toFixed(1); T.size = [cv.width, cv.height]; return T; });
  console.log(JSON.stringify(r), e.slice(0, 2)); await b.close();
})();
