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
    $('hMap').textContent = G.map.name; $('hDiff').textContent = G.tut ? 'TUTORIAL' : G.mode ? MODE_BY[G.mode.id].name + ' · ' + DIFFS[G.diff] : DIFFS[G.diff] + ' · ' + G.map.sub;
    $('coach').classList.toggle('on', !!G.tut); $('hint').style.display = G.tut ? 'none' : ''; if (G.tut) this.coach();
    $('abName').textContent = G.ch.abil.name; drawAbIcon($('abIcon'), G.ch.abil.id); drawAbIcon($('abNoteI'), G.ch.abil.id); applyAbBtn(); applyMini(false); this.abWas = 0;
    this.hintGone = false; $('hint').style.opacity = 1; setTimeout(() => this.hideHint(), 6000);
    this.tick(0);
  },
  bump() { const e = $('hCandy'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); },
  coach() { if (!G || !G.tut) return; const s = G.tut.step, e = $('coach'); e.classList.toggle('danger', !!(G.tut.msg === TUT_VAN_HOT || (TUT_STEPS[s].danger && !G.tut.msg))); e.innerHTML = `<small>STEP ${s + 1} / ${TUT_STEPS.length}</small>${G.tut.msg || TUT_STEPS[s].say}<div class="dots">${TUT_STEPS.map((_, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div>`; e.animate([{ transform: 'translateX(-50%) scale(1.15)' }, { transform: 'translateX(-50%) scale(1)' }], 260); },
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
    if (!on) return; const n = Math.ceil(G.alertT), sub = this.bT > 0 && this.msg ? this.msg : G.vanT > 0 ? `lose the cops · van waits ${Math.ceil(G.vanT)}` : G.backupT >= 0 ? `backup in ${Math.ceil(G.backupT)}` : 'stay out of sight', key = n + sub;
    if (this.spK !== key) { this.spK = key; $('spN').textContent = n; $('spS').textContent = sub; } setSty($('spB'), 'transform', `scaleX(${Math.min(1, Math.round(G.alertT * 10) / 50)})`);
  },
  tick(dt) {
    const H = $('hud'); setSty(H, 'opacity', G.intro ? '0' : '1'); setSty(H, 'pointerEvents', G.intro ? 'none' : '');
    setTxt($('hCount'), `${G.stolen}/${G.total}`); vaultHud(); alarmHud(); prankHud();
    if (this.abWas > 0 && G.abCd <= 0 && !G.over) this.abReadyNote(); this.abWas = G.abCd;
    const cd = G.abCd / (G.ch.abil.cd * G.mods.cd); setSty($('abCd'), '--p', Math.round(cd * 100) + '%'); setTxt($('abT'), G.abCd > 0 ? Math.ceil(G.abCd) : '');
    const nh = !G.p.hidden && nearHide(); const hb = $('bHide');
    if (G.p.hidden) { setTxt(hb, 'EXIT'); setCls(hb, 'on'); } else if (nh) { setTxt(hb, 'HIDE'); setCls(hb, 'on'); } else setCls(hb, '');
    const sb = $('bSwap'); if (G.swap) { setHtm(sb, 'STOP<small>swapping</small>'); setCls(sb, 'on busy'); } else if ((!G.tut || G.tut.step >= TUT_SWAP) && swapKid()) { setHtm(sb, 'SWAP<small>outfit 5s</small>'); setCls(sb, 'on'); } else setCls(sb, '');
    const b = $('banner'), setB = h => { if (b._h !== h) { b._h = h; b.innerHTML = h; } };
    if (G.alertT > 0 && !G.over) { this.bT = Math.max(0, this.bT - dt); setCls(b, ''); this.wasSp = true; }
    else if (this.wasSp && !G.over) { this.wasSp = false; this.bT = 0; setCls(b, ''); }
    else if (this.bT > 0) { this.bT -= dt; if (this.bT <= 0) setCls(b, ''); }
    else if (G.vanT > 0 && G.hot) { setCls(b, 'on'); setSty(b, 'animation', 'none'); setB(G.tut ? '<b>LOSE THE COP!</b><small>van locked</small>' : `<b>LOSE THE COPS!</b><small>van waiting · ${Math.ceil(G.vanT)}</small>`); }
    else if (G.vanT > 0) { setCls(b, 'on yel'); setSty(b, 'animation', 'none'); setB(G.tut ? '<b>VAN IS OPEN!</b>' : `<b>VAN LEAVES IN ${Math.ceil(G.vanT)}</b>`); }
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

function drawAbIcon(cv, id) {
  const c = cv.getContext('2d'), W = cv.width; c.clearRect(0, 0, W, W); c.save(); c.translate(W / 2, W / 2); c.scale(W / 52, W / 52); c.lineJoin = c.lineCap = 'round';
  const st = (f, l = 2.5) => fs(c, f, '#000', l);
  switch (id) {
    case 'dash': for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-14 + i * 9, -12); c.lineTo(-4 + i * 9, 0); c.lineTo(-14 + i * 9, 12); c.strokeStyle = '#000'; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.stroke(); } break;
    case 'turbo': c.beginPath(); c.moveTo(4, -18); c.lineTo(-10, 2); c.lineTo(0, 2); c.lineTo(-4, 18); c.lineTo(12, -4); c.lineTo(2, -4); c.closePath(); st('#ffd21f'); break;
    case 'gum': ell(c, 0, 4, 16, 10); st('#ff7eb6'); circ(c, -5, 0, 4); c.fillStyle = '#fff9'; c.fill(); break;
    case 'peel': for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * 2.1 + .3); ell(c, 9, 0, 11, 5); st('#ffe14d', 2); c.restore(); } break;
    case 'smoke': for (const [x, y, r] of [[-9, 4, 9], [7, 4, 10], [0, -6, 10]]) { circ(c, x, y, r); st('#e0e0e0', 2); } break;
    case 'vanish': ell(c, 0, 0, 17, 10); st('#fff'); circ(c, 0, 0, 6); st('#000', 1); c.beginPath(); c.moveTo(-16, 14); c.lineTo(16, -14); c.strokeStyle = '#000'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); break;
    case 'decoy': drawPerson(c, { skin: '#fff', hair: '#fff', hs: 'short', shirt: '#fff', pants: '#fff' }, 8, 18, 0, Math.PI / 2, .9); c.globalAlpha = .6; drawPerson(c, { skin: '#ccc', hair: '#ccc', hs: 'short', shirt: '#ccc', pants: '#ccc' }, -8, 16, 0, Math.PI / 2, .8); break;
    case 'bomb': drawCandy(c, 'wrap', -6, 4, 26); drawCandy(c, 'lolly', 8, -4, 24, .4); break;
    case 'blackout': c.beginPath(); c.arc(0, 0, 15, .6, 5.7); c.arc(8, -4, 12, 5.1, 1.1, true); c.closePath(); st('#ffd21f'); break;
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
  wallet() { for (const e of document.querySelectorAll('.wv')) e.textContent = money(SAVE.candy); },
  renderSettings() {
    const tab = this.setTab || 'music', on = (v, x) => v === x ? 'yel' : '';
    const TABS = [['music', 'MUSIC'], ['sound', 'SOUND'], ['controls', 'CONTROLS'], ['gameplay', 'GAMEPLAY'], ['graphics', 'GRAPHICS']];
    const row = (title, desc, btns) => `<div class="srow"><div class="stx"><h3>${title}</h3>${desc ? `<p>${desc}</p>` : ''}</div><div class="sb">${btns}</div></div>`;
    const tick = (key, v) => `<button class="tick ${v ? 'on' : ''}" role="checkbox" aria-checked="${v}" data-tick="${key}"><i></i><span>${v ? 'ON' : 'OFF'}</span></button>`;
    const intro = SAVE.introStyle || 'plan', mini = SAVE.mini || 'medium';
    const body = {
      music: row('MUSIC', 'Sneaky and quiet, until a cop notices you.', tick('music', SAVE.music !== false))
        + row('MUSIC VOLUME', '', ['low', 'medium', 'high'].map(k => `<button class="btn ${on(SAVE.musicVol || 'medium', k)}" data-mvol="${k}">${k.toUpperCase()}</button>`).join('')),
      sound: row('SOUND EFFECTS', 'Snatches, sirens, footsteps and clicks.', tick('snd', !!SAVE.snd)),
      controls: row('ABILITY BUTTON', `Move it and change its size${SAVE.abBtn ? ' (your own layout is on)' : ''}.`, `<button class="btn yel" id="abEditGo">EDIT LAYOUT</button><button class="btn" id="abResetGo">RESET</button>`)
        + row('MINI-MAP SIZE', 'The little map in the corner. Tap it in a level to make it big.', ['small', 'medium', 'large'].map(k => `<button class="btn ${on(mini, k)}" data-mini="${k}">${k.toUpperCase()}</button>`).join('')),
      gameplay: row('LEVEL INTRO', 'How each heist starts.', [['plan', 'BLUEPRINT'], ['vs', 'FIGHTER 3-2-1'], ['walk', 'WALK-IN'], ['none', 'NONE']].map(([k, l]) => `<button class="btn ${on(intro, k)}" data-intro="${k}">${l}</button>`).join(''))
        + row('GETAWAY REPLAY', 'After you win, watch a fast replay of your route before the candy stash.', `<button class="btn ${on(SAVE.replay !== false, true)}" data-rep="1">ON</button><button class="btn ${on(SAVE.replay !== false, false)}" data-rep="0">OFF</button>`)
        + row('"ABILITY AVAILABLE" MESSAGE', 'A quick pop-up and chime when your ability is ready again.', `<button class="btn ${on(SAVE.abNote !== false, true)}" data-abn="1">ON</button><button class="btn ${on(SAVE.abNote !== false, false)}" data-abn="0">OFF</button>`),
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
    if ($('abResetGo')) $('abResetGo').onclick = () => { SAVE.abBtn = null; persist(); SFX.click(); applyAbBtn(); this.renderSettings(); toast('Ability button reset'); };
  },
  renderSaves() {
    $('slotRow').innerHTML = [1, 2, 3].map(n => {
      const s = n === SLOT ? SAVE : readSlot(n), cur = n === SLOT;
      if (!s) return `<div class="slot ${cur ? 'cur' : ''}"><h3>SAVE ${n}${cur ? ' · PLAYING' : ''}</h3><p class="empty">Empty</p><div class="sb"><button class="btn yel" data-new="${n}">NEW GAME</button></div></div>`;
      const cleared = MAPS.filter(m => { const c = s.clears?.[m.id]; return c && c.length === 3 && c.every(Boolean); }).length, diffs = MAPS.reduce((a, m) => a + (s.clears?.[m.id] || []).filter(Boolean).length, 0);
      const ch = CHARS.find(c => c.id === s.eq?.char) || CHARS[0];
      return `<div class="slot ${cur ? 'cur' : ''}"><h3>SAVE ${n}${cur ? ' · PLAYING' : ''}</h3><div class="st"><span><img src="${ICON}" alt="">${(s.candy || 0).toLocaleString()}</span><span>${cleared}/${MAPS.length} places beaten</span><span>${diffs} clears · ${(s.chars || []).length} thieves</span><span>Thief: ${ch.name}</span></div>
      <div class="sb">${cur ? '<button class="btn" disabled>CONTINUING</button>' : `<button class="btn yel" data-load="${n}">CONTINUE</button>`}<button class="btn red" data-new="${n}">NEW GAME</button></div></div>`;
    }).join('');
    for (const b of $('slotRow').querySelectorAll('[data-load]')) b.onclick = () => { this.switchSlot(+b.dataset.load, false); };
    for (const b of $('slotRow').querySelectorAll('[data-new]')) b.onclick = () => {
      const n = +b.dataset.new, has = n === SLOT || readSlot(n);
      if (has && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'TAP AGAIN TO ERASE'; setTimeout(() => { if (b.isConnected) { b.dataset.sure = ''; b.textContent = 'NEW GAME'; } }, 2500); return; }
      this.switchSlot(n, true);
    };
  },
  switchSlot(n, fresh) {
    persist();
    if (fresh) { try { localStorage.removeItem(slotKey(n)); } catch (e) { } }
    SLOT = n; SAVE = DEF_SAVE(); const s = fresh ? null : readSlot(n);
    if (s) { const d = DEF_SAVE(); SAVE = Object.assign(d, s); SAVE.up = Object.assign(d.up, s.up || {}); SAVE.eq = Object.assign(d.eq, s.eq || {}); if (s.music === undefined) SAVE.music = s.snd !== false; }
    persist(); SFX.buy(); toast(fresh ? `New game started in Save ${n}` : `Loaded Save ${n}`); this.renderSaves();
  },
  renderMaps() {
    if (!this.thumbs) this.thumbs = {};
    const thumb = (m) => this.thumbs[m.id] || (this.thumbs[m.id] = (() => { const r = drawMapCanvas(m, .55), t = document.createElement('canvas'); t.width = MW * TILE * .55; t.height = MH * TILE * .55; t.getContext('2d').drawImage(r.cv, -r.pad * TILE * .55, -r.pad * TILE * .55); return t.toDataURL('image/jpeg', .82); })());
    const rot = i => [-3.5, 2.5, -1.5, 3, -2.5, 1.5, -3, 2, -1, 3.5, -2, 1][i % 12];
    const pins = ['#e3001b', '#ffd21f', '#2e7de0', '#2bb24c'];
    const nextI = MAPS.findIndex((m, i) => mapUnlocked(i) && !clearsOf(m.id).every(Boolean));
    let h = `<button class="mcard tutc" id="tutCard" style="--r:-4deg;--pin:#2bb24c"><i class="pin"></i><div class="ph"><img src="${thumb(TUT_MAP)}" alt=""></div><h3>Training Park</h3><small>Tutorial${SAVE.tutDone ? '' : ' · +100 candy'}</small>${SAVE.tutDone ? '<b class="stamp ok">DONE</b>' : '<b class="note">START HERE</b>'}</button>`;
    h += MAPS.map((m, i) => {
      const un = mapUnlocked(i), cl = clearsOf(m.id), all = cl.every(Boolean), cur = i === nextI;
      return `<button class="mcard ${un ? '' : 'lock'} ${cur ? 'cur' : ''}" data-i="${i}" style="--r:${rot(i)}deg;--pin:${pins[i % 4]}"><i class="pin"></i><span class="mnum">#${i + 1}</span>
        <div class="ph"><img src="${thumb(m)}" alt="">${un ? '' : '<b class="tape t1">CLASSIFIED</b><b class="tape t2">CLASSIFIED</b>'}</div>
        <h3>${un ? m.name : '???'}</h3><small>${m.sub}</small>
        <div class="stars">${DIFFS.map((d, j) => `<b class="${cl[j] ? 'ok' : ''}" title="${d}">${d[0]}</b>`).join('')}</div>
        ${(SAVE.vault || {})[m.id] ? `<img class="mgold" src="${goldIcon()}" alt="Golden candy found" title="Golden candy found">` : ''}${all ? '<b class="stamp ok">CLEARED</b>' : cur ? '<b class="note">NEXT TARGET</b>' : ''}${un ? '' : `<span class="why">Beat #${i} on all 3</span>`}</button>`;
    }).join('');
    $('mapRow').innerHTML = h + '<svg id="yarn" aria-hidden="true"></svg>';
    $('tutCard').onclick = () => startTutorial();
    for (const b of $('mapRow').querySelectorAll('.mcard[data-i]')) b.onclick = () => { const i = +b.dataset.i; if (!mapUnlocked(i)) { toast('Classified! Beat the previous place on Easy, Medium and Hard.'); b.animate([{ transform: 'rotate(var(--r)) translateX(-6px)' }, { transform: 'rotate(var(--r)) translateX(6px)' }, { transform: 'rotate(var(--r))' }], 220); return; } this.openDiff(i); };
    requestAnimationFrame(() => this.drawYarn());
    const cur = $('mapRow').querySelector('.mcard.cur'); if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 450);
  },
  drawYarn() { // red string pinned from photo to photo, sagging between pins
    const row = $('mapRow'), svg = $('yarn'); if (!svg) return;
    const R = row.getBoundingClientRect(); svg.setAttribute('width', R.width); svg.setAttribute('height', row.scrollHeight); svg.style.height = row.scrollHeight + 'px';
    const pts = [...row.querySelectorAll('.pin')].map(p => { const b = p.getBoundingClientRect(); return [b.left - R.left + b.width / 2, b.top - R.top + b.height / 2]; });
    let d = '', dl = '';
    for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i], sag = 26 + Math.abs(c - a) * .06; const seg = `M${a},${b} Q${(a + c) / 2},${Math.max(b, e) + sag} ${c},${e} `; if (i <= 1 || mapUnlocked(i - 1)) d += seg; else dl += seg; }
    svg.innerHTML = `<path d="${dl}" class="y2"/><path d="${d}" class="y1"/>`;
  },
  openDiff(i) {
    SFX.click(); const m = MAPS[i], cl = clearsOf(m.id);
    $('dImg').src = this.thumbs[m.id]; $('dNum').textContent = `CASE #${String(i + 1).padStart(3, '0')}`;
    $('dName').textContent = m.name; $('dSub').textContent = `${m.sub} · ${THEMES[m.theme].guard.name}s on patrol`;
    $('dOpts').innerHTML = DIFFS.map((d, j) => { const r = rewardFor(i, j), un = diffUnlocked(i, j); return `<button class="dopt ${cl[j] ? 'done' : ''}" data-d="${j}" ${un ? '' : 'disabled'}><span>${d}${cl[j] ? ' ✓' : ''}</span>${cl[j] ? `<em class="dst">${'★'.repeat(((SAVE.stars || {})[MAPS[i].id] || [0, 0, 0])[j])}<i>${'★'.repeat(3 - (((SAVE.stars || {})[MAPS[i].id] || [0, 0, 0])[j]))}</i></em>` : ''}<small>${un ? `+${r.win} candy${cl[j] ? '' : `<br>FIRST CLEAR +${r.first}`}` : `Beat ${DIFFS[j - 1]} first`}</small></button>`; }).join('');
    for (const b of $('dOpts').querySelectorAll('.dopt')) b.onclick = () => { if (b.disabled) return; $('diffBox').classList.remove('on'); callingCard(i, +b.dataset.d); };
    $('diffBox').classList.add('on');
  },
  renderShop() {
    const tab = this.shopTab || 'thieves';
    for (const t of document.querySelectorAll('.tab')) t.classList.toggle('on', t.dataset.t === tab);
    $('shopT').textContent = { thieves: 'THIEVES', upgrades: 'UPGRADES', cry: 'CRY FX', skins: 'COP SKINS', trophies: 'TROPHY SHELF' }[tab];
    const ci = `<img src="${ICON}" alt="">`; let h = '';
    if (tab === 'trophies') h = trophyShelf();
    else if (tab === 'thieves') h = CHARS.map(c => { const own = SAVE.chars.includes(c.id), eq = SAVE.eq.char === c.id; const tc = c.tier === 'Legend' ? 'l' : c.tier === 'Pro' ? 'g' : '';
      return `<div class="item ${eq ? 'eq' : ''}"><canvas data-prev="char" data-id="${c.id}" width="320" height="240"></canvas><span class="tier ${tc}">${c.tier.toUpperCase()}</span><h4>${c.name}</h4><p>${c.passive}</p><p><span class="ab">${c.abil.name} (${c.abil.cd}s):</span> ${c.abil.desc}</p>
      <div class="row">${own ? '<span></span>' : `<span class="price">${ci}${c.cost.toLocaleString()}</span>`}<button class="btn ${eq ? 'yel' : own ? '' : 'red'}" data-buy="char" data-id="${c.id}">${eq ? 'EQUIPPED' : own ? 'EQUIP' : 'BUY'}</button></div></div>`; }).join('');
    else if (tab === 'upgrades') h = UPGRADES.map(u => { const lv = SAVE.up[u.id], max = lv >= 5, cost = UP_COST[lv];
      return `<div class="item"><canvas data-prev="up" data-id="${u.id}" width="320" height="240"></canvas><h4>${u.name}</h4><p>${u.desc}</p><div class="lv">${[0, 1, 2, 3, 4].map(i => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row">${max ? '<span>MAXED</span>' : `<span class="price">${ci}${cost.toLocaleString()}</span>`}<button class="btn ${max ? 'yel' : 'red'}" data-buy="up" data-id="${u.id}" ${max ? 'disabled' : ''}>${max ? 'MAX' : 'UPGRADE'}</button></div></div>`; }).join('');
    else if (tab === 'skins') h = `<p style="grid-column:1/-1;margin:0;font-weight:700">Equip up to 5. Every officer who shows up wears one of your equipped skins (${SAVE.eqSkins.length}/5 equipped).</p>` + COPSKINS.map(s => { const own = SAVE.skins.includes(s.id), eq = SAVE.eqSkins.includes(s.id);
      return `<div class="item ${eq ? 'eq' : ''}"><canvas data-prev="skin" data-id="${s.id}" width="320" height="240"></canvas><h4>${s.name}</h4><p>${eq ? 'On duty in your heists.' : own ? 'Owned. Equip to put them on patrol.' : 'Cosmetic police uniform.'}</p>
      <div class="row">${own ? '<span></span>' : `<span class="price">${ci}${s.cost.toLocaleString()}</span>`}<button class="btn ${eq ? 'yel' : own ? '' : 'red'}" data-buy="skin" data-id="${s.id}">${eq ? 'UNEQUIP' : own ? 'EQUIP' : 'BUY'}</button></div></div>`; }).join('');
    else h = CRY.map(f => { const own = SAVE.cry.includes(f.id), eq = SAVE.eq.cry === f.id;
      return `<div class="item ${eq ? 'eq' : ''}"><canvas data-prev="cry" data-id="${f.id}" width="320" height="240"></canvas><h4>${f.name}</h4><p>${f.desc}</p>
      <div class="row">${own ? '<span></span>' : `<span class="price">${ci}${f.cost.toLocaleString()}</span>`}<button class="btn ${eq ? 'yel' : own ? '' : 'red'}" data-buy="cry" data-id="${f.id}">${eq ? 'EQUIPPED' : own ? 'EQUIP' : 'BUY'}</button></div></div>`; }).join('');
    $('shopGrid').innerHTML = h;
    for (const b of $('shopGrid').querySelectorAll('[data-buy]')) b.onclick = () => this.buy(b.dataset.buy, b.dataset.id);
    // grey out anything you can't afford yet
    for (const b of $('shopGrid').querySelectorAll('[data-buy]')) {
      const k = b.dataset.buy, id = b.dataset.id; let cost = null;
      if (k === 'char' && !SAVE.chars.includes(id)) cost = CHARS.find(x => x.id === id).cost;
      if (k === 'cry' && !SAVE.cry.includes(id)) cost = CRY.find(x => x.id === id).cost;
      if (k === 'skin' && !SAVE.skins.includes(id)) cost = COPSKINS.find(x => x.id === id).cost;
      if (k === 'up' && SAVE.up[id] < 5) cost = UP_COST[SAVE.up[id]];
      if (cost !== null && SAVE.candy < cost) { b.classList.add('cant'); b.closest('.item').classList.add('cant'); b.title = `Need ${(cost - SAVE.candy).toLocaleString()} more candy`; }
    }
  },
  buy(kind, id) {
    if (kind === 'char') { const c = CHARS.find(x => x.id === id); if (SAVE.chars.includes(id)) { SAVE.eq.char = id; SFX.click(); } else if (SAVE.candy >= c.cost) { SAVE.candy -= c.cost; SAVE.chars.push(id); SAVE.eq.char = id; SFX.buy(); toast(`${c.name} joined the crew!`); } else return toast(`Need ${(c.cost - SAVE.candy).toLocaleString()} more candy`); }
    if (kind === 'cry') { const c = CRY.find(x => x.id === id); if (SAVE.cry.includes(id)) { SAVE.eq.cry = id; SFX.click(); } else if (SAVE.candy >= c.cost) { SAVE.candy -= c.cost; SAVE.cry.push(id); SAVE.eq.cry = id; SFX.buy(); toast(`${c.name} unlocked!`); } else return toast(`Need ${(c.cost - SAVE.candy).toLocaleString()} more candy`); }
    if (kind === 'skin') { const s = COPSKINS.find(x => x.id === id), eqs = SAVE.eqSkins;
      if (eqs.includes(id)) { if (eqs.length <= 1) return toast('Keep at least 1 skin equipped'); SAVE.eqSkins = eqs.filter(x => x !== id); SFX.click(); }
      else if (SAVE.skins.includes(id)) { if (eqs.length >= 5) return toast('Max 5 skins equipped. Unequip one first'); eqs.push(id); SFX.click(); }
      else if (SAVE.candy >= s.cost) { SAVE.candy -= s.cost; SAVE.skins.push(id); if (eqs.length < 5) eqs.push(id); SFX.buy(); toast(`${s.name} unlocked!`); }
      else return toast(`Need ${(s.cost - SAVE.candy).toLocaleString()} more candy`); }
    if (kind === 'up') { const lv = SAVE.up[id]; if (lv >= 5) return; const cost = UP_COST[lv]; if (SAVE.candy < cost) return toast(`Need ${(cost - SAVE.candy).toLocaleString()} more candy`); SAVE.candy -= cost; SAVE.up[id]++; SFX.buy(); toast('Upgraded!'); }
    persist(); this.renderShop();
  },
};
for (const b of document.querySelectorAll('.back')) b.onclick = () => UI.go('menu');
for (const t of document.querySelectorAll('.tab')) t.onclick = () => { UI.shopTab = t.dataset.t; SFX.click(); UI.renderShop(); };
$('dClose').onclick = () => $('diffBox').classList.remove('on');
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('on'), 1800); }

// shop previews animate
function previewLoop(now) {
  requestAnimationFrame(previewLoop); // schedule first: one bad frame can never stop the menu again
  try {
  if (UI.cur === 'shop') {
    const t = now / 1000;
    for (const cv of document.querySelectorAll('#shopGrid canvas')) {
      const c = cv.getContext('2d'), W = cv.width, H = cv.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
      const kind = cv.dataset.prev, id = cv.dataset.id;
      if (kind === 'char') { const ch = CHARS.find(x => x.id === id); c.save(); c.translate(W / 2, H * .86); c.fillStyle = '#0006'; drawPerson(c, ch.look, 0, 0, t, Math.PI / 2 + Math.sin(t * .8) * .9, 4.2, Math.sin(t * .8) > .6); c.restore(); }
      else if (kind === 'skin') { const s = COPSKINS.find(x => x.id === id); c.save(); c.translate(W / 2, H * .88); const tr = ['normal', 'fat', 'skinny', 'fatty'][Math.floor(t / 2) % 4]; drawPerson(c, Object.assign({ skin: '#f1c27d', hair: '#3b2416', hs: 'short', stache: true, body: tr }, s.look), 0, 0, t, Math.PI / 2 + Math.sin(t * .8) * .7, 4, false); c.restore(); c.font = '20px Anton'; c.fillStyle = '#ffd21f'; c.fillText(tr === 'fatty' ? 'DONUT LOVER' : tr.toUpperCase(), 10, 26); }
      else if (kind === 'cry') { const k = { ph: 0 }; const look = { skin: '#f1c27d', hair: '#a0522d', hs: 'pig', shirt: '#29b6f6', pants: '#3949ab', hat: 'bow', hatC: '#ff4f8b', cry: true }; c.save(); c.translate(W / 2, H * .9); c.scale(3.5, 3.5); drawCryFX(c, k, look, 0, 0, t % 6, id, 1); c.restore(); }
      else { c.save(); c.translate(W / 2, H / 2); const s = 3.2; c.scale(s, s); drawUpIcon(c, id, t); c.restore(); }
    }
  }
  if (UI.cur === 'menu') drawMenuArt(now / 1000);
  } catch (err) { console.error(err); }
}
function drawUpIcon(c, id, t) {
  c.lineJoin = c.lineCap = 'round';
  if (id === 'speed') { rr(c, -18, -2, 34, 14, 6); fs(c, '#ff3d55', OL, 2.5); rr(c, -18, 8, 36, 6, 3); fs(c, '#fff', OL, 2); for (let i = 0; i < 3; i++) { c.fillStyle = '#ffd21f'; c.fillRect(-30 - i * 4 - (t * 30 % 8), -2 + i * 5, 8, 2); } }
  else if (id === 'reach') { c.strokeStyle = OL; c.lineWidth = 7; c.beginPath(); c.moveTo(-26, 8); c.lineTo(10 + Math.sin(t * 3) * 6, -6); c.stroke(); c.strokeStyle = '#f1c27d'; c.lineWidth = 4; c.stroke(); circ(c, 12 + Math.sin(t * 3) * 6, -7, 5); fs(c, '#f1c27d', OL, 2); drawCandy(c, 'lolly', 24, -14, 22, .3); }
  else if (id === 'reward') { for (let i = 0; i < 5; i++) drawCandy(c, CANDY_TYPES[i % 4], -20 + i * 10, 8 - Math.abs(Math.sin(t * 3 + i)) * 10, 20, i); }
  else if (id === 'stealth') { c.save(); c.globalAlpha = .5 + .5 * Math.sin(t * 2); c.shadowColor = '#8e9bff'; c.shadowBlur = 8; drawPerson(c, { skin: '#c9b8a0', hair: '#1a1a2e', hs: 'short', shirt: '#2b3266', pants: '#1a1d3a', mask: '#000', hat: 'beanie', hatC: '#1a1a2e' }, 0, 18, t, Math.PI / 2, 1.2); c.restore(); c.fillStyle = 'rgba(255,236,120,.25)'; c.beginPath(); c.moveTo(-30, -20); c.lineTo(-6, -4); c.lineTo(-30, 6); c.fill(); }
  else if (id === 'hide') { for (const [a, b, r] of [[-8, 2, 11], [8, 2, 11], [0, -6, 12]]) { circ(c, a + Math.sin(t * 20) * .6, b, r); fs(c, '#2f8f3a', OL, 2); } c.strokeStyle = '#7dff8a'; c.lineWidth = 3; c.beginPath(); c.arc(0, -24, 7, -Math.PI / 2, -Math.PI / 2 + (t % 2) * Math.PI); c.stroke(); }
  else { circ(c, 0, 0, 16); fs(c, '#fff', OL, 2.5); c.strokeStyle = OL; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t * 4) * 11, Math.sin(t * 4) * 11); c.moveTo(0, 0); c.lineTo(0, -8); c.stroke(); rr(c, -4, -22, 8, 5, 2); fs(c, '#ffd21f', OL, 2); }
}

// ===== MAIN MENU =====
const LOGO = 'KID THIEF';
function buildLogo() {
  const fonts = ['Anton', 'Oswald', 'Archivo Black', 'Special Elite'], styles = [['#f3efe4', '#111'], ['#111', '#f3efe4'], ['#c8102e', '#fff'], ['#ffe66d', '#111']];
  $('logo').innerHTML = [...LOGO].map((ch, i) => { if (ch === ' ') return '<i class="sp"></i>'; const [bg, fg] = styles[(i * 3 + 1) % 4]; return `<i style="--k:${i};background:${bg};color:${fg};font-family:'${fonts[(i * 5) % 4]}';transform:rotate(${((i * 37) % 17) - 8}deg) translateY(${((i * 13) % 9) - 4}px)">${ch}</i>`; }).join('');
}
const menuItems = [...document.querySelectorAll('.mi')]; let menuSel = 0;
function setSel(i) {
  menuSel = (i + menuItems.length) % menuItems.length; menuItems.forEach((m, j) => m.classList.toggle('sel', j === menuSel));
  const m = menuItems[menuSel], d = $('mdesc'), r = m.getBoundingClientRect();
  MS.flash = performance.now() / 1000; MS.fx = r.left + r.width / 2; MS.fy = r.top + r.height / 2;
  d.innerHTML = `<b>${m.textContent}</b><span>${m.dataset.d}</span>`; d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop');
}
let wiping = false;
function wipe(fn) { if (wiping) { setTimeout(fn, 60); return; } wiping = true; const w = $('wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); setTimeout(fn, 230); setTimeout(() => { w.classList.remove('go'); wiping = false; }, 560); }
menuItems.forEach((m, i) => { m.onpointerenter = e => { if (e.pointerType === 'mouse' && menuSel !== i) { setSel(i); SFX.click(); } }; m.onfocus = () => { if (menuSel !== i) setSel(i); }; m.onclick = () => { SFX.init(); if (menuSel !== i) setSel(i); m.animate([{ filter: 'brightness(2)' }, { filter: 'none' }], 250); if (m.dataset.go === 'howto') return startTutorial(); if ((m.dataset.go === 'sel' || m.dataset.go === 'modes') && !SAVE.tutDone) return startTutorial(); UI.go(m.dataset.go); }; });
addEventListener('resize', () => { if (UI.cur === 'sel') UI.drawYarn(); });
addEventListener('keydown', e => { if (UI.cur !== 'menu' || G) return; if (e.key === 'ArrowDown') setSel(menuSel + 1); if (e.key === 'ArrowUp') setSel(menuSel - 1); if (e.key === 'Enter') menuItems[menuSel].click(); });
$('savesBtn').onclick = () => { SFX.init(); UI.go('saves'); };
$('setBtn').onclick = () => { SFX.init(); UI.go('settings'); };
const MS = { w: 0 };
function menuScene(W, H) { // precompute skyline, stars, windows for this size
  MS.w = W; MS.h = H; MS.stars = Array.from({ length: 140 }, (_, i) => [hsh(i, 1) * W, hsh(i, 2) * H * .6, hsh(i, 3) * 1.6 + .3, hsh(i, 4) * 6]);
  const layer = (n, minH, maxH, seed) => { const b = []; let x = -20; while (x < W + 40) { const w = 30 + hsh(x | 0, seed) * 70, hh = minH + hsh(x | 0, seed + 1) * (maxH - minH); const win = []; for (let wy = 10; wy < hh - 10; wy += 14) for (let wx = 6; wx < w - 8; wx += 12) if (hsh(x + wx, wy + seed) < .22) win.push([wx, wy, hsh(wx + x, wy, 9) < .1]); b.push({ x, w, h: hh, win, ant: hsh(x | 0, seed + 3) < .2 }); x += w + 2 + hsh(x | 0, seed + 2) * 8; } return b; };
  MS.far = layer(0, H * .18, H * .42, 11); MS.near = layer(0, H * .1, H * .3, 23);
  // halftone dots for the red slab, drawn once (dots grow toward the bottom-left)
  const D = Math.min(devicePixelRatio || 1, 2), ht = MS.ht || (MS.ht = document.createElement('canvas')); ht.width = Math.round(W * D); ht.height = Math.round(H * D);
  const h = ht.getContext('2d'); h.setTransform(D, 0, 0, D, 0, 0); h.fillStyle = '#2a3170';
  for (let y = 0, r = 0; y < H + 14; y += 11, r++) for (let x = (r % 2) * 5.5; x < W + 14; x += 11) { const k = Math.max(0, Math.min(1, (y / H) * .9 + (1 - x / W) * .5 - .45)); if (k > .03) { h.beginPath(); h.arc(x, y, k * 5.2, 0, 6.283); h.fill(); } }
  MS.shards = Array.from({ length: 9 }, (_, i) => ({ x: hsh(i, 31), y: hsh(i, 32), s: 10 + hsh(i, 33) * 26, v: .3 + hsh(i, 34), r: hsh(i, 35) * 6 }));
}
function drawMenuArt(t) {
  const cv = $('menuArt'), D = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  if (!(W > 2 && H > 2)) return;
  if (cv.width !== Math.round(W * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
  if (MS.w !== W || MS.h !== H) menuScene(W, H);
  const c = cv.getContext('2d'); c.setTransform(D, 0, 0, D, 0, 0);
  // night sky
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#04050b'); g.addColorStop(.55, '#0d1024'); g.addColorStop(1, '#1b1430'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (const [x, y, r, p] of MS.stars) { c.globalAlpha = .35 + .4 * Math.sin(t * 1.5 + p); c.fillStyle = '#cfd8ff'; c.fillRect(x, y, r, r); } c.globalAlpha = 1;
  // moon + halo
  const mx = W * .62, my = H * .2, mr = Math.min(W, H) * .085;
  g = c.createRadialGradient(mx, my, mr * .5, mx, my, mr * 4); g.addColorStop(0, '#fff6d655'); g.addColorStop(1, '#fff6d600'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#f4ecd0'; circ(c, mx, my, mr); c.fill(); c.fillStyle = '#d9cfae'; circ(c, mx - mr * .3, my - mr * .2, mr * .18); c.fill(); circ(c, mx + mr * .25, my + mr * .3, mr * .12); c.fill();
  // drifting clouds over the moon
  for (let i = 0; i < 4; i++) { const cx = ((t * (6 + i * 3) + i * 400) % (W + 600)) - 300, cy = H * (.12 + i * .07); c.fillStyle = `rgba(14,16,34,${.75 - i * .1})`; for (let k = 0; k < 5; k++) { ell(c, cx + k * 46, cy + Math.sin(k) * 8, 70, 18 + (k % 2) * 8); c.fill(); } }
  // police searchlights sweeping the sky
  const beams = [[W * .25, .5, 0], [W * .78, .37, 2], [W * .5, .29, 4.2]];
  for (const [bx, sp, ph] of beams) { const a = -Math.PI / 2 + Math.sin(t * sp + ph) * .55, L = H * 1.1, w = .07; c.save(); c.globalCompositeOperation = 'lighter'; g = c.createLinearGradient(bx, H, bx + Math.cos(a) * L, H + Math.sin(a) * L); g.addColorStop(0, 'rgba(255,245,200,.22)'); g.addColorStop(1, 'rgba(255,245,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(bx, H * .9); c.lineTo(bx + Math.cos(a - w) * L, H * .9 + Math.sin(a - w) * L); c.lineTo(bx + Math.cos(a + w) * L, H * .9 + Math.sin(a + w) * L); c.closePath(); c.fill(); c.restore(); }
  // distant siren glow
  const sx = W * .86, flick = Math.floor(t * 3) % 2; g = c.createRadialGradient(sx, H * .78, 4, sx, H * .78, W * .25); g.addColorStop(0, flick ? 'rgba(255,30,60,.35)' : 'rgba(40,90,255,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // skyline layers
  const city = (L, base, col, winCol, par) => { const off = (t * par) % 40; for (const b of L) { const x = b.x - off, y = base - b.h; c.fillStyle = col; c.fillRect(x, y, b.w, b.h + 400); if (b.ant) { c.fillRect(x + b.w / 2 - 1, y - 24, 2, 24); c.fillStyle = Math.sin(t * 3 + b.x) > 0 ? '#ff2a3d' : '#5a0d14'; circ(c, x + b.w / 2, y - 25, 2.4); c.fill(); c.fillStyle = col; } for (const [wx, wy, fl] of b.win) { c.fillStyle = fl && Math.sin(t * 7 + wx) > .3 ? '#3a3320' : winCol; c.fillRect(x + wx, y + wy, 5, 7); } } };
  city(MS.far, H * .86, '#0a0d1d', '#ffd26a40', 0); city(MS.near, H * .95, '#05060d', '#ffd26a99', 0);
  // fog
  for (let i = 0; i < 3; i++) { const fx = ((t * (10 + i * 6) + i * W / 3) % (W * 1.6)) - W * .3; g = c.createRadialGradient(fx, H * (.82 + i * .05), 10, fx, H * (.82 + i * .05), W * .4); g.addColorStop(0, 'rgba(120,110,170,.12)'); g.addColorStop(1, 'rgba(120,110,170,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  const port = W / H < .8;
  // ---- bold comic layer: red slab, spinning burst, halftone, shards ----
  if (!MS.last || t - MS.last > .4) MS.t0 = t; MS.last = t;
  const intro = Math.min(1, (t - MS.t0) / .45), ein = 1 - Math.pow(1 - intro, 3), slide = (1 - ein) * -W * .7;
  const tab = port && W / H > .6, slab = port ? [[0, H * .15], [W, H * .06], [W, H * .38], [0, tab ? H * .78 : H * .68]] : [[0, 0], [W * .52, 0], [W * .4, H], [0, H]];
  const path = (pts, dx) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x + dx, y) : c.moveTo(x + dx, y)); c.closePath(); };
  c.save(); c.translate(port ? 0 : 14, port ? 12 : 0); path(slab, slide); c.fillStyle = '#000'; c.fill(); c.restore(); // hard black drop shadow
  c.save(); path(slab, slide); c.fillStyle = '#0b0d1c'; c.fill(); c.clip();
  g = c.createLinearGradient(0, 0, W * .5, H); g.addColorStop(0, 'rgba(60,70,140,.35)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const bx0 = port ? W * .32 : W * .22, by0 = port ? H * (tab ? .5 : .4) : H * .55; // spinning rays behind the thief
  c.fillStyle = 'rgba(140,150,255,.05)'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = t * .12 + i * Math.PI / 8, R = Math.max(W, H) * 1.5; c.moveTo(bx0, by0); c.lineTo(bx0 + Math.cos(a) * R, by0 + Math.sin(a) * R); c.lineTo(bx0 + Math.cos(a + .1) * R, by0 + Math.sin(a + .1) * R); c.closePath(); } c.fill();
  c.globalAlpha = .55; c.drawImage(MS.ht, slide, 0, W, H); c.globalAlpha = 1;
  c.restore();
  c.save(); path(slab, slide); c.strokeStyle = '#e3001b'; c.lineWidth = 3; c.stroke(); c.restore();
  // floating black shards
  for (const sh of MS.shards) { const x = ((sh.x * W + t * 14 * sh.v) % (W + 80)) - 40, y = sh.y * H + Math.sin(t * sh.v + sh.r) * 10, a = t * sh.v * .6 + sh.r;
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -sh.s); c.lineTo(sh.s * .7, sh.s * .6); c.lineTo(-sh.s * .5, sh.s * .3); c.closePath(); c.fillStyle = '#000'; c.fill(); c.lineWidth = 2; c.strokeStyle = sh.r > 3 ? '#e3001b' : '#fff'; c.stroke(); c.restore(); }
  // speed-line flash when you pick a menu item
  if (MS.flash != null) { const ft = performance.now() / 1000 - MS.flash; if (ft < .35) { const a = 1 - ft / .35; c.save(); c.globalAlpha = a * .8; c.fillStyle = '#fff'; c.beginPath();
    for (let i = 0; i < 26; i++) { const an = i * .2417 * 6.283 + MS.flash * 7, r0 = 50 + ft * 260, r1 = r0 + 60 + hsh(i, 7) * 160, w = .02; c.moveTo(MS.fx + Math.cos(an) * r0, MS.fy + Math.sin(an) * r0); c.lineTo(MS.fx + Math.cos(an - w) * r1, MS.fy + Math.sin(an - w) * r1); c.lineTo(MS.fx + Math.cos(an + w) * r1, MS.fy + Math.sin(an + w) * r1); c.closePath(); }
    c.fill(); c.restore(); } }
  // rooftop ledge + the thief cut-out
  const S = Math.min(W, H) / (port ? 68 : 74), lx = (port ? W * .3 : W * .22) + slide, ly = port ? (tab ? H * .66 : H * .53) : H * .93;
  c.fillStyle = '#020306'; c.fillRect(0, ly, port ? W * .42 : W * .42, port ? 26 : H); c.fillStyle = '#fff'; c.fillRect(0, ly, port ? W * .42 : W * .42, 3);
  const ch = CHARS.find(x => x.id === SAVE.eq.char) || CHARS[0];
  const sil = Object.assign({}, ch.look, { skin: '#07080e', hair: '#07080e', shirt: '#07080e', pants: '#07080e', stripe: null, hatC: '#07080e', pom: '#07080e', glove: '#07080e', cape: ch.look.cape ? '#07080e' : null, sack: false, ghost: false, mask: '#07080e', vest: null, badge: false });
  c.save(); c.translate(lx, ly); c.scale(S, S); const bob = Math.sin(t * 1.6) * .4;
  // sack of candy (the only colourful thing up here)
  circ(c, -13, -9 + bob, 9); c.fillStyle = '#07080e'; c.fill(); c.strokeStyle = '#2a2d45'; c.lineWidth = .6; c.stroke();
  drawCandy(c, 'lolly', -16, -19 + bob, 10, -.4); drawCandy(c, 'wrap', -9, -17 + bob, 9, .3);
  c.restore();
  // solid silhouette: draw the thief to an offscreen canvas, then flood it dark with a blue rim light
  const oc = MS.oc || (MS.oc = document.createElement('canvas')), os = S * D, ow = Math.ceil(60 * os), ohh = Math.ceil(60 * os);
  if (oc.width !== ow) { oc.width = ow; oc.height = ohh; }
  const o = oc.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, ow, ohh); o.globalCompositeOperation = 'source-over';
  o.setTransform(os, 0, 0, os, 30 * os, 52 * os); drawPerson(o, Object.assign({}, ch.look, { sack: false, ghost: false, cry: false, noShadow: true }), 0, 0, t, Math.PI / 2 + .55, 1, false);
  o.setTransform(1, 0, 0, 1, 0, 0);
  // keep a full-colour copy, so you can see who you're playing as
  const cc = MS.cc || (MS.cc = document.createElement('canvas')); if (cc.width !== ow || cc.height !== ohh) { cc.width = ow; cc.height = ohh; }
  const k = cc.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, ow, ohh); k.drawImage(oc, 0, 0);
  k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(14,18,52,.12)'; k.fillRect(0, 0, ow, ohh); // moonlit tint
  const mg = k.createLinearGradient(ow, 0, 0, ohh); mg.addColorStop(0, 'rgba(160,180,255,.28)'); mg.addColorStop(.5, 'rgba(0,0,0,0)'); k.fillStyle = mg; k.fillRect(0, 0, ow, ohh); k.globalCompositeOperation = 'source-over';
  o.globalCompositeOperation = 'source-in';
  c.save(); c.setTransform(D, 0, 0, D, 0, 0); const px = lx - 30 * S, py = ly - 52 * S + bob * S;
  o.fillStyle = '#000'; o.fillRect(0, 0, ow, ohh); c.drawImage(oc, px + 10, py + 8, ow / D, ohh / D); // comic drop shadow
  o.fillStyle = '#fff'; o.fillRect(0, 0, ow, ohh); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.drawImage(oc, px + Math.cos(a) * 4, py + Math.sin(a) * 4, ow / D, ohh / D); } // sticker outline
  c.drawImage(cc, px, py, ow / D, ohh / D); c.restore();
  // name tag on the ledge: who you're playing as
  { const nm = ch.name.toUpperCase(), fsz = Math.max(13, Math.min(22, S * 3.4)), tx = port ? lx - 8 * S : lx + 12 * S, ty = port ? ly - 2 * S + fsz * .2 : ly - 6 * S;
    c.save(); c.font = `${fsz}px Anton, sans-serif`; const w = c.measureText(nm).width + fsz * 1.2, h = fsz * 1.75;
    c.translate(Math.max(8 + w / 2, Math.min(W - w / 2 - 8, tx)), ty); c.rotate(-.04);
    c.fillStyle = '#e3001b'; c.fillRect(-w / 2 + 5, 5, w, h); c.fillStyle = '#fff'; c.fillRect(-w / 2 - 3, -3, w + 6, h + 6); c.fillStyle = '#0b0b0f'; c.fillRect(-w / 2, 0, w, h);
    c.fillStyle = '#e3001b'; c.font = `${fsz * .55}px Anton, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText('PLAYING AS', 0, fsz * .12);
    c.fillStyle = '#fff'; c.font = `${fsz}px Anton, sans-serif`; c.fillText(nm, 0, fsz * .62); c.restore(); }
  // vignette
  g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}

function startTutorial() { SFX.init(); wipe(() => { startLevel(-1, 0); UI.cur = 'game'; }); }
// ===== CALLING CARD (intro) =====
function callingCard(i, d) {
  const m = MAPS[i], th = THEMES[m.theme];
  { const fonts = ['Anton', 'Oswald', 'Archivo Black', 'Special Elite'], st = [['#111', '#f3efe4'], ['#c8102e', '#fff'], ['#ffe66d', '#111'], ['#fff', '#111']];
    let n = 0; $('ccT').innerHTML = 'TAKE YOUR CANDY'.split(' ').map(w => `<span class="w">${[...w].map(ch => { const i = n++; return `<i style="background:${st[(i * 3 + 1) % 4][0]};color:${st[(i * 3 + 1) % 4][1]};font-family:'${fonts[(i * 5) % 4]}';transform:rotate(${((i * 37) % 15) - 7}deg)">${ch}</i>`; }).join('')}</span>`).join(''); }
  if (!UI.thumbs) UI.thumbs = {};
  $('ccImg').src = UI.thumbs[m.id] || (UI.thumbs[m.id] = (() => { const r = drawMapCanvas(m, .55), t = document.createElement('canvas'); t.width = MW * TILE * .55; t.height = MH * TILE * .55; t.getContext('2d').drawImage(r.cv, -r.pad * TILE * .55, -r.pad * TILE * .55); return t.toDataURL('image/jpeg', .82); })());
  $('ccPl').textContent = m.name;
  $('ccP').textContent = `To the sugar-hoarding kids of ${m.name}: we're taking every last sweet. Signed, Kid Thief.`;
  $('ccD').textContent = `${m.sub.toUpperCase()} · ${DIFFS[d]}`;
  $('ccG').textContent = `${th.guard.name}s patrol from the start. Police show up after your first snatch.${i >= 2 ? ' These cops predict, flank and search hiding spots.' : ''}`;
  $('ccBossT').textContent = STORY_ON != null ? 'Objective: ' + OBJ[CHAPTERS[STORY_ON].obj].txt : (STORY[i] || '');
  { const bc = $('ccBossC').getContext('2d'); bc.clearRect(0, 0, 120, 120); drawPerson(bc, BOSS, 60, 100, 0, Math.PI / 2, 2.2, false); }
  let entry = SAVE.entry || 'front'; if (!m.vents && entry === 'vent') entry = 'front';
  const opts = [['front', 'FRONT GATE', 'next to the van'], ['back', 'BACK ALLEY', 'by the manhole'], ['vent', 'VENT', 'pop out sneaky']];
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
    const per = G.total * 5, base = r.win + per + (first ? r.first : 0), bonus = Math.round(base * (G.mods.reward - 1)), gold = G.vault && G.vault.gold ? VAULT_PAY(mi) : 0, total = base + bonus + gold;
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
    }, `<div id="res"><div><span>Heist pay</span><span>+${r.win}</span></div><div><span>Candy snatched × ${G.total}</span><span>+${per}</span></div>${G.viaExit ? '<div><span>Escaped down the manhole</span><span>sneaky</span></div>' : ''}${first ? `<div><span>First clear bonus</span><span>+${r.first}</span></div>` : ''}${bonus ? `<div><span>Thief + upgrade bonus</span><span>+${bonus}</span></div>` : ''}${gold ? `<div class="gold"><span><img src="${goldIcon()}" alt="">Golden candy</span><span>+${gold}</span></div>` : ''}<div><span>Stars</span><span class="stars">${'★'.repeat(nStars)}<i>${'★'.repeat(3 - nStars)}</i></span></div>${newBest && best[d] > 1 ? `<div class="new">NEW BEST: ${best[d]} STARS!</div>` : ''}<div class="tot"><img src="${ICON}" alt=""><span data-n="${total}">+${total.toLocaleString()}</span></div>${unlocked ? `<div class="new">${unlocked}</div>` : ''}</div>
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
  for (const i of document.querySelectorAll('.cico')) i.src = ICON; $('hIco').src = ICON;
  FX.init(); buildLogo(); UI.wallet(); show('menu'); UI.cur = 'menu';
  window.claude?.hot?.snapshot?.(() => ({ save: SAVE, slot: SLOT }));
  requestAnimationFrame(previewLoop);
  document.fonts?.ready?.then(() => { buildLogo(); });
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
window.KT = { PERF, usePrank: () => usePrank(), camSees, alarmUp: () => alarmUp(), FOLK, person: drawPerson, item: folkItem, MUSIC, SFX, Scenes, goHide: h => goHide(h), FX, spawn: n => spawnPolice(n), solid: (x, y) => solidPx(x, y), CH: id => CHARS.find(c => c.id === id), SK: id => COPSKINS.find(s => s.id === id), get G() { return G; }, get SAVE() { return SAVE; }, start: (i, d, e) => startLevel(i, d, e), swap: () => startSwap(), swapKid: () => swapKid(), card: (i, d) => callingCard(i, d), HUD, UI, abEditor: () => abEditor(), mapCv: i => drawMapCanvas(MAPS[i], 1).cv, step: dt => update(dt), draw: () => render(), astar, story: i => { STORY_ON = i; startLevel(CHAPTERS[i].map, CHAPTERS[i].diff); UI.cur = 'game'; }, chapter: i => playChapter(i), ending: () => Scenes.ending(), mode: (id, mi, mut) => { SAVE.modes = SAVE.modes || {}; modeSave().seen[id] = true; MODE_ON = { id, mi, diff: modeDiff(mi), mut: mut || {}, round: 0 }; startLevel(mi, modeDiff(mi), 'front'); UI.cur = 'game'; }, daily: i => startDaily(i), dailyToday: () => dailyToday(), MODES };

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
