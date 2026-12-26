// Map pranks (one per map) and the trophy shelf
const { chromium } = require('playwright'), shots = process.argv[2];
(async () => {
  const b = await chromium.launch(), errs = []; const p = await b.newPage({ viewport: { width: 1024, height: 768 } }); p.on('pageerror', e => errs.push(e.message)); await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(400);
  const put = m => p.evaluate(m => {
    const out = [], ok = (v, s) => { if (!v) out.push(`map ${m + 1}: ${s}`); }; Object.assign(KT.SAVE, { introStyle: 'plan', camTip: true, vaultTip: true, prankTip: true, shadeTip: true });
    KT.start(m, 1); KT.UI.cur = 'game'; KT.HUD.paused = true; let G = KT.G; G.intro = null; const P = G.prank; ok(P, 'no prank'); if (!P) return out; const at = P.x + ',' + P.y;
    const step = (n, f) => { for (let i = 0; i < n; i++) { if (f) f(i); G.over = null; KT.step(1 / 60); } };
    ok(!KT.usePrank(), 'works from far away'); G.p.x = P.x; G.p.y = P.y + 6; for (const c of G.cops) { c.stun = 0; c.state = 'patrol'; }
    step(1); KT.HUD.tick(1 / 60); ok(document.getElementById('bPrank').className === 'on', 'no button'); document.getElementById('bPrank').click(); ok(P.st === 'work', 'button does nothing');
    step(150, () => { G.p.invis = 5; }); ok(P.st === 'on', 'never went off'); const c = G.cops[0];
    if (P.D.k === 'dark') ok(G.blackT > 3, 'not dark'); if (P.D.k === 'noise') { ok(G.cops.some(o => o.state === 'invest'), 'nobody came'); const k = G.kids[0]; G.p.x = k.x; G.p.y = k.y; step(3); ok(G.kids.every(o => !o.tattle), 'kids tattled during the noise'); }
    if (P.D.k === 'spill') { ok(P.blobs.length > 8, 'tiny puddle ' + P.blobs.length); ok(P.blobs.every(q => !KT.solid(q.x, q.y)), 'puddle in a wall'); let slip = 0; const w = P.blobs[0]; for (let i = 0; i < 40 && !slip; i++) { c.x = w.x; c.y = w.y; c.moving = true; step(1); if (c.stun > 1) slip = 1; } ok(slip, 'cop did not slip'); }
    ok(!KT.usePrank(), 'works twice'); KT.draw(); step(16 * 60, () => { G.p.invis = 5; }); ok(P.st === 'done', 'never ends'); KT.start(m, 1); KT.HUD.paused = true; ok(KT.G.prank.x + ',' + KT.G.prank.y === at, 'moved'); return out;
  }, m);
  for (let m = 0; m < 12; m++) errs.push(...await put(m));
  await p.evaluate(() => { KT.SAVE.vault = { [KT.G.map.id]: true }; KT.HUD.stop(); KT.UI.go('shop'); }); await p.click('.tab[data-t="trophies"]'); const n = await p.evaluate(() => [document.querySelectorAll('.tspot').length, document.querySelectorAll('.tspot.own').length]); if (n + '' !== '12,1') errs.push('shelf ' + n);
  if (shots) { await p.screenshot({ path: shots + '/shelf.png' }); for (let m = 0; m < 12; m++) { await p.evaluate(m => { KT.start(m, 1); KT.UI.cur = 'game'; KT.HUD.paused = true; const G = KT.G, P = G.prank; G.intro = null; G.p.x = P.x + 20; G.p.y = P.y + 8; document.getElementById('hint').style.display = 'none'; KT.step(1 / 60); KT.usePrank(); for (let i = 0; i < 170; i++) { G.over = null; KT.step(1 / 60); } KT.HUD.tick(.01); for (let i = 0; i < 60; i++) KT.draw(); }, m); await p.screenshot({ path: `${shots}/pr${String(m + 1).padStart(2, '0')}.png` }); } }
  console.log('errors', errs); await b.close();
})();
