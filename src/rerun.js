// ===== SECOND VISITS: remix maps and nightmare mode (both on the board in FREE HEIST, both pay) =====
// Remix: a place you have cleared, set up differently. Nightmare: the second run through all 12, like replaying Adventure in Plants vs. Zombies.
// RUN_ON is the kind of job being picked or played, G.run the one this level was built with. Normal jobs, story, modes and the tutorial: null.
let RUN_ON = null; // null | 'remix' | 'night'
const RUN_PAY = { remix: 1.25, night: 1.5 }, REMIX_LOCK = .4;
const RUNS = {
  remix: { name: 'REMIX', col: '#c9a15a', pay: 'Pays 25% more than the normal job, every time.',
    what: 'You cleared this place, and they noticed. It has been set up again from scratch.',
    how: ['Kids stand in corners and along the walls, where they never stood before.', 'The cameras hang in new places. Even the first four locations have one.', 'Some hiding spots are locked. A chain and a padlock show which.', 'Every cleared location has a remix on Easy, Medium and Hard.'] },
  night: { name: 'NIGHTMARE', col: '#b3141f', pay: 'Pays 50% more than Hard, and a bonus the first time you survive each night.',
    what: 'You have beaten all twelve. Now do it again, in order, with everybody awake.',
    how: ['There is only one difficulty, and it is above Hard.', 'More police, sharper eyes, and the alarm climbs faster.', 'Every night has its own rule. The briefing tells you which one.', 'Survive a night to open the next. The twelfth has no mercy at all.'] },
};
// One rule per place. n and s are shown on the card and when the job starts, `note` is the briefing.
// dog/gum: they come here too, tattle: every kid talks, in: police inside from the start, lock: share of hiding spots locked, cams: extra cameras,
// vents: welded shut, noise: how fast cover gives you away, cops: extra officers, van: seconds it waits, alarm: level it starts at, dark: torch only
const NIGHTS = [
  { n: 'OFF THE LEASH', s: 'a police dog comes with the first car', dog: 1, note: 'Same playground. This time they bring a dog. Cover will not fool it, so use the vents or change your clothes.' },
  { n: 'ROLL CALL', s: 'every kid tattles, every time', tattle: 1, note: 'The whole class has been told what to do. Take one, and all the others go for the police.' },
  { n: 'TIPPED OFF', s: 'the police are inside, and they know your face', in: 2, note: 'Somebody talked. The police are at the pool before you are, and they will not wait for the first snatch.' },
  { n: 'LOCKDOWN', s: 'most hiding spots are locked', lock: .6, note: 'The mall has chained up its cupboards. Find out early which ones still open.' },
  { n: 'WELDED SHUT', s: 'the vents are closed for good', vents: 1, note: 'They found the vents. All of them. You walk in and you walk out.' },
  { n: 'NOT A SOUND', s: 'cover gives you away twice as fast', noise: .5, note: 'Hush Hall at its quietest. A hiding spot buys you a moment, no more.' },
  { n: 'FULL PATROL', s: 'two more officers answer the call', cops: 2, note: 'The Council pays for the whole shift now. Expect a crowd on floor 88.' },
  { n: 'POWER CUT', s: 'no light but your torch', dark: 1, note: 'Somebody pulled the fuses. You will see their torches before you see them.' },
  { n: 'LAST TRAIN', s: 'the van waits only 10 seconds', van: 10, note: 'The driver will not sit outside a station for long. Know your way out before the last pocket.' },
  { n: 'NEW SECURITY', s: 'more cameras, and the alarm is already up', cams: 2, alarm: 1, note: 'After last time they bought cameras. A lot of cameras. The alarm is half awake before you touch anything.' },
  { n: 'THE DETECTIVE', s: 'Gumdrop is already inside, looking for you', gum: 1, note: 'Gumdrop asked for this one himself. He is walking the fair right now, and he plays his hunches.' },
  { n: 'NO MERCY', s: 'no light, Gumdrop inside, a van in a hurry', dark: 1, gum: 1, van: 14, note: 'The last one. The power is out, the detective is waiting and the driver is nervous. Finish it.' },
];
const nightRule = () => (G && G.run === 'night' && NIGHTS[G.mi]) || null;

// ---------- progress: SAVE.remix and SAVE.night each hold their own { clears, stars } (the night uses only the HARD place in the list) ----------
const runBook = run => run ? SAVE[run] || (SAVE[run] = { clears: {}, stars: {} }) : SAVE;
const runClears = (run, id) => (runBook(run).clears || {})[id] || [false, false, false];
const cleared = i => clearsOf(MAPS[i].id).every(Boolean), clearedN = () => MAPS.filter((m, i) => cleared(i)).length, nightOpen = () => clearedN() === MAPS.length;
const nightsN = () => MAPS.filter(m => runClears('night', m.id)[2]).length;
const runUnlocked = (run, i) => run === 'remix' ? cleared(i) : run === 'night' ? nightOpen() && (i === 0 || runClears('night', MAPS[i - 1].id)[2]) : mapUnlocked(i);
const threat = () => G.run === 'night' ? 'NIGHTMARE' : (G.run === 'remix' ? 'REMIX, ' : '') + DIFFS[G.diff];
function runOpened(mi, was) { // new things a normal job has just opened. was: this place had been cleared before
  return was || !cleared(mi) ? [] : [`REMIX OPEN: ${MAPS[mi].name.toUpperCase()}`, nightOpen() ? 'NIGHTMARE MODE OPEN' : ''];
}

// ---------- setting up the level ----------
const camsHere = mi => mi >= CAM_FROM || RUN_ON === 'remix' || !!(RUN_ON === 'night' && NIGHTS[mi].cams);
const dogHere = () => G.mi >= DOG_FROM || !!(nightRule() || {}).dog;
const newKidSpot = n => G.run === 'remix' ? n >= 3 && n < 6 : n >= 6; // n: open tiles around it. A remix uses only the corners and walls that a normal job never uses
function lockHides(share, salt) { // always the same ones, so you can learn them. A spot whose cooldown never ends is closed for everybody
  const L = G.hides.slice().sort((a, b) => hsh(a.tx, a.ty, salt) - hsh(b.tx, b.ty, salt)), n = Math.min(Math.ceil(L.length * share), L.length - 2); for (const h of L.slice(0, Math.max(0, n))) { h.lock = true; h.cd = Infinity; }
}
function runSetup() { // after the people have their places, before cameras, loot and pranks
  const K = G.cop, N = nightRule(); if (G.run === 'remix') return lockHides(REMIX_LOCK, 77); if (!N) return;
  K.maxPolice += 1 + (N.cops || 0); if (N.cops) K.first += 1;
  if (N.lock) lockHides(N.lock, 78); if (N.noise) G.mods.hide *= N.noise; if (N.vents) for (const v of G.vents) { v.sealed = v.told = true; v.sealT = 1; }
  if (N.in) { G.policeIn = true; const far = G.wps.filter(w => dist(w.x, w.y, G.p.x, G.p.y) > 330); for (let i = 0; i < N.in; i++) { const w = far.length ? far.splice(Math.floor(Math.random() * far.length), 1)[0] : G.door, c = mkCop('police', w.x, w.y); G.cops.push(c); newRoute(c); } }
  if (N.gum) { gumEnter(); G.ms.hunch = 9; }
}
function runAlarm() { const N = nightRule(); if (N && N.alarm && G.alarm) { G.alarm.lv = N.alarm; G.cop.patrol *= 1.18; } }
function runUpdate(dt) {
  const N = nightRule(); if (N && N.gum) gumHunch(G.cops.find(c => c.gum), 11, 17, dt);
  if (!G.runTold && HUD.bT <= 0) { G.runTold = true; if (!G.hot) { const n = G.hides.filter(h => h.lock).length; HUD.banner(N ? `${N.n}|${N.s}` : `REMIX|${G.mi < CAM_FROM ? 'a camera is watching' : 'cameras moved'}, ${n} hiding spots locked`, 3.6, true); } }
}
function lockTap(h) { SFX.clunk(); if (!hunted()) popTxt({ x: h.x, y: h.y - 34, txt: 'LOCKED', col: TAG_AMBER, life: 1, big: 1 }); }
function lockPic(c) { // a steel chain pulled tight across the front, and a brass padlock
  const link = (x0, y0, x1, y1) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 3.1), a = Math.atan2(y1 - y0, x1 - x0); for (const [o, col, w] of [[1, 'rgba(0,0,0,.55)', 2.2], [0, '#8d959e', 1.3]]) for (let i = 0; i <= n; i++) { c.save(); c.translate(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + o + Math.sin(i / n * 3.14) * 1.6); c.rotate(a); c.strokeStyle = col; c.lineWidth = i % 2 ? w * .7 : w; ell(c, 0, 0, 2.3, i % 2 ? .5 : 1.4); c.stroke(); c.restore(); } };
  link(-15, -9, 15, 9); link(-15, 9, 15, -9);
  oval(c, 'rgba(0,0,0,.4)', .8, 5, 7.4, 6); c.strokeStyle = '#23262b'; c.lineWidth = 3.2; c.beginPath(); c.arc(0, -2, 3.8, Math.PI, 0); c.stroke(); c.strokeStyle = '#c6ccd3'; c.lineWidth = 1.9; c.beginPath(); c.moveTo(-3.8, 1); c.lineTo(-3.8, -2); c.arc(0, -2, 3.8, Math.PI, 0); c.lineTo(3.8, 1); c.stroke();
  bit(c, '#2a200c', -6.7, -.7, 13.4, 11.4); c.fillStyle = lg(c, -6, 0, 6, 10, '#d8b25c', '#a57d30', '#6d5019'); c.fillRect(-6, 0, 12, 10); bit(c, 'rgba(255,240,200,.5)', -6, 0, 12, .8); oval(c, '#1a1408', 0, 4, 1.5); bit(c, '#1a1408', -.7, 4, 1.4, 3.6);
}
function drawLock(h) { if (!onScreen(h.x, h.y, 30)) return; ctx.save(); ctx.translate(h.x, h.y); stamp(ctx, 'hidelock', 40, 34, lockPic); ctx.restore(); }
function runPlan(c, a, u) { // on the blueprint before the job: locked cover is crossed out, cameras are marked
  if (!G.run) return; c.globalAlpha = a; c.lineWidth = 2.6 * u; c.strokeStyle = '#98a3b3'; for (const h of G.hides) if (h.lock) { const r = 9; c.beginPath(); c.moveTo(h.x - r, h.y - r); c.lineTo(h.x + r, h.y + r); c.moveTo(h.x + r, h.y - r); c.lineTo(h.x - r, h.y + r); c.stroke(); }
  c.strokeStyle = c.fillStyle = CAM_INK; for (const m of G.cams) { c.lineWidth = 2 * u; c.beginPath(); c.moveTo(m.x, m.y); c.arc(m.x, m.y, 40, Math.PI / 2 - .6, Math.PI / 2 + .6); c.closePath(); c.stroke(); circ(c, m.x, m.y, 5 * u); c.fill(); }
}
const CAM_INK = '#67cfe6', runPlanKey = () => !G.run ? [] : [G.cams.length ? [CAM_INK, `${G.cams.length} camera${G.cams.length > 1 ? 's' : ''}`] : 0, G.hides.some(h => h.lock) ? ['#98a3b3', `${G.hides.filter(h => h.lock).length} spots locked`] : 0].filter(Boolean);

// ---------- the board ----------
const BOARDS = [['job', 'JOBS'], ['remix', 'REMIX'], ['night', 'NIGHTMARE']];
function boardTabs() { // above the photos: three boards. The other two are always there, so you know what is coming
  const on = UI.board || 'job', N = clearedN(), box = $('boards'); $('sel').className = $('sel').className.replace(/ ?b-\w+/g, '') + ' b-' + on;
  box.innerHTML = `<div class="btabs" role="tablist">${BOARDS.map(([k, l]) => `<button class="btab ${k === on ? 'on' : ''}" role="tab" aria-selected="${k === on}" data-b="${k}">${l}</button>`).join('')}</div>` + (on === 'job' ? '' : `<div class="binfo"><button class="mdi" data-info="${on}" aria-label="How it works">i</button><p>${on === 'remix'
    ? N ? `<b>${N} of 12 open.</b> Places you have cleared, set up again: new spots, moved cameras, locked cover. Pays 25% more.` : '<b>Nothing open yet.</b> Clear a location on Easy, Medium and Hard and its remix opens here.'
    : nightOpen() ? `<b>${nightsN()} of 12 survived.</b> The same twelve places above Hard, each with its own rule. Pays 50% more than Hard.` : `<b>Locked. ${N} of 12 cleared.</b> Clear every location on Easy, Medium and Hard. Then all twelve come back, much worse.`}</p></div>`);
  for (const b of box.querySelectorAll('[data-b]')) b.onclick = () => { if (UI.board === b.dataset.b) return; UI.board = b.dataset.b; SFX.click(); UI.renderMaps(); document.querySelector('#sel .sbody').scrollTop = 0; };
  const i = box.querySelector('[data-info]'); if (i) i.onclick = () => { SFX.click(); showExplain(i.dataset.info); };
}
function runCards(run, rot) {
  const night = run === 'night', next = night && nightOpen() ? MAPS.findIndex(m => !runClears(run, m.id)[2]) : -1;
  return MAPS.map((m, i) => { const un = runUnlocked(run, i), cl = runClears(run, m.id), all = night ? cl[2] : cl.every(Boolean), st = (runBook(run).stars[m.id] || [0, 0, 0])[2], known = mapUnlocked(i);
    return `<button class="mcard ${un ? '' : 'lock'} ${i === next ? 'cur' : ''}" data-i="${i}" style="--r:${-rot(i)}deg"><i class="pin"></i>
      <div class="ph"><img src="${modeThumb(m)}" alt=""><span class="mnum">${night ? 'NIGHT ' + (i + 1) : String(i + 1).padStart(2, '0') + ' R'}</span>${un ? '' : '<b class="tape">LOCKED</b>'}${all ? `<b class="stamp ok">${night ? 'SURVIVED' : 'CLEARED'}</b>` : ''}</div>
      <h3>${known ? m.name : '<span class="redact"></span>'}</h3><small>${night ? un ? NIGHTS[i].n : 'Rule unknown' : m.sub}</small>
      ${night ? `<div class="nst">${cl[2] ? '★'.repeat(st) + `<i>${'★'.repeat(3 - st)}</i>` : un ? money(rewardFor(i, 2, run).win) : ''}</div>` : `<div class="stars"><em>THREAT</em>${DIFFS.map((d, j) => `<b class="${cl[j] ? 'ok' : un ? 'go' : ''}" title="${d}">${d[0]}</b>`).join('')}</div>`}
      ${i === next ? '<b class="note">NEXT NIGHT</b>' : ''}${un ? '' : `<span class="why">${night ? nightOpen() ? `Survive night ${i} first` : 'Clear all 12 locations first' : 'Clear it on all 3 first'}</span>`}</button>`; }).join('');
}
function pickRun(run, i) { // tapped a photo on the remix or nightmare board. The first time you read how it works
  firstExplain(run, () => { if (run === 'night') { RUN_ON = run; callingCard(i, 2); } else UI.openDiff(i); });
}
const runNote = i => RUN_ON === 'night' ? `${NIGHTS[i].n}: ${NIGHTS[i].note}` : RUN_ON === 'remix' ? 'You have been here before. They moved the cameras, chained up some of the hiding spots and told the kids to stand somewhere else. Look twice.' : '';
