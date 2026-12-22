const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 420, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message + (e.stack||'').split('\n')[1]));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(500);
  await p.click(".mi[data-go=sel]"); await p.waitForTimeout(3500);   // first time -> tutorial (+ walk-in)
  await p.screenshot({ path: '/home/claude/shots/tut0.png' });
  const run = async (n, fn) => p.evaluate(([n, fs]) => { const G = KT.G; const f = eval(fs); for (let i = 0; i < n; i++) { if (!KT.G) break; f(KT.G); KT.step(1 / 60); } if (KT.G) KT.draw(); const G2 = KT.G; if (!G2) return "ended"; return G ? (G.tut ? 'step' + G.tut.step + ' caught' + G.tut.caught + ' hid' + !!G.p.hidden : 'over:' + G) : 'G null'; }, [n, fn.toString()]);
  const goTo = `G=>{ if(G.p.hidden && !G.p.path.length && G.tut.step>=4){ const h=G.hides[0]; G.p.path=[[h.x+40,h.y]]; } if(G.tut.step===6){ if(G.swap) return; if(KT.swapKid()){ G.p.path=[]; KT.swap(); return; } } if(!G.p.path.length && !G.p.hidden && !G.p.crawl){ const t=tutTarget(); if(t) G.p.path=KT.astar(G.p.x,G.p.y,t[0],t[1])||[]; } }`;
  console.log(await run(200, goTo));
  console.log(await run(250, goTo)); await p.screenshot({ path: '/home/claude/shots/tut2.png' });
  console.log(await run(200, `G=>{ if(!G.p.hidden && !G.p.path.length){ const h=G.hides[0]; G.p.path=[...(KT.astar(G.p.x,G.p.y,h.x-34,h.y)||[]),[h.x,h.y]]; } }`)); await p.screenshot({ path: '/home/claude/shots/tut3.png' });
  console.log(await run(400, `G=>{}`)); await p.screenshot({ path: '/home/claude/shots/tut4.png' });
  console.log(await run(500, goTo)); await p.screenshot({ path: '/home/claude/shots/tut_shade.png' });
  console.log('shadow step done', await p.evaluate(() => KT.G.tut.step > 4));
  console.log(await run(600, goTo)); await p.screenshot({ path: '/home/claude/shots/tut4b.png' });
  console.log(await run(600, goTo));
  console.log(await run(900, goTo)); await p.waitForTimeout(4500); await p.screenshot({ path: '/home/claude/shots/tut5.png' });
  console.log('candy', await p.evaluate(() => KT.SAVE.candy + ' tutDone ' + KT.SAVE.tutDone), errs);
  await b.close();
})();
