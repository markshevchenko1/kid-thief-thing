// ===== STORY MODE: "Mr. Sprinkles" =====
let STORY_ON = null; // chapter index while a story chapter is being played
const GUM_LOOK = { skin: '#e8b48a', hair: '#5a3825', hs: 'short', shirt: '#7a5a3a', pants: '#3a2c20', hat: 'police', hatC: '#ff6fae', badge: true, stache: true, eye: '#111', body: 'skinny' };
const CHAIR_LOOK = { skin: '#f3d1b5', hair: '#b0b0c8', hs: 'bun', shirt: '#4a148c', pants: '#2a0a52', hat: 'tophat', hatC: '#ffd21f', glasses: true, eye: '#111', cape: '#ffd21f' };
const TIMMY_LOOK = { skin: '#f1c7a0', hair: '#e8a33a', hs: 'spiky', shirt: '#29b6f6', pants: '#3949ab', hat: 'cap', eye: '#111' };
const CAST = {
  boss: { name: 'MR. SPRINKLES', col: '#ffd21f', look: () => BOSS },
  you: { name: 'YOU', col: '#ff4f8b', look: () => (CHARS.find(c => c.id === SAVE.eq.char) || CHARS[0]).look },
  gum: { name: 'DET. GUMDROP', col: '#ff6fae', look: () => GUM_LOOK },
  chair: { name: 'CHAIRWOMAN CRUNCH', col: '#b388ff', look: () => CHAIR_LOOK },
  kid: { name: "LIL' TIMMY", col: '#29b6f6', look: () => TIMMY_LOOK },
};
const OBJ = { // ok: checked at the end · fail: becomes impossible mid-heist · done: already achieved
  win: { txt: 'Grab every candy and escape.', ok: g => true },
  vent: { txt: 'Crawl through a vent at least once.', ok: g => g.stat.vent > 0, done: g => g.stat.vent > 0 },
  noTattle: { txt: "Don't let a single kid tattle on you.", ok: g => g.stat.tattled === 0, fail: g => g.stat.tattled > 0 },
  disguise: { txt: 'Snatch a candy while wearing a stolen outfit.', ok: g => g.stat.disgSnatch > 0, done: g => g.stat.disgSnatch > 0, fail: g => g.stolen >= g.total && g.stat.disgSnatch === 0 },
  unseen: { txt: 'Escape without ever being chased.', ok: g => g.stat.chased === 0, fail: g => g.stat.chased > 0 },
  manhole: { txt: 'Escape down the manhole, not the van.', ok: g => !!g.viaExit },
  noHide: { txt: 'Never use a hiding spot.', ok: g => g.stat.hid === 0, fail: g => g.stat.hid > 0 },
  fast: { txt: 'Escape within 2 minutes 30 seconds.', ok: g => g.t <= 150, fail: g => g.t > 150, timer: 150 },
};
const CHAPTERS = [
  { map: 0, diff: 0, title: 'First Taste', obj: 'win', reward: 150,
    pre: [['you', "Mom says candy is a 'sometimes food'. I haven't had a 'sometimes' in three months."], ['boss', 'Psst. Kid. Over here. No, behind the slide.'], ['boss', "Name's Sprinkles. I ran the best sweet shop in town, until Chairwoman Crunch and her Candy Council shut it down."], ['boss', "Now the Council only hands candy to its spoiled little Sugar Scouts. They sit on it like dragons while every other kid gets broccoli."], ['you', "That's... actually evil."], ['boss', 'So we take it back. You snatch it from the Scouts, I give it to every kid in the city. Start with the playground. My van will be waiting.']],
    post: [['boss', 'Ha! Smooth as caramel. Hear that crying? That\'s a Sugar Scout learning to share.'], ['boss', "Every sweet goes to my hideout under the old shop. When the stash is big enough, we give it ALL away."], ['you', 'Like Robin Hood. But with lollipops.'], ['boss', 'Robin Hood WISHES he had lollipops.']] },
  { map: 1, diff: 1, title: 'Sugar-Free Week', obj: 'vent', reward: 200,
    pre: [['boss', "The Council declared 'Sugar-Free Week' at the school. Funny, then, that the Scouts in Room 4B have desks full of fudge."], ['boss', 'Hall monitors everywhere. Every good thief knows the air vents. Crawl through one.'], ['you', 'Do I have to? It smells like old sandwiches in there.'], ['boss', 'Everything smells like old sandwiches in a school, kid.']],
    post: [['kid', 'Hey! You took the Scouts\' fudge! Mr. Sprinkles gave me some this morning!'], ['you', '...you\'re welcome?'], ['kid', "I'm Timmy! Can I join your gang?"], ['boss', 'Not until you can reach the counter, Timmy.']] },
  { map: 2, diff: 1, title: 'Snitches & Splashes', obj: 'noTattle', reward: 250,
    pre: [['boss', "Pool party for the Sugar Scouts. Problem: Scouts are Council snitches. One sees you snatch, they run straight to a lifeguard."], ['boss', "Catch the tattlers before they reach a grown-up. Not a single snitch today."], ['you', 'What if I just... swim away?'], ['boss', 'Cops can swim too. Some of them. Badly.']],
    post: [['boss', "Not one squeal. I'm impressed."], ['boss', "But the Council is furious. Word is they've hired a real detective."]] },
  { map: 3, diff: 1, title: 'Enter Gumdrop', obj: 'win', gum: true, reward: 320,
    pre: [['gum', "Detective Gumdrop, Candy Crimes Unit. The Council says a sticky-fingered thief is loose in this mall."], ['gum', "Whoever you are, I'll find you. I ALWAYS find my sweets."], ['boss', "He's good, kid. Faster than regular cops. Watch for the pink hat."], ['you', 'Pink hat. Got it. Very intimidating.']],
    post: [['gum', 'Slippery little... Next time. NEXT TIME!'], ['boss', "You got under his skin. In our business, that's a compliment."]] },
  { map: 4, diff: 1, title: 'Undercover', obj: 'disguise', reward: 380,
    pre: [['boss', "FreshCo is where the Council stocks the Scouts' snacks. Gumdrop gave your description to every guard in there."], ['boss', "So change your description. Borrow a kid's outfit (five seconds, nobody watching) and snatch something while you blend in."], ['you', "Stealing clothes AND candy. I'm a menace."], ['boss', "You're an artist."]],
    post: [['kid', 'Mr. Sprinkles handed out candy at my school today! EVERYBODY got some! Even Kevin!'], ['you', "Who's Kevin?"], ['kid', 'Nobody ever gives Kevin anything. Today Kevin got a gumball.'], ['boss', "That's why we do it, kid."]] },
  { map: 5, diff: 0, title: 'Shhh!', obj: 'unseen', reward: 450,
    pre: [['boss', "Hush Hall library. The Council hides its secret candy archive in the back. Ancient gummies. Historic."], ['boss', 'One rule here: nobody sees you. Not a single chase.'], ['you', 'Like a ninja.'], ['boss', 'Like a ninja who whispers. SHHH.']],
    post: [['boss', 'A ghost! Not even a librarian blinked.'], ['chair', '...interesting. Very interesting.'], ['boss', "Uh oh. That was Chairwoman Crunch. Boss of the whole Council. She was watching the cameras."]] },
  { map: 6, diff: 1, title: 'Counting Beans', obj: 'manhole', reward: 520,
    pre: [['chair', "So. You're the brat stealing MY Scouts' candy. Welcome to Apex Tower, Council headquarters."], ['chair', 'My guards are watching your little van. You will never leave this building.'], ['boss', "Then don't take the van. There's an old garbage chute that drops right down to the manhole out back."], ['you', 'A garbage chute. Into a sewer. Fine. EW.']],
    post: [['chair', 'The SEWERS?! Who escapes through the sewers?!'], ['you', 'Professionals.']] },
  { map: 7, diff: 1, title: 'Double Feature', obj: 'win', gum: true, reward: 600,
    pre: [['gum', "Tonight's movie: 'Gumdrop Catches The Thief.' Starring me."], ['gum', "The Scouts are having a private screening, and every usher works for me."], ['boss', "And every popcorn bucket in there hides chocolate. Take it all."], ['you', 'Can I at least watch the trailers?'], ['boss', 'No.']],
    post: [['gum', '...the ending was terrible.'], ['gum', "Strange, though. Why does the Council need THIS much candy for a few Scouts?"], ['boss', "Ha! Two-nil, Gumdrop."]] },
  { map: 8, diff: 1, title: 'The 5:15', obj: 'fast', reward: 680,
    pre: [['boss', "Big news, kid. The Council is shipping candy OUT of the city on the 5:15 train."], ['boss', "It leaves in two and a half minutes. Grab every sweet on that platform and get out before it does."], ['you', "Two and a half minutes? That's barely enough time to--"], ['boss', 'Then stop talking! GO!']],
    post: [['kid', 'I saw you on TV! They call you the Candy Phantom!'], ['you', '...I kind of love that.'], ['boss', "Don't let it go to your head. Where was that train going, anyway?"]] },
  { map: 9, diff: 1, title: 'Golden Gobstopper', obj: 'noHide', reward: 760,
    pre: [['chair', 'Tonight the museum unveils the Golden Gobstopper, the Council\'s greatest treasure. Guarded by my finest.'], ['boss', 'Every crate and closet in that museum is wired to an alarm. No hiding today. Keep moving.'], ['you', 'What does a Golden Gobstopper taste like?'], ['boss', 'Victory, kid. It tastes like victory.']],
    post: [['chair', "MY GOBSTOPPER! Gumdrop! GUMDROP! Find them!"], ['gum', "...I'm trying, ma'am. Ma'am, why are there twelve trucks of candy parked outside your tower?"], ['chair', 'MIND YOUR OWN BUSINESS!']] },
  { map: 10, diff: 1, title: 'Victory Party', obj: 'noTattle', gum: true, reward: 850,
    pre: [['boss', "The Council's throwing a party at the fair to celebrate 'catching' you. They didn't."], ['gum', "Every Sugar Scout here is my informant. One squeal and you're done."], ['boss', 'So nobody squeals. Easy.'], ['you', 'Easy. Sure. Totally easy.']],
    post: [['gum', 'Not ONE kid told me anything. Even the Scouts are on your side now...'], ['gum', "And I checked those trucks. Crunch isn't giving the candy to the Scouts at all. She's keeping it ALL for herself."], ['boss', "Now you're thinking, detective."]] },
  { map: 11, diff: 2, title: 'Last Flight', obj: 'win', gum: true, reward: 1500,
    pre: [['chair', "Enough! I'm flying every candy in this city to my private island. TONIGHT. The Scouts can eat celery."], ['gum', "I'm still a cop. I still have to chase you. ...But I won't try very hard."], ['boss', 'This is it, kid. Every sweet in the city is at that airport. Grab it before the plane takes off.'], ['you', "For every kid who ever got vegetables for dessert. Let's go."]],
    post: [['chair', 'NO! My plane! My island! My CANDY!'], ['gum', "Chairwoman Crunch, you're under arrest for crimes against dessert."], ['kid', 'Mr. Sprinkles is giving out candy in the town square! EVERYBODY gets some! Even the Scouts!'], ['boss', "We did it, kid. The candy's back where it belongs."], ['you', 'So... what now?'], ['boss', 'Now? Now we eat.']] },
];

// ----- screens -----
function renderStory() {
  const done = SAVE.storyDone || 0, list = $('stList');
  list.innerHTML = CHAPTERS.map((ch, i) => {
    const m = MAPS[ch.map], st = i < done ? 'done' : i === done ? 'next' : 'locked';
    return `<button class="chap ${st}" data-ch="${i}" ${st === 'locked' ? 'disabled' : ''}><b>CHAPTER ${i + 1}</b><h4>${st === 'locked' ? '<span class="redact"></span>' : ch.title}</h4><span>${st === 'locked' ? 'Finish the one before it' : m.name + ' · ' + DIFFS[ch.diff]}</span>${st !== 'locked' ? `<em>${OBJ[ch.obj].txt}</em>` : ''}${ch.gum && st !== 'locked' ? '<i>DET. GUMDROP</i>' : ''}${st === 'done' ? '<s>CLOSED</s>' : ''}${st === 'next' ? `<u>+${money(ch.reward)}</u>` : ''}</button>`;
  }).join('');
  $('stProg').textContent = `${Math.min(done, CHAPTERS.length)} OF ${CHAPTERS.length} CLOSED`;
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
  const res = $('res'); if (res) res.insertAdjacentHTML('afterbegin', `<div><span>Objective: ${OBJ[ch.obj].txt}</span><span style="color:${ok ? '#7dff8a' : '#ff6060'}">${ok ? 'DONE' : 'FAILED'}</span></div>${ok && first ? `<div><span>Chapter ${i + 1} reward</span><span>+${ch.reward}</span></div>` : ''}`);
  if (ok && first) { SAVE.candy += ch.reward; SAVE.storyDone = i + 1; persist(); UI.wallet(); }
  G.storyFail = !ok;
  if (!ok) { const su = $('sceneUI'); if (su && !$('failPop')) su.insertAdjacentHTML('afterbegin', `<div id="failPop"><b>FAILED!</b><span>${OBJ[ch.obj].txt}</span></div>`); setTimeout(() => { if ($('failPop')) SFX.tone(220, .25, 'sawtooth', .07); }, 1300); }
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
  el.innerHTML = G.objFailed ? `<small>OBJECTIVE FAILED</small><s>${o.txt}</s><button id="hObjRetry">RETRY</button>` : `<small>${done ? 'OBJECTIVE DONE ✓ NOW ESCAPE!' : 'OBJECTIVE'}</small>${txt}`;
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
  c.gum = true; c.look = Object.assign({}, GUM_LOOK); c.trait = 'normal'; c.say = { txt: pick(["Detective Gumdrop, on the case!", 'I ALWAYS find my sweets.', 'Pink hat, sharp eyes.']), t: 2.6 };
}
function drawGumTag(c) {
  if (!c.gum || c.enterDelay > 0) return;
  const x = c.x, y = c.y + 14; ctx.save(); ctx.font = '700 9px Rubik'; const t = 'DET. GUMDROP', w = ctx.measureText(t).width + 10;
  rr(ctx, x - w / 2, y, w, 13, 6); fs(ctx, '#ff6fae', '#000', 1.5); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y + 6.8); ctx.restore();
}

// ----- comic cutscene player -----
function dialogue(lines, kicker, title, done) {
  const D = $('dlg'), cv = $('dlgCv'), box = $('dlgTxt'), nm = $('dlgName');
  $('dlgKick').textContent = kicker; $('dlgTitle').textContent = title;
  show('dlg'); UI.cur = 'dlg';
  let i = -1, shown = 0, full = '', tStart = 0, raf;
  const portrait = {};
  const draw = now => {
    raf = requestAnimationFrame(draw);
    const W = cv.clientWidth, H = cv.clientHeight, R = Math.min(devicePixelRatio || 1, 2); if (!(W > 2 && H > 2)) return;
    if (cv.width !== Math.round(W * R) || cv.height !== Math.round(H * R)) { cv.width = Math.round(W * R); cv.height = Math.round(H * R); }
    const c = cv.getContext('2d'); c.setTransform(R, 0, 0, R, 0, 0); const t = now / 1000;
    // backdrop: dark halftone + speed lines in the speaker's colour
    const sp = lines[Math.max(0, i)] ? CAST[lines[Math.max(0, i)][0]] : CAST.boss;
    c.fillStyle = '#0b0a12'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H * .45); c.globalAlpha = .16; c.fillStyle = sp.col; for (let k = 0; k < 28; k++) { c.rotate(Math.PI * 2 / 28); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.max(W, H), -18); c.lineTo(Math.max(W, H), 18); c.fill(); } c.restore();
    c.fillStyle = '#ffffff0d'; for (let y = 0; y < H; y += 14) for (let x = (y / 14 % 2) * 7; x < W; x += 14) { c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); }
    // who's in this scene: everyone who speaks, placed left/right
    const who = [...new Set(lines.map(l => l[0]))], n = who.length, S = Math.min(W / (n * 62 + 30), H / 205, 4.6);
    who.forEach((w, k) => {
      const talking = lines[Math.max(0, i)] && lines[Math.max(0, i)][0] === w, x = W * (k + 1) / (n + 1), y = H * .7;
      const bob = talking ? Math.sin(t * 9) * 3 : 0;
      c.save(); c.globalAlpha = talking ? 1 : .45; if (!talking) c.filter = 'saturate(.4)';
      c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(x, y + 4, 26 * S, 7 * S, 0, 0, 7); c.fill();
      drawPerson(c, CAST[w].look(), x, y + bob - (talking ? 6 : 0), t + k, Math.PI / 2, S * (talking ? 1.08 : 1), false);
      c.restore();
    });
    // typewriter
    if (i >= 0 && shown < full.length) { shown = Math.min(full.length, Math.floor((now - tStart) / 22)); box.textContent = full.slice(0, shown); if (shown % 3 === 0 && shown) SFX.tone(380 + (shown % 5) * 40, .02, 'square', .012); }
  };
  const next = () => {
    if (i >= 0 && shown < full.length) { shown = full.length; box.textContent = full; return; }
    i++; if (i >= lines.length) { cancelAnimationFrame(raf); D.onclick = null; $('dlgSkip').onclick = null; done(); return; }
    const [w, txt] = lines[i]; nm.textContent = CAST[w].name; nm.style.background = CAST[w].col; full = txt; shown = 0; tStart = performance.now(); box.textContent = '';
    $('dlgBox').classList.remove('pop'); void $('dlgBox').offsetWidth; $('dlgBox').classList.add('pop');
  };
  D.onclick = e => { if (e.target.id === 'dlgSkip') return; next(); };
  $('dlgSkip').onclick = e => { e.stopPropagation(); i = lines.length; shown = full.length; next(); };
  next(); raf = requestAnimationFrame(draw);
}
