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
const SFX = {
  ac: null,
  init() { if (!this.ac) { try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } try { this.ac && this.ac.resume(); } catch (e) { } },
  tone(f, d, type = 'square', v = .07, slide = 0, delay = 0) {
    if (!SAVE.snd || !this.ac) return; try {
      const a = this.ac, t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.linearRampToValueAtTime(Math.max(40, f + slide), t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02);
    } catch (e) { }
  },
  noise(d, v = .08, delay = 0) { if (!SAVE.snd || !this.ac) return; try { const a = this.ac, b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length); const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; s.buffer = b; g.gain.value = v; s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + delay); } catch (e) { } },
  click() { this.tone(900, .04, 'square', .04); },
  steal() { this.noise(.08, .14); this.tone(660, .06, 'square', .06); this.tone(990, .08, 'square', .06, 0, .05); this.tone(1480, .18, 'triangle', .07, 300, .1); },
  alert() { this.tone(500, .1, 'sawtooth', .06); this.tone(760, .2, 'sawtooth', .06, 0, .09); },
  siren() { for (let i = 0; i < 6; i++) this.tone(i % 2 ? 620 : 880, .26, 'sawtooth', .035, i % 2 ? 200 : -200, i * .26); },
  rustle() { this.noise(.25, .12); },
  alarm() { this.noise(.4, .18); this.tone(300, .3, 'sawtooth', .06, -100); },
  ability() { this.tone(300, .18, 'triangle', .1, 600); },
  bark() { for (const d of [0, .2]) { this.tone(430, .09, 'sawtooth', .1, -210, d); this.noise(.07, .09, d); } },
  sniff() { for (const d of [0, .14, .28]) this.noise(.07, .05, d); },
  slip() { this.tone(700, .35, 'sine', .09, -500); },
  horn() { this.tone(233, .22, 'square', .07); this.tone(233, .3, 'square', .07, 0, .3); },
  busted() { [392, 370, 349, 311].forEach((f, i) => this.tone(f, i === 3 ? .9 : .35, 'sawtooth', .07, i === 3 ? -40 : 0, i * .38)); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, .16, 'square', .06, 0, i * .11)); },
  buy() { [660, 880, 1320].forEach((f, i) => this.tone(f, .1, 'square', .05, 0, i * .07)); },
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
      if (t > .9 && t < T_CARD) subtitle(c, V, 'SPRINKLES', 'No alarms. No witnesses. Sit down.', Math.min((t - .9) * 5, (T_CARD - t) * 5));
      if (t > T_CARD) { // the crew file, laid over the scene
        const k = easeOut(clamp((t - T_CARD) / .35, 0, 1)); cutBlack(c, W, H, .5 * k); const room = V.wide ? W * .6 : W * .92, cw = Math.min(room, H * (V.wide ? .82 : .5), 560), ch2 = cw * .66, x0 = V.cx - cw / 2, y0 = (V.wide ? H * .5 : H * .3) - ch2 / 2 + (1 - k) * 60, u = cw / 100;
        c.save(); c.globalAlpha = k; c.translate(V.cx, y0 + ch2 / 2); c.rotate(-.022); c.translate(-V.cx, -y0 - ch2 / 2); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x0 + u * 1.2, y0 + u * 1.6, cw, ch2); c.fillStyle = '#8f7c55'; c.fillRect(x0 - u * 1.6, y0 - u * 1.6, cw + u * 3.2, ch2 + u * 3.2); c.fillRect(x0 + u * 58, y0 - u * 5, u * 30, u * 5); c.fillStyle = '#cfc8b4'; c.fillRect(x0, y0, cw, ch2);
        c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#1b1a17'; c.font = `${Math.round(u * 6.4)}px Anton`; c.fillText('CREW FILE', x0 + u * 5, y0 + u * 7); c.font = `${Math.round(u * 2.6)}px 'Special Elite'`; c.textAlign = 'right'; c.fillText('KEEP OFF SITE', x0 + cw - u * 5, y0 + u * 7.4); c.fillRect(x0 + u * 5, y0 + u * 11.6, cw - u * 10, Math.max(1, u * .3));
        const pw = u * 26, ph = u * 33, px = x0 + u * 5, py = y0 + u * 15; c.fillStyle = '#e4dfd2'; c.fillRect(px - u, py - u, pw + u * 2, ph + u * 5); c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip(); c.fillStyle = '#39424b'; c.fillRect(px, py, pw, ph); filmPerson(c, 'photo', me, px + pw / 2, py + ph * 1.94, 0, Math.PI / 2, u * .97, false, { side: -1, dark: .4 }); c.restore(); c.fillStyle = '#1b1a17'; c.textAlign = 'center'; c.font = `${Math.round(u * 2.7)}px 'Special Elite'`; c.fillText(ch.name.toUpperCase(), px + pw / 2, py + ph + u * 2.2, pw);
        const lx = px + pw + u * 6, f2 = Math.max(8.5, u * 3.1); skills.forEach((sk, i) => { const ts = T_SK + i * .34; if (t < ts) return; once('sk' + i, () => SFX.tone(420, .03, 'square', .03)); const y = py + u * 3 + i * u * 7.4; c.strokeStyle = '#1b1a17'; c.lineWidth = Math.max(1, u * .32); c.strokeRect(lx, y - u * 1.7, u * 3.4, u * 3.4); c.strokeStyle = '#8c1a22'; c.lineWidth = Math.max(1.4, u * .7); c.beginPath(); c.moveTo(lx + u * .6, y); c.lineTo(lx + u * 1.5, y + u * 1.1); c.lineTo(lx + u * 4, y - u * 2.2); c.stroke(); typeLine(c, sk, lx + u * 6, y + u * .3, f2, t - ts, { col: '#1b1a17', cps: 60 }); });
        if (t > T_STAMP) { once('stamp', () => { SFX.noise(.12, .14); SFX.tone(110, .16, 'square', .06, -40); }); const q = easeOut(clamp((t - T_STAMP) / .12, 0, 1)); c.save(); c.translate(x0 + cw * .74, y0 + ch2 * .84); c.rotate(-.1); c.scale(1.5 - .5 * q, 1.5 - .5 * q); c.globalAlpha = q * .85; c.strokeStyle = c.fillStyle = '#8c1a22'; c.lineWidth = u * .7; c.strokeRect(-u * 17, -u * 4.6, u * 34, u * 9.2); c.font = `${Math.round(u * 6)}px Anton`; c.textAlign = 'center'; c.fillText('ON THE CREW', 0, u * .3, u * 31); c.restore(); }
        c.restore(); filmTitle(c, 'TRAINING COMPLETE', V.cx, Math.max(H * .065 + 26, H * .1), fitTitle('TRAINING COMPLETE', V.wide ? W * .62 : W, 46), t - T_STAMP); }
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
        typeLine(c, 'CITY AIRFIELD, 04:52', W * .05, H - Math.max(24, H * .075) - 30, Math.min(20, W / 22), t - .5); if (t > 2.4) subtitle(c, { W, H: H - (V.wide ? 0 : 64) }, V.wide ? 'GUMDROP' : '', 'Vera Crunch. You are under arrest.', Math.min((t - 2.4) * 4, (T_B - t) * 4)); vignette(c, W, H); cutBlack(c, W, H, Math.max(1 - t * 2, (t - T_B + .35) * 3));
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
  run(drawFn, ui, uiDelay) {
    FX.show(false);
    cancelAnimationFrame(this.raf); show('scene'); UI.cur = 'scene'; const cv = $('scv'), u = $('sceneUI'); u.className = ''; u.innerHTML = ui;
    let t0 = performance.now(), shown = false, skip = false; this.quiet = false;
    // tap the scene to jump straight to the results
    cv.onclick = () => { if (!shown) skip = true; };
    // the report is typed line by line, then the total counts up
    const typeIn = () => { const L = [...u.querySelectorAll('#res > *')], me = this.raf; L.forEach((e, i) => { e.style.animationDelay = i * .11 + 's'; if (i) setTimeout(() => { if (UI.cur === 'scene' && u.contains(e)) SFX.tone(380 + (i % 3) * 40, .025, 'square', .022); }, i * 110); }); void me; return L.length * 110; };
    const countUp = () => { for (const e of u.querySelectorAll('[data-n]')) { const N = +e.dataset.n, s0 = performance.now(); let lastTick = 0; const st = now => { const k = Math.min(1, (now - s0) / 900), v = Math.round(N * (1 - (1 - k) ** 3)); e.textContent = '+' + money(v); if (now - lastTick > 70 && k < 1) { lastTick = now; SFX.tone(500 + k * 300, .025, 'square', .02); } if (k < 1 && UI.cur === 'scene') requestAnimationFrame(st); else { e.textContent = '+' + money(N); e.parentNode.classList.add('done'); } }; requestAnimationFrame(st); } };
    const fr = now => { if (UI.cur === 'scene') this.raf = requestAnimationFrame(fr); if (skip) { skip = false; t0 = Math.min(t0, now - uiDelay * 1000 - 1); this.quiet = true; } let t = (now - t0) / 1000; const W = innerWidth, H = innerHeight, D = Math.min(devicePixelRatio || 1, 2); if (!(W > 2 && H > 2)) return; try { if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); } const c = cv.getContext('2d'); c.setTransform(D, 0, 0, D, 0, 0); drawFn(c, W, H, t); this.quiet = false; if (!shown && t > uiDelay) { shown = true; u.classList.add('on'); for (const e of u.querySelectorAll('[data-n]')) e.textContent = '+' + money(0); setTimeout(countUp, typeIn()); } } catch (err) { console.error(err); } };
    this.raf = requestAnimationFrame(fr);
  },
  jail() {
    const ch = G.ch, why = G.why, mi = G.mi, d = G.diff;
    const kept = Math.max(5, Math.round(G.stolen * 6 * (1 + Math.max(0, mi) * .15) * DM[d] * G.mods.reward)); SAVE.candy += kept; persist();
    const stole = G.stolen, place = G.map ? G.map.name : 'Training yard';
    const gum = G.story != null && CHAPTERS[G.story] && CHAPTERS[G.story].gum;
    const copL = gum ? GUM_LOOK : Object.assign({ skin: '#b98a62', hair: '#1d1712', hs: 'short' }, COPSKINS.find(s => s.id === pick(SAVE.eqSkins || ['classic']))?.look || COPSKINS[0].look, { torch: false });
    const quip = gum ? pick(['I said I would find you.', 'You made one mistake. I only needed one.']) : pick(['You have the right to remain silent. Use it.', 'Make yourself comfortable.', 'Nobody called for you.']);
    const line = pick(['I want a lawyer.', 'No comment.', 'You counted wrong.']);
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
      c.restore(); vignette(c, W, H); if (t > T_CELL + .2 && t < T_SHUT + .1) subtitle(c, V, gum ? 'GUMDROP' : 'OFFICER', quip, Math.min((t - T_CELL - .2) * 5, (T_SHUT + .1 - t) * 5));
      fadeTop(c, W, H * .34, (t - T_SHUT) * 3); const BS = Math.min(76, W / 7, H * .13), by = Math.max(20, H * .065) + BS * .8 + H * .012; filmTitle(c, 'BUSTED', V.cx, by, BS, t - T_SHUT); if (t > T_SHUT + .4) typeLine(c, V.wide || t < 9 ? why.replace(/!+$/, '.') : '', V.cx, by + BS * 1.15, Math.min(18, W / 24), t - T_SHUT - .4, { align: .5, plate: 'rgba(5,7,11,.7)', cps: 34 });
      if (H > 480 && t > T_LEAVE + 1.2 && t < T_LEAVE + 4.4) sayNear(c, V, 26, -56, line, Math.min((t - T_LEAVE - 1.2) * 3, (T_LEAVE + 4.4 - t) * 3));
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
    const mi = G.mi, d = G.diff, m = MAPS[mi], cl = clearsOf(m.id).slice(), first = !cl[d], r = rewardFor(mi, d);
    const per = G.total * 5, base = r.win + per + (first ? r.first : 0), bonus = Math.round(base * (G.mods.reward - 1)), gold = G.vault && G.vault.gold ? VAULT_PAY(mi) : 0, total = base + bonus + gold;
    const wasNextLocked = mi + 1 < MAPS.length && !mapUnlocked(mi + 1);
    // star rating: escaped / never chased / no tattles
    const stars = [true, G.stat.chased === 0, G.stat.tattled === 0], nStars = stars.filter(Boolean).length;
    SAVE.stars = SAVE.stars || {}; const best = (SAVE.stars[m.id] || [0, 0, 0]).slice(), newBest = nStars > best[d]; best[d] = Math.max(best[d], nStars); SAVE.stars[m.id] = best;
    const stash0 = SAVE.haul || 0; SAVE.haul = stash0 + G.total;
    if (gold) SAVE.vault = Object.assign({}, SAVE.vault, { [m.id]: true });
    cl[d] = true; SAVE.clears[m.id] = cl; SAVE.candy += total; persist();
    const unlocked = wasNextLocked && mapUnlocked(mi + 1) ? `NEW TARGET: ${MAPS[mi + 1].name.toUpperCase()}` : (d < 2 && first ? `${DIFFS[d + 1]} UNLOCKED` : '');
    const ch = G.ch, n = G.total, viaExit = !!G.viaExit, lootPaid = G.lootPaid || 0, num = fileNo(), clock = `02:${String(Math.floor(G.t / 60) % 60).padStart(2, '0')}:${String(Math.floor(G.t % 60)).padStart(2, '0')}`;
    const me = Object.assign({}, ch.look, { sack: ch.look.sack ? .9 : false, fast: true }), light = Object.assign({}, ch.look, { sack: false });
    const praise = pick(['Clean work.', 'That is how it is done.', 'Nobody saw a thing. Good.', 'Every piece. I counted twice.']);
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
      const V = stage(W, H), K = V.K, landed = clamp(Math.floor((t - T_COUNT) / step) + 1, 0, n), done = t > T_END; hideoutBG(c, V, t);
      if (landed > landedPrev) { if (!Scenes.quiet) { SFX.tone(150 + (landed % 2) * 30, .05, 'sine', .12, -50); SFX.noise(.03, .05); } landedPrev = landed; }
      act(c, V, 'boss', BOSS, 28, -2, t, Math.PI / 2 + (done ? .3 : .6), 1, false, LAMP_L); act(c, V, 'me', light, -28, -2, t, Math.PI / 2 - .55, 1, false, LAMP_R);
      c.save(); c.translate(V.cx, V.fy - 25 * K); c.scale(K, K); paintTable(c, 96, 25, 13); // everything below stands on the table: y 0 is its far edge
      duffelBag(c, -33, 9.5, 1.02, landed < n ? 1 : 0); for (let i = 0, q = lootPaid ? clamp(Math.round(lootPaid / 25) + 1, 1, 10) : 2; i < q; i++) if (t > T_CUT + .3 + i * .08) cashStack(c, 27 + (i % 3) * 6.4 - (i > 5 ? 3 : 0), 5 + Math.floor(i / 3) * 2.6, lootPaid ? 4 : 1 + i, 1);
      const per2 = n <= 4 ? 4 : n <= 8 ? Math.ceil(n / 2) : 6;
      for (let i = 0; i < n; i++) { const k = clamp((t - T_COUNT - i * step + .22) / .22, 0, 1); if (k <= 0) continue; const row = Math.floor(i / per2), tx = -14 + (i % per2) * 6.6 + (row % 2) * 2, ty = 3 + row * 3.6; if (k >= 1) { c.fillStyle = 'rgba(0,0,0,.45)'; ell(c, tx + .5, ty + 1.3, 3, .8); c.fill(); } lootPiece(c, i, -33 + (tx + 33) * k, 1 + (ty - 1) * k - Math.sin(k * Math.PI) * 9, .84); }
      if (gold && done) { softGlow(c, 6, -1, 15, [255, 200, 90], .55 + .1 * Math.sin(t * 2)); goldCandy(c, 6, -1.4, 10); } c.restore(); vignette(c, W, H);
      if (t > T_CUT + .3 && t < T_COUNT + .5) subtitle(c, V, 'SPRINKLES', viaExit ? 'Through the drains. Smart.' : 'On time. Put it on the table.', Math.min((t - T_CUT - .3) * 5, (T_COUNT + .5 - t) * 5)); else if (done && t < T_END + 4) sayNear(c, V, 0, 2, fail ? 'Good haul. Not the job I asked for.' : praise, Math.min((t - T_END) * 4, (T_END + 4 - t) * 3));
      if (t > T_COUNT && landed && !(done && t < T_END + 4)) typeLine(c, `COUNT ${landed} / ${n}`, V.cx, V.fy + K, clamp(K * 3.1, 11, 20), 9, { align: .5, col: '#d0a24a' });
      if (done && fail) fadeTop(c, W, H * .3, (t - T_END) * 3);
      if (done && !fail) { // title and the three marks
        const TS = fitTitle('HEIST COMPLETE', V.wide ? W * .6 : W, Math.min(60, H * .13)), ty = Math.max(H * .065 + TS * .8, H * .11); fadeTop(c, W, ty + TS * 2.6, (t - T_END) * 3); filmTitle(c, 'HEIST COMPLETE', V.cx, ty, TS, t - T_END);
        const labs = ['GOT OUT', 'NEVER CHASED', 'NO WITNESSES'], f = clamp(W / 74, 10.5, 14), sw = Math.min(150, (V.wide ? W * .62 : W * .94) / 3); c.save(); c.font = `700 ${f}px Oswald`; c.textBaseline = 'middle'; c.textAlign = 'left';
        for (let i = 0; i < 3; i++) { const ts = T_END + .25 + i * .2; if (t < ts) continue; const on = stars[i]; once('star' + i, () => on ? SFX.tone(660 + i * 110, .07, 'triangle', .06) : SFX.tone(150, .1, 'sine', .08)); const w = c.measureText(labs[i]).width + f * 1.9, x = V.cx + (i - 1) * sw - w / 2, y = ty + TS * .72 + f * 2; c.globalAlpha = clamp((t - ts) / .2, 0, 1); c.fillStyle = 'rgba(5,7,11,.6)'; c.fillRect(x - 7, y - f, w + 14, f * 2); plainStar(c, x + f * .7, y, f * .78, on ? '#e0ab3f' : '#4b505a'); c.fillStyle = on ? '#eceae4' : '#7f858f'; c.fillText(labs[i], x + f * 1.9, y + 1); } c.restore(); }
      if (done && V.wide) typeLine(c, `STASH TO DATE: ${(stash0 + n).toLocaleString('en-US')} PIECES`, V.cx - 58 * K, H - Math.max(24, H * .075) - 16, clamp(W / 84, 11, 15), t - T_END - .6, { col: '#8f8b80' });
      letterbox(c, W, H, V.wide ? 1 : .6); cutBlack(c, W, H, 1 - (t - T_CUT) * 4);
    }, report('HEIST REPORT', `NO. ${num}`, [['Job pay', '+' + money(r.win)], [`Candy × ${G.total}`, '+' + money(per)], lootPaid ? ['Cash and safes', '+' + money(lootPaid), 'cash'] : 0, viaExit ? ['Exit', 'Manhole'] : 0, first ? ['First clear', '+' + money(r.first)] : 0, bonus ? ['Crew bonus', '+' + money(bonus)] : 0, gold ? [`<img src="${goldIcon()}" alt="">Golden candy`, '+' + money(gold), 'gold'] : 0, ['Rating', `<span class="stars">${'★'.repeat(nStars)}<i>${'★'.repeat(3 - nStars)}</i></span>`], newBest && best[d] > 1 ? [`Best rating here: ${best[d]} of 3`, null, 'new'] : 0], `<div class="tot"><span data-n="${total}">+${money(total)}</span></div>${unlocked ? `<div class="new">${unlocked}</div>` : ''}`) + `
      <div class="btns">${d < 2 ? `<button class="btn yel" id="sNext">${ICO.play}PLAY ${DIFFS[d + 1]}</button>` : (mi + 1 < MAPS.length && mapUnlocked(mi + 1) ? `<button class="btn yel" id="sNext">${ICO.play}NEXT PLACE</button>` : '')}<button class="btn" id="sMaps">${ICO.map}MAPS</button><button class="btn red" id="sShop">${ICO.shop}SPEND CASH</button></div>`, T_END + .6);
    const nx = $('sNext'); if (nx) nx.onclick = () => { if (d < 2) callingCard(mi, d + 1); else callingCard(mi + 1, 0); };
    if (G.story != null) { storyWin(); return; }
    if (mi === MAPS.length - 1 && !SAVE.ending) { SAVE.ending = true; persist(); const h = $('res'); setTimeout(() => { if (UI.cur === 'scene' && document.contains(h)) Scenes.ending(); }, (T_END + 6) * 1000); } // time to read the report first
    $('sMaps').onclick = () => { G = null; UI.go('sel'); };
    $('sShop').onclick = () => { G = null; UI.go('thieves'); };
  },
};
// ===== BOOT =====
const ICON = candyIcon('wrap', 72);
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
