const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 810, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const run = n => { for (let i = 0; i < n; i++) KT.step(1 / 60); }; const res = [];
    for (let n = 0; n < 12; n++) {
      const mi = n % 6; KT.start(mi, 1, 'front'); const G = KT.G; G.intro = null; G.policeIn = true; const v = G.vents[0]; const c = G.cops[0]; c.stun = 0; c.enterDelay = 0;
      const ox = [[60,0],[-60,0],[0,60],[0,-60]].find(([dx,dy]) => !KT.solid(v.a[0]+dx, v.a[1]+dy)); if (!ox) continue;
      c.x = v.a[0] + ox[0]; c.y = v.a[1] + ox[1]; c.face = c.dir = c.ang = Math.atan2(-ox[1], -ox[0]); c.state = 'patrol';
      G.p.x = v.a[0]; G.p.y = v.a[1]; G.p.ventCd = 0; run(2);
      const sealedNow = !!v.sealed, jobs = G.cops.filter(o => o.sealJob).length; c.stun = 2.6; run(60 * 2.9);
      // park the player safely far away, hidden from chases
      G.p.x = G.van.x; G.p.y = G.van.y; G.p.invis = 999; G.alertT = 0;
      let t = 0, taping = 0; for (; t < 60 * 25; t++) { KT.step(1/60); if (c.state === 'seal' && c.sealJob && c.sealJob.t >= 0) taping++; if (v.sealed) break; }
      res.push({ over: G.over, map: G.map.id, sealedImmediately: sealedNow, jobs, sealedAfter: v.sealed ? (t / 60).toFixed(1) + 's' : 'NO', tapeTime: (taping / 60).toFixed(1), state: c.state });
    }
    // screenshot mid-taping
    KT.start(0, 1, 'front'); const G = KT.G; G.intro = null; G.policeIn = true; const v = G.vents[0], c = G.cops[0]; c.stun = 0; c.enterDelay = 0; c.sealJob = { v, x: v.b[0], y: v.b[1], t: -1 }; c.state = 'seal'; v.sealer = c; c.x = v.b[0] + 30; c.y = v.b[1]; G.p.x = v.b[0] + 90; G.p.y = v.b[1] + 30; G.p.invis = 999; for (let i = 0; i < 80; i++) KT.step(1/60); KT.draw();
    return res; });
  console.log(r.map(x => JSON.stringify(x)).join('\n'), errs); await p.screenshot({ path: '/home/claude/shots/taping.png' }); await b.close();
})();
