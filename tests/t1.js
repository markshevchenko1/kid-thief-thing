const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--autoplay-policy=no-user-gesture-required'] });
  for (const [name, vp, mob] of [['desk', { width: 1280, height: 760 }, false], ['phone', { width: 390, height: 844 }, true]]) {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: mob ? 2 : 1, isMobile: mob, hasTouch: mob });
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(1500);
    await p.screenshot({ path: `/home/claude/shots/${name}_menu.png` });
    await p.click('.mi[data-go=sel]'); await p.waitForTimeout(800);
    await p.screenshot({ path: `/home/claude/shots/${name}_sel.png` });
    await p.click('.mcard[data-i="0"]'); await p.waitForTimeout(300);
    await p.screenshot({ path: `/home/claude/shots/${name}_diff.png` });
    await p.click('.dopt[data-d="0"]'); await p.waitForTimeout(600);
    await p.screenshot({ path: `/home/claude/shots/${name}_card.png` });
    await p.click('#card'); await p.waitForTimeout(1500);
    await p.screenshot({ path: `/home/claude/shots/${name}_game.png` });
    // steal first kid via engine to check police spawn
    await p.evaluate(() => { const G=KT.G; const k = G.kids[0]; G.p.x = k.x + 20; G.p.y = k.y; });
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `/home/claude/shots/${name}_steal.png` });
    console.log(name, await p.evaluate(() => { const G=KT.G; return JSON.stringify({ stolen: G.stolen, cops: G.cops.map(c => c.type + ':' + c.state), over: G.over }) }));
    console.log(name, 'errors:', errs.slice(0, 5));
  }
  await b.close();
})();
