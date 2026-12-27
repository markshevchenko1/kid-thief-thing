// ===== SECURITY: wall cameras and the alarm level (normal heists and Story Mode only, not in modes or the tutorial) =====
// Cameras (map 5 onwards) sweep left and right. If one gets a good look at you, the nearest cop comes to check. Shadows, outfits and Blackout work on them.
const CAM_FROM = 4, CAM = { range: 165, half: .3, swing: .95, see: .75, rest: 6 };
// The alarm meter fills while you are inside: 1 = guards walk faster, 2 = one more guard, 3 = cops see further.
const ALARM_T = mi => mi <= 1 ? 75 : 50, ALARM_SAY = ['guards walk faster', 'one more guard is coming', 'cops see further'];
function securitySetup() {
  G.cams = []; G.alarm = null; if (G.tut || G.mode) return; G.alarm = { v: 0, lv: 0 };
  runAlarm();
  const usual = G.mi < CAM_FROM ? 0 : (G.mi >= 8 ? 2 : 1) + (G.diff === 2 ? 1 : 0), remix = G.run === 'remix', want = remix ? Math.max(1, usual) : usual + ((nightRule() || {}).cams || 0); if (!want) return;
  const spots = [], p = G.p, V = G.vault && G.vault.safe, ok = (x, y) => '.,'.includes(G.grid[y][x]);
  for (let y = 0; y < MH - 3; y++) for (let x = 2; x < MW - 2; x++) {
    const desk = remix && G.grid[y + 1][x] === 'T' && ok(x, y + 2); if (G.grid[y][x] !== '#' || !(ok(x, y + 1) || desk) || G.grid[y][x - 1] !== '#' || G.grid[y][x + 1] !== '#') continue;
    const X = x * TILE + 16, Y = (y + 1) * TILE + 3; if (dist(X, Y, p.x, p.y) < 230 || dist(X, Y, G.van.x, G.van.y) < 130 || (V && dist(X, Y, V.x, V.y) < 80)) continue;
    let see = 0; for (let i = -6; i <= 6; i++) see += castRay(X, Y, Math.PI / 2 + i / 6 * (CAM.swing + CAM.half), CAM.range); spots.push({ x: X, y: Y, desk, k: see * (.8 + hsh(x, y, 61) * .4) });
  }
  spots.sort((a, b) => b.k - a.k); // same places every time, so you can learn them
  const choose = (n, not) => { const L = []; for (const desk of not.length ? [false, true] : [false]) for (const shy of not.length ? [90, 60, 30] : [0]) for (const gap of [220, 130]) for (const s of spots) { if (L.length >= n) break; if (!!s.desk !== desk) continue; if (L.every(c => dist(c.x, c.y, s.x, s.y) > gap) && not.every(c => dist(c.x, c.y, s.x, s.y) > shy)) L.push(s); } return L; }; // few free walls: closer to the old places, but never onto them, and then above a desk
  G.cams = choose(want, remix && usual ? choose(3, []) : []).map((s, i) => ({ x: s.x, y: s.y, a: Math.PI / 2, ph: i * 2.1, t: 0, sus: 0, cd: 0 })); // a remix never uses the places of the normal job, on any difficulty
}
function camSees(c) {
  const p = G.p; if (c.off > 0 || p.hidden || p.crawl || p.invis > 0 || (p.disg && !G.exposed)) return false;
  const d = dist(c.x, c.y, p.x, p.y), R = CAM.range * (p.shade ? .45 : 1); if (d > R) return false;
  return Math.abs(angDiff(Math.atan2(p.y - c.y, p.x - c.x), c.a)) < CAM.half + 6 / Math.max(20, d) && los(c.x, c.y, p.x, p.y - 4);
}
const angDiff = (a, b) => { let d = (a - b) % 6.283; if (d > 3.1416) d -= 6.283; if (d < -3.1416) d += 6.283; return d; };
function securityUpdate(dt) {
  const A = G.alarm, p = G.p; if (!A || G.over) return;
  for (const c of G.cams) {
    if (G.blackT > 0) { c.sus = 0; continue; } // the power is out
    if (c.off > 0) { c.off -= dt; c.sus = 0; continue; } // somebody was paid to look away
    c.cd = Math.max(0, c.cd - dt);
    const see = camSees(c); if (see && c.cd <= 0) c.a += clamp(angDiff(Math.atan2(p.y - c.y, p.x - c.x), c.a), -dt * .5, dt * .5); // turns towards you, slowly enough to slip out
    else { c.t += dt; const to = Math.PI / 2 + clamp(Math.sin(c.t * .62 + c.ph) * 1.3, -1, 1) * CAM.swing; c.a += clamp(to - c.a, -dt * 1.4, dt * 1.4); }
    if (c.cd > 0) continue; const was = c.sus; c.sus = see ? Math.min(1, c.sus + dt / CAM.see) : Math.max(0, c.sus - dt * 1.2);
    if (see && Math.floor(c.sus * 4) > Math.floor(was * 4)) SFX.beep();
    if (c.sus >= 1) camAlarm(c);
    if (!SAVE.camTip && G.alertT <= 0 && HUD.bT <= 0 && dist(c.x, c.y, p.x, p.y) < 210) { SAVE.camTip = true; persist(); HUD.banner('SECURITY CAMERA|slip past while it looks away', 3, true); }
  }
  if (G.vanT < 0 && A.lv < 3) { A.v += dt / ALARM_T(G.mi) * (G.run === 'night' ? 1.4 : 1); if (A.v >= 1) alarmUp(); }
}
function greedyGrab() { // called for every candy taken: keep grabbing while SPOTTED is up and the alarm climbs, faster each time
  const A = G.alarm; if (!A) return; if (!(G.alertT > 0)) { A.greed = 0; return; } // first one: this is what gets you spotted
  A.greed = (A.greed || 0) + 1; if (A.lv >= 3 || G.vanT >= 0) return;
  A.v += Math.min(.75, .15 + A.greed * .2); const e = $('hAlarm'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump');
  if (A.v >= 1) alarmUp(); else HUD.banner('ALARM RISING|they see every grab', 2);
}
function camAlarm(c) {
  const p = G.p; c.sus = 0; c.cd = CAM.rest; SFX.camera(); popTxt({ x: c.x, y: c.y + 4, txt: 'ON CAMERA', col: TAG_RED, life: 1.2, big: 1 });
  const free = G.cops.filter(o => o.state !== 'chase' && o.state !== 'seal' && o.stun <= 0 && !(o.enterDelay > 0) && !(o.eatT > 0)).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0];
  if (free) { investigate(free, p.x, p.y); shout(free, '?'); }
  if (G.alarm.lv < 3 && G.vanT < 0) { G.alarm.v += .15; if (G.alarm.v >= 1) alarmUp(); }
}
function alarmUp() {
  const A = G.alarm; A.v = 0; A.lv++; SFX.klaxon(); HUD.banner(`ALARM LEVEL ${A.lv}|${ALARM_SAY[A.lv - 1]}`, 2.4);
  if (A.lv === 1) G.cop.patrol *= 1.18; else if (A.lv === 3) G.cop.viewR *= 1.12;
  else { let [x, y] = [G.door.x, G.door.y]; if (dist(x, y, G.p.x, G.p.y) < 260) { const w = G.wps.slice().sort((a, b) => dist(b.x, b.y, G.p.x, G.p.y) - dist(a.x, a.y, G.p.x, G.p.y))[0]; x = w.x; y = w.y; } const r = solidPx(x, y) ? randomFloorNear(x, y, 70) : [x, y], g = mkCop('guard', r[0], r[1]); G.cops.push(g); newRoute(g); shout(g, '!'); }
}
function camPic(c) { // a bullet camera seen from above, lens to the right
  bit(c, 'rgba(0,0,0,.35)', -7, -3, 19, 9); c.fillStyle = lg(c, 0, -4.4, 0, 4.4, '#b4b9be', '#878d94', '#4b5057'); c.fillRect(-7, -4.4, 16, 8.8); bit(c, '#d0d4d8', -8, -5.2, 18.6, 1.6); bit(c, 'rgba(0,0,0,.35)', -8, -3.6, 18.6, .6); bit(c, '#6b7178', -7, -4.4, 1.4, 8.8);
  bit(c, '#17191d', 9, -3.8, 2.6, 7.6); oval(c, '#0a0b0d', 11.6, 0, 1, 2.8); oval(c, '#3b5560', 11.8, -.8, .5, 1); bit(c, 'rgba(0,0,0,.4)', 2, -3, .5, 7);
}
function drawCams(t) { // light cones on the floor and the camera on its wall
  const c = ctx; if (!G.cams) return;
  for (const m of G.cams) {
    if (!onScreen(m.x, m.y, CAM.range)) continue; const off = G.blackT > 0 || m.off > 0, hot = m.cd > 0, col = hot ? '255,70,60' : m.sus > 0 ? '255,182,70' : '96,206,232';
    if (!off) {
      c.save(); c.beginPath(); c.moveTo(m.x, m.y); for (let i = 0; i <= 10; i++) { const a = m.a - CAM.half + CAM.half * 2 * i / 10, d = castRay(m.x, m.y, a, CAM.range); c.lineTo(m.x + Math.cos(a) * d, m.y + Math.sin(a) * d); } c.closePath();
      const g = c.createRadialGradient(m.x, m.y, 4, m.x, m.y, CAM.range), k = hot ? .16 : .26 + m.sus * .2; g.addColorStop(0, `rgba(${col},${k + .12})`); g.addColorStop(1, `rgba(${col},${k * .4})`); c.fillStyle = g; c.fill(); c.strokeStyle = `rgba(${col},.6)`; c.lineWidth = 1; c.stroke(); c.restore();
    }
    c.save(); c.translate(m.x, m.y - 12); stamp(c, 'camArm', 14, 20, q => { bit(q, 'rgba(0,0,0,.35)', -4, -7.4, 9.4, 7); bit(q, '#474c54', -4.6, -8, 9.2, 6.6); bit(q, '#8a9199', -4.6, -8, 9.2, .7); for (const x of [-3.4, 3.4]) oval(q, '#1a1c20', x, -4.8, .6); bit(q, '#30343a', -1.4, -4, 2.8, 5); });
    c.rotate(m.a); stamp(c, 'cam', 30, 18, camPic); bit(c, off ? '#33363c' : hot || Math.sin(t * 6) > 0 ? '#ff4438' : '#5e1a18', -4, 1.4, 1.7, 1.7); c.restore();
  }
}
function alarmHud() { // three small bars next to the candy counter
  const A = G.alarm, e = $('hAlarm'), k = !A ? '' : A.lv + ':' + Math.floor(A.v * 20); if (e._k === k) return; e._k = k; e.className = A ? 'on lv' + A.lv + (e.classList.contains('bump') ? ' bump' : '') : ''; if (!A) return;
  if (!e.firstChild) e.innerHTML = '<small>ALARM</small><i><b></b></i><i><b></b></i><i><b></b></i>'; const b = e.querySelectorAll('b'); for (let i = 0; i < 3; i++) b[i].style.width = (i < A.lv ? 100 : i === A.lv ? Math.floor(A.v * 20) * 5 : 0) + '%';
}
