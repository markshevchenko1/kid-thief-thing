// Music moods, separate music / sound options, the menu buttons, and the secret vault on every map
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1024, height: 768 } }), errors = [];
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errors.push(m.text()));
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(800);
  const ok = (c, m) => { if (!c) errors.push('FAIL ' + m); };
  // menu + settings
  ok(!(await p.$('#mute')), 'sound button still on the menu');
  for (const id of ['savesBtn', 'setBtn']) { const r = await p.locator('#' + id).boundingBox(); ok(r.x > 512, id + ' not on the right'); }
  await p.click('#setBtn'); await p.waitForTimeout(900);
  const st = () => p.evaluate(() => [KT.SAVE.music, KT.SAVE.snd].join());
  await p.click('[data-tab="music"]').catch(() => {}); await p.click('[data-tick="music"]'); ok(await st() === 'false,true', 'music off alone: ' + await st());
  await p.evaluate(() => { KT.UI.setTab = 'sound'; KT.UI.renderSettings(); }); await p.click('[data-tick="snd"]'); ok(await st() === 'false,false', 'sfx off');
  await p.evaluate(() => { KT.UI.setTab = 'music'; KT.UI.renderSettings(); }); await p.click('[data-tick="music"]'); ok(await st() === 'true,false', 'music on alone');
  // every mood makes sound and never clips
  const loud = await p.evaluate(async () => { const M = KT.MUSIC, o = {}; for (const m of ['menu', 'sneak', 'sus', 'chase']) { const ac = new OfflineAudioContext(1, 44100 * 10, 44100), keep = [M.ac, M.out, M.lp, M.nb]; M.wire(ac); M.out.gain.value = 1.2; let t = .05; const s = 15 / { menu: 92, sneak: 104, sus: 118, chase: 152 }[m]; for (let i = 0; t < 9.5; i++, t += s) M.play(m, i, t); [M.ac, M.out, M.lp, M.nb] = keep; const d = (await ac.startRendering()).getChannelData(0); let pk = 0, sq = 0; for (const v of d) { pk = Math.max(pk, Math.abs(v)); sq += v * v; } o[m] = [+pk.toFixed(2), +Math.sqrt(sq / d.length).toFixed(3)]; } return o; });
  console.log('peak, loudness', JSON.stringify(loud)); for (const k in loud) ok(loud[k][0] < 1 && loud[k][1] > .01, k + ' level');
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
  errors.push(...r); console.log('errors', JSON.stringify(errors)); await b.close();
})();
