// ===== SAVE =====
const ICO = {retry: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>', map: '<svg viewBox="0 0 24 24"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>', home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>', play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>', shop: '<svg viewBox="0 0 24 24"><path d="M4 8h16l-1.5 12h-13z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>'};
const SKEY = 'kidthief_save_v1';
let SLOT = 1; try { SLOT = +localStorage.getItem('kidthief_slot') || 1; } catch (e) { }
const slotKey = n => n === 1 ? SKEY : SKEY + '_slot' + n;
function readSlot(n) { try { return JSON.parse(localStorage.getItem(slotKey(n)) || 'null'); } catch (e) { return null; } }
const DEF_SAVE = () => ({ candy: 0, chars: ['sam'], cry: ['classic'], eq: { char: 'sam', cry: 'classic' }, up: { speed: 0, reach: 0, reward: 0, stealth: 0, hide: 0, cd: 0 }, clears: {}, snd: true, volMusic: 60, volVoice: 80, volCry: 45, volSfx: 80, vault: {}, skins: ['classic'], eqSkins: ['classic'], introStyle: 'plan', fx: false, abBtn: null, abNote: true });
let SAVE = DEF_SAVE();
function oldSound(s) { // saves from before the sliders had switches: somebody who had the sound off keeps it off
  if (!s || s.volMusic !== undefined) return; SAVE.volMusic = s.music === false || (s.music === undefined && s.snd === false) ? 0 : { low: 30, high: 100 }[s.musicVol] || 60; if (s.snd === false) SAVE.volVoice = SAVE.volCry = SAVE.volSfx = 0;
}
function loadSave(hot) {
  if (hot && hot.slot) SLOT = hot.slot;
  let s = readSlot(SLOT);
  if (!s && hot && hot.save && (hot.slot || 1) === SLOT) s = hot.save;
  SAVE = DEF_SAVE();
  if (s) { const d = DEF_SAVE(); SAVE = Object.assign(d, s); SAVE.up = Object.assign(d.up, s.up || {}); SAVE.eq = Object.assign(d.eq, s.eq || {}); }
  oldSound(s);
  if (!SAVE.introPicked) SAVE.introStyle = 'plan';
}
function persist() { try { localStorage.setItem(slotKey(SLOT), JSON.stringify(SAVE)); localStorage.setItem('kidthief_slot', SLOT); } catch (e) { } UI.wallet(); }
const clearsOf = id => SAVE.clears[id] || [false, false, false];
const mapUnlocked = i => i === 0 || clearsOf(MAPS[i - 1].id).every(Boolean);
const diffUnlocked = (i, d) => mapUnlocked(i) && (d === 0 || clearsOf(MAPS[i].id)[d - 1]);

// ===== SOUND =====
// Dull, close, real-world sounds. `sound` plays one of the recordings SYN makes (music.js), `tone` is a plain electronic note behind a
// muffler, and everything goes through one bus into the same limiter as the music.
const SFX = {
  ac: null, near: 0, hitAt: -9, beat: 0, wail: null,
  init() { if (!this.ac) { try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } try { this.ac && this.ac.resume(); } catch (e) { } },
  bus() { const a = this.ac; if (this.busOf !== a) { this.busOf = a; const g = this.out = a.createGain(), f = a.createBiquadFilter(), lo = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 8800; f.Q.value = .5; lo.type = 'lowshelf'; lo.frequency.value = 130; lo.gain.value = -5; g.connect(f); f.connect(lo); lo.connect(master(a)); this.level(); } return this.out; },
  level() { if (this.out) this.out.gain.setTargetAtTime(1.2 * (SAVE.volSfx ?? 80) / 100, this.ac.currentTime, .03); },
  sound(n, v = .4, rate = 1, delay = 0, dur = 0) { if (!SAVE.snd || !this.ac) return; try { SYN.play(this.ac, this.bus(), n, this.ac.currentTime + delay, v, rate, dur); } catch (e) { } },
  sweep(type, f1, f2, d, v1, v2, delay = 0, q = 1) { if (!SAVE.snd || !this.ac) return; try { SYN.hiss(this.ac, this.bus(), this.ac.currentTime + delay, d, type, f1, f2, v1, v2, q); } catch (e) { } },
  tone(f, d, type = 'square', v = .07, slide = 0, delay = 0) {
    if (!SAVE.snd || !this.ac) return; try {
      const a = this.ac, t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain(), m = a.createBiquadFilter(), hard = type === 'square' || type === 'sawtooth';
      o.type = hard ? 'sawtooth' : type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.linearRampToValueAtTime(Math.max(40, f + slide), t + d); m.type = 'lowpass'; m.frequency.value = hard ? Math.min(1500, 260 + f * 1.3) : 2400;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * (hard ? 1.2 : .8), t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + Math.max(.02, d)); g.gain.linearRampToValueAtTime(0, t + d + .015); o.connect(m); m.connect(g); g.connect(this.bus()); o.kt = g; o.onended = SYN.off; o.start(t); o.stop(t + d + .02);
    } catch (e) { }
  },
  noise(d, v = .08, delay = 0) { this.sweep('bandpass', 1500, 700, d, v * 2, v * .1, delay, .6); },
  click() { this.sound('tap', .4, .9 + Math.random() * .2); },
  steal() { this.sound('cloth', .42, 1.1); this.sound('paper', .4, 1, .05); this.sound('thud', .34, 1.3, .02); },
  alert() { // one heavy hit, then something tight and rising under it
    if (!SAVE.snd || !this.ac) return; const a = this.ac, t = a.currentTime; if (t - this.hitAt < 1.5) return; this.hitAt = t; this.sound('boom', .85); this.sound('slam', .42, .8); this.sound('crash', .2, .8); this.sound('stab', .3, .5, .01); this.sweep('bandpass', 240, 3600, 1.7, .006, .1, .1, 1.2);
    try { const f = a.createBiquadFilter(), g = a.createGain(); f.type = 'lowpass'; f.Q.value = 4; f.frequency.setValueAtTime(220, t); f.frequency.exponentialRampToValueAtTime(1900, t + 1.8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075, t + 1.7); g.gain.linearRampToValueAtTime(0, t + 1.85); f.connect(g); g.connect(this.bus()); for (const m of [40, 41, 46]) { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz(m), t); o.frequency.exponentialRampToValueAtTime(hz(m + 3), t + 1.8); o.connect(f); o.start(t); o.stop(t + 1.9); if (m === 40) { o.kt = g; o.onended = SYN.off; } } } catch (e) { }
  },
  siren() { if (this.ac) this.near = this.ac.currentTime + 4.5; }, // pulls up close, then stays out in the street as long as they are after you (see live)
  rustle() { for (let i = 0; i < 3; i++) this.sound('cloth', .32 - i * .07, .8 + Math.random() * .4, i * .09); },
  alarm() { this.sound('cloth', .6, .75); this.sound('paper', .4, .8, .04); this.sound('thud', .6, .9); this.sound('stab', .3, .6, .05); },
  ability() { this.sweep('bandpass', 300, 1900, .16, .03, .16); this.sweep('bandpass', 1900, 260, .3, .16, .004, .16); this.sound('thud', .35, .8, .1); },
  bark() { this.sound('bark', .5); this.sound('bark', .44, 1.06, .21); },
  sniff() { for (const d of [0, .15, .29]) this.sweep('bandpass', 1300, 2100, .08, .2, .05, d, 1.4); },
  slip() { this.sound('cloth', .36, .8); this.sound('thud', .5, .95, .09); },
  horn() { this.sound('engine', .4, .95); this.sound('thud', .3, .7, .1); }, // the van: only its engine, muffled
  busted() { for (let i = 0; i < 7; i++) this.sound('clank', .05 + i * .012, 1.5 + (i % 2) * .2, i * .045, .09); this.sound('slam', .95, .9, .34); this.sound('boom', .5, .9, .34); this.sound('clank', .16, .62, .74); },
  win() { [[[0, 7, 12], 0, .17, .26], [[3, 10, 15], .21, .17, .26], [[5, 12, 17, 21], .42, 0, .28]].forEach(([c, d, len, v]) => c.forEach((n, i) => this.sound('brass', v * (1 - i * .13), semi(n), d + i * .006, len))); this.sound('pulse', .55, 1, .42); },
  buy() { this.sound('count', .5); },
  // ----- things in the building -----
  go() { this.sound('boom', .3, .85); this.sound('thud', .3); }, vent() { this.sound('clank', .24, .55); this.sound('thud', .34, 1.1, .02); this.sweep('bandpass', 900, 400, .24, .05, .003, .03); }, creak() { this.sound('clank', .1, 1.5 + Math.random() * .8, 0, .07); },
  clunk() { this.sound('clank', .22, .45, 0, .3); this.sound('thud', .45); }, tape() { this.sweep('bandpass', 1500, 3400, .11, .24, .08, 0, 2); }, splash() { this.sweep('lowpass', 2600, 260, .55, .22, .004); this.sound('thud', .3, .8); }, note() { this.sound('paper', .55, .9); this.sound('cloth', .16, 1.4); },
  dial() { this.sound('tap', .5, 2.1); }, beep() { this.tone(1180, .06, 'sine', .2); }, camera() { this.beep(); this.tone(1180, .1, 'sine', .2, 0, .11); this.sound('clank', .16, .6, .02, .25); }, gasp() { this.sweep('bandpass', 900, 1900, .16, .1, .14, 0, 1.6); },
  klaxon() { for (const d of [0, .42]) { this.tone(233, .32, 'sawtooth', .1, -6, d); this.tone(196, .32, 'sawtooth', .08, -5, d); } this.sound('boom', .3, 1, 0); }, power() { this.sound('slam', .5, .6); this.tone(118, .8, 'sawtooth', .12, -76); this.sweep('bandpass', 3200, 300, .3, .1, .004); },
  ring(k, hi) { if (k === 'horn') { this.tone(hi ? 392 : 330, .24, 'sawtooth', .09); this.sweep('bandpass', 900, 900, .2, .012, .008); } else if (k === 'bell') { this.sound('clank', .15, hi ? 2.3 : 2.1, 0, .22); } else { this.tone(hi ? 940 : 720, .23, 'sawtooth', .08); } },
  // ----- sounds that last, looked at 20 times a second (from the music clock) -----
  street(t) { // two cars at different distances: a rising and falling wail each, through a wall and a street echo
    const a = this.ac, g = a.createGain(), w = a.createBiquadFilter(), d = a.createDelay(.5), e = a.createGain(), src = []; g.gain.value = 0; w.type = 'lowpass'; w.frequency.value = 1500; w.Q.value = .4; d.delayTime.value = .21; e.gain.value = .45; w.connect(g); w.connect(d); d.connect(e); e.connect(g); g.connect(this.bus());
    for (const [f, sweep, rate, v] of [[905, 345, .235, 1], [790, 300, .31, .42]]) { const o = a.createOscillator(), l = a.createOscillator(), k = a.createGain(), b = a.createBiquadFilter(), q = a.createGain(); o.type = 'sawtooth'; o.frequency.value = f; l.type = 'triangle'; l.frequency.value = rate; k.gain.value = sweep; b.type = 'bandpass'; b.frequency.value = 950; b.Q.value = .9; q.gain.value = v; l.connect(k); k.connect(o.frequency); o.connect(b); b.connect(q); q.connect(w); o.start(t); l.start(t); src.push(o, l); }
    return { g, src, v: 0, off: 0 };
  },
  dread() { // 0 to 1: somebody close is getting suspicious, and nobody has you yet
    if (G.intro) return 0; const p = G.p; let k = 0; for (const c of G.cops) { if (c.stun > 0 || c.enterDelay > 0 || c.decoy || c.state === 'chase' || c.state === 'seal' || (c.state === 'patrol' && c.sus < .05)) continue; const d = dist(c.x, c.y, p.x, p.y); if (d < 230) k = Math.max(k, (1 - d / 230) * .75 + c.sus * .4 + (c.state === 'bsearch' ? .3 : 0)); }
    const D = G.dog; if (D && D.state === 'track') { const d = dist(D.x, D.y, p.x, p.y); if (d < 200) k = Math.max(k, 1 - d / 200); } return Math.min(1, k);
  },
  live() {
    const a = this.ac; if (!a || a.state !== 'running') return; const now = a.currentTime, on = SAVE.snd && G && running && !HUD.paused && !G.over, chase = on && MUSIC.want() === 'chase', v = !on ? 0 : now < this.near ? .13 : chase && G.policeIn ? .05 : 0;
    if (v && !this.wail) this.wail = this.street(now); const W = this.wail;
    if (W) { if (v !== W.v) { W.g.gain.setTargetAtTime(v, now, !on ? .12 : v > W.v ? .35 : 1.1); W.v = v; } if (v) W.off = now + 6; else if (now > W.off) { for (const s of W.src) s.stop(); W.g.disconnect(); this.wail = null; } }
    RAIN.live(a, now, on); RUMBLE.live(a, now, on);
    const k = on && !chase ? this.dread() : 0; if (k > .12 && now >= this.beat) { this.sound('heart', .2 + .42 * k, 1 + .12 * k); this.beat = now + 1.04 - .52 * k; }
  },
};

// ===== MONEY =====
// The save file still counts in "candy" (SAVE.candy). On screen every amount is shown as cash: 1 candy = $100. Always go through money().
const money = n => '$' + Math.round(n * 100).toLocaleString('en-US');

// ===== HUD =====
const $ = id => document.getElementById(id);
function applyAbBtn() {
  const b = $('bAbil'), L = SAVE.abBtn; if (!b) return;
  if (!L) { b.classList.remove('free'); b.style.cssText = ''; return; }
  const s = L.s || 84, x = clamp(L.x * innerWidth, s / 2, innerWidth - s / 2), y = clamp(L.y * innerHeight, s / 2, innerHeight - s / 2);
  b.classList.add('free'); b.style.width = b.style.height = s + 'px'; b.style.left = (x - s / 2) + 'px'; b.style.top = (y - s / 2) + 'px';
  if (!L.x && L.x !== 0) { b.classList.remove('free'); b.style.left = b.style.top = ''; }
}
addEventListener('resize', () => applyAbBtn());
// ===== MINI-MAP: size from settings, tap it to open a big map (tap again to close) =====
const MINI_W = { small: 110, medium: 150, large: 210 };
function applyMini(big) {
  const m = $('mini'); if (!m) return; if (big != null) m.classList.toggle('big', big);
  const isBig = m.classList.contains('big'), w = isBig ? Math.min(innerWidth * .86, (innerHeight - 120) * (MW / MH)) : (MINI_W[SAVE.mini] || MINI_W.medium);
  const D = Math.min(devicePixelRatio || 1, 2), cw = Math.round(w * D), ch = Math.round(cw * MH / MW);
  m.style.width = w + 'px'; if (m.width !== cw) { m.width = cw; m.height = ch; }
}
addEventListener('resize', () => applyMini());
$('mini').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); applyMini(!$('mini').classList.contains('big')); SFX.click(); });
const HUD = {
  paused: false, bT: 0, hintGone: false,
  start() {
    show(null); $('hud').classList.add('on'); this.paused = false; running = true; this.bT = 0; this.wasSp = false; $('banner').className = ''; this.spot();
    $('hMap').textContent = G.map.name; $('hDiff').textContent = G.tut ? 'Training run' : G.mode ? MODE_BY[G.mode.id].name + ' · ' + DIFFS[G.diff] : G.run === 'night' ? 'NIGHTMARE · ' + NIGHTS[G.mi].n : threat() + ' · ' + G.map.sub;
    $('coach').classList.toggle('on', !!G.tut); $('hint').style.display = G.tut ? 'none' : ''; if (G.tut) this.coach();
    $('abName').textContent = G.ch.abil.name; drawAbIcon($('abIcon'), G.ch.abil.id); drawAbIcon($('abNoteI'), G.ch.abil.id); applyAbBtn(); applyMini(false); this.abWas = 0;
    this.hintGone = false; $('hint').style.opacity = 1; setTimeout(() => this.hideHint(), 6000);
    this.tick(0);
  },
  bump() { flashBg($('hCandy'), '#ebe5d8', 450); },
  coach() { if (!G || !G.tut) return; const s = G.tut.step, e = $('coach'); e.classList.toggle('danger', !!(G.tut.msg === TUT_VAN_HOT || (TUT_STEPS[s].danger && !G.tut.msg))); e.innerHTML = `<small>STEP ${s + 1} / ${TUT_STEPS.length}</small>${G.tut.msg || TUT_STEPS[s].say}<div class="dots">${TUT_STEPS.map((_, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div>`; e.animate([{ opacity: .2, transform: 'translateX(-52%)' }, { opacity: 1, transform: 'translateX(-50%)' }], { duration: 200, easing: 'ease-out' }); },
  abReadyNote() {
    if (SAVE.abNote === false) return;
    const b = $('bAbil'); b.classList.remove('ready'); void b.offsetWidth; b.classList.add('ready');
    if (G.alertT > 0 || G.hot) return; const n = $('abNote'); n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); SFX.tone(660, .08, 'triangle', .06); setTimeout(() => SFX.tone(990, .12, 'triangle', .06), 80);
  },
  hideHint() { if (this.hintGone) return; this.hintGone = true; $('hint').style.opacity = 0; },
  banner(txt, dur = 2, yel = false) { const b = $('banner'), [m, sub] = String(txt).split('|'), esc = x => x.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]); b.innerHTML = b._h = `<b>${esc(m)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`; b.className = 'on' + (yel ? ' yel' : ''); this.bT = dur; this.msg = m; if (G && G.over) this.spot(); },
  // SPOTTED has its own sign that nothing can cover or replace. While it is up, every other message becomes its small line.
  spot() {
    const e = $('spot'), on = !!G && G.alertT > 0 && !G.over; if (this.spOn !== on) { this.spOn = on; e.className = on ? 'on' : ''; if (on) $('banner').className = ''; }
    if (!on) return; const n = Math.ceil(G.alertT), sub = this.bT > 0 && this.msg ? this.msg : G.vanT > 0 ? `lose them · van waits ${Math.ceil(G.vanT)}` : '', key = n + sub;
    if (this.spK !== key) { this.spK = key; $('spN').textContent = n; $('spS').textContent = sub; } setSty($('spB'), 'transform', `scaleX(${Math.min(1, Math.round(G.alertT * 10) / 50)})`);
  },
  tick(dt) {
    const H = $('hud'); setCls(H, 'on' + (hunted() ? ' hot' : '')); setSty(H, 'opacity', G.intro ? '0' : '1'); setSty(H, 'pointerEvents', G.intro ? 'none' : '');
    setTxt($('hCount'), `${G.stolen}/${G.total}`); vaultHud(); alarmHud(); prankHud(); lootHud(dt); callHud(); askHud();
    if (this.abWas > 0 && G.abCd <= 0 && !G.over) this.abReadyNote(); this.abWas = G.abCd;
    const cd = G.abCd / (G.ch.abil.cd * G.mods.cd); setSty($('abCd'), '--p', Math.round(cd * 100) + '%'); setTxt($('abT'), G.abCd > 0 ? Math.ceil(G.abCd) : '');
    const nh = !G.p.hidden && nearHide(); const hb = $('bHide');
    if (G.p.hidden) { setTxt(hb, 'EXIT'); setCls(hb, 'on'); } else if (nh) { setTxt(hb, 'HIDE'); setCls(hb, 'on'); } else setCls(hb, '');
    const sb = $('bSwap'); if (G.swap) { setHtm(sb, 'STOP<small>changing</small>'); setCls(sb, 'on busy'); } else if ((!G.tut || G.tut.step >= TUT_SWAP) && !hunted() && swapKid()) { setHtm(sb, 'DISGUISE<small>5 seconds</small>'); setCls(sb, 'on'); } else setCls(sb, '');
    const b = $('banner'), setB = h => { if (b._h !== h) { b._h = h; b.innerHTML = h; } };
    if (G.alertT > 0 && !G.over) { this.bT = Math.max(0, this.bT - dt); setCls(b, ''); this.wasSp = true; }
    else if (this.wasSp && !G.over) { this.wasSp = false; this.bT = 0; setCls(b, ''); }
    else if (this.bT > 0) { this.bT -= dt; if (this.bT <= 0) setCls(b, ''); }
    else if (G.vanT > 0 && G.hot) { setCls(b, 'on'); setSty(b, 'animation', 'none'); setB(G.tut ? '<b>LOSE THE OFFICER</b><small>van locked</small>' : `<b>LOSE THE POLICE</b><small>van locked · ${Math.ceil(G.vanT)} seconds left</small>`); }
    else if (G.vanT > 0) { setCls(b, 'on yel'); setSty(b, 'animation', 'none'); setB(G.tut ? '<b>THE VAN IS OPEN</b>' : `<b>VAN LEAVES IN ${Math.ceil(G.vanT)}</b>`); }
    else if (G.backupT >= 0 && !hunted()) { setCls(b, 'on'); setSty(b, 'animation', 'none'); setB(`<b>BACKUP INBOUND</b><small>arrives in ${Math.ceil(G.backupT)}</small>`); }
    else setCls(b, '');
    if (this.bT > 0) setSty(b, 'animation', '');
    storyTick();
  },
  pause() { if (!G || G.over) return; this.paused = true; $('pause').classList.add('on'); },
  resume() { this.paused = false; $('pause').classList.remove('on'); last = performance.now(); },
  stop() { running = false; $('hud').classList.remove('on'); setCls($('call'), ''); $('objFail').classList.remove('on'); },
};
$('hPause').onclick = () => HUD.pause();
$('bAbil').onclick = () => { SFX.init(); useAbility(); };
$('bSwap').onclick = () => { if (!G) return; if (G.swap) G.swap = null; else startSwap(); };
$('bHide').onclick = () => { if (!G) return; if (G.p.hidden) exitHide(); else goHide(nearHide()); };
$('bAnswer').onclick = () => answerRadio();
$('bPrank').onclick = () => { if (G) usePrank(); };
$('pRes').onclick = () => HUD.resume();
$('pRe').onclick = () => { HUD.resume(); HUD.stop(); if (G.tut) startLevel(-1, 0); else startLevel(G.mi, G.diff, G.entry); };
$('pQuit').onclick = () => { HUD.resume(); HUD.stop(); G = null; UI.go('menu'); };

// ability icons: bone-white line drawings, so they read on a dark button at any size
function drawAbIcon(cv, id) {
  const c = cv.getContext('2d'), W = cv.width; c.clearRect(0, 0, W, W); c.save(); c.translate(W / 2, W / 2); c.scale(W / 52, W / 52); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#ebe5d8'; c.lineWidth = 2.6;
  const S = (d, fill) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill === true ? '#ebe5d83a' : fill; c.fill(p); } if (fill !== '#ebe5d8') c.stroke(p); };
  switch (id) {
    case 'dash': for (let i = 0; i < 3; i++) { c.globalAlpha = .35 + i * .325; S(`M${-13 + i * 9}-12L${-2 + i * 9} 0L${-13 + i * 9} 12`); } break;
    case 'turbo': S('M5-19L-11 3H-1L-5 19L12-4H2Z', '#ebe5d8'); break;
    case 'gum': S('M-17 13C-17 8-8 6 0 6C8 6 17 8 17 13C17 17 8 18 0 18C-8 18-17 17-17 13Z', true); S('M-9 7C-7 0-8-4-9-9M1 6C2-1 1-5 1-9M10 7C8 0 10-4 11-9'); S('M-15-9H15C15-15 9-17 3-17L-4-18L-15-18Z', true); break;
    case 'peel': S('M-3-15C2-17 5-15 5-11C6-4 12 4 18 8C10 11 3 8 0 2C-2 9-10 13-18 11C-10 6-5-2-4-9C-5-11-5-14-3-15Z', true); S('M0 2C-1 9 1 14 5 17C8 14 7 9 6 7'); break;
    case 'smoke': S('M-13 14C-21 14-21 3-13 3C-14-6-3-9 1-3C6-9 17-4 14 4C21 5 20 14 13 14Z', true); S('M-6-13C-3-17 3-17 5-13M-12 19H12'); break;
    case 'vanish': S('M-18 0C-9-12 9-12 18 0C9 12-9 12-18 0Z'); S('M0-5A5 5 0 1 0 0 5A5 5 0 1 0 0-5Z', '#ebe5d8'); S('M-14 14L14-14'); break;
    case 'decoy': S('M8-14A5.5 5.5 0 1 0 8-3A5.5 5.5 0 1 0 8-14ZM-3 16C-3 5 0 1 8 1C16 1 19 5 19 16Z', '#ebe5d8'); c.setLineDash([3.5, 4]); S('M-9-14A5.5 5.5 0 1 0-9-3M-7 1C-16 1-19 6-19 16H-8'); c.setLineDash([]); break;
    case 'bomb': S('M-9-4L-15-11L-8-10L-6-16L-2-9M9 6L16 11L9 12L8 18L3 11', true); S('M0-7A8.5 8.5 0 1 0 0 10A8.5 8.5 0 1 0 0-7Z', true); S('M-4-2C0 0 2 3 3 7M12-9L17-14M14-3L20-4M7-13L9-19'); break;
    case 'blackout': S('M-9-10A14 14 0 1 0 9-10M0-17V-1'); break;
  }
  c.restore();
}

// ===== SCREENS =====
function show(id) { for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id); }
const UI = {
  cur: 'menu',
  go(id) { wipe(() => this.goNow(id)); },
  goNow(id) {
    FX.show(false);
    SFX.click();
    if (id === 'thieves' || id === 'upgrades' || id === 'cry') { this.shopTab = id; id = 'shop'; }
    this.cur = id; show(id); $('hud').classList.remove('on');
    if (id === 'saves') this.renderSaves();
    if (id === 'settings') this.renderSettings();
    if (id === 'sel' || id === 'menu' || id === 'modes' || id === 'story') { STORY_ON = null; MODE_ON = null; RUN_ON = null; }
    if (id === 'modes') renderModes();
    if (id === 'story') renderStory();
    if (id === 'sel') this.renderMaps(); if (id === 'shop') this.renderShop(); this.wallet();
  },
  wallet() { for (const e of document.querySelectorAll('.wv')) e.textContent = money(SAVE.candy); const ch = CHARS.find(c => c.id === SAVE.eq.char) || CHARS[0]; $('mwho').innerHTML = `<b>${ch.name}</b><i style="font-style:normal">${maskName(ch)}</i>`; },
  renderSettings() {
    const tab = this.setTab === 'music' ? 'sound' : this.setTab || 'sound', on = (v, x) => v === x ? 'yel' : '';
    const TABS = [['sound', 'SOUND'], ['controls', 'CONTROLS'], ['gameplay', 'GAMEPLAY'], ['graphics', 'GRAPHICS']];
    const row = (title, desc, btns) => `<div class="srow"><div class="stx"><h3>${title}</h3>${desc ? `<p>${desc}</p>` : ''}</div><div class="sb">${btns}</div></div>`;
    const tick = (key, v) => `<button class="tick ${v ? 'on' : ''}" role="checkbox" aria-checked="${v}" data-tick="${key}"><i></i><span>${v ? 'ON' : 'OFF'}</span></button>`;
    const slide = (key, title, desc) => row(title, desc, `<label class="vol"><input type="range" id="${key}" min="0" max="100" step="5" value="${SAVE[key]}" aria-label="${title}" style="--v:${SAVE[key]}%"><output for="${key}">${SAVE[key] ? SAVE[key] + '%' : 'OFF'}</output></label>`);
    const intro = SAVE.introStyle || 'plan', mini = SAVE.mini || 'medium';
    const body = {
      sound: slide('volMusic', 'MUSIC', 'Low and quiet until someone notices you.') + slide('volVoice', 'VOICE LINES', 'The crew, the police, the radio, everybody who talks.')
        + slide('volCry', 'CRYING KIDS', 'What you hear when you take a candy.') + slide('volSfx', 'SOUND EFFECTS', 'Sirens, doors, footsteps, the van.'),
      controls: row('ABILITY BUTTON', `Move it and change its size.${SAVE.abBtn ? ' Your own layout is on.' : ''}`, `<button class="btn yel" id="abEditGo">EDIT LAYOUT</button><button class="btn" id="abResetGo">RESET</button>`)
        + row('MINI-MAP SIZE', 'The map in the corner. Tap it during a job to open it full size.', ['small', 'medium', 'large'].map(k => `<button class="btn ${on(mini, k)}" data-mini="${k}">${k.toUpperCase()}</button>`).join('')),
      gameplay: row('LEVEL INTRO', 'How each job starts.', [['plan', 'BLUEPRINT'], ['vs', 'COUNTDOWN'], ['walk', 'WALK-IN'], ['none', 'NONE']].map(([k, l]) => `<button class="btn ${on(intro, k)}" data-intro="${k}">${l}</button>`).join(''))
        + row('GETAWAY REPLAY', 'After a clean job, a fast replay of your route before the payout.', `<button class="btn ${on(SAVE.replay !== false, true)}" data-rep="1">ON</button><button class="btn ${on(SAVE.replay !== false, false)}" data-rep="0">OFF</button>`)
        + row('ABILITY READY MESSAGE', 'A short sign and a tone when your ability is back.', `<button class="btn ${on(SAVE.abNote !== false, true)}" data-abn="1">ON</button><button class="btn ${on(SAVE.abNote !== false, false)}" data-abn="0">OFF</button>`),
      graphics: row('SHADERS', SHADE.dead ? 'This device cannot run them, so you see the plain lighting.' : SAVE.shaderCut ? `The game was too slow, so this went down to ${SHADE.level().toUpperCase()}. Tap a level to change it back.` : 'Real shadows, reflections, mist and light beams. High looks best, low runs smoothest, off is the plain lighting.', SHADERS.map(k => `<button class="btn ${on(SHADE.level(), k)}" data-sh="${k}">${k.toUpperCase()}</button>`).join(''))
        + row('LOWER GRAPHICS BY ITSELF', 'Under 20 FPS the shaders go one level down. If LOW is still too slow they turn off. When this is off, nothing changes unless you change it.', tick('autoShader', SHADE.auto()))
        + row('SHOW FPS', 'A small number during a job. 60 is perfectly smooth, below 40 feels slow.', tick('fps', !!SAVE.fps)),
    };
    $('setBody').innerHTML = `<div class="stabs" role="tablist">${TABS.map(([k, l]) => `<button class="stab ${k === tab ? 'on' : ''}" data-tab="${k}" role="tab">${l}</button>`).join('')}</div><div class="spanel">${body[tab]}</div>`;
    const Q = sel => $('setBody').querySelectorAll(sel), redo = () => { persist(); SFX.click(); this.renderSettings(); };
    for (const b of Q('[data-tab]')) b.onclick = () => { this.setTab = b.dataset.tab; SFX.click(); this.renderSettings(); };
    for (const b of Q('[data-intro]')) b.onclick = () => { SAVE.introStyle = b.dataset.intro; SAVE.introPicked = true; redo(); };
    for (const b of Q('[data-sh]')) b.onclick = () => { SHADE.set(b.dataset.sh); redo(); };
    for (const b of Q('[data-abn]')) b.onclick = () => { SAVE.abNote = b.dataset.abn === '1'; redo(); };
    for (const b of Q('[data-mini]')) b.onclick = () => { SAVE.mini = b.dataset.mini; applyMini(false); redo(); };
    for (const b of Q('[data-rep]')) b.onclick = () => { SAVE.replay = b.dataset.rep === '1'; redo(); };
    for (const b of Q('[data-tick]')) b.onclick = () => { const k = b.dataset.tick; SAVE[k] = !b.classList.contains('on'); SFX.init(); redo(); };
    for (const e of Q('.vol input')) { // you hear the change while you drag, and a sample when you let go
      e.oninput = () => { const v = SAVE[e.id] = +e.value; e.style.setProperty('--v', v + '%'); e.nextElementSibling.textContent = v ? v + '%' : 'OFF'; if (e.id === 'volSfx') { SAVE.snd = v > 0; if (SFX.ac) SFX.level(); } };
      e.onchange = () => { persist(); SFX.init(); VOX.live(); if (e.id === 'volSfx') SFX.clunk(); if (e.id === 'volVoice') VOX.scene('cop1', pick(LINES.chase), 'POLICE'); if (e.id === 'volCry') VOX.sample(); };
    }
    if ($('abEditGo')) $('abEditGo').onclick = () => { SFX.click(); abEditor(); };
    if ($('abResetGo')) $('abResetGo').onclick = () => { SAVE.abBtn = null; persist(); SFX.click(); applyAbBtn(); this.renderSettings(); toast('Ability button reset.'); };
  },
  renderSaves() {
    $('slotRow').innerHTML = [1, 2, 3].map(n => {
      const s = n === SLOT ? SAVE : readSlot(n), cur = n === SLOT;
      if (!s) return `<div class="slot ${cur ? 'cur' : ''}"><div class="noid">NO FILE</div><h3>SAVE ${n}${cur ? '<em>IN USE</em>' : ''}</h3><p class="empty">Empty</p><div class="sb"><button class="btn yel" data-new="${n}">NEW GAME</button></div></div>`;
      const cleared = MAPS.filter(m => { const c = s.clears?.[m.id]; return c && c.length === 3 && c.every(Boolean); }).length, diffs = MAPS.reduce((a, m) => a + (s.clears?.[m.id] || []).filter(Boolean).length, 0);
      const ch = CHARS.find(c => c.id === s.eq?.char) || CHARS[0];
      return `<div class="slot ${cur ? 'cur' : ''}"><canvas data-mug="${ch.id}" width="208" height="224"></canvas><h3>SAVE ${n}${cur ? '<em>IN USE</em>' : ''}</h3><div class="st"><b>${money(s.candy || 0)}</b><span>${cleared} of ${MAPS.length} locations cleared</span><span>${diffs} jobs done</span><span>${(s.chars || []).length} in the crew</span><span>${ch.name}</span></div>
      <div class="sb">${cur ? '<button class="btn" disabled>IN USE</button>' : `<button class="btn yel" data-load="${n}">CONTINUE</button>`}<button class="btn red" data-new="${n}">NEW GAME</button></div></div>`;
    }).join('');
    for (const v of $('slotRow').querySelectorAll('[data-mug]')) { const [x, y, w, h] = GEAR_MASK; drawGear(v.getContext('2d'), v.dataset.mug, x + 10, y - 4, w * v.width / v.height, h, 0, 0, v.width, v.height); }
    for (const b of $('slotRow').querySelectorAll('[data-load]')) b.onclick = () => { this.switchSlot(+b.dataset.load, false); };
    for (const b of $('slotRow').querySelectorAll('[data-new]')) b.onclick = () => {
      const n = +b.dataset.new, has = n === SLOT || readSlot(n);
      if (has && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'TAP AGAIN TO ERASE IT'; setTimeout(() => { if (b.isConnected) { b.dataset.sure = ''; b.textContent = 'NEW GAME'; } }, 2500); return; }
      this.switchSlot(n, true);
    };
  },
  switchSlot(n, fresh) {
    persist();
    if (fresh) { try { localStorage.removeItem(slotKey(n)); } catch (e) { } }
    SLOT = n; SAVE = DEF_SAVE(); const s = fresh ? null : readSlot(n);
    if (s) { const d = DEF_SAVE(); SAVE = Object.assign(d, s); SAVE.up = Object.assign(d.up, s.up || {}); SAVE.eq = Object.assign(d.eq, s.eq || {}); oldSound(s); }
    persist(); SFX.buy(); toast(fresh ? `New game in save ${n}.` : `Save ${n} loaded.`); this.renderSaves();
  },
  renderMaps() {
    const rot = i => [-1.6, 1.2, -.7, 1.7, -1.3, .8, -1.5, 1.1, -.6, 1.6, -1, .7][i % 12];
    const nextI = MAPS.findIndex((m, i) => mapUnlocked(i) && !clearsOf(m.id).every(Boolean));
    boardTabs(); const run = UI.board === 'job' ? null : UI.board || null;
    let h = run ? runCards(run, rot) : `<button class="mcard tutc" id="tutCard" style="--r:-1.4deg"><i class="pin"></i><div class="ph"><img src="${modeThumb(TUT_MAP)}" alt=""><span class="mnum">00</span>${SAVE.tutDone ? '<b class="stamp ok">DONE</b>' : ''}</div><h3>${TUT_MAP.name}</h3><small>Training run${SAVE.tutDone ? '' : `, pays ${money(100)}`}</small>${SAVE.tutDone ? '' : '<b class="note">START HERE</b>'}</button>`;
    if (!run) h += MAPS.map((m, i) => {
      const un = mapUnlocked(i), cl = clearsOf(m.id), all = cl.every(Boolean), cur = i === nextI, go = un ? cl.indexOf(false) : -1;
      return `<button class="mcard ${un ? '' : 'lock'} ${cur ? 'cur' : ''}" data-i="${i}" style="--r:${rot(i)}deg"><i class="pin"></i>
        <div class="ph"><img src="${modeThumb(m)}" alt=""><span class="mnum">${String(i + 1).padStart(2, '0')}</span>${un ? '' : '<b class="tape">NO INTEL</b>'}${all ? '<b class="stamp ok">CLEARED</b>' : ''}</div>
        <h3>${un ? m.name : '<span class="redact"></span>'}</h3><small>${m.sub}</small>
        <div class="stars"><em>THREAT</em>${DIFFS.map((d, j) => `<b class="${cl[j] ? 'ok' : j === go ? 'go' : ''}" title="${d}">${d[0]}</b>`).join('')}</div>
        ${(SAVE.vault || {})[m.id] ? `<img class="mgold" src="${goldIcon()}" alt="Vault emptied" title="Vault emptied">` : ''}${cur && !all ? '<b class="note">NEXT JOB</b>' : ''}${un ? '' : `<span class="why">Clear ${String(i).padStart(2, '0')} on all 3 first</span>`}</button>`;
    }).join('');
    $('mapRow').innerHTML = h + '<svg id="yarnB"></svg><svg id="yarn" aria-hidden="true"></svg>';
    if (!run) $('tutCard').onclick = () => startTutorial();
    for (const b of $('mapRow').querySelectorAll('.mcard[data-i]')) b.onclick = () => { const i = +b.dataset.i; if (!runUnlocked(run, i)) { toast(run ? b.querySelector('.why').textContent + '.' : 'No intel yet. Clear the location before it on Easy, Medium and Hard.'); b.animate([{ transform: 'rotate(var(--r)) translateX(-4px)' }, { transform: 'rotate(var(--r)) translateX(3px)' }, { transform: 'rotate(var(--r))' }], 180); return; } run ? pickRun(run, i) : this.openDiff(i); };
    requestAnimationFrame(() => this.drawYarn());
    const cur = $('mapRow').querySelector('.mcard.cur'); if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 450);
  },
  drawYarn() { // red string pinned from photo to photo, sagging between pins
    const row = $('mapRow'), svg = $('yarn'); if (!svg) return;
    const R = row.getBoundingClientRect(); for (const v of [svg, $('yarnB')]) { v.setAttribute('width', R.width); v.setAttribute('height', row.scrollHeight); v.style.height = row.scrollHeight + 'px'; }
    const cards = [...row.querySelectorAll('.mcard')], pts = [...row.querySelectorAll('.pin')].map(p => { const b = p.getBoundingClientRect(); return [b.left - R.left + b.width / 2, b.top - R.top + b.height / 2]; });
    let d = '', dl = '', back = ''; // from one row to the next it runs behind the photos, so it never crosses a name
    for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i], sag = 12 + Math.abs(c - a) * .05; const seg = `M${a},${b} Q${(a + c) / 2},${Math.max(b, e) + sag} ${c},${e} `; if (!cards[i].classList.contains('lock')) { if (Math.abs(e - b) > 60) back += seg; else d += seg; } else dl += seg; }
    svg.innerHTML = `<path d="${d}" class="y0"/><path d="${d}" class="y1"/>`; $('yarnB').innerHTML = `<path d="${back}" class="y0"/><path d="${dl}" class="y2"/><path d="${back}" class="y1"/>`;
  },
  openDiff(i) {
    SFX.click(); const run = UI.board === 'remix' ? 'remix' : null, m = MAPS[i], cl = runClears(run, m.id);
    $('dImg').src = modeThumb(m); $('dNum').textContent = `CASE FILE ${String(i + 1).padStart(3, '0')}${run ? ', REMIX' : ''}`;
    $('dName').textContent = m.name; $('dSub').innerHTML = `${m.sub}<br>Security: ${THEMES[m.theme].guard.name.toLowerCase()}s`;
    $('dOpts').innerHTML = DIFFS.map((d, j) => { const r = rewardFor(i, j, run), un = diffUnlocked(i, j), st = ((runBook(run).stars || {})[m.id] || [0, 0, 0])[j];
      return `<button class="dopt ${cl[j] ? 'done' : ''}" data-d="${j}" ${un ? '' : 'disabled'}><i class="bars">${[0, 1, 2].map(k => `<i class="${k <= j ? 'on' : ''}"></i>`).join('')}</i><span>${d}<u>${['Low threat', 'High threat', 'Severe threat'][j]}</u></span>${cl[j] ? `<em class="dst">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></em>` : '<em></em>'}<small>${un ? `${money(r.win)}${cl[j] || !r.first ? '' : `<u>first time +${money(r.first)}</u>`}` : `Clear ${DIFFS[j - 1].toLowerCase()} first`}</small></button>`; }).join('');
    for (const b of $('dOpts').querySelectorAll('.dopt')) b.onclick = () => { if (b.disabled) return; $('diffBox').classList.remove('on'); RUN_ON = run; callingCard(i, +b.dataset.d); };
    $('diffBox').classList.add('on');
  },
  renderShop() {
    const tab = this.shopTab || 'thieves';
    if (this.shopWas !== tab) { this.shopWas = tab; document.querySelector('#shop .sbody').scrollTop = 0; } // a new tab starts at the top, buying something stays where you are
    for (const t of document.querySelectorAll('.tab')) t.classList.toggle('on', t.dataset.t === tab);
    $('shopGrid').className = tab === 'thieves' || tab === 'trophies' ? '' : 'cmp'; $('shopT').textContent = { thieves: 'THIEVES', upgrades: 'UPGRADES', cry: 'REACTIONS', skins: 'UNIFORMS', trophies: 'TROPHIES' }[tab];
    const cost = n => `<span class="price"><img src="${CASH_ICON}" alt="">${money(n)}</span>`, pic = (k, id) => `<canvas data-prev="${k}" data-id="${id}" width="480" height="360"></canvas>`; let h = '';
    const row = (kind, id, own, eq, price, off = 'EQUIPPED') => `<div class="row">${own ? `<span>${eq ? '' : 'OWNED'}</span>` : cost(price)}<button class="btn ${eq ? 'yel' : own ? '' : 'red'}" data-buy="${kind}" data-id="${id}">${eq ? off : own ? 'EQUIP' : 'BUY'}</button></div>`;
    if (tab === 'trophies') h = trophyShelf();
    else if (tab === 'thieves') h = CHARS.map(c => { const own = SAVE.chars.includes(c.id), eq = SAVE.eq.char === c.id; const tc = c.tier === 'Legend' ? 'l' : c.tier === 'Pro' ? 'g' : '';
      return `<div class="item ${eq ? 'eq' : ''}">${pic('char', c.id)}<span class="tier ${tc}">${c.tier.toUpperCase()}</span><h4>${c.name}</h4><span class="mk">Mask: ${maskName(c)}</span><p>${c.passive}</p><p><span class="ab">${c.abil.name}, ${c.abil.cd}s.</span> ${c.abil.desc}</p>${row('char', c.id, own, eq, c.cost)}</div>`; }).join('');
    else if (tab === 'upgrades') h = UPGRADES.map(u => { const lv = SAVE.up[u.id], max = lv >= 5;
      return `<div class="item">${pic('up', u.id)}<h4>${u.name}</h4><p>${u.desc}</p><div class="lv">${[0, 1, 2, 3, 4].map(i => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row">${max ? '<span>LEVEL 5 OF 5</span>' : cost(UP_COST[lv])}<button class="btn ${max ? 'yel' : 'red'}" data-buy="up" data-id="${u.id}" ${max ? 'disabled' : ''}>${max ? 'MAX' : 'UPGRADE'}</button></div></div>`; }).join('');
    else if (tab === 'skins') h = `<p class="shint">What the police wear on your jobs. Looks only. Pick up to 5 and each officer gets one of them. ${SAVE.eqSkins.length} of 5 in use.</p>` + COPSKINS.map(s => { const own = SAVE.skins.includes(s.id), eq = SAVE.eqSkins.includes(s.id);
      return `<div class="item ${eq ? 'eq' : ''}">${pic('skin', s.id)}<h4>${s.name}</h4>${eq ? '<p>On patrol.</p>' : ''}${row('skin', s.id, own, eq, s.cost, 'TAKE OFF')}</div>`; }).join('');
    else h = CRY.map(f => { const own = SAVE.cry.includes(f.id), eq = SAVE.eq.cry === f.id;
      return `<div class="item ${eq ? 'eq' : ''}">${pic('cry', f.id)}<h4>${f.name}</h4><p>${f.desc}</p>${row('cry', f.id, own, eq, f.cost)}</div>`; }).join('');
    $('shopGrid').innerHTML = h;
    for (const b of $('shopGrid').querySelectorAll('[data-buy]')) b.onclick = () => this.buy(b.dataset.buy, b.dataset.id);
    // grey out anything you can't afford yet
    for (const b of $('shopGrid').querySelectorAll('[data-buy]')) {
      const k = b.dataset.buy, id = b.dataset.id; let cost = null;
      if (k === 'char' && !SAVE.chars.includes(id)) cost = CHARS.find(x => x.id === id).cost;
      if (k === 'cry' && !SAVE.cry.includes(id)) cost = CRY.find(x => x.id === id).cost;
      if (k === 'skin' && !SAVE.skins.includes(id)) cost = COPSKINS.find(x => x.id === id).cost;
      if (k === 'up' && SAVE.up[id] < 5) cost = UP_COST[SAVE.up[id]];
      if (cost !== null && SAVE.candy < cost) { b.classList.add('cant'); b.closest('.item').classList.add('cant'); b.classList.add('need'); b.textContent = `${money(cost - SAVE.candy)} MORE`; }
    }
  },
  buy(kind, id) {
    if (kind === 'char') { const c = CHARS.find(x => x.id === id); if (SAVE.chars.includes(id)) { SAVE.eq.char = id; SFX.click(); } else if (SAVE.candy >= c.cost) { SAVE.candy -= c.cost; SAVE.chars.push(id); SAVE.eq.char = id; SFX.buy(); toast(`${c.name} is on the crew.`); } else return toast(`${money(c.cost - SAVE.candy)} short.`); }
    if (kind === 'cry') { const c = CRY.find(x => x.id === id); if (SAVE.cry.includes(id)) { SAVE.eq.cry = id; SFX.click(); } else if (SAVE.candy >= c.cost) { SAVE.candy -= c.cost; SAVE.cry.push(id); SAVE.eq.cry = id; SFX.buy(); toast(`${c.name} bought.`); } else return toast(`${money(c.cost - SAVE.candy)} short.`); }
    if (kind === 'skin') { const s = COPSKINS.find(x => x.id === id), eqs = SAVE.eqSkins;
      if (eqs.includes(id)) { if (eqs.length <= 1) return toast('At least one uniform has to stay in use.'); SAVE.eqSkins = eqs.filter(x => x !== id); SFX.click(); }
      else if (SAVE.skins.includes(id)) { if (eqs.length >= 5) return toast('Five is the limit. Take one off first.'); eqs.push(id); SFX.click(); }
      else if (SAVE.candy >= s.cost) { SAVE.candy -= s.cost; SAVE.skins.push(id); if (eqs.length < 5) eqs.push(id); SFX.buy(); toast(`${s.name} bought.`); }
      else return toast(`${money(s.cost - SAVE.candy)} short.`); }
    if (kind === 'up') { const lv = SAVE.up[id]; if (lv >= 5) return; const cost = UP_COST[lv]; if (SAVE.candy < cost) return toast(`${money(cost - SAVE.candy)} short.`); SAVE.candy -= cost; SAVE.up[id]++; SFX.buy(); toast('Upgrade fitted.'); }
    persist(); this.renderShop();
  },
};
for (const b of document.querySelectorAll('.back')) b.onclick = () => UI.go('menu');
for (const t of document.querySelectorAll('.tab')) t.onclick = () => { UI.shopTab = t.dataset.t; SFX.click(); UI.renderShop(); };
$('dClose').onclick = () => $('diffBox').classList.remove('on');
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('on'), 1800); }

// shop previews: only what is on screen, and each picture every other frame
let prevN = 0;
function previewLoop(now) {
  requestAnimationFrame(previewLoop); // schedule first: one bad frame can never stop the menu again
  try {
  if (UI.cur === 'shop') {
    const t = now / 1000; prevN++; let i = 0;
    for (const cv of document.querySelectorAll('#shopGrid canvas')) {
      if ((i++ + prevN) % 2 && cv._on) continue; const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; cv._on = true;
      const c = cv.getContext('2d'), W = cv.width, H = cv.height, kind = cv.dataset.prev, id = cv.dataset.id; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
      if (kind === 'char') { const ch = CHARS.find(x => x.id === id); c.drawImage(cardMug(ch, W, H), 0, 0); drawPerson(c, ch.look, W * .2, H * .95, t, Math.PI / 2 + Math.sin(t * .8) * .9, ch.look.hat ? 4.5 : 5, Math.sin(t * .8) > .6); }
      else if (kind === 'skin') { const s = COPSKINS.find(x => x.id === id), tr = ['normal', 'fat', 'skinny', 'fatty'][Math.floor(t / 3) % 4]; L = Object.assign({ skin: '#c99a72', hair: '#2f2018', hs: 'short', stache: true, body: tr }, s.look); heightLines(c, W, H, 4.8); drawPerson(c, L, W * .36, H * .945, t, Math.PI / 2 + Math.sin(t * .8) * .7, 4.8, false); drawPerson(c, Object.assign({}, L, { torch: false }), W * .7, H * .945, t, -Math.PI / 2 - .3, 4.8, false); } // front and back
      else if (kind === 'cry') { const look = { kid: true, skin: '#c99a72', hair: '#4a2f1c', hs: 'short', shirt: '#4a5a52', pants: '#2a3040' }; c.save(); c.translate(W / 2, H * .93); c.scale(5.2, 5.2); drawCryFX(c, { ph: 0 }, look, 0, 0, t % 6, id, 1); c.restore(); }
      else { c.save(); c.translate(W / 2, H / 2); c.scale(6, 6); drawUpIcon(c, id, t); c.restore(); }
    }
  }
  if (UI.cur === 'menu') drawMenuArt(now / 1000);
  } catch (err) { console.error(err); }
}
const cardMugs = {};
function cardMug(ch, W, H) { // their table on a crew card, fading out behind the standing figure
  if (cardMugs[ch.id]) return cardMugs[ch.id]; const v = document.createElement('canvas'); v.width = W; v.height = H; const c = v.getContext('2d'), x = W * .24; if (gearReady(ch.id)) cardMugs[ch.id] = v;
  drawGear(c, ch.id, 70, 420, 548, 540, x, 0, W - x, H); c.globalCompositeOperation = 'destination-out'; const g = c.createLinearGradient(x, 0, W * .5, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W * .5, H); c.globalCompositeOperation = 'destination-over'; heightLines(c, W, H, 5); return v;
}
function heightLines(c, W, H, s) { // the wall behind a line-up: one mark every 10 units of height
  c.save(); c.strokeStyle = '#8fa3bd26'; c.fillStyle = '#8fa3bd59'; c.lineWidth = 1.5; c.font = '500 15px Oswald'; c.textBaseline = 'middle'; for (let u = 10; u <= 60; u += 10) { const y = H * .945 - u * s; c.beginPath(); c.moveTo(34, y); c.lineTo(W, y); c.stroke(); c.fillText(String(120 + u), 6, y + 1); } c.restore();
}
// upgrades are technical drawings: pale lines, one red part that shows what gets better
function drawUpIcon(c, id, t) {
  c.lineJoin = c.lineCap = 'round'; c.lineWidth = .9; const S = (d, col = '#d5e2f3', fill) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } c.strokeStyle = col; c.stroke(p); }, F = '#a9c4e61f', red = '#ff4a54', dim = '#8fb0d877';
  if (id === 'speed') { S('M-25 7C-26 1-25-8-23-13L-12-15C-11-10-7-7-2-8L13-1C21 1 26 3 26 8V10H-25Z', undefined, F); S('M-25 10H26V13C26 16 24 17 22 17H-21C-24 17-25 15-25 13Z', red, '#ff4a5426'); S('M-2-8L-6-2M3-6L-1 0M8-3.5L4 2.5M-23-13C-19-9-15-9-12-15M14 0C15 4 14 7 12 10'); for (let i = 0; i < 9; i++) S(`M${-21 + i * 5.2} 13.5V17`, red); const x = (t * 9) % 6; c.setLineDash([3, 3]); c.lineDashOffset = -x; S('M-34 23H34', dim); c.setLineDash([]); }
  else if (id === 'reach') { const e = 5 + Math.sin(t * 1.6) * 5; S('M-36-1L-30-6H-18V6H-24L-26 13H-32L-30 5Z', undefined, F); S('M-18-4H0V4H-18Z', undefined, F); S(`M0-2.6H${8 + e * .5}V2.6H0Z`); S(`M${8 + e * .5}-1.4H${14 + e}V1.4H${8 + e * .5}Z`); S(`M${14 + e} 0L${18 + e}-5.5C${23 + e}-8 ${27 + e}-5 ${28 + e}-1.5M${14 + e} 0L${18 + e} 5.5C${23 + e} 8 ${27 + e} 5 ${28 + e} 1.5`, red); S(`M-18 14V18M-18 16H${28 + e}M${28 + e} 14V18`, dim); for (let x = -12; x < 28 + e; x += 6) S(`M${x} 15V17`, dim); }
  else if (id === 'reward') { for (let i = 0; i < 4; i++) { const y = 13 - i * 7; S(`M-27 ${y}L-19 ${y - 6}H17L9 ${y}Z`, undefined, F); S(`M-27 ${y}V${y + 5}H9V${y}M9 ${y + 5}L17 ${y - 1}V${y - 6}`); S(`M-13 ${y}V${y + 5}M-6 ${y}V${y + 5}M-5 ${y - 6}L-13 ${y}M2 ${y - 6}L-6 ${y}`); } const y = Math.sin(t * 2) * 1.5; S(`M27 ${15 + y}V${-9 + y}M22 ${-4 + y}L27 ${-10 + y}L32 ${-4 + y}`, red); }
  else if (id === 'stealth') { const r = 31 - (t * 4 % 8); S('M-35 0C-31-5-24-5-20 0C-24 5-31 5-35 0Z', undefined, F); S('M-27.5-2.2A2.2 2.2 0 1 0-27.5 2.2A2.2 2.2 0 1 0-27.5-2.2Z'); c.globalAlpha = .4; S(`M-20 0L${-20 + r} -13A34 34 0 0 1 ${-20 + r} 13Z`, dim, '#a9c4e614'); c.globalAlpha = 1; c.setLineDash([2.4, 2.4]); S('M11-15A37 37 0 0 1 11 15', red); c.setLineDash([]); S('M26-15A4 4.6 0 1 0 26-5.8A4 4.6 0 1 0 26-15ZM18 4C18-2 21-4 26-4C31-4 34-2 34 4L32 6V18H28L26 9L24 18H20V6Z', undefined, F); }
  else if (id === 'hide') { S('M-34-19H34V19H-34Z', dim, '#a9c4e60d'); for (let x = -26; x < 34; x += 8) S(`M${x}-19V19`, '#8fb0d822'); for (let y = -12; y < 19; y += 6.4) S(`M-34 ${y}H34`, '#8fb0d822'); const h = (t * 26) % 68; c.save(); c.beginPath(); c.rect(-34, -19, 68, 38); c.clip(); c.strokeStyle = red; c.lineWidth = 1.2; c.beginPath(); for (let x = 0; x <= 68; x += .8) { const a = (h - x + 68) % 68, q = (x + 7) % 22, y = q < 1.6 ? -q * 2 : q < 3.6 ? -3.2 + (q - 1.6) * 7 : q < 5.6 ? 10.8 - (q - 3.6) * 5.4 : 0; if (a < .8) { c.stroke(); c.beginPath(); } c.lineTo(x - 34, 2 - y * (x < 34 ? 1.1 : .55)); } c.stroke(); c.restore(); circ(c, h - 34, 2, 1.5); c.fillStyle = red; c.fill(); }
  else { S('M0-16A18 18 0 1 0 0 20A18 18 0 1 0 0-16Z', undefined, F); S('M0-13A15 15 0 1 0 0 17A15 15 0 1 0 0-13Z', dim); S('M-3.5-22H3.5V-18.5H-3.5ZM0-18.5V-16M12-14L15-17M13-19L17-15'); for (let i = 0; i < 12; i++) { const a = i * .5236; S(`M${Math.sin(a) * 12.5} ${2 - Math.cos(a) * 12.5}L${Math.sin(a) * (i % 3 ? 14 : 15)} ${2 - Math.cos(a) * (i % 3 ? 14 : 15)}`); } const a = t * 1.8; S(`M0 2L${Math.sin(a) * 11.5} ${2 - Math.cos(a) * 11.5}`, red); circ(c, 0, 2, 1.3); c.fillStyle = red; c.fill(); }
}

// ===== MAIN MENU =====
function buildLogo() { $('logo').innerHTML = '<span class="lt">KID THIEF</span><span class="lb" aria-hidden="true">KID THIEF</span><i class="lc"></i>'; }
const menuItems = [...document.querySelectorAll('.mi')]; let menuSel = 0;
function setSel(i) {
  menuSel = (i + menuItems.length) % menuItems.length; menuItems.forEach((m, j) => m.classList.toggle('sel', j === menuSel));
  const m = menuItems[menuSel], d = $('mdesc'); d.innerHTML = `<b>${m.textContent}</b><span>${m.dataset.d}</span>`; d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop');
}
let wiping = false;
function wipe(fn) { if (wiping) { setTimeout(fn, 60); return; } wiping = true; const w = $('wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); setTimeout(fn, 230); setTimeout(() => { w.classList.remove('go'); wiping = false; }, 560); }
menuItems.forEach((m, i) => { m.onpointerenter = e => { if (e.pointerType === 'mouse' && menuSel !== i) { setSel(i); SFX.click(); } }; m.onfocus = () => { if (menuSel !== i) setSel(i); }; m.onclick = () => { SFX.init(); if (menuSel !== i) setSel(i); if (m.dataset.go === 'howto') return startTutorial(); if ((m.dataset.go === 'sel' || m.dataset.go === 'modes') && !SAVE.tutDone) return startTutorial(); UI.go(m.dataset.go); }; });
addEventListener('resize', () => { if (UI.cur === 'sel') UI.drawYarn(); });
addEventListener('keydown', e => { if (UI.cur !== 'menu' || G) return; if (e.key === 'ArrowDown') setSel(menuSel + 1); if (e.key === 'ArrowUp') setSel(menuSel - 1); if (e.key === 'Enter') menuItems[menuSel].click(); });
$('savesBtn').onclick = () => { SFX.init(); UI.go('saves'); };
$('setBtn').onclick = () => { SFX.init(); UI.go('settings'); };
// The menu picture: a wet loading yard at night, a slanted slab with the thief on it, police lights turning far away.
// Everything that stands still is painted once per screen size (menuScene). Each frame only moves the lights, the rain and the slab.
const MS = { w: 0 };
function glowCv(col, n = 128) { const v = mkCv(n, n), c = v.getContext('2d'), g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(.25, `rgba(${col},.42)`); g.addColorStop(.6, `rgba(${col},.1)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(0, 0, n, n); return v; }
function beamCv(col) { const v = mkCv(256, 64), c = v.getContext('2d'); for (let i = 0; i < 9; i++) { const k = 1 - i / 9, g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, `rgba(${col},.17)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(0, 31); c.lineTo(256, 32 - 32 * k); c.lineTo(256, 32 + 32 * k); c.lineTo(0, 33); c.fill(); } return v; } // one arm of a turning police light
function menuScene(W, H) {
  const D = MS.D = Math.min(devicePixelRatio || 1, 2), port = MS.port = W / H < .8, u = MS.u = port ? W / 560 : H / 820, gy = MS.gy = H * (port ? .43 : .66), ch = CHARS.find(x => x.id === SAVE.eq.char) || CHARS[0];
  MS.w = W; MS.h = H; MS.who = ch.id; MS.cars = port ? [[W * .87, gy + 10 * u, 1.05, 0], [W * .7, gy + 1 * u, .5, 2.4]] : [[W * .535, gy + 14 * u, 1.05, 0], [W * .445, gy + 2 * u, .5, 2.4]];
  if (!MS.red) { MS.red = glowCv('255,40,52'); MS.blue = glowCv('56,110,255'); MS.warm = glowCv('255,190,110'); MS.bR = beamCv('255,50,60'); MS.bB = beamCv('70,120,255'); }
  // ----- the yard, painted at 1x: it is out of focus anyway -----
  const bg = MS.bg = mkCv(W, H), c = bg.getContext('2d'), R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, glow = (v, x, y, w, h, a) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(v, x - w / 2, y - h / 2, w, h); c.restore(); };
  R(0, 0, W, gy + 2, lg(c, 0, 0, 0, gy, '#04060c', '#0a101c', '#18202f')); glow(MS.warm, W * (port ? .9 : .62), gy, W * 1.1, H * .5, .2);
  for (let i = 0; i < 26; i++) { const x = hsh(i, 61) * W, y = hsh(i, 62) * gy * .7, r = (60 + hsh(i, 63) * 120) * u; c.fillStyle = 'rgba(3,5,10,.16)'; ell(c, x, y, r * 1.6, r * .34); c.fill(); } // cloud
  for (const [lo, hi, col, sd, win, sc] of [[.3, .62, '#0d1421', 11, .1, .6], [.16, .44, '#090e18', 23, .13, 1]]) // two rows of buildings
    for (let x = -10; x < W + 20;) { const w = (34 + hsh(x | 0, sd) * 80) * u * sc, h = gy * (lo + hsh(x | 0, sd + 1) * (hi - lo)); R(x, gy - h, w + 1, h, col); R(x, gy - h, w, 1.5, '#1b2536'); if (hsh(x | 0, sd + 3) < .3) { R(x + w * .4, gy - h - 26 * u * sc, 1.5, 26 * u * sc, col); }
      for (let wy = 9 * u; wy < h - 14 * u; wy += 11 * u * sc) for (let wx = 5 * u; wx < w - 6 * u; wx += 9 * u * sc) if (hsh(x + wx | 0, wy + sd | 0) < win) R(x + wx, gy - h + wy, 3.4 * u * sc, 4.6 * u * sc, hsh(wx + x | 0, wy | 0, 9) < .3 ? '#6d8db04d' : '#d99a4a59'); x += w + 3; }
  { const x = port ? W * .74 : W * .5, b = gy - gy * .8; c.strokeStyle = '#0a101b'; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(x, gy); c.lineTo(x, b); c.moveTo(x - 46 * u, b + 16 * u); c.lineTo(x + 170 * u, b + 16 * u); c.moveTo(x, b); c.lineTo(x + 120 * u, b + 16 * u); c.moveTo(x + 118 * u, b + 16 * u); c.lineTo(x + 118 * u, b + 86 * u); c.stroke(); MS.crane = [x, b]; } // tower crane
  if (!port) { // warehouse wall with dock doors, one of them half open
    const wx = W * .6, wt = gy - 330 * u, ww = W - wx + 10; R(wx, wt, ww, gy - wt, lg(c, wx, 0, W, 0, '#1a2331', '#121925', '#0d131d')); for (let x = wx; x < W; x += 7 * u) { R(x, wt, 1.4 * u, gy - wt, '#00000055'); R(x + 1.6 * u, wt, .8 * u, gy - wt, '#ffffff0a'); }
    for (let i = 0; i < 40; i++) { const x = wx + hsh(i, 71) * ww, h = (30 + hsh(i, 72) * 190) * u; R(x, wt + 10 * u, (1 + hsh(i, 73) * 5) * u, h, 'rgba(2,4,8,.16)'); } R(wx - 5 * u, wt - 9 * u, ww + 9 * u, 12 * u, '#0b1019'); R(wx - 5 * u, wt - 9 * u, ww + 9 * u, 1.5 * u, '#33415680'); R(wx, gy - 26 * u, ww, 26 * u, '#0a0e16aa');
    for (let i = 0; i < 3; i++) { const dw = 150 * u, dh = 176 * u, x = wx + (34 + i * 196) * u, y = gy - dh, open = i === 0 ? .46 : 0; R(x - 8 * u, y - 10 * u, dw + 16 * u, dh + 10 * u, '#070b12');
      if (open) { R(x, y, dw, dh, lg(c, 0, y, 0, gy, '#7a4a1c', '#d9964a', '#ffd694')); for (const [bx, bw, bh] of [[8, 40, 52], [50, 34, 36], [98, 44, 66], [104, 30, 92]]) R(x + bx * u, gy - bh * u, bw * u, bh * u, '#2a1a0c'); const g = mkCv(80 * u, 90 * u), q = g.getContext('2d'); drawPerson(q, { skin: '#000', hs: 'short', shirt: '#000', pants: '#000', hat: 'cap', hatC: '#000', noShadow: true }, 40 * u, 86 * u, 0, 1.2, 1.35 * u); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#130b05'; q.fillRect(0, 0, g.width, g.height); c.drawImage(g, x + 48 * u, gy - 84 * u); }
      const sh = dh * (1 - open); R(x, y, dw, sh, '#1d2736'); for (let k = 0; k < sh; k += 9 * u) { R(x, y + k, dw, 1.6 * u, '#070b12'); R(x, y + k + 1.8 * u, dw, 1 * u, '#ffffff12'); } if (open) R(x, y + sh - 4 * u, dw, 4 * u, '#0a0e16');
      c.save(); c.fillStyle = '#aab6c62e'; c.font = `${Math.round(74 * u)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('0' + (i + 1), x + dw / 2, y + (open ? sh / 2 + 4 * u : 74 * u)); c.restore();
      const lx = x + dw / 2, ly = y - 26 * u; R(lx - 11 * u, ly - 5 * u, 22 * u, 6 * u, '#05080d'); R(lx - 8 * u, ly + 1 * u, 16 * u, 2.4 * u, i === 2 ? '#3a2c1a' : '#ffe2b0'); if (i < 2) { glow(MS.warm, lx, ly + 6 * u, 120 * u, 60 * u, .75); glow(MS.warm, lx, ly + 70 * u, 250 * u, 260 * u, .34); } }
  }
  // wet ground: a mirror of everything above it, broken up by the asphalt
  R(0, gy, W, H - gy, '#080c14'); c.save(); c.beginPath(); c.rect(0, gy, W, H - gy); c.clip(); c.globalAlpha = .5; c.translate(0, gy * 2); c.scale(1, -1); c.drawImage(bg, 0, 0, W, gy, 0, port ? gy * -.1 : 0, W, gy * (port ? 1.1 : 1)); c.restore();
  R(0, gy, W, H - gy, lg(c, 0, gy, 0, H, 'rgba(8,12,20,.18)', 'rgba(5,8,14,.7)', 'rgba(4,6,11,.96)'));
  for (let y = gy, i = 0; y < H; i++) { const h = 1 + (y - gy) / (H - gy) * 5 * hsh(i, 81); if (hsh(i, 82) < .55) R(0, y, W, h, `rgba(6,9,15,${.2 + hsh(i, 83) * .4})`); y += h + .6; } for (let i = 0; i < 240; i++) { const k = hsh(i, 91) ** 1.6, y = gy + k * (H - gy), x = hsh(i, 92) * W; R(x, y, (3 + k * 26) * u, 1 + k * 1.5, i % 3 ? '#00000040' : '#8fa6c414'); }
  c.strokeStyle = '#aebccf14'; c.lineWidth = 3 * u; for (const q of [-.6, -.2, .25, .75, 1.3]) { const x = MS.cars[0][0]; c.beginPath(); c.moveTo(x + q * 90 * u, gy + 20 * u); c.lineTo(x + q * W * 1.1, H); c.stroke(); } // bay lines
  for (const [x, y, s] of MS.cars.slice().reverse()) { // parked nose on, headlights in your face
    c.save(); c.translate(x, y); c.scale(s * u * 1.05, s * u * 1.05); const P = (d, col) => { c.fillStyle = col; c.fill(new Path2D(d)); }; ell(c, 0, 2, 62, 6); c.fillStyle = '#000c'; c.fill();
    P('M-34-44L-24-66H24L34-44Z', '#070b13'); P('M-29-45L-21-62H21L29-45Z', '#25324a'); P('M-29-45L-21-62H-4L-14-45Z', '#ffffff12'); P('M-46-14C-47-34-42-44-34-45H34C42-44 47-34 46-14V-4H-46Z', '#0d131e'); P('M-40-32C-20-37 20-37 40-32L38-40H-38Z', '#2a374c'); P('M-24-24H24V-11H-24Z', '#04060a'); P('M-48-12H48V-3H-48Z', '#151d2a'); P('M-46-4H-32V4H-46ZM32-4H46V4H32Z', '#020305'); P('M-17-72H17V-66H-17Z', '#0b0f17'); P('M-16-71.5H-1V-67H-16Z', '#7a1218'); P('M1-71.5H16V-67H1Z', '#142c74');
    c.fillStyle = '#c9d4e4'; c.font = '7px Anton'; c.textAlign = 'center'; c.fillText('POLICE', 0, -27.5); for (const d of [-1, 1]) { rr(c, d * 35 - 6, -27, 12, 7, 2); c.fillStyle = '#fff6df'; c.fill(); } c.restore();
    for (const d of [-1, 1]) { const q = s * u; glow(MS.warm, x + d * 37 * q, y - 24 * q, 90 * q, 60 * q, .9); glow(MS.warm, x + d * 37 * q, y + 70 * q, 34 * q, 230 * q, .5); }
  }
  c.drawImage(noiseCv(.12), 0, 0, W, H);
  R(0, 0, W, H, lg(c, 0, 0, 0, H, 'rgba(4,6,11,.45)', 'rgba(4,6,11,0)', 'rgba(4,6,11,.35)')); if (!port) R(W * .55, 0, W * .45, H, lg(c, W * .55, 0, W, 0, 'rgba(4,6,11,0)', 'rgba(4,6,11,.72)')); else R(0, gy, W, H - gy, lg(c, 0, gy, 0, H, 'rgba(4,6,11,0)', 'rgba(4,6,11,.8)'));
  // ----- the slab: a floor plan in blueprint lines, one hard red edge -----
  const pts = MS.pts = port ? [[0, 0], [W * .78, 0], [W * .5, H], [0, H]] : [[0, 0], [W * .5, 0], [W * .36, H], [0, H]], sw = Math.max(pts[1][0], pts[2][0]) + 8, sl = MS.slab = mkCv(sw * D, H * D), s = sl.getContext('2d'); s.setTransform(D, 0, 0, D, 0, 0); MS.sw = sw;
  s.save(); s.beginPath(); pts.forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])); s.closePath(); s.fillStyle = lg(s, 0, 0, sw, H, '#0c131f', '#080c15', '#05070c'); s.fill(); s.clip();
  { // the table fills the slab, dark at the top behind the title
    const h = port ? Math.max(H * .74, W * .98) : Math.max(H * 1.06, W * .66), w = h * .8, x = (port ? W * (W < 600 ? .44 : .32) : W * .215) - w * .5, y = port ? H * .02 : H * 1.02 - h, dk = (y0, y1, a, b) => { s.fillStyle = lg(s, 0, y0, 0, y1, `rgba(4,5,9,${a})`, `rgba(4,5,9,${b})`); s.fillRect(0, y0, sw, y1 - y0); };
    drawGear(s, ch.id, 0, 0, 800, 1000, x, y, w, h); dk(0, H * .3, .78, 0); if (port) dk(y + h * .72, y + h + 1, 0, 1); }
  s.restore();
  s.strokeStyle = '#cf1722'; s.lineWidth = 3; s.beginPath(); s.moveTo(pts[1][0], pts[1][1]); s.lineTo(pts[2][0], pts[2][1]); s.stroke(); s.strokeStyle = '#ebe5d838'; s.lineWidth = 1; s.beginPath(); s.moveTo(pts[1][0] - 11, 0); s.lineTo(pts[2][0] - 11, H); s.stroke();
  MS.rain = Array.from({ length: 84 }, (_, i) => [hsh(i, 41), hsh(i, 42), .7 + hsh(i, 43) * .9, i % 3]);
}
function noiseCv(a) { const v = mkCv(1024, 768), c = v.getContext('2d'); c.globalAlpha = a; c.fillStyle = c.createPattern(grainTile(), 'repeat'); c.fillRect(0, 0, 1024, 768); return v; }
function drawMenuArt(t) {
  const cv = $('menuArt'), D = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight; if (!(W > 2 && H > 2)) return;
  if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
  if (MS.w !== W || MS.h !== H || MS.who !== SAVE.eq.char) menuScene(W, H);
  const c = cv.getContext('2d'), { u, gy, port } = MS; c.setTransform(D, 0, 0, D, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(MS.bg, 0, 0, W, H);
  if (!MS.last || t - MS.last > .4) MS.t0 = t; MS.last = t; // coming back to the menu: the slab slides in again
  const ein = 1 - Math.pow(1 - Math.min(1, (t - MS.t0) / .5), 3); let lr = 0, lb = 0;
  // police lights: two lamps back to back, turning slowly. A beam is widest when it points sideways and a flash when it points at you
  c.globalCompositeOperation = 'lighter';
  for (const [x, y, s, ph] of MS.cars) { const q = s * u * 1.05, by = y - 69 * q;
    for (const [d, gl, bm] of [[0, MS.red, MS.bR], [Math.PI, MS.blue, MS.bB]]) { const a = t * 2.1 + ph + d, X = Math.cos(a), Z = Math.sin(a), f = Math.max(0, Z), L = 560 * q; if (s > .8) { if (d) lb = Math.max(lb, f); else lr = Math.max(lr, f); }
      if (Z > -.35) { c.globalAlpha = .75 * (1 - Math.abs(Z) * .5); c.save(); c.translate(x, by); c.scale(X || .01, 1); c.drawImage(bm, 0, -44 * q, L, 88 * q); c.restore(); }
      const g = 40 + 170 * f * f; c.globalAlpha = .3 + .7 * f; c.drawImage(gl, x - g * q / 2, by - g * q / 2, g * q, g * q); c.globalAlpha = .1 + .34 * f; c.drawImage(gl, x - 340 * q, by - 220 * q, 680 * q, 440 * q); c.globalAlpha = .1 + .5 * f; c.drawImage(gl, x - 40 * q, gy + 4 * u, 80 * q, 380 * q); } } // on the wet ground
  { const [x, y] = MS.crane; c.globalAlpha = .35 + .65 * (Math.sin(t * 2) > .2); c.drawImage(MS.red, x - 9 * u, y - 9 * u, 18 * u, 18 * u); }
  { const f = (t + 6) % 17; if (f < .5) { c.globalAlpha = Math.max(0, (f < .1 ? .5 : f < .18 ? .08 : .34 * (1 - f / .5))) * .4; c.fillStyle = '#8fa9d8'; c.fillRect(0, 0, W, gy); } } // far lightning
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  // rain, drawn only where the yard shows
  const x0 = W * (port ? .5 : .34), rw = W - x0; c.lineCap = 'round';
  for (let j = 0; j < 3; j++) { c.strokeStyle = ['#a9bfe03d', '#a9bfe02b', '#c9d8f04d'][j]; c.lineWidth = [1, .8, 1.3][j]; c.beginPath(); for (const [rx, ry, sp, l] of MS.rain) { if (l !== j) continue; const y = ((ry + t * sp * 1.15) % 1) * (H + 60) - 40, x = x0 + ((rx + 1 - (y / H) * .06) % 1) * rw, n = (16 + sp * 16) * u; c.moveTo(x, y); c.lineTo(x - n * .16, y + n); } c.stroke(); }
  c.strokeStyle = '#c3d3ec55'; c.lineWidth = .9; c.beginPath(); for (let i = 0; i < 18; i++) { const p = (t * 1.7 + i / 18) % 1, n = Math.floor(t * 1.7 + i / 18), z = hsh(i, n, 5), x = x0 + hsh(i, n) * rw, y = gy + 8 * u + z * (H - gy), r = (2 + 7 * p) * (.5 + z) * u; c.moveTo(x + r, y); c.ellipse(x, y, r, r * .32, 0, 0, 6.283); } c.stroke();
  // the slab. The light of the cars also washes over the edge of the table
  const dx = (1 - ein) * -W * .75; c.drawImage(MS.slab, dx, 0, MS.sw, H);
  if (ein === 1) { c.save(); c.beginPath(); MS.pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.clip(); c.globalCompositeOperation = 'lighter'; const X = (MS.pts[1][0] + MS.pts[2][0]) / 2; for (const [a, v] of [[lr, MS.red], [lb, MS.blue]]) if (a > .02) { c.globalAlpha = a * .3; c.drawImage(v, X - W * .3, H * .1, W * .6, H * .9); } c.restore(); }
}

function startTutorial() { SFX.init(); wipe(() => { startLevel(-1, 0); UI.cur = 'game'; }); }
// ===== CALLING CARD (intro) =====
function callingCard(i, d) {
  const m = MAPS[i], th = THEMES[m.theme], me = CHARS.find(c => c.id === SAVE.eq.char) || CHARS[0];
  $('ccImg').src = modeThumb(m); $('ccPl').textContent = m.name;
  $('ccD').textContent = `${RUN_ON === 'night' ? 'Night' : RUN_ON ? 'Remix' : 'Job'} ${String(i + 1).padStart(2, '0')} · ${m.sub} · ${RUN_ON === 'night' ? 'NIGHTMARE' : DIFFS[d]}`;
  $('ccP').textContent = `To the staff of ${m.name}. Count it now, while it is still there. We will not be long.`;
  $('ccG').textContent = `Security: ${th.guard.name.toLowerCase()}s, on patrol from the start. ${RUN_ON === 'night' && (NIGHTS[i].in || NIGHTS[i].gum) ? 'Police are already inside.' : 'Police answer the first snatch.'}${i >= 2 || RUN_ON === 'night' ? ' Here they predict, flank and search cover.' : ''}`;
  $('ccBossT').textContent = STORY_ON != null ? 'Objective: ' + OBJ[CHAPTERS[STORY_ON].obj].txt : runNote(i) || STORY[i] || '';
  { const bc = $('ccBossC').getContext('2d'), s = 7.6; bc.clearRect(0, 0, 174, 174); drawPerson(bc, Object.assign({}, BOSS, { noShadow: true }), 87, 98 + 50 * s, 0, Math.PI / 2 - .35, s, false); }
  { const q = $('ccSeal').getContext('2d'), r = 84; q.clearRect(0, 0, 168, 168); q.save(); circ(q, r, r, r); q.clip(); q.fillStyle = '#12161e'; q.fillRect(0, 0, 168, 168); drawGear(q, me.id, ...GEAR_MASK, 0, 0, 168, 168); q.restore(); } // signed with the mask you wear
  const vents = m.vents && !(RUN_ON === 'night' && NIGHTS[i].vents); let entry = SAVE.entry || 'front'; if (!vents && entry === 'vent') entry = 'front';
  const opts = [['front', 'FRONT GATE', 'beside the van'], ['back', 'BACK ALLEY', 'by the manhole'], ['vent', 'VENT', 'already inside']].filter(([k]) => k !== 'vent' || vents);
  const drawE = () => { $('ccEntry').innerHTML = opts.map(([k, n, s]) => `<button data-e="${k}" class="${k === entry ? 'on' : ''}">${n}<small>${s}</small></button>`).join(''); $('ccEntry').querySelectorAll('button').forEach(b => b.onclick = ev => { ev.stopPropagation(); entry = SAVE.entry = b.dataset.e; persist(); SFX.click && SFX.click(); drawE(); }); };
  drawE(); const help = helpCard(i, d);
  wipe(() => { UI.cur = 'card'; show('card'); }); SFX.horn();
  const go = () => { $('card').onclick = null; SFX.init(); startLevel(i, d, entry); helpBuy(help()); UI.cur = 'game'; };
  setTimeout(() => { $('card').onclick = go; }, 350);
}

// ===== STORY: Mr. Sprinkles vs the Candy Council =====
const BOSS = { skin: '#b8947c', hair: '#6d7076', hs: 'short', jacket: '#1b1c21', dress: '#1b1c21', coat: true, shirt: '#6f6d70', scarf: '#4a1c22', pants: '#121318', glove: '#0b0b0e', shoe: '#0a0a0c', stubble: true, sack: false };
const STORY = [ // the boss's note on each calling card
  "Small job. A playground the Council uses as a drop point. Show me you can walk out with everything and leave nothing behind.",
  "The school says there is no sugar on site. The delivery records say otherwise. Take the vents if the halls get busy.",
  "Private party, paid for by the Council. Open water, few walls. Police are slow swimmers. Use that.",
  "The Megamall moves more Council stock than any place in the city. Get in, get it, get out before the doors seal.",
  "They hide the good stock behind the stalls. Everyone there knows a stranger. Borrow an outfit and stop being one.",
  "Hush Hall. A pin drop carries in there. One witness and the whole building knows. Be fast or be invisible.",
  "Apex Tower. The Council's books and the Council's stock, one roof. They count every piece. Tonight the count comes up short.",
  "Late show at the cinema. The ushers are on the Council's payroll. It is dark in there. Dark works for both sides.",
  "They ship by rail now. The 5:15 carries what is left of the city's supply. Be gone before it is.",
  "The museum keeps the Council's prize behind glass. The Golden Gobstopper. Clean hands, steady pace.",
  "The Council rented a whole fairground to celebrate. Crowds, noise, lights. Best cover you will get. Worst exit.",
  "Last job. The plane leaves tonight with everything they ever took from this city. It does not leave the ground.",
];
const ENDING = "The plane never left. Crunch signed her statement at dawn, and Gumdrop read every page twice. The crates went back out on the same trucks they came in on. No names on the paperwork. That was the deal. Keep the mask somewhere dry. There is always another city, and somebody always decides they own it.";

// ===== CUTSCENES =====
const LAMP_L = { side: -1, dark: .6, rim: [255, 205, 140] }, LAMP_R = { side: 1, dark: .6, rim: [255, 205, 140] }, STREET_L = { side: 1, dark: .58, rim: [255, 186, 116] };
const resRow = ([a, b, k = '']) => `<div${k ? ` class="${k}"` : ''}><span>${a}</span>${b == null ? '' : `<span>${b}</span>`}</div>`;
const report = (head, id, rows, foot = '') => `<div id="res"><h3>${head}<small>${id}</small></h3>${rows.filter(Boolean).map(resRow).join('')}${foot}</div>`; // the typed sheet
const fileNo = () => String(1000 + Math.floor(hsh(G ? G.mi + 3 : 1, G ? G.stolen : 2, 17) * 8999));
const Scenes = {
  raf: 0,
  tutDone() {
    const first = !SAVE.tutDone, give = first ? 100 : 0; SAVE.tutDone = true; SAVE.candy += give; persist();
    const ch = G.ch, me = Object.assign({}, ch.look, { sack: false });
    const skills = ['LIFT WITHOUT CONTACT', 'STAY HIDDEN', 'MOVE THROUGH VENTS', 'CHANGE APPEARANCE', 'REACH THE VAN'];
    const T_CARD = 2.2, T_SK = 2.9, T_STAMP = T_SK + skills.length * .34 + .3;
    const fired = {}, once = (k, f) => { if (!fired[k]) { fired[k] = 1; if (!Scenes.quiet) f(); } };
    this.run((c, W, H, t) => {
      const V = stage(W, H), K = V.K; hideoutBG(c, V, t);
      const wk = clamp(t / .9, 0, 1); act(c, V, 'boss', BOSS, 27, -2, t, Math.PI / 2 + .45, 1, false, LAMP_L); act(c, V, 'me', me, -60 + 33 * easeOut(wk), -2, t, wk < 1 ? 0 : Math.PI / 2 - .4, 1, wk < 1, LAMP_R);
      c.save(); c.translate(V.cx, V.fy - 24 * K); c.scale(K, K); paintTable(c, 90, 24, 11); duffelBag(c, -27, 7, .8, 1); cashStack(c, 24, 6, 4); cashStack(c, 31, 7, 2); c.restore(); vignette(c, W, H);
      if (t > .9 && t < T_CARD) subtitle(c, V, 'SPRINKLES', LINES.boss[0], Math.min((t - .9) * 5, (T_CARD - t) * 5), 'boss');
      if (t > T_CARD) { // the crew file, laid over the scene
        const k = easeOut(clamp((t - T_CARD) / .35, 0, 1)); cutBlack(c, W, H, .5 * k); const room = V.wide ? W * .6 : W * .92, cw = Math.min(room, H * (V.wide ? .82 : .5), 560), ch2 = cw * .66, x0 = V.cx - cw / 2, y0 = (V.wide ? H * .5 : H * .3) - ch2 / 2 + (1 - k) * 60, u = cw / 100;
        c.save(); c.globalAlpha = k; c.translate(V.cx, y0 + ch2 / 2); c.rotate(-.022); c.translate(-V.cx, -y0 - ch2 / 2); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x0 + u * 1.2, y0 + u * 1.6, cw, ch2); c.fillStyle = '#8f7c55'; c.fillRect(x0 - u * 1.6, y0 - u * 1.6, cw + u * 3.2, ch2 + u * 3.2); c.fillRect(x0 + u * 58, y0 - u * 5, u * 30, u * 5); c.fillStyle = '#cfc8b4'; c.fillRect(x0, y0, cw, ch2);
        c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#1b1a17'; c.font = `${Math.round(u * 6.4)}px Anton`; c.fillText('CREW FILE', x0 + u * 5, y0 + u * 7); c.font = `${Math.round(u * 2.6)}px 'Special Elite'`; c.textAlign = 'right'; c.fillText('KEEP OFF SITE', x0 + cw - u * 5, y0 + u * 7.4); c.fillRect(x0 + u * 5, y0 + u * 11.6, cw - u * 10, Math.max(1, u * .3));
        const pw = u * 26, ph = u * 33, px = x0 + u * 5, py = y0 + u * 15; c.fillStyle = '#e4dfd2'; c.fillRect(px - u, py - u, pw + u * 2, ph + u * 5); c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip(); c.fillStyle = '#39424b'; c.fillRect(px, py, pw, ph); filmPerson(c, 'photo', me, px + pw / 2, py + ph * 1.94, 0, Math.PI / 2, u * .97, false, { side: -1, dark: .4 }); c.restore(); c.fillStyle = '#1b1a17'; c.textAlign = 'center'; c.font = `${Math.round(u * 2.7)}px 'Special Elite'`; c.fillText(ch.name.toUpperCase(), px + pw / 2, py + ph + u * 2.2, pw);
        const lx = px + pw + u * 6, f2 = Math.max(8.5, u * 3.1); skills.forEach((sk, i) => { const ts = T_SK + i * .34; if (t < ts) return; once('sk' + i, () => SFX.tone(420, .03, 'square', .03)); const y = py + u * 3 + i * u * 7.4; c.strokeStyle = '#1b1a17'; c.lineWidth = Math.max(1, u * .32); c.strokeRect(lx, y - u * 1.7, u * 3.4, u * 3.4); c.strokeStyle = '#8c1a22'; c.lineWidth = Math.max(1.4, u * .7); c.beginPath(); c.moveTo(lx + u * .6, y); c.lineTo(lx + u * 1.5, y + u * 1.1); c.lineTo(lx + u * 4, y - u * 2.2); c.stroke(); typeLine(c, sk, lx + u * 6, y + u * .3, f2, t - ts, { col: '#1b1a17', cps: 60 }); });
        if (t > T_STAMP) { once('stamp', () => { SFX.noise(.12, .14); SFX.tone(110, .16, 'square', .06, -40); }); const q = easeOut(clamp((t - T_STAMP) / .12, 0, 1)); c.save(); c.translate(x0 + cw * .74, y0 + ch2 * .84); c.rotate(-.1); c.scale(1.5 - .5 * q, 1.5 - .5 * q); c.globalAlpha = q * .85; c.strokeStyle = c.fillStyle = '#8c1a22'; c.lineWidth = u * .7; c.strokeRect(-u * 17, -u * 4.6, u * 34, u * 9.2); c.font = `${Math.round(u * 6)}px Anton`; c.textAlign = 'center'; c.fillText('ON THE CREW', 0, u * .3, u * 31); c.restore(); }
        c.restore(); filmTitle(c, 'TRAINING COMPLETE', V.cx, Math.max(H * .065 + 36, H * .1), fitTitle('TRAINING COMPLETE', V.wide ? W * .62 : W, 46), t - T_STAMP); }
      letterbox(c, W, H, V.wide ? 1 : .6); cutBlack(c, W, H, 1 - t * 3);
    }, report('CREW REPORT', 'NO. 0001', [['Training', 'Passed'], ['Status', 'Active'], ['Next', 'First job']], `<div class="tot">${give ? `<span data-n="${give}">+${money(give)}</span>` : '<span>READY</span>'}</div>`) + `<div class="btns"><button class="btn yel" id="sGo">${ICO.play}START HEIST</button><button class="btn" id="sAgain">${ICO.retry}REPLAY TUTORIAL</button><button class="btn red" id="sMenu">${ICO.home}MENU</button></div>`, T_STAMP + .9);
    $('sGo').onclick = () => UI.go('sel'); $('sMenu').onclick = () => UI.go('menu'); $('sAgain').onclick = () => startTutorial();
  },
  ending() { // three shots: the airfield, the street at dawn, the roof
    const me = Object.assign({}, (G && G.ch ? G.ch : CHARS.find(c => c.id === SAVE.eq.char) || CHARS[0]).look, { sack: false });
    const crunch = Object.assign({}, CHAIR_LOOK, { cuffed: true }), off = Object.assign({ skin: '#b98a62', hair: '#1d1712', hs: 'short' }, COPSKINS[0].look, { torch: false }), T_B = 5.2, T_C = 10.2, T_END = 13.4;
    const fired = {}, once = (k, f) => { if (!fired[k]) { fired[k] = 1; if (!Scenes.quiet) f(); } };
    this.run((c, W, H, t) => {
      if (t < T_B) {
        const V = stage(W, H, true, W > H * 1.1 ? .74 : .6); once('siren', () => { SFX.tone(520, 1.4, 'sine', .02, 180); SFX.tone(700, 1.4, 'sine', .02, -180, 1.4); }); setArt(c, 'run', V, paintRunway); const L = { side: 1, dark: .55, rim: [255, 214, 160] }, d = clamp((t - .6) / 3.6, 0, 1) * 34, mv = t > .6 && t < 4.2;
        inUnits(c, V, () => { carSide(c, V.wide ? 92 : 62, 12, .86, true); carLights(c, V.wide ? 92 : 62, 12, .86, t); });
        act(c, V, 'off', off, -39 + d, 13, t + .3, mv ? 0 : Math.PI / 2 - .5, 1, mv, L); act(c, V, 'crunch', crunch, -20 + d, 14, t, mv ? .1 : Math.PI / 2 - .3, 1, mv, L); act(c, V, 'gum', GUM_LOOK, V.wide ? 56 : 38, 16, t, Math.PI - .5, 1, false, L);
        typeLine(c, 'CITY AIRFIELD, 04:52', W * .05, H - Math.max(24, H * .075) - 30, Math.min(20, W / 22), t - .5); if (t > 2.4) subtitle(c, { W, H: H - (V.wide ? 0 : 64) }, V.wide ? 'GUMDROP' : '', LINES.arrest[0], Math.min((t - 2.4) * 4, (T_B - t) * 4), 'gum'); vignette(c, W, H); cutBlack(c, W, H, Math.max(1 - t * 2, (t - T_B + .35) * 3));
      } else if (t < T_C) {
        const e = t - T_B, V = stage(W, H, true, .62), off2 = 292 - (V.R + V.L) / 2 + e * 1.6; drawStreet(c, V, t, off2, 0); cutBlack(c, W, H, 0); c.fillStyle = 'rgba(214,150,110,.13)'; c.fillRect(0, 0, W, H); const L = { side: 1, dark: .4, rim: [255, 196, 140] };
        inUnits(c, V, () => { for (const [x, y, w, h, o] of [[-34, 4, 17, 13, 1], [-15, 4, 15, 11, 1], [-26, -9, 16, 11, 1], [3, 5, 17, 13, 1], [22, 4, 14, 10, 0]]) crate(c, x - e * 1.6, y, w, h, '#5a4630', !!o); });
        [[TIMMY_LOOK, -52, 8, .1], [SC_KIDS[0], 50, 9, 3.0], [SC_KIDS[1], 38, 13, 3.4], [SC_FOLK[0], -68, 9, .1], [SC_FOLK[1], 68, 11, 3.1]].forEach(([o, x, y, f], i) => { if (Math.abs(x) < V.R - 6) { const arr = Math.max(0, 1 - e / (1.4 + i * .3)), s = x < 0 ? -1 : 1; act(c, V, 'st' + i, o, x + s * arr * 40 - e * 1.6, y, t + i, f, 1, arr > 0, L); } });
        typeLine(c, 'BY SUNRISE IT WAS BACK ON EVERY STREET', W * .05, H - Math.max(24, H * .075) - 30, Math.min(20, W / 26), e - .8, { cps: 22 }); vignette(c, W, H); cutBlack(c, W, H, Math.max(1 - e * 2, (e - T_C + T_B + .35) * 3));
      } else {
        const e = t - T_C, V = stage(W, H, true, W > H * 1.1 ? .86 : .8), S = stage(W, H), x = (S.cx - V.cx) / V.K; setArt(c, 'roof', V, paintRoof); const L = { side: 1, dark: .74, rim: [255, 178, 120], w: .6 };
        act(c, V, 'boss', BOSS, x + 14, 9, t, -1.25, 1, false, L); act(c, V, 'me', me, x - 12, 10, t, -1.85, 1, false, L); vignette(c, W, H, .8); filmTitle(c, 'NO MORE COUNCIL', S.cx, H * .14 + 14, fitTitle('NO MORE COUNCIL', V.wide ? W * .62 : W, 58), e - .8); cutBlack(c, W, H, 1 - e * 1.6);
      }
      letterbox(c, W, H, 1);
    }, `<div id="res" class="letter"><h3>MR. SPRINKLES<small>NO RETURN ADDRESS</small></h3><p>${ENDING}</p></div><div class="btns"><button class="btn yel" id="sMenu">${ICO.home}MENU</button></div>`, T_END);
    $('sMenu').onclick = () => { G = null; UI.go('menu'); };
  },
  run(drawFn, ui, uiDelay, stop = 0) { // stop: a moment on the way where a tap halts first (the newspaper)
    FX.show(false);
    cancelAnimationFrame(this.raf); show('scene'); UI.cur = 'scene'; const cv = $('scv'), u = $('sceneUI'); u.className = ''; u.innerHTML = ui;
    let t0 = performance.now(), shown = false, skip = false; this.quiet = false;
    // tap the scene to jump straight to the results
    cv.onclick = () => { if (!shown) skip = true; };
    // the report is typed line by line, then the total counts up
    const typeIn = () => { const L = [...u.querySelectorAll('#res > *')], me = this.raf; L.forEach((e, i) => { e.style.animationDelay = i * .11 + 's'; if (i) setTimeout(() => { if (UI.cur === 'scene' && u.contains(e)) SFX.tone(380 + (i % 3) * 40, .025, 'square', .022); }, i * 110); }); void me; return L.length * 110; };
    const countUp = () => { for (const e of u.querySelectorAll('[data-n]')) { const N = +e.dataset.n, s0 = performance.now(); let lastTick = 0; const st = now => { const k = Math.min(1, (now - s0) / 900), v = Math.round(N * (1 - (1 - k) ** 3)); e.textContent = '+' + money(v); if (now - lastTick > 70 && k < 1) { lastTick = now; SFX.tone(500 + k * 300, .025, 'square', .02); } if (k < 1 && UI.cur === 'scene') requestAnimationFrame(st); else { e.textContent = '+' + money(N); e.parentNode.classList.add('done'); } }; requestAnimationFrame(st); } };
    const fr = now => { if (UI.cur === 'scene') this.raf = requestAnimationFrame(fr); if (skip) { skip = false; const to = now - t0 < stop * 1000 ? stop : uiDelay; t0 = Math.min(t0, now - to * 1000 - 1); this.quiet = true; } let t = (now - t0) / 1000; const W = innerWidth, H = innerHeight, D = Math.min(devicePixelRatio || 1, 2); if (!(W > 2 && H > 2)) return; try { if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); } const c = cv.getContext('2d'); c.setTransform(D, 0, 0, D, 0, 0); drawFn(c, W, H, t); this.quiet = false; if (!shown && t > uiDelay) { shown = true; u.classList.add('on'); for (const e of u.querySelectorAll('[data-n]')) e.textContent = '+' + money(0); setTimeout(countUp, typeIn()); } } catch (err) { console.error(err); } };
    this.raf = requestAnimationFrame(fr);
  },
  jail() {
    const ch = G.ch, why = G.why, mi = G.mi, d = G.diff;
    const kept = Math.max(5, Math.round(G.stolen * 6 * (1 + Math.max(0, mi) * .15) * DM[d] * G.mods.reward)); SAVE.candy += kept; persist();
    const stole = G.stolen, place = G.map ? G.map.name : 'Training yard';
    const gum = G.story != null && CHAPTERS[G.story] && CHAPTERS[G.story].gum;
    const copL = gum ? GUM_LOOK : Object.assign({ skin: '#b98a62', hair: '#1d1712', hs: 'short' }, COPSKINS.find(s => s.id === pick(SAVE.eqSkins || ['classic']))?.look || COPSKINS[0].look, { torch: false });
    const quip = pick(gum ? LINES.gumCell : LINES.cell);
    const line = pick(LINES.caught);
    const cuffed = Object.assign({}, ch.look, { cuffed: true, sack: false, cape: null }), bare = Object.assign({}, cuffed, { mask: null, hat: null });
    const fired = {}, once = (k, f) => { if (!fired[k]) { fired[k] = 1; if (!Scenes.quiet) f(); } };
    const flashAt = [.7, 1.75], num = fileNo();
    // timeline (seconds): two booking photos, then the cell
    const T_CELL = 2.7, T_SLIDE = 3.7, T_SHUT = 4.45, T_LOCK = 4.9, T_LEAVE = 5.3;
    this.run((c, W, H, t) => {
      if (t > .05) once('c1', () => { SFX.tone(2400, .03, 'square', .05); SFX.tone(1700, .05, 'square', .04, 0, .03); SFX.tone(2600, .03, 'square', .05, 0, .3); });
      flashAt.forEach((f, i) => { if (t > f) once('fl' + i, () => { SFX.noise(.06, .12); SFX.tone(3200, .5, 'sine', .012, 900, .08); }); });
      if (t > T_SLIDE) once('slide', () => SFX.noise(.6, .05)); if (t > T_SHUT) once('clang', () => { SFX.noise(.3, .16); SFX.tone(190, .5, 'square', .05, -30); SFX.tone(1250, .7, 'triangle', .04); });
      if (t > T_LOCK) once('lock', () => { SFX.tone(1500, .04, 'square', .05); SFX.tone(900, .06, 'square', .05, 0, .06); }); if (t > T_LEAVE) once('steps', () => { for (let i = 0; i < 6; i++) SFX.tone(95, .07, 'sine', .1, -30, i * .42); });
      if (t < T_CELL) { // ----- booking photos: masked from the front, then without the mask from the side -----
        const V = stage(W, H, true, 1.35), two = t > 1.3, fl = Math.max(...flashAt.map(f => t > f ? Math.max(0, 1 - (t - f) / .55) : 0)); setArt(c, 'book', V, paintBooking); const L = { side: -1, dark: .42 - fl * .3, box: { hw: 25, up: 74, down: 7 }, ek: Math.round(fl * 6) };
        c.save(); c.globalAlpha = .3 + fl * .3; filmPerson(c, 'bookS', two ? bare : cuffed, V.cx + 7 * V.K, V.fy + 4 * V.K, t, two ? Math.PI : Math.PI / 2, V.K * 1.02, false, { flat: '#04060b' }); c.restore(); filmPerson(c, 'book', two ? bare : cuffed, V.cx, V.fy + 6 * V.K, t, two ? Math.PI : Math.PI / 2, V.K, false, L);
        cutBlack(c, W, H, .34 * (1 - fl)); if (fl > 0) { c.fillStyle = `rgba(226,236,255,${fl * fl * .42})`; c.fillRect(0, 0, W, H); } const f = Math.min(22, W / 20), y = H - Math.max(24, H * .075) - f * 3.6; typeLine(c, `BOOKING ${num}   ${two ? 'SIDE' : 'FRONT'}`, W * .06, y, f, t, { plate: 'rgba(6,8,12,.72)', cps: 40 }); typeLine(c, `KNOWN AS ${ch.name.toUpperCase()}`, W * .06, y + f * 1.9, f, t - .4, { plate: 'rgba(6,8,12,.72)', cps: 40 }); vignette(c, W, H); letterbox(c, W, H); cutBlack(c, W, H, Math.max(1 - t * 5, (t - T_CELL + .18) * 6, .9 - Math.abs(t - 1.3) * 9)); return;
      }
      // ----- the cell -----
      const V = stage(W, H), K = V.K, jolt = t > T_SHUT && t < T_SHUT + .3 ? (T_SHUT + .3 - t) * 8 * Math.sin(t * 60) : 0; c.save(); c.translate(jolt, 0); setArt(c, 'cell', V, paintCell);
      act(c, V, 'cell', bare, 26, -3, t, Math.PI / 2 - .12, 1, false, { side: -1, dark: .66, rim: [150, 186, 232], pose: sitPose, noShade: 1 });
      inUnits(c, V, () => { // bars, and the door that slides across
        motes(c, t, -44, -80, 60, 78, 26, '#c5d8f2', .5); const open = 1 - clamp((t - T_SLIDE) / (T_SHUT - T_SLIDE), 0, 1) ** 1.7, d0 = 4, d1 = 48, y1 = 12; for (let x = d0 - 5.5; x > V.L; x -= 11) cellBar(c, x, V.T, y1); for (let x = d1 + 5.5; x < V.R; x += 11) cellBar(c, x, V.T, y1);
        for (const y of [-78, -14]) { box(c, V.L, y, d0 - V.L, 2.6, lg(c, 0, y, 0, y + 2.6, '#5d6b7c', '#0d1015')); box(c, d1, y, V.R - d1, 2.6, lg(c, 0, y, 0, y + 2.6, '#5d6b7c', '#0d1015')); } c.save(); c.translate(open * 44, 0); for (let x = d0 + 5.5; x < d1; x += 11) cellBar(c, x, V.T, y1 - 1, 2.8); for (const y of [-78, -27, -14]) box(c, d0, y, d1 - d0, 3, lg(c, 0, y, 0, y + 3, '#6f7f92', '#0d1015')); box(c, d0 - 1.6, V.T, 3.2, y1 - 1 - V.T, lg(c, d0 - 1.6, 0, d0 + 1.6, 0, '#7e90a6', '#12161c')); box(c, d0 - 3, -30, 6.4, 8, '#12161c'); box(c, d0 - 2.2, -29.2, 4.8, 6.4, '#39424e'); c.restore(); box(c, V.L, y1 - 1, V.R - V.L, 3, lg(c, 0, y1 - 1, 0, y1 + 2, '#39424e', '#07090c'));
        // evidence table in front, under its own lamp
        const ex = Math.max(V.L + 19, -48), ey = V.wide ? 8 : 10; c.save(); c.translate(ex, ey); softGlow(c, 0, -14, 34, AMBER, .5); paintTable(c, 40, 26, 6); evidenceBag(c, -6, 4, .92, ch.look); duffelBag(c, 11, 4.5, .56); c.restore();
      });
      if (t < T_LEAVE + 3) { const mv = t > T_LEAVE, x = mv ? 60 + (t - T_LEAVE) * 34 : 60; act(c, V, 'cop', copL, x, 20, t, mv ? 0 : Math.PI + .5, 1.12, mv, { side: -1, dark: .86, rim: [120, 150, 190], edge: .5 }); }
      c.restore(); vignette(c, W, H); if (t > T_CELL + .2 && t < T_SHUT + .1) subtitle(c, V, gum ? 'GUMDROP' : 'OFFICER', quip, Math.min((t - T_CELL - .2) * 5, (T_SHUT + .1 - t) * 5), gum ? 'gum' : 'cop1');
      fadeTop(c, W, H * .34, (t - T_SHUT) * 3); const BS = Math.min(76, W / 7, H * .13), by = Math.max(20, H * .065) + BS * .8 + H * .012; filmTitle(c, 'BUSTED', V.cx, by, BS, t - T_SHUT); if (t > T_SHUT + .4) typeLine(c, V.wide || t < 9 ? why.replace(/!+$/, '.') : '', V.cx, by + BS * 1.15, Math.min(18, W / 24), t - T_SHUT - .4, { align: .5, plate: 'rgba(5,7,11,.7)', cps: 34 });
      if (H > 480 && t > T_LEAVE + 1.2 && t < T_LEAVE + 4.4) sayNear(c, V, 26, -56, line, Math.min((t - T_LEAVE - 1.2) * 3, (T_LEAVE + 4.4 - t) * 3), 'you');
      letterbox(c, W, H, V.wide ? 1 : .6); cutBlack(c, W, H, 1 - (t - T_CELL) * 4);
    }, report('CHARGE SHEET', `NO. ${num}`, [['Subject', ch.name], ['Location', place], ['Charge', stole ? `Theft, ${stole} count${stole > 1 ? 's' : ''}` : 'Attempted theft'], ['Property', stole ? 'Recovered in part' : 'One mask, one bag'], ['Missed in the search', '+' + money(kept)]], `<div class="tot"><span data-n="${kept}">+${money(kept)}</span></div>`) + `<div class="btns"><button class="btn yel" id="sRetry">${ICO.retry}TRY AGAIN</button><button class="btn" id="sMaps">${ICO.map}MAPS</button><button class="btn red" id="sMenu">${ICO.home}MENU</button></div>`, T_SHUT + .5);
    $('sRetry').onclick = () => { SFX.click(); if (mi < 0) startTutorial(); else callingCard(mi, d); }; // retry: pick your entry again
    $('sMaps').onclick = () => { G = null; UI.go('sel'); };
    $('sMenu').onclick = () => { G = null; UI.go('menu'); };
    if (G.story != null) storyLose();
  },
  // ===== TRACKING REPLAY: the whole route again on the camera operator's floor plan, sped up, then the getaway =====
  replay() {
    const R = G.rec, n = R.length, map = MAPS[G.mi];
    const real = n * .12, dur = clamp(real / 9, 3.2, 6.5), HOLD = .9; // play ~9x faster, 3-6.5 seconds
    let mapC = null, mapS = 0, done = false, base = null;
    const next = () => { if (done) return; done = true; setTimeout(() => { if (G) this.van(); }, 0); };
    const fired = {}, once = (k, f) => { if (!fired[k]) { fired[k] = 1; if (!Scenes.quiet) f(); } };
    const jump = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > TILE * 2.5; // vents: break the line
    let lastSteal = -1;
    this.run((c, W, H, t) => {
      if (done) return;
      const top = Math.max(94, H * .13), bot = 60, s = Math.min((W - 28) / (MW * TILE), (H - top - bot) / (MH * TILE)), mw = MW * TILE * s, mh = MH * TILE * s, ox = (W - mw) / 2, oy = top + (H - top - bot - mh) / 2, X = x => ox + x * s, Y = y => oy + y * s, D = Math.min(devicePixelRatio || 1, 2), u = Math.max(.62, Math.min(1.25, s));
      if (!base || mapS !== `${W}x${H}`) { // the drained camera picture, scan lines and grid: painted once
        mapS = `${W}x${H}`; mapC = mapC || drawMapCanvas(map, Math.min(2, Math.max(.5, s * D))); base = document.createElement('canvas'); base.width = Math.round(W * D); base.height = Math.round(H * D); const b = base.getContext('2d'); b.scale(D, D); b.fillStyle = '#05080a'; b.fillRect(0, 0, W, H); const pad = mapC.pad || 3, sc = mapC.scale; b.drawImage(mapC.cv, pad * TILE * sc, pad * TILE * sc, MW * TILE * sc, MH * TILE * sc, ox, oy, mw, mh);
        b.save(); b.beginPath(); b.rect(ox, oy, mw, mh); b.clip(); b.globalCompositeOperation = 'saturation'; b.fillStyle = '#5b6b66'; b.fillRect(ox, oy, mw, mh); b.globalCompositeOperation = 'source-over'; b.fillStyle = 'rgba(5,16,17,.58)'; b.fillRect(ox, oy, mw, mh); b.fillStyle = 'rgba(0,0,0,.2)'; for (let y = oy; y < oy + mh; y += 3) b.fillRect(ox, y, mw, 1); b.strokeStyle = 'rgba(150,205,195,.09)'; b.lineWidth = 1; b.beginPath(); for (let i = 0; i <= MW; i += 2) { b.moveTo(X(i * TILE), oy); b.lineTo(X(i * TILE), oy + mh); } for (let i = 0; i <= MH; i += 2) { b.moveTo(ox, Y(i * TILE)); b.lineTo(ox + mw, Y(i * TILE)); } b.stroke();
        b.fillStyle = 'rgba(160,205,196,.4)'; b.font = '500 9px Oswald'; b.textAlign = 'left'; b.textBaseline = 'top'; if (s > .7) for (let i = 0; i < MW; i += 4) b.fillText(String.fromCharCode(65 + i / 4), X(i * TILE) + 3, oy + 3); b.restore();
        const g = b.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .4, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); b.fillStyle = g; b.fillRect(0, 0, W, H); b.strokeStyle = 'rgba(170,215,205,.55)'; b.lineWidth = 2; b.beginPath(); for (const [x, y, dx, dy] of [[ox, oy, 1, 1], [ox + mw, oy, -1, 1], [ox, oy + mh, 1, -1], [ox + mw, oy + mh, -1, -1]]) { b.moveTo(x + dx * 22, y); b.lineTo(x, y); b.lineTo(x, y + dy * 22); } b.stroke(); }
      c.drawImage(base, 0, 0, W, H);
      const k = clamp(t / dur, 0, 1), fi = k * (n - 1), i = Math.floor(fi), f = fi - i, A = R[i], B = R[Math.min(n - 1, i + 1)];
      // your route: a wide faint line under a thin sharp one
      const mark = [];
      for (const [w, col] of [[7 * u, 'rgba(236,186,92,.16)'], [1.8 * u, '#ecba5c']]) {
        c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(X(R[0].x), Y(R[0].y));
        for (let j = 1; j <= i; j++) { if (jump(R[j - 1], R[j])) { c.moveTo(X(R[j].x), Y(R[j].y)); mark.push(R[j - 1], R[j]); } else c.lineTo(X(R[j].x), Y(R[j].y)); }
        if (!jump(A, B)) c.lineTo(X(A.x + (B.x - A.x) * f), Y(A.y + (B.y - A.y) * f)); c.stroke();
      }
      c.strokeStyle = 'rgba(236,186,92,.6)'; c.lineWidth = 1; for (const q of mark) c.strokeRect(X(q.x) - 5 * u, Y(q.y) - 5 * u, 10 * u, 10 * u); // where you used a vent
      { const q = R[0]; c.fillStyle = '#ecba5c'; circ(c, X(q.x), Y(q.y), 2.6 * u); c.fill(); }
      // targets: a small corner bracket, crossed out once the pocket is empty
      const r = Math.max(5, 9 * u); c.lineWidth = 1.5;
      A.k.forEach((kp, j) => {
        let q = kp, gone = false; if (!q) { let st = 0; while (st < n && R[st].k[j]) st++; q = R[Math.max(0, st - 1)].k[j]; gone = true; if (st > lastSteal) { lastSteal = st; once('snatch' + j, () => SFX.tone(620, .05, 'square', .03)); } } if (!q) return; const x = X(q[0]), y = Y(q[1]);
        if (gone) { c.strokeStyle = 'rgba(160,190,184,.5)'; c.beginPath(); c.moveTo(x - r * .5, y - r * .5); c.lineTo(x + r * .5, y + r * .5); c.moveTo(x + r * .5, y - r * .5); c.lineTo(x - r * .5, y + r * .5); c.stroke(); }
        else { c.strokeStyle = '#e8e6dc'; c.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(x + a * r, y + b * r * .4); c.lineTo(x + a * r, y + b * r); c.lineTo(x + a * r * .4, y + b * r); } c.stroke(); c.fillStyle = '#e8e6dc'; c.fillRect(x - 1.3, y - 1.3, 2.6, 2.6); }
      });
      // police: a dot in a ring, red while they were chasing
      for (const [cx2, cy2, ch] of A.c) { const x = X(cx2), y = Y(cy2), col = ch ? [255, 60, 52] : [96, 156, 235]; softGlow(c, x, y, r * 3.4, col, ch ? .55 : .3); c.fillStyle = `rgb(${col})`; circ(c, x, y, r * .42); c.fill(); c.strokeStyle = `rgba(${col},.8)`; c.lineWidth = 1.2; circ(c, x, y, r * .9); c.stroke(); }
      if (A.g) { c.strokeStyle = '#b98a58'; c.lineWidth = 1.4; circ(c, X(A.g[0]), Y(A.g[1]), r * .5); c.stroke(); }
      // you: a bright arrow, hollow while hidden
      const px = jump(A, B) ? A.x : A.x + (B.x - A.x) * f, py = jump(A, B) ? A.y : A.y + (B.y - A.y) * f; { let j = Math.min(n - 1, i + 2), q = Math.max(0, i - 2); const an = Math.atan2(R[j].y - R[q].y, R[j].x - R[q].x), z = Math.max(8, 13 * u); softGlow(c, X(px), Y(py), z * 2.6, [255, 200, 96], .55); c.save(); c.translate(X(px), Y(py)); c.rotate(an); c.beginPath(); c.moveTo(z, 0); c.lineTo(-z * .7, -z * .7); c.lineTo(-z * .3, 0); c.lineTo(-z * .7, z * .7); c.closePath(); c.lineWidth = 1.6; c.strokeStyle = '#fff1cf'; if (!A.h) { c.fillStyle = '#ffd98e'; c.fill(); } else { c.fillStyle = 'rgba(10,16,16,.8)'; c.fill(); } c.stroke(); c.restore(); }
      // header, clock, legend
      const secs = Math.round(k * real), clock = `02:${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`, fs2 = clamp(W / 48, 13, 19); c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#e9ecea'; c.font = `${Math.round(clamp(W / 26, 22, 36))}px Anton`; c.fillText('ROUTE REVIEW', ox, oy - 45); c.font = `${Math.round(fs2 * .8)}px 'Special Elite'`; c.fillStyle = '#9db8b2'; c.fillText(`${map.name.toUpperCase()}, ALL CAMERAS`, ox, oy - 13);
      c.textAlign = 'right'; c.fillStyle = Math.floor(t * 1.4) % 2 ? '#b3222c' : '#4d1318'; circ(c, ox + mw - 5, oy - 45, 5); c.fill(); c.fillStyle = '#cfdad6'; c.font = `700 ${Math.round(fs2)}px Oswald`; c.fillText(clock, ox + mw - 17, oy - 44);
      const by = oy + mh + 20; c.font = `500 ${Math.round(fs2 * .76)}px Oswald`; c.textAlign = 'left'; let lx = ox; for (const [col, txt] of [['#ecba5c', 'YOU'], ['#e8e6dc', 'TARGET'], ['#609ceb', 'POLICE'], ['#ff3c34', 'PURSUIT']]) { c.fillStyle = col; c.fillRect(lx, by - 4, 8, 8); c.fillStyle = '#9db8b2'; c.fillText(txt, lx + 13, by + 1); lx += c.measureText(txt).width + 30; } c.textAlign = 'right'; c.fillStyle = '#8ba39d'; c.fillText(W < 500 ? 'TAP TO SKIP' : `x${Math.round(real / dur)}   TAP TO SKIP`, ox + mw, by + 1);
      c.fillStyle = 'rgba(160,205,196,.2)'; c.fillRect(ox, by + 16, mw, 2); c.fillStyle = '#ecba5c'; c.fillRect(ox, by + 16, mw * k, 2);
      if (k >= 1) { const e = t - dur; once('end', () => SFX.tone(520, .2, 'triangle', .05, 120)); const gs = Math.min(34, W / 18), txt = G.viaExit ? 'SIGNAL LOST UNDERGROUND' : 'SUBJECT LEFT THE AREA', w = txt.length * gs * .52; c.save(); c.globalAlpha = clamp(e / .15, 0, 1); c.fillStyle = 'rgba(5,8,10,.86)'; c.fillRect(W / 2 - w / 2 - 18, oy + mh / 2 - gs, w + 36, gs * 2); c.fillStyle = '#b3222c'; c.fillRect(W / 2 - w / 2 - 18, oy + mh / 2 - gs, 5, gs * 2); c.restore(); c.save(); c.globalAlpha = clamp(e / .15, 0, 1); c.font = `${Math.round(gs)}px Anton`; c.textBaseline = 'middle'; c.fillStyle = '#eceae4'; spaced(c, txt, W / 2, oy + mh / 2 + 1, gs * .05, .5); c.restore(); if (e > HOLD) next(); }
    }, '', 999);
    $('scv').onclick = () => next(); // tap: straight to the getaway
  },
  van() {
    if (G.tut) return this.tutDone();
    const mi = G.mi, d = G.diff, m = MAPS[mi], run = G.run, book = runBook(run), wasDone = cleared(mi), cl = runClears(run, m.id).slice(), first = !cl[d], r = rewardFor(mi, d);
    const per = G.total * 5, base = r.win + per + (first ? r.first : 0), bonus = Math.round(base * (G.mods.reward - 1)), gold = G.vault && G.vault.gold ? VAULT_PAY(mi) : 0, cash = lootPay(), total = base + bonus + gold + cash;
    const wasNextLocked = mi + 1 < MAPS.length && !mapUnlocked(mi + 1);
    // star rating: escaped / never chased / no tattles
    const stars = [true, G.stat.chased === 0, G.stat.tattled === 0], nStars = stars.filter(Boolean).length;
    book.stars = book.stars || {}; const best = (book.stars[m.id] || [0, 0, 0]).slice(), newBest = nStars > best[d]; best[d] = Math.max(best[d], nStars); book.stars[m.id] = best;
    const stash0 = SAVE.haul || 0; SAVE.haul = stash0 + G.total;
    if (gold) SAVE.vault = Object.assign({}, SAVE.vault, { [m.id]: true });
    const news = paperNews(total), T_NEWS = news ? PAPER_T : 0; // before persist: it remembers the last story
    cl[d] = true; book.clears[m.id] = cl; SAVE.candy += total; persist();
    const opened = run ? [run === 'night' && first ? nightsN() === MAPS.length ? 'ALL 12 NIGHTS SURVIVED' : `NIGHT ${mi + 2} IS OPEN` : ''] : runOpened(mi, wasDone);
    const unlocked = run ? '' : wasNextLocked && mapUnlocked(mi + 1) ? `NEW TARGET: ${MAPS[mi + 1].name.toUpperCase()}` : (d < 2 && first ? `${DIFFS[d + 1]} UNLOCKED` : '');
    const ch = G.ch, n = G.total, viaExit = !!G.viaExit, lootPaid = G.lootPaid || 0, num = fileNo(), clock = `02:${String(Math.floor(G.t / 60) % 60).padStart(2, '0')}:${String(Math.floor(G.t % 60)).padStart(2, '0')}`;
    const me = Object.assign({}, ch.look, { sack: ch.look.sack ? .9 : false, fast: true }), light = Object.assign({}, ch.look, { sack: false });
    const praise = pick(LINES.bossGood);
    // shot 1: the street (door shuts, the van pulls off). shot 2: the count on the table
    const T_IN = 1.35, T_DOOR = 1.5, T_GO = 1.85, T_CUT = 3.4, T_COUNT = 4.2, step = Math.min(.16, 1.8 / Math.max(1, n)), T_END = T_COUNT + n * step + .4;
    const fired = {}, once = (k, f) => { if (!fired[k]) { fired[k] = 1; if (!Scenes.quiet) f(); } };
    let landedPrev = 0;
    this.run((c, W, H, t) => {
      const fail = G && G.storyFail;
      if (t < T_CUT) {
        const V = stage(W, H, true, .62), K = V.K, tt = Math.max(0, t - T_GO), run = 85 * tt * tt, cam = 85 * Math.max(0, tt - .4) ** 2, vx = 6 + run - cam;
        once('engine', () => SFX.tone(58, 3.2, 'sawtooth', .028, 26)); if (viaExit && t > .15) once('lid', () => { SFX.tone(260, .3, 'square', .035, -80); SFX.noise(.2, .05); }); if (t > T_IN) once('step', () => SFX.tone(90, .1, 'sine', .14, -30));
        if (t > T_DOOR + .22) once('door', () => { SFX.noise(.12, .13); SFX.tone(120, .14, 'square', .05, -40); }); if (t > T_GO) once('go', () => { SFX.tone(70, 1.5, 'sawtooth', .045, 90); SFX.noise(.5, .04); });
        drawStreet(c, V, t, 34 + cam, 1);
        inUnits(c, V, () => {
          if (viaExit) { const mx = -64, lk = clamp((t - .1) / .3, 0, 1); ell(c, mx, 15, 9, 2.4); c.fillStyle = '#020306'; c.fill(); ell(c, mx - 16 * lk, 15.4, 9, 2.4); fs(c, lg(c, mx - 26 * lk, 0, mx + 9, 0, '#454c57', '#1b1f26'), '#050608', .5); }
          const inside = t > T_IN && t < T_DOOR + .3 ? () => filmPerson(c, 'in', me, -9, -11.5, t, 0, .86, false, { side: 1, dark: .85, rim: [255, 190, 110], px: K }) : null;
          c.save(); c.translate(vx, 12); drawVanNight(c, K, { spin: run / 11, door: 1 - easeInOut(clamp((t - T_DOOR) / .26, 0, 1)), brake: t < T_GO ? .8 : .1, drop: Math.sin(t * 38) * .12 + (t > T_IN && t < T_IN + .3 ? Math.sin((t - T_IN) / .3 * 3.14) * 1.1 : 0), pitch: -Math.min(.016, tt * .05), inside }); c.restore();
        });
        if (t < T_IN) { // you run for the door, or climb out of the manhole first
          const k = clamp(viaExit ? (t - .75) / (T_IN - .75) : t / T_IN, 0, 1), x0 = viaExit ? -64 : V.L - 14, rise = viaExit ? clamp((t - .3) / .45, 0, 1) : 1, mv = k > 0 && k < 1;
          c.save(); if (rise < 1) { c.beginPath(); c.rect(0, 0, W, V.fy + 15.6 * K); c.clip(); } act(c, V, 'me', me, x0 + (-4 - x0) * k, 15 - 2 * k + (1 - rise) * 62, t, viaExit && !mv ? Math.PI / 2 : .06, 1, mv, rise < 1 ? Object.assign({ noShade: 1 }, STREET_L) : STREET_L); c.restore();
        }
        rain(c, W, H, t, 80, .17); vignette(c, W, H); const f = Math.min(24, W / 21), y = H - Math.max(24, H * .075) - f * 3.2; typeLine(c, m.name.toUpperCase(), W * .05, y, f, t - .1, { cps: 34 }); typeLine(c, `${clock}  CREW CLEAR`, W * .05, y + f * 1.7, f * .85, t - .7, { cps: 34, col: '#d0a24a' });
        letterbox(c, W, H); cutBlack(c, W, H, Math.max(1 - t * 4, (t - T_CUT + .22) * 5)); return;
      }
      const wait = t > T_END; if (news && wait) { if (t < T_END + T_NEWS) return paperShot(c, W, H, t - T_END, news, once); if (PRESS.cv) paperGone(); t -= T_NEWS; }
      const V = stage(W, H), K = V.K, landed = clamp(Math.floor((t - T_COUNT) / step) + 1, 0, n), done = t > T_END; hideoutBG(c, V, t);
      if (landed > landedPrev) { if (!Scenes.quiet) { SFX.tone(150 + (landed % 2) * 30, .05, 'sine', .12, -50); SFX.noise(.03, .05); } landedPrev = landed; }
      act(c, V, 'boss', BOSS, 28, -2, t, Math.PI / 2 + (done ? .3 : .6), 1, false, LAMP_L); act(c, V, 'me', light, -28, -2, t, Math.PI / 2 - .55, 1, false, LAMP_R);
      c.save(); c.translate(V.cx, V.fy - 25 * K); c.scale(K, K); paintTable(c, 96, 25, 13); // everything below stands on the table: y 0 is its far edge
      duffelBag(c, -33, 9.5, 1.02, landed < n ? 1 : 0); for (let i = 0, q = lootPaid ? clamp(Math.round(lootPaid / 25) + 1, 1, 10) : 2; i < q; i++) if (t > T_CUT + .3 + i * .08) cashStack(c, 27 + (i % 3) * 6.4 - (i > 5 ? 3 : 0), 5 + Math.floor(i / 3) * 2.6, lootPaid ? 4 : 1 + i, 1);
      const per2 = n <= 4 ? 4 : n <= 8 ? Math.ceil(n / 2) : 6;
      for (let i = 0; i < n; i++) { const k = clamp((t - T_COUNT - i * step + .22) / .22, 0, 1); if (k <= 0) continue; const row = Math.floor(i / per2), tx = -14 + (i % per2) * 6.6 + (row % 2) * 2, ty = 3 + row * 3.6; if (k >= 1) { c.fillStyle = 'rgba(0,0,0,.45)'; ell(c, tx + .5, ty + 1.3, 3, .8); c.fill(); } lootPiece(c, i, -33 + (tx + 33) * k, 1 + (ty - 1) * k - Math.sin(k * Math.PI) * 9, .84); }
      if (gold && done) { softGlow(c, 6, -1, 15, [255, 200, 90], .55 + .1 * Math.sin(t * 2)); goldCandy(c, 6, -1.4, 10); } c.restore(); vignette(c, W, H);
      if (t > T_CUT + .3 && t < T_COUNT + .5) subtitle(c, V, 'SPRINKLES', viaExit ? LINES.boss[1] : LINES.boss[2], Math.min((t - T_CUT - .3) * 5, (T_COUNT + .5 - t) * 5), 'boss'); else if (done && t < T_END + 4) sayNear(c, V, 0, 2, fail ? LINES.boss[3] : praise, Math.min((t - T_END) * 4, (T_END + 4 - t) * 3), 'boss');
      if (t > T_COUNT && landed && !(done && t < T_END + 4)) typeLine(c, `COUNT ${landed} / ${n}`, V.cx, V.fy + K, clamp(K * 3.1, 11, 20), 9, { align: .5, col: '#d0a24a' });
      if (done && fail) fadeTop(c, W, H * .3, (t - T_END) * 3);
      if (done && !fail) { // title and the three marks
        const TS = fitTitle('HEIST COMPLETE', V.wide ? W * .6 : W, Math.min(60, H * .13)), ty = Math.max(H * .065 + TS * .8, H * .11); fadeTop(c, W, ty + TS * 2.6, (t - T_END) * 3); filmTitle(c, 'HEIST COMPLETE', V.cx, ty, TS, t - T_END);
        const labs = ['GOT OUT', 'NEVER CHASED', 'NO WITNESSES'], f = clamp(W / 74, 10.5, 14), sw = Math.min(150, (V.wide ? W * .62 : W * .94) / 3); c.save(); c.font = `700 ${f}px Oswald`; c.textBaseline = 'middle'; c.textAlign = 'left';
        for (let i = 0; i < 3; i++) { const ts = T_END + .25 + i * .2; if (t < ts) continue; const on = stars[i]; once('star' + i, () => on ? SFX.tone(660 + i * 110, .07, 'triangle', .06) : SFX.tone(150, .1, 'sine', .08)); const w = c.measureText(labs[i]).width + f * 1.9, x = V.cx + (i - 1) * sw - w / 2, y = ty + TS * .72 + f * 2; c.globalAlpha = clamp((t - ts) / .2, 0, 1); c.fillStyle = 'rgba(5,7,11,.6)'; c.fillRect(x - 7, y - f, w + 14, f * 2); plainStar(c, x + f * .7, y, f * .78, on ? '#e0ab3f' : '#4b505a'); c.fillStyle = on ? '#eceae4' : '#7f858f'; c.fillText(labs[i], x + f * 1.9, y + 1); } c.restore(); }
      if (done && V.wide) typeLine(c, `STASH TO DATE: ${(stash0 + n).toLocaleString('en-US')} PIECES`, V.cx - 58 * K, H - Math.max(24, H * .075) - 16, clamp(W / 84, 11, 15), t - T_END - .6, { col: '#8f8b80' });
      letterbox(c, W, H, V.wide ? 1 : .6); cutBlack(c, W, H, 1 - (t - (news && wait ? T_END : T_CUT)) * 4);
    }, report('HEIST REPORT', `NO. ${num}`, [[run === 'night' ? 'Nightmare pay' : run ? 'Remix pay' : 'Job pay', '+' + money(r.win)], [`Candy × ${G.total}`, '+' + money(per)], lootPaid ? ['Cash and safes', '+' + money(lootPaid), 'cash'] : 0, viaExit ? ['Exit', 'Manhole'] : 0, first && r.first ? ['First clear', '+' + money(r.first)] : 0, bonus ? ['Crew bonus', '+' + money(bonus)] : 0, gold ? [`<img src="${goldIcon()}" alt="">Golden candy`, '+' + money(gold), 'gold'] : 0, ['Rating', `<span class="stars">${'★'.repeat(nStars)}<i>${'★'.repeat(3 - nStars)}</i></span>`], newBest && best[d] > 1 ? [`Best rating here: ${best[d]} of 3`, null, 'new'] : 0], `<div class="tot"><span data-n="${total}">+${money(total)}</span></div>${[unlocked, ...opened].filter(Boolean).map(x => `<div class="new">${x}</div>`).join('')}`) + `
      <div class="btns">${run === 'night' ? (mi + 1 < MAPS.length ? `<button class="btn yel" id="sNext">${ICO.play}NEXT NIGHT</button>` : '') : d < 2 ? `<button class="btn yel" id="sNext">${ICO.play}PLAY ${DIFFS[d + 1]}</button>` : (!run && mi + 1 < MAPS.length && mapUnlocked(mi + 1) ? `<button class="btn yel" id="sNext">${ICO.play}NEXT PLACE</button>` : '')}<button class="btn" id="sMaps">${ICO.map}MAPS</button><button class="btn red" id="sShop">${ICO.shop}SPEND CASH</button></div>`, T_END + .6 + T_NEWS, news ? T_END + .01 : 0);
    const nx = $('sNext'); if (nx) nx.onclick = () => { if (run === 'night') callingCard(mi + 1, 2); else if (d < 2) callingCard(mi, d + 1); else callingCard(mi + 1, 0); };
    if (G.story != null) { storyWin(); return; }
    if (!run && mi === MAPS.length - 1 && !SAVE.ending) { SAVE.ending = true; persist(); const h = $('res'); setTimeout(() => { if (UI.cur === 'scene' && document.contains(h)) Scenes.ending(); }, (T_END + T_NEWS + 6) * 1000); } // time to read the report first
    $('sMaps').onclick = () => { G = null; UI.go('sel'); };
    $('sShop').onclick = () => { G = null; UI.go('thieves'); };
  },
};
// ===== BOOT =====
const ICON = candyIcon('wrap', 72);
function boot(hot) {
  loadSave(hot);
  for (const i of document.querySelectorAll('.cico')) i.src = CASH_ICON; $('hIco').src = TAKE_ICON; bakeTextures();
  FX.init(); buildLogo(); UI.wallet(); show('menu'); UI.cur = 'menu';
  window.claude?.hot?.snapshot?.(() => ({ save: SAVE, slot: SLOT }));
  requestAnimationFrame(previewLoop);
  Promise.all(['Anton', 'Oswald', "'Special Elite'"].map(f => document.fonts?.load(`20px ${f}`))).then(() => { MS.w = 0; }, () => { }); // paint the menu again once its lettering is here
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
window.KT = { closeCall: () => closeCall(), enterHide: h => enterHide(h), paperNews, NEWS, PRESS, SHADE, answer: () => answerRadio(), helpBuy: id => helpBuy(id), altSetup: () => altSetup(), GEAR, vs: C => ventSpot(C), PERF, rewardFor, lootTap, usePrank: () => usePrank(), camSees, alarmUp: () => alarmUp(), FOLK, person: drawPerson, item: folkItem, MUSIC, SFX, Scenes, goHide: h => goHide(h), FX, spawn: n => spawnPolice(n), solid: (x, y) => solidPx(x, y), CH: id => CHARS.find(c => c.id === id), SK: id => COPSKINS.find(s => s.id === id), get G() { return G; }, get SAVE() { return SAVE; }, start: (i, d, e, storm = false) => { RUN_ON = null; STORM_FORCE = storm; startLevel(i, d, e); STORM_FORCE = null; }, // the weather only changes when a test asks for it
  run: (r, i, d = 2, e, storm = false) => { RUN_ON = r; STORM_FORCE = storm; startLevel(i, r === 'night' ? 2 : d, e); STORM_FORCE = null; }, thunder: () => thunderLeft(), bolt: () => boltLight(), RAIN, NIGHTS, MAPS, nearHide: () => nearHide(), swap: () => startSwap(), swapKid: () => swapKid(), card: (i, d) => callingCard(i, d), HUD, UI, abEditor: () => abEditor(), mapCv: i => drawMapCanvas(MAPS[i], 1).cv, step: dt => update(dt), draw: () => render(), astar, los, RUMBLE, story: i => { STORY_ON = i; startLevel(CHAPTERS[i].map, CHAPTERS[i].diff); UI.cur = 'game'; }, chapter: i => playChapter(i), ending: () => Scenes.ending(), mode: (id, mi, mut) => { SAVE.modes = SAVE.modes || {}; modeSave().seen[id] = true; MODE_ON = { id, mi, diff: modeDiff(mi), mut: mut || {}, round: 0 }; startLevel(mi, modeDiff(mi), 'front'); UI.cur = 'game'; }, daily: i => startDaily(i), dailyToday: () => dailyToday(), MODES };

// ===== ABILITY BUTTON EDITOR (drag to move, slider to resize) =====
function abEditor() {
  const E = $('abEdit'), B = $('aeBtn'), sl = $('aeSize');
  const def = () => ({ x: (innerWidth - Math.max(14, 0) - 42) / innerWidth, y: (innerHeight - 14 - 42) / innerHeight, s: 84 });
  let L = Object.assign({}, SAVE.abBtn || def());
  const ch = CHARS.find(c => c.id === SAVE.eq.char) || CHARS[0]; drawAbIcon(B.querySelector('canvas'), ch.abil.id);
  const place = () => { const s = L.s, x = clamp(L.x * innerWidth, s / 2, innerWidth - s / 2), y = clamp(L.y * innerHeight, s / 2, innerHeight - s / 2); B.style.width = B.style.height = s + 'px'; B.style.left = (x - s / 2) + 'px'; B.style.top = (y - s / 2) + 'px'; };
  sl.value = L.s; sl.oninput = () => { L.s = +sl.value; place(); };
  let drag = null;
  B.onpointerdown = e => { e.preventDefault(); B.setPointerCapture(e.pointerId); const r = B.getBoundingClientRect(); drag = { dx: e.clientX - (r.left + r.width / 2), dy: e.clientY - (r.top + r.height / 2) }; B.style.cursor = 'grabbing'; };
  B.onpointermove = e => { if (!drag) return; L.x = (e.clientX - drag.dx) / innerWidth; L.y = (e.clientY - drag.dy) / innerHeight; place(); };
  B.onpointerup = B.onpointercancel = () => { drag = null; B.style.cursor = ''; L.x = clamp(L.x, 0, 1); L.y = clamp(L.y, 0, 1); };
  $('aeReset').onclick = () => { L = def(); sl.value = L.s; place(); SFX.click(); };
  $('aeDone').onclick = () => { const d = def(); SAVE.abBtn = (Math.abs(L.x - d.x) < .01 && Math.abs(L.y - d.y) < .01 && L.s === 84) ? null : L; persist(); applyAbBtn(); E.classList.remove('on'); SFX.click(); UI.renderSettings(); };
  place(); E.classList.add('on');
}
Object.assign(window.KT, { VOX, SCORE, LINES, VOX_DATA, SYN, RADIO, HEAT, SFX, mapPart }); // test hooks for the sound
