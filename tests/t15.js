const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 760 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join('|')));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(800);
  const res = await p.evaluate(() => {
    const out = {}; const run = (n) => { for (let i = 0; i < n; i++) KT.step(1 / 60); };
    // entries on all maps
    out.entries = [];
    for (let i = 0; i < 12; i++) for (const e of ['front', 'back', 'vent']) { KT.start(i, 1, e); const G = KT.G; G.intro = null; run(5); out.entries.push(`${G.map.id}:${e}:${KT.solid(G.p.x, G.p.y) ? 'STUCK' : 'ok'}:${!!G.exit2}`); }
    // vent crawl
    KT.start(0, 0, 'front'); let G = KT.G; G.intro = null; const v = G.vents[0]; G.p.x = v.a[0]; G.p.y = v.a[1]; G.p.ventCd = 0; run(2); const cr = !!G.p.crawl; run(60 * 3);
    out.vent = { crawled: cr, arrived: Math.hypot(G.p.x - v.b[0], G.p.y - v.b[1]) < 4 };
    // swap without witness
    KT.start(1, 0, 'front'); G = KT.G; G.intro = null; for (const c of G.cops) { c.x = 40; c.y = 40; c.stun = 99; } const k = G.kids[0]; G.p.x = k.x + 20; G.p.y = k.y; G.p.path = []; k.wT = 99;
    out.swapKidFound = !!KT.swapKid(); KT.swap(); run(60 * 5.2); out.swapClean = { disg: !!G.p.disg, exposed: G.exposed, kidNaked: !!k.noOutfit };
    // swap WITH witness: put a cop looking at you
    KT.start(1, 0, 'front'); G = KT.G; G.intro = null; const k2 = G.kids[1]; k2.wT = 99; G.p.x = k2.x + 20; G.p.y = k2.y; const c = G.cops[0]; c.stun = 0; c.x = G.p.x + 70; c.y = G.p.y; c.face = Math.PI; c.dir = Math.PI; c.ang = Math.PI;
    KT.swap(); run(60 * 2); out.swapWitness = { policeIn: G.policeIn, exposed: G.exposed, copState: c.state, swap: !!G.swap, los: true };
    // tattle: snatch with other kid watching
    KT.start(0, 1, 'front'); G = KT.G; G.intro = null; const [a, bk] = G.kids; bk.x = a.x + 60; bk.y = a.y; G.p.x = a.x + 10; G.p.y = a.y; run(30);
    out.tattle = { stolen: G.stolen, tattlers: G.kids.filter(k => k.tattle).length }; let tat = false; for (let i = 0; i < 60 * 14; i++) { KT.step(1 / 60); if (G.cops.some(c => c.state === 'chase')) { tat = true; break; } if (G.over) break; }
    out.tattleChase = tat;
    // manhole escape
    KT.start(0, 0, 'front'); G = KT.G; G.intro = null; G.kids.forEach(k => { k.stolen = true; }); G.stolen = G.total; G.vanT = 20; G.vanArr = 1; G.policeIn = false; G.hot = false; G.cops.forEach(c => { c.state = 'patrol'; c.stun = 99; });
    G.p.x = G.exit2.x - G.exit2.dx * 10; G.p.y = G.exit2.y - G.exit2.dy * 10; run(30); out.manhole = { over: G.over, via: G.viaExit };
    return out;
  });
  console.log(JSON.stringify(res, null, 1));
  // screenshots: card and in-game swap
  await p.evaluate(() => { localStorage.clear(); }); 
  console.log('errors', errs.slice(0, 5));
  await b.close();
})();
