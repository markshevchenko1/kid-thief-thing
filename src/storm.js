// ===== STORMY NIGHTS: now and then it rains on the outdoor places, and thunder drowns out a snatch =====
// Decided per job in stormSetup (STORM_ODDS, normal heists and remixes on OUTDOOR maps only: never in nightmare mode, modes, Story Mode or the tutorial). Lightning always comes
// first, the thunder THUNDER_LAG seconds later. For COVER_T seconds from the first clap nobody hears a candy being taken: no SPOTTED, no police call.
// It only hides the sound: an officer, a kid or a bystander who sees it reacts as always. All times are on the clock of the level (G.t).
const STORM_ODDS = .4, THUNDER_LAG = 1.2, COVER_T = 2, BOLT_GAP = [12, 18];
let STORM_FORCE = null; // tests: true or false instead of rolling the dice
function stormSetup() {
  G.storm = null; const roll = STORM_FORCE ?? Math.random() < STORM_ODDS; if (!roll || !OUTDOOR[G.map.theme] || G.tut || G.mode || G.run === 'night' || G.story != null) return;
  G.storm = { at: null, clap: false, pools: [] }; wetGround(); // at: when the current (or next) lightning strikes
}
function stormUpdate() { // only runs once the job has started
  const S = G.storm; if (!S) return; if (S.at === null) S.at = G.t + rnd(5, 8);
  if (G.t >= S.at && !S.seen) { S.seen = true; if (!SAVE.stormTip && !hunted()) { SAVE.stormTip = true; persist(); HUD.banner('STORMY NIGHT|under thunder nobody hears a snatch', 3.2, true); } }
  if (G.t >= S.at + THUNDER_LAG && !S.clap) { S.clap = true; SFX.sound('thunder', .62, .92 + Math.random() * .16); if (SAVE.snd && SFX.ac && MUSIC.ac === SFX.ac) MUSIC.duck(SFX.ac.currentTime, 1.4); }
  if (G.t >= S.at + THUNDER_LAG + COVER_T) { S.at += rnd(...BOLT_GAP); S.seen = S.clap = false; }
}
function thunderLeft() { const S = G.storm; if (!S || S.at === null) return 0; const q = G.t - S.at - THUNDER_LAG; return q >= 0 && q < COVER_T ? 1 - q / COVER_T : 0; } // 1 to 0 while it covers you
function boltLight() { // 0 to 1. One flash per strike that fades slowly: never a flicker
  const S = G.storm; if (!S || S.at === null) return 0; const q = G.t - S.at; return q < 0 || q > 1.5 ? 0 : Math.min(1, q / .07) * Math.exp(-q * 2.9);
}

// ---------- what you see ----------
function wetGround() { // painted into the level once: a few puddles, and every lamp mirrored in the wet floor
  const pr = G.pr, c = pr.cv.getContext('2d'), g = G.grid, open = (x, y) => '.,'.includes((g[y] || '')[x] || '#'), spots = []; c.save(); c.setTransform(pr.scale, 0, 0, pr.scale, pr.pad * TILE * pr.scale, pr.pad * TILE * pr.scale);
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 2; x++) if ([0, 1].every(i => open(x + i, y) && open(x + i, y + 1))) spots.push([x * TILE + 32, y * TILE + 32, hsh(x, y, 71)]);
  const P = []; for (const s of spots.sort((a, b) => a[2] - b[2])) { if (P.length >= 9) break; if (P.every(o => dist(o[0], o[1], s[0], s[1]) > 120)) P.push(s); }
  for (const [x, y, h] of P) { const w = 17 + h * 60 % 9; G.storm.pools.push([x, y, w]); const blob = () => { c.beginPath(); ell2(c, x, y, w, w * .42); ell2(c, x + w * .6, y + 4, w * .62, w * .27); ell2(c, x - w * .55, y - 3, w * .5, w * .22); };
    c.fillStyle = 'rgba(150,176,214,.2)'; c.save(); c.translate(0, .9); blob(); c.fill(); c.restore(); c.fillStyle = 'rgba(17,27,44,.62)'; blob(); c.fill(); c.save(); blob(); c.clip(); c.fillStyle = 'rgba(150,180,222,.16)'; c.beginPath(); c.ellipse(x - w * .2, y - w * .2, w * .75, w * .13, -.08, 0, 7); c.fill(); c.restore(); }
  for (const l of G.lamps) if (l.kind && !l.dead) { const d = reach(l.x, l.y, Math.PI / 2, 74, 0); if (d > 14) { c.globalAlpha = .5; c.drawImage(glowTex(...l.col), l.x - 8, l.y - d * .18, 16, d * 1.1); } }
  c.restore();
}
const ell2 = (c, x, y, a, b) => { c.moveTo(x + a, y); c.ellipse(x, y, a, b, 0, 0, Math.PI * 2); }; // adds to a path instead of starting one
function drawRain(t) { // over the night. Places come straight from the clock and stay put in the level while the camera moves
  if (!G.storm) return; const c = ctx, [cx, cy, Z] = G.camInfo, W = VW / Z + 80, H = VH / Z + 80, x0 = cx - W / 2, y0 = cy - H / 2, hot = hunted(), wrap = (v, o, n) => o + (((v - o) % n) + n) % n, k = ['low', 'off'].includes(SHADE.level()) || hot ? .5 : 1; c.save(); c.globalAlpha = 1;
  for (let j = 0; j < 2; j++) { // far and near drops
    const n = Math.round(Math.min(130, W * H / 5500) * k), sp = j ? 900 : 640, len = j ? 21 : 13; c.strokeStyle = j ? 'rgba(198,214,240,.3)' : 'rgba(168,190,224,.2)'; c.lineWidth = j ? 1 : .8; c.beginPath();
    for (let i = 0; i < n; i++) { const v = sp * (.85 + hsh(i, j, 81) * .3), x = wrap(hsh(i, j, 82) * W - t * v * .16, x0, W), y = wrap(hsh(i, j, 83) * H + t * v, y0, H); c.moveTo(x, y); c.lineTo(x + len * .16, y - len); } c.stroke();
  }
  if (!hot) { // rings where they land
    c.strokeStyle = 'rgba(186,206,238,.34)'; c.lineWidth = .7; c.beginPath();
    for (let i = 0; i < 30 * k; i++) { const q = t / .55 + hsh(i, 1, 84), n = Math.floor(q), f = q - n, x = wrap(hsh(i, n, 85) * W, x0, W), y = wrap(hsh(i, n, 86) * H, y0, H), ch = (G.grid[Math.floor(y / TILE)] || '')[Math.floor(x / TILE)]; if (ch !== '.' && ch !== ',' && ch !== 'W') continue; ell2(c, x, y, 1 + f * 5, .5 + f * 2.4); } c.stroke();
  }
  const b = boltLight(); if (b > .01) { c.globalAlpha = b * .14; c.fillStyle = '#b9ccf2'; c.fillRect(x0, y0, W, H); }
  c.restore();
}
function drawThunder() { // under your feet for as long as it covers you: the words and a line that runs out
  const k = thunderLeft(), p = G.p; if (!k || hunted() || G.over || p.hidden || p.crawl || G.swap) return;
  drawTag(ctx, p.x, p.y + 27, 'NOBODY CAN HEAR', '#a9c4f0', 11); ctx.fillStyle = '#a9c4f0'; ctx.fillRect(p.x - 34 * k, p.y + 38, 68 * k, 2);
}

// ---------- the sound of rain: soft noise that runs as long as the storm does (looked at 20 times a second by SFX.live) ----------
const RAIN = {
  n: null, v: 0, off: 0,
  start(a) { const g = a.createGain(), src = []; g.gain.value = 0; g.connect(SFX.bus()); for (const [type, f, q, v, rate] of [['bandpass', 2600, .4, .7, 1], ['lowpass', 620, .5, .8, .83]]) { const s = a.createBufferSource(), b = a.createBiquadFilter(), k = a.createGain(); s.buffer = SYN.get(a, 'noise'); s.loop = true; s.playbackRate.value = rate; b.type = type; b.frequency.value = f; b.Q.value = q; k.gain.value = v; s.connect(b); b.connect(k); k.connect(g); s.start(0, Math.random()); src.push(s); } return { g, src }; },
  live(a, now, on) {
    const v = on && G.storm ? G.p.hidden ? .035 : .06 : 0; if (v && !this.n) { this.n = this.start(a); this.v = 0; } const N = this.n; if (!N) return;
    if (v !== this.v) { N.g.gain.setTargetAtTime(v, now, .3); this.v = v; } if (v) this.off = now + 3; else if (now > this.off) { for (const s of N.src) s.stop(); N.g.disconnect(); this.n = null; }
  },
};
