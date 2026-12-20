// ===== STORY MODE: "The Great Candy Caper" =====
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
const OBJ = {
  win: { txt: 'Grab every candy and escape.', ok: g => true },
  vent: { txt: 'Crawl through a vent at least once.', ok: g => g.stat.vent > 0 },
  noTattle: { txt: "Don't let a single kid tattle on you.", ok: g => g.stat.tattled === 0 },
  disguise: { txt: 'Snatch a candy while wearing a stolen outfit.', ok: g => g.stat.disgSnatch > 0 },
  unseen: { txt: 'Escape without ever being chased.', ok: g => g.stat.chased === 0 },
  manhole: { txt: 'Escape down the manhole, not the van.', ok: g => !!g.viaExit },
  noHide: { txt: 'Never use a hiding spot.', ok: g => g.stat.hid === 0 },
  fast: { txt: 'Escape within 2 minutes 30 seconds.', ok: g => g.t <= 150 },
};
const CHAPTERS = [
  { map: 0, diff: 0, title: 'First Taste', obj: 'win', reward: 150,
    pre: [['kid', "Mom says candy is a 'sometimes food'. Sometimes? I want ALWAYS food!"], ['boss', 'Psst. Kid. Yes, you with the sticky fingers.'], ['boss', "The Candy Council has locked up every sweet in this city. Kids get vegetables. VEGETABLES."], ['you', '...that is the worst thing I have ever heard.'], ['boss', "Then prove you can fix it. The playground. Grab the candy, get to my van. Simple."]],
    post: [['boss', 'Ha! Smooth. Like caramel.'], ['boss', "Welcome to the crew. Name's Sprinkles. Mister Sprinkles to you."]] },
  { map: 1, diff: 1, title: 'Sugar-Free Week', obj: 'vent', reward: 200,
    pre: [['boss', "The Council declared 'Sugar-Free Week' at the school. But the teachers' lounge? Stuffed."], ['boss', 'Every good thief knows the air vents. Use one. Get a feel for crawling.'], ['you', 'Do I have to? It smells like old sandwiches in there.'], ['boss', 'Everything smells like old sandwiches in a school, kid.']],
    post: [['kid', 'Hey! You! Did you take my lolly?!'], ['you', '...no?'], ['kid', 'Cool. Can I join your gang?'], ['boss', 'Not until you can reach the counter, Timmy.']] },
  { map: 2, diff: 1, title: 'Snitches & Splashes', obj: 'noTattle', reward: 250,
    pre: [['boss', 'Pool kids are LOUD. One of them sees you snatch, they run straight to a lifeguard.'], ['boss', "Get to the tattlers first. Not a single snitch today."], ['you', 'What if I just... swim away?'], ['boss', 'Cops can swim too. Some of them. Badly.']],
    post: [['boss', "Not one squeal. I'm impressed."], ['boss', "But the Council noticed. They hired someone. A detective."]] },
  { map: 3, diff: 1, title: 'Enter Gumdrop', obj: 'win', gum: true, reward: 320,
    pre: [['gum', "Detective Gumdrop, Candy Crimes Unit. I've been tracking a sticky-fingered thief across this city."], ['gum', "Whoever you are, I'll find you. I ALWAYS find my sweets."], ['boss', "He's good, kid. Faster than the others. Watch for the pink hat."], ['you', 'Pink hat. Got it. Very intimidating.']],
    post: [['gum', 'Slippery little... Next time. NEXT TIME!'], ['boss', "You got under his skin. That's a compliment in our business."]] },
  { map: 4, diff: 1, title: 'Undercover', obj: 'disguise', reward: 380,
    pre: [['boss', "The market is crawling with Council spies. Time for a costume change."], ['boss', 'Borrow a kid\'s outfit. Five seconds, nobody watching. Then snatch something while you blend in.'], ['you', "Stealing clothes AND candy. I'm a menace."], ['boss', "You're an artist."]],
    post: [['kid', 'Somebody took my shirt AND my lollipop! This is the best day of my life!'], ['you', '...he seems fine.']] },
  { map: 5, diff: 0, title: 'Shhh!', obj: 'unseen', reward: 450,
    pre: [['boss', "The library keeps the Council's secret candy archive. Ancient gummies. Historic."], ['boss', 'One rule here: nobody sees you. Not a single chase.'], ['you', 'Like a ninja.'], ['boss', 'Like a ninja who whispers. SHHH.']],
    post: [['boss', 'A ghost! Not even a librarian blinked.'], ['chair', '...interesting. Very interesting.'], ['boss', "Uh oh. That was Chairwoman Crunch. Boss of the whole Council."]] },
  { map: 6, diff: 1, title: 'Counting Beans', obj: 'manhole', reward: 520,
    pre: [['chair', "So. You're the brat stealing MY candy. I own this tower. I own this city."], ['chair', 'The van entrance is watched. You will never leave this building.'], ['boss', "Then don't use the van. There's a manhole out the back. Sewers, kid."], ['you', 'Ew. Fine. EW.']],
    post: [['chair', 'The SEWERS?! Who escapes through the sewers?!'], ['you', 'Professionals.']] },
  { map: 7, diff: 1, title: 'Double Feature', obj: 'win', gum: true, reward: 600,
    pre: [['gum', "Tonight's movie: 'Gumdrop Catches The Thief.' Starring me."], ['gum', "I've got the ushers on my side. Every exit covered."], ['boss', "Every popcorn bucket in there hides chocolate. Take it all."], ['you', 'Can I at least watch the trailers?'], ['boss', 'No.']],
    post: [['gum', '...the ending was terrible.'], ['boss', "Ha! Two-nil, Gumdrop."]] },
  { map: 8, diff: 1, title: 'The 5:15', obj: 'noHide', reward: 680,
    pre: [['boss', "The Council ships candy by train. The 5:15 leaves soon with OUR sugar."], ['boss', 'No time for hiding in bins today. Keep moving. Never stop.'], ['you', 'No hiding? Bold.'], ['boss', "Bold is my middle name. Mister Bold Sprinkles."]],
    post: [['kid', 'I saw you on TV! They call you the Candy Phantom!'], ['you', '...I kind of love that.']] },
  { map: 9, diff: 1, title: 'Golden Gobstopper', obj: 'fast', reward: 760,
    pre: [['chair', 'The Golden Gobstopper is on display tonight. Guarded by my finest.'], ['boss', 'We hit it fast. In and out in under two and a half minutes. Alarms reset after that.'], ['you', 'What does a Golden Gobstopper taste like?'], ['boss', 'Victory, kid. It tastes like victory.']],
    post: [['chair', "MY GOBSTOPPER! Gumdrop! GUMDROP! Find them!"], ['gum', "...I'm trying, ma'am."]] },
  { map: 10, diff: 1, title: 'Victory Party', obj: 'noTattle', gum: true, reward: 850,
    pre: [['boss', "The Council throws a party at the funpark to celebrate 'catching' you. They didn't."], ['gum', "Every kid here is my informant. One squeal and you're done."], ['boss', 'So nobody squeals. Easy.'], ['you', 'Easy. Sure. Totally easy.']],
    post: [['gum', 'Not ONE kid told me anything. Even the kids are on your side...'], ['gum', '...maybe the Council is the bad guy here.'], ['boss', "Now you're thinking, detective."]] },
  { map: 11, diff: 2, title: 'Last Flight', obj: 'win', gum: true, reward: 1500,
    pre: [['chair', "Enough! I'm flying every candy in this city to my private island. TONIGHT."], ['boss', 'This is it, kid. Stop that plane. Every sweet in the city is on board.'], ['gum', "I'm still a cop. I still have to chase you. ...But I won't try very hard."], ['you', 'For every kid who ever got vegetables for dessert. Let\'s go.']],
    post: [['chair', 'NO! My plane! My island! My CANDY!'], ['gum', "Chairwoman Crunch, you're under arrest for crimes against dessert."], ['boss', "We did it, kid. The candy's back on the streets."], ['you', 'So... what now?'], ['boss', "Now? Now we eat."]] },
];

// ----- screens -----
function renderStory() {
  const done = SAVE.storyDone || 0, list = $('stList');
  list.innerHTML = CHAPTERS.map((ch, i) => {
    const m = MAPS[ch.map], st = i < done ? 'done' : i === done ? 'next' : 'locked';
    return `<button class="chap ${st}" data-ch="${i}" ${st === 'locked' ? 'disabled' : ''}><b>CHAPTER ${i + 1}</b><h4>${st === 'locked' ? '???' : ch.title}</h4><span>${st === 'locked' ? 'Locked' : m.name + ' · ' + DIFFS[ch.diff]}</span>${st !== 'locked' ? `<em>${OBJ[ch.obj].txt}</em>` : ''}${ch.gum && st !== 'locked' ? '<i>DET. GUMDROP</i>' : ''}${st === 'done' ? '<s>CLEARED</s>' : ''}${st === 'next' ? `<u>+${ch.reward} candy</u>` : ''}</button>`;
  }).join('');
  $('stProg').textContent = `${Math.min(done, CHAPTERS.length)}/${CHAPTERS.length} CHAPTERS`;
  list.querySelectorAll('.chap').forEach(b => b.onclick = () => { SFX.click(); playChapter(+b.dataset.ch); });
  const nx = list.querySelector('.next'); if (nx) setTimeout(() => nx.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80);
}
function playChapter(i) {
  const ch = CHAPTERS[i]; STORY_ON = i;
  dialogue(ch.pre, `CHAPTER ${i + 1}`, ch.title, () => { STORY_ON = i; callingCard(ch.map, ch.diff); });
}
function storyRetry() { const ch = CHAPTERS[G.story]; STORY_ON = G.story; startLevel(ch.map, ch.diff, SAVE.entry || 'front'); UI.cur = 'game'; }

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
