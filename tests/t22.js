const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 700, height: 700 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const run = n => { for (let i = 0; i < n; i++) KT.step(1 / 60); }; const out = {};
    // timing: unseen
    KT.start(0, 1, 'front'); let G = KT.G; G.intro = null; for (const c of G.cops) { c.stun = 99; } let v = G.vents[0]; G.p.x = v.a[0]; G.p.y = v.a[1]; G.p.ventCd = 0; run(2);
    let t = 0; while (G.p.crawl && t < 600) { KT.step(1/60); t++; } out.totalSec = (t / 60).toFixed(2); out.arrived = Math.hypot(G.p.x - v.b[0], G.p.y - v.b[1]) < 4;
    // spotted mid-climb by cop who arrives at 1s
    let seenMid = 0, tackled = 0, n = 0;
    for (let i = 0; i < 10; i++) { KT.start(0, 1, 'front'); G = KT.G; G.intro = null; G.policeIn = true; v = G.vents[0]; for (const c of G.cops) { c.x = 40; c.y = 40; c.stun = 99; } const c = G.cops[0];
      const ox = [[100,0],[-100,0],[0,100],[0,-100]].find(([dx,dy]) => !KT.solid(v.a[0]+dx, v.a[1]+dy) && !KT.solid(v.a[0]+dx/2, v.a[1]+dy/2)); if (!ox) continue; n++;
      G.p.x = v.a[0]; G.p.y = v.a[1]; G.p.ventCd = 0; run(60);
      c.stun = 0; c.x = v.a[0] + ox[0]; c.y = v.a[1] + ox[1]; c.face = c.dir = c.ang = Math.atan2(-ox[1], -ox[0]); c.state = 'patrol'; run(20);
      if (G.p.crawl && G.p.crawl.seen) seenMid++; run(60); if (G.over === 'caught') tackled++; }
    out.seenMid = seenMid + '/' + n; out.tackled = tackled + '/' + n;
    return out; });
  console.log(JSON.stringify(r), errs);
  // frames
  for (const [f, name] of [[20, 'c1'], [60, 'c2'], [100, 'c3']]) {
    await p.evaluate(f => { KT.start(0, 1, 'front'); const G = KT.G; G.intro = null; for (const c of G.cops) c.stun = 99; const v = G.vents[0]; G.p.x = v.a[0]; G.p.y = v.a[1]; G.p.ventCd = 0; for (let i = 0; i < f; i++) KT.step(1/60); KT.draw(); }, f);
    const pos = await p.evaluate(() => { const v = KT.G.vents[0], ci = KT.G.camInfo; return ci ? [ (v.a[0]-ci[0])*ci[2]+innerWidth/2, (v.a[1]-ci[1])*ci[2]+innerHeight/2 ] : null; });
    await p.screenshot({ path: `/home/claude/shots/${name}.png`, clip: pos ? { x: Math.max(0, pos[0]-110), y: Math.max(0, pos[1]-170), width: 220, height: 230 } : undefined });
  }
  await b.close();
})();
