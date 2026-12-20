const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [w, h, n] of [[810, 1080, 'ipad'], [390, 844, 'phone']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/fonts.gstatic.com/**', r => r.abort());
    await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(700);
    await p.evaluate(() => KT.card(3, 1)); await p.waitForTimeout(900); await p.screenshot({ path: `/home/claude/shots/card_${n}.png` });
    await p.evaluate(() => { KT.start(4, 0, 'front'); const G = KT.G; G.intro = null; KT.HUD.start(); document.querySelectorAll(".screen.on").forEach(s=>s.classList.remove("on")); for (const c of G.cops) c.stun = 99; const k = G.kids[0]; k.wT = 99; G.p.x = k.x + 18; G.p.y = k.y; for (let i = 0; i < 10; i++) KT.step(1/60); KT.swap(); for (let i = 0; i < 150; i++) KT.step(1/60); KT.draw(); });
    await p.waitForTimeout(300); await p.screenshot({ path: `/home/claude/shots/swap_${n}.png` });
    await p.evaluate(() => { for (let i = 0; i < 200; i++) KT.step(1/60); const G = KT.G; G.kids[1].tattle = { t: 0 }; G.kids[1].say = { txt: "I'm telling!!", t: 3 }; G.vanT = 15; G.vanArr = 1; KT.draw(); });
    await p.waitForTimeout(300); await p.screenshot({ path: `/home/claude/shots/disg_${n}.png` });
    await p.close();
  }
  await b.close();
})();
