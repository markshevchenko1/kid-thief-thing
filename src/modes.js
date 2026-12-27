// ===== GAME MODES + DAILY JOBS =====
// Modes pay nothing, only a record. Daily jobs are the one place in this section that pays.
let MODE_ON = null; // { id, mi, diff, mut, obj, round, task } while a mode run is active
const MODES = [
  { id: 'rush', name: 'NO BREAKS', tag: 'Job after job. See how far you get.', col: '#c2606e', map: 0, pick: false,
    what: 'One job leads straight into the next. Each round there are more police and less light. One arrest ends the run.',
    how: ['Take every candy and get out, the same as any job.', 'The van drives you straight to the next place.', 'Rounds 1 and 2 are easy, on the first two places.', 'Your longest run is saved.'] },
  { id: 'ghost', name: 'GHOST RUN', tag: 'If anybody chases you, it is over.', col: '#8fb0cc', map: 5,
    what: 'Nobody knows you were there. The moment a guard or an officer starts to chase you, the run fails.',
    how: ['Read the torch beams and stay out of them.', 'Hide, use the vents and change outfits.', 'A kid who tattles brings police, so work where no kid is looking.', 'Up to three stars: out, no witnesses, and quick.'] },
  { id: 'lights', name: 'LIGHTS OUT', tag: 'The power is cut. You have a torch.', col: '#d9b45a', map: 9,
    what: 'The whole place is dark. You see what your torch reaches, and you see their torches coming.',
    how: ['Candy still catches the light. Look for a faint glow.', 'A beam means somebody is looking that way.', 'Tap the mini-map if you lose your way.', 'Your fastest time is saved.'] },
  { id: 'speed', name: 'SPEED HEIST', tag: 'Sixty seconds. Every candy buys five more.', col: '#7fb693', map: 3,
    what: 'You have sixty seconds. Every candy you take adds five. At zero it is over.',
    how: ['Keep moving. Every candy keeps the clock alive.', 'The clock does not stop while you hide.', 'Be in the van before it reaches zero.', 'The most time left is your record.'] },
  { id: 'hot', name: 'HEAVY LOAD', tag: 'One piece. Far too big to hide.', col: '#c98a4f', map: 4,
    what: 'There is one candy here worth taking, and it is enormous. It slows you down and it does not fit in any hiding spot.',
    how: ['Find the kid who has it and take it.', 'While you carry it you are slower and you cannot hide.', 'Vents and outfits still work. Use them.', 'The other kids carry nothing, but they still talk.'] },
  { id: 'daily', name: 'DAILY JOB', tag: 'Three contracts a day. These pay.', col: '#d9b45a', map: 1, daily: true,
    what: 'Three contracts a day, on places you have already opened. Each one has a rule, and some come with help.',
    how: ['New contracts come in at midnight.', 'Each one pays once. Finish all three for a bonus.', 'Break the rule and the job fails.', 'This is the only mode that pays.'] },
  { id: 'mutator', name: 'CUSTOM JOB', tag: 'Set your own terms.', col: '#9a8fc0', map: 10,
    what: 'Decide how the job goes: smaller police, no hiding spots, every kid talking, everything faster.',
    how: ['Pick at least one rule before you start.', 'Red rules make it harder, green rules make it easier.', 'Combine them any way you like.', 'Your record is the most red rules beaten at once.'] },
  { id: 'duel', name: 'THE DETECTIVE', tag: 'Gumdrop is already inside.', col: '#b98a98', map: 7,
    what: 'Detective Gumdrop is there from the first second and he is only looking for you. He remembers where you like to hide.',
    how: ['He plays hunches and checks where you might be.', 'Hide in one spot three times and he learns it. If he finds you there, it is over.', 'Change your habits.', 'Reach the van before he reaches you.'] },
];
const MODE_BY = Object.fromEntries(MODES.map(m => [m.id, m]));
const MUTS = [
  { id: 'tiny', name: 'TINY COPS', d: 'Half the size. They see less and run slower.', easy: true },
  { id: 'sleepy', name: 'END OF SHIFT', d: 'Everyone is tired and slow to notice you.', easy: true },
  { id: 'tattle', name: 'EVERYBODY TALKS', d: 'Every kid tattles, every time.' },
  { id: 'nohide', name: 'NO HIDING', d: 'Every hiding spot is locked.' },
  { id: 'turbo', name: 'DOUBLE SPEED', d: 'Everything runs half again as fast.' },
  { id: 'swarm', name: 'FULL PATROL', d: 'Two more officers on call.' },
  { id: 'dark', name: 'BLACKOUT', d: 'No power. Torch only.' },
];
const MUT_BY = Object.fromEntries(MUTS.map(m => [m.id, m]));
const DAILY_RULES = {
  vent: { obj: 'vent' }, manhole: { obj: 'manhole' }, noTattle: { obj: 'noTattle' }, noHide: { obj: 'noHide' },
  unseen: { obj: 'unseen' }, disguise: { obj: 'disguise' }, fast: { obj: 'fast' },
  dark: { mut: 'dark', txt: 'No power. You only have a torch.' }, swarm: { mut: 'swarm', txt: 'Full patrol. Two more officers.' },
  tattle: { mut: 'tattle', txt: 'Everybody talks. Every kid tattles.' }, turbo: { mut: 'turbo', txt: 'Everything runs at double speed.' },
};
const ruleTxt = k => { const r = DAILY_RULES[k]; return r.obj ? OBJ[r.obj].txt : r.txt; };
const DAILY_ALL = 250;
// the first two places are the beginner places: always open in modes, played on EASY
const modeMaps = () => MAPS.map((m, i) => i).filter(i => i <= 1 || mapUnlocked(i));
const modeDiff = mi => mi <= 1 ? 0 : 1;
function modeSave() { const s = SAVE.modes || (SAVE.modes = {}); s.seen = s.seen || {}; s.best = s.best || {}; s.duel = s.duel || {}; s.last = s.last || {}; return s; }
const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// ----- daily jobs -----
function dayKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function seeded(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
function dailyToday() {
  const key = dayKey();
  if (SAVE.daily && SAVE.daily.date === key && SAVE.daily.tasks && SAVE.daily.tasks.length) return SAVE.daily;
  const R = seeded(key + '#' + SLOT), pk = a => a[Math.floor(R() * a.length)];
  const pool = MAPS.map((m, i) => i).filter(i => mapUnlocked(i)); // only places you've already unlocked
  const order = pool.slice().sort(() => R() - .5), tasks = [], usedRules = new Set();
  for (let n = 0; n < 3; n++) {
    const mi = order[n % order.length], easy = mi <= 1;
    const ds = [0, 1, 2].filter(d => diffUnlocked(mi, d)), d = easy ? 0 : pk(ds);
    let rules = easy ? ['vent', 'manhole', 'noTattle', 'noHide', 'dark'] : Object.keys(DAILY_RULES);
    if (!MAPS[mi].vents) rules = rules.filter(r => r !== 'vent');
    if (!MAPS[mi].grid.some(r => r.includes('X'))) rules = rules.filter(r => r !== 'manhole');
    const fresh = rules.filter(r => !usedRules.has(r)), rule = pk(fresh.length ? fresh : rules); usedRules.add(rule);
    const bonus = !easy && R() < .4 ? pk(['tiny', 'sleepy']) : null;
    const reward = Math.round((120 + 35 * mi) * (1 + .4 * d) * (bonus ? .8 : 1) / 10) * 10;
    tasks.push({ mi, d, rule, bonus, reward });
  }
  SAVE.daily = { date: key, tasks, done: [false, false, false], all: false }; persist();
  return SAVE.daily;
}
function dailyLeft() { const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), s = Math.max(0, (m - n) / 1000); return `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m`; }

// ----- the Game Modes screen -----
function modeThumb(m) { // a small photo of a map, graded down like a night surveillance print
  UI.thumbs = UI.thumbs || {};
  return UI.thumbs[m.id] || (UI.thumbs[m.id] = (() => { const r = drawMapCanvas(m, .55), t = document.createElement('canvas'), w = t.width = MW * TILE * .55, h = t.height = MH * TILE * .55, c = t.getContext('2d'); c.drawImage(r.cv, -r.pad * TILE * .55, -r.pad * TILE * .55); c.fillStyle = 'rgba(12,20,38,.3)'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w * .45, h * .4, h * .2, w / 2, h / 2, w * .62); g.addColorStop(0, 'rgba(255,226,170,.1)'); g.addColorStop(1, 'rgba(4,7,14,.62)'); c.fillStyle = g; c.fillRect(0, 0, w, h); return t.toDataURL('image/jpeg', .82); })());
}
function modeBest(id) {
  const b = modeSave().best;
  switch (id) {
    case 'rush': return b.rush ? `Best: ${b.rush} round${b.rush > 1 ? 's' : ''}` : 'No runs yet';
    case 'speed': return b.speed != null ? `Best: ${b.speed.toFixed(1)}s left` : 'Not beaten yet';
    case 'mutator': return b.mutator != null ? `Best: ${b.mutator} red rule${b.mutator === 1 ? '' : 's'} at once` : 'Not beaten yet';
    case 'duel': return b.duel ? `Duels won: ${b.duel}` : 'Not beaten yet';
    case 'ghost': return b.ghost != null ? `Best: ${fmtT(b.ghost)} · ${'★'.repeat(b.ghostS || 0)}` : 'Not beaten yet';
    default: return b[id] != null ? `Best time: ${fmtT(b[id])}` : 'Not beaten yet';
  }
}
function renderModes() {
  const D = dailyToday(), list = $('mdList'), done = D.done.filter(Boolean).length;
  const iBtn = id => `<button class="mdi" data-info="${id}" aria-label="How to play">i</button>`;
  let h = `<div class="mdDaily">
    <div class="mdTop">${iBtn('daily')}<div><h3>DAILY JOB</h3><span>${done}/3 done · new jobs in ${dailyLeft()}</span></div><b class="mdAll ${D.all ? 'ok' : ''}">${D.all ? 'BONUS PAID' : `ALL 3: +${money(DAILY_ALL)}`}</b></div>
    <div class="mdTasks">${D.tasks.map((t, i) => { const m = MAPS[t.mi], ok = D.done[i];
      return `<div class="mdTask ${ok ? 'ok' : ''}"><img src="${modeThumb(m)}" alt=""><div class="tx"><b>${m.name} · ${DIFFS[t.d]}</b><em>${ruleTxt(t.rule)}</em>${t.bonus ? `<small>Bonus: ${MUT_BY[t.bonus].name.toLowerCase()}</small>` : ''}</div>
      <div class="go"><span class="rw">${money(t.reward)}</span>${ok ? '<s>DONE</s>' : `<button class="btn yel" data-task="${i}">PLAY</button>`}</div></div>`; }).join('')}</div></div>`;
  h += MODES.filter(m => !m.daily).map(m => `<div class="mcd" style="--c:${m.col}"><div class="mdTop">${iBtn(m.id)}<h3>${m.name}</h3></div>
    <button class="mcb" data-m="${m.id}"><div class="ph"><img src="${modeThumb(MAPS[m.map])}" alt=""></div><p>${m.tag}</p><span class="best">${modeBest(m.id)}</span></button></div>`).join('');
  list.innerHTML = h;
  list.querySelectorAll('[data-info]').forEach(b => b.onclick = e => { e.stopPropagation(); SFX.click(); showExplain(b.dataset.info); });
  list.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { SFX.click(); openModeSetup(b.dataset.m); });
  list.querySelectorAll('[data-task]').forEach(b => b.onclick = () => { SFX.click(); startDaily(+b.dataset.task); });
}

// ----- "how to play" card: shown the first time you play a mode, and any time from the blue i button -----
function showExplain(id, then) {
  const m = MODE_BY[id] || RUNS[id], E = $('mxp');
  E.style.setProperty('--c', m.col);
  E.innerHTML = `<div class="xp"><small>${then ? 'BEFORE YOU START' : 'HOW IT WORKS'}</small><h2>${m.name}</h2><p class="what">${m.what}</p><h4>THE RULES</h4><ol>${m.how.map(x => `<li>${x}</li>`).join('')}</ol>
    <p class="pay">${m.pay || (m.daily ? 'Pays cash for every job you finish.' : 'No pay in this mode. Only your record.')}</p><b class="tap">TAP TO ${then ? 'START' : 'CLOSE'}</b></div>`;
  E.classList.add('on'); E.classList.remove('ready');
  const t0 = performance.now();
  setTimeout(() => E.classList.add('ready'), 900);
  E.onclick = () => { if (performance.now() - t0 < 900) return; E.onclick = null; E.classList.remove('on'); SFX.click(); if (then) then(); };
}

// ----- pick a place (and rules) before a run -----
function openModeSetup(id) { firstExplain(id, () => modeSetupBox(id)); } // first time: read how it works, then pick
function modeSetupBox(id) {
  const m = MODE_BY[id], S = modeSave();
  if (m.pick === false) return startMode(id, 0);
  const maps = modeMaps(); let mi = maps.includes(S.last[id]) ? S.last[id] : maps.includes(m.map) ? m.map : maps[0];
  const mut = new Set(S.lastMut || ['tiny', 'tattle']);
  const box = $('mdBox');
  const draw = () => {
    box.innerHTML = `<div class="mdp" style="--c:${m.col}"><h2>${m.name}</h2><p>Pick a place.${id === 'mutator' ? ' Then pick your rules.' : ''}</p>
      <div class="mdMaps">${maps.map(i => `<button class="${i === mi ? 'on' : ''}" data-mi="${i}"><img src="${modeThumb(MAPS[i])}" alt=""><b>${MAPS[i].name}</b><small>${DIFFS[modeDiff(i)]}${i <= 1 ? ' · beginner' : ''}</small></button>`).join('')}</div>
      ${id === 'mutator' ? `<div class="mdMuts">${MUTS.map(u => `<button class="${mut.has(u.id) ? 'on' : ''} ${u.easy ? 'easy' : 'hard'}" data-u="${u.id}"><b>${u.name}</b><small>${u.d}</small></button>`).join('')}</div>` : ''}
      <div class="mdB"><button class="btn" id="mdCancel">CANCEL</button><button class="btn yel" id="mdGo">START</button></div></div>`;
    box.querySelectorAll('[data-mi]').forEach(b => b.onclick = () => { mi = +b.dataset.mi; SFX.click(); draw(); });
    box.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const u = b.dataset.u; mut.has(u) ? mut.delete(u) : mut.add(u); SFX.click(); draw(); });
    $('mdCancel').onclick = () => { SFX.click(); box.classList.remove('on'); };
    $('mdGo').onclick = () => {
      if (id === 'mutator' && !mut.size) return toast('Pick at least one rule');
      box.classList.remove('on'); S.last[id] = mi; if (id === 'mutator') S.lastMut = [...mut]; persist();
      startMode(id, mi, id === 'mutator' ? Object.fromEntries([...mut].map(u => [u, 1])) : {});
    };
  };
  draw(); box.classList.add('on');
}
function startMode(id, mi, mut = {}) {
  MODE_ON = { id, mi, diff: modeDiff(mi), mut, round: 0 };
  firstExplain(id, () => launchMode());
}
function startDaily(i) {
  const D = dailyToday(), t = D.tasks[i], r = DAILY_RULES[t.rule], mut = {};
  if (r.mut) mut[r.mut] = 1; if (t.bonus) mut[t.bonus] = 1;
  MODE_ON = { id: 'daily', mi: t.mi, diff: t.d, mut, obj: r.obj || null, task: i, rule: t.rule };
  firstExplain('daily', () => launchMode());
}
function firstExplain(id, go) { const S = modeSave(); if (S.seen[id]) return go(); S.seen[id] = true; persist(); showExplain(id, go); }
function launchMode() {
  const M = MODE_ON; STORY_ON = null;
  wipe(() => { MODE_ON = M; startLevel(M.mi, M.diff, 'front'); UI.cur = 'game'; });
}

// ----- in-level hooks (called from game.js) -----
const hideBlocked = () => !!(G && G.mode && (G.mode.mut.nohide || (G.ms && G.ms.carry)));
function modeSetup() {
  const M = G.mode, mut = M.mut || {}, K = G.cop, S = G.ms;
  if (mut.tiny) { K.viewR *= .75; K.chase *= .9; K.chaseSee *= .9; K.patrol *= .9; }
  if (mut.sleepy) K.detect *= .55;
  if (mut.swarm) { K.maxPolice += 2; K.first += 1; }
  if (M.id === 'rush' && M.round >= 2) { const x = Math.min(3, Math.floor((M.round - 1) / 2)); K.maxPolice += x; if (M.round >= 4) K.first = Math.min(K.maxPolice, K.first + 1); }
  if (M.id === 'speed') S.clock = 60;
  if (M.id === 'hot') { // one kid holds a giant candy, the rest have none
    let best = null, bd = -1; for (const k of G.kids) { const d = dist(k.x, k.y, G.p.x, G.p.y); if (d > bd) { bd = d; best = k; } }
    for (const k of G.kids) { if (k === best) k.giant = true; else k.noCandy = true; }
    G.total = 1;
  }
  if (M.id === 'duel') {
    S.hunch = 6; gumEnter();
  }
}
function gumEnter() { // the detective is there from the first second (this mode, and two of the nightmares)
  G.policeIn = true; const c = mkCop('police', G.door.x, G.door.y); c.gum = true; c.trait = 'normal'; c.look = Object.assign({}, GUM_LOOK); c.enterDelay = 1.2;
  c.say = { txt: pick(LINES.duel), t: 3 };
  G.cops.push(c); newRoute(c);
}
function gumHunch(gum, lo, hi, dt) { // every so often he goes and looks near where you really are
  const S = G.ms, p = G.p; if (!gum || gum.enterDelay > 0 || gum.state === 'chase' || gum.stun > 0) return;
  S.hunch -= dt; if (S.hunch <= 0) { S.hunch = rnd(lo, hi); investigate(gum, p.x + rnd(-150, 150), p.y + rnd(-150, 150)); gum.say = { txt: pick(LINES.duelHunt), t: 2.4 }; }
}
function modeDarkness() {
  if (!G) return 0; if (G.run) return (nightRule() || {}).dark ? .94 : 0; if (!G.mode) return 0; const M = G.mode;
  if (M.id === 'lights' || M.mut.dark) return .94;
  if (M.id === 'rush' && M.round >= 2) return Math.min(.82, .3 + (M.round - 2) * .1);
  return 0;
}
function modeUpdate(dt) {
  const M = G.mode, S = G.ms, p = G.p; if (G.over) return;
  if (M.id === 'ghost' && G.stat.chased > 0) return modeLose('A cop saw you.');
  if (M.id === 'speed') { S.clock -= dt; if (S.clock <= 0) { S.clock = 0; return modeLose('Out of time.'); } }
  if (M.obj) { const o = OBJ[M.obj]; if (o.fail && o.fail(G)) return modeLose('Job failed: ' + o.txt); }
  if (M.id === 'duel') duelUpdate(dt);
}
function modeSteal(k) {
  const S = G.ms, M = G.mode;
  if (M.id === 'speed') { S.clock += 5; popTxt({ x: G.p.x, y: G.p.y - 90, txt: '+5s', col: TAG_OK, life: 1.1, big: 1 }); }
  if (M.id === 'hot' && k.giant) { S.carry = true; HUD.banner('TOO BIG TO HIDE WITH', 2.4); }
}
function modeLose(why) { if (G.over) return; G.over = 'caught'; G.overT = 0; G.why = why; G.cause = 'mode'; SFX.busted(); G.shake = .4; HUD.banner('FAILED', 3); }
// the big one, held in both arms: drawn with the thief (behind them when they face away)
function modeLoad(behind) {
  const p = G.p, f = Math.cos(p.face), away = Math.sin(p.face) < -.5; if (behind !== away) return;
  drawCandy(ctx, 'wrap', p.x + f * 11, p.y - 37 - (p.moving ? Math.abs(Math.sin(G.t * 9)) * 1.4 : 0) - (away ? 3 : 0), 38, .55 + f * .15);
}
// darkness: a quarter-size overlay with holes for your torch, candy that catches the light, and their beams
const DARK = { cv: null };
function modeDark() {
  const a = modeDarkness(); if (a <= 0 || !G.camInfo) return;
  const W = VW, H = VH, s = .25, w = Math.max(8, Math.ceil(W * s)), h = Math.max(8, Math.ceil(H * s));
  const cv = DARK.cv || (DARK.cv = document.createElement('canvas')); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, w, h);
  c.fillStyle = `rgba(3,5,12,${a})`; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out';
  const [cx, cy, Z] = G.camInfo; c.setTransform(Z * s, 0, 0, Z * s, (W / 2 - cx * Z) * s, (H / 2 - cy * Z) * s);
  const hole = (x, y, r, k, poly) => { if (poly) { c.save(); c.beginPath(); c.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) c.lineTo(poly[i][0], poly[i][1]); c.closePath(); c.clip(); } c.globalAlpha = k; c.drawImage(darkHole(), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; if (poly) c.restore(); };
  const p = G.p; hole(p.x, p.y - 22, p.hidden ? 78 : 145, 1); // centred on the body: people are tall now
  for (const k of G.kids) if (!k.stolen && !k.noCandy) hole(k.x, k.y - 20, k.giant ? 74 : 48, .9);
  for (const cop of G.cops) {
    if (cop.enterDelay > 0) continue;
    hole(cop.x, cop.y - 26, 50, .8);
    if (cop.stun > 0 || cop.blind > 0) continue;
    const R = G.cop.viewR * G.mods.stealth * (G.blackT > 0 ? .4 : 1), L = cop.dkC;
    if (!L || Math.abs(L.x - cop.x) > 5 || Math.abs(L.y - cop.y) > 5 || Math.abs(L.f - cop.face) > .1 || L.R !== R) cop.dkC = { x: cop.x, y: cop.y, f: cop.face, R, poly: lightPoly(cop.x, cop.y - 4, R, cop.face, G.cop.viewA, 10) };
    hole(cop.x, cop.y, R, .85, cop.dkC.poly);
  }
  if (G.dog && !(G.dog.wait > 0)) hole(G.dog.x, G.dog.y - 8, 36, .8);
  for (const m of G.cams || []) if (!(m.off > 0) && !(G.blackT > 0)) hole(m.x, m.y, 60, .8);
  if (G.vanT >= 0 && G.vanArr > 0) hole(G.van.x, G.van.y, 110, .9);
  if (G.exit2 && G.vanT >= 0) hole(G.exit2.x, G.exit2.y, 70, .9);
  for (const v of G.vents) for (const e of [v.a, v.b]) if (dist(p.x, p.y, e[0], e[1]) < 220) hole(e[0], e[1], 28, .6);
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, W, H); ctx.restore();
}
function darkHole() { // one soft hole, painted once and stamped for every light
  if (DARK.hole) return DARK.hole; const v = DARK.hole = document.createElement('canvas'); v.width = v.height = 128; const c = v.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#000'); g.addColorStop(.55, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return v;
}
// ----- Detective Duel: hunches + learning your favourite hiding spots -----
function duelMem() { const S = modeSave(), id = G.map.id; return S.duel[id] || (S.duel[id] = {}); }
const duelKnows = h => (duelMem()[h.ty * MW + h.tx] || 0) >= 3;
function duelRoute(c) {
  const mem = duelMem(), learned = G.hides.filter(h => (mem[h.ty * MW + h.tx] || 0) >= 3).sort((a, b) => mem[b.ty * MW + b.tx] - mem[a.ty * MW + a.tx]);
  if (!learned.length || Math.random() < .35) return false;
  const route = learned.slice(0, 2).map(h => ({ x: h.x, y: h.y, last: 0 }));
  for (let i = 0; i < 2; i++) route.push(pick(G.wps));
  c.route = route; c.ri = 0; c.path = null; return true;
}
function duelUpdate(dt) {
  const S = G.ms, p = G.p, gum = G.cops.find(c => c.gum);
  if (p.hidden && S.lastHide !== p.hidden.h) { S.lastHide = p.hidden.h; const m = duelMem(), k = p.hidden.h.ty * MW + p.hidden.h.tx; m[k] = (m[k] || 0) + 1;
    if (m[k] === 3) popTxt({ x: p.x, y: p.y - 86, txt: 'HE KNOWS THIS SPOT NOW', col: TAG_RED, life: 1.8, big: 1 }); }
  if (!p.hidden) S.lastHide = null;
  if (!gum || gum.enterDelay > 0) return;
  gumHunch(gum, 9, 14, dt);
  if (p.hidden && gum.stun <= 0 && dist(gum.x, gum.y, p.x, p.y) < 42 && duelKnows(p.hidden.h)) { gum.say = { txt: LINES.duelSpot[0], t: 2.6 }; busted('The detective knew your hiding spot.'); }
}
function modeTick(el) {
  const M = G.mode, S = G.ms || {}, def = MODE_BY[M.id];
  let small = def.name, txt = '';
  switch (M.id) {
    case 'rush': small += ` · ROUND ${M.round + 1}`; txt = `Get out to reach round ${M.round + 2}.${modeSave().best.rush ? ` Best: ${modeSave().best.rush}` : ''}`; break;
    case 'ghost': txt = 'Do not get chased. Not once.'; break;
    case 'lights': txt = 'Candy still catches the light. Follow the glow.'; break;
    case 'speed': { const s = Math.max(0, Math.ceil(S.clock || 0)); txt = `Every candy adds 5s <b class="tm${s <= 10 ? ' low' : ''}">${fmtT(s)}</b>`; break; }
    case 'hot': txt = S.carry ? 'You have it. Slow, and nowhere to hide. Reach the van.' : 'Find the big one and take it.'; break;
    case 'duel': { const n = Object.values(duelMem()).filter(v => v >= 3).length; txt = `Gumdrop knows ${n} of your hiding spot${n === 1 ? '' : 's'} here.`; break; }
    case 'mutator': txt = Object.keys(M.mut).map(u => MUT_BY[u].name).join(' · '); break;
    case 'daily': { small = `DAILY JOB ${M.task + 1}/3`; txt = ruleTxt(M.rule); const o = M.obj && OBJ[M.obj];
      if (o && o.timer) { const left = Math.max(0, Math.ceil(o.timer - G.t)); txt += ` <b class="tm${left <= 30 ? ' low' : ''}">${fmtT(left)}</b>`; }
      if (o && o.done && o.done(G)) small = 'RULE MET. NOW GET OUT.';
      const b = SAVE.daily.tasks[M.task].bonus; if (b) txt += ` <i>Bonus: ${MUT_BY[b].name.toLowerCase()}</i>`; break; }
  }
  const key = small + txt; if (el.dataset.k === key) return; el.dataset.k = key;
  el.className = 'on mode'; el.style.setProperty('--c', def.col); el.innerHTML = `<small>${small}</small>${txt}`;
}

// ----- end of a run -----
function modeEnd(o) {
  const M = G.mode, def = MODE_BY[M.id], S = modeSave(), B = S.best, win = o === 'win', why = G.why, look = G.ch.look;
  const secs = Math.max(0, G.t - 3), rows = []; let ok = win, title = win ? 'CLEAN EXIT' : 'IT ENDS HERE', pay = 0;
  if (M.id === 'rush') {
    if (win) { M.round++; B.rush = Math.max(B.rush || 0, M.round); persist(); return rushNext(look); }
    rows.push(['Rounds cleared', M.round], ['Record', B.rush || 0]);
  } else if (M.id === 'daily') {
    const D = SAVE.daily, t = D.tasks[M.task], o2 = M.obj && OBJ[M.obj], ruleOk = !o2 || o2.ok(G);
    ok = win && ruleOk && D.date === dayKey(); title = ok ? 'JOB DONE' : 'JOB FAILED';
    rows.push(['Rule', ruleTxt(M.rule)], ['Result', ok ? 'Done' : win && !ruleOk ? 'Got out, but broke the rule' : why || 'Arrested']);
    if (ok && !D.done[M.task]) { D.done[M.task] = true; pay += t.reward; rows.push(['Job pay', '+' + money(t.reward)]);
      if (!D.all && D.done.every(Boolean)) { D.all = true; pay += DAILY_ALL; rows.push(['All 3 jobs', '+' + money(DAILY_ALL)]); } }
    else if (ok) rows.push(['Job pay', 'Already collected']);
    if (win && !ok && D.date !== dayKey()) rows.push(['Note', 'Past midnight. The offer expired.']);
  } else if (win) {
    rows.push(['Time', fmtT(secs)]);
    if (M.id === 'speed') { const left = G.ms.clock; rows.push(['Time left', left.toFixed(1) + 's']); if (B.speed == null || left > B.speed) { B.speed = left; rows.push(['', 'NEW RECORD']); } }
    else if (M.id === 'mutator') { const red = Object.keys(M.mut).filter(u => !MUT_BY[u].easy).length; rows.push(['Red rules beaten', red]); if (B.mutator == null || red > B.mutator) { B.mutator = red; rows.push(['', 'NEW RECORD']); } }
    else if (M.id === 'duel') { B.duel = (B.duel || 0) + 1; rows.push(['Duels won', B.duel]); }
    else if (M.id === 'ghost') { const st = 1 + (G.stat.tattled === 0 ? 1 : 0) + (secs <= 150 ? 1 : 0); rows.push(['Stars', '★'.repeat(st) + '☆'.repeat(3 - st)]); if (B.ghost == null || st > (B.ghostS || 0) || (st === B.ghostS && secs < B.ghost)) { B.ghost = secs; B.ghostS = st; rows.push(['', 'NEW RECORD']); } }
    else if (B[M.id] == null || secs < B[M.id]) { B[M.id] = secs; rows.push(['', 'NEW RECORD']); }
  } else rows.push(['Report', why || 'Arrested']);
  if (pay) SAVE.candy += pay;
  persist();
  const again = { ...M, round: 0 };
  Scenes.run(modeScene(ok ? 'count' : 'stopped', title, look),
    report(def.name, MAPS[M.mi].name.toUpperCase(), rows.map(([a, b]) => a ? [a, b] : [b, null, 'new']).concat(pay || M.id === 'daily' ? [] : [['Pay', 'None']]), pay ? `<div class="tot"><span data-n="${pay}">+${money(pay)}</span></div>` : '') + `
    <div class="btns"><button class="btn yel" id="sAgain">${ICO.retry}${ok ? 'PLAY AGAIN' : 'TRY AGAIN'}</button><button class="btn" id="sModes">${ICO.map}MODES</button><button class="btn red" id="sMenu">${ICO.home}MENU</button></div>`, 1.5);
  $('sAgain').onclick = () => { SFX.click(); G = null; MODE_ON = again; launchMode(); };
  $('sModes').onclick = () => { G = null; MODE_ON = null; UI.go('modes'); };
  $('sMenu').onclick = () => { G = null; MODE_ON = null; UI.go('menu'); };
}
function rushNext(look) {
  const M = G.mode, prev = M.mi, pool = modeMaps();
  M.mi = M.round <= 1 ? Math.min(M.round, pool.length - 1) : pick(pool.filter(i => i !== prev).length ? pool.filter(i => i !== prev) : pool);
  if (M.round <= 1 && !pool.includes(M.mi)) M.mi = pool[0];
  M.diff = M.round < 2 ? 0 : M.round < 5 ? 1 : 2;
  const r = M.round;
  Scenes.run(modeScene('drive', `ROUND ${r} CLEARED`, look),
    report('NEXT JOB', `ROUND ${r + 1}`, [['Place', MAPS[M.mi].name], ['Difficulty', DIFFS[M.diff][0] + DIFFS[M.diff].slice(1).toLowerCase()], r + 1 >= 3 ? ['Expect', 'More police, less light'] : 0]) + `
    <div class="btns"><button class="btn yel" id="sNext">${ICO.play}NEXT ROUND</button><button class="btn red" id="sQuit">${ICO.home}END RUN</button></div>`, .8);
  $('sNext').onclick = () => { SFX.click(); G = null; MODE_ON = M; launchMode(); };
  $('sQuit').onclick = () => { G = null; MODE_ON = null; UI.go('modes'); };
}
// three endings: the count at the table, the van on its way to the next job, or a police car in the rain
function modeScene(kind, title, look) {
  const me = Object.assign({}, look, { sack: false }, kind === 'stopped' ? { cuffed: true } : {}), off = Object.assign({ skin: '#b98a62', hair: '#1d1712', hs: 'short' }, COPSKINS[0].look, { torch: false });
  return (c, W, H, t) => {
    const V = kind === 'count' ? stage(W, H) : stage(W, H, true, .66), S = stage(W, H), K = V.K, cx = S.cx, u0 = (cx - V.cx) / K; // people stand left of the report on wide screens
    if (kind === 'count') { hideoutBG(c, V, t); act(c, V, 'boss', BOSS, 26, -2, t, Math.PI / 2 + .5, 1, false, LAMP_L); act(c, V, 'me', me, -24, -2, t, Math.PI / 2 - .5, 1, false, LAMP_R); c.save(); c.translate(V.cx, V.fy - 24 * K); c.scale(K, K); paintTable(c, 90, 24, 11); duffelBag(c, -26, 8, .9, 1); for (let i = 0; i < 6; i++) lootPiece(c, i, -8 + (i % 3) * 7, 3.6 + Math.floor(i / 3) * 3.8, .84); cashStack(c, 24, 7, 3); c.restore(); }
    else if (kind === 'drive') { drawStreet(c, V, t, 60 + t * 74, .5); inUnits(c, V, () => { c.save(); c.translate(u0, 12); drawVanNight(c, K, { spin: t * 6.7, drop: Math.sin(t * 31) * .14, brake: .1, pitch: -.004 }); c.restore(); }); rain(c, W, H, t, 80, .17); }
    else { const L = { side: 1, dark: .55, rim: [120 + 100 * beacon(t, 1.2) | 0, 130, 120 + 135 * beacon(t, 2.9) | 0], edge: .8 }; drawStreet(c, V, t, 34, .8); inUnits(c, V, () => { carSide(c, u0 + 44, 11, .9, true); carLights(c, u0 + 44, 11, .9, t); }); act(c, V, 'off', off, u0 - 28, 13, t, .5, 1, false, L); act(c, V, 'me', me, u0 - 8, 15, t, Math.PI / 2 - .25, 1, false, L); rain(c, W, H, t, 80, .17); }
    vignette(c, W, H); const T = fitTitle(title, S.wide ? W * .62 : W, 58), y = Math.max(H * .065 + T * .8, H * .11); fadeTop(c, W, y + T * 2, t * 2.4 - .6); filmTitle(c, title, cx, y, T, t - .35); letterbox(c, W, H, S.wide ? 1 : .6); cutBlack(c, W, H, 1 - t * 3);
  };
}
