// ===== SAVE =====
const ICO = {retry: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>', map: '<svg viewBox="0 0 24 24"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>', home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>', play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>', shop: '<svg viewBox="0 0 24 24"><path d="M4 8h16l-1.5 12h-13z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>'};
const SKEY = 'kidthief_save_v1';
let SLOT = 1; try { SLOT = +localStorage.getItem('kidthief_slot') || 1; } catch (e) { }
const slotKey = n => n === 1 ? SKEY : SKEY + '_slot' + n;
function readSlot(n) { try { return JSON.parse(localStorage.getItem(slotKey(n)) || 'null'); } catch (e) { return null; } }
const DEF_SAVE = () => ({ candy: 0, chars: ['sam'], cry: ['classic'], eq: { char: 'sam', cry: 'classic' }, up: { speed: 0, reach: 0, reward: 0, stealth: 0, hide: 0, cd: 0 }, clears: {}, snd: true, music: true, musicVol: 'medium', vault: {}, skins: ['classic'], eqSkins: ['classic'], introStyle: 'plan', fx: false, abBtn: null, abNote: true, light: 'normal' });
let SAVE = DEF_SAVE();
function loadSave(hot) {
  if (hot && hot.slot) SLOT = hot.slot;
  let s = readSlot(SLOT);
  if (!s && hot && hot.save && (hot.slot || 1) === SLOT) s = hot.save;
  SAVE = DEF_SAVE();
  if (s) { const d = DEF_SAVE(); SAVE = Object.assign(d, s); SAVE.up = Object.assign(d.up, s.up || {}); SAVE.eq = Object.assign(d.eq, s.eq || {}); }
  if (s && s.music === undefined) SAVE.music = s.snd !== false; // sound was off before music existed: stay quiet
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
  bus() { const a = this.ac; if (this.busOf !== a) { this.busOf = a; const g = this.out = a.createGain(), f = a.createBiquadFilter(), lo = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 8800; f.Q.value = .5; lo.type = 'lowshelf'; lo.frequency.value = 130; lo.gain.value = -5; g.connect(f); f.connect(lo); lo.connect(master(a)); } return this.out; },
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
    $('hMap').textContent = G.map.name; $('hDiff').textContent = G.tut ? 'Training run' : G.mode ? MODE_BY[G.mode.id].name + ' · ' + DIFFS[G.diff] : DIFFS[G.diff] + ' · ' + G.map.sub;
    $('coach').classList.toggle('on', !!G.tut); $('hint').style.display = G.tut ? 'none' : ''; if (G.tut) this.coach();
    $('abName').textContent = G.ch.abil.name; drawAbIcon($('abIcon'), G.ch.abil.id); drawAbIcon($('abNoteI'), G.ch.abil.id); applyAbBtn(); applyMini(false); this.abWas = 0;
    this.hintGone = false; $('hint').style.opacity = 1; setTimeout(() => this.hideHint(), 6000);
    this.tick(0);
  },
  bump() { const e = $('hCandy'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); },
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
    if (!on) return; const n = Math.ceil(G.alertT), sub = this.bT > 0 && this.msg ? this.msg : G.vanT > 0 ? `lose them · van waits ${Math.ceil(G.vanT)}` : G.backupT >= 0 ? `backup in ${Math.ceil(G.backupT)}` : 'stay out of sight', key = n + sub;
    if (this.spK !== key) { this.spK = key; $('spN').textContent = n; $('spS').textContent = sub; } setSty($('spB'), 'transform', `scaleX(${Math.min(1, Math.round(G.alertT * 10) / 50)})`);
  },
  tick(dt) {
    const H = $('hud'); setSty(H, 'opacity', G.intro ? '0' : '1'); setSty(H, 'pointerEvents', G.intro ? 'none' : '');
    setTxt($('hCount'), `${G.stolen}/${G.total}`); vaultHud(); alarmHud(); prankHud(); lootHud(dt);
    if (this.abWas > 0 && G.abCd <= 0 && !G.over) this.abReadyNote(); this.abWas = G.abCd;
    const cd = G.abCd / (G.ch.abil.cd * G.mods.cd); setSty($('abCd'), '--p', Math.round(cd * 100) + '%'); setTxt($('abT'), G.abCd > 0 ? Math.ceil(G.abCd) : '');
    const nh = !G.p.hidden && nearHide(); const hb = $('bHide');
    if (G.p.hidden) { setTxt(hb, 'EXIT'); setCls(hb, 'on'); } else if (nh) { setTxt(hb, 'HIDE'); setCls(hb, 'on'); } else setCls(hb, '');
    const sb = $('bSwap'); if (G.swap) { setHtm(sb, 'STOP<small>changing</small>'); setCls(sb, 'on busy'); } else if ((!G.tut || G.tut.step >= TUT_SWAP) && swapKid()) { setHtm(sb, 'DISGUISE<small>5 seconds</small>'); setCls(sb, 'on'); } else setCls(sb, '');
    const b = $('banner'), setB = h => { if (b._h !== h) { b._h = h; b.innerHTML = h; } };
    if (G.alertT > 0 && !G.over) { this.bT = Math.max(0, this.bT - dt); setCls(b, ''); this.wasSp = true; }
    else if (this.wasSp && !G.over) { this.wasSp = false; this.bT = 0; setCls(b, ''); }
    else if (this.bT > 0) { this.bT -= dt; if (this.bT <= 0) setCls(b, ''); }
    else if (G.vanT > 0 && G.hot) { setCls(b, 'on'); setSty(b, 'animation', 'none'); setB(G.tut ? '<b>LOSE THE OFFICER</b><small>van locked</small>' : `<b>LOSE THE POLICE</b><small>van locked · ${Math.ceil(G.vanT)} seconds left</small>`); }
    else if (G.vanT > 0) { setCls(b, 'on yel'); setSty(b, 'animation', 'none'); setB(G.tut ? '<b>THE VAN IS OPEN</b>' : `<b>VAN LEAVES IN ${Math.ceil(G.vanT)}</b>`); }
    else if (G.backupT >= 0) { setCls(b, 'on'); setSty(b, 'animation', 'none'); setB(`<b>BACKUP INBOUND</b><small>arrives in ${Math.ceil(G.backupT)}</small>`); }
    else setCls(b, '');
    if (this.bT > 0) setSty(b, 'animation', '');
    storyTick();
  },
  pause() { if (!G || G.over) return; this.paused = true; $('pause').classList.add('on'); },
  resume() { this.paused = false; $('pause').classList.remove('on'); last = performance.now(); },
  stop() { running = false; $('hud').classList.remove('on'); $('objFail').classList.remove('on'); },
};
$('hPause').onclick = () => HUD.pause();
$('bAbil').onclick = () => { SFX.init(); useAbility(); };
$('bSwap').onclick = () => { if (!G) return; if (G.swap) G.swap = null; else startSwap(); };
$('bHide').onclick = () => { if (!G) return; if (G.p.hidden) exitHide(); else goHide(nearHide()); };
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
    if (id === 'sel' || id === 'menu' || id === 'modes') { STORY_ON = null; MODE_ON = null; }
    if (id === 'modes') renderModes();
    if (id === 'story') renderStory();
    if (id === 'sel') this.renderMaps(); if (id === 'shop') this.renderShop(); this.wallet();
  },
  wallet() { for (const e of document.querySelectorAll('.wv')) e.textContent = money(SAVE.candy); const ch = CHARS.find(c => c.id === SAVE.eq.char) || CHARS[0]; $('mwho').innerHTML = `<b>${ch.name}</b><i style="font-style:normal">${maskName(ch)}</i>`; },
  renderSettings() {
    const tab = this.setTab || 'music', on = (v, x) => v === x ? 'yel' : '';
    const TABS = [['music', 'MUSIC'], ['sound', 'SOUND'], ['controls', 'CONTROLS'], ['gameplay', 'GAMEPLAY'], ['graphics', 'GRAPHICS']];
    const row = (title, desc, btns) => `<div class="srow"><div class="stx"><h3>${title}</h3>${desc ? `<p>${desc}</p>` : ''}</div><div class="sb">${btns}</div></div>`;
    const tick = (key, v) => `<button class="tick ${v ? 'on' : ''}" role="checkbox" aria-checked="${v}" data-tick="${key}"><i></i><span>${v ? 'ON' : 'OFF'}</span></button>`;
    const intro = SAVE.introStyle || 'plan', mini = SAVE.mini || 'medium';
    const body = {
      music: row('MUSIC', 'Low and quiet until someone notices you.', tick('music', SAVE.music !== false))
        + row('MUSIC VOLUME', '', ['low', 'medium', 'high'].map(k => `<button class="btn ${on(SAVE.musicVol || 'medium', k)}" data-mvol="${k}">${k.toUpperCase()}</button>`).join('')),
      sound: row('SOUND EFFECTS', 'Sirens, radio, footsteps, doors.', tick('snd', !!SAVE.snd)),
      controls: row('ABILITY BUTTON', `Move it and change its size.${SAVE.abBtn ? ' Your own layout is on.' : ''}`, `<button class="btn yel" id="abEditGo">EDIT LAYOUT</button><button class="btn" id="abResetGo">RESET</button>`)
        + row('MINI-MAP SIZE', 'The map in the corner. Tap it during a job to open it full size.', ['small', 'medium', 'large'].map(k => `<button class="btn ${on(mini, k)}" data-mini="${k}">${k.toUpperCase()}</button>`).join('')),
      gameplay: row('LEVEL INTRO', 'How each job starts.', [['plan', 'BLUEPRINT'], ['vs', 'COUNTDOWN'], ['walk', 'WALK-IN'], ['none', 'NONE']].map(([k, l]) => `<button class="btn ${on(intro, k)}" data-intro="${k}">${l}</button>`).join(''))
        + row('GETAWAY REPLAY', 'After a clean job, a fast replay of your route before the payout.', `<button class="btn ${on(SAVE.replay !== false, true)}" data-rep="1">ON</button><button class="btn ${on(SAVE.replay !== false, false)}" data-rep="0">OFF</button>`)
        + row('ABILITY READY MESSAGE', 'A short sign and a tone when your ability is back.', `<button class="btn ${on(SAVE.abNote !== false, true)}" data-abn="1">ON</button><button class="btn ${on(SAVE.abNote !== false, false)}" data-abn="0">OFF</button>`),
      graphics: row('LIGHT QUALITY', 'Torches, lamps and police lights. High looks best, low runs smoothest.', ['high', 'normal', 'low'].map(k => `<button class="btn ${on(SAVE.light || 'normal', k)}" data-lq="${k}">${k.toUpperCase()}</button>`).join('')),
    };
    $('setBody').innerHTML = `<div class="stabs" role="tablist">${TABS.map(([k, l]) => `<button class="stab ${k === tab ? 'on' : ''}" data-tab="${k}" role="tab">${l}</button>`).join('')}</div><div class="spanel">${body[tab]}</div>`;
    const Q = sel => $('setBody').querySelectorAll(sel), redo = () => { persist(); SFX.click(); this.renderSettings(); };
    for (const b of Q('[data-tab]')) b.onclick = () => { this.setTab = b.dataset.tab; SFX.click(); this.renderSettings(); };
    for (const b of Q('[data-intro]')) b.onclick = () => { SAVE.introStyle = b.dataset.intro; SAVE.introPicked = true; redo(); };
    for (const b of Q('[data-lq]')) b.onclick = () => { SAVE.light = b.dataset.lq; FX.auto = null; redo(); };
    for (const b of Q('[data-abn]')) b.onclick = () => { SAVE.abNote = b.dataset.abn === '1'; redo(); };
    for (const b of Q('[data-mini]')) b.onclick = () => { SAVE.mini = b.dataset.mini; applyMini(false); redo(); };
    for (const b of Q('[data-rep]')) b.onclick = () => { SAVE.replay = b.dataset.rep === '1'; redo(); };
    for (const b of Q('[data-tick]')) b.onclick = () => { const k = b.dataset.tick; SAVE[k] = !b.classList.contains('on'); SFX.init(); redo(); };
    for (const b of Q('[data-mvol]')) b.onclick = () => { SAVE.musicVol = b.dataset.mvol; redo(); };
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
    for (const v of $('slotRow').querySelectorAll('[data-mug]')) { const ch = CHARS.find(c => c.id === v.dataset.mug), q = mugShot(ch, v.width / 176, [-88, -100, 88, 90]); v.getContext('2d').drawImage(q, 0, 0); }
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
    if (s) { const d = DEF_SAVE(); SAVE = Object.assign(d, s); SAVE.up = Object.assign(d.up, s.up || {}); SAVE.eq = Object.assign(d.eq, s.eq || {}); if (s.music === undefined) SAVE.music = s.snd !== false; }
    persist(); SFX.buy(); toast(fresh ? `New game in save ${n}.` : `Save ${n} loaded.`); this.renderSaves();
  },
  renderMaps() {
    const rot = i => [-1.6, 1.2, -.7, 1.7, -1.3, .8, -1.5, 1.1, -.6, 1.6, -1, .7][i % 12];
    const nextI = MAPS.findIndex((m, i) => mapUnlocked(i) && !clearsOf(m.id).every(Boolean));
    let h = `<button class="mcard tutc" id="tutCard" style="--r:-1.4deg"><i class="pin"></i><div class="ph"><img src="${modeThumb(TUT_MAP)}" alt=""><span class="mnum">00</span>${SAVE.tutDone ? '<b class="stamp ok">DONE</b>' : ''}</div><h3>${TUT_MAP.name}</h3><small>Training run${SAVE.tutDone ? '' : `, pays ${money(100)}`}</small>${SAVE.tutDone ? '' : '<b class="note">START HERE</b>'}</button>`;
    h += MAPS.map((m, i) => {
      const un = mapUnlocked(i), cl = clearsOf(m.id), all = cl.every(Boolean), cur = i === nextI, go = un ? cl.indexOf(false) : -1;
      return `<button class="mcard ${un ? '' : 'lock'} ${cur ? 'cur' : ''}" data-i="${i}" style="--r:${rot(i)}deg"><i class="pin"></i>
        <div class="ph"><img src="${modeThumb(m)}" alt=""><span class="mnum">${String(i + 1).padStart(2, '0')}</span>${un ? '' : '<b class="tape">NO INTEL</b>'}${all ? '<b class="stamp ok">CLEARED</b>' : ''}</div>
        <h3>${un ? m.name : '<span class="redact"></span>'}</h3><small>${m.sub}</small>
        <div class="stars"><em>THREAT</em>${DIFFS.map((d, j) => `<b class="${cl[j] ? 'ok' : j === go ? 'go' : ''}" title="${d}">${d[0]}</b>`).join('')}</div>
        ${(SAVE.vault || {})[m.id] ? `<img class="mgold" src="${goldIcon()}" alt="Vault emptied" title="Vault emptied">` : ''}${cur && !all ? '<b class="note">NEXT JOB</b>' : ''}${un ? '' : `<span class="why">Clear ${String(i).padStart(2, '0')} on all 3 first</span>`}</button>`;
    }).join('');
    $('mapRow').innerHTML = h + '<svg id="yarnB"></svg><svg id="yarn" aria-hidden="true"></svg>';
    $('tutCard').onclick = () => startTutorial();
    for (const b of $('mapRow').querySelectorAll('.mcard[data-i]')) b.onclick = () => { const i = +b.dataset.i; if (!mapUnlocked(i)) { toast('No intel yet. Clear the location before it on Easy, Medium and Hard.'); b.animate([{ transform: 'rotate(var(--r)) translateX(-4px)' }, { transform: 'rotate(var(--r)) translateX(3px)' }, { transform: 'rotate(var(--r))' }], 180); return; } this.openDiff(i); };
    requestAnimationFrame(() => this.drawYarn());
    const cur = $('mapRow').querySelector('.mcard.cur'); if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 450);
  },
  drawYarn() { // red string pinned from photo to photo, sagging between pins
    const row = $('mapRow'), svg = $('yarn'); if (!svg) return;
    const R = row.getBoundingClientRect(); for (const v of [svg, $('yarnB')]) { v.setAttribute('width', R.width); v.setAttribute('height', row.scrollHeight); v.style.height = row.scrollHeight + 'px'; }
    const pts = [...row.querySelectorAll('.pin')].map(p => { const b = p.getBoundingClientRect(); return [b.left - R.left + b.width / 2, b.top - R.top + b.height / 2]; });
    let d = '', dl = '', back = ''; // from one row to the next it runs behind the photos, so it never crosses a name
    for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i], sag = 12 + Math.abs(c - a) * .05; const seg = `M${a},${b} Q${(a + c) / 2},${Math.max(b, e) + sag} ${c},${e} `; if (i <= 1 || mapUnlocked(i - 1)) { if (Math.abs(e - b) > 60) back += seg; else d += seg; } else dl += seg; }
    svg.innerHTML = `<path d="${d}" class="y0"/><path d="${d}" class="y1"/>`; $('yarnB').innerHTML = `<path d="${back}" class="y0"/><path d="${dl}" class="y2"/><path d="${back}" class="y1"/>`;
  },
  openDiff(i) {
    SFX.click(); const m = MAPS[i], cl = clearsOf(m.id);
    $('dImg').src = modeThumb(m); $('dNum').textContent = `CASE FILE ${String(i + 1).padStart(3, '0')}`;
    $('dName').textContent = m.name; $('dSub').innerHTML = `${m.sub}<br>Security: ${THEMES[m.theme].guard.name.toLowerCase()}s`;
    $('dOpts').innerHTML = DIFFS.map((d, j) => { const r = rewardFor(i, j), un = diffUnlocked(i, j), st = ((SAVE.stars || {})[m.id] || [0, 0, 0])[j];
      return `<button class="dopt ${cl[j] ? 'done' : ''}" data-d="${j}" ${un ? '' : 'disabled'}><i class="bars">${[0, 1, 2].map(k => `<i class="${k <= j ? 'on' : ''}"></i>`).join('')}</i><span>${d}<u>${['Low threat', 'High threat', 'Severe threat'][j]}</u></span>${cl[j] ? `<em class="dst">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></em>` : '<em></em>'}<small>${un ? `${money(r.win)}${cl[j] ? '' : `<u>first time +${money(r.first)}</u>`}` : `Clear ${DIFFS[j - 1].toLowerCase()} first`}</small></button>`; }).join('');
    for (const b of $('dOpts').querySelectorAll('.dopt')) b.onclick = () => { if (b.disabled) return; $('diffBox').classList.remove('on'); callingCard(i, +b.dataset.d); };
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
      if (cost !== null && SAVE.candy < cost) { b.classList.add('cant'); b.closest('.item').classList.add('cant'); b.title = `${money(cost - SAVE.candy)} short`; }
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
function cardMug(ch, W, H) { // the mask close-up on a crew card, fading out behind the standing figure
  if (cardMugs[ch.id]) return cardMugs[ch.id]; const v = cardMugs[ch.id] = document.createElement('canvas'); v.width = W; v.height = H; const c = v.getContext('2d'), hat = ch.look.hat === 'tophat', k = hat ? 1.5 : 1.75, y = hat ? 246 : 194;
  c.drawImage(mugShot(ch, k, [-178, -(y / k), (W * .37) / k, (H - y) / k]), W * .63 - 178 * k, 0); c.globalCompositeOperation = 'destination-out'; const g = c.createLinearGradient(W * .16, 0, W * .5, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-over'; heightLines(c, W, H, 5); return v;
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
  const [tx, ty] = MS.at = port ? W > 600 ? [W * .36, H * .34] : [W * .325, H * .292] : [W * .205, H * .46], k = MS.k = port ? Math.min(W / 400, H / 760) : H / 440;
  s.save(); s.beginPath(); pts.forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])); s.closePath(); s.fillStyle = lg(s, 0, 0, sw, H, '#0c131f', '#080c15', '#05070c'); s.fill(); s.clip();
  { const g = s.createRadialGradient(tx + 20 * k, ty - 10 * k, 10 * k, tx, ty, 250 * k); g.addColorStop(0, '#39506f'); g.addColorStop(.5, '#1a273a88'); g.addColorStop(1, '#0a0f1800'); s.fillStyle = g; s.fillRect(0, 0, sw, H); }
  { const gr = MAPS[1].grid, q = (port ? 26 : 30) * u; s.save(); s.translate(tx, ty); s.rotate(-.21); s.translate(-gr[0].length * q * .42, -gr.length * q * .5); s.strokeStyle = '#8fb4e2'; s.globalAlpha = .17; s.lineWidth = 1.1; s.beginPath(); // the real walls of the school
    for (let y = 0; y < gr.length; y++) for (let x = 0; x < gr[y].length; x++) { const w = gr[y][x] === '#'; if (w !== ((gr[y][x + 1] || '#') === '#')) { s.moveTo((x + 1) * q, y * q); s.lineTo((x + 1) * q, (y + 1) * q); } if (w !== ((gr[y + 1] || '')[x] === '#')) { s.moveTo(x * q, (y + 1) * q); s.lineTo((x + 1) * q, (y + 1) * q); } } s.stroke();
    s.globalAlpha = .11; s.beginPath(); for (let y = -4; y < gr.length + 5; y += 2) { s.moveTo(-6 * q, y * q); s.lineTo((gr[0].length + 6) * q, y * q); } for (let x = -6; x < gr[0].length + 7; x += 2) { s.moveTo(x * q, -4 * q); s.lineTo(x * q, (gr.length + 5) * q); } s.lineWidth = .6; s.stroke();
    s.globalAlpha = .34; s.fillStyle = '#8fb4e2'; s.font = `500 ${Math.round(11 * u + 2)}px Oswald`; for (const [x, y, w] of [[3, 2.7, 'CAM 02'], [12, 5.7, 'VENT B'], [19, 2.7, 'NO COVER'], [5, 12.7, 'EXIT 14 M']]) s.fillText(w, x * q, y * q); s.restore(); }
  s.drawImage(noiseCv(.16), 0, 0, W, H); s.restore();
  s.strokeStyle = '#cf1722'; s.lineWidth = 3; s.beginPath(); s.moveTo(pts[1][0], pts[1][1]); s.lineTo(pts[2][0], pts[2][1]); s.stroke(); s.strokeStyle = '#ebe5d838'; s.lineWidth = 1; s.beginPath(); s.moveTo(pts[1][0] - 11, 0); s.lineTo(pts[2][0] - 11, H); s.stroke();
  // ----- the thief, and the red and blue light that falls on his dark side -----
  const kd = k * D, box = MS.box = [-196, -178, 196, Math.min(330, (H - ty) / k + 6)], v = MS.man = mkCv((box[2] - box[0]) * kd, (box[3] - box[1]) * kd), q = v.getContext('2d'); fade = x => { const y = (150 - box[1]) * kd, g = x.createLinearGradient(0, y, 0, y + 150 * kd); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, y, v.width, v.height); }; q.drawImage(mugShot(ch, kd, box), 0, 0);
  for (const [n, col, wash] of [['rimR', '#ff3a45', '255,44,56'], ['rimB', '#4d86ff', '60,112,255']]) { const e = MS[n] = mkCv(v.width, v.height), x = e.getContext('2d'); x.globalAlpha = .55; x.drawImage(mugEdge(v, -9 * kd, 3 * kd, col, 9 * kd), 0, 0); x.globalAlpha = 1; x.drawImage(mugEdge(v, -1.8 * kd, .8 * kd, col), 0, 0); const o = mkCv(v.width, v.height), g = o.getContext('2d'), gr = g.createRadialGradient((62 - box[0]) * kd, (-6 - box[1]) * kd, 0, (62 - box[0]) * kd, (-6 - box[1]) * kd, 74 * kd); gr.addColorStop(0, `rgba(${wash},.42)`); gr.addColorStop(1, `rgba(${wash},0)`); g.fillStyle = gr; g.fillRect(0, 0, o.width, o.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(v, 0, 0); x.globalCompositeOperation = 'lighter'; x.drawImage(o, 0, 0); fade(x); } fade(q);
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
  // slab and thief
  const dx = (1 - ein) * -W * .75, k = MS.k, [tx, ty] = MS.at, b = MS.box, br = 1 + Math.sin(t * 1.3) * .0025, w = (b[2] - b[0]) * k, h = (b[3] - b[1]) * k * br, X = tx + b[0] * k + dx * 1.25, Y = ty + b[1] * k - (h - h / br);
  c.drawImage(MS.slab, dx, 0, MS.sw, H); c.drawImage(MS.man, X, Y, w, h);
  c.globalCompositeOperation = 'lighter'; if (lr > .02) { c.globalAlpha = lr * .95; c.drawImage(MS.rimR, X, Y, w, h); } if (lb > .02) { c.globalAlpha = lb * .95; c.drawImage(MS.rimB, X, Y, w, h); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}

function startTutorial() { SFX.init(); wipe(() => { startLevel(-1, 0); UI.cur = 'game'; }); }
// ===== CALLING CARD (intro) =====
function callingCard(i, d) {
  const m = MAPS[i], th = THEMES[m.theme], me = CHARS.find(c => c.id === SAVE.eq.char) || CHARS[0];
  $('ccImg').src = modeThumb(m); $('ccPl').textContent = m.name;
  $('ccD').textContent = `Job ${String(i + 1).padStart(2, '0')} · ${m.sub} · ${DIFFS[d]}`;
  $('ccP').textContent = `To the staff of ${m.name}. Count it now, while it is still there. We will not be long.`;
  $('ccG').textContent = `Security: ${th.guard.name.toLowerCase()}s, on patrol from the start. Police answer the first snatch.${i >= 2 ? ' Here they predict, flank and search cover.' : ''}`;
  $('ccBossT').textContent = STORY_ON != null ? 'Objective: ' + OBJ[CHAPTERS[STORY_ON].obj].txt : (STORY[i] || '');
  { const bc = $('ccBossC').getContext('2d'), s = 7.6; bc.clearRect(0, 0, 174, 174); drawPerson(bc, Object.assign({}, BOSS, { noShadow: true }), 87, 98 + 50 * s, 0, Math.PI / 2 - .35, s, false); }
  { const q = $('ccSeal').getContext('2d'), r = 84; q.clearRect(0, 0, 168, 168); q.save(); circ(q, r, r, r); q.clip(); q.fillStyle = '#12161e'; q.fillRect(0, 0, 168, 168); q.drawImage(mugShot(me, 1.06, [-80, -86, 80, 78]), 0, 0); q.restore(); } // signed with the mask you wear
  let entry = SAVE.entry || 'front'; if (!m.vents && entry === 'vent') entry = 'front';
  const opts = [['front', 'FRONT GATE', 'beside the van'], ['back', 'BACK ALLEY', 'by the manhole'], ['vent', 'VENT', 'already inside']];
  const drawE = () => { $('ccEntry').innerHTML = opts.map(([k, n, s]) => `<button data-e="${k}" class="${k === entry ? 'on' : ''}">${n}<small>${s}</small></button>`).join(''); $('ccEntry').querySelectorAll('button').forEach(b => b.onclick = ev => { ev.stopPropagation(); entry = SAVE.entry = b.dataset.e; persist(); SFX.click && SFX.click(); drawE(); }); };
  drawE();
  wipe(() => { UI.cur = 'card'; show('card'); }); SFX.horn();
  const go = () => { $('card').onclick = null; SFX.init(); startLevel(i, d, entry); UI.cur = 'game'; };
  setTimeout(() => { $('card').onclick = go; }, 350);
}

// ===== STORY: Mr. Sprinkles vs the Candy Council =====
const BOSS = { skin: '#f1c7a0', hair: '#e8e8e8', hs: 'short', shirt: '#2a1f3a', pants: '#1a1424', hat: 'tophat', hatC: '#141018', cape: '#7b2ff7', sack: false, eye: '#111', body: 'fat' };
const STORY = [
  "Kid. The Candy Council gives every sweet in this city to its spoiled Sugar Scouts. We start small: swipe the playground stash and show me what you've got.",
  "The Council's school runs a 'sugar-free week.' Lies. The teachers' lounge is stuffed. Free the snacks.",
  "Pool party. The lifeguards guard more lollies than swimmers. Water's your friend: cops hate getting wet.",
  "The Megamall is the Council's money machine. Get in, grab, get out. Use the vents if the doors get hot.",
  "Market day. Council vendors are hoarding the good stuff behind the stalls. Blend in. Borrow an outfit if you must.",
  "Shh. The library keeps a secret candy archive. Kids there tattle on whispers. Silence them... with speed.",
  "The Council's tower. Their accountant counts jellybeans up here. We take the jellybeans AND the dignity.",
  "Movie night. Every popcorn bucket hides chocolate. The ushers are Council goons in bow ties.",
  "The Council ships candy by train. Hit the station before the 5:15 leaves with our sugar.",
  "The museum holds the Golden Gobstopper exhibit. Council's prized relic. Pockets ready.",
  "Funpark: the Council's victory party. Rides, lights, too many cops. Perfect cover.",
  "This is it. The Council is flying the city's last candy out tonight. Stop that plane, kid. For every sticky-fingered kid out there.",
];
const ENDING = "Crunch's plane never left. She's in a cell now, explaining to Detective Gumdrop why her jet was full of lollipops. Every candy in the city is back with the kids, Scouts and all, a little sticky, a little stolen. As for me... call me when you get bored, kid. There's always another city with a sweet tooth.";

// ===== CUTSCENES =====
const Scenes = {
  raf: 0,
  tutDone() {
    const first = !SAVE.tutDone, give = first ? 100 : 0; SAVE.tutDone = true; SAVE.candy += give; persist();
    const ch = G.ch, me = ch.look, cheer = Object.assign({}, me, { cheer: true, sack: false }), bossCheer = Object.assign({}, BOSS, { cheer: true });
    const skills = ['SNATCH CANDY', 'HIDE IN BUSHES', 'CRAWL THROUGH VENTS', 'STEAL OUTFITS', 'ESCAPE IN THE VAN'];
    const T_CARD = 1.0, T_SK = 1.5, T_STAMP = T_SK + skills.length * .28 + .25;
    const fired = {}, once = (k, f) => { if (!fired[k]) { fired[k] = 1; if (!Scenes.quiet) f(); } };
    this.run((c, W, H, t) => {
      const S = Math.min(W / 700, H / 500), cx = W / 2, fy = H * .56, K = 2.6 * S;
      hideoutBG(c, W, H, t, S, fy);
      drawPile(c, cx + 300 * S, fy, 90 * S, 60 * S, 26, t, S);
      const stamped = t > T_STAMP, shake = stamped && t < T_STAMP + .3 ? Math.sin(t * 90) * 8 * (T_STAMP + .3 - t) : 0;
      c.save(); c.translate(shake, 0);
      // you walk in, Sprinkles waits
      const px = t < .8 ? -60 * S + (cx - 230 * S + 60 * S) * (t / .8) : cx - 230 * S, jump = stamped ? Math.abs(Math.sin(t * 6)) * 14 * S : 0;
      drawPerson(c, stamped ? cheer : me, px, fy - jump, t, t < .8 ? 0 : Math.PI / 2, K, t < .8);
      drawPerson(c, stamped ? bossCheer : BOSS, cx + 230 * S, fy - (stamped ? Math.abs(Math.sin(t * 6 + 1)) * 10 * S : 0), t, Math.PI, K * 1.05, false);
      if (t > .7 && t < T_STAMP) sceneBubble(c, cx + 230 * S, fy - 125 * S, 'Not bad, rookie! Let me see...', S);
      else if (stamped && t < T_STAMP + 4) sceneBubble(c, cx + 230 * S, fy - 125 * S, "You're one of us now, kid!", S, '#fff6c8');
      // thief license card
      if (t > T_CARD) {
        const k = easeOut(clamp((t - T_CARD) / .4, 0, 1)), cw = Math.min(Math.max(330 * S, W * .5), W * .82, 420), chh = cw * .72, x0 = cx - cw / 2, y0 = Math.max(H * .17, fy - chh - 105 * S) - (1 - k) * 60 * S;
        c.save(); c.globalAlpha = k; c.translate(cx, y0 + chh / 2); c.rotate(-.03 + (1 - k) * .2); c.translate(-cx, -(y0 + chh / 2));
        c.fillStyle = '#0008'; rr(c, x0 + 6, y0 + 8, cw, chh, 10); c.fill(); rr(c, x0, y0, cw, chh, 10); fs(c, '#f3efe4', '#000', 3);
        c.fillStyle = '#c8102e'; rr(c, x0, y0, cw, chh * .2, [10, 10, 0, 0]); c.fill();
        const f1 = Math.round(Math.min(chh * .13, cw / 13)); c.font = `${f1}px Anton`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OFFICIAL THIEF LICENSE', cx, y0 + chh * .1);
        const ph = chh * .5, pxx = x0 + cw * .06, pyy = y0 + chh * .27; c.fillStyle = '#cbb98f'; c.fillRect(pxx, pyy, ph * .85, ph); c.save(); c.beginPath(); c.rect(pxx, pyy, ph * .85, ph); c.clip(); drawPerson(c, me, pxx + ph * .42, pyy + ph * 1.5, 0, Math.PI / 2, ph / 30, false); c.restore(); c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(pxx, pyy, ph * .85, ph);
        c.font = `${Math.round(chh * .075)}px Anton`; c.fillStyle = '#111'; c.fillText(ch.name.toUpperCase(), pxx + ph * .42, pyy + ph + chh * .08);
        const lx = pxx + ph * .85 + cw * .05; c.textAlign = 'left'; let f2 = Math.round(clamp(chh * .075, 9, 17)); c.font = `700 ${f2}px Rubik`; const room = x0 + cw - lx - f2 * 1.4 - 8, wid = Math.max(...skills.map(sk => c.measureText(sk).width)); if (wid > room) { f2 = Math.max(8, Math.floor(f2 * room / wid)); c.font = `700 ${f2}px Rubik`; }
        skills.forEach((sk, i) => { const ts = T_SK + i * .28; if (t < ts) return; once('sk' + i, () => SFX.tone(700 + i * 120, .08, 'square', .05)); const y = pyy + f2 * .6 + i * f2 * 1.45, q = clamp((t - ts) / .15, 0, 1);
          c.globalAlpha = k * q; c.fillStyle = '#1f7a3a'; c.font = `${Math.round(f2 * 1.3)}px Anton`; c.fillText('✓', lx, y); c.font = `700 ${f2}px Rubik`; c.fillStyle = '#111'; c.fillText(sk, lx + f2 * 1.2, y); c.globalAlpha = k; });
        if (stamped) { once('stamp', () => { SFX.noise(.2, .16); SFX.tone(140, .3, 'square', .07, -40); SFX.win(); }); const q = clamp((t - T_STAMP) / .18, 0, 1), sc = 2.4 - 1.4 * easeOut(q);
          c.save(); c.translate(x0 + cw * .7, y0 + chh * .78); c.rotate(-.22); c.scale(sc, sc); c.globalAlpha = q * .9; c.strokeStyle = '#c8102e'; c.lineWidth = 4; const sw = cw * .42, sh = chh * .2; c.strokeRect(-sw / 2, -sh / 2, sw, sh); c.fillStyle = '#c8102e'; c.font = `${Math.round(sh * .75)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('APPROVED', 0, 2); c.restore(); }
        c.restore();
      }
      c.restore();
      if (stamped) { const e = t - T_STAMP, cols = ['#ffd21f', '#ff4f8b', '#29b6f6', '#7dff8a', '#b388ff', '#fff']; for (let i = 0; i < 60; i++) { const x = (hsh(i, 21) * W + Math.sin(e * 2 + i) * 30) % W, y = -20 + ((e * (90 + hsh(i, 22) * 120) + hsh(i, 23) * H * .3) % (H * .75)); c.save(); c.translate(x, y); c.rotate(e * 4 + i); c.fillStyle = cols[i % 6]; c.fillRect(-4 * S, -2 * S, 8 * S, 4 * S); c.restore(); }
        const k = clamp(e / .3, 0, 1); c.save(); c.translate(cx, H * .08 + 12); c.rotate(-.05); c.scale(2.4 - 1.4 * easeOut(k), 2.4 - 1.4 * easeOut(k)); c.globalAlpha = k; ransom(c, 'TRAINING COMPLETE!', fitTitle('TRAINING COMPLETE!', W, 48)); c.restore(); }
      const g = c.createRadialGradient(cx, H / 2, Math.min(W, H) * .35, cx, H / 2, Math.max(W, H) * .8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }, `<div id="res"><div><span>Tutorial complete</span><span>${give ? '+' + give : 'done'}</span></div><div class="tot"><img src="${ICON}" alt="">${give ? `<span data-n="${give}">+${give}</span>` : 'Ready to heist'}</div></div><div class="btns"><button class="btn yel" id="sGo">${ICO.play}START HEIST</button><button class="btn" id="sAgain">${ICO.retry}REPLAY TUTORIAL</button><button class="btn red" id="sMenu">${ICO.home}MENU</button></div>`, T_STAMP + .9);
    $('sGo').onclick = () => UI.go('sel'); $('sMenu').onclick = () => UI.go('menu'); $('sAgain').onclick = () => startTutorial();
  },
  ending() {
    const me = (G && G.ch ? G.ch : CHARS.find(c => c.id === SAVE.eq.char) || CHARS[0]).look;
    const cast = [[GUM_LOOK, -260], [TIMMY_LOOK, -150], [me, -40], [BOSS, 80], [CHAIR_LOOK && Object.assign({}, CHAIR_LOOK, { cry: true, cuffed: true }), 250]];
    this.run((c, W, H, t) => {
      const S = Math.min(W / 700, H / 480), cx = W / 2, fy = H * .56, K = 2.8 * S;
      hideoutBG(c, W, H, t, S, fy);
      drawPile(c, cx + 20 * S, fy, 230 * S, 120 * S, 70, t, S);
      cast.forEach(([look, dx], i) => { const crunch = i === 4, j = crunch ? 0 : Math.abs(Math.sin(t * 5 + i * 1.3)) * 12 * S; drawPerson(c, crunch ? look : Object.assign({}, look, { cheer: Math.sin(t * 2.5 + i) > -.3 }), cx + dx * S, fy - (crunch ? 0 : 70 * S) - j + (i === 0 || i === 4 ? 70 * S : 0), t + i, crunch ? Math.PI : Math.PI / 2, K * (i === 3 ? 1.1 : i === 1 ? .9 : 1), false); });
      if (t > 1) sceneBubble(c, cx + 250 * S, fy - 120 * S, 'This is NOT fair!', S);
      const e = t, cols = ['#ffd21f', '#ff4f8b', '#29b6f6', '#7dff8a', '#b388ff', '#fff']; for (let i = 0; i < 80; i++) { const x = (hsh(i, 21) * W + Math.sin(e * 2 + i) * 30) % W, y = -20 + ((e * (70 + hsh(i, 22) * 110) + hsh(i, 23) * H) % (H * .8)); c.save(); c.translate(x, y); c.rotate(e * 4 + i); c.fillStyle = cols[i % 6]; c.fillRect(-4 * S, -2 * S, 8 * S, 4 * S); c.restore(); }
      const k = clamp(t / .5, 0, 1); c.save(); c.translate(cx, H * .1 + 10); c.rotate(-.05); c.globalAlpha = k; ransom(c, 'THE END?', Math.min(56, W / 10)); c.restore();
    }, `<div id="res" style="max-width:520px"><div style="display:block;font:600 15px/1.45 Rubik;text-align:left"><b style="font:18px Anton;color:#ffd21f;letter-spacing:1px">MR. SPRINKLES:</b><br>${ENDING}</div></div><div class="btns"><button class="btn yel" id="sMenu">${ICO.home}MENU</button></div>`, 1.2);
    $('sMenu').onclick = () => { G = null; UI.go('menu'); };
  },
  run(drawFn, ui, uiDelay) {
    FX.show(false);
    cancelAnimationFrame(this.raf); show('scene'); UI.cur = 'scene'; const cv = $('scv'), u = $('sceneUI'); u.className = ''; u.innerHTML = ui;
    let t0 = performance.now(), shown = false, skip = false; this.quiet = false;
    // tap the scene to jump straight to the results
    cv.onclick = () => { if (!shown) skip = true; };
    const countUp = () => { for (const e of u.querySelectorAll('[data-n]')) { const N = +e.dataset.n, s0 = performance.now(); let lastTick = 0; const st = now => { const k = Math.min(1, (now - s0) / 900), v = Math.round(N * (1 - (1 - k) ** 3)); e.textContent = '+' + v.toLocaleString(); if (now - lastTick > 70 && k < 1) { lastTick = now; SFX.tone(700 + k * 700, .03, 'square', .025); } if (k < 1 && UI.cur === 'scene') requestAnimationFrame(st); else { e.textContent = '+' + N.toLocaleString(); e.parentNode.classList.add('done'); } }; e.textContent = '+0'; requestAnimationFrame(st); } };
    const fr = now => { if (UI.cur === 'scene') this.raf = requestAnimationFrame(fr); if (skip) { skip = false; t0 = Math.min(t0, now - uiDelay * 1000 - 1); this.quiet = true; } let t = (now - t0) / 1000; const W = innerWidth, H = innerHeight, D = Math.min(devicePixelRatio || 1, 2); if (!(W > 2 && H > 2)) return; try { if (cv.width !== Math.round(W * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); } const c = cv.getContext('2d'); c.setTransform(D, 0, 0, D, 0, 0); drawFn(c, W, H, t); this.quiet = false; if (!shown && t > uiDelay) { shown = true; u.classList.add('on'); countUp(); } } catch (err) { console.error(err); } };
    this.raf = requestAnimationFrame(fr);
  },
  jail() {
    const ch = G.ch, why = G.why, mi = G.mi, d = G.diff;
    const kept = Math.max(5, Math.round(G.stolen * 6 * (1 + Math.max(0, mi) * .15) * DM[d] * G.mods.reward)); SAVE.candy += kept; persist();
    const stole = G.stolen;
    const gum = G.story != null && CHAPTERS[G.story] && CHAPTERS[G.story].gum;
    const copL = gum ? Object.assign({}, GUM_LOOK) : Object.assign({ skin: '#f1c27d', hair: '#3b2416', hs: 'short', stache: true }, COPSKINS.find(s => s.id === pick(SAVE.eqSkins || ['classic']))?.look || COPSKINS[0].look);
    const quip = gum ? pick(['Gotcha! I ALWAYS find my sweets.', 'Case closed, sticky fingers!']) : pick(['You have the right to remain sticky!', 'Off to the slammer, sugar!', 'Nice try, kid. Real nice.']);
    const sob = pick(['I want my lawyer! ...and a lollipop.', 'This is SO unfair...', "I'll be back. Probably."]);
    const me = ch.look, hands = Object.assign({}, me, { cheer: true, sack: false }), cuffed = Object.assign({}, me, { cuffed: true, sack: false, cape: null }), sad = Object.assign({}, cuffed, { cry: true });
    const fired = {}, once = (k, f) => { if (!fired[k]) { fired[k] = 1; if (!Scenes.quiet) f(); } };
    const pow = (c, txt, x, y, size, col, rot = -.08, k = 1) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.font = `${Math.round(size)}px Anton`; c.textAlign = 'center'; c.lineWidth = size / 6; c.strokeStyle = '#000'; c.lineJoin = 'round'; c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); };
    // timeline (seconds)
    const T_UP = .5, T_CUFF1 = .75, T_CUFF2 = 1.05, T_MARCH = 1.6, T_DOOR = 3.3, T_FLY = 3.8, T_SHUT = 4.45, T_LOCK = 4.9, T_LEAVE = 5.3, T_UPAGAIN = 5.6, T_BARS = 6.4;
    this.run((c, W, H, t) => {
      const S = Math.min(W / 600, H / 430), cx = W / 2, fy = H * .66, yC = fy + 26 * S, K = 3.1 * S;
      const cL = cx + 10 * S, cD = cx + 100 * S, cR = cx + 250 * S, top = fy - 250 * S; // cell: door spans cL..cD, fixed bars cD..cR
      const fb = fy - 52 * S, lieY = fy - 45 * S, inY = fy - 9 * S; // the bars stand at fy, the cell floor runs back to fb, so there is room to lie down behind the bars
      // ----- sound cues -----
      if (t > T_CUFF1) once('c1', () => { SFX.tone(2400, .03, 'square', .06); SFX.tone(1700, .05, 'square', .05, 0, .03); });
      if (t > T_CUFF2) once('c2', () => { SFX.tone(2600, .03, 'square', .06); SFX.tone(1800, .05, 'square', .05, 0, .03); });
      if (t > T_DOOR) once('shove', () => { SFX.noise(.18, .14); SFX.tone(160, .2, 'sawtooth', .06, -60); });
      if (t > T_FLY) once('thud', () => { SFX.tone(90, .25, 'sine', .18, -40); SFX.noise(.12, .1); });
      if (t > T_SHUT) once('clang', () => { SFX.noise(.3, .16); SFX.tone(190, .5, 'square', .05, -30); SFX.tone(1250, .7, 'triangle', .05); SFX.tone(1870, .5, 'triangle', .03); });
      if (t > T_LOCK) once('lock', () => { SFX.tone(1500, .04, 'square', .05); SFX.tone(900, .06, 'square', .05, 0, .06); });
      if (t > T_LEAVE + .2) once('whistle', () => [784, 988, 1175, 988, 784, 659].forEach((f, i) => SFX.tone(f, .16, 'sine', .04, 0, i * .17)));
      if (t > T_BARS) once('sob', () => SFX.tone(330, .6, 'sine', .05, -120));
      const shake = t > T_SHUT && t < T_SHUT + .35 ? (T_SHUT + .35 - t) * 22 * Math.sin(t * 90) : t > T_FLY && t < T_FLY + .2 ? (T_FLY + .2 - t) * 18 * Math.sin(t * 80) : 0;
      c.save(); c.translate(shake, 0);
      // ----- station corridor -----
      let g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, '#0b0d1a'); g.addColorStop(1, '#1e2238'); c.fillStyle = g; c.fillRect(-20, 0, W + 40, fy);
      for (let y = 0; y < fy; y += 22) for (let x = -((y / 22) % 2) * 22; x < W + 20; x += 44) { c.fillStyle = (x * 7 + y) % 3 ? '#1a1d31' : '#202439'; c.fillRect(x + 2, y + 2, 40, 18); }
      // wanted poster of you on the wall
      { const px = cx - 220 * S, py = fy - 205 * S; c.save(); c.translate(px, py); c.rotate(-.05); c.fillStyle = '#f3e6c4'; c.fillRect(-42 * S, 0, 84 * S, 104 * S); c.fillStyle = '#c8102e'; c.font = `${Math.round(20 * S)}px Anton`; c.textAlign = 'center'; c.fillText('WANTED', 0, 22 * S);
        c.save(); c.beginPath(); c.rect(-32 * S, 28 * S, 64 * S, 54 * S); c.clip(); c.fillStyle = '#cbb98f'; c.fill(); drawPerson(c, me, 0, 108 * S, 0, Math.PI / 2, 2.2 * S, false); c.restore();
        c.fillStyle = '#111'; c.font = `${Math.round(11 * S)}px Anton`; c.fillText('FOR CANDY CRIMES', 0, 96 * S); c.fillStyle = '#888'; circ(c, 0, 4 * S, 3 * S); c.fill(); c.restore(); }
      // floor
      c.fillStyle = '#12131f'; c.fillRect(-20, fy, W + 40, H - fy); c.fillStyle = '#00000088'; c.fillRect(-20, fy, W + 40, 6);
      c.strokeStyle = '#ffffff0a'; c.lineWidth = 2; for (let x = -((cx) % (60 * S)); x < W; x += 60 * S) { c.beginPath(); c.moveTo(x, fy + 6); c.lineTo(x - 80 * S, H); c.stroke(); }
      // hanging lamp + swinging cone
      const sway = Math.sin(t * 1.4) * .08 + (t > T_SHUT && t < T_SHUT + 1.2 ? Math.sin((t - T_SHUT) * 9) * .14 * (T_SHUT + 1.2 - t) : 0);
      c.save(); c.translate(cx - 60 * S, 0); c.rotate(sway); c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, H * .16); c.stroke();
      c.fillStyle = '#2b2b33'; c.beginPath(); c.moveTo(-16 * S, H * .16 + 14 * S); c.lineTo(16 * S, H * .16 + 14 * S); c.lineTo(7 * S, H * .16); c.lineTo(-7 * S, H * .16); c.fill();
      g = c.createLinearGradient(0, H * .17, 0, fy); g.addColorStop(0, 'rgba(255,236,170,.33)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-14 * S, H * .16 + 14 * S); c.lineTo(14 * S, H * .16 + 14 * S); c.lineTo(160 * S, fy + 40 * S); c.lineTo(-160 * S, fy + 40 * S); c.fill(); c.restore();
      // ----- cell interior -----
      c.fillStyle = '#141626'; c.fillRect(cL, top, cR - cL, fy - top);
      c.fillStyle = '#23263b'; c.fillRect(cL, fb, cR - cL, fy - fb); c.fillStyle = '#00000070'; c.fillRect(cL, fb, cR - cL, 5 * S); c.strokeStyle = '#ffffff0d'; c.lineWidth = 2; for (let x = cL + 30 * S; x < cR; x += 40 * S) { c.beginPath(); c.moveTo(x, fb + 5 * S); c.lineTo(x + (x - (cL + cR) / 2) * .25, fy); c.stroke(); }
      for (let y = top + 8; y < fb; y += 26 * S) { c.fillStyle = '#ffffff06'; c.fillRect(cL, y, cR - cL, 2); }
      const wx = cx + 175 * S, wy = top + 40 * S; c.fillStyle = '#26345e'; c.fillRect(wx - 26 * S, wy, 52 * S, 40 * S); c.fillStyle = '#e8eefc'; circ(c, wx + 10 * S, wy + 14 * S, 7 * S); c.fill(); c.fillStyle = '#555c6a'; for (let k = -1; k <= 1; k++) c.fillRect(wx + k * 15 * S - 2 * S, wy, 4 * S, 40 * S);
      c.fillStyle = 'rgba(200,215,255,.07)'; c.beginPath(); c.moveTo(wx - 26 * S, wy + 40 * S); c.lineTo(wx + 26 * S, wy + 40 * S); c.lineTo(wx - 20 * S, fy); c.lineTo(wx - 110 * S, fy); c.fill();
      c.save(); c.translate(0, -40 * S); // bed and bucket against the back wall
      c.fillStyle = '#2c3048'; rr(c, cx + 150 * S, fy - 34 * S, 90 * S, 14 * S, 3); c.fill(); c.fillStyle = '#1d2033'; c.fillRect(cx + 158 * S, fy - 20 * S, 8 * S, 20 * S); c.fillRect(cx + 224 * S, fy - 20 * S, 8 * S, 20 * S);
      c.fillStyle = '#c9ced8'; rr(c, cx + 222 * S, fy - 26 * S, 22 * S, 26 * S, 6); c.fill(); c.fillStyle = '#9aa1ad'; rr(c, cx + 220 * S, fy - 30 * S, 26 * S, 7 * S, 3); c.fill(); c.restore();
      // ----- characters -----
      // cop path
      let copX, copF = 0, copMove = false;
      if (t < T_MARCH) copX = cx - 225 * S;
      else if (t < T_DOOR) { const k = (t - T_MARCH) / (T_DOOR - T_MARCH); copX = cx - 225 * S + 170 * S * k; copMove = true; }
      else if (t < T_DOOR + .25) copX = cx - 55 * S + Math.sin((t - T_DOOR) / .25 * Math.PI) * 22 * S;
      else if (t < T_SHUT) { const k = clamp((t - T_DOOR - .25) / .5, 0, 1); copX = cx - 55 * S + 40 * S * k; copMove = k < 1; }
      else if (t < T_LEAVE) copX = cx - 15 * S;
      else { copX = cx - 15 * S - (t - T_LEAVE) * 150 * S; copF = Math.PI; copMove = true; }
      // you
      let px, py = yC, pr = 0, look = me, pf = 0, pMove = false;
      if (t < T_MARCH) { px = cx - 180 * S; look = t < T_CUFF1 ? (t > T_UP * .4 ? hands : me) : cuffed; }
      else if (t < T_DOOR) { px = copX + 45 * S; look = cuffed; pMove = true; }
      else if (t < T_FLY) { const k = (t - T_DOOR) / (T_FLY - T_DOOR); px = cx - 10 * S + 115 * S * k; py = yC + (lieY - yC) * k - Math.sin(k * Math.PI) * 60 * S; pr = easeOut(k) * Math.PI / 2; look = cuffed; }
      else if (t < T_UPAGAIN) { px = cx + 105 * S; py = lieY; pr = Math.PI / 2; look = cuffed; }
      else if (t < T_UPAGAIN + .3) { const k = (t - T_UPAGAIN) / .3; px = cx + 105 * S; py = lieY + (inY - lieY) * easeOut(k); pr = (1 - easeOut(k)) * Math.PI / 2; look = cuffed; }
      else if (t < T_BARS) { const k = clamp((t - T_UPAGAIN - .3) / (T_BARS - T_UPAGAIN - .3), 0, 1); px = cx + 105 * S - 50 * S * k; py = inY; look = cuffed; pf = Math.PI; pMove = k < 1; }
      else { px = cx + 55 * S; py = inY; look = sad; pf = Math.PI / 2; }
      c.save(); if (t >= T_FLY) { c.beginPath(); c.rect(cL, top, cR - cL, fy - top); c.clip(); } // nothing pokes out through the bars, whatever the hat
      c.translate(px, py); c.rotate(pr); const land = t > T_FLY && t < T_FLY + .2 ? 1 - Math.sin((t - T_FLY) / .2 * Math.PI) * .25 : 1; c.scale(1 / land, land);
      drawPerson(c, look, 0, 0, t, pf, K, pMove); c.restore();
      if (t > T_FLY && t < T_FLY + .5) { const k = (t - T_FLY) / .5; for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; c.fillStyle = `rgba(190,190,210,${.6 * (1 - k)})`; circ(c, px + 60 * S + Math.cos(a) * 60 * S * k, py + Math.sin(a) * 18 * S * k, (6 + 10 * k) * S); c.fill(); } }
      if (t > T_FLY && t < T_UPAGAIN + .3) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; drawStar(c, px + 95 * S + Math.cos(a) * 22 * S, py - 34 * S + Math.sin(a) * 6 * S, 7 * S, '#ffd21f'); }
      if (t > T_BARS) for (const dx of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (t * 1.5 + i / 3) % 1; c.fillStyle = '#5ec8ff'; circ(c, px + dx * (12 + q * 26) * S, py - (82 - q * 50) * S, 3.5 * S); c.fill(); }
      // ----- bars -----
      const bar = (x, y0, y1) => { const gg = c.createLinearGradient(x - 5 * S, 0, x + 5 * S, 0); gg.addColorStop(0, '#4b5159'); gg.addColorStop(.5, '#d7dde4'); gg.addColorStop(1, '#3f444b'); c.fillStyle = gg; c.fillRect(x - 4 * S, y0, 8 * S, y1 - y0); c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(x - 4 * S, y0, 8 * S, y1 - y0); };
      for (let x = cD + 12 * S; x <= cR; x += 22 * S) bar(x, top, fy + 4);
      c.fillStyle = '#5b626b'; c.fillRect(cD, top + 60 * S, cR - cD, 9 * S); c.fillRect(cD, fy - 64 * S, cR - cD, 9 * S);
      // sliding door: open (slid right) until the shove, slams shut after
      const open = t < T_FLY + .1 ? 1 : 1 - clamp((t - T_FLY - .1) / (T_SHUT - T_FLY - .1), 0, 1) ** 2;
      c.save(); c.translate(open * (cD - cL - 8 * S), 0); for (let x = cL + 8 * S; x < cD; x += 22 * S) bar(x, top + 6 * S, fy + 2); c.fillStyle = '#6c737d'; c.fillRect(cL, top + 60 * S, cD - cL, 9 * S); c.fillRect(cL, fy - 64 * S, cD - cL, 9 * S); c.restore();
      c.fillStyle = '#4a4f57'; c.fillRect(cL - 8 * S, top - 12 * S, cR - cL + 16 * S, 16 * S); c.fillRect(cL - 8 * S, top - 12 * S, 10 * S, fy - top + 14 * S); c.fillRect(cR - 2 * S, top - 12 * S, 10 * S, fy - top + 14 * S); c.fillRect(cL - 8 * S, fy - 2 * S, cR - cL + 16 * S, 8 * S);
      // padlock
      if (t > T_LOCK - .3) { const k = clamp((t - T_LOCK + .3) / .3, 0, 1); c.save(); c.translate(cL + 6 * S, fy - 120 * S); c.scale(S * 1.4, S * 1.4); c.beginPath(); c.arc(0, -8 + (1 - k) * -6, 7, Math.PI, 0); c.strokeStyle = '#000'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#c9cdd3'; c.lineWidth = 3; c.stroke(); rr(c, -10, -8, 20, 16, 3); fs(c, '#ffd21f', '#000', 2); c.fillStyle = '#000'; circ(c, 0, -1, 2); c.fill(); c.restore(); }
      // cop: hand on your shoulder while marching, then the big shove
      const marching = t >= T_CUFF1 && t < T_DOOR + .2;
      drawPerson(c, copL, copX, yC + 2 * S, t, copF, K * (gum ? 1 : 1.08), copMove, (cc, fl) => { if (t > T_LOCK - .4 && t < T_LEAVE + 1.4) { cc.strokeStyle = '#ffd21f'; cc.lineWidth = 1.3; const a = t * 11; circ(cc, fl * 10 + Math.cos(a) * 3.5, -11 + Math.sin(a) * 3.5, 2.4); cc.stroke(); } });
      if (marching) { const sy = yC - 16.5 * K, ax = copX + 5 * K, bx = (t < T_DOOR ? px : cx - 10 * S) - 5 * K; c.strokeStyle = OL; c.lineCap = 'round'; c.lineWidth = 5.4 * K / 1.6; c.beginPath(); c.moveTo(ax, sy); c.lineTo(bx, sy + 2 * K); c.stroke(); c.strokeStyle = copL.shirt; c.lineWidth = 3.6 * K / 1.6; c.stroke(); circ(c, bx, sy + 2 * K, 2.6 * K); fs(c, copL.skin, OL, 2); }
      if (t > T_LEAVE + .2 && copX > -60) for (let i = 0; i < 3; i++) { const q = ((t - T_LEAVE) * .9 + i / 3) % 1; c.save(); c.globalAlpha = 1 - q; c.fillStyle = '#ffd21f'; c.font = `${Math.round(22 * S)}px serif`; c.fillText(i % 2 ? '♪' : '♫', copX + (10 + q * 30) * S, yC - 130 * S - q * 50 * S); c.restore(); }
      c.restore(); // shake
      // ----- comic FX -----
      if (t > T_CUFF1 && t < T_CUFF1 + .25) { c.fillStyle = `rgba(255,255,255,${.5 * (1 - (t - T_CUFF1) / .25)})`; c.fillRect(0, 0, W, H); }
      if (t > .1 && t < T_CUFF1) sceneBubble(c, cx - 225 * S, yC - 135 * S, gum ? 'FREEZE, THIEF!' : 'HANDS UP!', S);
      if (t > T_CUFF1 && t < T_MARCH + .3) pow(c, 'CLICK!', cx - 150 * S, yC - 150 * S, 34 * S, '#e8ecf2', -.12, 1 + Math.max(0, .25 - (t - T_CUFF1)) * 2);
      if (t > T_CUFF2 && t < T_MARCH + .3) pow(c, 'CLICK!', cx - 95 * S, yC - 115 * S, 30 * S, '#e8ecf2', .1, 1 + Math.max(0, .25 - (t - T_CUFF2)) * 2);
      if (t > T_MARCH + .2 && t < T_DOOR) sceneBubble(c, copX, yC - 130 * S, quip, S, gum ? '#ffd1e6' : '#fff');
      if (t > T_DOOR && t < T_DOOR + .6) pow(c, 'SHOVE!', cx + 20 * S, yC - 150 * S, 46 * S, '#ff4f8b', -.1, 1 + Math.max(0, .2 - (t - T_DOOR)) * 3);
      if (t > T_FLY && t < T_FLY + .5) pow(c, 'THUD!', cx + 170 * S, fy - 118 * S, 30 * S, '#fff', .12);
      if (t > T_SHUT && t < T_SHUT + .6) pow(c, 'CLANG!', cL + 40 * S, top - 24 * S, 50 * S, '#ffd21f', -.06, 1 + Math.max(0, .2 - (t - T_SHUT)) * 3);
      if (t > T_BARS + .3 && t < T_BARS + 3.5) sceneBubble(c, px, py - 125 * S, sob, S);
      // JAILED! stamp + reason
      if (t > T_SHUT + .2) { const k = clamp((t - T_SHUT - .2) / .25, 0, 1); c.save(); c.translate(cx, H * .1 + 12); c.rotate(-.1); c.scale(3 - 2 * easeOut(k), 3 - 2 * easeOut(k)); c.globalAlpha = k; ransom(c, 'JAILED!', Math.min(70, W / 8)); c.restore();
        c.save(); c.globalAlpha = k; c.font = `700 ${Math.round(clamp(W / 32, 13, 17))}px Rubik`; c.textAlign = 'center'; const tw = c.measureText(why).width + 28; c.fillStyle = '#000c'; c.fillRect(cx - tw / 2, H * .1 + 62, tw, 30); c.fillStyle = '#e8eaff'; c.fillText(why, cx, H * .1 + 83); c.restore(); }
      g = c.createRadialGradient(cx, H / 2, Math.min(W, H) * .3, cx, H / 2, Math.max(W, H) * .8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }, `<div id="res"><div><span>${stole ? `Hidden in your socks (${stole} snatched)` : 'Candy found in your pocket'}</span><span>+${kept}</span></div><div class="tot"><img src="${ICON}" alt="">+${kept.toLocaleString()}</div></div><div class="btns"><button class="btn yel" id="sRetry">${ICO.retry}TRY AGAIN</button><button class="btn" id="sMaps">${ICO.map}MAPS</button><button class="btn red" id="sMenu">${ICO.home}MENU</button></div>`, T_SHUT + .5);
    $('sRetry').onclick = () => { SFX.click(); if (mi < 0) startTutorial(); else callingCard(mi, d); }; // retry: pick your entry again
    $('sMaps').onclick = () => { G = null; UI.go('sel'); };
    $('sMenu').onclick = () => { G = null; UI.go('menu'); };
    if (G.story != null) storyLose();
  },
  // ===== GETAWAY REPLAY: a sped-up night-vision replay of your whole route, then the stash scene =====
  replay() {
    const R = G.rec, n = R.length, map = MAPS[G.mi], look = Object.assign({}, G.ch.look, { sack: true });
    const real = n * .12, dur = clamp(real / 9, 3.2, 6.5), HOLD = .9; // play ~9x faster, 3-6.5 seconds
    const vanXY = G.viaExit && G.exit2 ? [G.exit2.x, G.exit2.y] : G.van ? [G.van.x, G.van.y] : null;
    let mapC = null, mapS = 0, done = false;
    const next = () => { if (done) return; done = true; setTimeout(() => { if (G) this.van(); }, 0); };
    const fired = {}, once = (k, f) => { if (!fired[k]) { fired[k] = 1; if (!Scenes.quiet) f(); } };
    let lastSteal = -1;
    this.run((c, W, H, t) => {
      if (done) return;
      const top = Math.max(70, H * .11), bot = 56, s = Math.min((W - 24) / (MW * TILE), (H - top - bot) / (MH * TILE));
      const D = Math.min(devicePixelRatio || 1, 2);
      if (!mapC || Math.abs(mapS - s) > .01) { mapS = s; mapC = drawMapCanvas(map, Math.min(2, Math.max(.5, s * D))); }
      const ox = (W - MW * TILE * s) / 2, oy = top + (H - top - bot - MH * TILE * s) / 2, X = x => ox + x * s, Y = y => oy + y * s;
      c.fillStyle = '#07081a'; c.fillRect(0, 0, W, H);
      const pad = mapC.pad || 3, sc = mapC.scale;
      c.drawImage(mapC.cv, pad * TILE * sc, pad * TILE * sc, MW * TILE * sc, MH * TILE * sc, ox, oy, MW * TILE * s, MH * TILE * s);
      c.fillStyle = 'rgba(8,10,40,.58)'; c.fillRect(ox, oy, MW * TILE * s, MH * TILE * s); // night tint
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(ox, oy, MW * TILE * s, MH * TILE * s);
      const k = clamp(t / dur, 0, 1), fi = k * (n - 1), i = Math.floor(fi), f = fi - i, A = R[i], B = R[Math.min(n - 1, i + 1)];
      const jump = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > TILE * 2.5; // vents: break the line
      // the trail: soft glow + bright core
      for (const [w, col] of [[9 * Math.max(.6, s), 'rgba(255,210,31,.18)'], [3 * Math.max(.6, s), '#ffd21f']]) {
        c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(X(R[0].x), Y(R[0].y));
        for (let j = 1; j <= i; j++) { if (jump(R[j - 1], R[j])) c.moveTo(X(R[j].x), Y(R[j].y)); else c.lineTo(X(R[j].x), Y(R[j].y)); }
        if (!jump(A, B)) c.lineTo(X(A.x + (B.x - A.x) * f), Y(A.y + (B.y - A.y) * f)); c.stroke();
      }
      // vent jumps: dashed hop
      c.save(); c.setLineDash([4, 6]); c.strokeStyle = '#9fd0ff'; c.lineWidth = 2; c.beginPath();
      for (let j = 1; j <= i; j++) if (jump(R[j - 1], R[j])) { c.moveTo(X(R[j - 1].x), Y(R[j - 1].y)); c.lineTo(X(R[j].x), Y(R[j].y)); } c.stroke(); c.restore();
      // getaway spot
      if (vanXY) { const pul = 1 + Math.sin(t * 6) * .15; c.fillStyle = G.viaExit ? '#7dff8a' : '#b388ff'; c.strokeStyle = '#000'; c.lineWidth = 2; rr(c, X(vanXY[0]) - 9 * pul, Y(vanXY[1]) - 9 * pul, 18 * pul, 18 * pul, 4); c.fill(); c.stroke(); }
      // kids (vanish with a candy pop when snatched)
      const r = Math.max(4, 6 * s);
      A.k.forEach((kp, j) => {
        if (kp) { c.fillStyle = '#ff4f8b'; circ(c, X(kp[0]), Y(kp[1]), r); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); return; }
        let st = 0; while (st < n && R[st].k[j]) st++; const since = (i - st) * .12 / (real / dur); // seconds since snatch (replay time)
        if (since >= 0 && since < .6) { const q = since / .6; c.save(); c.globalAlpha = 1 - q; drawCandy(c, CANDY_TYPES[j % 4], X(R[Math.max(0, st - 1)].k[j][0]), Y(R[Math.max(0, st - 1)].k[j][1]) - q * 30, 22 * Math.max(.7, s) * (1 + q * .5), q * 6); c.restore(); if (st > lastSteal) { lastSteal = st; once('snatch' + j, () => SFX.tone(700 + j * 60, .07, 'square', .04)); } }
      });
      // police: dots with a little torch glow, red when chasing
      for (const [cx2, cy2, ch] of A.c) { const x = X(cx2), y = Y(cy2); const g = c.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, ch ? 'rgba(255,60,60,.45)' : 'rgba(110,160,255,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; circ(c, x, y, r * 4); c.fill(); c.fillStyle = ch ? '#ff2a2a' : '#4d8bff'; circ(c, x, y, r * .9); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 1.5; c.stroke(); }
      if (A.g) { circ(c, X(A.g[0]), Y(A.g[1]), r * .7); c.fillStyle = '#c98a4b'; c.fill(); c.strokeStyle = '#000'; c.lineWidth = 1.5; c.stroke(); }
      // you
      const px = jump(A, B) ? A.x : A.x + (B.x - A.x) * f, py = jump(A, B) ? A.y : A.y + (B.y - A.y) * f;
      c.save(); c.globalAlpha = A.h ? .45 : 1; drawPerson(c, look, X(px), Y(py) + 6 * Math.max(.5, s), t * 1.5, B.x < A.x ? Math.PI : 0, Math.max(.55, s * .9), k < 1); c.restore();
      // header: title, clock, speed tag
      const TS = Math.min(46, W / 13); c.save(); c.translate(W / 2, top * .45 + 4); c.rotate(-.04); ransom(c, 'GETAWAY REPLAY', TS); c.restore();
      const secs = Math.round(k * real), clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
      c.font = `700 ${Math.round(clamp(W / 50, 13, 17))}px Rubik`; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillStyle = '#000c'; rr(c, ox, H - bot + 10, 150, 32, 6); c.fill(); c.fillStyle = '#ffd21f'; c.fillText(`⏱ ${clock}  ▶▶ x${Math.round(real / dur)}`, ox + 12, H - bot + 26);
      c.textAlign = 'right'; c.fillStyle = '#e8eaffaa'; c.fillText('Tap to skip', ox + MW * TILE * s, H - bot + 26);
      if (k >= 1) { const e = t - dur; once('end', () => SFX.tone(660, .25, 'triangle', .07, 300)); c.save(); c.globalAlpha = clamp(e / .2, 0, 1); const gs = Math.min(40, W / 16), gw = gs * 5.2; c.translate(clamp(X(px), gw / 2 + 8, W - gw / 2 - 8), clamp(Y(py) - 40, top + gs, H - bot - gs)); c.rotate(-.08); ransom(c, G.viaExit ? 'DOWN THE HATCH!' : 'GOT AWAY!', gs); c.restore(); if (e > HOLD) next(); }
      const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    }, '', 999);
    $('scv').onclick = () => next(); // tap: straight to the stash
  },
  van() {
    if (G.tut) return this.tutDone();
    const mi = G.mi, d = G.diff, m = MAPS[mi], cl = clearsOf(m.id).slice(), first = !cl[d], r = rewardFor(mi, d);
    const per = G.total * 5, base = r.win + per + (first ? r.first : 0), bonus = Math.round(base * (G.mods.reward - 1)), gold = G.vault && G.vault.gold ? VAULT_PAY(mi) : 0, cash = lootPay(), total = base + bonus + gold + cash;
    const wasNextLocked = mi + 1 < MAPS.length && !mapUnlocked(mi + 1);
    // star rating: escaped / never chased / no tattles
    const stars = [true, G.stat.chased === 0, G.stat.tattled === 0], nStars = stars.filter(Boolean).length;
    SAVE.stars = SAVE.stars || {}; const best = (SAVE.stars[m.id] || [0, 0, 0]).slice(), newBest = nStars > best[d]; best[d] = Math.max(best[d], nStars); SAVE.stars[m.id] = best;
    const stash0 = SAVE.haul || 0; SAVE.haul = stash0 + G.total;
    if (gold) SAVE.vault = Object.assign({}, SAVE.vault, { [m.id]: true });
    cl[d] = true; SAVE.clears[m.id] = cl; SAVE.candy += total; persist();
    const unlocked = wasNextLocked && mapUnlocked(mi + 1) ? `NEW PLACE UNLOCKED: ${MAPS[mi + 1].name.toUpperCase()}` : (d < 2 && first ? `${DIFFS[d + 1]} UNLOCKED` : '');
    const ch = G.ch, n = G.total, viaExit = !!G.viaExit;
    const me = Object.assign({}, ch.look, { sack: true }), cheer = Object.assign({}, ch.look, { cheer: true, sack: false });
    const bossCheer = Object.assign({}, BOSS, { cheer: true });
    const praise = pick(['MAGNIFICENT, KID!', "THAT'S MY THIEF!", 'SWEET, SWEET VICTORY!', 'THE KIDS WILL EAT TONIGHT!']);
    const step = Math.min(.2, 2.2 / Math.max(1, n)), T_TOSS = 1.9, FLY = .5, T_DIVE = T_TOSS + (n - 1) * step + FLY + .25, T_POP = T_DIVE + 1.1, T_STARS = T_POP + .2;
    const fired = {}, once = (k, f) => { if (!fired[k]) { fired[k] = 1; if (!Scenes.quiet) f(); } };
    let landedPrev = 0;
    this.run((c, W, H, t) => {
      const S = Math.min(W / 660, H / 470), cx = W / 2, fy = H * .56, K = 3 * S;
      const fail = G && G.storyFail;
      hideoutBG(c, W, H, t, S, fy);
      // sounds
      if (!viaExit) { once('door', () => SFX.noise(.6, .05)); if (t > .45) once('screech', () => { SFX.tone(420, .55, 'sawtooth', .05, -260); SFX.noise(.4, .07); }); if (t > 1.25) once('slide', () => SFX.noise(.12, .1)); }
      else { if (t > .55) once('lid', () => { SFX.tone(260, .35, 'square', .05, -80); SFX.tone(1300, .5, 'triangle', .04); }); if (t > .7) once('boing', () => SFX.tone(300, .3, 'sine', .08, 500)); }
      if (t > T_DIVE + .55) once('splash', () => { SFX.noise(.35, .13); SFX.win(); });
      if (t > T_POP) once('pop', () => SFX.tone(500, .2, 'triangle', .08, 700));
      const standX = cx - 70 * S, sackY = fy - 70 * S;
      const pileX = cx + 150 * S, R = 105 * S;
      // ----- the stash pile: grows with every candy that lands -----
      const landed = clamp(Math.floor((t - T_TOSS - FLY) / step) + 1, 0, n);
      if (landed > landedPrev) { if (!Scenes.quiet) SFX.tone(Math.min(1500, 520 + landed * 45), .07, 'square', .045); landedPrev = landed; }
      const baseH = (34 + Math.min(40, Math.log2(1 + stash0) * 4)) * S, pileH = baseH + 34 * S * (n ? landed / n : 1);
      const squash = t > T_DIVE + .55 && t < T_DIVE + .9 ? 1 - Math.sin((t - T_DIVE - .55) / .35 * Math.PI) * .18 : 1;
      drawPile(c, pileX, fy, R, pileH * squash, 30 + landed, t, S);
      // sign stuck in the floor next to the pile
      { const sx = pileX - R * .95; c.strokeStyle = '#6d4c2f'; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(sx, fy + 2); c.lineTo(sx, fy - 62 * S); c.stroke();
        c.save(); c.translate(sx, fy - 70 * S); c.rotate(-.05); rr(c, -48 * S, -15 * S, 96 * S, 26 * S, 4); fs(c, '#f3efe4', '#000', 2); c.fillStyle = '#c8102e'; c.font = `${Math.round(15 * S)}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`STASH: ${(stash0 + landed).toLocaleString()}`, 0, -2 * S); c.restore(); }
      // ----- Mr. Sprinkles -----
      const bx = cx + 285 * S, bj = t > T_DIVE + .6 ? Math.abs(Math.sin(t * 6)) * 10 * S : 0;
      drawPerson(c, t > T_DIVE + .6 ? bossCheer : BOSS, bx, fy - bj, t, Math.PI, K * 1.05, false);
      // ----- van or manhole -----
      let vanX = cx - 208 * S;
      if (!viaExit) {
        vanX = t < .5 ? -260 * S : t < 1.1 ? -260 * S + (cx - 208 * S + 260 * S) * easeOut((t - .5) / .6) : cx - 208 * S;
        // drives in, brakes hard (nose dips, tail lights flare), rocks back on its springs, then the side door rolls open
        const br = clamp((t - .72) / .2, 0, 1) * (1 - clamp((t - 1.1) / .1, 0, 1)), rock = t > 1.1 ? Math.exp(-(t - 1.1) * 4.2) * Math.cos((t - 1.1) * 17) : 0;
        const hop1 = t > 1.35 ? Math.exp(-(t - 1.35) * 6) * Math.sin((t - 1.35) * 20) * 2.4 : 0, dist0 = (vanX - (cx - 208 * S)) / (S * 1.45);
        c.save(); c.translate(vanX, fy + 2 * S); c.scale(S * 1.45, S * 1.45);
        drawVanSide(c, { t, spin: dist0 / 12.8, door: easeOut(clamp((t - 1.18) / .28, 0, 1)), pitch: br * .045 - rock * .035, drop: br * 1.5 + rock * 1.6 - hop1, brake: Math.max(br, t > 1.1 ? .35 : 0), shake: t < 1.1 ? .5 : .16, lights: t < T_DIVE ? 1 : .8 });
        if (t > 1.1) for (let i = 0; i < 3; i++) { const q = (t * .55 + i / 3) % 1; c.fillStyle = `rgba(205,200,225,${.22 * (1 - q)})`; circ(c, -78 - q * 24, -12 - q * 20, 3 + q * 8); c.fill(); }
        c.restore();
        if (t > .9 && t < 1.8) for (let i = 0; i < 5; i++) { const q = clamp((t - .9) / .9, 0, 1); c.fillStyle = `rgba(210,210,220,${.45 * (1 - q)})`; circ(c, vanX - (60 + i * 30) * S * (.5 + q), fy - 8 * S - i * 4 * S - q * 20 * S, (10 + i * 5 + q * 20) * S); c.fill(); }
        if (t > .95 && t < 1.25) { c.strokeStyle = '#000a'; c.lineWidth = 4 * S; c.beginPath(); c.moveTo(vanX - 200 * S, fy + 1); c.lineTo(vanX - 40 * S, fy + 1); c.stroke(); }
      } else {
        const mx = cx - 180 * S; c.fillStyle = '#0b0b10'; ell(c, mx, fy + 4 * S, 34 * S, 8 * S); c.fill();
        const lk = clamp((t - .55) / .8, 0, 1), lidX = mx - lk * 90 * S, lidY = fy + 4 * S - Math.sin(lk * Math.PI) * 120 * S + (lk >= 1 ? 0 : 0);
        c.save(); c.translate(lidX, lidY); c.rotate(lk * Math.PI * 2); ell(c, 0, 0, 32 * S, 7 * S); fs(c, '#55595f', '#000', 2); c.restore();
      }
      // ----- you -----
      let px, py = fy, pr = 0, look = me, face = 0, mv = false, clip = false, show = true;
      if (!viaExit) {
        if (t < 1.35) show = false;
        else if (t < 1.75) { const k = (t - 1.35) / .4; px = vanX - 26 * S * 1.5 + (standX - vanX + 39 * S) * k; py = fy - Math.sin(k * Math.PI) * 50 * S; }
        else px = standX;
      } else {
        const mx = cx - 180 * S;
        if (t < .65) show = false;
        else if (t < 1.35) { const k = (t - .65) / .7; px = mx + (standX - mx) * k; py = fy + 90 * S * (1 - k) - Math.sin(k * Math.PI) * 200 * S; clip = k < .5; pr = clamp((k - .3) / .6, 0, 1) * 6.283; }
        else px = standX;
      }
      if (t >= T_TOSS - .1 && t < T_DIVE) { px = standX; py = fy; const ph = ((t - T_TOSS) / step) % 1; look = ph < .4 && t < T_DIVE - .3 ? Object.assign({}, me, { cheer: true }) : me; }
      if (t >= T_DIVE && t < T_DIVE + .55) { const k = (t - T_DIVE) / .55; px = standX + (pileX - standX) * k; py = fy - Math.sin(k * Math.PI) * 150 * S - (pileH * .6) * k; pr = easeOut(k) * Math.PI * .6; look = cheer; }
      if (t >= T_DIVE + .55 && t < T_POP) show = false;
      if (t >= T_POP) { const k = clamp((t - T_POP) / .3, 0, 1); px = pileX; py = fy - pileH + 6 * S + (1 - easeOut(k)) * 40 * S - (k >= 1 ? Math.abs(Math.sin((t - T_POP) * 5)) * 10 * S : 0); look = cheer; face = Math.PI / 2; }
      if (show && px != null) { c.save(); if (clip) { c.beginPath(); c.rect(-10, -10, W + 20, fy + 4 * S + 10); c.clip(); } c.translate(px, py); c.rotate(pr); drawPerson(c, look, 0, 0, t, face, K, mv); c.restore(); }
      // tossed candies
      for (let i = 0; i < n; i++) {
        const t0 = T_TOSS + i * step, k = (t - t0) / FLY; if (k < 0 || k >= 1) continue;
        const u = hsh(i, 7) * 1.4 - .7, tx = pileX + u * R * .8, ty = fy - pileH * (1 - u * u) - 6 * S;
        const x = standX + 10 * S + (tx - standX - 10 * S) * k, y = sackY + (ty - sackY) * k - Math.sin(k * Math.PI) * (90 + hsh(i, 3) * 60) * S;
        drawCandy(c, CANDY_TYPES[i % 4], x, y, 26 * S, t * 8 + i);
      }
      // splash when you dive in
      if (t > T_DIVE + .55 && t < T_DIVE + 2.2) { const e = t - T_DIVE - .55; for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (hsh(i, 11) - .5) * 2.4, v = (220 + hsh(i, 12) * 260) * S, x = pileX + Math.cos(a) * v * e, y = fy - pileH + Math.sin(a) * v * e + 600 * S * e * e; if (y > fy + 40 * S) continue; drawCandy(c, CANDY_TYPES[i % 4], x, y, 22 * S, e * 10 + i); } }
      // confetti
      if (t > T_DIVE + .6) { const e = t - T_DIVE - .6, cols = ['#ffd21f', '#ff4f8b', '#29b6f6', '#7dff8a', '#b388ff', '#fff']; for (let i = 0; i < 70; i++) { const x = (hsh(i, 21) * W + Math.sin(e * 2 + i) * 30) % W, y = -20 + ((e * (90 + hsh(i, 22) * 120) + hsh(i, 23) * H * .3) % (H * .75)); c.save(); c.translate(x, y); c.rotate(e * 4 + i); c.fillStyle = cols[i % 6]; c.fillRect(-4 * S, -2 * S, 8 * S, 4 * S); c.restore(); } }
      // speech
      if (t > 1.5 && t < T_TOSS + .4) sceneBubble(c, bx, fy - 140 * S, viaExit ? 'Through the sewers? Bold!' : 'Right on time, kid!', S);
      else if (t > T_TOSS + .6 && t < T_DIVE) sceneBubble(c, bx, fy - 140 * S, 'Keep it coming!', S);
      else if (t > T_POP + .2 && t < T_POP + 4) sceneBubble(c, bx, fy - 150 * S, fail ? 'Nice haul... but that was NOT the plan.' : praise, S, '#fff6c8');
      // title + stars
      if (t > T_POP && !fail) {
        const k = clamp((t - T_POP) / .3, 0, 1); c.save(); c.translate(cx, H * .09 + 12); c.rotate(-.06); c.scale(2.6 - 1.6 * easeOut(k), 2.6 - 1.6 * easeOut(k)); c.globalAlpha = k; ransom(c, 'HEIST COMPLETE!', fitTitle('HEIST COMPLETE!', W, 54)); c.restore();
        const labs = ['ESCAPED', 'NEVER CHASED', 'NO TATTLES'], sw = Math.min(110, W / 4.6), sy = H * .09 + 12 + fitTitle('HEIST COMPLETE!', W, 54) + 26;
        for (let i = 0; i < 3; i++) { const ts = T_STARS + .3 + i * .35; if (t < ts) continue; const q = clamp((t - ts) / .25, 0, 1), on = stars[i];
          once('star' + i, () => on ? SFX.tone(880 + i * 220, .14, 'square', .06) : SFX.tone(180, .14, 'sawtooth', .04));
          const x = cx + (i - 1) * sw, r = Math.min(26, W / 22) * (1 + (1 - easeOut(q)) * 1.5) * (on && t > ts + .3 ? 1 + Math.sin(t * 5 + i) * .04 : 1);
          c.save(); c.globalAlpha = q; drawStar(c, x, sy, r * 1.08, '#000'); drawStar(c, x, sy - 2, r, on ? '#ffd21f' : '#4a4658');
          c.font = `700 ${Math.round(clamp(W / 70, 10, 13))}px Rubik`; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#000'; c.strokeText(labs[i], x, sy + r + 14); c.fillStyle = on ? '#fff' : '#9a95aa'; c.fillText(labs[i], x, sy + r + 14); c.restore(); }
      }
      const g = c.createRadialGradient(cx, H / 2, Math.min(W, H) * .35, cx, H / 2, Math.max(W, H) * .8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }, `<div id="res"><div><span>Heist pay</span><span>+${r.win}</span></div><div><span>Candy snatched × ${G.total}</span><span>+${per}</span></div>${G.viaExit ? '<div><span>Escaped down the manhole</span><span>sneaky</span></div>' : ''}${first ? `<div><span>First clear bonus</span><span>+${r.first}</span></div>` : ''}${bonus ? `<div><span>Thief + upgrade bonus</span><span>+${bonus}</span></div>` : ''}${gold ? `<div class="gold"><span><img src="${goldIcon()}" alt="">Golden candy</span><span>+${gold}</span></div>` : ''}${cash ? `<div><span>CASH</span><span>+${money(cash)}</span></div>` : ''}<div><span>Stars</span><span class="stars">${'★'.repeat(nStars)}<i>${'★'.repeat(3 - nStars)}</i></span></div>${newBest && best[d] > 1 ? `<div class="new">NEW BEST: ${best[d]} STARS!</div>` : ''}<div class="tot"><img src="${ICON}" alt=""><span data-n="${total}">+${total.toLocaleString()}</span></div>${unlocked ? `<div class="new">${unlocked}</div>` : ''}</div>
      <div class="btns">${d < 2 ? `<button class="btn yel" id="sNext">${ICO.play}PLAY ${DIFFS[d + 1]}</button>` : (mi + 1 < MAPS.length && mapUnlocked(mi + 1) ? `<button class="btn yel" id="sNext">${ICO.play}NEXT PLACE</button>` : '')}<button class="btn" id="sMaps">${ICO.map}MAPS</button><button class="btn red" id="sShop">${ICO.shop}SPEND CANDY</button></div>`, T_STARS + 1.4);
    const nx = $('sNext'); if (nx) nx.onclick = () => { if (d < 2) callingCard(mi, d + 1); else callingCard(mi + 1, 0); };
    if (G.story != null) { storyWin(); return; }
    if (mi === MAPS.length - 1 && !SAVE.ending) { SAVE.ending = true; persist(); setTimeout(() => { if (UI.cur === 'scene') Scenes.ending(); }, 4200); }
    $('sMaps').onclick = () => { G = null; UI.go('sel'); };
    $('sShop').onclick = () => { G = null; UI.go('thieves'); };
  },
};
function wrapText(c, txt, x, y, mw, lh) { const w = txt.split(' '); let line = '', ys = y; const lines = []; for (const word of w) { const t = line ? line + ' ' + word : word; if (c.measureText(t).width > mw && line) { lines.push(line); line = word; } else line = t; } lines.push(line); lines.forEach((l, i) => c.fillText(l, x, ys + i * lh)); }
const fitTitle = (txt, W, max) => Math.min(max, W * .92 / (txt.length * .86));
function ransom(c, txt, size) {
  const fonts = ['Anton', 'Oswald', 'Archivo Black', 'Special Elite'], st = [['#fff', '#000'], ['#000', '#fff'], ['#e3001b', '#fff'], ['#ffd21f', '#000']];
  c.font = `${size}px Anton`; let widths = [...txt].map((ch, i) => { c.font = `${size}px '${fonts[i % 4]}'`; return ch === ' ' ? size * .3 : c.measureText(ch).width + size * .25; });
  const tot = widths.reduce((a, b) => a + b, 0); let x = -tot / 2;
  [...txt].forEach((ch, i) => { const w = widths[i]; if (ch !== ' ') { const [bg, fg] = st[(i * 3) % 4]; c.save(); c.translate(x + w / 2, ((i * 7) % 5 - 2) * size * .05); c.rotate(((i * 37) % 13 - 6) * .02); c.fillStyle = '#000'; c.fillRect(-w / 2 + 4, -size * .62 + 4, w, size * 1.1); c.fillStyle = bg; c.fillRect(-w / 2, -size * .62, w, size * 1.1); c.fillStyle = fg; c.font = `${size}px '${fonts[i % 4]}'`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 0, 0); c.restore(); } x += w; });
}

// ===== BOOT =====
const ICON = candyIcon('wrap', 72);
// ----- shared cutscene art: Mr. Sprinkles' hideout under his old sweet shop -----
function hideoutBG(c, W, H, t, S, fy) {
  let g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, '#1c0b22'); g.addColorStop(1, '#4a1a3c'); c.fillStyle = g; c.fillRect(0, 0, W, fy);
  for (let y = 0; y < fy; y += 20 * S) for (let x = -((y / (20 * S)) % 2) * 20 * S; x < W; x += 40 * S) { c.fillStyle = (Math.round(x / S) * 7 + Math.round(y / S)) % 3 ? '#ffffff07' : '#00000018'; c.fillRect(x + 2, y + 2, 36 * S, 16 * S); }
  // shelves of jars
  for (const sx of [W * .08, W * .74]) for (let r = 0; r < 2; r++) { const y = fy - (150 + r * 70) * S; c.fillStyle = '#5a3825'; c.fillRect(sx, y, 120 * S, 7 * S); for (let j = 0; j < 4; j++) { const jx = sx + (14 + j * 30) * S; rr(c, jx - 10 * S, y - 32 * S, 20 * S, 32 * S, 5 * S); fs(c, '#ffffff22', '#ffffff55', 1.5); drawCandy(c, CANDY_TYPES[(j + r) % 4], jx, y - 14 * S, 16 * S, j); } }
  // neon sign
  const on = t < .3 ? (Math.floor(t * 30) % 2) : 1, nx = W / 2, ny = fy - 250 * S;
  c.save(); c.font = `${Math.round(30 * S)}px 'Special Elite', Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff4f8b'; c.shadowBlur = on ? 18 : 0; c.fillStyle = on ? '#ffd1e6' : '#5a2a44'; c.fillText("SPRINKLES' SWEETS", nx, ny); c.restore();
  // string lights
  c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 10) c.lineTo(x, 26 * S + Math.sin(x / W * Math.PI * 3) * 14 * S); c.stroke();
  const lc = ['#ffd21f', '#ff4f8b', '#29b6f6', '#7dff8a', '#b388ff'];
  for (let i = 0, x = 20; x < W; x += 46 * S, i++) { const y = 26 * S + Math.sin(x / W * Math.PI * 3) * 14 * S + 8 * S, tw = .55 + .45 * Math.sin(t * 3 + i * 1.7); c.save(); c.globalAlpha = tw; c.shadowColor = lc[i % 5]; c.shadowBlur = 12; c.fillStyle = lc[i % 5]; circ(c, x, y, 5 * S); c.fill(); c.restore(); }
  // floor
  g = c.createLinearGradient(0, fy, 0, H); g.addColorStop(0, '#2a1a22'); g.addColorStop(1, '#120a10'); c.fillStyle = g; c.fillRect(0, fy, W, H - fy); c.fillStyle = '#0006'; c.fillRect(0, fy, W, 5);
  c.strokeStyle = '#ffffff08'; c.lineWidth = 2; for (let x = 0; x < W + 200; x += 70 * S) { c.beginPath(); c.moveTo(x, fy + 5); c.lineTo(x - 120 * S, H); c.stroke(); }
}
function drawPile(c, x, fy, R, h, count, t, S) {
  const g = c.createRadialGradient(x, fy - h * .6, 4, x, fy - h * .3, R * 1.1); g.addColorStop(0, '#ffe7f3'); g.addColorStop(1, '#ff8ac0');
  c.beginPath(); c.moveTo(x - R * 1.15, fy + 2); for (let i = 0; i <= 24; i++) { const u = i / 12 - 1; c.lineTo(x + u * R * 1.15, fy - h * Math.max(0, 1 - u * u) ** .8 + Math.sin(i * 2.3) * 2 * S); } c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = '#000'; c.lineWidth = 2.5; c.stroke();
  const N = Math.min(70, count);
  for (let i = 0; i < N; i++) { const u = hsh(i, 41) * 2 - 1, top = h * Math.max(0, 1 - u * u) ** .8, d = hsh(i, 42) ** 1.6; drawCandy(c, CANDY_TYPES[i % 4], x + u * R * 1.02, fy - top + d * top * .85 + 4 * S, (20 + hsh(i, 43) * 8) * S, i * 1.3); }
  for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.6, sx = x + Math.cos(a * .7 + i) * R * .6, sy = fy - h * .7 + Math.sin(a) * h * .2; c.save(); c.globalAlpha = .5 + .5 * Math.sin(a * 3); drawStar(c, sx, sy, 5 * S, '#fff'); c.restore(); }
}
function sceneBubble(c, x, y, txt, S, col = '#fff') {
  c.save(); c.font = `700 ${Math.round(clamp(13 * S, 12, 18))}px Rubik`; const w = Math.min(c.measureText(txt).width + 22, innerWidth - 16), h = Math.max(26, 30 * S); const bx = clamp(x - w / 2, 8, innerWidth - w - 8);
  rr(c, bx, y - h, w, h, 12); fs(c, col, '#000', 2.5); const tx = clamp(x, bx + 14, bx + w - 14); c.beginPath(); c.moveTo(tx - 6, y - 1); c.lineTo(tx + 6, y - 1); c.lineTo(tx, y + 10); c.closePath(); fs(c, col); c.strokeStyle = '#000'; c.beginPath(); c.moveTo(tx - 6, y); c.lineTo(tx, y + 10); c.lineTo(tx + 6, y); c.stroke();
  c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, bx + w / 2, y - h / 2, w - 14); c.restore();
}
function boot(hot) {
  loadSave(hot);
  for (const i of document.querySelectorAll('.cico')) i.src = CASH_ICON; $('hIco').src = TAKE_ICON; bakeTextures();
  FX.init(); buildLogo(); UI.wallet(); show('menu'); UI.cur = 'menu';
  window.claude?.hot?.snapshot?.(() => ({ save: SAVE, slot: SLOT }));
  requestAnimationFrame(previewLoop);
  Promise.all(['Anton', 'Oswald', "'Special Elite'"].map(f => document.fonts?.load(`20px ${f}`))).then(() => { MS.w = 0; }, () => { }); // paint the menu again once its lettering is here
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
window.KT = { mug: (...a) => mugShot(...a), PERF, rewardFor, lootTap, usePrank: () => usePrank(), camSees, alarmUp: () => alarmUp(), FOLK, person: drawPerson, item: folkItem, MUSIC, SFX, Scenes, goHide: h => goHide(h), FX, spawn: n => spawnPolice(n), solid: (x, y) => solidPx(x, y), CH: id => CHARS.find(c => c.id === id), SK: id => COPSKINS.find(s => s.id === id), get G() { return G; }, get SAVE() { return SAVE; }, start: (i, d, e) => startLevel(i, d, e), swap: () => startSwap(), swapKid: () => swapKid(), card: (i, d) => callingCard(i, d), HUD, UI, abEditor: () => abEditor(), mapCv: i => drawMapCanvas(MAPS[i], 1).cv, step: dt => update(dt), draw: () => render(), astar, story: i => { STORY_ON = i; startLevel(CHAPTERS[i].map, CHAPTERS[i].diff); UI.cur = 'game'; }, chapter: i => playChapter(i), ending: () => Scenes.ending(), mode: (id, mi, mut) => { SAVE.modes = SAVE.modes || {}; modeSave().seen[id] = true; MODE_ON = { id, mi, diff: modeDiff(mi), mut: mut || {}, round: 0 }; startLevel(mi, modeDiff(mi), 'front'); UI.cur = 'game'; }, daily: i => startDaily(i), dailyToday: () => dailyToday(), MODES };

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
Object.assign(window.KT, { SYN, RADIO, HEAT, SFX, mapPart }); // test hooks for the sound
