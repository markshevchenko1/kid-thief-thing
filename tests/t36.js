// entry animations (LEVEL INTRO = NONE) + retry goes back to the entry picker
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 900, height: 640 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1]));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(500);
  await p.evaluate(() => { KT.SAVE.introStyle = 'none'; KT.SAVE.introPicked = true; KT.SAVE.tutDone = true; });
  for (let mi = 0; mi < 12; mi++) for (const e of ['front', 'back', 'vent']) {
    const r = await p.evaluate(([mi, e]) => {
      KT.start(mi, 1, e); KT.UI.cur = 'game'; const G = KT.G; const I = G.intro; if (!I || I.mode !== 'enter') return 'NO INTRO';
      let n = 0; const shots = {}; while (KT.G.intro && n < 600) { KT.step(1 / 60); n++; }
      const p = G.p; return { kind: I.kind, secs: +(n / 60).toFixed(2), solid: KT.solid(p.x, p.y) };
    }, [mi, e]);
    if (r === 'NO INTRO' || r.secs < 2 || r.secs > 5 || r.solid) errs.push(`map ${mi} ${e}: ${JSON.stringify(r)}`);
    if (mi === 0) console.log(mi, e, JSON.stringify(r));
  }
  // screenshots mid-animation on map 2
  for (const [e, ts] of [['front', [.6, 1.1, 1.8]], ['back', [.5, 1.3]], ['vent', [.5, 1.3]]]) for (const tt of ts) {
    await p.evaluate(([e, tt]) => { KT.start(3, 1, e); KT.UI.cur = 'game'; for (let i = 0; i < tt * 60; i++) KT.step(1 / 60); KT.draw(); }, [e, tt]);
    await p.screenshot({ path: `/home/claude/shots/enter_${e}_${tt}.png` });
  }
  // other intro styles must not use the entry animation
  console.log('plan intro:', await p.evaluate(() => { KT.SAVE.introStyle = 'plan'; KT.start(2, 0, 'vent'); return KT.G.intro.mode; }));
  // retry after losing -> calling card with the entry picker
  await p.evaluate(() => { KT.SAVE.introStyle = 'none'; KT.start(1, 0, 'back'); KT.UI.cur = 'game'; });
  console.log('bust:', await p.evaluate(() => { const G = KT.G; while (G.intro) KT.step(1 / 60); KT.spawn(1); const c = G.cops[G.cops.length - 1]; c.enterDelay = 0; for (let i = 0; i < 200 && !G.over; i++) { c.x = G.p.x + 3; c.y = G.p.y; KT.step(1 / 60); } return G.over + ' ' + KT.UI.cur; }));
  await p.waitForTimeout(9000); await p.click('#sRetry'); await p.waitForTimeout(1200);
  console.log('after retry screen:', await p.evaluate(() => KT.UI.cur + ' entries=' + document.querySelectorAll('#ccEntry button').length + ' on=' + document.querySelector('#ccEntry .on')?.dataset.e));
  await p.screenshot({ path: '/home/claude/shots/retry_card.png' });
  console.log('errors', errs); await b.close();
})();
