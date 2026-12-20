const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1100, height: 700 } }); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: css }));
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    KT.SAVE.introStyle = 'walk'; KT.start(2, 1); const G = KT.G; G.intro = null; G.policeIn = true;
    // stand at pool edge, police chasing, then swim across
    const W = []; for (let y = 0; y < 17; y++) for (let x = 0; x < 26; x++) if (G.grid[y][x] === 'W') W.push([x, y]);
    const left = W.reduce((a, b) => b[0] < a[0] ? b : a), right = W.reduce((a, b) => b[0] > a[0] ? b : a);
    const y = 5; G.p.x = 2 * 32 + 16; G.p.y = y * 32 + 16;
    // spawn 2 extra police chasing
    G.cops.forEach(c => { c.x = G.p.x - 60; c.y = G.p.y + 60 + Math.random() * 60; c.state = 'chase'; c.lost = 0; c.last = [G.p.x, G.p.y]; c.sus = 1; });
    G.alertT = 0;
    const log = [];
    for (let i = 0; i < 60 * 9; i++) {
      KT.KEYS && 0; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd' }));
      KT.step(1 / 60); if (G.over) break;
      if (i === 40) log.push('swim=' + !!G.p.swim + ' swimmers=' + G.cops.filter(c => c.swimmer > 0).length + '/' + G.cops.length);
      if (i === 150) { KT.draw(); window.__s1 = 1; }
    }
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'd' })); for (let i = 0; i < 90; i++) { window.dispatchEvent(new KeyboardEvent('keydown', { key: 's' })); KT.step(1 / 60); } window.dispatchEvent(new KeyboardEvent('keyup', { key: 's' }));
    log.push('after: swim=' + !!G.p.swim + ' wet=' + (G.p.wetT || 0).toFixed(1) + ' prints=' + G.prints.length + ' over=' + G.over);
    return log.join(' | ');
  });
  console.log(r);
  await p.evaluate(() => KT.draw()); await p.screenshot({ path: '/home/claude/shots/pool.png' });
  // tracking test: fresh scene, cop sees prints
  console.log(await p.evaluate(() => { KT.start(2, 0); const G = KT.G; G.intro = null; G.policeIn = true; const c = G.cops[0]; c.state = 'patrol'; c.wait = 0;
    for (let i = 0; i < 8; i++) G.prints.push({ x: c.x + Math.cos(c.face) * (40 + i * 18), y: c.y + Math.sin(c.face) * (40 + i * 18), a: 0, t: G.t, w: 1 });
    for (let i = 0; i < 30; i++) KT.step(1 / 60); return 'tracking state=' + c.state + ' following=' + !!c.trkT; }));
  console.log(e); await b.close();
})();
