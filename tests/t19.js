const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const run = n => { for (let i = 0; i < n; i++) KT.step(1 / 60); }; let wit = 0, witValid = 0, tat = 0, tatValid = 0;
    for (let n = 0; n < 20; n++) {
      KT.start(1, 0, 'front'); let G = KT.G; G.intro = null; const k2 = G.kids[1]; k2.wT = 99; G.p.x = k2.x + 20; G.p.y = k2.y; const c = G.cops[0]; c.stun = 0; c.x = G.p.x + 70; c.y = G.p.y; c.face = c.dir = c.ang = Math.PI;
      if (!KT.solid(c.x, c.y) && !KT.solid(G.p.x, G.p.y)) { witValid++; KT.swap(); run(120); if (G.exposed && c.state === 'chase') wit++; }
      KT.start(0, 1, 'front'); G = KT.G; G.intro = null; const [a, bk] = G.kids; bk.x = a.x + 60; bk.y = a.y; bk.wT = 99; G.p.x = a.x + 10; G.p.y = a.y;
      if (!KT.solid(bk.x, bk.y) && !KT.solid(G.p.x, G.p.y)) { tatValid++; run(20); if (G.kids.some(k => k.tattle) ) tat++; }
    }
    return { wit: wit + '/' + witValid, tat: tat + '/' + tatValid }; });
  console.log(JSON.stringify(r), errs); await b.close();
})();
