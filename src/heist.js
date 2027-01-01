// ===== HEIST EXTRAS (Mark picked these from the daily ideas): mask on, answer the radio, the way out changes, help before the job =====

// ---------- mask on ----------
// You walk in with the hood up and no mask. The first snatch brings the police, and that is when the mask comes down, on the move.
const MASK_T = .55;
function maskSetup() { // G.ch.look is this level's own copy (lootSetup)
  const L = G.ch.look; G.unmasked = null; if (L.mask) { G.unmasked = { mask: L.mask, hat: L.hat }; L.mask = null; L.hat = 'hood'; }
}
function maskBack() { // the mask is on from now on. Also called when the job ends, so that no scene ever shows a face
  const U = G.unmasked, L = G.ch.look; if (!U) return; G.unmasked = null; L.mask = U.mask; L.hat = U.hat; POSED.delete(L); G.p.busy = null;
}
function maskStart() { if (G.unmasked && !G.p.maskOn) { if (G.p.disg) maskBack(); else G.p.maskOn = { t: -SNATCH_T * .7, d: false }; } }
function maskUpdate(dt) {
  const p = G.p, M = p.maskOn; if (!M) return; const was = M.t; M.t += dt; const at = k => was < k * MASK_T && M.t >= k * MASK_T;
  if (at(.12)) SFX.sound('cloth', .4, 1.2); if (at(.58)) { maskBack(); SFX.sound('slam', .34, .62); SFX.sound('cloth', .3, .8); G.punch = Math.max(G.punch || 0, .7); } if (M.t >= MASK_T || p.hidden || p.crawl) { maskBack(); p.maskOn = null; }
}
function maskPose(M, p, H) { // both hands to the top of the head, then down over the chin
  const k = clamp(M.t / MASK_T, 0, 1), fx = Math.cos(p.face), fy = Math.sin(p.face), w = easeInOut(clamp(k / .22, 0, 1)) * (1 - easeInOut(clamp((k - .74) / .26, 0, 1))), u = 59 - 13 * easeInOut(clamp((k - .28) / .4, 0, 1)); for (const d of [-1, 1]) { const r = d * 4.6, f = 3.4; H[d] = [f * fx - r * fy, u, r * fx + f * fy, w]; }
}

// ---------- answer the radio ----------
// Once a 911 caller has got through, you can answer on the police radio and send the car away. Twice per heist. The button is up for the last
// ten seconds before the car arrives (Mark: 3.5 was way too hard), and the car never arrives while it is up.
const ASK_T = 10, ASK_MAX = 2;
function askStart(C) { const R = G.rad; if (!R || R.left <= 0 || C.asked || C.n < 1 || C.t < CALL_T - ASK_T) return; C.asked = true; R.ask = 0; SFX.tone(1320, .06, 'square', .03); SFX.tone(1320, .06, 'square', .03, 0, .12); if (!SAVE.radTip) { SAVE.radTip = true; persist(); HUD.banner('THEIR RADIO IS CALLING|tap ANSWER and send the car away', 3, true); } }
const asking = () => !!G.rad && G.rad.ask >= 0;
function answerRadio() {
  if (!G || G.over || !asking()) return; const R = G.rad, f = G.call && G.call.f; R.ask = -1; R.left--; R.reply = 1.7; G.call = null; if (f && VOX.near && VOX.near.e === f) { for (const s of VOX.near.p) VOX.cut(s); VOX.near = null; setCls($('say'), ''); } RADIO.q = null; if (VOX.rad && VOX.rad.p) for (const s of VOX.rad.p) VOX.cut(s); VOX.rad = null; // you talk over the dispatcher
  RADIO.put('You: All clear here. False alarm.', 3, 1.6); SFX.sound('tap', .5, 1.4); SFX.noise(.12, .05); HUD.banner(`CAR CALLED OFF|${R.left ? 'you can do that once more' : 'they will not believe it again'}`, 2.4, true);
}
function askUpdate(dt) {
  const R = G.rad; if (!R) return; if (R.ask >= 0 && (R.ask += dt) > ASK_T) R.ask = -1;
  if (R.reply > 0 && (R.reply -= dt) <= 0) { const L = 'Dispatch: Stand down. Keep watching.'; RADIO.put(L, 3, VOX.radio(radioParts(L, {}), L)); }
}
function askHud() { const b = $('bAnswer'), on = asking() && !G.over; if (!on) return setCls(b, ''); setCls(b, 'on'); setHtm(b, `ANSWER<small>${G.rad.left} left</small>`); setSty(b, '--p', Math.round((1 - G.rad.ask / ASK_T) * 40) / 40); }

// ---------- the way out changes ----------
// Every place has a second loading gate with its shutter down. In about one job out of three the driver can't stop at the usual one.
const ALT_GATE = { park: [0, 7], class: [0, 13], pool: [0, 6], mall: [14, 16], market: [0, 5], library: [0, 7], tower: [9, 16], cinema: [0, 13], station: [0, 14], museum: [9, 16], funpark: [0, 7], airport: [0, 9] };
const ALT_ODDS = .35, ALT_WAIT = 2.4, VAN_WAIT = 20;
function altSetup() {
  G.alt = null; const a = G.tut || G.mode ? null : ALT_GATE[G.map.id]; if (!a) return; const [tx, ty] = a, dx = tx === 0 ? -1 : tx === MW - 1 ? 1 : 0, dy = dx ? 0 : 1, x = tx * TILE + 16, y = ty * TILE + 16;
  G.alt = { tx, ty, x, y, dx, dy, px: x + dx * 56, py: y + dy * 50, ang: dx ? 0 : Math.PI / 2, st: 'shut', t: 0, use: G.story == null && !(G.mi === 0 && G.diff === 0) && Math.random() < ALT_ODDS };
}
const vanWait = () => ((nightRule() || {}).van || VAN_WAIT) + (G.help === 'driver' ? 8 : 0);
function vanCall() { // the last pocket is empty
  G.vanT = vanWait(); G.vanArr = 0; if (G.alt && G.alt.use) { G.alt.st = 'wait'; G.alt.t = 0; }
}
const vanHeld = () => !!G.alt && G.alt.st === 'wait'; // the driver is still looking for a place to stop
function altUpdate(dt) {
  const A = G.alt; if (!A || A.st === 'shut') return; A.t += dt; if (A.st !== 'wait' || A.t < ALT_WAIT) return;
  A.st = 'open'; A.t = 0; G.van = A; G.grid[A.ty][A.tx] = 'V'; G.vanT = vanWait() + 3; G.vanArr = 0; G.vanWas = 0; G.vanNow = null; G.skid = []; SFX.horn(); SFX.sweep('bandpass', 500, 900, .7, .08, .03, 0, 2); SFX.sound('clank', .25, .7, .6);
  HUD.banner(`VAN CAN NOT STOP THERE|new pickup: ${mapPart(A.x, A.y)}`, 4, true);
}
function drawAlt() { // drawn over the painted map: the shutter, or the gate behind it with the shutter rolling up
  const A = G.alt; if (!A || !onScreen(A.x, A.y, 60)) return; const c = ctx, up = A.st === 'open' ? easeInOut(clamp(A.t / .7, 0, 1)) : 0, side = A.dx !== 0, W = side ? 32 : 32, H = 40; c.save(); c.translate(A.x, A.y);
  if (up > 0) stamp(c, 'altgate' + G.map.id, 52, 64, q => { q.translate(-A.x, -A.y); doorway(q, 'V', A.tx, A.ty); });
  if (up < 1) { c.beginPath(); c.rect(-17, -25, 34, 42); c.clip(); c.translate(0, -up * H); stamp(c, 'shutter', 36, 44, q => { solid(q, -16, -24, W, H, 24, '#4c5157', '#33373c'); for (let i = 0; i < 9; i++) { bit(q, '#5d636a', -15, -22.6 + i * 4.2, 30, 1); bit(q, 'rgba(0,0,0,.45)', -15, -19.6 + i * 4.2, 30, 1); } bit(q, '#17191c', -16, 13, 32, 3); bit(q, '#8a7436', -4, 10.6, 8, 2); }); }
  c.restore();
}

// ---------- help before the job ----------
// One small favour per job, paid up front and used once. Nothing here plays the job for you: each one takes away a single worry.
const HELP = [
  { id: 'drill', n: 'GOOD DRILL', s: 'the safe drill does not jam', k: .2, ok: () => true },
  { id: 'driver', n: 'CALM DRIVER', s: 'the van waits 8 seconds more', k: .12, ok: () => true },
  { id: 'camera', n: 'CAMERA GUY', s: 'one camera off for 60 seconds', k: .12, ok: mi => camsHere(mi) },
];
const helpCost = (h, mi, d) => Math.max(4, Math.round(rewardFor(mi, d).win * h.k));
const helpFor = mi => STORY_ON == null ? HELP.filter(h => h.ok(mi)) : [];
function helpBuy(id) { // right after the level is built. No safe in this job: the drill costs nothing
  G.help = null; const h = helpFor(G.mi).find(q => q.id === id); if (!h || (id === 'drill' && !(G.loot && G.loot.safe))) return; const c = helpCost(h, G.mi, G.diff); if (SAVE.candy < c) return; SAVE.candy -= c; persist(); G.help = id;
  if (id === 'drill') G.loot.safe.jammed = true; // as if it had already jammed once
  if (id === 'camera' && G.cams[0]) G.cams[0].off = 60;
}
function helpCard(mi, d) { // the row on the briefing card. Nothing is picked until you tap it, so money is never spent by accident
  const L = helpFor(mi), box = $('ccHelp'); let on = null; setSty($('ccHelpT'), 'display', L.length ? '' : 'none'); setSty(box, 'display', L.length ? '' : 'none');
  const draw = () => { box.innerHTML = L.map(h => { const c = helpCost(h, mi, d), no = SAVE.candy < c; return `<button data-h="${h.id}" class="${h.id === on ? 'on' : ''}" aria-pressed="${h.id === on}" ${no ? 'aria-disabled="true"' : ''}>${h.n}<b>${money(c)}</b><small>${no ? 'not enough money' : h.s}</small></button>`; }).join(''); for (const b of box.querySelectorAll('button')) b.onclick = e => { e.stopPropagation(); if (b.getAttribute('aria-disabled')) return SFX.clunk(); on = on === b.dataset.h ? null : b.dataset.h; SFX.click(); draw(); }; };
  draw(); return () => on;
}

// ---------- close call ----------
// You are gone (into cover, or down into a vent) while an officer who is after you is one step away: half a second of slow motion, one heartbeat,
// and a small CLOSE. Everything slows down together, so it changes nothing about the difficulty. Rare on purpose.
const CLOSE_R = 58, CLOSE_T = .55, CLOSE_GAP = 40, CLOSE_MAX = 3;
const closeCop = (x, y) => G.cops.some(c => c.state === 'chase' && !c.decoy && !(c.stun > 0) && !(c.enterDelay > 0) && c.lost < .8 && dist(c.x, c.y, x, y) < CLOSE_R && los(c.x, c.y, x, y));
function closeCall() { // the caller has checked closeCop before the officers were told that you are gone
  if (G.tut || G.over || G.t - (G.closeAt ?? -99) < CLOSE_GAP || (G.stat.close || 0) >= CLOSE_MAX) return; G.closeAt = G.t; G.stat.close = (G.stat.close || 0) + 1; G.close = { t: 0 };
  SFX.sound('heart', .95, .86); if (SFX.ac) { SFX.beat = SFX.ac.currentTime + 1.3; MUSIC.duck(SFX.ac.currentTime, .5); } // one beat, and the other heartbeat (dread) waits
}
function closeSlow(dt) { // real time in, game time out
  const C = G.close; if (!C) return dt; C.t += dt; if (C.t > 1.7) G.close = null; const k = C.t < CLOSE_T ? 1 : clamp(1 - (C.t - CLOSE_T) / .18, 0, 1); return dt * (1 - .74 * k);
}
const closeK = () => { const C = G.close; return !C || G.over ? 0 : easeInOut(clamp(C.t / .09, 0, 1)) * (1 - easeInOut(clamp((C.t - CLOSE_T) / .3, 0, 1))); }; // how far the camera leans in
function closeDraw() { // the word, over your head, when time runs again
  const C = G.close; if (!C || G.over || C.t < CLOSE_T - .1) return; const p = G.p, [x, y] = p.crawl && p.crawl.phase === 'tunnel' ? ventSpot(p.crawl) : [p.x, p.y]; ctx.save(); ctx.globalAlpha = clamp((C.t - CLOSE_T + .1) * 8, 0, 1) * clamp((1.7 - C.t) * 4, 0, 1); drawTag(ctx, x, y - 62, 'CLOSE', '#ebe5d8', 11); ctx.restore();
}
function closeEdge() { const k = closeK(); if (k <= 0) return; ctx.save(); ctx.globalAlpha = .55 * k; ctx.drawImage(HEAT.pic(), 0, 0, VW, VH); ctx.restore(); }

function heistSetup() { maskSetup(); G.help = null; G.rad = G.tut || G.mode ? null : { left: ASK_MAX, ask: -1, reply: 0 }; }
function heistUpdate(dt) { maskUpdate(dt); askUpdate(dt); altUpdate(dt); }
