// ===== SAVE =====
const ICO = {retry: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>', map: '<svg viewBox="0 0 24 24"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>', home: '<svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>', play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>', shop: '<svg viewBox="0 0 24 24"><path d="M4 8h16l-1.5 12h-13z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>'};
const SKEY = 'kidthief_save_v1';
let SLOT = 1; try { SLOT = +localStorage.getItem('kidthief_slot') || 1; } catch (e) { }
const slotKey = n => n === 1 ? SKEY : SKEY + '_slot' + n;
function readSlot(n) { try { return JSON.parse(localStorage.getItem(slotKey(n)) || 'null'); } catch (e) { return null; } }
const DEF_SAVE = () => ({ candy: 0, chars: ['sam'], cry: ['classic'], eq: { char: 'sam', cry: 'classic' }, up: { speed: 0, reach: 0, reward: 0, stealth: 0, hide: 0, cd: 0 }, clears: {}, snd: true, skins: ['classic'], eqSkins: ['classic'], introStyle: 'plan', fx: false, abBtn: null, abNote: true, shadows: 'low' });
let SAVE = DEF_SAVE();
function loadSave(hot) {
  if (hot && hot.slot) SLOT = hot.slot;
  let s = readSlot(SLOT);
  if (!s && hot && hot.save && (hot.slot || 1) === SLOT) s = hot.save;
  SAVE = DEF_SAVE();
  if (s) { const d = DEF_SAVE(); SAVE = Object.assign(d, s); SAVE.up = Object.assign(d.up, s.up || {}); SAVE.eq = Object.assign(d.eq, s.eq || {}); }
  if (!SAVE.introPicked) SAVE.introStyle = 'plan';
  if (!SAVE.fxPicked) SAVE.fx = false;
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
  slip() { this.tone(700, .35, 'sine', .09, -500); },
  horn() { this.tone(233, .22, 'square', .07); this.tone(233, .3, 'square', .07, 0, .3); },
  busted() { [392, 370, 349, 311].forEach((f, i) => this.tone(f, i === 3 ? .9 : .35, 'sawtooth', .07, i === 3 ? -40 : 0, i * .38)); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, .16, 'square', .06, 0, i * .11)); },
  buy() { [660, 880, 1320].forEach((f, i) => this.tone(f, .1, 'square', .05, 0, i * .07)); },
};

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
const HUD = {
  paused: false, bT: 0, hintGone: false,
  start() {
    show(null); $('hud').classList.add('on'); this.paused = false; running = true; this.bT = 0; $('banner').className = '';
    $('hMap').textContent = G.map.name; $('hDiff').textContent = G.tut ? 'TUTORIAL' : DIFFS[G.diff] + ' · ' + G.map.sub;
    $('coach').classList.toggle('on', !!G.tut); $('hint').style.display = G.tut ? 'none' : ''; if (G.tut) this.coach();
    $('abName').textContent = G.ch.abil.name; drawAbIcon($('abIcon'), G.ch.abil.id); drawAbIcon($('abNoteI'), G.ch.abil.id); applyAbBtn(); this.abWas = 0;
    this.hintGone = false; $('hint').style.opacity = 1; setTimeout(() => this.hideHint(), 6000);
    this.tick(0);
  },
  bump() { const e = $('hCandy'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); },
  coach() { if (!G || !G.tut) return; const s = G.tut.step, e = $('coach'); e.classList.toggle('danger', !!(G.tut.msg === TUT_VAN_HOT || (TUT_STEPS[s].danger && !G.tut.msg))); e.innerHTML = `<small>STEP ${s + 1} / ${TUT_STEPS.length}</small>${G.tut.msg || TUT_STEPS[s].say}<div class="dots">${TUT_STEPS.map((_, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div>`; e.animate([{ transform: 'translateX(-50%) scale(1.15)' }, { transform: 'translateX(-50%) scale(1)' }], 260); },
  abReadyNote() {
    if (SAVE.abNote === false) return;
    const b = $('bAbil'); b.classList.remove('ready'); void b.offsetWidth; b.classList.add('ready');
    const n = $('abNote'); n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); SFX.tone(660, .08, 'triangle', .06); setTimeout(() => SFX.tone(990, .12, 'triangle', .06), 80);
  },
  hideHint() { if (this.hintGone) return; this.hintGone = true; $('hint').style.opacity = 0; },
  banner(txt, dur = 2, yel = false) { const b = $('banner'); b.textContent = txt; b.className = 'on' + (yel ? ' yel' : ''); this.bT = dur; },
  tick(dt) {
    $('hud').style.opacity = G.intro ? 0 : 1; $('hud').style.pointerEvents = G.intro ? 'none' : '';
    $('hCount').textContent = `${G.stolen}/${G.total}`;
    if (this.abWas > 0 && G.abCd <= 0 && !G.over) this.abReadyNote(); this.abWas = G.abCd;
    const cd = G.abCd / (G.ch.abil.cd * G.mods.cd); $('abCd').style.setProperty('--p', (cd * 100) + '%'); $('abT').textContent = G.abCd > 0 ? Math.ceil(G.abCd) : '';
    const nh = !G.p.hidden && nearHide(); const hb = $('bHide');
    if (G.p.hidden) { hb.textContent = 'EXIT'; hb.classList.add('on'); } else if (nh) { hb.textContent = 'HIDE'; hb.classList.add('on'); } else hb.classList.remove('on');
    const sb = $('bSwap'); if (G.swap) { sb.innerHTML = 'STOP<small>swapping</small>'; sb.className = 'on busy'; } else if (!G.tut && swapKid()) { sb.innerHTML = 'SWAP<small>outfit 5s</small>'; sb.className = 'on'; } else sb.className = '';
    const b = $('banner');
    if (this.bT > 0) { this.bT -= dt; if (this.bT <= 0) b.className = ''; }
    else if (G.vanT > 0 && G.hot) { b.className = 'on'; b.style.animation = 'none'; b.textContent = G.tut ? 'LOSE THE COP! VAN LOCKED' : `LOSE THE COPS! VAN WAITING (${Math.ceil(G.vanT)})`; }
    else if (G.vanT > 0) { b.className = 'on yel'; b.style.animation = 'none'; b.textContent = G.tut ? 'VAN IS OPEN!' : `VAN LEAVES IN ${Math.ceil(G.vanT)}`; }
    else if (G.backupT >= 0) { b.className = 'on'; b.style.animation = 'none'; b.textContent = `BACKUP IN ${Math.ceil(G.backupT)}`; }
    else if (G.alertT > 0) { b.className = 'on'; b.style.animation = 'none'; b.textContent = `SPOTTED ${Math.ceil(G.alertT)}`; }
    else b.className = '';
    if (this.bT > 0) b.style.animation = '';
  },
  pause() { if (!G || G.over) return; this.paused = true; $('pause').classList.add('on'); },
  resume() { this.paused = false; $('pause').classList.remove('on'); last = performance.now(); },
  stop() { running = false; $('hud').classList.remove('on'); },
};
$('hPause').onclick = () => HUD.pause();
$('bAbil').onclick = () => { SFX.init(); useAbility(); };
$('bSwap').onclick = () => { if (!G) return; if (G.swap) G.swap = null; else startSwap(); };
$('bHide').onclick = () => { if (!G) return; if (G.p.hidden) exitHide(); else goHide(nearHide()); };
$('pRes').onclick = () => HUD.resume();
$('pRe').onclick = () => { HUD.resume(); HUD.stop(); startLevel(G.mi, G.diff); };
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
    if (id === 'sel' || id === 'menu') STORY_ON = null;
    if (id === 'story') renderStory();
    if (id === 'sel') this.renderMaps(); if (id === 'shop') this.renderShop(); this.wallet();
  },
  wallet() { for (const e of document.querySelectorAll('.wv')) e.textContent = SAVE.candy.toLocaleString(); },
  renderSettings() {
    const cur = SAVE.introStyle || 'plan';
    $('setBody').innerHTML = `<div class="slot"><h3>LEVEL INTRO</h3><p class="st" style="margin:0 0 6px">How each heist starts.</p><div class="sb">
      <button class="btn ${cur === 'plan' ? 'yel' : ''}" data-intro="plan">BLUEPRINT</button><button class="btn ${cur === 'vs' ? 'yel' : ''}" data-intro="vs">FIGHTER 3-2-1</button><button class="btn ${cur === 'walk' ? 'yel' : ''}" data-intro="walk">WALK-IN</button><button class="btn ${cur === 'none' ? 'yel' : ''}" data-intro="none">NONE</button></div></div>
      <div class="slot"><h3>GRAPHICS</h3><p class="st" style="margin:0 0 6px">${FX.ok ? 'Shaders add dynamic coloured lighting, glow and shadows. Built to run smoothly on tablets.' : 'Shaders are not supported on this device.'}</p><div class="sb"><button class="btn ${FX.ok && SAVE.fx !== false ? 'yel' : ''}" data-fx="1" ${FX.ok ? '' : 'disabled'}>SHADERS ON</button><button class="btn ${!FX.ok || SAVE.fx === false ? 'yel' : ''}" data-fx="0">SHADERS OFF</button></div></div>
      <div class="slot"><h3>SHADOWS</h3><p class="st" style="margin:0 0 6px">Only matters with shaders on. Lower shadows run smoother; the lighting stays the same.</p><div class="sb">${['high', 'low', 'off'].map(k => `<button class="btn ${(SAVE.shadows || 'low') === k ? 'yel' : ''}" data-shq="${k}">${k.toUpperCase()}</button>`).join('')}</div></div>
      <div class="slot"><h3>ABILITY BUTTON</h3><p class="st" style="margin:0 0 6px">Move it and change its size${SAVE.abBtn ? ' (custom layout on)' : ''}.</p><div class="sb"><button class="btn yel" id="abEditGo">EDIT LAYOUT</button><button class="btn" id="abResetGo">RESET</button></div>
</div>
      <div class="slot"><h3>"ABILITY AVAILABLE" MESSAGE</h3><p class="st" style="margin:0 0 6px">A pop-up at the top of the screen for 1 second (with a little chime) when your ability recharges.</p><div class="sb"><button class="btn ${SAVE.abNote !== false ? 'yel' : ''}" data-abn="1">ON</button><button class="btn ${SAVE.abNote === false ? 'yel' : ''}" data-abn="0">OFF</button></div></div>
      <div class="slot"><h3>SOUND</h3><div class="sb"><button class="btn ${SAVE.snd ? 'yel' : ''}" data-snd="1">ON</button><button class="btn ${SAVE.snd ? '' : 'yel'}" data-snd="0">OFF</button></div></div>`;
    for (const b of $('setBody').querySelectorAll('[data-intro]')) b.onclick = () => { SAVE.introStyle = b.dataset.intro; SAVE.introPicked = true; persist(); SFX.click(); this.renderSettings(); };
    for (const b of $('setBody').querySelectorAll('[data-fx]')) b.onclick = () => { if (b.disabled) return; SAVE.fx = b.dataset.fx === '1'; SAVE.fxPicked = true; persist(); SFX.click(); this.renderSettings(); };
    for (const b of $('setBody').querySelectorAll('[data-shq]')) b.onclick = () => { SAVE.shadows = b.dataset.shq; persist(); SFX.click(); this.renderSettings(); };
    for (const b of $('setBody').querySelectorAll('[data-abn]')) b.onclick = () => { SAVE.abNote = b.dataset.abn === '1'; persist(); SFX.click(); this.renderSettings(); };
    $('abEditGo').onclick = () => { SFX.click(); abEditor(); };
    $('abResetGo').onclick = () => { SAVE.abBtn = null; persist(); SFX.click(); applyAbBtn(); this.renderSettings(); toast('Ability button reset'); };
    for (const b of $('setBody').querySelectorAll('[data-snd]')) b.onclick = () => { SAVE.snd = b.dataset.snd === '1'; $('mute').textContent = SAVE.snd ? 'SOUND' : 'MUTED'; persist(); SFX.init(); SFX.click(); this.renderSettings(); };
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
    if (s) { const d = DEF_SAVE(); SAVE = Object.assign(d, s); SAVE.up = Object.assign(d.up, s.up || {}); SAVE.eq = Object.assign(d.eq, s.eq || {}); }
    persist(); SFX.buy(); toast(fresh ? `New game started in Save ${n}` : `Loaded Save ${n}`); $('mute').textContent = SAVE.snd ? 'SOUND' : 'MUTED'; this.renderSaves();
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
        ${all ? '<b class="stamp ok">CLEARED</b>' : cur ? '<b class="note">NEXT TARGET</b>' : ''}${un ? '' : `<span class="why">Beat #${i} on all 3</span>`}</button>`;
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
    $('dOpts').innerHTML = DIFFS.map((d, j) => { const r = rewardFor(i, j), un = diffUnlocked(i, j); return `<button class="dopt ${cl[j] ? 'done' : ''}" data-d="${j}" ${un ? '' : 'disabled'}><span>${d}${cl[j] ? ' ✓' : ''}</span><small>${un ? `+${r.win} candy${cl[j] ? '' : `<br>FIRST CLEAR +${r.first}`}` : `Beat ${DIFFS[j - 1]} first`}</small></button>`; }).join('');
    for (const b of $('dOpts').querySelectorAll('.dopt')) b.onclick = () => { if (b.disabled) return; $('diffBox').classList.remove('on'); callingCard(i, +b.dataset.d); };
    $('diffBox').classList.add('on');
  },
  renderShop() {
    const tab = this.shopTab || 'thieves';
    for (const t of document.querySelectorAll('.tab')) t.classList.toggle('on', t.dataset.t === tab);
    $('shopT').textContent = { thieves: 'THIEVES', upgrades: 'UPGRADES', cry: 'CRY FX', skins: 'COP SKINS' }[tab];
    const ci = `<img src="${ICON}" alt="">`; let h = '';
    if (tab === 'thieves') h = CHARS.map(c => { const own = SAVE.chars.includes(c.id), eq = SAVE.eq.char === c.id; const tc = c.tier === 'Legend' ? 'l' : c.tier === 'Pro' ? 'g' : '';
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
      else if (kind === 'skin') { const s = COPSKINS.find(x => x.id === id); c.save(); c.translate(W / 2, H * .88); const tr = ['normal', 'fat', 'skinny', 'fatty'][Math.floor(t / 2) % 4]; drawPerson(c, Object.assign({ skin: '#f1c27d', hair: '#3b2416', hs: 'short', stache: true, body: tr }, s.look), 0, 0, t, Math.PI / 2 + Math.sin(t * .8) * .7, 4, false); c.restore(); c.font = '20px Bangers'; c.fillStyle = '#ffd21f'; c.fillText(tr === 'fatty' ? 'DONUT LOVER' : tr.toUpperCase(), 10, 26); }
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
  const fonts = ['Anton', 'Bangers', 'Archivo Black', 'Permanent Marker'], styles = [['#f3efe4', '#111'], ['#111', '#f3efe4'], ['#c8102e', '#fff'], ['#ffe66d', '#111']];
  $('logo').innerHTML = [...LOGO].map((ch, i) => { if (ch === ' ') return '<i class="sp"></i>'; const [bg, fg] = styles[(i * 3 + 1) % 4]; return `<i style="background:${bg};color:${fg};font-family:'${fonts[(i * 5) % 4]}';transform:rotate(${((i * 37) % 17) - 8}deg) translateY(${((i * 13) % 9) - 4}px)">${ch}</i>`; }).join('');
}
const menuItems = [...document.querySelectorAll('.mi')]; let menuSel = 0;
function setSel(i) { menuSel = (i + menuItems.length) % menuItems.length; menuItems.forEach((m, j) => m.classList.toggle('sel', j === menuSel)); const d = $('mdesc'); d.style.opacity = 0; setTimeout(() => { d.textContent = menuItems[menuSel].dataset.d; d.style.opacity = 1; }, 90); }
let wiping = false;
function wipe(fn) { if (wiping) { setTimeout(fn, 60); return; } wiping = true; const w = $('wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); setTimeout(fn, 230); setTimeout(() => { w.classList.remove('go'); wiping = false; }, 560); }
menuItems.forEach((m, i) => { m.onpointerenter = e => { if (e.pointerType === 'mouse' && menuSel !== i) { setSel(i); SFX.click(); } }; m.onfocus = () => { if (menuSel !== i) setSel(i); }; m.onclick = () => { SFX.init(); if (menuSel !== i) setSel(i); m.animate([{ filter: 'brightness(2)' }, { filter: 'none' }], 250); if (m.dataset.go === 'howto') return startTutorial(); if (m.dataset.go === 'sel' && !SAVE.tutDone) return startTutorial(); UI.go(m.dataset.go); }; });
addEventListener('resize', () => { if (UI.cur === 'sel') UI.drawYarn(); });
addEventListener('keydown', e => { if (UI.cur !== 'menu' || G) return; if (e.key === 'ArrowDown') setSel(menuSel + 1); if (e.key === 'ArrowUp') setSel(menuSel - 1); if (e.key === 'Enter') menuItems[menuSel].click(); });
$('savesBtn').onclick = () => { SFX.init(); UI.go('saves'); };
$('setBtn').onclick = () => { SFX.init(); UI.go('settings'); };
$('mute').onclick = () => { SAVE.snd = !SAVE.snd; $('mute').textContent = SAVE.snd ? 'SOUND' : 'MUTED'; SFX.init(); persist(); };
const MS = { w: 0 };
function menuScene(W, H) { // precompute skyline, stars, windows for this size
  MS.w = W; MS.h = H; MS.stars = Array.from({ length: 140 }, (_, i) => [hsh(i, 1) * W, hsh(i, 2) * H * .6, hsh(i, 3) * 1.6 + .3, hsh(i, 4) * 6]);
  const layer = (n, minH, maxH, seed) => { const b = []; let x = -20; while (x < W + 40) { const w = 30 + hsh(x | 0, seed) * 70, hh = minH + hsh(x | 0, seed + 1) * (maxH - minH); const win = []; for (let wy = 10; wy < hh - 10; wy += 14) for (let wx = 6; wx < w - 8; wx += 12) if (hsh(x + wx, wy + seed) < .22) win.push([wx, wy, hsh(wx + x, wy, 9) < .1]); b.push({ x, w, h: hh, win, ant: hsh(x | 0, seed + 3) < .2 }); x += w + 2 + hsh(x | 0, seed + 2) * 8; } return b; };
  MS.far = layer(0, H * .18, H * .42, 11); MS.near = layer(0, H * .1, H * .3, 23);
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
  // rooftop ledge + the thief silhouette
  const port = W / H < .8, S = Math.min(W, H) / (port ? 80 : 85), lx = port ? W * .34 : W * .26, ly = port ? H * .5 : H * .9;
  c.fillStyle = '#020306'; c.fillRect(0, ly, port ? W * .42 : W * .5, port ? 26 : H); c.fillStyle = '#11131f'; c.fillRect(0, ly, port ? W * .42 : W * .5, 3);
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
  o.setTransform(os, 0, 0, os, 30 * os, 52 * os); drawPerson(o, Object.assign({}, ch.look, { sack: false, ghost: false, cry: false }), 0, 0, t, Math.PI / 2 + .55, 1, false);
  o.setTransform(1, 0, 0, 1, 0, 0);
  // keep a full-colour copy, so you can see who you're playing as
  const cc = MS.cc || (MS.cc = document.createElement('canvas')); if (cc.width !== ow || cc.height !== ohh) { cc.width = ow; cc.height = ohh; }
  const k = cc.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, ow, ohh); k.drawImage(oc, 0, 0);
  k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(14,18,52,.32)'; k.fillRect(0, 0, ow, ohh); // moonlit tint
  const mg = k.createLinearGradient(ow, 0, 0, ohh); mg.addColorStop(0, 'rgba(160,180,255,.28)'); mg.addColorStop(.5, 'rgba(0,0,0,0)'); k.fillStyle = mg; k.fillRect(0, 0, ow, ohh); k.globalCompositeOperation = 'source-over';
  o.globalCompositeOperation = 'source-in';
  c.save(); c.setTransform(D, 0, 0, D, 0, 0); const px = lx - 30 * S, py = ly - 52 * S + bob * S;
  o.fillStyle = '#7d8aff'; o.fillRect(0, 0, ow, ohh); c.globalAlpha = .85; c.drawImage(oc, px + 1.6, py - 1.6, ow / D, ohh / D);
  c.globalAlpha = 1; c.drawImage(cc, px, py, ow / D, ohh / D); c.restore();
  // name tag on the ledge: who you're playing as
  { const nm = ch.name.toUpperCase(), fsz = Math.max(13, Math.min(22, S * 3.4)), tx = port ? lx - 8 * S : lx + 30 * S, ty = port ? ly - 2 * S + fsz * .2 : ly - 26 * S;
    c.save(); c.font = `${fsz}px Bangers, Anton, sans-serif`; const w = c.measureText(nm).width + fsz * 1.2, h = fsz * 1.75;
    c.translate(Math.max(8 + w / 2, Math.min(W - w / 2 - 8, tx)), ty); c.rotate(-.04);
    c.fillStyle = '#000'; c.fillRect(-w / 2 + 4, 4, w, h); c.fillStyle = '#ffd21f'; c.fillRect(-w / 2, 0, w, h);
    c.fillStyle = '#c8102e'; c.font = `${fsz * .55}px Bangers, Anton, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText('PLAYING AS', 0, fsz * .12);
    c.fillStyle = '#111'; c.font = `${fsz}px Bangers, Anton, sans-serif`; c.fillText(nm, 0, fsz * .62);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-fsz * .9, -fsz * .3, fsz * 1.8, fsz * .5); c.restore(); }
  // vignette
  g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.65)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}

function startTutorial() { SFX.init(); wipe(() => { startLevel(-1, 0); UI.cur = 'game'; }); }
// ===== CALLING CARD (intro) =====
function callingCard(i, d) {
  const m = MAPS[i], th = THEMES[m.theme];
  { const fonts = ['Anton', 'Bangers', 'Archivo Black', 'Permanent Marker'], st = [['#111', '#f3efe4'], ['#c8102e', '#fff'], ['#ffe66d', '#111'], ['#fff', '#111']];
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
  "Kid. The Candy Council locked up every sweet in this city. We start small: swipe the playground stash and show me what you've got.",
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
const ENDING = "The Council's plane never left. Every candy in the city is back on the streets, a little sticky, a little stolen. The Council? Busy explaining why their jet was full of lollipops. As for me... call me when you get bored, kid. There's always another city with a sweet tooth.";

// ===== CUTSCENES =====
const Scenes = {
  raf: 0,
  tutDone() {
    const first = !SAVE.tutDone, give = first ? 100 : 0; SAVE.tutDone = true; SAVE.candy += give; persist();
    const ch = G.ch;
    this.run((c, W, H, t) => {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a0b3d'); g.addColorStop(1, '#e3001b'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const S = Math.min(W / 500, H / 520); drawPerson(c, ch.look, W / 2, H * .55 + Math.abs(Math.sin(t * 5)) * -12 * S, t, Math.PI / 2, 5 * S, false);
      for (let i = 0; i < 8; i++) drawCandy(c, CANDY_TYPES[i % 4], W / 2 + Math.cos(t + i * .8) * 140 * S, H * .4 + Math.sin(t * 1.3 + i) * 60 * S, 34 * S, t + i);
      const k = clamp(t / .4, 0, 1); c.save(); c.translate(W / 2, H * .14 + 10); c.rotate(-.06); c.scale(2 - easeOut(k), 2 - easeOut(k)); c.globalAlpha = k; ransom(c, 'YOU GOT THIS!', Math.min(52, W / 11)); c.restore();
    }, `<div id="res"><div><span>Tutorial complete</span><span>${give ? '+' + give : 'done'}</span></div><div class="tot"><img src="${ICON}" alt="">${give ? '+' + give : 'Ready to heist'}</div></div><div class="btns"><button class="btn yel" id="sGo">${ICO.play}START HEIST</button><button class="btn" id="sAgain">${ICO.retry}REPLAY TUTORIAL</button><button class="btn red" id="sMenu">${ICO.home}MENU</button></div>`, 1);
    $('sGo').onclick = () => UI.go('sel'); $('sMenu').onclick = () => UI.go('menu'); $('sAgain').onclick = () => startTutorial();
  },
  ending() {
    this.run((c, W, H, t) => {
      c.fillStyle = '#05060d'; c.fillRect(0, 0, W, H); const S = Math.min(W / 600, H / 560);
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${.3 + .5 * hsh(i, 3)})`; c.fillRect(hsh(i, 1) * W, hsh(i, 2) * H * .6, 2, 2); }
      c.fillStyle = '#fff8'; circ(c, W * .8, H * .18, 40 * S); c.fill();
      for (let i = 0; i < 14; i++) drawCandy(c, CANDY_TYPES[i % 4], (hsh(i, 5) * W + t * 30 * (1 + hsh(i, 6))) % W, ((t * 60 * (.6 + hsh(i, 7)) + hsh(i, 8) * H) % (H + 60)) - 30, 26 * S, t + i);
      drawPerson(c, BOSS, W * .38, H * .62, t, Math.PI / 2, 4.2 * S, false); drawPerson(c, G && G.ch ? G.ch.look : CHARS[0].look, W * .62, H * .64 + Math.abs(Math.sin(t * 4)) * -8 * S, t, Math.PI / 2, 3.6 * S, false);
      const k = clamp(t / .5, 0, 1); c.save(); c.translate(W / 2, H * .12 + 10); c.rotate(-.05); c.globalAlpha = k; ransom(c, 'THE END?', Math.min(56, W / 10)); c.restore();
    }, `<div id="res" style="max-width:520px"><div style="display:block;font:600 15px/1.45 Rubik;text-align:left"><b style="font:18px Bangers;color:#ffd21f;letter-spacing:1px">MR. SPRINKLES:</b><br>${ENDING}</div></div><div class="btns"><button class="btn yel" id="sMenu">${ICO.home}MENU</button></div>`, 1.2);
    $('sMenu').onclick = () => { G = null; UI.go('menu'); };
  },
  run(drawFn, ui, uiDelay) {
    FX.show(false);
    cancelAnimationFrame(this.raf); show('scene'); UI.cur = 'scene'; const cv = $('scv'), u = $('sceneUI'); u.className = ''; u.innerHTML = ui;
    const t0 = performance.now(); let shown = false;
    const fr = now => { if (UI.cur === 'scene') this.raf = requestAnimationFrame(fr); const t = (now - t0) / 1000; const W = innerWidth, H = innerHeight, D = Math.min(devicePixelRatio || 1, 2); if (!(W > 2 && H > 2)) return; try { if (cv.width !== Math.round(W * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); } const c = cv.getContext('2d'); c.setTransform(D, 0, 0, D, 0, 0); drawFn(c, W, H, t); if (!shown && t > uiDelay) { shown = true; u.classList.add('on'); } } catch (err) { console.error(err); } };
    this.raf = requestAnimationFrame(fr);
  },
  jail() {
    const ch = G.ch, why = G.why, mi = G.mi, d = G.diff;
    const kept = Math.max(5, Math.round(G.stolen * 6 * (1 + Math.max(0, mi) * .15) * DM[d] * G.mods.reward)); SAVE.candy += kept; persist();
    const stole = G.stolen;
    const prisoner = Object.assign({}, ch.look, { shirt: '#ff8a00', stripe: '#1a1a1a', pants: '#ff8a00', sack: false, cape: null, cry: true });
    const copL = Object.assign({ skin: '#f1c27d', hair: '#3b2416', hs: 'short', stache: true }, COPSKINS.find(s => s.id === pick(SAVE.eqSkins || ['classic']))?.look || COPSKINS[0].look);
    let clanged = false, locked = false;
    // the Candy Spirit's advice, based on how you got caught
    const wrapLines = (c, txt, mw) => { const w = txt.split(' '), out = []; let l = ''; for (const x of w) { const tt = l ? l + ' ' + x : x; if (c.measureText(tt).width > mw && l) { out.push(l); l = x; } else l = tt; } out.push(l); return out; };
    this.run((c, W, H, t) => {
      const S = Math.min(W / 520, H / 400), cx = W / 2, fy = H * .7;
      // gloomy cell block
      let g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, '#0b0d1a'); g.addColorStop(1, '#1c2036'); c.fillStyle = g; c.fillRect(0, 0, W, fy);
      for (let y = 0; y < fy; y += 22) for (let x = -((y / 22) % 2) * 22; x < W; x += 44) { c.fillStyle = (x * 7 + y) % 3 ? '#1a1d31' : '#202439'; c.fillRect(x + 2, y + 2, 40, 18); }
      c.fillStyle = '#0d0e18'; c.fillRect(0, fy, W, H - fy); c.fillStyle = '#00000088'; c.fillRect(0, fy, W, 6);
      // hanging lamp + light cone
      const sway = Math.sin(t * 1.4) * .08; c.save(); c.translate(cx + 60 * S, 0); c.rotate(sway); c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, H * .18); c.stroke();
      c.fillStyle = '#2b2b33'; c.beginPath(); c.moveTo(-16 * S, H * .18 + 14 * S); c.lineTo(16 * S, H * .18 + 14 * S); c.lineTo(7 * S, H * .18); c.lineTo(-7 * S, H * .18); c.fill();
      g = c.createLinearGradient(0, H * .19, 0, fy); g.addColorStop(0, 'rgba(255,236,170,.35)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-14 * S, H * .18 + 14 * S); c.lineTo(14 * S, H * .18 + 14 * S); c.lineTo(150 * S, fy + 20); c.lineTo(-150 * S, fy + 20); c.fill(); c.restore();
      // cell
      const c0 = cx - 10 * S, c1 = cx + 200 * S, top = fy - 230 * S;
      c.fillStyle = '#151827'; c.fillRect(c0, top, c1 - c0, fy - top); c.fillStyle = '#2a2d40'; rr(c, c0 + 120 * S, fy - 30 * S, 70 * S, 16 * S, 3); c.fill();
      // timeline
      const walkEnd = 1.8, tossEnd = 2.4, dropEnd = 2.85;
      const copX = t < walkEnd ? -60 * S + (cx - 50 * S + 60 * S) * (t / walkEnd) : t < 3.4 ? cx - 50 * S : cx - 50 * S - (t - 3.4) * 120 * S;
      const target = [cx + 110 * S, fy - 4];
      let px, py, pr = 0, pf = 0;
      if (t < walkEnd) { px = copX + 30 * S; py = fy - 26 * S + Math.sin(t * 12) * 3 * S; pr = Math.sin(t * 10) * .25; }
      else if (t < tossEnd) { const k = (t - walkEnd) / (tossEnd - walkEnd); px = cx - 20 * S + (target[0] - cx + 20 * S) * k; py = fy - 26 * S + (target[1] - fy + 26 * S) * k - Math.sin(k * Math.PI) * 110 * S; pr = k * 6.28; }
      else { px = target[0]; py = target[1]; pf = 1; }
      // prisoner (behind the bars)
      c.save(); c.translate(px, py); c.rotate(pr); const land = t > tossEnd && t < tossEnd + .25 ? 1 - Math.sin((t - tossEnd) / .25 * Math.PI) * .3 : 1; c.scale(1 / land, land);
      drawPerson(c, prisoner, 0, 0, t, Math.PI / 2, 3.2 * S, t < walkEnd); c.restore();
      if (pf) { for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; drawStar(c, px + Math.cos(a) * 26 * S, py - 120 * S + Math.sin(a) * 6 * S, 7 * S, '#ffd21f'); } for (const dx of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (t * 1.5 + i / 3) % 1; c.fillStyle = '#5ec8ff'; circ(c, px + dx * (12 + q * 26) * S, py - (96 - q * 50) * S, 3.5 * S); c.fill(); } }
      // bars: fixed part + door that drops shut
      const bar = (x, y0, y1) => { const gg = c.createLinearGradient(x - 5 * S, 0, x + 5 * S, 0); gg.addColorStop(0, '#4b5159'); gg.addColorStop(.5, '#d7dde4'); gg.addColorStop(1, '#3f444b'); c.fillStyle = gg; c.fillRect(x - 4.5 * S, y0, 9 * S, y1 - y0); c.strokeStyle = '#000'; c.lineWidth = 1.5; c.strokeRect(x - 4.5 * S, y0, 9 * S, y1 - y0); };
      for (let x = c0 + 100 * S; x <= c1; x += 24 * S) bar(x, top, fy + 4);
      const dk = clamp((t - tossEnd - .15) / (dropEnd - tossEnd - .15), 0, 1), dOff = (1 - easeOut(dk) ** 2) * -240 * S;
      if (dk >= 1 && !clanged) { clanged = true; SFX.alarm(); }
      const shake = clanged && t < dropEnd + .3 ? Math.sin(t * 80) * 4 * (dropEnd + .3 - t) * 3 : 0;
      c.save(); c.translate(shake, dOff); for (let x = c0; x < c0 + 100 * S; x += 24 * S) bar(x, top, fy + 4); c.fillStyle = '#5b626b'; c.fillRect(c0 - 4 * S, top + 60 * S, 104 * S, 10 * S); c.fillRect(c0 - 4 * S, fy - 70 * S, 104 * S, 10 * S); c.restore();
      c.fillStyle = '#4a4f57'; c.fillRect(c0 - 6 * S, top - 12 * S, c1 - c0 + 12 * S, 14 * S);
      // padlock clicks shut
      if (t > dropEnd + .2) { const k = clamp((t - dropEnd - .2) / .25, 0, 1); if (k >= 1 && !locked) { locked = true; SFX.click(); } c.save(); c.translate(c0 + 96 * S, fy - 110 * S); c.scale(S * 1.4, S * 1.4); c.beginPath(); c.arc(0, -8 + (1 - k) * -6, 7, Math.PI, 0); c.strokeStyle = '#000'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#c9cdd3'; c.lineWidth = 3; c.stroke(); rr(c, -10, -8, 20, 16, 3); fs(c, '#ffd21f', '#000', 2); c.fillStyle = '#000'; circ(c, 0, -1, 2); c.fill(); c.restore(); }
      // the cop (in the corridor, in front)
      drawPerson(c, copL, copX, fy + 26 * S, t, t < 3.4 ? 0 : Math.PI, 3.3 * S, t < walkEnd || t > 3.4, (cc, fl) => { if (t > 3) { cc.strokeStyle = '#ffd21f'; cc.lineWidth = 1.2; const a = t * 9; circ(cc, fl * 9 + Math.cos(a) * 3, -11 + Math.sin(a) * 3, 2.2); cc.stroke(); } });
      if (t > walkEnd + .1 && t < walkEnd + .5) { c.save(); c.font = `${Math.round(30 * S)}px Bangers`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#000'; c.strokeText('IN YOU GO!', cx - 40 * S, fy - 150 * S); c.fillStyle = '#fff'; c.fillText('IN YOU GO!', cx - 40 * S, fy - 150 * S); c.restore(); }
      if (clanged && t < dropEnd + .4) { c.save(); c.font = `${Math.round(44 * S)}px Bangers`; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#000'; c.strokeText('CLANG!', c0 + 50 * S, top - 20 * S); c.fillStyle = '#ffd21f'; c.fillText('CLANG!', c0 + 50 * S, top - 20 * S); c.restore(); }
      // JAILED! stamp + reason
      if (t > dropEnd + .3) { const k = clamp((t - dropEnd - .3) / .25, 0, 1); c.save(); c.translate(cx, H * .12 + 10); c.rotate(-.1); c.scale(3 - 2 * easeOut(k), 3 - 2 * easeOut(k)); c.globalAlpha = k; ransom(c, 'JAILED!', Math.min(70, W / 8)); c.restore();
        c.save(); c.globalAlpha = k; c.font = `700 ${Math.round(clamp(W / 32, 13, 17))}px Rubik`; c.textAlign = 'center'; const tw = c.measureText(why).width + 28; c.fillStyle = '#000c'; c.fillRect(cx - tw / 2, H * .12 + 62, tw, 30); c.fillStyle = '#e8eaff'; c.fillText(why, cx, H * .12 + 83); c.restore(); }
      // vignette
      g = c.createRadialGradient(cx, H / 2, Math.min(W, H) * .3, cx, H / 2, Math.max(W, H) * .8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }, `<div id="res"><div><span>${stole ? `Hidden in your socks (${stole} snatched)` : 'Candy found in your pocket'}</span><span>+${kept}</span></div><div class="tot"><img src="${ICON}" alt="">+${kept.toLocaleString()}</div></div><div class="btns"><button class="btn yel" id="sRetry">${ICO.retry}TRY AGAIN</button><button class="btn" id="sMaps">${ICO.map}MAPS</button><button class="btn red" id="sMenu">${ICO.home}MENU</button></div>`, 3);
    $('sRetry').onclick = () => { SFX.click(); if (mi < 0) startTutorial(); else { startLevel(mi, d); UI.cur = 'game'; } };
    $('sMaps').onclick = () => { G = null; UI.go('sel'); };
    $('sMenu').onclick = () => { G = null; UI.go('menu'); };
    if (G.story != null) storyLose();
  },
  van() {
    if (G.tut) return this.tutDone();
    const mi = G.mi, d = G.diff, m = MAPS[mi], cl = clearsOf(m.id).slice(), first = !cl[d], r = rewardFor(mi, d);
    const per = G.total * 5, base = r.win + per + (first ? r.first : 0), bonus = Math.round(base * (G.mods.reward - 1)), total = base + bonus;
    const wasNextLocked = mi + 1 < MAPS.length && !mapUnlocked(mi + 1);
    cl[d] = true; SAVE.clears[m.id] = cl; SAVE.candy += total; persist();
    const unlocked = wasNextLocked && mapUnlocked(mi + 1) ? `NEW PLACE UNLOCKED: ${MAPS[mi + 1].name.toUpperCase()}` : (d < 2 && first ? `${DIFFS[d + 1]} UNLOCKED` : '');
    const ch = G.ch;
    this.run((c, W, H, t) => {
      const S = Math.min(W / 760, H / 600), gy = H * .5;
      // sky + city parallax
      const g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#2a0b3d'); g.addColorStop(1, '#e3001b'); c.fillStyle = g; c.fillRect(0, 0, W, gy);
      const vx = t < 1 ? 0 : (t - 1) ** 2 * 260 + (t - 1) * 120; // van distance travelled
      c.fillStyle = '#1a0a24'; for (let i = 0; i < 30; i++) { const bw = 50 + hsh(i, 1) * 70, bh = 60 + hsh(i, 2) * 160; let x = ((i * 90 - vx * .2) % (W + 200) + W + 200) % (W + 200) - 100; c.fillRect(x, gy - bh, bw, bh); c.fillStyle = '#ffd21f55'; for (let j = 0; j < 6; j++) c.fillRect(x + 8 + (j % 2) * 20, gy - bh + 12 + Math.floor(j / 2) * 22, 8, 10); c.fillStyle = '#1a0a24'; }
      c.fillStyle = '#2b2b33'; c.fillRect(0, gy, W, H - gy); c.fillStyle = '#ffd21f'; for (let x = -((vx) % 80); x < W; x += 80) c.fillRect(x, gy + 110 * S, 44, 6);
      // camera follows van after start
      const vanX = W * .42 + (t < 3.4 ? Math.min(vx, W * .12) : W * .12 + (t - 3.4) ** 2 * 700), vanY = gy + 70 * S;
      // player runs in
      if (t < .9) { const k = t / .9; drawPerson(c, ch.look, W * .05 + (vanX - 30 * S - W * .05) * k, vanY + 10 * S, t, 0, 3 * S, true); }
      // van (side view)
      c.save(); c.translate(vanX, vanY); c.scale(S * 1.6, S * 1.6); if (t > 1) c.rotate(-Math.min(.06, (t - 1) * .1));
      rr(c, -70, -62, 140, 58, 10); fs(c, '#7b2ff7', '#000', 4); rr(c, 32, -56, 32, 26, 6); fs(c, '#9fd8ff', '#000', 3); c.fillStyle = '#fff'; c.font = '20px Bangers'; c.textAlign = 'center'; c.fillText('TOTALLY NOT', -18, -38); c.fillText('CANDY CO.', -18, -18); drawCandy(c, 'wrap', -56, -30, 24);
      if (t < .9) { c.fillStyle = '#000'; c.fillRect(-40, -56, 30, 50); }
      for (const wx of [-42, 42]) { circ(c, wx, -2, 15); fs(c, '#222', '#000', 3); c.save(); c.translate(wx, -2); c.rotate(vx / 15); c.fillStyle = '#aaa'; c.fillRect(-7, -1.5, 14, 3); c.fillRect(-1.5, -7, 3, 14); c.restore(); }
      if (t > 1) for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(200,200,200,${.5 - i * .1})`; circ(c, -80 - i * 14 - (t * 60 % 14), -6 - i * 2, 6 + i * 3); c.fill(); }
      c.restore();
      // candies flying out back
      if (t > 1.2) for (let i = 0; i < 6; i++) { const q = ((t - 1.2) * .9 + i / 6) % 1; drawCandy(c, CANDY_TYPES[i % 4], vanX - 120 * S - q * 200 * S, vanY - 70 * S - Math.sin(q * Math.PI) * 80 * S, 26 * S, q * 9); }
      // police car chases then spins out
      if (t > 1.3) { const ct = t - 1.3, spin = ct > 1.6; const px = spin ? vanX - 260 * S - (ct - 1.6) * 260 * S : vanX - 330 * S + Math.min(ct, 1.6) * 40 * S; c.save(); c.translate(px, vanY + 8 * S); if (spin) c.rotate((ct - 1.6) * 7); c.scale(S * 1.3, S * 1.3);
        rr(c, -55, -40, 110, 34, 9); fs(c, '#fff', '#000', 3.5); rr(c, -55, -40, 30, 34, 6); fs(c, '#1d2b5c'); rr(c, 25, -40, 30, 34, 6); fs(c, '#1d2b5c'); rr(c, -25, -58, 50, 20, 6); fs(c, '#9fd8ff', '#000', 3); const on = Math.floor(t * 8) % 2; rr(c, -14, -66, 12, 8, 3); fs(c, on ? '#ff1744' : '#600'); rr(c, 2, -66, 12, 8, 3); fs(c, on ? '#1e5bff' : '#013');
        for (const wx of [-32, 32]) { circ(c, wx, -4, 12); fs(c, '#222', '#000', 3); } c.restore();
        if (spin) { for (let i = 0; i < 3; i++) drawStar(c, px + Math.cos(t * 8 + i * 2) * 40 * S, vanY - 50 * S + Math.sin(t * 8 + i * 2) * 10 * S, 9 * S, '#ffd21f'); drawCandy(c, 'lolly', px + 60 * S, vanY + 30 * S, 40 * S, 1.2); }
      }
      if (t > 1.6 && !(G && G.storyFail)) { const k = clamp((t - 1.6) / .3, 0, 1); c.save(); c.translate(W / 2, H * .13 + 10); c.rotate(-.08); c.scale(2.6 - 1.6 * easeOut(k), 2.6 - 1.6 * easeOut(k)); c.globalAlpha = k; ransom(c, 'HEIST COMPLETE!', Math.min(54, W / 12)); c.restore(); }
    }, `<div id="res"><div><span>Heist pay</span><span>+${r.win}</span></div><div><span>Candy snatched × ${G.total}</span><span>+${per}</span></div>${G.viaExit ? '<div><span>Escaped down the manhole</span><span>sneaky</span></div>' : ''}${first ? `<div><span>First clear bonus</span><span>+${r.first}</span></div>` : ''}${bonus ? `<div><span>Thief + upgrade bonus</span><span>+${bonus}</span></div>` : ''}<div class="tot"><img src="${ICON}" alt="">+${total.toLocaleString()}</div>${unlocked ? `<div class="new">${unlocked}</div>` : ''}</div>
      <div class="btns">${d < 2 ? `<button class="btn yel" id="sNext">${ICO.play}PLAY ${DIFFS[d + 1]}</button>` : (mi + 1 < MAPS.length && mapUnlocked(mi + 1) ? `<button class="btn yel" id="sNext">${ICO.play}NEXT PLACE</button>` : '')}<button class="btn" id="sMaps">${ICO.map}MAPS</button><button class="btn red" id="sShop">${ICO.shop}SPEND CANDY</button></div>`, 2.2);
    const nx = $('sNext'); if (nx) nx.onclick = () => { if (d < 2) callingCard(mi, d + 1); else callingCard(mi + 1, 0); };
    if (G.story != null) { storyWin(); return; }
    if (mi === MAPS.length - 1 && !SAVE.ending) { SAVE.ending = true; persist(); setTimeout(() => { if (UI.cur === 'scene') Scenes.ending(); }, 4200); }
    $('sMaps').onclick = () => { G = null; UI.go('sel'); };
    $('sShop').onclick = () => { G = null; UI.go('thieves'); };
  },
};
function wrapText(c, txt, x, y, mw, lh) { const w = txt.split(' '); let line = '', ys = y; const lines = []; for (const word of w) { const t = line ? line + ' ' + word : word; if (c.measureText(t).width > mw && line) { lines.push(line); line = word; } else line = t; } lines.push(line); lines.forEach((l, i) => c.fillText(l, x, ys + i * lh)); }
function ransom(c, txt, size) {
  const fonts = ['Anton', 'Bangers', 'Archivo Black', 'Permanent Marker'], st = [['#fff', '#000'], ['#000', '#fff'], ['#e3001b', '#fff'], ['#ffd21f', '#000']];
  c.font = `${size}px Anton`; let widths = [...txt].map((ch, i) => { c.font = `${size}px '${fonts[i % 4]}'`; return ch === ' ' ? size * .3 : c.measureText(ch).width + size * .25; });
  const tot = widths.reduce((a, b) => a + b, 0); let x = -tot / 2;
  [...txt].forEach((ch, i) => { const w = widths[i]; if (ch !== ' ') { const [bg, fg] = st[(i * 3) % 4]; c.save(); c.translate(x + w / 2, ((i * 7) % 5 - 2) * size * .05); c.rotate(((i * 37) % 13 - 6) * .02); c.fillStyle = '#000'; c.fillRect(-w / 2 + 4, -size * .62 + 4, w, size * 1.1); c.fillStyle = bg; c.fillRect(-w / 2, -size * .62, w, size * 1.1); c.fillStyle = fg; c.font = `${size}px '${fonts[i % 4]}'`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 0, 0); c.restore(); } x += w; });
}

// ===== BOOT =====
const ICON = candyIcon('wrap', 72);
function boot(hot) {
  loadSave(hot);
  for (const i of document.querySelectorAll('.cico')) i.src = ICON; $('hIco').src = ICON;
  $('mute').textContent = SAVE.snd ? 'SOUND' : 'MUTED';
  FX.init(); buildLogo(); UI.wallet(); show('menu'); UI.cur = 'menu';
  window.claude?.hot?.snapshot?.(() => ({ save: SAVE, slot: SLOT }));
  requestAnimationFrame(previewLoop);
  document.fonts?.ready?.then(() => { buildLogo(); });
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
window.KT = { goHide: h => goHide(h), FX, spawn: n => spawnPolice(n), solid: (x, y) => solidPx(x, y), CH: id => CHARS.find(c => c.id === id), SK: id => COPSKINS.find(s => s.id === id), get G() { return G; }, get SAVE() { return SAVE; }, start: (i, d, e) => startLevel(i, d, e), swap: () => startSwap(), swapKid: () => swapKid(), card: (i, d) => callingCard(i, d), HUD, UI, abEditor: () => abEditor(), mapCv: i => drawMapCanvas(MAPS[i], 1).cv, step: dt => update(dt), draw: () => render(), astar };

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
