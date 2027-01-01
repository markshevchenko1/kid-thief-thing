// Loot: cash pick-ups and the floor safe with the drill
const { chromium } = require('playwright'), shots = process.argv[2];
(async () => {
  const b = await chromium.launch(), errs = []; const p = await b.newPage({ viewport: { width: 1024, height: 768 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.push(m.text())); await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(400);
  errs.push(...await p.evaluate(() => {
    const out = [], ok = (v, s) => { if (!v) out.push(s); }, S = KT.SAVE, D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); Object.assign(S, { introStyle: 'plan', camTip: true, vaultTip: true, prankTip: true, shadeTip: true, lootTip: true });
    const go = (mi, d = 0, e = 'front') => { KT.start(mi, d, e); KT.UI.cur = 'game'; KT.HUD.paused = true; KT.G.intro = null; return KT.G; }, sum = G => G.loot.cash.reduce((a, q) => a + q.v, 0);
    // ----- placing: every map, every difficulty and way in -----
    for (let mi = 0; mi < 12; mi++) for (let k = 0; k < 6; k++) {
      const G = go(mi, k % 3, ['front', 'back', 'vent'][k % 3]), L = G.loot, n = `map ${mi + 1}: `; if (!L || !L.safe) { out.push(n + 'no loot'); continue; } const Q = L.safe, C = L.cash, win = KT.rewardFor(mi, k % 3).win * G.mods.reward;
      ok(C.length >= 4 && C.length <= 6, n + C.length + ' pick-ups'); ok(C.filter(q => q.k === 'bag').length === 1, n + 'one full bag'); ok(C.every(q => q.k !== 'bag' ? q.v <= C.find(o => o.k === 'bag').v : true), n + 'the bag is the best one');
      for (const q of C) { ok(KT.astar(G.p.x, G.p.y, q.sx, q.sy) && !KT.solid(q.sx, q.sy), n + 'unreachable cash'); const at = { x: q.sx, y: q.sy }; ok(C.every(o => o === q || D(o, q) >= 50), n + 'cash in a heap'); ok(G.kids.every(o => D(o, at) > 50), n + 'cash under a kid'); ok(G.hides.every(o => D(o, at) > 40) && G.vault.notes.every(o => D(o, at) > 40) && D(at, G.van) > 60 && D(at, G.door) > 60 && G.vents.every(v => [v.a, v.b].every(([x, y]) => D({ x, y }, at) > 40)), n + 'cash on something else'); }
      ok(KT.solid(Q.x, Q.y) && !KT.solid(Q.x, Q.y + 32) && KT.astar(G.p.x, G.p.y, Q.x, Q.y + 32), n + 'safe out of reach'); ok(G.kids.every(o => KT.astar(G.p.x, G.p.y, o.x, o.y)) && KT.astar(G.p.x, G.p.y, G.van.x, G.van.y), n + 'the safe blocks the way');
      const a = sum(G) / win, s = Q.v / win; ok(a > .33 && a < .47, n + 'cash share ' + a); ok(s > .33 && s < .47, n + 'safe share ' + s); ok(G.glints.length === C.length + 1, n + 'glints');
    }
    // ----- Central Station is so crowded that the safe was missing about once in 50 jobs: now people stand aside for it -----
    for (let i = 0; i < 300; i++) { const G = go(8, i % 3, ['front', 'back', 'vent'][i % 3]), Q = G.loot.safe; if (!Q) { out.push('station without a safe'); break; } for (const o of [...G.kids, ...G.folk, ...G.cops]) { ok(D(o, Q) > 26, 'somebody stands in the safe'); ok(G.kids.includes(o) ? KT.astar(G.p.x, G.p.y, o.x, o.y) : true, 'kid out of reach'); } }
    { const G = go(8), m = S.candy; S.candy = 9999; G.loot.safe = null; KT.helpBuy('drill'); ok(S.candy === 9999 && !G.help, 'paid for a drill without a safe'); go(8); KT.helpBuy('drill'); ok(S.candy < 9999 && KT.G.loot.safe.jammed, 'the good drill does not work'); S.candy = m; }
    S.up.reward = 5; { const G = go(5, 1); ok(Math.abs(sum(G) / KT.rewardFor(5, 1).win - .6) < .06, 'upgrades do not raise the loot'); } S.up.reward = 0;
    // ----- bagging -----
    let G = go(1), L = G.loot, Q = L.safe; const calm = () => { G.cops = []; for (const k of G.kids) k.noCandy = true; }; calm();
    const put = (x, y) => { G.p.x = x; G.p.y = y; G.p.path = []; }, run = (t, f) => { for (let i = 0; i < t * 60; i++) { if (f) f(); KT.step(1 / 60); } }, far = () => G.kids.map(k => [k.x, k.y]).sort((a, b) => Math.hypot(b[0] - Q.x, b[1] - Q.y) - Math.hypot(a[0] - Q.x, a[1] - Q.y))[0], hud = document.getElementById('hLoot'), hudN = document.getElementById('hLootN');
    const q = L.cash[0]; ok(KT.lootTap([q.x, q.y - 6]).join() === [q.sx, q.sy].join(), 'tapping cash'); ok(!hud.className, 'cash counter shows too early'); const s0 = G.ch.look.sack;
    put(q.sx, q.sy); run(.3); ok(!q.got && q.t > 0, 'bagged too fast'); KT.draw(); run(.4); ok(q.got && L.got === q.v, 'not bagged'); KT.draw(); run(1); ok(hud.className.startsWith('on') && hudN.textContent === '$' + (q.v * 100).toLocaleString('en-US'), 'cash counter ' + hudN.textContent); ok(G.glints.length === L.cash.length, 'glint stays'); ok(G.ch.look.sack > s0, 'the duffel does not fill'); ok(KT.CH('sam').look.sack === true, 'the shared look was changed');
    run(2); ok(L.got === q.v, 'bagged twice');
    // ----- the safe -----
    const cop = (x, y) => { const c = JSON.parse(JSON.stringify(C0)); return Object.assign(c, { x, y, state: 'patrol', route: [], stun: 0 }); }; const G2 = go(1); const C0 = JSON.parse(JSON.stringify(G2.cops[0], (k, v) => k === 'spr' ? undefined : v)); G = go(1); L = G.loot; Q = L.safe; calm();
    put(Q.x, Q.y + 26); run(.6); ok(Q.st === 'shut', 'drill set too fast'); run(.6); ok(Q.st === 'drill', 'drill not set: ' + Q.st); KT.draw();
    const [ax, ay] = far(); put(ax, ay); let near = [Q.x, Q.y + 60]; const w = G.wps.filter(o => Math.hypot(o.x - Q.x, o.y - Q.y) > 60 && Math.hypot(o.x - Q.x, o.y - Q.y) < 300); G.cops = w.slice(0, 2).map(o => cop(o.x, o.y)); while (G.cops.length < 2) G.cops.push(cop(...near));
    let went = new Set(); run(2.4, () => G.cops.forEach((c, i) => c.state === 'invest' && went.add(i))); ok(Q.heard && went.size === 1, 'guards who came to look: ' + went.size); for (const c of G.cops) { c.state = 'patrol'; c.route = []; c.last = null; c.search = []; } run(3, () => G.cops.forEach((c, i) => c.state === 'invest' && went.add('again'))); ok(!went.has('again'), 'a guard came twice'); G.cops = [];
    let t = 0; while (Q.st === 'drill' && t < 25) { run(.1); t += .1; } ok(Q.st === 'jam' && Q.t < 16, 'no jam: ' + Q.st); ok(/JAMMED/.test(document.getElementById('banner').textContent), 'no jam message'); const at = Q.t; run(3); KT.draw(); ok(Q.st === 'jam' && Q.t === at, 'a jammed drill goes on');
    put(Q.x, Q.y + 26); run(1.2); ok(Q.st === 'drill', 'not reset'); put(ax, ay); t = 0; while (Q.st === 'drill' && t < 25) { run(.1); t += .1; } ok(Q.st === 'open' && Q.jammed && Math.abs(Q.t - 20) < .3, 'never done: ' + Q.st + ' ' + Q.t); run(1); KT.draw(); ok(Q.st === 'open' && L.got === 0, 'emptied by itself');
    put(Q.x, Q.y + 26); run(1); ok(Q.st === 'empty' && L.got === Q.v, 'not emptied'); KT.draw(); run(1);
    // ----- pay -----
    let c0 = S.candy; G.stolen = G.total; const r = KT.rewardFor(1, 0), first = !(S.clears[G.map.id] || [])[0], base = r.win + G.total * 5 + (first ? r.first : 0); KT.Scenes.van(); ok(S.candy - c0 === base + Q.v && G.lootPaid === Q.v, `pay ${S.candy - c0}, not ${base + Q.v}`); ok(/Cash and safes/.test(document.getElementById('res').textContent), 'no cash line'); c0 = S.candy; KT.Scenes.van(); ok(S.candy - c0 === base - (first ? r.first : 0), 'cash paid twice');
    G = go(1); ok(G.lootPaid === 0 && G.loot.got === 0, 'cash carried over'); c0 = S.candy; G.stolen = G.total; KT.Scenes.van(); ok(G.lootPaid === 0 && !/Cash and safes/.test(document.getElementById('res').textContent), 'paid for nothing');
    G = go(1); calm(); { const o = G.loot.cash[0]; put(o.sx, o.sy); run(.7); ok(G.loot.got > 0, 'nothing bagged'); c0 = S.candy; G.over = 'caught'; G.overT = 0; G.why = 'test'; for (let i = 0; i < 400 && G.over !== 'done'; i++) KT.step(1 / 60); ok(S.candy - c0 === 5 && !G.lootPaid, 'caught, but got ' + (S.candy - c0)); }
    // ----- where it does not belong -----
    KT.start(-1, 0); G = KT.G; KT.HUD.paused = true; ok(!G.loot && !G.glints.length, 'loot in the tutorial'); run(1); KT.draw();
    KT.story(1); ok(KT.G.loot && KT.G.loot.safe, 'no loot in the story'); KT.HUD.paused = true;
    S.eq.char = 'baron'; KT.story(0); KT.HUD.paused = true; G = KT.G; G.intro = null; run(.5); ok(G.ch.look.sack > 0 && G.ch.look.sack < .2 && KT.CH('baron').look.sack === true, 'the Baron does not start with a nearly empty duffel'); S.eq.char = 'sam';
    for (const m of KT.MODES.filter(m => m.id !== 'daily')) { KT.mode(m.id, 1); KT.HUD.paused = true; G = KT.G; ok(!G.loot, 'loot in mode ' + m.id); G.intro = null; run(.5); KT.draw(); ok(!hud.className, 'cash counter in mode ' + m.id); } KT.HUD.stop(); return out;
  }));
  if (shots) await p.reload().then(() => p.waitForTimeout(400)).then(() => p.evaluate(() => Object.assign(KT.SAVE, { introStyle: 'plan', camTip: true, vaultTip: true, prankTip: true, shadeTip: true, lootTip: true })));
  if (shots) for (let m = 0; m < 12; m++) { await p.evaluate(m => { KT.start(m, 1); KT.UI.cur = 'game'; KT.HUD.paused = true; const G = KT.G, Q = G.loot.safe; G.intro = null; G.kids.forEach(k => { k.noCandy = true; }); G.p.x = Q.x + 34; G.p.y = Q.y + 26; document.getElementById('hint').style.display = 'none'; for (let i = 0; i < 200; i++) { G.p.x = Q.x + 26; G.p.y = Q.y + 24; G.over = null; KT.step(1 / 60); } for (let i = 0; i < 60; i++) KT.draw(); }, m); await p.screenshot({ path: `${shots}/loot${String(m + 1).padStart(2, '0')}.png` }); }
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
