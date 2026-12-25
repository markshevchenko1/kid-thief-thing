// ===== GAME MODES + DAILY JOBS =====
// Modes pay no candy (only bragging rights). Daily jobs are the one place in this section that pays candy.
let MODE_ON = null; // { id, mi, diff, mut, obj, round, task } while a mode run is active
const MODES = [
  { id: 'rush', name: 'ALL NIGHT', tag: 'Job after job until they catch you.', col: '#cf1722', map: 0, pick: false,
    what: 'One job after another with no break. Every round brings more police and less light. Get caught once and the night is over.',
    how: ['Empty every pocket and get out, like any other job.', 'Getting out takes you straight to the next round.', 'Rounds 1 and 2 are quiet warm-ups on the first two locations.', 'Your highest round is kept on file.'] },
  { id: 'ghost', name: 'GHOST RUN', tag: 'Seen once and it is over.', col: '#7f9dbd', map: 5,
    what: 'Pure stealth. The moment any guard or officer starts chasing you, the run fails.',
    how: ['Watch the vision cones and stay out of them.', 'Use cover, vents and disguises to stay unseen.', 'Witnesses send police after you. Work where no kid can see it.', 'Stars for getting out, for no witnesses and for speed.'] },
  { id: 'lights', name: 'LIGHTS OUT', tag: 'The power is cut. Bring a torch.', col: '#dfa947', map: 9,
    what: 'The whole place is dark. You see what your torch lights up, and the beams of the police flashlights.',
    how: ['Full pockets show up as a faint glow. Follow it.', 'A flashlight beam means somebody is looking that way.', 'Tap the mini-map if you lose your way.', 'Get out fast to set a best time.'] },
  { id: 'speed', name: 'SIXTY SECONDS', tag: 'One minute. Every pocket adds five.', col: '#8fc3a5', map: 3,
    what: 'You work against a clock. It starts at 60 seconds and every pocket adds 5. At zero you lose.',
    how: ['Move fast and keep taking to hold the clock up.', 'The clock keeps running while you hide.', 'Reach the van before it runs out.', 'The most time left over is your best score.'] },
  { id: 'hot', name: 'HEAVY LOAD', tag: 'One big package. Get it out.', col: '#c9813f', map: 4,
    what: 'There is one package on the site and it is far too big. Carrying it slows you down, and it fits in no hiding spot.',
    how: ['Find the kid with the package and take it.', 'While you carry it you are slower and cannot hide.', 'Use vents and disguises to get it to the van.', 'The other kids carry nothing, but they can still report you.'] },
  { id: 'daily', name: 'DAILY JOBS', tag: 'Three new contracts every day. These pay.', col: '#dfa947', map: 1, daily: true,
    what: 'Three contracts every day, at locations you have already opened. Each one adds a rule that makes it harder, and some give you an advantage.',
    how: ['New contracts arrive at midnight.', 'Each contract pays once. Finish all three for a bonus.', 'Break the rule and the contract is void.', 'These are the only modes that pay.'] },
  { id: 'mutator', name: 'YOUR RULES', tag: 'Set the conditions yourself.', col: '#8d86b8', map: 10,
    what: 'Set up your own job by switching conditions on: more police, every kid a witness, no cover, double speed.',
    how: ['Tap the conditions you want before you start. Pick at least one.', 'Red ones make it harder, green ones make it easier.', 'Combine them any way you like.', 'Your best is the most red conditions you beat at once.'] },
  { id: 'duel', name: 'THE DETECTIVE', tag: 'Gumdrop is after you from the start.', col: '#b98a98', map: 7,
    what: 'Detective Gumdrop is on site from the first second and hunts only you. He also remembers where you like to hide.',
    how: ['Gumdrop gets hunches and checks where you might be.', 'Hide in the same spot 3 times and he learns it. If he finds you there, it is over.', 'Change your hiding spots to stay ahead of him.', 'Reach the van before he reaches you.'] },
];
const MODE_BY = Object.fromEntries(MODES.map(m => [m.id, m]));
const MUTS = [
  { id: 'tiny', name: 'ROOKIES', d: 'Small and new. They see less and run slower.', easy: true },
  { id: 'sleepy', name: 'LONG SHIFT', d: 'Everyone takes longer to notice you.', easy: true },
  { id: 'tattle', name: 'ALL WITNESSES', d: 'Every kid reports every snatch.' },
  { id: 'nohide', name: 'NO COVER', d: 'Every hiding spot is locked.' },
  { id: 'turbo', name: 'DOUBLE TIME', d: 'Everything moves 1.5x faster.' },
  { id: 'swarm', name: 'FULL RESPONSE', d: 'Two extra officers join the chase.' },
  { id: 'dark', name: 'BLACKOUT', d: 'No lights. Torch only.' },
];
const MUT_BY = Object.fromEntries(MUTS.map(m => [m.id, m]));
const DAILY_RULES = {
  vent: { obj: 'vent' }, manhole: { obj: 'manhole' }, noTattle: { obj: 'noTattle' }, noHide: { obj: 'noHide' },
  unseen: { obj: 'unseen' }, disguise: { obj: 'disguise' }, fast: { obj: 'fast' },
  dark: { mut: 'dark', txt: 'Blackout: torch only.' }, swarm: { mut: 'swarm', txt: 'Full response: two extra officers.' },
  tattle: { mut: 'tattle', txt: 'All witnesses: every kid reports you.' }, turbo: { mut: 'turbo', txt: 'Double time: everything is faster.' },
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
    case 'mutator': return b.mutator != null ? `Best: ${b.mutator} red condition${b.mutator === 1 ? '' : 's'} at once` : 'Not beaten yet';
    case 'duel': return b.duel ? `Got away ${b.duel}x` : 'Not beaten yet';
    case 'ghost': return b.ghost != null ? `Best: ${fmtT(b.ghost)} · ${'★'.repeat(b.ghostS || 0)}` : 'Not beaten yet';
    default: return b[id] != null ? `Best time: ${fmtT(b[id])}` : 'Not beaten yet';
  }
}
function renderModes() {
  const D = dailyToday(), list = $('mdList'), done = D.done.filter(Boolean).length;
  const iBtn = id => `<button class="mdi" data-info="${id}" aria-label="How to play">i</button>`;
  let h = `<div class="mdDaily">
    <div class="mdTop">${iBtn('daily')}<div><h3>DAILY JOBS</h3><span>${done} of 3 done. New ones in ${dailyLeft()}.</span></div><b class="mdAll ${D.all ? 'ok' : ''}">${D.all ? 'BONUS PAID' : `ALL THREE: +${money(DAILY_ALL)}`}</b></div>
    <div class="mdTasks">${D.tasks.map((t, i) => { const m = MAPS[t.mi], ok = D.done[i];
      return `<div class="mdTask ${ok ? 'ok' : ''}"><img src="${modeThumb(m)}" alt=""><div class="tx"><b>${m.name} · ${DIFFS[t.d]}</b><em>${ruleTxt(t.rule)}</em>${t.bonus ? `<small>Advantage: ${MUT_BY[t.bonus].name.toLowerCase()}</small>` : ''}</div>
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
  const m = MODE_BY[id], E = $('mxp');
  E.style.setProperty('--c', m.col);
  E.innerHTML = `<div class="xp"><small>${then ? 'READ THIS FIRST' : 'BRIEFING'}</small><h2>${m.name}</h2><p class="what">${m.what}</p><h4>HOW TO PLAY</h4><ol>${m.how.map(x => `<li>${x}</li>`).join('')}</ol>
    <p class="pay">${m.daily ? 'Pays cash for every contract you finish.' : 'No cash in this mode. Only your best result counts.'}</p><b class="tap">TAP TO ${then ? 'START' : 'CLOSE'}</b></div>`;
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
    box.innerHTML = `<div class="mdp" style="--c:${m.col}"><h2>${m.name}</h2><p>Pick a location.${id === 'mutator' ? ' Then set the conditions.' : ''}</p>
      <div class="mdMaps">${maps.map(i => `<button class="${i === mi ? 'on' : ''}" data-mi="${i}"><img src="${modeThumb(MAPS[i])}" alt=""><b>${MAPS[i].name}</b><small>${DIFFS[modeDiff(i)]}${i <= 1 ? ' · beginner' : ''}</small></button>`).join('')}</div>
      ${id === 'mutator' ? `<div class="mdMuts">${MUTS.map(u => `<button class="${mut.has(u.id) ? 'on' : ''} ${u.easy ? 'easy' : 'hard'}" data-u="${u.id}"><b>${u.name}</b><small>${u.d}</small></button>`).join('')}</div>` : ''}
      <div class="mdB"><button class="btn" id="mdCancel">CANCEL</button><button class="btn yel" id="mdGo">START</button></div></div>`;
    box.querySelectorAll('[data-mi]').forEach(b => b.onclick = () => { mi = +b.dataset.mi; SFX.click(); draw(); });
    box.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const u = b.dataset.u; mut.has(u) ? mut.delete(u) : mut.add(u); SFX.click(); draw(); });
    $('mdCancel').onclick = () => { SFX.click(); box.classList.remove('on'); };
    $('mdGo').onclick = () => {
      if (id === 'mutator' && !mut.size) return toast('Pick at least one condition.');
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
    G.policeIn = true; S.hunch = 6;
    const c = mkCop('police', G.door.x, G.door.y); c.gum = true; c.trait = 'normal'; c.look = Object.assign({}, GUM_LOOK); c.enterDelay = 1.2;
    c.say = { txt: pick(['Detective Gumdrop. This time it\'s personal.', 'I know your tricks, thief.', 'Ready or not, here I come!']), t: 3 };
    G.cops.push(c); newRoute(c);
  }
}
function modeDarkness() {
  if (!G || !G.mode) return 0; const M = G.mode;
  if (M.id === 'lights' || M.mut.dark) return .94;
  if (M.id === 'rush' && M.round >= 2) return Math.min(.82, .3 + (M.round - 2) * .1);
  return 0;
}
function modeUpdate(dt) {
  const M = G.mode, S = G.ms, p = G.p; if (G.over) return;
  if (M.id === 'ghost' && G.stat.chased > 0) return modeLose('A cop spotted you!');
  if (M.id === 'speed') { S.clock -= dt; if (S.clock <= 0) { S.clock = 0; return modeLose('Time ran out!'); } }
  if (M.obj) { const o = OBJ[M.obj]; if (o.fail && o.fail(G)) return modeLose('Job failed: ' + o.txt); }
  if (M.id === 'duel') duelUpdate(dt);
}
function modeSteal(k) {
  const S = G.ms, M = G.mode;
  if (M.id === 'speed') { S.clock += 5; popTxt({ x: G.p.x, y: G.p.y - 90, txt: '+5s', col: '#7dff8a', life: 1.1, big: 1 }); }
  if (M.id === 'hot' && k.giant) { S.carry = true; HUD.banner('GIANT CANDY! TOO BIG TO HIDE', 2.4); }
}
function modeLose(why) { if (G.over) return; G.over = 'caught'; G.overT = 0; G.why = why; G.cause = 'mode'; SFX.busted(); G.shake = .4; HUD.banner('FAILED!', 3); }
// giant candy over your head while you carry it
function modeWorld() {
  if (!G.ms || !G.ms.carry || G.over === 'win') return; const p = G.p, t = G.t;
  if (p.hidden || (p.crawl && p.crawl.phase === 'tunnel')) return;
  drawCandy(ctx, 'wrap', p.x, p.y - 46 - Math.abs(Math.sin(t * 6)) * 3, 38, Math.sin(t * 3) * .15);
}
// darkness: a quarter-size overlay with holes for your torch, glowing candy and flashlight beams
const DARK = { cv: null };
function modeDark() {
  const a = modeDarkness(); if (a <= 0 || !G.camInfo) return;
  const W = VW, H = VH, s = .25, w = Math.max(8, Math.ceil(W * s)), h = Math.max(8, Math.ceil(H * s));
  const cv = DARK.cv || (DARK.cv = document.createElement('canvas')); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
  c.fillStyle = `rgba(2,3,14,${a})`; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out';
  const [cx, cy, Z] = G.camInfo; c.setTransform(Z * s, 0, 0, Z * s, (W / 2 - cx * Z) * s, (H / 2 - cy * Z) * s);
  const hole = (x, y, r, k, poly) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(.55, `rgba(0,0,0,${k * .75})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); if (poly) { c.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) c.lineTo(poly[i][0], poly[i][1]); c.closePath(); } else c.arc(x, y, r, 0, 7); c.fill(); };
  const p = G.p; hole(p.x, p.y - 6, p.hidden ? 70 : 135, 1);
  for (const k of G.kids) if (!k.stolen && !k.noCandy) hole(k.x, k.y - 12, k.giant ? 70 : 44, .9);
  for (const cop of G.cops) {
    if (cop.enterDelay > 0) continue;
    hole(cop.x, cop.y, 34, .8);
    if (cop.stun > 0 || cop.blind > 0) continue;
    const R = G.cop.viewR * G.mods.stealth * (G.blackT > 0 ? .4 : 1), L = cop.dkC;
    if (!L || Math.abs(L.x - cop.x) > 5 || Math.abs(L.y - cop.y) > 5 || Math.abs(L.f - cop.face) > .1 || L.R !== R) cop.dkC = { x: cop.x, y: cop.y, f: cop.face, R, poly: lightPoly(cop.x, cop.y - 4, R, cop.face, G.cop.viewA, 10) };
    hole(cop.x, cop.y, R, .85, cop.dkC.poly);
  }
  if (G.dog && !(G.dog.wait > 0)) hole(G.dog.x, G.dog.y - 8, 34, .8);
  if (G.vanT >= 0 && G.vanArr > 0) hole(G.van.x, G.van.y, 110, .9);
  if (G.exit2 && G.vanT >= 0) hole(G.exit2.x, G.exit2.y, 70, .9);
  for (const v of G.vents) for (const e of [v.a, v.b]) if (dist(p.x, p.y, e[0], e[1]) < 220) hole(e[0], e[1], 28, .6);
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, W, H); ctx.restore();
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
    if (m[k] === 3) popTxt({ x: p.x, y: p.y - 86, txt: 'GUMDROP LEARNED THIS SPOT!', col: '#ff6fae', life: 1.8, big: 1 }); }
  if (!p.hidden) S.lastHide = null;
  if (!gum || gum.enterDelay > 0) return;
  if (gum.state !== 'chase' && gum.stun <= 0) { S.hunch -= dt; if (S.hunch <= 0) { S.hunch = rnd(9, 14); investigate(gum, p.x + rnd(-150, 150), p.y + rnd(-150, 150)); gum.say = { txt: pick(['I have a hunch...', 'My gut says... over there.', 'I can smell candy.', 'You can\'t hide forever!']), t: 2.4 }; } }
  if (p.hidden && gum.stun <= 0 && dist(gum.x, gum.y, p.x, p.y) < 42 && duelKnows(p.hidden.h)) { gum.say = { txt: 'Your favourite spot. I KNEW it!', t: 2.6 }; busted('Gumdrop knew your favourite hiding spot!'); }
}
function modeTick(el) {
  const M = G.mode, S = G.ms || {}, def = MODE_BY[M.id];
  let small = def.name, txt = '';
  switch (M.id) {
    case 'rush': small += ` · ROUND ${M.round + 1}`; txt = `Escape to start round ${M.round + 2}.${modeSave().best.rush ? ` Best: ${modeSave().best.rush}` : ''}`; break;
    case 'ghost': txt = 'Nobody may chase you. Not once.'; break;
    case 'lights': txt = 'Full pockets glow faintly. Follow it.'; break;
    case 'speed': { const s = Math.max(0, Math.ceil(S.clock || 0)); txt = `Every pocket adds 5s <b class="tm${s <= 10 ? ' low' : ''}">${fmtT(s)}</b>`; break; }
    case 'hot': txt = S.carry ? 'Slow, and no hiding. Get it to the van.' : 'Find the package.'; break;
    case 'duel': { const n = Object.values(duelMem()).filter(v => v >= 3).length; txt = `Gumdrop knows ${n} of your hiding spots here.`; break; }
    case 'mutator': txt = Object.keys(M.mut).map(u => MUT_BY[u].name).join(' · '); break;
    case 'daily': { small = `DAILY JOB ${M.task + 1}/3`; txt = ruleTxt(M.rule); const o = M.obj && OBJ[M.obj];
      if (o && o.timer) { const left = Math.max(0, Math.ceil(o.timer - G.t)); txt += ` <b class="tm${left <= 30 ? ' low' : ''}">${fmtT(left)}</b>`; }
      if (o && o.done && o.done(G)) small = 'RULE MET. GET OUT';
      const b = SAVE.daily.tasks[M.task].bonus; if (b) txt += ` <i>Advantage: ${MUT_BY[b].name.toLowerCase()}</i>`; break; }
  }
  const key = small + txt; if (el.dataset.k === key) return; el.dataset.k = key;
  el.className = 'on mode'; el.style.setProperty('--c', def.col); el.innerHTML = `<small>${small}</small>${txt}`;
}

// ----- end of a run -----
function modeEnd(o) {
  const M = G.mode, def = MODE_BY[M.id], S = modeSave(), B = S.best, win = o === 'win', why = G.why, look = G.ch.look;
  const secs = Math.max(0, G.t - 3), rows = []; let ok = win, title = win ? 'CLEAN EXIT' : 'RUN FAILED', pay = 0;
  if (M.id === 'rush') {
    if (win) { M.round++; B.rush = Math.max(B.rush || 0, M.round); persist(); return rushNext(look); }
    title = 'THE NIGHT IS OVER'; rows.push(['Rounds cleared', M.round], ['Best', B.rush || 0]);
  } else if (M.id === 'daily') {
    const D = SAVE.daily, t = D.tasks[M.task], o2 = M.obj && OBJ[M.obj], ruleOk = !o2 || o2.ok(G);
    ok = win && ruleOk && D.date === dayKey(); title = ok ? 'CONTRACT FILLED' : 'CONTRACT VOID';
    rows.push(['Rule', ruleTxt(M.rule)], ['Result', ok ? 'DONE' : win && !ruleOk ? 'Out, but the rule was broken' : why || 'Caught']);
    if (ok && !D.done[M.task]) { D.done[M.task] = true; pay += t.reward; rows.push(['Contract pay', '+' + money(t.reward)]);
      if (!D.all && D.done.every(Boolean)) { D.all = true; pay += DAILY_ALL; rows.push(['All three bonus', '+' + money(DAILY_ALL)]); } }
    else if (ok) rows.push(['Contract pay', 'already collected']);
    if (win && !ok && D.date !== dayKey()) rows.push(['Note', 'Past midnight. This contract expired']);
  } else if (win) {
    rows.push(['Time', fmtT(secs)]);
    if (M.id === 'speed') { const left = G.ms.clock; rows.push(['Time left', left.toFixed(1) + 's']); if (B.speed == null || left > B.speed) { B.speed = left; rows.push(['', 'NEW BEST']); } }
    else if (M.id === 'mutator') { const red = Object.keys(M.mut).filter(u => !MUT_BY[u].easy).length; rows.push(['Red conditions beaten', red]); if (B.mutator == null || red > B.mutator) { B.mutator = red; rows.push(['', 'NEW BEST']); } }
    else if (M.id === 'duel') { B.duel = (B.duel || 0) + 1; rows.push(['Times you got away', B.duel]); }
    else if (M.id === 'ghost') { const st = 1 + (G.stat.tattled === 0 ? 1 : 0) + (secs <= 150 ? 1 : 0); rows.push(['Stars', '★'.repeat(st) + '☆'.repeat(3 - st)]); if (B.ghost == null || st > (B.ghostS || 0) || (st === B.ghostS && secs < B.ghost)) { B.ghost = secs; B.ghostS = st; rows.push(['', 'NEW BEST']); } }
    else if (B[M.id] == null || secs < B[M.id]) { B[M.id] = secs; rows.push(['', 'NEW BEST']); }
  } else rows.push(['What happened', why || 'Caught']);
  if (pay) SAVE.candy += pay;
  persist();
  const again = { ...M, round: 0 };
  Scenes.run((c, W, H, t) => modeScene(c, W, H, t, ok, title, look, def.col),
    `<div id="res"><div><span>${def.name}</span><span>${MAPS[M.mi].name}</span></div>${rows.map(([a, b]) => a ? `<div><span>${a}</span><span>${b}</span></div>` : `<div class="new">${b}</div>`).join('')}${pay ? `<div class="tot"><span data-n="${pay}">+${money(pay)}</span></div>` : M.id === 'daily' ? '' : '<div><span>Pay</span><span>none in this mode</span></div>'}</div>
    <div class="btns"><button class="btn yel" id="sAgain">${ICO.retry}${M.id === 'daily' && ok ? 'PLAY AGAIN' : 'TRY AGAIN'}</button><button class="btn" id="sModes">${ICO.map}MODES</button><button class="btn red" id="sMenu">${ICO.home}MENU</button></div>`, 1);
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
  Scenes.run((c, W, H, t) => modeScene(c, W, H, t, true, `ROUND ${r} CLEARED`, look, MODE_BY.rush.col),
    `<div id="res"><div><span>Next location</span><span>${MAPS[M.mi].name}</span></div><div><span>Round ${r + 1}</span><span>${DIFFS[M.diff]}${r + 1 >= 3 ? ', darker, more police' : ''}</span></div></div>
    <div class="btns"><button class="btn yel" id="sNext">${ICO.play}NEXT ROUND</button><button class="btn red" id="sQuit">${ICO.home}END RUN</button></div>`, .8);
  $('sNext').onclick = () => { SFX.click(); G = null; MODE_ON = M; launchMode(); };
  $('sQuit').onclick = () => { G = null; MODE_ON = null; UI.go('modes'); };
}
function modeScene(c, W, H, t, ok, title, look, col) { // the thief against the line-up wall, under one lamp. The report sits beside it on a wide screen, below it on a tall one
  const wide = W > H * 1.1, s = Math.min(W * (wide ? .5 : .9) / 62, H * (wide ? .66 : .42) / 66), x = W * (wide ? .36 : .5), fy = wide ? H * .9 : H * .56, k = easeOut(clamp(t / .4, 0, 1));
  c.fillStyle = '#080c14'; c.fillRect(0, 0, W, H); let g = c.createRadialGradient(x, fy - 48 * s, 4 * s, x, fy - 34 * s, 62 * s); g.addColorStop(0, ok ? '#5a5444' : '#3c4454'); g.addColorStop(.55, '#1c222d'); g.addColorStop(1, '#080c1400'); c.fillStyle = g; c.fillRect(0, 0, W, fy);
  c.font = `500 ${Math.round(2.6 * s)}px Oswald, sans-serif`; c.textBaseline = 'middle'; c.textAlign = 'left'; for (let u = 10; u <= 60; u += 10) { c.fillStyle = '#b9c4d826'; c.fillRect(x - 34 * s, fy - u * s, 68 * s, 1); c.fillStyle = '#b9c4d870'; c.fillText(String(120 + u), x - 33 * s, fy - (u + 2) * s); }
  c.fillStyle = '#0a0d13'; c.fillRect(0, fy, W, H - fy); c.fillStyle = '#ebe5d81c'; c.fillRect(0, fy, W, 1); ell(c, x + 6 * s, fy + 1.6 * s, 17 * s, 2.6 * s); c.fillStyle = '#0009'; c.fill();
  drawPerson(c, Object.assign({}, look, { sack: ok && !!look.sack, crouch: false }), x, fy + 1.4 * s, t * .6, Math.PI / 2 + (ok ? -.35 : .1), s, false);
  const size = Math.min(wide ? H * .1 : 54, W * (wide ? .5 : .88) / (title.length * .47)), ty = Math.max(H * .075 + size * .5, 52); c.save(); c.translate(x, ty); c.transform(1, 0, -.12, 1, 0, 0); c.globalAlpha = k; c.font = `${Math.round(size)}px Anton, sans-serif`; c.textAlign = 'center'; const w = c.measureText(title).width;
  c.fillStyle = '#07090fd8'; c.fillRect(-w / 2 - size * .35, -size * .68, w + size * .7, size * 1.36); c.fillStyle = '#ebe5d8'; c.fillText(title, 0, size * .05); c.fillStyle = ok ? col : '#cf1722'; c.fillRect(-w / 2 - size * .35, size * .68, (w + size * .7) * k, 3); c.restore();
}
