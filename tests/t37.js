// Game modes + daily jobs: every mode runs to the end without errors, modes pay no candy, daily jobs pay once.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join('|')));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(800);
  const run = (id, mi, mut, force) => p.evaluate(([id, mi, mut, force]) => {
    const c0 = KT.SAVE.candy; KT.mode(id, mi, mut); const G = KT.G; let f = 0;
    for (; f < 60 * 40; f++) {
      const pl = G.p;
      if (!pl.path.length && !pl.hidden && f % 20 === 0) { const k = G.kids.filter(k => !k.stolen && !k.noCandy).sort((a, b) => Math.hypot(a.x - pl.x, a.y - pl.y) - Math.hypot(b.x - pl.x, b.y - pl.y))[0]; const t = k || G.van; pl.path = KT.astar(pl.x, pl.y, t.x, t.y) || []; }
      if (force && f === 200) { G.over = 'win'; G.overT = 0; }
      KT.step(1 / 60); if (f % 30 === 0) KT.draw(); if (G.over) break;
    }
    const over = G.over, why = G.why, total = G.total, ms = JSON.stringify(G.ms), dark = G.mode && G.mode.mut;
    for (let i = 0; i < 200 && KT.G && KT.G.over !== 'done'; i++) KT.step(1 / 60);
    return { id, mi, over, why, total, ms, frames: f, candyDiff: KT.SAVE.candy - c0, ui: KT.UI.cur };
  }, [id, mi, mut, force]);
  for (const [id, mi, mut, force] of [['rush', 0, {}, 1], ['rush', 0, {}, 0], ['ghost', 0, {}, 0], ['lights', 2, {}, 0], ['speed', 1, {}, 0], ['hot', 0, {}, 0], ['duel', 0, {}, 0], ['mutator', 0, { tiny: 1, tattle: 1, nohide: 1, turbo: 1, swarm: 1, dark: 1, sleepy: 1 }, 0], ['ghost', 1, {}, 1]]) {
    const r = await run(id, mi, mut, force); console.log(JSON.stringify(r));
    if (r.candyDiff !== 0) errs.push('mode paid candy: ' + id);
    await p.waitForTimeout(300);
  }
  // rush: a win moves to round 2
  console.log('rush round', await p.evaluate(() => { KT.mode('rush', 0, {}); KT.G.over = 'win'; KT.G.overT = 0; for (let i = 0; i < 200; i++) KT.step(1 / 60); return KT.G.mode.round + ' next map ' + KT.G.mode.mi; }));
  // daily job: forced win with the rule kept pays its reward once
  const d = await p.evaluate(() => {
    const D = KT.dailyToday(), c0 = KT.SAVE.candy; KT.SAVE.modes.seen.daily = true;
    KT.daily(0); return { tasks: D.tasks.map(t => [t.mi, t.d, t.rule, t.bonus, t.reward]), c0 };
  });
  await p.waitForTimeout(900);
  const d2 = await p.evaluate(() => { const G = KT.G; G.stat.vent = 1; G.viaExit = true; G.stat.disgSnatch = 1; G.over = 'win'; G.overT = 0; for (let i = 0; i < 200; i++) KT.step(1 / 60); return { candy: KT.SAVE.candy, done: KT.SAVE.daily.done }; });
  console.log('daily', JSON.stringify(d), JSON.stringify(d2));
  if (d2.candy - d.c0 !== d.tasks[0][4]) errs.push('daily reward wrong');
  console.log('errors', errs.slice(0, 5));
  await b.close();
})();
