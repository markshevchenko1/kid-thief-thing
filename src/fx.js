// ===== DYNAMIC LIGHTING + SHADER PASS =====
// Lights are drawn as shadow-casting polygons into a low-res lightmap (2D canvas),
// then a WebGL shader combines scene + lightmap with bloom, grading, lens edge, grain and vignette.
const DANGER = () => Math.max(G.chasedT || 0, G.alertT > 0 ? .7 : 0);
const LIGHTS = { // ambient [r,g,b] and lamp colour per place
  park: { amb: [.5, .55, .82], g: .85, lamp: [255, 196, 110], n: 7, r: 170 }, school: { amb: [.7, .68, .74], g: .55, lamp: [255, 236, 190], n: 6, r: 190 },
  pool: { amb: [.56, .64, .8], g: .38, lamp: [190, 240, 255], n: 6, r: 170 }, mall: { amb: [.6, .56, .74], g: .5, lamp: [255, 120, 220], n: 7, r: 170 },
  market: { amb: [.66, .7, .74], g: .4, lamp: [230, 255, 245], n: 7, r: 190 }, library: { amb: [.56, .5, .54], g: .9, lamp: [255, 190, 120], n: 7, r: 160 },
  office: { amb: [.56, .62, .8], g: .65, lamp: [200, 225, 255], n: 7, r: 175 }, cinema: { amb: [.5, .44, .6], g: 1, lamp: [255, 140, 160], n: 6, r: 160 },
  station: { amb: [.5, .5, .62], g: .75, lamp: [255, 170, 80], n: 7, r: 175 }, museum: { amb: [.52, .5, .58], g: .7, lamp: [255, 222, 160], n: 7, r: 160 },
  fair: { amb: [.48, .5, .78], g: 1, lamp: [255, 150, 90], n: 8, r: 160 }, airport: { amb: [.66, .7, .84], g: .42, lamp: [215, 235, 255], n: 7, r: 185 },
};
const FX = {
  ok: true, on: false, lm: null, lc: null, LS: .3, res: 2, q: 0, lmSkip: 0,
  // Lighting is blended straight onto the game canvas (no WebGL copy of the whole screen every frame):
  //  1) a small "light" layer = ambient colour + coloured lights (with shadows)  -> multiply over the scene
  //  2) the same lights added back on top -> warm glow / bloom where it's bright
  //  3) a cached vignette + danger tint
  init() {
    this.lm = document.createElement('canvas'); this.lc = this.lm.getContext('2d');
    this.mul = document.createElement('canvas'); this.mc = this.mul.getContext('2d');
    this.vig = document.createElement('canvas');
    const c = document.createElement('canvas'); c.id = 'glc'; c.style.display = 'none'; this.cv = c; // kept for compatibility
  },
  enabled() { return SAVE.fx !== false; },
  show(on) { if (this.on !== on) { this.on = on; FXON = on; resize(); } document.getElementById('cv').style.opacity = 1; this.acc = 0; this.n = 0; this.slow = 0; },
  watch(dt) { // if the device struggles, refresh the light layer less often (it's soft light, nobody can tell)
    if (G.intro) return; this.acc += dt; this.n++;
    if (this.acc >= 1) { const fps = this.n / this.acc; this.acc = 0; this.n = 0;
      if (fps < 45) this.slow++; else this.slow = 0;
      if (this.slow >= 2 && this.q < 2) { this.q++; this.slow = 0; }
      else if (this.slow >= 6 && this.q >= 2) { SAVE.fx = false; persist(); this.show(false); toast('Lighting off for smoother play (Settings)'); } }
  },
  level() { // precompute static lamps with shadows for this map
    const L = LIGHTS[G.map.theme] || LIGHTS.park, lamps = [], wps = G.wps.slice(0, 18);
    for (let i = 0; i < wps.length && lamps.length < L.n; i += 2) { const w = wps[i]; if (lamps.some(l => dist(l.x, l.y, w.x, w.y) < 150)) continue; lamps.push({ x: w.x, y: w.y, r: L.r, col: L.lamp, ph: Math.random() * 6, poly: lightPoly(w.x, w.y, L.r, 0, Math.PI, 72) }); }
    G.lamps = lamps; G.lightCfg = L;
    // bake everything that never moves (lamps + water glow) into one small world-space light layer
    const k = .45, sc = document.createElement('canvas'); sc.width = Math.ceil(MW * TILE * k); sc.height = Math.ceil(MH * TILE * k);
    const c = sc.getContext('2d'); c.globalCompositeOperation = 'lighter'; c.scale(k, k);
    // each lamp is baked from 7 points on its bulb: shadows start sharp at the object and get softer further away
    for (const l of lamps) for (let i = 0; i < 7; i++) { const a = i * 1.047, o = i ? 5 : 0, x = l.x + Math.cos(a) * o, y = l.y + Math.sin(a) * o; paintLight(c, lightPoly(x, y, l.r, 0, Math.PI, 150), x, y, l.r, l.col, .62 / 7); }
    const th = G.th.W;
    if (th) for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (G.grid[y][x] === 'W') {
      if (th === 'pool' || th === 'fountain' || th === 'pond') { c.fillStyle = 'rgba(60,190,255,.24)'; c.fillRect(x * TILE - 6, y * TILE - 6, TILE + 12, TILE + 12); }
      else if (th === 'screen') { c.fillStyle = 'rgba(255,240,200,.5)'; c.fillRect(x * TILE, y * TILE, TILE, TILE * 3); }
    }
    if (th === 'screen') { const g = c.createLinearGradient(0, TILE, 0, TILE * 9); g.addColorStop(0, 'rgba(255,235,190,.45)'); g.addColorStop(1, 'rgba(255,235,190,0)'); c.fillStyle = g; c.fillRect(TILE, TILE, (MW - 2) * TILE, TILE * 8); }
    G.staticLight = sc; bakeShade();
  },
  frame() {
    const c = ctx, W = VW, H = VH;
    const ls = SHQ() === 'high' ? this.LS : .22, lw = Math.max(64, Math.round(W * ls)), lh = Math.max(64, Math.round(H * ls));
    if (this.lm.width !== lw || this.lm.height !== lh) { this.lm.width = this.mul.width = lw; this.lm.height = this.mul.height = lh; this.lmSkip = 0; }
    const every = this.q >= 2 ? 3 : this.q >= 1 ? 2 : 1;
    if ((this.lmSkip = (this.lmSkip + 1) % every) === 0 || !this.ready) {
      this.ready = true; drawLightmap(this.lc, lw / W);
      // light layer = ambient + lights * gain (clamped by the canvas, which is what we want for multiply)
      const m = this.mc, a = G.lightCfg.amb, g = G.lightCfg.g || .9;
      m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1; m.fillStyle = `rgb(${a[0] * 255 | 0},${a[1] * 255 | 0},${a[2] * 255 | 0})`; m.fillRect(0, 0, lw, lh);
      m.globalCompositeOperation = 'lighter'; m.globalAlpha = Math.min(1, g * 1.15); m.drawImage(this.lm, 0, 0); if (g > .87) { m.globalAlpha = g * 1.15 - 1; m.drawImage(this.lm, 0, 0); }
      m.globalAlpha = 1; m.globalCompositeOperation = 'source-over';
    }
    c.save(); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.imageSmoothingEnabled = true;
    c.globalCompositeOperation = 'multiply'; c.drawImage(this.mul, 0, 0, W, H);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = .2 * (G.lightCfg.g || .9); c.drawImage(this.lm, 0, 0, W, H); c.globalAlpha = 1;
    // vignette (cached per screen size) + red pulse when you're in trouble
    if (this.vig.width !== Math.round(W / 4) || this.vig.height !== Math.round(H / 4)) { const v = this.vig; v.width = Math.round(W / 4); v.height = Math.round(H / 4); const vc = v.getContext('2d'), gr = vc.createRadialGradient(v.width / 2, v.height / 2, Math.min(v.width, v.height) * .35, v.width / 2, v.height / 2, Math.hypot(v.width, v.height) * .55); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.5)'); vc.fillStyle = gr; vc.fillRect(0, 0, v.width, v.height); }
    c.globalCompositeOperation = 'source-over'; c.drawImage(this.vig, 0, 0, W, H);
    const dg = DANGER(); if (dg > 0) { c.globalAlpha = dg * .14 * (.6 + .4 * Math.sin(G.t * 9)); c.fillStyle = '#ff2030'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    c.restore();
  },
};
const SHQ = () => SAVE.shadows || 'low'; // 'high' | 'low' | 'off'
function fanPoly(x, y, r, dir, half, n) { const pts = [[x, y]]; for (let i = 0; i <= n; i++) { const a = dir - half + 2 * half * i / n; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return pts; }
function lightPoly(x, y, r, dir, half, n) { // visibility polygon: walls and tall things cast shadows
  const pts = [[x, y]];
  for (let i = 0; i <= n; i++) { const a = dir - half + 2 * half * i / n, d = castRay(x, y, a, r); pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
  return pts;
}
function paintLight(c, poly, x, y, r, col, k) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${k})`); g.addColorStop(.45, `rgba(${col[0]},${col[1]},${col[2]},${k * .45})`); g.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
  c.fillStyle = g; c.beginPath(); if (poly) { c.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) c.lineTo(poly[i][0], poly[i][1]); c.closePath(); } else c.arc(x, y, r, 0, 7); c.fill();
}
function drawLightmap(c, s) {
  const [cx, cy, Z] = G.camInfo, t = G.t, p = G.p;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  c.globalCompositeOperation = 'lighter'; c.setTransform(Z * s, 0, 0, Z * s, (VW / 2 - cx * Z) * s, (VH / 2 - cy * Z) * s);
  // only work on lights you can actually see
  const hw = VW / 2 / Z, hh = VH / 2 / Z, x0 = cx - hw, x1 = cx + hw, y0 = cy - hh, y1 = cy + hh;
  const seen = (x, y, r) => x + r > x0 && x - r < x1 && y + r > y0 && y - r < y1;
  // baked lamps + water (one cheap image draw), with a gentle global flicker
  if (G.staticLight) { c.globalAlpha = .97 + Math.sin(t * 7) * .03; c.drawImage(G.staticLight, 0, 0, MW * TILE, MH * TILE); c.globalAlpha = 1; }
  const q = SHQ();
  if (!p.hidden && seen(p.x, p.y, 150)) {
    let poly = null;
    if (q === 'high') poly = lightPoly(p.x, p.y - 8, 150, 0, Math.PI, 28);
    else if (q === 'low') { const pc = G.pLP; if (!pc || Math.abs(pc.x - p.x) > 6 || Math.abs(pc.y - p.y) > 6) G.pLP = { x: p.x, y: p.y, poly: lightPoly(p.x, p.y - 8, 150, 0, Math.PI, 12) }; poly = G.pLP.poly; }
    paintLight(c, poly, p.x, p.y - 8, 150, [255, 230, 200], (p.invis > 0 ? .15 : .42) * (1 - .65 * (p.shadeK || 0)));
  }
  for (const k of G.kids) if (!k.stolen && seen(k.x, k.y, 50)) paintLight(c, null, k.x, k.y - 16, 46 + Math.sin(t * 4 + k.ph) * 6, [255, 120, 200], .5);
  for (const cop of G.cops) {
    if (cop.enterDelay > 0 || cop.stun > 0) continue;
    const R = G.cop.viewR * G.mods.stealth * (G.blackT > 0 ? .4 : 1) * (cop.eatT > 0 ? .6 : 1) * 1.05, A = G.cop.viewA;
    if (!seen(cop.x, cop.y, R)) continue;
    const col = cop.state === 'chase' ? [255, 90, 90] : cop.state === 'sus' || cop.state === 'invest' || cop.state === 'bsearch' ? [255, 200, 120] : [255, 244, 200];
    const lp = cop.lpC, hi = q === 'high', tol = hi ? 2 : 6, ftol = hi ? .04 : .12;
    if (!lp || lp.q !== q || Math.abs(lp.x - cop.x) > tol || Math.abs(lp.y - cop.y) > tol || Math.abs(lp.f - cop.face) > ftol || lp.R !== R || (!hi && t - lp.t > .2 && (lp.x !== cop.x || lp.f !== cop.face)))
      cop.lpC = { x: cop.x, y: cop.y, f: cop.face, R, q, t, poly: q === 'off' ? fanPoly(cop.x, cop.y - 6, R, cop.face, A, 8) : lightPoly(cop.x, cop.y - 6, R, cop.face, A, hi ? 20 : 9) };
    paintLight(c, cop.lpC.poly, cop.x, cop.y - 6, R, col, G.policeIn ? .95 : .6);
  }
  if (G.vanT >= 0 && G.vanArr > 0 && seen(G.van.px, G.van.py, 120)) { const v = G.van; paintLight(c, null, v.px, v.py, 120, G.hot ? [255, 60, 60] : [160, 255, 170], .55); }
  if (G.policeIn && G.cars.length && G.cars[0].t < 6 && seen(G.door.x, G.door.y, 160)) { const d = G.door, on = Math.floor(t * 6) % 2; paintLight(c, null, d.x, d.y, 160, on ? [255, 40, 60] : [60, 90, 255], .55 * Math.max(0, 1 - G.cars[0].t / 6)); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over';
}
