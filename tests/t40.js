// Music moods, separate music / sound options, the menu buttons, and the secret vault on every map
const { chromium } = require('playwright');
(async () => {
  const srv = await require('./serve')();
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1024, height: 768 } }), errors = [];
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errors.push(m.text()));
  await p.goto(srv.url); await p.waitForTimeout(800);
  const ok = (c, m) => { if (!c) errors.push('FAIL ' + m); };
  // menu + settings
  ok(!(await p.$('#mute')), 'sound button still on the menu');
  for (const id of ['savesBtn', 'setBtn']) { const r = await p.locator('#' + id).boundingBox(); ok(r.x > 512, id + ' not on the right'); }
  await p.click('#setBtn'); await p.waitForTimeout(900);
  const st = () => p.evaluate(() => [KT.SAVE.volMusic > 0, KT.SAVE.snd].join()), put = (id, v) => p.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.oninput(); e.onchange(); }, [id, v]);
  await put('volMusic', 0); ok(await st() === 'false,true', 'music off alone: ' + await st()); await put('volSfx', 0); ok(await st() === 'false,false', 'sfx off'); await put('volMusic', 60); ok(await st() === 'true,false', 'music on alone');
  // every mood makes sound and never clips, the chase is much louder than sneaking, and there is no hole when the mood changes
  await p.mouse.click(5, 5); await p.evaluate(async () => { KT.SFX.init(); for (let i = 0; i < 200 && !KT.SCORE.done; i++) await new Promise(f => setTimeout(f, 100)); }); ok(await p.evaluate(() => KT.SCORE.done), 'the instruments did not load');
  const loud = await p.evaluate(async () => {
    const o = {}, run = async (list, vol) => { const ac = new OfflineAudioContext(1, 44100 * list.reduce((n, l) => n + l[1], .5), 44100); KT.MUSIC.sample(ac, list, vol); return (await ac.startRendering()).getChannelData(0); };
    for (const m of ['menu', 'sneak', 'sus', 'chase']) { const d = await run([[m, 16]], .85); let pk = 0, sq = 0; for (const v of d) { pk = Math.max(pk, Math.abs(v)); sq += v * v; } o[m] = [+pk.toFixed(2), +Math.sqrt(sq / d.length).toFixed(3)]; }
    const d = await run([['sneak', 4], ['sus', 4], ['chase', 4], ['sneak', 4]], .5); let gap = 0, still = 0; for (let i = 4410; i < d.length - 66150; i += 441) { let k = 0; for (let j = 0; j < 441; j++) k = Math.max(k, Math.abs(d[i + j])); still = k < .0004 ? still + 1 : 0; gap = Math.max(gap, still); } o.gap = gap; return o;
  });
  console.log('peak, loudness', JSON.stringify(loud)); for (const k of ['menu', 'sneak', 'sus', 'chase']) ok(loud[k][0] < .891 && loud[k][1] > .01, k + ' level'); ok(loud.chase[1] > loud.sneak[1] * 2.5, 'the chase is not much louder than sneaking'); ok(loud.gap < 30, 'silence for ' + loud.gap / 100 + ' s');
  const r = await p.evaluate(() => {
    const out = [], bad = (c, m) => { if (!c) out.push(m); }; KT.SAVE.introStyle = 'plan'; KT.SAVE.vaultTip = true;
    const go = (mi) => { KT.start(mi, 0, 'front'); KT.HUD.paused = true; KT.G.intro = null; };
    for (let mi = 0; mi < 12; mi++) for (let k = 0; k < 6; k++) { go(mi); const G = KT.G, V = G.vault; if (!V || V.notes.length !== 3) { out.push('no vault on map ' + (mi + 1)); continue; } for (const s of [V.safe, ...V.notes]) bad(KT.astar(G.p.x, G.p.y, s.x, s.y) && !KT.solid(s.x, s.y), 'unreachable on map ' + (mi + 1)); }
    go(1); let G = KT.G, V = G.vault; for (const k of G.kids) k.noCandy = true; /* no accidental snatch on the way */ const put = s => { G.cops = []; G.p.x = s.x; G.p.y = s.y; }, run = n => { for (let i = 0; i < n; i++) KT.step(1 / 60); };
    put(V.safe); run(200); bad(!V.gold, 'opened without clues'); for (const n of V.notes) { put(n); run(8); } bad(V.got.length === 3, 'clues ' + V.got.length); put(V.safe); run(200); bad(V.gold, 'safe did not open');
    bad(KT.MUSIC.want() === 'sneak', 'mood ' + KT.MUSIC.want()); G.alertT = 3; bad(KT.MUSIC.want() === 'chase', 'chase mood'); G.alertT = 0;
    const c0 = KT.SAVE.candy; G.stolen = G.total; KT.Scenes ? KT.Scenes.van() : 0; if (KT.Scenes) { bad(KT.SAVE.vault[G.map.id], 'gold not saved'); bad(document.querySelector('#res .gold'), 'no pay line'); go(1); bad(KT.G.vault.done, 'vault paid twice'); } else out.push('no Scenes hook');
    return out;
  });
  errors.push(...r); console.log('errors', JSON.stringify(errors)); await b.close(); srv.close();
})();
