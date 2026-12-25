// ===== MUG SHOTS: the painted close-up of a thief in their mask (main menu, shop, saves, calling card) =====
// Painted once per thief and size, then kept as a picture, so soft shadows and grain are fine here.
// Units: 0,0 is the middle of the mask, which is 100 wide and 140 tall. Shapes are SVG path strings; `both` draws one on each side.
const MUG_FACE = 'M0-69C30-69 50-49 50-14C50 10 46 31 36 49C27 65 14 72 0 72C-14 72-27 65-36 49C-46 31-50 10-50-14C-50-49-30-69 0-69Z';
const MUG_HOOD = 'M0-94C44-94 68-62 68-14C68 22 62 52 52 74C54 92 62 104 76 112L-76 112C-62 104-54 92-52 74C-62 52-68 22-68-14C-68-62-44-94 0-94Z';
const MUG = {}; // finished pictures
let GRAIN = null; // a tile of fine noise, shared by the masks and the paper, steel and concrete behind the screens
function grainTile() {
  if (GRAIN) return GRAIN; const v = GRAIN = document.createElement('canvas'); v.width = v.height = 192; const c = v.getContext('2d'), d = c.createImageData(192, 192);
  for (let i = 0; i < d.data.length; i += 4) { const n = Math.random(), k = n < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = k; d.data[i + 3] = Math.abs(n - .5) * 2 * 60; }
  c.putImageData(d, 0, 0); return v;
}
const MUG_PAINT = {
  grin(m) { // chalk white, painted brows, a red smile cut from ear to ear
    m.face('#e6dfcf', '#a89c86'); m.nose();
    m.both(() => { m.fill('M9-35C16-53 37-55 46-31C37-43 21-43 9-35Z', '#15110f'); m.eye('M9-13C13-29 37-31 43-13C36 1 15 2 9-13Z'); m.soft('M38 6C46 12 44 24 40 30C36 24 34 14 38 6Z', '#7d161c99', 3); });
    m.fill('M-28 0L-21 0L-24 33C-26 24-28 12-28 0Z', '#8c1219'); m.fill('M-25 34L-23 34L-24 44Z', '#8c1219');
    m.mouth('M-46 7C-37 25-19 34 0 34C19 34 37 25 46 7C45 40 25 61 0 61C-25 61-45 40-46 7Z', '#5c0a10', 11, 33, 58, 15); m.line('M-46 7C-37 25-19 34 0 34C19 34 37 25 46 7', '#2a0407', 1.6); m.line('M-46 7C-45 40-25 61 0 61C25 61 45 40 46 7', '#a41c25', 1.4);
    m.crack('M22-66L18-54L25-46L21-38'); m.crack('M-50 14L-40 18L-36 27');
  },
  doll(m) { // porcelain with a piece missing
    m.face('#ded2ca', '#9d8d88'); m.nose(.6);
    m.both(() => { m.soft('M20 14C30 8 42 14 42 24C38 34 24 34 19 26Z', '#a8404a66', 6); m.eye('M11-10C11-25 38-25 38-10C38 4 11 4 11-10Z'); m.line('M9-10C9-28 40-28 40-10C40 6 9 6 9-10Z', '#3a2c30', 1.1); m.fill('M22 2L28 2C28 20 27 34 25 47C23 34 22 20 22 2Z', '#120e12dd'); for (let i = 0; i < 4; i++) m.line(`M${17 + i * 6}-23L${15 + i * 7}-30`, '#1c1518', 1); });
    m.fill('M-13 44C-7 38-3 40 0 42C3 40 7 38 13 44C8 53-8 53-13 44Z', '#8a1c26'); m.line('M-13 44C-6 46 6 46 13 44', '#3a080c', 1);
    m.fill('M-46-40L-28-34L-20-46L-25-64C-35-60-42-52-46-40Z', '#07060a'); m.line('M-46-40L-28-34L-20-46L-25-64', '#f4ebe4', .9);
    m.crack('M-28-34L-22-22L-26-14'); m.crack('M-20-46L-6-40L-2-26L8-20'); m.crack('M-6-40L4-52'); m.crack('M40 30L30 40L33 52'); m.crack('M30 40L20 42');
  },
  sackcloth(m) { // burlap pulled over the head, sewn shut
    m.soft('M-30-50C-10-58 14-58 32-48C10-52-10-50-30-50Z', '#00000066', 4); for (const q of [[-44, -30, -30, 60], [40, -40, 34, 66], [-12, -88, -20, -52], [16, -90, 20, -56]]) m.soft(`M${q[0]} ${q[1]}L${q[0] + 5} ${q[1]}L${q[2] + 3} ${q[3]}Z`, '#1d1206aa', 3);
    m.both(d => m.eye(d > 0 ? 'M12-14L20-24L36-22L42-10L30-2L15-4Z' : 'M10-12L22-25L38-20L40-8L26 0L14-3Z')); m.both(() => { for (const p of ['M11-13L6-18', 'M42-10L48-8', 'M30-2L32 5', 'M20-24L18-31']) m.line(p, '#c4a878', .8); });
    m.line('M-33 34C-18 40 18 40 33 34', '#1a0f06', 2.6); for (let i = -4; i <= 4; i++) { m.line(`M${i * 7.4 - 1.5} ${29 + Math.abs(i) * -.7}L${i * 7.4 + 1.5} ${46 - Math.abs(i) * .8}`, '#120a04', 2); m.line(`M${i * 7.4 - 2.2} ${29 - Math.abs(i) * .7}L${i * 7.4 + .8} ${46 - Math.abs(i) * .8}`, '#c4a87866', .6); }
    m.line('M4-90C1-70 6-52 2-34', '#1a0f06', 1.6); for (let i = 0; i < 6; i++) m.line(`M-3 ${-84 + i * 9}L9 ${-81 + i * 9}`, '#120a04', 1.5);
    m.fill('M22-50L44-46L42-29L23-33Z', '#7d6238'); m.line('M22-50L44-46L42-29L23-33Z', '#1a0f06', 1.1); for (const p of ['M20-47L26-46', 'M40-49L39-43', 'M39-31L45-32', 'M25-37L25-29', 'M20-38L27-38']) m.line(p, '#120a04', 1.2);
    m.soft('M-52 66C-20 80 20 80 52 66L52 84L-52 84Z', '#000000aa', 5);
  },
  gas(m) { // rubber, amber glass, two filters
    m.face('#343942', '#15171c'); m.soft('M-10-60C-6-50 6-50 10-60L6-20L-6-20Z', '#00000077', 5); m.line('M0-68L0-26', '#0a0b0e', 1.4); m.both(() => { m.line('M12-66C22-54 30-46 47-36', '#0a0b0e', 2.4); m.line('M47-4L58-8', '#0a0b0e', 6); m.line('M45 22L58 28', '#0a0b0e', 6); });
    m.both(() => { m.round(25, -13, 22, '#0b0c0f'); m.ring(25, -13, 20.5, '#5a616d', 1.6); m.lens(25, -13, 17.5, '#a8620f', '#ffcf86'); for (let i = 0; i < 6; i++) m.round(25 + Math.cos(i * 1.047 + .3) * 20.4, -13 + Math.sin(i * 1.047 + .3) * 20.4, 1.1, '#8f97a5'); });
    m.fill('M-14 12L14 12L20 34L14 58L-14 58L-20 34Z', '#1d2026'); m.line('M-14 12L14 12L20 34L14 58L-14 58L-20 34Z', '#050608', 1.4); m.round(0, 35, 11.5, '#0b0c0f'); m.ring(0, 35, 10.5, '#5a616d', 1); for (let i = -3; i <= 3; i++) m.line(`M-${Math.sqrt(90 - i * i * 8)} ${35 + i * 2.6}L${Math.sqrt(90 - i * i * 8)} ${35 + i * 2.6}`, '#4b525e', 1);
    m.both(() => { m.fill('M18 28L32 34L28 54L14 48Z', '#0f1115'); m.round(39, 46, 18.5, '#08090b'); m.disc(39, 46, 17, '#565d69', '#1b1e24'); m.ring(39, 46, 12.6, '#0a0b0e', 1.4); for (let i = 0; i < 8; i++) { const a = i * .7854; m.round(39 + Math.cos(a) * 8, 46 + Math.sin(a) * 8, 1.7, '#07080a'); } m.round(39, 46, 2.4, '#07080a'); });
  },
  goblin(m) { // wrinkled green rubber
    m.both(() => { m.fill('M44-16C62-34 84-48 106-54C98-30 80-2 46 14Z', '#4a6236'); m.soft('M52-12C66-26 82-38 98-46C88-26 72-6 52 4Z', '#0b1204cc', 4); m.line('M44-16C62-34 84-48 106-54C98-30 80-2 46 14', '#10180a', 1.2); });
    m.face('#5f7c46', '#2b3a1d'); m.soft('M-40-46C-20-60 20-60 40-46C20-52-20-52-40-46Z', '#0e160888', 4);
    m.both(() => { m.eye('M10-9C18-20 34-22 44-14C38-4 20 0 10-9Z', '#e2c12c', 26, -11, 4.4); m.fill('M3-14C12-24 34-34 50-28C44-18 24-20 6-6Z', '#3b5127'); m.line('M3-12C14-20 26-21 46-24', '#0c1406', 1.6); m.line('M16-40C24-46 34-46 42-40', '#22300f', 1.4); m.line('M14-48C24-54 32-54 38-50', '#22300f', 1.1); m.line('M12 22C24 24 32 30 36 42', '#1c290e', 1.8); m.line('M46-2C44 10 40 18 34 24', '#22300f', 1.2); });
    m.fill('M-7-14C-10 4-20 14-17 24C-12 32-6 30 0 36C6 30 12 32 17 24C20 14 10 4 7-14Z', '#6b8a4f'); m.soft('M4-12L17 22L2 34Z', '#0e1608bb', 4); m.both(() => m.fill('M5 25C8 21 13 22 13 26C10 29 7 28 5 25Z', '#0a1004'));
    m.mouth('M-31 43C-16 38 16 38 31 43C28 58 14 63 0 63C-14 63-28 58-31 43Z', '#120805', 9, 41, 50, 3, '#b9a56a'); m.both(() => { m.fill('M15 58L19 42L23 56Z', '#c9b87e'); m.fill('M4 40L7 50L10 40Z', '#b9a56a'); }); m.dots([[-24, 12, 2.2], [30, 34, 1.8], [-34, 30, 1.6], [12, -56, 1.9]], '#445b2e');
  },
  oni(m) { // red lacquer, horns, bared teeth
    m.both(() => { m.fill('M22-52C22-76 30-98 46-114C46-94 46-72 42-46Z', '#cbb68c'); m.soft('M34-52C36-76 42-98 46-112C46-94 46-72 42-46Z', '#2a1c08cc', 3); m.line('M22-52C22-76 30-98 46-114C46-94 46-72 42-46', '#120b04', 1.2); for (let i = 0; i < 4; i++) m.line(`M${23 + i * 2} ${-60 - i * 9}L${43} ${-58 - i * 10}`, '#6a552c', .9); });
    m.face('#8e161d', '#3a0508');
    m.both(() => { m.soft('M8 4C24 0 44 4 48 14C40 24 20 22 10 16Z', '#ff7a6a2e', 5); m.eye('M9-10C18-18 34-20 45-15C38-4 20-2 9-10Z', '#f1cf7e', 27, -11, 3.8); m.fill('M2-8C8-24 28-42 50-40C50-28 28-16 8-12Z', '#1a0406'); m.line('M8-14C22-20 38-28 48-36', '#5d0d12', 1.2); m.line('M12 10C24 12 38 18 42 32', '#2a0305', 2); m.line('M18 20C27 22 33 28 35 38', '#2a0305', 1.5); m.line('M10-50C14-44 14-38 10-32', '#2a0305', 1.4); });
    m.fill('M-8-10C-10 6-15 12-13 18C-8 25 8 25 13 18C15 12 10 6 8-10Z', '#a11d24'); m.soft('M3-8L13 16L2 24Z', '#1c0203cc', 4); m.both(() => m.fill('M3 18C6 15 10 16 10 19C8 21 5 21 3 18Z', '#120102'));
    m.mouth('M-38 34C-20 24 20 24 38 34C38 52 20 64 0 64C-20 64-38 52-38 34Z', '#0c0304', 10, 29, 57, 6, '#c9a24a'); m.both(() => { m.fill('M22 58L27 24L33 54Z', '#e2d3a8'); m.fill('M9 30L12 44L16 30Z', '#e2d3a8'); m.line('M22 58L27 24L33 54', '#3a2a0c', .8); }); m.line('M-38 34C-20 24 20 24 38 34C38 52 20 64 0 64C-20 64-38 52-38 34Z', '#1c0203', 2);
  },
  goalie(m) { // chipped fibreglass
    m.face('#d3d8da', '#868f94'); m.soft('M-5-20L5-20L8 14L-8 14Z', '#ffffff66', 5); m.nose(.7);
    m.both(() => { m.eye('M10-13C13-28 37-28 42-13C38 2 14 3 10-13Z'); m.line('M8-13C11-31 39-31 44-13C40 5 12 6 8-13Z', '#6d767b', 1.2); m.fill('M44 16L20 23L20 28L45 25Z', '#8c1219'); m.dots([[14, -44, 2.4], [27, -40, 2.4], [9, -56, 2.2], [24, 40, 2.3], [14, 34, 2.3], [34, 34, 2.2], [20, 52, 2.3], [8, 45, 2.3], [8, 60, 2.1]], '#0b0c0f'); m.line('M49-20L56-22', '#0c0d11', 5); m.round(47, -19, 2.2, '#7d868c'); m.round(42, 33, 2.2, '#7d868c'); });
    m.fill('M-6-69L6-69L0-34Z', '#8c1219'); m.crack('M-20-62L-26-50L-20-42L-30-34'); m.crack('M34 50L26 46L28 38'); m.scratch(16);
  },
  split(m) { // half black, half white
    m.face('#dcdcdf', '#8b8b94'); m.fill('M2-70C-30-70-52-49-52-14C-52 10-46 31-36 49C-27 65-14 73 0 73L-6 52L5 40L-5 22L6 6L-4-12L7-30L-3-48Z', '#14151a'); m.soft('M-40-46C-30-60-14-62-8-62C-22-54-32-44-36-30Z', '#ffffff30', 5); m.nose(.7);
    m.both(d => { m.eye('M10-14C16-27 36-27 43-12C36 0 18 1 10-14Z'); m.line('M10-14C16-27 36-27 43-12C36 0 18 1 10-14Z', d < 0 ? '#c9c9cf' : '#101116', 1.2); });
    m.fill('M27-1L31-1L29 27Z', '#101116'); m.fill('M-29-22L-25-40L-21-22L-25-14Z', '#d3d3d8'); m.line('M-26 45C-10 42 8 46 28 37', '#8c1219', 2); m.line('M-18 48C-6 47 6 50 18 45', '#5a0b10', 1); m.crack('M30-58L24-46L31-38'); m.scratch(8);
  },
  skull(m) { // gold leaf over bone
    m.face('#d1a648', '#6a4a12'); m.both(() => { m.soft('M34 6C44 12 42 30 36 44C32 32 30 16 34 6Z', '#1c1002dd', 4); m.eye('M8-14C8-32 38-34 43-14C42 4 16 8 8-14Z'); m.line('M6-14C6-35 40-37 45-14C44 7 14 11 6-14Z', '#f0cf7c', .9); m.line('M12-44C20-54 34-52 40-42', '#5a3d0c', 1); m.line('M16-49C22-57 32-56 36-50', '#5a3d0c', .8); m.line('M44 10C40 14 36 16 30 17', '#5a3d0c', 1.2); });
    m.fill('M0-2C6 6 10 16 9 21C5 23 2 19 0 17C-2 19-5 23-9 21C-10 16-6 6 0-2Z', '#120a01');
    m.mouth('M-30 32C-16 28 16 28 30 32C31 50 20 65 0 65C-20 65-31 50-30 32Z', '#1c1002', 10, 32, 60, 4, '#d9b763'); m.line('M-29 46C-14 50 14 50 29 46', '#1c1002', 1.8); m.line('M0-68C2-58-2-50 1-42', '#5a3d0c', .9); for (let i = 0; i < 3; i++) m.line(`M${-6 + i * 6}-56C${-5 + i * 6}-48 ${-8 + i * 7}-44 ${-6 + i * 6}-36`, '#8a6420', .7); m.scratch(8);
  },
  wraith(m) { // nothing under the hood but two lights
    m.fill(MUG_FACE, '#040507'); m.soft('M-34-30C-20-50 20-50 34-30C30 20 10 50 0 60C-10 50-30 20-34-30Z', '#12202a88', 14);
    m.both(() => { m.glow('M11-6C20-16 32-20 42-18C36-6 22-1 11-6Z', '#8ff0ff'); }); m.glow('M-14 37C-6 41 6 41 14 37C6 44-6 44-14 37Z', '#2f7f8e');
    for (const p of ['M-40 40C-30 60-14 70 0 72', 'M40 40C30 60 14 70 0 72', 'M-46-20C-48 4-44 24-36 44', 'M46-20C48 4 44 24 36 44']) m.line(p, '#1c232c', 1.5);
  },
};
// k = pixels per unit, box = the part of the picture to keep [x0, y0, x1, y1]. Returns a canvas: lit from the left, dark on the right.
function mugShot(ch, k, box = [-110, -118, 110, 122], dark = 1) {
  const L = ch.look, key = [ch.id, k.toFixed(2), box.join(), dark].join('|'); if (MUG[key]) return MUG[key];
  const v = document.createElement('canvas'), [x0, y0, x1, y1] = box; v.width = Math.round((x1 - x0) * k); v.height = Math.round((y1 - y0) * k); const c = v.getContext('2d');
  c.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); c.lineCap = c.lineJoin = 'round';
  const P = d => new Path2D(d), noise = c.createPattern(grainTile(), 'repeat');
  const m = {
    fill(d, col) { c.fillStyle = col; c.fill(P(d)); },
    line(d, col, w = 1) { c.strokeStyle = col; c.lineWidth = w; c.stroke(P(d)); },
    both(f) { for (const d of [1, -1]) { c.save(); c.scale(d, 1); f(d); c.restore(); } },
    soft(d, col, b) { c.save(); c.globalCompositeOperation = 'source-atop'; const t = c.getTransform(), o = 4000; c.shadowColor = col; c.shadowBlur = b * k * 1.6; c.shadowOffsetX = o * t.a; c.translate(-o, 0); c.fillStyle = '#000'; c.fill(P(d)); c.restore(); }, // a shape with blurred edges, only on what is already painted
    face(a, b, d = MUG_FACE) { // the shell: round, a little shiny, worn at the edges
      m.soft('M-52-10C-50-60 50-60 54-6C52 40 24 82 0 80C-24 82-50 40-52-10Z', '#000', 6); const g = c.createRadialGradient(-16, -24, 6, 0, 0, 86); g.addColorStop(0, a); g.addColorStop(.55, shd(a, -.12)); g.addColorStop(1, b); m.fill(d, g);
      c.save(); c.clip(P(d)); m.soft('M14-60C44-52 60-20 48 30C40 58 20 76 6 76C30 50 38 10 14-60Z', '#00000088', 9); m.soft('M-40-34C-30-58-6-62 4-60C-14-52-30-38-36-18Z', '#ffffff3c', 6); m.soft('M-30 56C-14 66 14 66 30 56C18 76-18 76-30 56Z', '#00000077', 6); m.both(() => m.soft('M4-22C14-32 38-34 48-18C42 6 14 8 4-22Z', '#00000059', 6)); m.grit(.55); c.restore();
      m.line(d, '#0a090b', 1.3); c.save(); c.clip(P(d)); c.translate(1, 1.2); m.line(d, '#ffffff55', 1); c.restore();
    },
    grit(a) { c.save(); c.globalAlpha = a; c.scale(1 / k, 1 / k); c.fillStyle = noise; c.fillRect(-400 * k, -300 * k, 800 * k, 800 * k); c.restore(); for (let i = 0; i < 26; i++) { const x = hsh(i, 5) * 110 - 55, y = hsh(i, 6) * 150 - 75, r = hsh(i, 7) * 5 + 1; m.soft(`M${x} ${y}l${r} ${r * .4}l${-r * .3} ${r * .8}Z`, i % 3 ? '#1a100844' : '#ffffff22', 1.4); } }, // dirt
    nose(a = 1) { c.save(); c.globalAlpha = a; m.soft('M3-16L13 20L-2 25Z', '#000000a0', 4); m.soft('M-4-14L-1-14L-3 16L-8 18Z', '#ffffff55', 2.4); c.restore(); },
    eye(d, glint, gx, gy, gr) { m.soft(d, '#000000cc', 3); m.fill(d, '#050507'); c.save(); c.clip(P(d)); m.soft('M12-6C20 2 34 2 42-6L42 6L12 6Z', '#3a3f4a55', 3); if (glint) { m.disc(gx, gy, gr, glint, shd(glint, -.7)); m.round(gx, gy, gr * .42, '#0a0703'); } else { c.fillStyle = '#c9d6e633'; c.beginPath(); c.arc(24, -12, 5, 0, 7); c.fill(); m.round(25, -12, 2.6, '#050507'); m.round(22.6, -14.4, 1, '#ffffffbb'); } c.restore(); c.save(); c.globalAlpha = .5; c.translate(0, 1); m.line(d, '#ffffff66', .5); c.restore(); }, // a real eye far back in the dark
    mouth(d, col, n, y0, y1, bow, tooth = '#e4dac2') { m.soft(d, '#000000aa', 3); m.fill(d, col); c.save(); c.clip(P(d)); const w = 46; for (let i = 0; i < n; i++) { const a = -w + i * 2 * w / n, b = a + 2 * w / n - 1, q = 1 - ((a + b) / 2 / w) ** 2, u = y0 - bow * (1 - q) + (hsh(i, 9) - .5) * 1.4, l = y1 - bow * (1 - q) * 1.5 + (hsh(i, 8) - .5) * 3, g = c.createLinearGradient(0, u, 0, l); g.addColorStop(0, shd(tooth, -.5)); g.addColorStop(.35, tooth); g.addColorStop(1, shd(tooth, -.45)); c.fillStyle = g; rr(c, a, u, b - a, l - u, 2); c.fill(); } m.soft(`M-60 ${y0 - 14}L60 ${y0 - 14}L60 ${y0 + 1}C30 ${y0 + 5}-30 ${y0 + 5}-60 ${y0 + 1}Z`, '#000000aa', 3); c.restore(); },
    crack(d) { m.line(d, '#14100fdd', 1); c.save(); c.translate(.8, .8); m.line(d, '#ffffff66', .45); c.restore(); },
    scratch(n) { c.save(); c.clip(P(MUG_FACE)); for (let i = 0; i < n; i++) { const x = hsh(i, 51) * 96 - 48, y = hsh(i, 52) * 130 - 65, a = hsh(i, 53) * 3, l = 4 + hsh(i, 54) * 14; m.line(`M${x} ${y}l${Math.cos(a) * l} ${Math.sin(a) * l}`, i % 2 ? '#00000044' : '#ffffff4a', .5); } c.restore(); },
    round(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
    ring(x, y, r, col, w) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); },
    disc(x, y, r, a, b) { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); m.round(x, y, r, g); },
    lens(x, y, r, col, hi) { const g = c.createRadialGradient(x - r * .4, y - r * .5, 1, x, y, r); g.addColorStop(0, hi); g.addColorStop(.4, col); g.addColorStop(1, shd(col, -.8)); m.round(x, y, r, g); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = '#ffffff2e'; c.beginPath(); c.moveTo(x - r, y - r * .2); c.lineTo(x - r * .1, y - r); c.lineTo(x + r * .3, y - r); c.lineTo(x - r, y + r * .5); c.fill(); c.restore(); m.ring(x, y, r, '#000000aa', 1.2); },
    dots(L2, col) { for (const [x, y, r] of L2) { m.round(x + .5, y + .6, r + .4, '#ffffff55'); m.round(x, y, r, col); } },
    glow(d, col) { c.save(); c.shadowColor = col; c.shadowBlur = 16 * k; m.fill(d, col); m.fill(d, col); c.restore(); m.soft(d, '#ffffffcc', 1.5); },
    weave(a, b) { const g = c.createLinearGradient(-70, -90, 60, 90); g.addColorStop(0, a); g.addColorStop(1, b); m.fill(MUG_HOOD, g); c.save(); c.clip(P(MUG_HOOD)); for (let q = -80; q < 116; q += 2.4) { m.line(`M-80 ${q}C-30 ${q + 5} 30 ${q + 5} 80 ${q}`, '#1d120638', .9); m.line(`M${q - 18}-96C${(q - 18) * 1.2}-30 ${(q - 18) * 1.1} 40 ${q - 18} 116`, q % 4.8 < 2.4 ? '#e4cd9c2a' : '#1d120634', .8); } m.soft('M20-90C70-70 74 10 56 74L80 110L90-60Z', '#000000aa', 14); m.soft('M-54 60C-30 80 30 80 54 60L70 112L-70 112Z', '#00000088', 9); m.grit(.6); c.restore(); m.line(MUG_HOOD, '#0d0803', 1.4); },
  };
  // ----- neck, then the hood or hair -----
  m.fill('M-35 30L35 30L40 116L-40 116Z', '#0b0c10'); for (let i = 0; i < 5; i++) m.line(`M-36 ${62 + i * 6}C-10 ${68 + i * 6} 10 ${68 + i * 6} 36 ${62 + i * 6}`, '#1c1e25', 1.2);
  const M = MASKS[L.mask] || {}, H = L.hair || '#1b120a', hood = M.hood && L.mask !== 'sackcloth';
  if (L.mask === 'sackcloth') m.weave('#94794f', '#5c4829');
  if (hood) { const C = M.hoodC, g = c.createLinearGradient(-70, -80, 70, 60); g.addColorStop(0, shd(C, .3)); g.addColorStop(.5, C); g.addColorStop(1, shd(C, -.6)); m.fill(MUG_HOOD, g); c.save(); c.clip(P(MUG_HOOD)); for (const q of ['M-60-30C-66 10-58 50-48 80L-56 80C-68 50-72 10-66-30Z', 'M58-40C66 0 60 50 50 80L62 80C70 40 72 0 64-44Z', 'M-30-88C-40-76-50-60-56-40L-62-46C-54-66-44-80-34-92Z', 'M-50 76C-20 100 20 100 50 76L60 112L-60 112Z']) m.soft(q, '#000000aa', 4); m.soft('M-52-60C-40-82-18-90 0-90C-20-82-38-68-46-50Z', '#ffffff2c', 4); m.grit(.45); c.restore(); m.line(MUG_HOOD, '#050608', 1.4); if (L.mask === 'wraith') m.line('M-58 70C-66 20-62-60 0-74C62-60 66 20 58 70', shd(C, .4), 1.2); }
  else if (L.mask !== 'sackcloth') {
    const hg = c.createLinearGradient(-60, -80, 60, 30); hg.addColorStop(0, shd(H, .28)); hg.addColorStop(.5, H); hg.addColorStop(1, shd(H, -.6));
    if (L.hs === 'pony') { m.fill('M30-60C66-56 78-10 72 40C70 70 62 92 52 104C58 70 54 30 40 0Z', hg); for (let i = 0; i < 6; i++) m.line(`M${40 + i * 3}-46C${62 + i * 2}-20 ${64 + i} 40 ${54 + i * 2} 96`, shd(H, i % 2 ? .3 : -.4), .7); }
    if (L.hs === 'bun') { m.disc(20, -88, 21, shd(H, .2), shd(H, -.5)); for (let i = 0; i < 5; i++) m.line(`M${6 + i * 5}-104C${20 + i * 5}-94 ${18 + i * 4}-82 ${4 + i * 7}-72`, shd(H, -.4), .7); }
    if (!L.hat) { const cap = 'M-58 4C-66-46-40-88 0-88C40-88 66-46 58 4L50 26L-50 26Z'; m.fill(cap, hg); c.save(); c.clip(P(cap)); for (let i = 0; i < 46; i++) { const x = -60 + i * 2.7, q = hsh(i, 3); m.line(`M${x * .35} ${-88 + q * 6}C${x * .8} ${-80} ${x * 1.02} ${-50 + q * 10} ${x * 1.04} ${10}`, i % 2 ? shd(H, .22 + q * .2) + '99' : shd(H, -.5) + 'aa', .8); } c.restore(); m.both(() => m.line('M50-14L60-18', '#0c0d11', 4)); }
  }
  // ----- suit, shirt, tie -----
  c.save(); c.translate(0, -20);
  const J = L.jacket || '#17181f', S = L.shirt || '#d9dbe0', body = 'M-44 86C-70 108-112 112-140 130C-164 146-172 210-178 360L178 360C172 210 164 146 140 130C112 112 70 108 44 86L0 118Z', suit = c.createLinearGradient(-160, 90, 160, 220); suit.addColorStop(0, shd(J, .24)); suit.addColorStop(.45, J); suit.addColorStop(1, shd(J, -.55));
  if (L.cape) { m.fill('M-60 72C-110 84-160 110-190 170L-200 360L200 360L190 170C160 110 110 84 60 72Z', shd(L.cape, -.2)); m.line('M-60 72C-110 84-160 110-190 170', shd(L.cape, .3), 1.4); }
  m.fill(body, suit); c.save(); c.clip(P(body)); // folds and weight in the cloth
  for (const q of ['M-120 136C-100 180-104 250-112 340L-126 340C-126 250-126 190-134 142Z', 'M112 136C100 190 104 260 110 350L130 350C128 250 126 190 128 142Z', 'M-60 190C-44 220-30 236-10 246L-14 254C-40 246-56 226-66 196Z']) m.soft(q, '#000000a0', 6); m.soft('M-136 134C-112 118-84 116-60 104L-56 110C-84 122-112 128-134 142Z', '#ffffff24', 4); m.grit(.4); c.restore();
  m.fill('M-30 92L0 126L30 92L40 104L20 300L-20 300L-40 104Z', shd(S, -.1)); m.soft('M-30 92L30 92L34 116L0 138L-34 116Z', '#000000aa', 6); m.soft('M12 118L36 108L22 290L8 290Z', '#00000088', 5);
  if (L.tie) { m.fill('M-9 114L9 114L13 130L7 137L17 330L-17 330L-7 137L-13 130Z', L.tie); m.soft('M2 114L10 114L14 130L8 137L17 330L5 330Z', '#000000a0', 3); m.line('M-13 130L-7 137L7 137L13 130', shd(L.tie, -.6), 1.2); for (let i = 0; i < 12; i++) m.line(`M-16 ${160 + i * 14}L16 ${148 + i * 14}`, '#ffffff12', 1.4); }
  m.both(() => { m.fill('M29 84L43 100L28 134L1 116Z', shd(S, .04)); m.line('M29 84L43 100L28 134L1 116', shd(S, -.62), 1); m.fill('M44 86L70 102L82 152L62 160L72 174L14 330L8 330C20 250 32 170 38 108Z', suit); m.soft('M44 90L50 92C46 160 30 250 14 330L6 330C20 250 34 170 40 100Z', '#000000aa', 3); m.line('M44 86L70 102L82 152L62 160L72 174L14 330', shd(J, -.66), 1.3); m.line('M46 90L69 104L80 150L62 157', shd(J, .34), .6); });
  m.fill('M-128 196L-84 188L-83 193L-127 201Z', shd(J, -.5)); if (L.tie) m.fill('M-120 194L-116 180L-106 189L-98 177L-90 189Z', shd(L.tie, -.1)); m.line('M140 130C120 160 116 230 120 340', shd(J, -.6), 1.2); m.line('M-140 130C-120 160-116 230-120 340', shd(J, -.6), 1.2);
  c.restore();
  // ----- the mask -----
  (MUG_PAINT[L.mask] || MUG_PAINT.grin)(m);
  if (L.hat === 'tophat') { const g = c.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, '#34363f'); g.addColorStop(.3, '#1b1c22'); g.addColorStop(1, '#050508'); m.soft('M-60-46C-30-34 30-34 60-46L56-34C30-22-30-22-56-34Z', '#000', 5); m.fill('M-50-58C-54-100-54-130-50-164C-20-172 20-172 50-164C54-130 54-100 50-58Z', g); m.fill('M-51-76C-20-66 20-66 51-76L50-56C20-46-20-46-50-56Z', '#6d1118'); m.soft('M-44-60C-48-100-48-130-44-160L-36-162C-38-130-38-100-34-58Z', '#ffffff40', 3); m.fill('M-82-52C-60-66-50-62-48-58C-20-48 20-48 48-58C50-62 60-66 82-52C60-34 30-30 0-30C-30-30-60-34-82-52Z', g); m.line('M-82-52C-60-34-30-30 0-30C30-30 60-34 82-52', '#4a4d58', .9); }
  // ----- light: a cold lamp on the left, the right side falls into the dark -----
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; const X = u => (u - x0) * k, Y = u => (u - y0) * k;
  let g = c.createLinearGradient(X(-40), 0, X(78), Y(30) - Y(0)); g.addColorStop(0, 'rgba(3,5,10,0)'); g.addColorStop(.42, `rgba(3,5,10,${.34 * dark})`); g.addColorStop(1, `rgba(3,5,10,${.84 * dark})`); if (L.mask !== 'wraith') { c.fillStyle = g; c.fillRect(0, 0, v.width, v.height); }
  g = c.createLinearGradient(0, Y(70), 0, Y(250)); g.addColorStop(0, 'rgba(3,5,10,0)'); g.addColorStop(1, `rgba(3,5,10,${.72 * dark})`); c.fillStyle = g; c.fillRect(0, 0, v.width, v.height);
  c.fillStyle = 'rgba(60,84,130,.1)'; c.fillRect(0, 0, v.width, v.height); c.globalCompositeOperation = 'source-over';
  const e = mugEdge(v, 1.6 * k, 1 * k, '#b9cdf0'); c.globalAlpha = .75; c.drawImage(e, 0, 0); c.globalAlpha = 1;
  return MUG[key] = v;
}
// the strip along one edge of a cut-out picture (dx > 0: the left edge), in one colour: rim light
function mugEdge(v, dx, dy, col, blur = 0) {
  const e = document.createElement('canvas'); e.width = v.width; e.height = v.height; const c = e.getContext('2d'); c.drawImage(v, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, e.width, e.height);
  c.globalCompositeOperation = 'destination-out'; if (blur) { c.shadowColor = '#000'; c.shadowBlur = blur; } c.drawImage(v, dx, dy); if (blur) c.drawImage(v, dx, dy); return e;
}
const maskName = ch => (MASKS[ch.look.mask] || { name: 'Balaclava' }).name;

// ===== pictures the screens share: cash, candy and the paper, cork and steel behind them =====
const mkCv = (w, h) => { const v = document.createElement('canvas'); v.width = Math.max(1, Math.round(w)); v.height = Math.max(1, Math.round(h)); return v; };
const CASH_ICON = (() => { // the cash mark: a banded stack of notes
  const v = mkCv(72, 72), c = v.getContext('2d'); c.lineJoin = 'round'; const P = (d, col) => { const p = new Path2D(d); c.fillStyle = col; c.fill(p); c.strokeStyle = '#11150f'; c.lineWidth = 1.6; c.stroke(p); };
  for (let i = 0; i < 4; i++) { const y = 52 - i * 8; P(`M5 ${y - 9}V${y - 2}L31 ${y + 12}L67 ${y - 7}V${y - 14}Z`, i % 2 ? '#6d7d5c' : '#7d8f69'); P(`M5 ${y - 9}L41 ${y - 27}L67 ${y - 14}L31 ${y + 5}Z`, '#a3b48c'); }
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#e6d9b8'; c.fill(new Path2D('M17 13L51-5L60 0L26 18V52L17 47Z')); c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#4f5f42'; c.lineWidth = 1.4; c.stroke(new Path2D('M12 19L39 5M33 27L60 13')); return v.toDataURL(); })();
const TAKE_ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ebe5d8' stroke-width='1.7' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='4.6'/%3E%3Cpath d='M7.6 10.6 2.5 7.5v9l5.1-3.1M16.4 10.6l5.1-3.1v9l-5.1-3.1M10 9.5c1.800.6 3.600 2.800 4 5'/%3E%3C/svg%3E"; // what the kids carry
// paper, cork, steel and grain behind the screens: painted once at start-up and handed to the CSS as pictures
function bakeTextures() {
  const set = (n, v, q) => document.documentElement.style.setProperty(n, `url(${v.toDataURL(q ? 'image/jpeg' : 'image/png', q)})`), noise = (c, w, h, a) => { c.save(); c.globalAlpha = a; c.fillStyle = c.createPattern(grainTile(), 'repeat'); c.fillRect(0, 0, w, h); c.restore(); };
  { const v = mkCv(192, 192); noise(v.getContext('2d'), 192, 192, .16); set('--grain', v); }
  { const v = mkCv(560, 560), c = v.getContext('2d'); c.fillStyle = '#d3cab6'; c.fillRect(0, 0, 560, 560); // worn paper: stains, fibres, two folds
    for (let i = 0; i < 34; i++) { const x = hsh(i, 1) * 560, y = hsh(i, 2) * 560, r = 30 + hsh(i, 3) * 120; for (const ox of [-560, 0, 560]) for (const oy of [-560, 0, 560]) { const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r), k = i % 3 ? '96,74,40' : '255,250,235'; g.addColorStop(0, `rgba(${k},.1)`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
    for (let i = 0; i < 260; i++) { const x = hsh(i, 5) * 560, y = hsh(i, 6) * 560, a = hsh(i, 7) * 6.283, l = 3 + hsh(i, 8) * 9; c.strokeStyle = i % 2 ? '#5b48291f' : '#fffaee40'; c.lineWidth = .7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + .6) * l * 1.6, y + Math.sin(a + .6) * l * 1.6); c.stroke(); }
    for (const q of [187, 412]) { c.fillStyle = '#3d2f180f'; c.fillRect(0, q, 560, 3); c.fillStyle = '#fffaee38'; c.fillRect(0, q + 3, 560, 1.4); } noise(c, 560, 560, .22); set('--paper', v, .82); }
  { const v = mkCv(384, 384), c = v.getContext('2d'); c.fillStyle = '#1b1715'; c.fillRect(0, 0, 384, 384); for (let i = 0; i < 7000; i++) { const x = hsh(i, 11) * 384, y = hsh(i, 12) * 384, r = .4 + hsh(i, 13) ** 3 * 1.7, k = hsh(i, 14); c.fillStyle = k < .5 ? '#0e0c0a' : k < .85 ? '#28211b' : '#352b23'; c.globalAlpha = .4 + k * .35; ell(c, x, y, r * 1.4, r); c.fill(); } c.globalAlpha = 1; noise(c, 384, 384, .2); set('--cork', v, .8); }
  { const v = mkCv(384, 256), c = v.getContext('2d'); for (let i = 0; i < 420; i++) { const y = hsh(i, 21) * 256, x = hsh(i, 22) * 384, w = 40 + hsh(i, 23) * 240, k = hsh(i, 24); c.fillStyle = k < .5 ? `rgba(0,0,0,${.03 + k * .1})` : `rgba(255,255,255,${.008 + (k - .5) * .03})`; for (const o of [0, -384]) c.fillRect(x + o, y, w, .6 + k); } for (let i = 0; i < 14; i++) { c.strokeStyle = i % 3 ? '#00000040' : '#ffffff12'; c.lineWidth = .8; const x = hsh(i, 31) * 340, y = hsh(i, 32) * 220; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8 + hsh(i, 33) * 40, y + hsh(i, 34) * 26 - 8); c.stroke(); } noise(c, 384, 256, .1); set('--plate', v); } // brushed steel, see-through
}
