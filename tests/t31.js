const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 900, height: 700 } });
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(500);
  const urls = await p.evaluate(() => { const out = []; for (let i = 0; i < 12; i++) { KT.start(i, 0); out.push(KT.mapCv(i).toDataURL('image/jpeg', .75)); } return out; });
  const fs = require('fs'); urls.forEach((u, i) => { if (u.startsWith('data:')) fs.writeFileSync(`/home/claude/shots/map${i}.jpg`, Buffer.from(u.split(',')[1], 'base64')); else console.log(u.slice(0, 400)); });
  await b.close();
})();
