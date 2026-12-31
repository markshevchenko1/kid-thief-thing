// Popups: SPOTTED stays on screen for the whole alert whatever else happens, and only one floating word shows at a time
const { chromium } = require('playwright'); const shots = process.argv[2];
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [name, w, h] of [['ipad', 1180, 820], ['phone', 390, 780]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: shots ? 2 : 1 }); p.on('pageerror', e => errs.push(e.message)); await p.route('**/fonts.g*/**', r => r.abort());
    await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(400); await p.addStyleTag({ content: '#spot{animation:none!important}' }); // frames are stepped by hand, so CSS time stands still
    const r = await p.evaluate(async () => {
      const out = [], spot = document.getElementById('spot'), ban = document.getElementById('banner'), vis = () => { const q = spot.getBoundingClientRect(); return q.width > 100 && q.left >= -8 && q.right <= innerWidth + 8 && q.top >= 0 && getComputedStyle(spot).display !== 'none'; };
      KT.SAVE.introStyle = 'plan'; KT.SAVE.vaultTip = true; KT.SAVE.shader = 'off'; // thousands of frames in one go: too much for a computer without a graphics chip
     
      for (const fx of [false, true]) for (const mi of [0, 1, 11]) {
        KT.SAVE.fx = fx; KT.start(mi, 2); KT.UI.cur = 'game'; KT.HUD.paused = true; const G = KT.G; G.intro = null; G.cops = []; KT.step(1 / 60); KT.draw(); if (vis()) out.push('sign up before anyone spotted you');
        const k = G.kids[0]; G.p.ventCd = 9; G.p.x = k.x; G.p.y = k.y; KT.step(1 / 60); let up = 0, n = 0, many = 0;
        for (let i = 0; i < 285; i++) { G.cops = []; if (i === 40) G.p.x = G.hides[0].x, G.p.y = G.hides[0].y; if (i === 80) KT.HUD.banner('CLUE 1 OF 3|x', 2, true); if (i === 120) { G.vanT = 20; } if (i === 160) document.getElementById('mini').click(); G.over = null; KT.step(1 / 60); KT.draw(); n++; if (vis()) up++; if (G.floats.length > 1) many++; if (ban.className && getComputedStyle(ban).display !== 'none') out.push('banner over the sign'); }
        if (up !== n) out.push(`SPOTTED only up ${up}/${n} frames, map ${mi}`); if (many) out.push('more than one floating word');
        G.vanT = -1; G.backupT = -1; for (let i = 0; i < 200; i++) { G.cops = []; G.alertT = Math.min(G.alertT, .1); G.p.hidden = null; const o = G.hides[0]; G.p.x = G.van.x - G.van.dx * 40; G.p.y = G.van.y - G.van.dy * 40; KT.step(1 / 60); KT.draw(); } if (vis()) out.push('sign never leaves');
      } return [...new Set(out)]; });
    errs.push(...r.map(x => name + ': ' + x));
    if (shots) for (const [tag, f] of [['steal', "const k = G.kids[0]; G.p.x = k.x - 60; G.p.y = k.y + 6; G.policeIn = true; run(5); G.p.x = k.x; G.p.y = k.y; run(20);"], ['shade', "G.p.x = 6 * 32; G.p.y = 32 + 20; run(60);"], ['hide', "const h = G.hides[2]; G.p.x = h.x; G.p.y = h.y; run(30);"]]) { await p.evaluate(f => { KT.SAVE.fx = false; KT.SAVE.shadeTip = true; KT.start(1, 1); KT.UI.cur = 'game'; KT.HUD.paused = true; const G = KT.G, run = n => { for (let i = 0; i < n; i++) KT.step(1 / 60); KT.draw(); }; G.intro = null; KT.HUD.hideHint(); eval(f); }, f); await p.waitForTimeout(700); await p.screenshot({ path: `${shots}/${name}-${tag}.jpg`, type: 'jpeg', quality: 85 }); }
    await p.close();
  }
  console.log('errors', errs); await b.close();
})();
