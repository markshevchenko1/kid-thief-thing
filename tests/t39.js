// Scenery: plants sway, every map paints, and the win scene draws the van without errors
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1024, height: 768 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const out = []; KT.SAVE.introStyle = 'plan'; for (let i = 0; i < 12; i++) for (const fx of [false, true]) { KT.SAVE.fx = fx; KT.start(i, 0); KT.HUD.paused = true; KT.G.intro = null; KT.step(1 / 60); KT.draw(); if (!fx) out.push(KT.G.map.id + ':' + KT.G.plants.length); }
    KT.SAVE.fx = false; KT.start(0, 0); KT.HUD.paused = true; const G = KT.G, c = document.querySelector('canvas'), x = c.getContext('2d'); G.intro = null; const grab = () => { KT.draw(); return x.getImageData(0, 0, c.width, c.height).data; };
    const a = grab(); G.t += 1; const z = grab(); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) > 40) n++; return { out, n }; });
  console.log('plants per map', r.out.join(' ')); console.log('sway', r.n > 500 ? 'ok' : 'FAIL', r.n);
  await p.evaluate(() => { KT.SAVE.replay = false; KT.start(0, 0); KT.G.intro = null; KT.G.over = 'win'; KT.G.overT = 1.29; }); await p.waitForFunction(() => KT.UI.cur === 'scene'); await p.waitForTimeout(3000);
  console.log('errors', errs); await b.close();
})();
