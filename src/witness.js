// ===== WITNESSES: the grown-ups of a place react when a theft happens right next to them =====
// Everyone in G.folk has an invisible circle round them (WIT_R). Take a candy inside it, in plain sight, and the closest one says something
// that fits who they are. Then they either call 911 (a call you can watch and hear, an extra officer 20 seconds later, sent to the place they
// reported) or run to an officer and point you out. Young people may even stay with the police for a while and keep calling out where you are.
// Nobody ever touches or blocks you. One witness acts at a time, with a pause in between, so a heist stays about as hard as it was.
// Heists and Story Mode only. The stars and "no witnesses" still count kids only (G.stat.tattled); grown-ups count in G.stat.told.
const WIT_R = 150, CALL_T = 20, LINE_T = 2.35, WIT_REST = 14, MAX_CALLS = 2, MAX_RUNS = 3, HELP_T = 9, HELP_SEE = 200; // px, seconds from dialling to the police, seconds per line, pause between witnesses, per heist, how long and how far a helper follows
// kind: old (mostly calls), young (mostly runs, may help the police), grown (either). see: what they say, tell: the first thing they tell 911
const WITNESS = {
  Granny: { kind: 'old', see: ['Oh my! I better tell the police!', 'Goodness me! That poor child!', 'I saw that! Shame on you!'], tell: ['Oh dear. A masked person robbed a little child!', 'Hello? Somebody is stealing from the children!'] },
  Grandpa: { kind: 'old', see: ['Hey! I saw that, you crook!', 'Right in front of me! Police!', 'Not on my watch, you thief!'], tell: ['There is a crook here, robbing children!', 'Yes, police? A thief. Wearing a mask!'] },
  Professor: { kind: 'old', see: ['Good heavens. A robbery!', 'I shall report this at once!', 'Outrageous! Somebody call the police!'], tell: ['I wish to report a robbery. In progress.', 'A masked individual is robbing the children.'] },
  Teen: { kind: 'young', see: ['Yo! Did you just rob that kid?', 'No way. I am telling the cops!', 'Bro! That is so messed up!'], tell: ['Uh, hi. Some masked guy is robbing kids!'] },
  Student: { kind: 'young', see: ['Hey! Give that back!', 'Did everybody see that?', 'I am getting an officer!'], tell: ['Hi. Someone in a mask just robbed a kid!'] },
  Intern: { kind: 'young', see: ['Is this a robbery? This is a robbery!', 'I do not get paid enough for this!', 'Security! Over here!'], tell: ['Hello, there is a robbery at my work!'] },
  Jogger: { kind: 'young', see: ['Hey! Stop right there!', 'I can outrun you, thief!', 'Police! Somebody stop them!'], tell: ['A thief in a mask just ran past me!'] },
  Backpacker: { kind: 'young', see: ['Whoa! They robbed that kid!', 'Not cool! Where is a cop?', 'Hey! I saw your mask!'], tell: ['Hi, I just saw a masked person rob a kid!'] },
  Musician: { kind: 'young', see: ['Hey! Music stops. Thief!', 'I saw that from the first note!', 'Somebody call the cops!'], tell: ['There is a thief here, stealing from kids!'] },
  Coach: { kind: 'young', see: ['Foul! I saw that!', 'You! Drop it! Now!', 'Out of bounds, thief!'], tell: ['A masked thief is robbing my kids!'] },
  Swimmer: { kind: 'young', see: ['Hey! That was not yours!', 'Lifeguard! Police! Anyone!', 'I saw you, mask!'], tell: ['Someone in a mask is robbing kids at the pool!'] },
  Mum: { kind: 'grown', see: ['That is a child! How dare you!', 'Get away from those kids!', 'I am calling the police right now!'], tell: ['Someone in a mask is robbing children!'] },
  Dad: { kind: 'grown', see: ['Hey! Leave that kid alone!', 'Right. I am getting the police.', 'You picked the wrong place, pal!'], tell: ['A masked thief just robbed a kid. Hurry!'] },
  Principal: { kind: 'grown', see: ['Not in my school!', 'That is it. I am calling the police!', 'You are in serious trouble!'], tell: ['This is the principal. We have a robbery.'] },
  Teacher: { kind: 'grown', see: ['Give that back this instant!', 'Children, stay calm! Police!', 'I saw that. The police will hear of it!'], tell: ['A stranger in a mask is robbing my students!'] },
  Janitor: { kind: 'grown', see: ['Oi! I just cleaned here!', 'I know every way out, thief!', 'That is it. I am getting the cops.'], tell: ['We have a thief in the building. Mask and gloves.'] },
  Boss: { kind: 'old', see: ['Security! Do your job!', 'A thief? In my building?', 'Somebody will answer for this!'], tell: ['I own this place. I am being robbed!'] },
  Critic: { kind: 'old', see: ['A robbery? How unoriginal!', 'One star. And I am calling the police!', 'Terrible! Police!'], tell: ['There is a real robbery. Not a film. Real!'] },
  Pilot: { kind: 'grown', see: ['You are not leaving, thief!', 'Tower, we have a problem!', 'Police to the gate! Now!'], tell: ['This is the captain. Robbery at the gate.'] },
  'Flight attendant': { kind: 'grown', see: ['Excuse me! That is not yours!', 'Please remain where you are!', 'Security! Thief at the gate!'], tell: ['A passenger in a mask is robbing children!'] },
  Tourist: { kind: 'grown', see: ['Is that a robbery? Police! Police!', 'I have that on camera!', 'This was not in the brochure!'], tell: ['Hello, I am a visitor. I saw a robbery!'] },
  Butcher: { kind: 'grown', see: ['Hey! Paws off!', 'I saw that, you snake!', 'You will not get far!'], tell: ['A masked thief is in the market. Hurry!'] },
  _: { kind: 'grown', see: ['Hey! I saw that!', 'Thief! Somebody get the police!', 'They robbed that kid!', 'I am calling the police!'], tell: ['Someone in a mask just robbed a kid!', 'There is a thief here. Mask and gloves!'] },
};
const TELL_COP = { old: ['Officer! That one, in the mask!', 'There, officer! Over there!'], grown: ['Officer! The thief is over there!', 'That way! In the mask!'], young: ['Over there! The one in the mask!', 'That way! I can show you!'] };
const HELP_SAY = { go: ['Come on! I will show you!', 'Follow me!', 'I am coming with you!'], see: ['There! Over there!', 'I see them! This way!', 'They are right here!', 'Still running! That way!'], lost: ['I lost them.', 'Where did they go?', 'Gone. Sorry, officer.'] };
const CALL_SAY = { hello: '911. What is your emergency?', where: 'Where are you right now?', bye: ['Stay back. Officers are on the way.', 'Keep your distance. A car is coming.', 'Do not follow them. We are close.'] };
const witOf = f => WITNESS[f.n] || WITNESS._;
const witBusy = () => !!G.call && !G.call.done || G.folk.some(f => f.wit && f.wit.act);

// ---------- a theft: who saw it ----------
function witnessSteal() {
  if (G.tut || G.mode || !G.folk || G.p.invis > 0) return; const p = G.p, W = G.wit || (G.wit = { calls: 0, runs: 0, next: 0 }), R = WIT_R * (G.diff ? 1 : .85) * (p.shade ? .6 : 1) * (G.blackT > 0 ? .4 : 1);
  const near = G.folk.filter(f => !f.wit && !(f.witCd > G.t) && dist(f.x, f.y, p.x, p.y) < R && los(f.x, f.y - 10, p.x, p.y - 10)).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y)); if (!near.length) return;
  for (const f of near) { f.stare = 1.6; f.calm = 5; folkGasp(f, p); } const f = near[0], D = witOf(f), cop = G.cops.some(c => !(c.enterDelay > 0)); let act = null;
  if (G.t >= W.next && !witBusy()) { const call = W.calls < MAX_CALLS && !f.swim, run = W.runs < MAX_RUNS && (cop || G.policeIn), k = { old: .8, grown: .55, young: .25 }[D.kind]; act = call && (!run || Math.random() < k) ? 'call' : run ? 'run' : null; }
  if (act) { W[act === 'call' ? 'calls' : 'runs']++; W.next = G.t + WIT_REST; } folkSay(f, pick(D.see), 2.6); f.wit = { st: 'see', act, t: 0, at: [p.x, p.y] };
  if (act) HUD.banner(act === 'call' ? 'A WITNESS IS CALLING 911' : 'A WITNESS IS GOING FOR THE POLICE', 2.4);
}
const folkSay = (f, txt, t) => { for (const o of G.folk) if (o !== f) o.say = null; f.say = { txt, t, t0: t }; }; // one person talks at a time
function witEnd(f, rest = 10) { f.wit = null; f.witCd = G.t + rest; f.path = []; f.moving = false; f.wait = rnd(1, 3); f.want = f.face; }
function witUpdate(f, dt) { // runs instead of the strolling in folkUpdate
  const p = G.p, W = f.wit, D = witOf(f), look = (x, y, k = 9) => { f.face = lerpA(f.face, Math.atan2(y - f.y, x - f.x), dt * k); }; W.t += dt; f.gaspT = Math.max(0, (f.gaspT || 0) - dt); f.moving = false; f.swim = f.swims && waterAt(f.x, f.y);
  if (W.st === 'see') {
    if (f.gaspT > .35) moveEnt(f, f.jx * 75 * dt, f.jy * 75 * dt, 8); look(p.x, p.y); if (W.t < 1.5) return;
    if (f.drop) { f.hold = f.drop.k; f.drop = null; } if (!W.act) return witEnd(f, 6); W.st = W.act; W.t = 0; if (W.act === 'call') callStart(f);
  } else if (W.st === 'call') { // half turned away, phone at the ear, a look over the shoulder now and then
    f.face = lerpA(f.face, .55 + Math.sin(W.t * .9) * .3, dt * 5); if (!G.call || G.call.f !== f || G.call.done) witEnd(f, 20);
  } else if (W.st === 'run') {
    const free = G.cops.filter(c => c.stun <= 0 && !(c.enterDelay > 0)), c = free.sort((a, b) => dist(a.x, a.y, f.x, f.y) + (a.state === 'chase' ? 200 : 0) - dist(b.x, b.y, f.x, f.y) - (b.state === 'chase' ? 200 : 0))[0]; if (W.t > 18) return witEnd(f); if (!c) return look(p.x, p.y);
    if (dist(c.x, c.y, f.x, f.y) < 40) {
      W.st = 'tell'; W.t = 0; W.cop = c; G.stat.told = (G.stat.told || 0) + 1; folkSay(f, pick(TELL_COP[D.kind]), 2.2); goChase(c, p.x, p.y); shout(c, '!', 1.4); radio(c, p.x, p.y); SFX.alert(); RADIO.say('tip', { u: RADIO.unit(c), a: mapPart(p.x, p.y) }, .8); return;
    }
    witRun(f, c.x, c.y, D.kind === 'old' ? 62 : D.kind === 'young' ? 112 : 94, dt);
  } else if (W.st === 'tell') { look(p.x, p.y, 12); if (W.t > 1.7) { if (D.kind === 'young' && !p.hidden && Math.random() < (G.diff ? .6 : .4)) { W.st = 'help'; W.t = 0; W.say = 1.6; W.lost = 0; folkSay(f, pick(HELP_SAY.go), 1.8); } else witEnd(f, 20); } }
  else if (W.st === 'help') { // runs along at a safe distance and keeps calling out where you are, until you are out of sight
    const d = dist(f.x, f.y, p.x, p.y), sees = !p.hidden && !p.crawl && p.invis <= 0 && !p.shade && d < HELP_SEE && los(f.x, f.y - 10, p.x, p.y - 10); if (sees) { W.at = [p.x, p.y]; W.lost = 0; } else W.lost += dt;
    if (W.lost > 1.8 || W.t > HELP_T) { if (W.lost > 1.8) folkSay(f, pick(HELP_SAY.lost), 1.8); return witEnd(f, 25); } look(W.at[0], W.at[1], 12);
    if (dist(f.x, f.y, ...W.at) > 78) witRun(f, W.at[0], W.at[1], 118, dt);
    if (sees && (W.say -= dt) <= 0) { W.say = 2.6; folkSay(f, pick(HELP_SAY.see), 1.7); for (const c of G.cops) if (c.stun <= 0 && !c.decoy && !(c.enterDelay > 0) && dist(c.x, c.y, f.x, f.y) < 260) { if (c.state === 'chase') { c.last = [p.x, p.y]; c.lost = Math.min(c.lost, .2); } else if (c.state !== 'seal') { investigate(c, p.x, p.y); shout(c, '?'); } } }
  }
}
function witRun(f, x, y, sp, dt) {
  const W = f.wit; if ((W.rp = (W.rp || 0) - dt) <= 0) { W.rp = .5; G.waterOK = f.swims && POOL(); try { W.path = astar(f.x, f.y, x, y) || []; } finally { G.waterOK = false; } } const P = W.path || []; while (P.length && dist(P[0][0], P[0][1], f.x, f.y) < 8) P.shift(); if (!P.length) return;
  const [tx, ty] = P[0], d = dist(tx, ty, f.x, f.y) || 1, s = Math.min(d, sp * dt); f.x += (tx - f.x) / d * s; f.y += (ty - f.y) / d * s; f.face = lerpA(f.face, Math.atan2(ty - f.y, tx - f.x), dt * 11); f.moving = true;
}

// ---------- the 911 call ----------
function callStart(f) {
  const D = witOf(f), p = G.p, [x, y] = f.wit.at, part = mapPart(x, y), who = f.n;
  G.call = { f, t: 0, at: [x, y], n: -1, shown: '', done: false, L: [['911', CALL_SAY.hello], [who, pick(D.tell)], ['911', CALL_SAY.where], [who, `${G.map.name}. ${whereSay(part)}`], ['911', pick(CALL_SAY.bye)]] };
  for (let i = 0; i < 3; i++) SFX.tone([941, 697, 697][i], .07, 'sine', .07, 0, i * .11); for (const d of [.45, .5]) SFX.tone(d === .45 ? 440 : 480, .34, 'sine', .035, 0, d); // dials, rings once
}
function callUpdate(dt) {
  const C = G.call; if (!C) return; C.t += dt; const n = Math.floor((C.t - .85) / LINE_T);
  if (!C.done && n !== C.n && n >= 0) { C.n = n; if (n < C.L.length) VOX.has(C.f.vo, C.L[1][1]) && VOX_DATA.dispatch.ok ? VOX.call(C, n) : RADIO.voice(C.L[n][1], C.L[n][0] === '911' ? 1 : witOf(C.f).kind === 'old' ? 1.5 : 1.75); else { C.done = true; RADIO.say('nine', { a: mapPart(...C.at), m: G.map.name }, .4); } }
  if (!C.done && G.p && !G.p.hidden && G.p.invis <= 0 && C.n < 3 && dist(C.f.x, C.f.y, G.p.x, G.p.y) < WIT_R && los(C.f.x, C.f.y - 10, G.p.x, G.p.y - 10)) { C.at = [G.p.x, G.p.y]; const a = mapPart(...C.at); if (C.n < 2) C.L[3][1] = `${G.map.name}. ${whereSay(a)}`; } // they can still see you: the report follows you until they have said where
  if (C.t >= CALL_T) { // here they are, and they start where the caller said
    const [x, y] = C.at; G.call = null; if (G.cops.filter(c => c.type === 'police').length <= G.cop.maxPolice) spawnPolice(1, [x, y]);
    else for (const c of G.cops.filter(c => c.state !== 'chase' && c.state !== 'seal' && c.stun <= 0 && !(c.enterDelay > 0)).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y)).slice(0, 2)) { investigate(c, x, y); shout(c, '?'); }
    HUD.banner('911 UNIT ON SCENE|they are checking where you were seen', 2.4);
  }
}
function callHud() { // the call itself: who says what, then only the countdown
  const C = G.call, e = $('call'); if (!C || G.over || G.intro) return setCls(e, ''); setCls(e, C.done || hunted() ? 'on mini' : 'on'); const left = Math.max(0, Math.ceil(CALL_T - C.t)); setTxt($('callT'), `POLICE IN ${left}`); setSty($('callB'), 'transform', `scaleX(${Math.round((1 - C.t / CALL_T) * 60) / 60})`); if (C.done) return setTxt($('callS'), '911 CALLED');
  setTxt($('callS'), C.n < 0 ? 'DIALLING 911' : '911 ON THE LINE'); const L = C.L[C.n]; if (!L) { setTxt($('callW'), C.f.n.toUpperCase()); return setTxt($('callL'), '...'); }
  const w = L[1].split(' '), k = Math.ceil((C.t - .85 - C.n * LINE_T) / .7 * w.length); setTxt($('callW'), L[0] === '911' ? 'DISPATCH' : L[0].toUpperCase()); setCls($('callW'), L[0] === '911' ? 'op' : ''); setTxt($('callL'), w.slice(0, Math.max(1, k)).join(' ')); // word by word
}

// ---------- draw ----------
function witPose(f) { const W = f.wit; return !W || f.gaspT > 0 ? null : W.st === 'call' ? (W.t > .5 ? 'call' : 'holding') : W.st === 'tell' || W.st === 'help' ? 'point' : null; }
function earPhone(c, A) { const [x, y] = A.right; c.save(); c.translate(x, y - 1.2); c.rotate(-.16); rr(c, -1.3, -3.4, 2.6, 6.2, .7); fs(c, '#14171d', '#07070c', .7); c.fillStyle = '#7fc4ea'; c.fillRect(.7, -2.6, .5, 4.4); c.restore(); }
function witOver(t) { // above the darkness: what people say, and the signal of a call
  if (!G.folk || G.over) return; const c = ctx;
  for (const f of G.folk) {
    if (!onScreen(f.x, f.y, 90)) continue; const W = f.wit;
    if (W && W.st === 'call') { const x = f.x + 9, y = f.y - 58; c.save(); c.lineWidth = 1.5; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (t * .9 + i / 3) % 1; c.strokeStyle = `rgba(127,196,234,${(1 - q) * .9})`; c.beginPath(); c.arc(x, y, 4 + q * 15, -.95, .5); c.stroke(); } c.restore(); if (!hunted()) drawTag(c, f.x, f.y - 86, 'CALLING 911', TAG_RED, 12, 8); }
    else if (f.say && (!hunted() || (W && W.act))) { c.save(); c.globalAlpha = clamp(Math.min(f.say.t * 4, (f.say.t0 - f.say.t) * 9), 0, 1); drawTag(c, f.x, f.y - 86, f.say.txt, W && W.act ? TAG_RED : TAG_AMBER, 12, 8); c.restore(); }
    else if (W && W.act) drawMark(c, f.x, f.y - 82, '!', TAG_AMBER);
  }
}
