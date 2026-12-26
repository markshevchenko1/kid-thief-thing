// ===== VOICES: everybody who says something can be heard =====
// The clips are real sound files, made once by tools/voices (see the README there) and kept in audio/: one MP3 per voice, with all its lines one
// after the other. voicedata.js (made by the same tool) knows where each line starts. LINES and VOX.list() decide what gets recorded: after changing
// any spoken words, run the tool again. A line without a clip is simply silent, the words on the screen never depend on the sound.
const LINES = {
  chase: ['Stop right there!', 'Police! Do not move!', 'Drop the bag!', 'There! After them!', 'Stay where you are!', 'You are not getting away!'],
  sus: ['Who is there?', 'Hello? Is somebody there?', 'What was that?', 'I saw something.', 'Hold on. Who is that?'],
  swapSeen: ['Suspect is switching outfits.', 'Hey. That is not your jacket.', 'That is the one.'],
  sealed: ['Sealed.', 'Not that way again.', 'Vent is shut.'], ventSeen: ['Saw that. Sealing it.', 'Not through the vents.', 'They went into the vent.', 'Cutting off that vent.'],
  drill: ['You hear that?', 'Is that a drill?', 'Checking a noise.'],
  goFat: ['You go. My knees.', 'You take it.', 'Tracks. You go.'], go: ['You go.', "You go. I'll hold here.", 'Tracks. Follow them.'], goToo: ['Go.', 'Yeah. You.'], okFat: ['Fine.', 'Always me.'], ok: ['On it.', 'Going.', 'Copy.'],
  duel: ['I know you are in here.', 'I know how you work.', 'You picked the wrong night.'], duelHunt: ['Over there. I know it.', 'They always go this way.', 'You are close.', 'I can wait all night.'], duelSpot: ['Same spot again. I knew it.'],
  gumHere: ['Gumdrop. I am on site.', 'I know this work. I know who it is.', 'You again.'], gumCell: ['I said I would find you.', 'You made one mistake. I only needed one.'], cell: ['You have the right to remain silent. Use it.', 'Make yourself comfortable.', 'Nobody called for you.'],
  kidSaw: ['I saw that.', "I'm telling the guard.", 'Somebody took my stuff.'], kidTell: ['The one in the mask. There.', 'I saw who did it.', 'Over there. That one.'], kidCloth: ['That was my jacket.', 'Hey. Give it back.', 'My cap.'], kidRun: ['Hey, officer.'],
  kidLost: ['Hey! My candy!', 'Give it back!', 'No! That is mine!', 'You took it!'], // heard just before the crying
  boss: ['No alarms. No witnesses. Sit down.', 'Through the drains. Smart.', 'On time. Put it on the table.', 'Good haul. Not the job I asked for.'], bossGood: ['Clean work.', 'That is how it is done.', 'Nobody saw a thing. Good.', 'Every piece. I counted twice.'],
  arrest: ['Vera Crunch. You are under arrest.'], caught: ['I want a lawyer.', 'No comment.', 'You counted wrong.'],
};
const ME = { // the thief, under the mask: a few quiet words, never more than one line every 7 seconds
  start: ['In and out.', 'Nobody saw us come in.', 'Keep it quiet.'], take: ['Got it.', 'Mine now.', 'Too easy.', 'One more.', 'Quiet, kid.', 'Thank you.'], spot: ['They saw me.', 'Time to run.', 'Not good. Move.', 'So much for quiet.'],
  clear: ['Lost them.', 'That was close.', 'Breathe. Keep going.'], cash: ['Good money.', 'This is getting heavy.', 'That goes in the bag.'], safe: ['And it is open.', 'There we go.'], gold: ['There it is.', 'Worth the trouble.'],
  van: ['That is all of it. To the van.', 'Time to leave.', 'Where is my ride?'], win: ['Drive.', 'We are done here.', 'Go. Go.'], vent: ['Tight fit.', 'Down we go.'], disg: ['Nobody special.', 'Good enough.'],
};
const ME_PICK = { sam: 'Sam. No bonus, no debts.', betty: 'Betty. I will be quick.', bo: 'Bo. I drop things. Not this.', pockets: 'Pockets. Everything fits.', gus: 'Gus. Do not wait up.', nina: 'Nina. You did not hear me.', rex: 'Rex. Try to keep up.', dana: 'Dana. Or somebody who looks like her.', baron: 'The Baron. I expect to be paid.', phil: 'Phil. I was never here.' };
const COP_VOICES = ['cop1', 'cop2', 'cop3'], AREAS = ['northwest corner', 'northeast corner', 'southwest corner', 'southeast corner', 'north side', 'south side', 'west side', 'east side', 'center'], WAYS = ['north', 'south', 'east', 'west'];
const copVoice = c => c.gum ? 'gum' : unitVoice(RADIO.unit(c)), unitVoice = u => u === 'Detective' ? 'gum' : COP_VOICES[(parseInt(u.replace(/\D/g, ''), 10) || 0) % 3];
const kidVoice = k => ['long', 'pony', 'bun', 'twin'].includes(k.look.hs) ? 'kid2' : 'kid1';
function folkVoice(C) { // from the clothes of the part they play, so the same person always sounds the same
  const L = C.look, man = !!(L.stache || L.tie || L.bare || L.vest || ['Dad', 'Grandpa', 'Boss'].includes(C.n)) && !L.dress, w = man ? false : !!(L.dress || ['long', 'bun', 'pony'].includes(L.hs) || ['Mum', 'Granny'].includes(C.n)), k = (WITNESS[C.n] || WITNESS._).kind;
  return (k === 'old' ? 'old' : k === 'young' ? 'young' : C.n.length % 2 ? 'grownB' : 'grownA') + (w ? 'F' : 'M');
}
const whereSay = a => a === 'center' ? 'Right in the middle!' : `The ${a}!`;
const radioParts = (t, v) => t.replace(/^[^:]+: /, '').split(/(\{\w\})/).map(s => s[0] === '{' ? String(v[s[1]]) : s.replace(/^[\s.,]+/, '').trim()).filter(s => /\w/.test(s)); // "Contact, {a}. Heading {h}." is put together from four clips, like a real relay
const VOX = {
  raw: {}, bufs: new Map(), near: null, rad: null, film: null, cries: [], meAt: -99, chaseAt: -99, susAt: -99, n: 0, shown: null, heard: [],
  vol: k => clamp((SAVE['vol' + k] ?? 70) / 100, 0, 1),
  me: () => 'me_' + SAVE.eq.char,
  has(v, t) { const D = VOX_DATA[v]; return !!(D && D.i[t]); },
  ms(v, t) { const D = VOX_DATA[v]; return D && D.i[t] ? D.i[t][2] : 0; },
  // ----- the files -----
  load(v) { // once per file, in the background. No file (opened from a folder, or offline): everything stays silent
    const D = VOX_DATA[v]; if (!D || location.protocol === 'file:') return Promise.resolve(null); return this.raw[v] || (this.raw[v] = fetch('audio/' + D.f).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => (D.ok = true, D.b = b)).catch(() => { setTimeout(() => { this.raw[v] = null; }, 20000); return null; }));
  },
  async warm(list) { for (const v of list) await this.load(v); }, // one after the other, so the game itself always comes first
  decode(b) { return new Promise((ok, no) => { const p = SFX.ac.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); }); },
  async clip(v, t) { // the sound of one line, without the silence an MP3 puts at both ends
    const key = v + '|' + t; let c = this.bufs.get(key); if (c) { this.bufs.delete(key); this.bufs.set(key, c); return c; } const D = VOX_DATA[v], I = D && D.i[t]; if (!I || !SFX.ac) return null; const raw = D.b || await this.load(v); if (!raw) return null;
    const b = await this.decode(raw.slice(I[0], I[0] + I[1])), d = b.getChannelData(0); let i = 0, j = d.length - 1; while (i < j && Math.abs(d[i]) < .006) i++; while (j > i && Math.abs(d[j]) < .004) j--; const at = Math.max(0, i / b.sampleRate - .008); c = { b, at, len: Math.min(b.duration - at, (j - i) / b.sampleRate + .03) };
    this.bufs.set(key, c); if (this.bufs.size > 60) this.bufs.delete(this.bufs.keys().next().value); return c;
  },
  // ----- the ways a voice can reach you -----
  wire() {
    const a = SFX.ac; if (this.ac === a) return a; this.ac = a; const G1 = v => { const g = a.createGain(); g.gain.value = v; return g; }, F = (t, f, q = .7) => { const b = a.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; }, chain = (...n) => { n.reduce((x, y) => (x.connect(y), y)); return n[0]; };
    this.out = G1(1); this.out.connect(master(a)); this.room = chain(F('highpass', 110), this.out); const sh = a.createWaveShaper(); sh.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 3.2) * .62);
    this.air = chain(F('highpass', 430), F('peaking', 1700, .9), sh, F('lowpass', 2900), this.out); this.phone = chain(F('highpass', 330), F('lowpass', 3400), this.out); this.cryOut = G1(1); chain(this.cryOut, F('lowpass', 5200), master(a)); return a;
  },
  put(c, out, t, v, rate = 1) { const a = this.ac, s = a.createBufferSource(), g = a.createGain(); s.buffer = c.b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); g.connect(out); s.kt = g; s.onended = SYN.off; s.start(t, c.at, c.len); return { s, g, end: t + c.len / rate }; },
  cut(p) { if (!p || !this.ac) return; const t = this.ac.currentTime; if (p.end > t) try { p.g.gain.setTargetAtTime(0, t, .025); p.s.stop(t + .15); } catch (e) { } },
  live0() { const a = SFX.ac; return !!a && a.state === 'running' && this.vol('Voice') > 0; },
  dist(x, y) { const p = G && G.p; return !p || x == null ? 1 : clamp(1.15 - dist(x, y, p.x, p.y) / 460, 0, 1) ** 1.4; }, // people further away than about two thirds of the screen are not heard
  async say(v, t, o = {}) { // somebody in the level. One voice at a time: a more important one cuts in, the others keep quiet
    if (!this.live0() || !this.has(v, t)) return false; const k = this.dist(o.x, o.y), pri = o.pri || 1; if (k < .05) return false; const now = SFX.ac.currentTime; if (this.near && this.near.end > now && this.near.pri >= pri) return false; const id = ++this.n, slot = { pri, end: now + .8 }; const old = this.near; this.near = slot; const c = await this.clip(v, t).catch(() => null);
    if (!c || this.near !== slot || SFX.ac.currentTime > now + (o.wait || .8)) { if (this.near === slot) this.near = null; return false; } this.wire(); this.cut(old); const s = this.put(c, o.out ? this[o.out] : this.room, SFX.ac.currentTime + (o.at || .01), (o.vol || 1) * k, o.rate || 1); Object.assign(slot, s); this.heard.push([v, t]); if (this.heard.length > 80) this.heard.shift(); return id;
  },
  mine(kind, chance = 1, pri = 1, at = 0) { // the thief you play
    if (!G || G.tut || Math.random() > chance || !this.live0()) return; const t = SFX.ac.currentTime; if (t - this.meAt < (pri > 1 ? 3 : 7)) return; this.meAt = t; const L = ME[kind].filter(l => l !== this.meWas), l = this.meWas = pick(L); this.say(this.me(), l, { pri, vol: .72, at });
  },
  radio(parts, cap) { // the relay: key down, a bed of static, the clips of the sentence, squelch. Gives back how long it takes, or 0 without clips
    const who = cap.split(':')[0], v = who === 'Dispatch' ? 'dispatch' : who === 'Control' ? 'control' : unitVoice(who); if (!this.live0() || !parts) return 0; const L = v === 'dispatch' || v === 'control' ? parts : [who, ...parts]; if (!L.every(t => this.has('r_' + v, t)) || !VOX_DATA['r_' + v].ok) return 0;
    const slot = this.rad = {}; Promise.all(L.map(t => this.clip('r_' + v, t))).then(C => {
      if (this.rad !== slot || HUD.paused || !C.every(Boolean)) return; const a = this.wire(), t0 = a.currentTime + .03; let t = t0 + .12; slot.p = C.map((c, i) => { const s = this.put(c, this.air, t, .95); t = s.end + (i === 0 && L.length > parts.length ? .1 : .03); return s; });
      SYN.hiss(a, this.air, t0, .1, 'bandpass', 2600, 1500, .3, .08, .9); SYN.play(a, this.air, 'tap', t0, .4, 2.4); SYN.hiss(a, this.air, t0 + .1, t - t0, 'bandpass', 1900, 1900, .016, .016, .5); SYN.hiss(a, this.air, t, .15, 'bandpass', 2300, 1700, .36, .16, .9); SYN.play(a, this.air, 'tap', t + .15, .4, 1.7); MUSIC.duck(t0, t - t0 + .1); this.heard.push(['r_' + v, cap]);
    }).catch(() => { }); return L.reduce((n, t) => n + this.ms('r_' + v, t) / 1000 + .05, .4);
  },
  call(C, n) { // a 911 call: the operator on the phone, the witness in the room
    const [who, txt] = C.L[n], op = who === '911', v = op ? 'dispatch' : C.f.vo; if (!v) return false; if (n !== 3) return this.say(v, txt, op ? { pri: 4, out: 'phone', vol: .6 } : { pri: 4, x: C.f.x, y: C.f.y }); const i = txt.indexOf('. '); this.say(v, txt.slice(0, i), { pri: 4, x: C.f.x, y: C.f.y }); const a = whereSay(mapPart(...C.at)); if (this.live0() && this.has(v, a)) this.clip(v, a).catch(() => { }); setTimeout(() => G && G.call === C && this.say(v, a, { pri: 5, x: C.f.x, y: C.f.y }), this.ms(v, txt.slice(0, i)) + 60);
  },
  scene(who, t) { // story and film scenes: always close to the microphone, and a new line ends the old one. Gives back the length in ms, or 0
    const v = who === 'you' ? this.me() : who; this.hush(); if (!this.live0() || !this.has(v, t)) return 0; const slot = this.film = {}, t0 = performance.now(); this.clip(v, t).then(c => { if (!c || this.film !== slot || performance.now() - t0 > 2500) return; this.wire(); slot.p = this.put(c, this.room, SFX.ac.currentTime + .02, 1); MUSIC.duck(SFX.ac.currentTime, c.len); this.heard.push([v, t]); }).catch(() => { }); return VOX_DATA[v].ok ? this.ms(v, t) : 0;
  },
  hush() { if (this.film) { this.cut(this.film.p); this.film = null; } },
  sub(who, t) { const n = performance.now(), nw = this.shown !== t || n - this.subAt > 1500; this.shown = t; this.subAt = n; if (nw) this.scene(who, t); }, // the subtitles are painted every frame, the line is said once
  quiet() { this.cut(this.near); this.near = null; if (this.rad && this.rad.p) for (const p of this.rad.p) this.cut(p); this.rad = null; for (const p of this.cries) this.cut(p); this.cries = []; },
  // ----- crying -----
  async cry(k) { // a few seconds of a child crying, further away it gets quieter, two at the same time at most
    const V = this.vol('Cry'), a = SFX.ac; if (!a || a.state !== 'running' || !V) return; const D = VOX_DATA.cry; if (!D) return; const v = kidVoice(k) === 'kid2' ? 'girl' : 'boy', L = Object.keys(D.i).filter(n => n.startsWith('cry ' + v) && n !== this.cryWas), n = this.cryWas = pick(L), c = await this.clip('cry', n).catch(() => null); if (!c || !G || !G.kids.includes(k)) return;
    this.wire(); const t = a.currentTime; this.cries = this.cries.filter(p => p.end > t); while (this.cries.length > 1) this.cut(this.cries.shift()); const p = this.put(c, this.cryOut, t + .3, 0, .97 + Math.random() * .06); p.k = k; p.g.gain.setValueAtTime(this.cryVol(p), t); this.cries.push(p); this.heard.push(['cry', n]);
  },
  async sample() { const L = Object.keys(VOX_DATA.cry ? VOX_DATA.cry.i : {}).filter(n => n.startsWith('cry')); if (!L.length || !SFX.ac) return; const c = await this.clip('cry', pick(L)).catch(() => null); if (!c) return; this.wire(); this.cut(this.demo); this.demo = this.put(c, this.cryOut, SFX.ac.currentTime + .02, .5); }, // for the slider in the settings
  cryVol(p) { return .5 * clamp(1.1 - dist(p.k.x, p.k.y, G.p.x, G.p.y) / 520, .12, 1); },
  stolen(k) { const v = kidVoice(k), t = pick(LINES.kidLost); if (Math.random() < .5) this.say(v, t, { pri: 2, x: k.x, y: k.y, vol: .8 }); else this.mine('take', .7, 1, .1); this.cry(k); },
  // ----- who has something new to say (20 times a second, from the music clock) -----
  live() {
    const a = SFX.ac; if (!a || a.state !== 'running') return; const now = a.currentTime; if (this.ac === a) { this.out.gain.setTargetAtTime(this.vol('Voice') * 1.25, now, .05); this.cryOut.gain.setTargetAtTime(this.vol('Cry'), now, .05); }
    if (this.warmed !== SAVE.eq.char) { this.warmed = SAVE.eq.char; this.warm(['music', 'cry', this.me(), 'kid1', 'kid2', ...COP_VOICES, 'r_dispatch', ...COP_VOICES.map(v => 'r_' + v), 'r_control', 'dispatch', 'boss', 'gum', 'r_gum', 'chair']); }
    if (!G || !running || G.over || HUD.paused) { if (this.was) { this.was = false; this.quiet(); } return; } if (!this.was || this.g !== G) { this.was = true; this.g = G; this.meAt = -99; this.hotWas = false; this.warm([...new Set((G.folk || []).map(f => f.vo))]); } if (G.intro) return;
    if (!this.g.vHi) { G.vHi = true; if (!G.mode) this.mine('start', .8, 1, .4); }
    const say = (e, v, pri) => { if (e.say && e.say !== e.said) { e.said = e.say; this.say(v, e.say.txt, { pri, x: e.x, y: e.y }); } }, hot = hunted();
    for (const c of G.cops) {
      if (c.enterDelay > 0) continue; say(c, copVoice(c), 2); if (c.state === c.stWas) continue; const from = c.stWas; c.stWas = c.state; if (c.decoy) continue;
      if (c.state === 'chase' && now - this.chaseAt > 5 && this.dist(c.x, c.y) > .2) { this.chaseAt = now; this.say(copVoice(c), pick(LINES.chase), { pri: 3, x: c.x, y: c.y, at: .25 }); } else if (c.state === 'sus' && from && now - this.susAt > 7) { this.susAt = now; this.say(copVoice(c), pick(LINES.sus), { pri: 1, x: c.x, y: c.y }); }
    }
    for (const k of G.kids) { if (k.tattle && !k.say && !k.toldV) { k.toldV = true; this.say(kidVoice(k), LINES.kidRun[0], { pri: 2, x: k.x, y: k.y }); } if (!hot || k.tattle || (G.swap && G.swap.k === k)) say(k, kidVoice(k), 2); }
    for (const f of G.folk || []) if (!hot || (f.wit && f.wit.act)) say(f, f.vo, 3);
    if (hot && !this.hotWas) this.mine('spot', .75, 2, .7); else if (!hot && this.hotWas) this.mine('clear', .8); this.hotWas = hot;
    this.cries = this.cries.filter(p => p.end > now); for (const p of this.cries) p.g.gain.setTargetAtTime(G.kids.includes(p.k) ? this.cryVol(p) : 0, now, .1);
  },
  // ----- what has to be recorded: [voice, words] -----
  list() {
    const O = [], add = (v, ...L) => { for (const t of L.flat(9)) if (!O.some(o => o[0] === v && o[1] === t)) O.push([v, t]); }, L = LINES, T = Object.values(RADIO_LINES).flat(), cops = [...COP_VOICES, 'gum'];
    for (const v of cops) add(v, Object.values(COP_LINES), L.chase, L.sus, L.swapSeen, L.sealed, L.ventSeen, L.drill, L.goFat, L.go, L.goToo, L.okFat, L.ok); add('gum', L.duel, L.duelHunt, L.duelSpot, L.gumHere, L.gumCell, L.arrest); add('cop1', L.cell);
    for (const v of ['kid1', 'kid2']) add(v, L.kidSaw, L.kidTell, L.kidCloth, L.kidRun, L.kidLost, TUG_SAY); add('boss', L.boss, L.bossGood);
    for (const c of CHARS) add('me_' + c.id, Object.values(ME), ME_PICK[c.id], L.caught);
    for (const ch of CHAPTERS) for (const [w, t] of [...ch.pre, ...ch.post]) if (w === 'you') for (const c of CHARS) add('me_' + c.id, t); else add(w, t);
    for (const m of MAPS) for (const C of FOLK[m.theme]) { const v = folkVoice(C), D = WITNESS[C.n] || WITNESS._; add(v, D.see, D.tell, TELL_COP[D.kind], m.name, AREAS.map(whereSay)); if (D.kind === 'young') add(v, Object.values(HELP_SAY)); }
    add('dispatch', CALL_SAY.hello, CALL_SAY.where, CALL_SAY.bye);
    for (const t of T) { const who = t.split(':')[0], vs = who === 'Dispatch' ? ['dispatch'] : who === 'Control' ? ['control'] : cops; for (const v of vs) { add('r_' + v, radioParts(t, {}).filter(s => s !== 'undefined')); for (const [k, W] of [['a', AREAS], ['h', WAYS], ['m', MAPS.map(m => m.name)], ['s', [...Object.values(HIDE_NAMES), 'hiding spot']], ['n', ['1', '2', '3', '4', '5']]]) if (t.includes(`{${k}}`)) add('r_' + v, W); } }
    for (let n = 2; n < 13; n++) for (const u of [`Unit ${n}`, `Post ${n}`]) add('r_' + unitVoice(u), u); add('r_gum', 'Detective'); return O;
  },
};
