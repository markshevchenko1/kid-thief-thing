// ===== POLICE RADIO + the pressure of being spotted =====
// The radio watches the level and calls out what really happens: one short caption line in #radio and a garbled voice (a buzz and some
// noise through moving filters, cut off by a squelch). One line at a time, about 4 seconds apart, and big news pushes small news aside.
// Silent in the tutorial. The caption also shows with the sound off. The radio only knows what the police know: the last place they saw you.
const RADIO_GAP = 4, RADIO_SHOW = 3.5, RADIO_FEAR = { spot: 3, call: 3, nine: 3, tip: 2, back: 3, came: 3, lost: 2, last: 2, level: 2, cam: 2, van: 2, kid: 2, vent: 2, k9: 2, search: 1, sealed: 1, noise: 1, dark: 1, clear: 1 }; // how important each call is
// {u} who talks, {a} part of the map, {h} which way you ran, {m} place, {s} the kind of hiding spot, {n} number. A line with something unknown in it is skipped.
const RADIO_LINES = {
  call: ['Dispatch: Robbery in progress, {m}.', 'Dispatch: All units, {m}. Masked suspect.', 'Dispatch: Silent alarm, {m}. Go now.', 'Dispatch: Theft reported, {m}. Respond.', 'Dispatch: One suspect, mask and gloves. {m}.', 'Dispatch: Cars to {m}. Suspect on site.', 'Dispatch: Caller reports a mask at {m}.'],
  spot: ['{u}: Eyes on suspect, {a}.', '{u}: Contact, {a}. Heading {h}.', '{u}: Suspect running, {a}.', '{u}: Contact, {a}. Moving in.', '{u}: There, {a}. Close in.', '{u}: Visual, {a}. Going {h}.', '{u}: Suspect in the open, {a}.', '{u}: In pursuit, {a}.'],
  lost: ['{u}: Lost visual.', '{u}: Lost suspect, last going {h}.', '{u}: No sign, {a}.', '{u}: Lost contact. Spread out.', '{u}: Suspect broke line of sight, {a}.', '{u}: Negative. Suspect is gone.', '{u}: Lost visual, {a}. Searching.'],
  last: ['Dispatch: Last seen {a}.', 'Dispatch: Last seen {a}, going {h}.', 'Dispatch: Check the {a}.', 'Dispatch: Start from the {a}.', 'Dispatch: Last contact {a}. Hold the exits.', 'Dispatch: Work the {a} first.', 'Dispatch: Suspect went {h} from the {a}.'],
  search: ['{u}: Checking the {s}.', '{u}: Something moved in the {s}.', '{u}: Looking at a {s}, {a}.', '{u}: Stand by. Checking a {s}.', '{u}: Hold on. The {s}.', '{u}: Going through the {s}, {a}.'],
  back: ['{u}: Requesting backup.', '{u}: Need another unit here.', '{u}: Send backup, {a}.', '{u}: One is not enough. Backup.', '{u}: Backup to the {a}.', '{u}: Requesting a second car.'],
  came: ['{u}: On scene.', '{u}: Backup is here. Going in.', '{u}: Arrived. Where is the suspect.', '{u}: Second car on site.', '{u}: We are inside.', '{u}: On scene. Sweeping in.', '{u}: Here. Taking the {a}.'],
  level: ['Dispatch: Alarm level {n}. Move faster.', 'Dispatch: Raising it to level {n}.', 'Dispatch: Level {n}. Stay sharp.', 'Dispatch: Now at alarm level {n}.', 'Dispatch: Level {n}. Nobody leaves.', 'Dispatch: Alarm level {n}. Check in.'],
  cam: ['Control: Camera {n}, movement, {a}.', 'Control: Suspect on camera {n}.', 'Control: Camera {n} has a mask, {a}.', 'Control: Someone on camera {n}. Go look.', 'Control: Check the {a}. Camera {n}.', 'Control: Camera {n} flagged, {a}.'],
  van: ['Dispatch: Van spotted, {a}.', 'Dispatch: Unmarked van, {a}. Engine on.', 'Dispatch: Van with no plates, {a}.', 'Dispatch: Possible getaway van, {a}.', 'Dispatch: Cover the {a}. There is a van.', 'Dispatch: Van waiting, {a}. Block it.'],
  kid: ['{u}: Witness points to the {a}.', '{u}: A kid saw it happen, {a}.', '{u}: Got a witness, {a}.', '{u}: Witness says {a}. Moving.', '{u}: Tip from a kid, {a}.', '{u}: Witness here. Suspect is close.'],
  tip: ['{u}: Witness points to the {a}.', '{u}: Somebody saw them, {a}.', '{u}: Got a description. Mask, gloves, {a}.', '{u}: Caller here says {a}. Moving.', '{u}: Good eyes. Checking the {a}.', '{u}: Witness with me. Suspect was at the {a}.'],
  nine: ['Dispatch: 911 caller reports a mask, {a}.', 'Dispatch: Got a 911 call from {m}. Unit rolling.', 'Dispatch: Caller saw them at the {a}.', 'Dispatch: 911 call. Robbery, {a}. Go.', 'Dispatch: Sending a car to the {a}.', 'Dispatch: Witness on the phone. {a}.'],
  vent: ['{u}: Suspect is in the vents.', '{u}: Suspect went into a vent, {a}.', '{u}: Vent, {a}. Sealing the other end.', '{u}: They are using the vents.', '{u}: In the ducts. Watch the grates.', '{u}: Vent is open, {a}.'],
  sealed: ['{u}: Vent sealed, {a}.', '{u}: That vent is shut.', '{u}: Taped off, {a}.', '{u}: Vent is closed for good.', '{u}: One way out less, {a}.', '{u}: Sealed the vent.'],
  k9: ['{u}: Dog has a scent, {a}.', '{u}: K9 is on a trail.', '{u}: Dog is pulling, {a}.', '{u}: Following the dog, {a}.', '{u}: Dog found something, {a}.', '{u}: K9 tracking, {a}.'],
  noise: ['{u}: What set that off. {a}.', '{u}: Noise, {a}. Checking.', '{u}: Alarm on the {a}. Going.', '{u}: Hear that. Over at the {a}.', '{u}: Something went off, {a}.', '{u}: Heading to the noise, {a}.'],
  dark: ['Control: We lost power.', 'Control: Lights are out. Cameras too.', '{u}: Can not see a thing.', '{u}: Power is out. Torches on.', 'Control: Main fuse is gone.', '{u}: Who cut the lights.'],
  clear: ['{u}: All clear. Back on patrol.', '{u}: Nothing here. Moving on.', 'Dispatch: No contact. Resume patrol.', '{u}: Area is quiet.', '{u}: Suspect is not here. Resuming.', 'Dispatch: Stand down. Keep watching.'],
};
function mapPart(x, y) { // a real part of the map, in the words a dispatcher would use
  const c = x / (MW * TILE), r = y / (MH * TILE), ns = r < .34 ? 'north' : r > .66 ? 'south' : '', ew = c < .34 ? 'west' : c > .66 ? 'east' : ''; return ns && ew ? `${ns}${ew} corner` : ns || ew ? `${ns || ew} side` : 'center';
}
const mapWay = (vx, vy) => Math.hypot(vx, vy) < 30 ? '' : Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'east' : 'west') : vy > 0 ? 'south' : 'north';
const RADIO = {
  g: null, now: 0, wt: 0, calls: 0, cur: null, q: null, said: -99, len: 0, big: 0, last: {}, aired: {}, s: null,
  reset() {
    this.g = G; this.now = this.wt = 0; this.cur = this.q = null; this.said = -99; this.len = this.big = 0; this.calls = 0; this.aired = {}; const A = G.alarm; this.hush();
    this.s = { police: G.policeIn, hot: false, hotT: 0, calm: 99, back: G.backupT >= 0, lv: A ? A.lv : 0, van: G.vanT >= 0, kid: G.stat.tattled, dog: '', prank: '', ever: false, lastT: 0, at: null, way: '', search: null, sealed: 0, crawl: null, gap: -99 };
  },
  hush() { const e = $('radio'); if (e.classList.contains('on')) e.classList.remove('on'); },
  unit(c) { // every officer keeps one call sign for the whole heist
    if (!c) return 'Unit 2'; if (!c.call) { const n = 2 + this.calls++ * 3 % 11; c.call = c.gum ? 'Detective' : c.type === 'police' ? `Unit ${n}` : `Post ${n}`; } return c.call;
  },
  say(kind, v = {}, wait = 0) { // put a call on the air. If something is already waiting, the more important one stays
    if (!G || G.tut) return false; if (this.g !== G) this.reset(); const big = RADIO_FEAR[kind] || 1; if ((this.q && this.q.big > big) || this.now - (this.aired[kind] ?? -99) < 9) return false; // and nobody says the same thing twice in a row
    this.q = { kind, big, v, at: this.now + wait, end: this.now + wait + (big > 2 ? 4.5 : big > 1 ? 3.6 : 2) }; return true;
  },
  line(kind, v) { // a line whose blanks can all be filled in, not one that was used lately
    const L = RADIO_LINES[kind], used = this.last[kind] || (this.last[kind] = []); let ok = L.filter(t => !(t.match(/\{(\w)\}/g) || []).some(k => k !== '{u}' && !v[k[1]])); const fresh = ok.filter(t => !used.includes(t)); if (fresh.length) ok = fresh; const t = pick(ok);
    used.push(t); if (used.length > 4) used.shift(); this.parts = radioParts(t, v); return t.replace(/\{(\w)\}/g, (_, k) => v[k] || (k === 'u' ? 'Unit 2' : ''));
  },
  put(cap, big, len) { this.said = this.now; this.big = big; this.cur = cap; this.len = len; setTxt($('radioT'), cap); $('radio').classList.add('on'); }, // the subtitle stays up as long as the voice
  free() { return this.now - this.said >= Math.max(RADIO_GAP, this.len + .5); },
  update(dt) {
    if (this.g !== G) this.reset(); if (G.tut) return; this.now += dt; if ((this.wt += dt) >= .1) { this.watch(this.wt); this.wt = 0; } // ten looks a second is plenty
    if (this.cur && this.now - this.said > Math.max(RADIO_SHOW, this.len)) { this.cur = null; this.hush(); }
    const q = this.q; if (!q || this.now < q.at) return; if (this.now > q.end) { this.q = null; return; }
    if (G.call && !G.call.done) return; // the dispatcher is on the phone
    if (!this.free() && !(q.big > 2 && this.big < 2)) return; // big news may cut off small talk, nothing else may
    this.q = null; this.aired[q.kind] = this.now; const L = this.line(q.kind, q.v), len = VOX.radio(this.parts, L); this.put(L, q.big, len); if (!len) this.voice(L);
  },
  watch(dt) { // compares the level with how it was a moment ago
    const S = this.s, p = G.p, cops = G.cops, near = f => { let b = null, bd = 1e9; for (const c of cops) if (!(c.enterDelay > 0) && !(c.stun > 0) && (!f || f(c))) { const d = dist(c.x, c.y, p.x, p.y); if (d < bd) { bd = d; b = c; } } return b; };
    const chaser = near(c => c.state === 'chase' && !c.decoy), here = () => ({ a: mapPart(S.at ? S.at[0] : p.x, S.at ? S.at[1] : p.y), h: S.way });
    if (G.hot) { S.at = [p.x, p.y]; S.way = mapWay(p.vx || 0, p.vy || 0) || S.way; } // the last place they really saw you
    if (G.policeIn && !S.police) { S.police = true; S.hot = true; S.ever = true; S.gap = this.now; this.say('call', { m: G.map.name }, .9); }
    if (G.hot) { S.hotT = 0; if (!S.hot) { S.hot = S.ever = true; if (this.now - S.gap > 7) { S.gap = this.now; this.say('spot', { u: this.unit(chaser || near()), ...here() }, .7); } } }
    else if (S.hot && !chaser && (S.hotT += dt) > .5) { S.hot = false; S.lastT = this.now + 4.6; this.say('lost', { u: this.unit(near(c => c.state !== 'patrol') || near()), ...here() }); }
    const busy = S.hot || G.backupT >= 0 || cops.some(c => c.state !== 'patrol' && c.state !== 'seal'); S.calm = busy ? 0 : S.calm + dt;
    if (S.lastT && this.now > S.lastT) { S.lastT = 0; if (!S.hot && busy) this.say('last', here()); }
    if (S.ever && S.calm > 7) { S.ever = false; this.say('clear', { u: this.unit(near()) }); }
    const b = cops.find(c => c.state === 'bsearch' && c.bT >= 0), h = b && b.bush; if (h && S.search !== b) this.say('search', { u: this.unit(b), s: HIDE_NAMES[h.kind] || 'hiding spot', a: mapPart(h.x, h.y) }); S.search = b || null;
    const back = G.backupT >= 0; if (back && !S.back) this.say('back', { u: this.unit(near(c => c.type === 'police') || near()), ...here() }, .5); else if (S.back && !back && !G.over) this.say('came', { u: this.unit(cops[cops.length - 1]), ...here() }, .5); S.back = back;
    if (G.alarm && G.alarm.lv > S.lv) this.say('level', { n: S.lv = G.alarm.lv }, .4);
    (G.cams || []).forEach((c, i) => { if (c.cd > (c.was || 0) + 1) { S.at = [p.x, p.y]; this.say('cam', { n: i + 1, a: mapPart(c.x, c.y) }, .4); } c.was = c.cd; });
    if (G.vanT >= 0 && !S.van && !vanHeld()) { S.van = true; this.say('van', { a: mapPart(G.van.x, G.van.y) }, 2.4); }
    if (G.stat.tattled > S.kid) { S.kid = G.stat.tattled; S.at = [p.x, p.y]; S.gap = this.now; this.say('kid', { u: this.unit(chaser), ...here() }, .6); }
    const D = G.dog, dg = D && !(D.wait > 0) ? D.state : ''; if (dg === 'track' && S.dog !== 'track') this.say('k9', { u: this.unit(D.h), a: mapPart(D.x, D.y) }, .3); S.dog = dg;
    const P = G.prank; if (P && P.st === 'on' && S.prank !== 'on') { const c = near(o => o.state === 'invest') || near(); if (P.D.k !== 'spill') this.say(P.D.k === 'dark' ? 'dark' : 'noise', { u: this.unit(c), a: mapPart(P.x, P.y) }, .8); } S.prank = P ? P.st : '';
    const C = p.crawl; if (C && C.seen && S.crawl !== C) this.say('vent', { u: this.unit(C.seen), a: mapPart(C.from[0], C.from[1]) }, .5); S.crawl = C && C.seen ? C : null;
    let n = 0; for (const v of G.vents) if (v.sealed) { n++; if (n > S.sealed && !v.told) { v.told = true; this.say('sealed', { u: this.unit(near(c => c.type === 'police') || near()), a: mapPart(...v.b) }); } } S.sealed = n;
  },
  voice(txt, pitch = 1) { // nobody can make out the words, but it has as many beats as the caption and its vowels move the filters
    const a = SFX.ac; if (!SAVE.snd || !VOX.vol('Voice') || !a || a.state !== 'running' || HUD.paused) return;
    try {
      const t0 = a.currentTime + .04, V = { a: [730, 1150], e: [520, 1800], i: [380, 2050], o: [560, 880], u: [430, 1050], y: [400, 1900] }, words = txt.split(' '), base = (92 + (words.join('').length * 37 + txt.charCodeAt(5) * 11) % 60) * pitch;
      const o = a.createOscillator(), n = a.createBufferSource(), ng = a.createGain(), env = a.createGain(), f1 = a.createBiquadFilter(), f2 = a.createBiquadFilter(), g2 = a.createGain(), hp = a.createBiquadFilter(), sh = a.createWaveShaper(), lp = a.createBiquadFilter(), out = a.createGain();
      o.type = 'sawtooth'; o.frequency.value = base; n.buffer = SYN.get(a, 'noise'); n.loop = true; ng.gain.value = .22; env.gain.value = 0; f1.type = f2.type = 'bandpass'; f1.Q.value = 5; f2.Q.value = 7; g2.gain.value = .8; hp.type = 'highpass'; hp.frequency.value = 480; lp.type = 'lowpass'; lp.frequency.value = 2700; lp.Q.value = 1.4; sh.curve = this.dirt || (this.dirt = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 7) * .5));
      o.connect(env); n.connect(ng); ng.connect(env); env.connect(f1); env.connect(f2); f2.connect(g2); f1.connect(hp); g2.connect(hp); hp.connect(sh); sh.connect(lp); lp.connect(out); out.connect(SFX.bus()); out.gain.value = .34;
      let t = t0 + .13, k = 0; const total = Math.min(26, txt.replace(/[^aeiouy0-9]/gi, '').length);
      for (const w of words) { for (const s of w.toLowerCase().match(/[aeiouy]+|\d/g) || ['e']) { if (k++ > 24) break; const F = V[s[0]] || V.i, d = .075 + Math.random() * .06, m = .88 + Math.random() * .24;
        f1.frequency.setTargetAtTime(F[0] * m, t, .014); f2.frequency.setTargetAtTime(F[1] * m, t, .014); o.frequency.setTargetAtTime(base * (1.16 - .3 * k / total + (Math.random() - .5) * .14), t, .02); env.gain.setTargetAtTime(Math.random() < .08 ? .12 : .9, t, .008); env.gain.setTargetAtTime(.1, t + d * .72, .012); t += d; }
        t += /[.:,]$/.test(w) ? .13 : .03; env.gain.setTargetAtTime(.02, t - .03, .01); }
      SYN.hiss(a, out, t0, .1, 'bandpass', 2600, 1500, .85, .2, .9); SYN.play(a, out, 'tap', t0, .8, 2.4); SYN.hiss(a, out, t0 + .1, t - t0, 'bandpass', 1900, 1900, .04, .04, .5); // key down, a bed of static
      SYN.hiss(a, out, t, .16, 'bandpass', 2300, 1700, 1.05, .5, .9); SYN.play(a, out, 'tap', t + .16, .9, 1.7); env.gain.setValueAtTime(0, t + .05); o.start(t0); n.start(t0, Math.random()); o.stop(t + .06); n.stop(t + .4); n.kt = out; n.onended = SYN.off; MUSIC.duck(t0, t - t0 + .15); // squelch tail and click
    } catch (e) { }
  },
};

// ----- being spotted: one short hard hit, then a steady weight at the edges of the screen as long as they are after you -----
// It only ever gets darker and brighter slowly (no strobing), and it changes nothing about how the police see or move.
const HEAT = {
  g: null, was: false, hit: 0, k: 0, x: 0, y: 0, rest: 0, edge: null,
  update(dt) {
    if (this.g !== G) { this.g = G; this.was = false; this.hit = this.k = this.rest = 0; } const p = G.p, on = !G.over && (G.alertT > 0 || G.hot); this.hit = Math.max(0, this.hit - dt); this.rest = Math.max(0, this.rest - dt);
    if (on && !this.was && !this.rest) { let c = null, bd = 1e9; for (const o of G.cops) { const d = dist(o.x, o.y, p.x, p.y); if (d < bd) { bd = d; c = o; } } const a = c ? Math.atan2(p.y - c.y, p.x - c.x) : 0; this.x = Math.cos(a); this.y = Math.sin(a); this.hit = .6; this.rest = 3; G.punch = Math.max(G.punch || 0, 1.5); SFX.alert(); }
    G.heat = on ? 1.5 : Math.max(0, (G.heat || 0) - dt); /* the calm chase screen (hunted() in game.js) stays a moment longer, so it never flickers */ this.was = on; const to = !on ? 0 : G.hot ? 1 : .55; this.k += (to - this.k) * Math.min(1, dt * (to > this.k ? 6 : 1.6));
  },
  kick() { if (!(this.hit > 0) || this.g !== G) return 0; const t = .6 - this.hit; return 15 * Math.exp(-t * 8) * Math.cos(t * 17); }, // the camera is knocked away from whoever saw you, and swings back once
  weight() { return this.g !== G || G.over || this.k < .02 ? 0 : this.k * (.36 + .05 * Math.sin(G.t * 2.7)); }, // how dark the edges are now. FX.paint puts them in the night layer, so a chase costs no extra full-screen picture
  pic() { if (!this.edge) { const v = this.edge = document.createElement('canvas'); v.width = v.height = 96; const c = v.getContext('2d'), g = c.createRadialGradient(48, 48, 25, 48, 48, 66); g.addColorStop(0, 'rgba(5,2,5,0)'); g.addColorStop(.45, 'rgba(6,2,5,.42)'); g.addColorStop(1, 'rgba(8,1,4,.96)'); c.fillStyle = g; c.fillRect(0, 0, 96, 96); } return this.edge; },
  draw() { // only the hit itself, over everything
    if (this.g !== G || G.over || !(this.hit > 0)) return; const q = this.hit / .6, h = Math.pow(q, 1.3); ctx.save(); ctx.globalAlpha = h; ctx.drawImage(this.pic(), 0, 0, VW, VH);
    { const b = VH * .075 * (1 - Math.pow(1 - Math.min(1, q * 1.15), 3)) * Math.min(1, (1 - q) * 14 + .4); ctx.globalAlpha = 1; ctx.fillStyle = '#050508'; ctx.fillRect(0, 0, VW, b); ctx.fillRect(0, VH - b, VW, b); ctx.globalAlpha = h; ctx.fillStyle = TAG_RED; ctx.fillRect(0, b, VW, 2); ctx.fillRect(0, VH - b - 2, VW, 2); } // the picture is squeezed for half a second
    ctx.restore();
  },
};
