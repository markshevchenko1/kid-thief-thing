const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 810 } }); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  for (const q of ['high', 'low', 'off']) {
    const ms = await p.evaluate(q => { KT.SAVE.shadows = q; KT.SAVE.fx = true; KT.SAVE.tutDone = true; KT.start(7, 2); const G = KT.G; G.intro = null; KT.HUD.start(); document.querySelectorAll('.screen.on').forEach(s => s.classList.remove('on')); KT.FX.show(true); G.policeIn = true; KT.spawn(3);
      for (let i = 0; i < 120; i++) KT.step(1/60);
      const lc = KT.FX.lc; let tot = 0; for (let i = 0; i < 200; i++) { KT.step(1/60); KT.draw(); const t0 = performance.now(); drawLM(lc); tot += performance.now() - t0; } return tot / 200;
      function drawLM(lc) { KT.FX.frame(); }
    }, q);
    await p.waitForTimeout(400); await p.screenshot({ path: `/home/claude/shots/shq_${q}.png` });
    console.log(q, 'shader frame ms', ms.toFixed(2));
  }
  console.log(e.slice(0, 3)); await b.close();
})();
