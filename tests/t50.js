// Hands-on animations: walking cancels every wait, the snatch never slows you, the bag fills up, vents and the van
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), errs = []; const p = await b.newPage({ viewport: { width: 1024, height: 768 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.push(m.text())); await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(400);
  errs.push(...await p.evaluate(() => {
    const out = [], ok = (v, s) => { if (!v) out.push(s); }, S = KT.SAVE; Object.assign(S, { introStyle: 'plan', camTip: true, vaultTip: true, prankTip: true, shadeTip: true, lootTip: true }); let G, n = '';
    const go = (m, e = 'front') => { KT.start(m, 0, e); KT.UI.cur = 'game'; KT.HUD.paused = true; G = KT.G; G.intro = null; G.cops = []; G.folk = []; for (const k of G.kids) k.noCandy = true; n = `map ${m + 1}: `; return G; };
    const run = (t, f) => { for (let i = 0; i < Math.round(t * 60); i++) { if (f) f(i); KT.step(1 / 60); if (i % 6 === 0) KT.draw(); } }, put = (x, y) => { G.p.x = x; G.p.y = y; G.p.path = []; G.p.steer = null; G.p.svx = G.p.svy = 0; G.p.moving = false; };
    const away = () => { G.p.steer = [60, 0]; run(.12); G.p.steer = null; run(.05); };
    for (let m = 0; m < 12; m++) {
      // cash
      go(m); for (const q of G.loot.cash) { put(q.sx, q.sy); run(.3); ok(G.work && G.work.kind === 'bag' && q.t > 0, n + 'no animation for cash'); ok(!KT.solid(G.p.x, G.p.y), n + 'stands in a wall'); away(); ok(q.t === 0 || q.t < .1, n + 'walking keeps the cash going'); ok(!q.got, n + 'cancelled, but got it'); put(q.sx, q.sy); run(.8); ok(q.got, n + 'cash not bagged'); }
      // floor safe: drill, jam, empty
      const Q = G.loot.safe; put(Q.x, Q.y + 26); run(.5); ok(G.work && G.work.kind === 'drill', n + 'no drill animation'); away(); ok(Q.st === 'shut' && Q.w < .1, n + 'drill not cancelled'); put(Q.x, Q.y + 26); run(1.2); ok(Q.st === 'drill', n + 'drill not set');
      Q.st = 'open'; Q.w = 0; put(Q.x, Q.y + 26); run(.4); ok(G.work && G.work.kind === 'empty', n + 'no animation for the open safe'); away(); ok(Q.st === 'open', n + 'emptied while walking'); put(Q.x, Q.y + 26); run(1); ok(Q.st === 'empty', n + 'not emptied');
      // wall safe
      const V = G.vault; V.got = [0, 1, 2]; V.notes.forEach(o => { o.got = true; }); put(V.safe.x, V.safe.y); run(1.6); ok(G.work && G.work.kind === 'crack' && V.t > 1.4, n + 'no animation at the wall safe'); G.p.steer = [0, 60]; run(.12); ok(V.t === 0 && !V.gold, n + 'cracking not cancelled'); const f0 = G.ch.look.sack; put(V.safe.x, V.safe.y); run(2.6); ok(V.gold, n + 'not cracked'); run(1.2); ok(G.ch.look.gold && G.ch.look.sack > f0 + .15, n + 'the golden candy does not fill the bag');
      // prank
      const P = G.prank; put(P.x, P.y); ok(KT.usePrank(), n + 'prank'); run(.45); ok(P.st === 'work' && G.work && G.work.kind === 'prank', n + 'no prank animation'); G.p.steer = [0, 60]; run(.1); G.p.steer = null; ok(P.st === 'ready', n + 'prank not cancelled'); run(.2); put(P.x, P.y); KT.usePrank(); run(1); ok(P.st === 'fuse' || P.st === 'on', n + 'prank never set');
      // vent: let go and walk = out again; after that it works, and holding the stick doesn't cancel it
      go(m); if (G.vents.length) { const v = G.vents[0]; put(...v.a); G.p.ventCd = 0; run(.3); ok(G.p.crawl, n + 'no crawl'); G.p.steer = [60, 0]; run(.05); ok(!G.p.crawl, n + 'vent not cancelled'); G.p.steer = null; run(.7); ok(!G.p.crawl, n + 'climbs straight back in'); G.p.ventOff = null; G.p.ventCd = 0; put(...v.a); run(1.2); ok(G.p.crawl, n + 'no second crawl'); G.p.steer = [60, 0]; run(.2); ok(G.p.crawl, n + 'cancelled in the hole'); G.p.steer = null; run(1.6); ok(!G.p.crawl && Math.hypot(G.p.x - v.b[0], G.p.y - v.b[1]) < 4, n + 'never came out'); }
      // van: comes in, stops where it should, takes you
      G.stolen = G.total; G.vanT = 20; G.vanArr = 0; put(G.van.x - G.van.dx * 60, G.van.y - G.van.dy * 60); run(1.3); ok(G.vanArr === 1 && Math.hypot(G.vanNow.x - G.van.px, G.vanNow.y - G.van.py) < 2, n + 'the van stops in the wrong place'); put(G.van.x, G.van.y); run(1); ok(G.over === 'win', n + 'no getaway');
    }
    // the snatch: same speed as before, and a full bag is as fast as an empty one
    const dash = (candy, fill) => { go(1); const k = G.kids[0]; let row = null; for (let y = 2; y < 15 && !row; y++) for (let x = 2; x < 16; x++) if ([...Array(9)].every((_, i) => !KT.solid((x + i) * 32 + 16, y * 32 + 16))) { row = [x * 32 + 16, y * 32 + 16]; break; } G.kids = [k]; G.total = 3; k.noCandy = !candy; k.x = k.tx = row[0] + 90; k.y = k.ty = row[1] + 10; k.wT = 99; if (fill) { G.stolen = 1; G.loot.got = G.loot.all; G.ch.look.sack = 1; } G.loot.cash = []; put(...row); G.p.steer = [60, 0]; let seen = false; for (let i = 0; i < 80; i++) { G.hitStop = 0; KT.step(1 / 60); if (i % 3 === 0) KT.draw(); if (G.p.snatch) seen = true; } return [G.p.x - row[0], seen, k.stolen]; };
    const a = dash(false), c = dash(true), d = dash(false, true); ok(c[1] && c[2], 'no snatch animation'); ok(Math.abs(a[0] - c[0]) < 1, `the snatch slows you: ${a[0]} ${c[0]}`); ok(Math.abs(a[0] - d[0]) < 1, `a full bag slows you: ${a[0]} ${d[0]}`);
    go(1); run(.2); const s0 = G.ch.look.sack; G.stolen = 2; run(1); const s1 = G.ch.look.sack; G.loot.got = G.loot.all; run(1); ok(s1 > s0 + .1 && G.ch.look.sack > s1 + .3, 'the bag does not grow: ' + [s0, s1, G.ch.look.sack]);
    // ways in, without a level intro
    S.introStyle = 'none'; for (let m = 0; m < 12; m++) for (const e of ['front', 'back', 'vent']) { KT.start(m, 0, e); KT.UI.cur = 'game'; KT.HUD.paused = true; G = KT.G; G.cops = []; let i = 0; for (; i < 600 && G.intro; i++) { KT.step(1 / 60); if (i % 8 === 0) KT.draw(); } ok(!G.intro && !KT.solid(G.p.x, G.p.y), `map ${m + 1}: ${e} never starts`); } S.introStyle = 'plan';
    KT.HUD.stop(); return out;
  }));
  console.log('errors', JSON.stringify([...new Set(errs)])); await b.close();
})();
