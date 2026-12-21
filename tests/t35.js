// footprints: only ONE officer follows the trail, never a fat one unless they're all fat, with a "you go" dialogue
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const exe = fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : '/opt/pw-browsers/chromium';
  const b = await chromium.launch({ executablePath: fs.existsSync(exe) ? exe : undefined, args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1100, height: 700 } }); const e = []; p.on('pageerror', x => e.push(x.message));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(400);
  for (const traits of [['fat', 'normal', 'fatty'], ['fat', 'fatty', 'fat']]) {
    console.log(await p.evaluate(traits => {
      KT.start(2, 0); const G = KT.G; G.intro = null; G.policeIn = true;
      while (G.cops.length < 3) KT.spawn(1);
      const cs = G.cops.slice(0, 3), c = cs[0];
      cs.forEach((o, i) => { o.enterDelay = 0; o.x = c.x + i * 30; o.y = c.y; o.face = c.face; o.state = 'patrol'; o.wait = 0; o.trait = traits[i]; o.stun = 0; o.sealJob = null; });
      G.cops = cs; G.p.x = 9999; G.p.y = 9999; G.p.hidden = null;
      for (let i = 0; i < 8; i++) { const a = i * .8, x = c.x + Math.cos(a) * 22, y = c.y + Math.sin(a) * 22; if (!KT.solid(x, y)) G.prints.push({ x, y, a: 0, t: G.t, w: 1 }); }
      const said = [];
      const st = []; for (let i = 0; i < 120; i++) { KT.step(1 / 60); if (i % 20 === 0) st.push(cs.map(o => o.state + (o.stun > 0 ? "*" : "")).join(",")); cs.forEach((o, j) => { if (o.say && !said.includes(j + ':' + o.say.txt)) said.push(j + ':' + o.say.txt); }); }
      const trk = G.trkCop ? cs.indexOf(G.trkCop) : -1;
      return `traits=${traits} tracker=${trk}(${trk >= 0 ? cs[trk].trait : '-'}) invest=${cs.filter(o => o.state === 'invest').length} said=${JSON.stringify(said)} st=${st.join(" | ")}`;
    }, traits));
  }
  KT_draw: await p.evaluate(() => KT.draw());
  console.log('errors', e); await b.close();
})();
