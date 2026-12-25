// Police radio: real events give calls, one line at a time with room in between, big news first, never in the way of SPOTTED, fine with the sound off.
// Also the siren and the heartbeat start and stop by themselves
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1180, height: 820 } }), errors = [];
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errors.push(m.text())); await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(500); await p.mouse.click(5, 5);
  const r = await p.evaluate(async () => {
    const out = [], bad = (c, m) => { if (!c) out.push(m); }, R = KT.RADIO, S = KT.SAVE, el = document.getElementById('radio'), txt = document.getElementById('radioT'), wait = ms => new Promise(f => setTimeout(f, ms)), heard = {};
    S.introStyle = 'plan'; S.vaultTip = S.shadeTip = S.prankTip = S.camTip = true; S.snd = false;
    const go = (mi, d) => { KT.start(mi, d); KT.UI.cur = 'game'; KT.HUD.paused = true; const G = KT.G; G.intro = null; R.reset(); return G; };
    // the words: enough of them, nothing violent, no empty blanks
    const say = R.say, line = R.line, kinds = {}; R.line = function (k, v) { const t = line.call(this, k, v); kinds[k] = 1; (heard[k] = heard[k] || new Set()).add(t); return t; };
    go(4, 2); const full = { u: 'Unit 4', a: 'north side', h: 'west', m: 'Airport', s: 'locker', n: 2 };
    for (const k of ['call', 'spot', 'lost', 'last', 'search', 'back', 'came', 'level', 'cam', 'van', 'kid', 'vent', 'sealed', 'k9', 'noise', 'dark', 'clear']) {
      const a = new Set(), e = new Set(); for (let i = 0; i < 300; i++) { a.add(line.call(R, k, full)); e.add(line.call(R, k, { ...full, h: '' })); } bad(a.size >= 6, `${k} has only ${a.size} lines`);
      for (const t of [...a, ...e]) bad(!/officer down|shot|gun|hurt|dead|kill|undefined|null|[{}]|\s\s|\s[.,]|!/i.test(t) && t.length < 58 && /^[A-Z][\w ]+: .+\.$/.test(t), 'odd line: ' + t); for (const t of e) bad(!/going \.|Heading \.|went from/i.test(t), 'hole in: ' + t);
    }
    // one at a time, 4 s apart, and big news may only push away small talk
    const log = (G, secs, each) => { const L = []; let last = R.said; for (let i = 0; i < secs * 60; i++) { if (each) each(i, G); G.over = null; KT.step(1 / 60); if (R.said !== last) { last = R.said; L.push([+R.now.toFixed(2), R.big, txt.textContent]); bad(el.classList.contains('on'), 'caption not shown'); } } return L; };
    const spaced = (L, m) => { for (let i = 1; i < L.length; i++) bad(L[i][0] - L[i - 1][0] >= 3.98 || (L[i][1] > 2 && L[i - 1][1] < 2), `${m}: ${L[i][2]} came ${(L[i][0] - L[i - 1][0]).toFixed(1)} s after ${L[i - 1][2]}`); };
    let G = go(4, 1), L = log(G, 60, i => { G.cops = []; if (i % 20 === 0) R.say(['clear', 'lost', 'spot', 'sealed', 'level'][i / 20 % 5], full); }); bad(L.length > 9 && L.length < 26, 'flood gave ' + L.length + ' lines'); spaced(L, 'flood');
    G = go(4, 1); G.cops = []; R.say('spot', full); R.say('clear', full); bad(R.q.kind === 'spot', 'small talk replaced big news'); R.q = null; R.say('clear', full); R.say('spot', full); bad(R.q.kind === 'spot', 'big news did not replace small talk');
    log(G, 4.2, () => { G.cops = []; }); bad(!el.classList.contains('on'), 'caption never leaves');
    // where: the words match the map
    for (const [x, y, w] of [[2, 2, 'northwest corner'], [24, 8, 'east side'], [13, 8, 'center'], [13, 15, 'south side'], [24, 15, 'southeast corner']]) bad(KT.mapPart(x * 32, y * 32) === w, w + ' is called ' + KT.mapPart(x * 32, y * 32));
    // a real heist: get seen, get away, and listen
    S.fx = false; for (const [mi, d] of [[1, 1], [5, 2], [10, 2]]) {
      G = go(mi, d); const k = G.kids[0], spot = document.getElementById('spot'), ban = document.getElementById('banner'); let shown = 0, up = 0; G.p.ventCd = 9;
      L = log(G, 45, i => { if (i === 30) { G.p.x = k.x; G.p.y = k.y; } if (i > 31 && i < 60 * 14) { const c = G.cops.find(c => !(c.enterDelay > 0)); if (c) { G.p.x = c.x + 60; G.p.y = c.y + 20; } G.p.hidden = null; } if (i === 60 * 14) { const h = G.hides[0]; G.p.x = h.x; G.p.y = h.y; } if (i % 15 === 0) { G.over = null; KT.draw(); if (G.alertT > .1) { shown++; if (getComputedStyle(spot).display !== 'none') up++; } } bad(!/Unit|Dispatch|Control:/.test(spot.textContent + ban.textContent), 'radio words in the sign'); });
      spaced(L, 'heist ' + mi); bad(L.length >= 3, `heist ${mi} only ${L.length} lines`); bad(shown > 15 && up === shown, `SPOTTED up ${up} of ${shown}`);
      const a = el.getBoundingClientRect(), s = spot.getBoundingClientRect(); bad(!(a.width && s.width && a.left < s.right && a.right > s.left && a.top < s.bottom && a.bottom > s.top && getComputedStyle(spot).display !== 'none'), 'radio covers SPOTTED');
    }
    // single events: alarm level, camera, van, vent, dog, dark, witness
    const one = (mi, f, kind, d = 1) => { const G = go(mi, d); for (const k in kinds) delete kinds[k]; for (let i = 0; i < 30; i++) KT.step(1 / 60); f(G); for (let i = 0; i < 300; i++) { G.over = null; KT.step(1 / 60); } bad(kinds[kind], kind + ' gave no call, got ' + Object.keys(kinds)); };
    const alone = f => G => { G.cops = []; G.dog = null; f(G); };
    one(5, alone(G => { G.alarm.lv = 1; }), 'level'); one(5, alone(G => { G.cams[0].cd = 9; }), 'cam'); one(5, alone(G => { G.vanT = 20; }), 'van'); one(5, alone(G => { G.stat.tattled++; }), 'kid'); one(5, alone(G => { G.vents[0].sealed = true; }), 'sealed'); one(5, alone(G => { G.backupT = 3; }), 'back');
    // the tutorial stays silent
    KT.start(0, 0); G = KT.G; if (!G.tut) G.tut = { step: 0 }; el.classList.remove('on'); bad(R.say('spot', full) === false, 'talks in the tutorial'); G.tut = null;
    // sound on: a call makes a voice, pausing keeps it quiet, and nothing throws
    S.snd = true; S.music = false; KT.SFX.init(); for (let i = 0; i < 30 && KT.SFX.ac.state !== 'running'; i++) await wait(100); bad(KT.SFX.ac.state === 'running', 'no audio context');
    const ac = KT.SFX.ac, mk = ac.createOscillator.bind(ac); let oscs = 0; ac.createOscillator = () => { oscs++; return mk(); }; G = go(5, 1); KT.HUD.paused = false; oscs = 0; R.voice('Unit 4: Lost visual.'); bad(oscs === 1, 'voice used ' + oscs + ' oscillators'); KT.HUD.paused = true; R.voice('Unit 4: Lost visual.'); S.snd = false; KT.HUD.paused = false; R.voice('Unit 4: Lost visual.'); bad(oscs === 1, 'voice while paused or off'); S.snd = true;
    // siren: starts with a chase, stops when it is over or the game is paused; heart: only near a guard who suspects something. Time stands still here, so the game loop is held
    const hold = KT.HUD.paused; G.cops = []; G.dog = null; G.alertT = 0; KT.SFX.near = 0; KT.SFX.live(); bad(!KT.SFX.wail, 'siren with nobody after you'); G.policeIn = true; G.alertT = 5; KT.SFX.siren(); KT.SFX.live(); bad(KT.SFX.wail && KT.SFX.wail.v > .1, 'no siren'); KT.SFX.near = 0; KT.SFX.live(); bad(KT.SFX.wail && KT.SFX.wail.v > 0 && KT.SFX.wail.v < .1, 'siren not far away'); KT.HUD.paused = true; KT.SFX.live(); bad(!KT.SFX.wail || KT.SFX.wail.v === 0, 'siren while paused'); if (KT.SFX.wail) { KT.SFX.wail.off = 0; KT.SFX.live(); } bad(!KT.SFX.wail, 'siren nodes stay'); KT.HUD.paused = hold; G.alertT = 0;
    G = go(5, 1); G.dog = null; const c = G.cops[0]; G.cops = [c]; c.state = 'patrol'; c.stun = 0; c.enterDelay = 0; c.x = G.p.x + 60; c.y = G.p.y; c.sus = 0; bad(KT.SFX.dread() === 0, 'heart beats for a calm guard'); c.sus = .6; bad(KT.SFX.dread() > .4, 'no heartbeat'); c.x += 400; bad(KT.SFX.dread() === 0, 'heartbeat from far away'); c.x -= 400; G.p.hidden = null; c.state = 'chase'; bad(KT.SFX.dread() === 0, 'heartbeat in a chase');
    return { out: [...new Set(out)], sample: L.slice(0, 8).map(l => l[0] + ' ' + l[2]) };
  });
  console.log(r.sample.join('\n')); errors.push(...r.out); console.log('errors', JSON.stringify(errors)); await b.close();
})();
