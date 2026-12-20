const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 810, height: 1080 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const run = n => { for (let i = 0; i < n; i++) KT.step(1 / 60); }; let sealed = 0, valid = 0, unseenOk = 0, reuseBlocked = 0, chaseKept = 0;
    for (let n = 0; n < 15; n++) {
      KT.start(0, 1, 'front'); let G = KT.G; G.intro = null; G.policeIn = true; const v = G.vents[0]; const c = G.cops[0]; c.stun = 0; c.enterDelay = 0;
      // put a cop near the entry, facing it
      const ox = [[60,0],[-60,0],[0,60],[0,-60]].find(([dx,dy]) => !KT.solid(v.a[0]+dx, v.a[1]+dy)); if (!ox) continue;
      c.x = v.a[0] + ox[0]; c.y = v.a[1] + ox[1]; c.face = c.dir = c.ang = Math.atan2(-ox[1], -ox[0]); c.state = 'chase'; c.last = [v.a[0], v.a[1]];
      G.p.x = v.a[0]; G.p.y = v.a[1]; G.p.ventCd = 0; run(2); valid++;
      if (v.sealed) sealed++; run(60); { const d0 = Math.hypot(c.x - v.b[0], c.y - v.b[1]); run(120); const d1 = Math.hypot(c.x - v.b[0], c.y - v.b[1]); if (d1 < d0 - 60 || ["chase","invest","bsearch"].includes(c.state)) chaseKept++; }
      G.p.x = v.b[0]; G.p.y = v.b[1]; G.p.ventCd = 0; G.p.crawl = null; run(3); if (!G.p.crawl) reuseBlocked++;
      // unseen entry still works
      KT.start(0, 1, 'front'); G = KT.G; G.intro = null; G.policeIn = true; for (const c of G.cops) { c.x = 40; c.y = 40; c.stun = 99; } const v2 = G.vents[0]; G.p.x = v2.a[0]; G.p.y = v2.a[1]; G.p.ventCd = 0; run(2); if (G.p.crawl && !v2.sealed) unseenOk++;
    }
    KT.start(0, 1, 'front'); const G = KT.G; G.intro = null; G.vents[0].sealed = true; G.vents[0].sealT = 1; G.p.x = G.vents[0].a[0] + 40; G.p.y = G.vents[0].a[1]; KT.draw();
    return { valid, sealed, chaseKept, reuseBlocked, unseenOk }; });
  console.log(JSON.stringify(r), errs); await p.screenshot({ path: '/home/claude/shots/sealed.png' }); await b.close();
})();
