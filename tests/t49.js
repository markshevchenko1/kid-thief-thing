// A device that only draws 30 times a second keeps its sharpness and light; one that is really slow still gets help
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const [name, quiet, job, helped] of [['capped at 30', 33.3, 33.3, false], ['smooth', 16.7, 16.7, false], ['too slow in a job', 16.7, 33.3, true], ['capped and too slow', 33.3, 66.7, true]]) {
    const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 }); p.on('pageerror', e => errs.push(e.message)); await p.route('**/fonts.g*/**', r => r.abort());
    await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(300);
    const r = await p.evaluate(([quiet, job]) => { const P = KT.PERF, cv = document.getElementById('cv'); P.quiet.length = 0; for (let i = 0; i < 60; i++) P.idle(quiet); KT.SAVE.light = 'high'; KT.SAVE.tutDone = true; KT.start(0, 1); KT.HUD.paused = true; KT.G.intro = null; const w = cv.width; let sizes = 0, last = w; for (let t = 0; t < 12; t += job / 1000) { P.watch(job / 1000); KT.FX.watch(job / 1000); if (cv.width !== last) { sizes++; last = cv.width; } } return { sizes, light: KT.FX.auto || 'high' }; }, [quiet, job]);
    const did = r.sizes > 0 || r.light !== 'high'; console.log(did === helped ? 'ok  ' : 'BAD ', name, JSON.stringify(r)); if (did !== helped) errs.push(name); await p.close();
  }
  console.log('errors', errs); await b.close();
})();
