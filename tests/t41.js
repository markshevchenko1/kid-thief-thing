// Looks: every map has its bystanders, they walk around without errors, and the park grows grass and flowers
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1024, height: 768 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const out = []; KT.SAVE.introStyle = 'plan';
    for (let i = 0; i < 12; i++) { KT.start(i, 1); KT.HUD.paused = true; KT.G.intro = null; const G = KT.G, at = G.folk.map(f => [f.x, f.y]); for (let k = 0; k < 900; k++) { KT.step(1 / 60); if (k % 150 === 0) KT.draw(); G.over = null; }
      const moved = G.folk.filter((f, n) => Math.hypot(f.x - at[n][0], f.y - at[n][1]) > 20).length, stuck = G.folk.filter(f => KT.solid(f.x, f.y) && !f.swim).length;
      out.push(`${G.map.id}:${G.folk.length} folk, ${moved} moved, ${stuck} in walls`); if (G.folk.length < 4 || moved < 2 || stuck) out.push('FAIL ' + G.map.id); }
    KT.start(-1, 0); if (KT.G.folk.length) out.push('FAIL folk in the tutorial');
    KT.start(0, 0); const n = KT.G.plants.filter(P => P.kind === 'tgrass' || P.kind === 'flower').length; out.push('park grass and flowers that sway: ' + n); if (n < 60 || n > 400) out.push('FAIL grass count');
    return out; });
  console.log(r.join('\n')); console.log('errors', errs.concat(r.filter(x => x.startsWith('FAIL')))); await b.close();
})();
