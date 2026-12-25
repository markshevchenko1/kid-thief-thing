// ===== STORY MODE: "Mr. Sprinkles" =====
let STORY_ON = null; // chapter index while a story chapter is being played
const GUM_LOOK = { skin: '#b98d6c', hair: '#3a2a1e', hs: 'short', jacket: '#85775c', dress: '#7c6e54', coat: true, coatBelt: true, shirt: '#b9b5aa', tie: '#8f5566', pants: '#2a2927', hat: 'fedora', hatC: '#5a503b', badge: true, stache: true, shoe: '#1a1613' };
const CHAIR_LOOK = { skin: '#cda88e', hair: '#4d4750', hs: 'bun', jacket: '#2a2030', shirt: '#b9b4bd', tie: '#8a6a2e', pants: '#19131d', glasses: true, shoe: '#0d0b10' };
const TIMMY_LOOK = { kid: true, skin: '#d3a273', hair: '#6b4a22', hs: 'short', shirt: '#35566e', pants: '#262c3c', backpack: '#3f3a34' };
const CAST = {
  boss: { name: 'MR. SPRINKLES', col: '#c9a05a', look: () => BOSS, at: 'hide' },
  you: { name: 'YOU', col: '#b9bec8', look: () => (CHARS.find(c => c.id === SAVE.eq.char) || CHARS[0]).look, at: 'hide' },
  gum: { name: 'DET. GUMDROP', col: '#b98a98', look: () => GUM_LOOK, at: 'office' },
  chair: { name: 'CHAIRWOMAN CRUNCH', col: '#9d92bd', look: () => CHAIR_LOOK, at: 'board' },
  kid: { name: 'TIMMY', col: '#82a5ba', look: () => TIMMY_LOOK, at: 'hide' },
};
const OBJ = { // ok: checked at the end · fail: becomes impossible mid-heist · done: already achieved
  win: { txt: 'Take every candy and get out.', ok: g => true },
  vent: { txt: 'Go through a vent at least once.', ok: g => g.stat.vent > 0, done: g => g.stat.vent > 0 },
  noTattle: { txt: 'No witnesses. Not one kid may tattle.', ok: g => g.stat.tattled === 0, fail: g => g.stat.tattled > 0 },
  disguise: { txt: 'Take a candy while wearing a stolen outfit.', ok: g => g.stat.disgSnatch > 0, done: g => g.stat.disgSnatch > 0, fail: g => g.stolen >= g.total && g.stat.disgSnatch === 0 },
  unseen: { txt: 'Get out without ever being chased.', ok: g => g.stat.chased === 0, fail: g => g.stat.chased > 0 },
  manhole: { txt: 'Leave through the manhole, not the van.', ok: g => !!g.viaExit },
  noHide: { txt: 'Never use a hiding spot.', ok: g => g.stat.hid === 0, fail: g => g.stat.hid > 0 },
  fast: { txt: 'Be out in 2 minutes 30 seconds.', ok: g => g.t <= 150, fail: g => g.t > 150, timer: 150 },
};
const CHAPTERS = [
  { map: 0, diff: 0, title: 'First Job', obj: 'win', reward: 150,
    pre: [['you', 'I was told to come alone and ask for Sprinkles.'], ['boss', 'You found him. I ran an honest shop for thirty years. Then the Candy Council decided it owned the street.'], ['boss', 'Every sweet in this city goes through them now. Their Sugar Scouts come first. Everyone else gets nothing.'], ['you', 'And you want it back.'], ['boss', 'All of it. Quietly. Nobody gets hurt. You lift it, you leave.'], ['boss', 'First job is a playground they use as a drop point. My van waits outside. It does not wait long.']],
    post: [['boss', 'No alarms. No names. I have worked with people twice your age who could not manage that.'], ['boss', 'It stays in the back room under the old shop. When there is enough, it goes out to every street they cut off.'], ['you', 'And your share?'], ['boss', 'My share is watching them count it and come up short.']] },
  { map: 1, diff: 1, title: 'Sugar-Free Week', obj: 'vent', reward: 200,
    pre: [['boss', 'The school announced a sugar-free week. That was the Council. Meanwhile Room 4B has enough stock to open a shop.'], ['boss', 'The halls are watched. The air vents are not. Go through one. I want to know that you can.'], ['you', 'How tight is it?'], ['boss', 'Tight. Breathe out.']],
    post: [['kid', 'It was you. Room 4B. He left a box at our door this morning and said not to ask.'], ['you', 'Then do not ask.'], ['kid', "I'm Timmy. I could help. I see everything on this block."], ['boss', 'Go home, Timmy. You saw nobody. That is the best help there is.']] },
  { map: 2, diff: 1, title: 'No Witnesses', obj: 'noTattle', reward: 250,
    pre: [['boss', 'Private party at the pool. The Scouts there report everything. One sees your hands move, and a lifeguard knows.'], ['boss', 'So nobody reports you. Pick your moment, or stop the story before it reaches a grown-up.'], ['you', 'And if it goes wrong?'], ['boss', 'Then swim. Police hate getting their boots wet.']],
    post: [['boss', 'Not one report. The Council had four people watching that pool.'], ['boss', 'They noticed. They have hired somebody. Not another guard. A detective.']] },
  { map: 3, diff: 1, title: 'The Detective', obj: 'win', gum: true, reward: 320,
    pre: [['gum', 'Three jobs. No prints, no faces, the same black van. That is not luck. That is a crew.'], ['gum', 'The next one is this mall. It is the one I would pick.'], ['boss', 'His name is Gumdrop. He is faster than the others and he does not get bored. Tan coat. Remember it.'], ['you', 'Tan coat. Understood.']],
    post: [['gum', 'Ten steps away from me. Ten. Pull every camera on that street. I want the van.'], ['boss', 'He went home with nothing. That will make him careful. So will we be.']] },
  { map: 4, diff: 1, title: 'Undercover', obj: 'disguise', reward: 380,
    pre: [['boss', 'Gumdrop gave your description to every guard at FreshCo. Height, build, the mask.'], ['boss', 'So stop matching it. Borrow an outfit where nobody is watching. Five seconds. Then work in it.'], ['you', 'And the mask?'], ['boss', 'In your pocket. Try to look bored.']],
    post: [['kid', 'A box turned up at school today. No note. Everybody got some. Even Kevin.'], ['you', 'Who is Kevin?'], ['kid', 'Nobody ever gives Kevin anything.'], ['boss', 'That is the job. The rest is only doors and locks.']] },
  { map: 5, diff: 0, title: 'Dead Quiet', obj: 'unseen', reward: 450,
    pre: [['boss', 'Hush Hall. The Council keeps its private reserve behind the reading rooms. Some of it is older than you are.'], ['boss', 'One rule. Nobody chases you. Not once. If they run, the archive locks and we are finished there.'], ['you', 'And if somebody looks up?'], ['boss', 'Be somewhere else when they do.']],
    post: [['boss', 'In and out. The night guard is still on the same page.'], ['chair', 'I watched the cameras tonight. You are very quiet. I do not care for quiet.'], ['boss', 'That was Vera Crunch. She chairs the Council. She does not usually make her own calls.']] },
  { map: 6, diff: 1, title: 'Head Office', obj: 'manhole', reward: 520,
    pre: [['chair', 'You have been stealing from my people. This is Apex Tower. This is where I work.'], ['chair', 'My guards are standing around your van. You will not reach it.'], ['boss', 'Then forget the van. There is a service shaft down to the drains. A manhole, at the side of the building.'], ['you', 'The drains. Of course.']],
    post: [['chair', 'Forty floors, two hundred cameras, and they walked out through the drains.'], ['you', 'Nobody ever watches the drains.']] },
  { map: 7, diff: 1, title: 'Late Show', obj: 'win', gum: true, reward: 600,
    pre: [['gum', 'Every usher in this cinema works for me tonight. Every exit has a name next to it.'], ['gum', 'You like the dark. So do I.'], ['boss', 'He wants you to rush. Do not rush. Take all of it and walk out with the credits.'], ['you', 'What is showing?'], ['boss', 'You are not staying for it.']],
    post: [['gum', 'Gone again. Get me the delivery records for this place. All of them.'], ['gum', 'The Council bought enough for ten thousand people. There are forty Scouts. Where does the rest go?'], ['boss', 'He is asking the right question. Let him.']] },
  { map: 8, diff: 1, title: 'The 5:15', obj: 'fast', reward: 680,
    pre: [['boss', 'They are moving stock out of the city. By rail. The 5:15.'], ['boss', 'You have two and a half minutes on that platform. Then it rolls, with or without the cargo.'], ['you', 'Two and a half minutes for all of it?'], ['boss', 'Two twenty-five now.']],
    post: [['kid', 'You were on the news. They have no face to show. They just call you the Phantom.'], ['you', 'Good. Keep it that way.'], ['boss', 'Never mind the news. That train had no city on the label. Somebody is clearing out.']] },
  { map: 9, diff: 1, title: 'Behind Glass', obj: 'noHide', reward: 760,
    pre: [['chair', 'Tonight the museum shows my Golden Gobstopper. My best people are standing around it. Please. Try.'], ['boss', 'She has wired every crate and closet in there to an alarm. No hiding. Keep moving, keep to the edges.'], ['you', 'Is it worth that much?'], ['boss', 'Not to me. She visits it every night. That is what it is worth.']],
    post: [['chair', 'It was behind glass, Detective. Find them.'], ['gum', "I will. One question first. Why are twelve loaded trucks parked under your tower?"], ['chair', 'You were hired to find a thief. Find the thief.']] },
  { map: 10, diff: 1, title: 'Victory Party', obj: 'noTattle', gum: true, reward: 850,
    pre: [['boss', 'The Council rented a fairground to celebrate catching you. They have not caught you. It bothers them.'], ['gum', 'Every Scout in this place knows my number. One call and I close the gates.'], ['boss', 'So nobody calls. No witnesses, start to finish.'], ['you', 'And the gates?'], ['boss', 'Be through them before he thinks of it.']],
    post: [['gum', 'Not one call. Even the Scouts are covering for you now.'], ['gum', 'So I opened the trucks. Crunch was never feeding the Scouts. She is keeping all of it for herself.'], ['boss', 'Took you long enough, Detective.']] },
  { map: 11, diff: 2, title: 'Last Flight', obj: 'win', gum: true, reward: 1500,
    pre: [['chair', 'Every crate in this city is on that airfield. It leaves tonight, and so do I. The Scouts will manage.'], ['gum', 'I still carry a badge. If I see you, I have to chase you. So do not let me see you.'], ['boss', 'Last one. Everything they ever took is out there. Empty it before the engines start.'], ['you', 'And after?'], ['boss', 'After, they are finished. Or we are.']],
    post: [['chair', 'That plane is mine. Everything on it is mine.'], ['gum', 'The paperwork says otherwise. Vera Crunch, you are under arrest.'], ['kid', 'There are boxes on every corner. Nobody knows who left them. Even the Scouts got some.'], ['boss', 'Thirty years. I had forgotten how quiet this street could be.'], ['you', 'So what now?'], ['boss', 'Now we wait a week. Then the phone rings. It always does.']] },
];

// ----- screens -----
function renderStory() {
  const done = SAVE.storyDone || 0, list = $('stList');
  list.innerHTML = CHAPTERS.map((ch, i) => {
    const m = MAPS[ch.map], st = i < done ? 'done' : i === done ? 'next' : 'locked';
    return `<button class="chap ${st}" data-ch="${i}" ${st === 'locked' ? 'disabled' : ''}><b>CHAPTER ${i + 1}</b><h4>${st === 'locked' ? '???' : ch.title}</h4><span>${st === 'locked' ? 'Locked' : m.name + ' · ' + DIFFS[ch.diff]}</span>${st !== 'locked' ? `<em>${OBJ[ch.obj].txt}</em>` : ''}${ch.gum && st !== 'locked' ? '<i>DET. GUMDROP</i>' : ''}${st === 'done' ? '<s>CLEARED</s>' : ''}${st === 'next' ? `<u>+${money(ch.reward)}</u>` : ''}</button>`;
  }).join('');
  $('stProg').textContent = `${Math.min(done, CHAPTERS.length)}/${CHAPTERS.length} CHAPTERS`;
  list.querySelectorAll('.chap').forEach(b => b.onclick = () => { SFX.click(); playChapter(+b.dataset.ch); });
  const nx = list.querySelector('.next'); if (nx) setTimeout(() => nx.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80);
}
function playChapter(i) {
  const ch = CHAPTERS[i]; STORY_ON = i;
  dialogue(ch.pre, `CHAPTER ${i + 1}`, ch.title, () => { STORY_ON = i; callingCard(ch.map, ch.diff); });
}
function storyRetry() { const ch = CHAPTERS[G.story]; STORY_ON = G.story; callingCard(ch.map, ch.diff); } // back to the note so you can pick your entry again

// called by the win scene
function storyWin() {
  const i = G.story, ch = CHAPTERS[i], ok = OBJ[ch.obj].ok(G), first = (SAVE.storyDone || 0) <= i;
  const res = $('res'); if (res) (res.querySelector('h3') || res).insertAdjacentHTML(res.querySelector('h3') ? 'afterend' : 'afterbegin', `<div class="obj"><span>${OBJ[ch.obj].txt}</span><span style="color:${ok ? '#2f5a34' : '#8c1a22'}">${ok ? 'Done' : 'Failed'}</span></div>${ok && first ? `<div><span>Chapter ${i + 1} pay</span><span>+${money(ch.reward)}</span></div>` : ''}`);
  if (ok && first) { SAVE.candy += ch.reward; SAVE.storyDone = i + 1; persist(); UI.wallet(); }
  G.storyFail = !ok;
  if (!ok) { const su = $('sceneUI'); if (su && !$('failPop')) su.insertAdjacentHTML('afterbegin', `<div id="failPop"><b>JOB FAILED</b><span>${OBJ[ch.obj].txt}</span></div>`); setTimeout(() => { if ($('failPop')) SFX.tone(220, .25, 'sawtooth', .07); }, 1300); }
  const b = document.querySelector('#sceneUI .btns');
  if (b) b.innerHTML = ok ? `<button class="btn yel" id="stCont">${ICO.play}CONTINUE STORY</button>` : `<button class="btn yel" id="stRetry">${ICO.play}RETRY CHAPTER</button><button class="btn" id="stBack">${ICO.map}CHAPTERS</button>`;
  const go = (e, f) => { const el = $(e); if (el) el.onclick = () => { SFX.click(); f(); }; };
  go('stCont', () => { G = null; STORY_ON = null; dialogue(ch.post, `CHAPTER ${i + 1}`, 'COMPLETE', () => { if (i === CHAPTERS.length - 1) { SAVE.ending = true; persist(); Scenes.ending(); } else UI.go('story'); }); });
  go('stRetry', () => storyRetry()); go('stBack', () => { G = null; STORY_ON = null; UI.go('story'); });
}
function storyLose() {
  const b = document.querySelector('#sceneUI .btns');
  if (b) b.innerHTML = `<button class="btn yel" id="stRetry">${ICO.play}RETRY CHAPTER</button><button class="btn" id="stBack">${ICO.map}CHAPTERS</button>`;
  $('stRetry').onclick = () => { SFX.click(); storyRetry(); };
  $('stBack').onclick = () => { SFX.click(); G = null; STORY_ON = null; UI.go('story'); };
}

// ----- live objective tracker (HUD) -----
function storyTick() {
  const el = $('hObj'); if (!el) return;
  if (G && G.mode && !G.tut) return modeTick(el);
  if (!G || G.story == null || G.tut) { setCls(el, ''); return; }
  const o = OBJ[CHAPTERS[G.story].obj];
  if (!G.objFailed && o.fail && !G.over && o.fail(G)) storyFailNow(o);
  const done = !G.objFailed && o.done && o.done(G);
  let txt = o.txt;
  if (o.timer && !G.objFailed) { const left = Math.max(0, Math.ceil(o.timer - G.t)); txt += ` <b class="tm${left <= 30 ? ' low' : ''}">${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</b>`; }
  const key = (G.objFailed ? 'F' : done ? 'D' : 'N') + txt;
  if (el.dataset.k === key) return; el.dataset.k = key;
  el.className = 'on' + (G.objFailed ? ' fail' : done ? ' ok' : '');
  el.innerHTML = G.objFailed ? `<small>OBJECTIVE FAILED</small><s>${o.txt}</s><button id="hObjRetry">RETRY</button>` : `<small>${done ? 'OBJECTIVE DONE. NOW GET OUT.' : 'OBJECTIVE'}</small>${txt}`;
  const rb = $('hObjRetry'); if (rb) rb.onclick = () => { SFX.click(); HUD.stop(); storyRetry(); };
}
function storyFailNow(o) {
  G.objFailed = true; G.shake = Math.max(G.shake, .25);
  const f = $('objFail'); f.querySelector('span').textContent = o.txt; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  clearTimeout(storyFailNow.h); storyFailNow.h = setTimeout(() => f.classList.remove('on'), 3000);
  [440, 370, 311, 220].forEach((fq, i) => SFX.tone(fq, i === 3 ? .5 : .16, 'sawtooth', .06, i === 3 ? -60 : 0, i * .14));
}

// ----- the rival detective -----
function storyGum() {
  if (!G || G.story == null || !CHAPTERS[G.story].gum || G.cops.some(c => c.gum)) return;
  const c = [...G.cops].reverse().find(c => c.type === 'police'); if (!c) return;
  c.gum = true; c.look = Object.assign({}, GUM_LOOK); c.trait = 'normal'; c.say = { txt: pick(['Gumdrop here. I am inside.', 'Nobody leaves until I say so.', 'I know you are in here.']), t: 2.6 };
}
function drawGumTag(c) {
  if (!c.gum || c.enterDelay > 0) return;
  const x = c.x, y = c.y + 14; ctx.save(); ctx.font = '700 8.5px Oswald'; const t = 'DET. GUMDROP', w = ctx.measureText(t).width + 13; // a police label: dark plate, one muted pink edge
  ctx.fillStyle = 'rgba(8,10,16,.88)'; ctx.fillRect(x - w / 2, y, w, 12.5); ctx.fillStyle = '#b98a98'; ctx.fillRect(x - w / 2, y, 2.6, 12.5); ctx.fillStyle = '#e6e8ec'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x + 1.3, y + 6.8); ctx.restore();
}

// ----- dialogue scenes: shot and reverse shot -----
// Whoever speaks is lit in their own place; whoever listens in the same room is a dark back at the edge of the picture.
const DLG_SET = { hide: paintHideout, office: paintPrecinct, board: paintBoardroom }, DLG_BOX = { hw: 17, up: 70, down: -13 }, KID_BOX = { hw: 15, up: 56, down: -6 };
function dialogue(lines, kicker, title, done) {
  const D = $('dlg'), cv = $('dlgCv'), box = $('dlgTxt'), nm = $('dlgName');
  $('dlgKick').textContent = kicker; $('dlgTitle').textContent = title;
  show('dlg'); UI.cur = 'dlg';
  let i = -1, shown = 0, full = '', tStart = 0, tCut = 0, top = 0, raf;
  const looks = {}, lookOf = w => looks[w] || (looks[w] = Object.assign({}, CAST[w].look(), { sack: false }));
  const measure = () => { top = $('dlgBox').offsetTop; };
  const listener = () => { const w = lines[i][0], at = CAST[w].at, ok = l => l && l[0] !== w && CAST[l[0]].at === at; for (let k = i - 1; k >= 0; k--) if (ok(lines[k])) return lines[k][0]; const n = lines.slice(i).find(ok); return n ? n[0] : null; };
  const draw = now => {
    raf = requestAnimationFrame(draw);
    const W = cv.clientWidth, H = cv.clientHeight, R = Math.min(devicePixelRatio || 1, 2); if (!(W > 2 && H > 2) || i < 0 || i >= lines.length) return;
    if (cv.width !== Math.round(W * R) || cv.height !== Math.round(H * R)) { cv.width = Math.round(W * R); cv.height = Math.round(H * R); measure(); }
    const c = cv.getContext('2d'); c.setTransform(R, 0, 0, R, 0, 0); const t = now / 1000, e = Math.max(0, (now - tStart) / 1000);
    const w = lines[i][0], who = CAST[w], other = listener(), rev = w === 'you' || w === 'kid', dir = rev ? -1 : 1, K = Math.min(W / 36, (top - H * .15) / 34), V = stage(W, H, true, 1.12), push = 1 + Math.min(.035, e * .006);
    c.save(); c.translate(W / 2, H * .42); c.scale(push, push); c.translate(-W / 2, -H * .42);
    c.save(); if (rev) { c.translate(W, 0); c.scale(-1, 1); } if (who.at === 'hide') hideoutBG(c, V, t); else setArt(c, 'dlg' + who.at, V, DLG_SET[who.at]); c.restore(); // the reverse shot looks the other way
    c.fillStyle = 'rgba(3,5,10,.3)'; c.fillRect(0, 0, W, H);
    const kid = lookOf(w).kid, x = W * .5 + dir * (other ? Math.min(W * .1, K * 6) : 0), y = top + (kid ? 13 : 24) * K + Math.sin(t * 1.3) * .12 * K, rim = who.at === 'board' ? [190, 176, 214] : who.at === 'office' ? [214, 190, 150] : [255, 205, 140];
    filmPerson(c, 'dlg' + w, lookOf(w), x, y, t * .6, Math.PI / 2 + dir * .42, K, false, { side: dir, dark: .52, rim, w: .42, box: kid ? KID_BOX : DLG_BOX }, lookOf(w).coat ? coatTail(lookOf(w), Math.PI / 2 + dir * .42) : undefined);
    if (other) { const o = lookOf(other), s2 = K * 1.35, X = W * .5 - dir * Math.max(W * .34, K * 17); filmPerson(c, 'dlgB' + other, o, X, top + (o.kid ? 20 : 33) * s2, 0, -Math.PI / 2 + dir * .5, s2, false, { flat: '#04050a', side: dir, rim, edge: .3, w: .34, box: o.kid ? KID_BOX : DLG_BOX }); }
    c.restore(); vignette(c, W, H); letterbox(c, W, H, .7); cutBlack(c, W, H, 1 - (now - tCut) / 160);
    // typewriter
    if (shown < full.length) { const n = Math.min(full.length, Math.floor((now - tStart) / 22)); if (n !== shown) { shown = n; box.textContent = full.slice(0, shown); if (shown % 4 === 0) SFX.tone(210 + (shown % 5) * 14, .018, 'square', .012); } }
  };
  const next = () => {
    if (i >= 0 && shown < full.length) { shown = full.length; box.textContent = full; return; }
    i++; if (i >= lines.length) { cancelAnimationFrame(raf); D.onclick = null; $('dlgSkip').onclick = null; done(); return; }
    const [w, txt] = lines[i], prev = lines[i - 1]; nm.textContent = CAST[w].name; nm.style.background = CAST[w].col; full = txt; shown = 0; tStart = performance.now(); if (!prev || prev[0] !== w) tCut = tStart; box.textContent = ''; measure();
  };
  D.onclick = e => { if (e.target.id === 'dlgSkip') return; next(); };
  $('dlgSkip').onclick = e => { e.stopPropagation(); i = lines.length; shown = full.length; next(); };
  next(); raf = requestAnimationFrame(draw);
}
