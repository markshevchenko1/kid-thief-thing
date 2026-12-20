const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join('|')));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(800);
  for (let i = 0; i < 12; i++) for (const d of [0, 2]) {
    const r = await p.evaluate(([i, d]) => {
      KT.start(i, d); const G = KT.G; let frames = 0, maxCops = 0, caught = 0, t0 = performance.now(), events = {};
      for (; frames < 60 * 45; frames++) {
        const p = G.p;
        if (!p.path.length && !p.hidden && frames % 20 === 0) { const k = G.kids.filter(k => !k.stolen).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; const tgt = k || G.van; p.path = KT.astar(p.x, p.y, tgt.x, tgt.y) || []; }
        if (frames % 300 === 150) { const h = G.hides[0]; }
        if (frames % 400 === 200) { G.abCd = 0; }
        KT.step(1 / 60); if (frames % 30 === 0) KT.draw();
        maxCops = Math.max(maxCops, G.cops.length); for (const c of G.cops) events[c.state] = (events[c.state] || 0) + 1;
        if (G.over) break;
      }
      return { map: G.map.id, d, frames, stolen: G.stolen + '/' + G.total, over: G.over, why: G.why, maxCops, ms: Math.round(performance.now() - t0), states: events };
    }, [i, d]);
    console.log(JSON.stringify(r));
    if (d === 2) { await p.evaluate(() => { KT.draw(); }); await p.screenshot({ path: `/home/claude/shots/map_${i}.png` }); }
  }
  console.log('errors', errs.slice(0, 5));
  await b.close();
})();
