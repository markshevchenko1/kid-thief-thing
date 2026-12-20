const { chromium } = require('playwright'); const fs=require('fs');
const F='/home/claude/tools/node_modules/@fontsource/';
const css=[['Bangers','bangers/files/bangers-latin-400-normal.woff2',400],['Anton','anton/files/anton-latin-400-normal.woff2',400],['Archivo Black','archivo-black/files/archivo-black-latin-400-normal.woff2',400],['Permanent Marker','permanent-marker/files/permanent-marker-latin-400-normal.woff2',400],['Rubik','rubik/files/rubik-latin-500-normal.woff2',500],['Rubik','rubik/files/rubik-latin-700-normal.woff2',700],['Rubik','rubik/files/rubik-latin-800-normal.woff2',800]].map(([f,p,w])=>`@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(F+p).toString('base64')})}`).join('\n');
const mode=process.argv[2]||'all';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const mk=async(vp,mob)=>{const p=await b.newPage({ viewport: vp, deviceScaleFactor: mob?2:1, isMobile: mob, hasTouch: mob });
    await p.route('**/fonts.googleapis.com/**', r=>r.fulfill({contentType:'text/css',body:css})); await p.route('**/fonts.gstatic.com/**', r=>r.abort());
    p.errs=[]; p.on('pageerror', e => p.errs.push(e.message+' '+(e.stack||'').split('\n')[1])); await p.goto('file://' + require("path").resolve(__dirname, "../index.html") + ''); await p.waitForTimeout(1200); return p;};
  if(mode==='all'||mode==='ui'){
  for (const [name, vp, mob] of [['desk', { width: 1280, height: 760 }, false], ['phone', { width: 390, height: 844 }, true]]) {
    const p=await mk(vp,mob); await p.evaluate(()=>{KT.SAVE.tutDone=true});
    await p.screenshot({ path: `/home/claude/shots/${name}_menu.png` });
    await p.evaluate(()=>{KT.SAVE.candy=20000});
    await p.click('.mi[data-go=thieves]'); await p.waitForTimeout(600); await p.screenshot({ path: `/home/claude/shots/${name}_shop.png` });
    await p.click('.tab[data-t=cry]'); await p.waitForTimeout(900); await p.screenshot({ path: `/home/claude/shots/${name}_cry.png` });
    await p.click('.tab[data-t=upgrades]'); await p.waitForTimeout(600); await p.screenshot({ path: `/home/claude/shots/${name}_up.png` }); await p.click('.tab[data-t=skins]'); await p.waitForTimeout(300); for (const id of ['sheriff','santa','robo','disco','swat']) await p.click(`[data-buy=skin][data-id=${id}]`); await p.waitForTimeout(500); await p.screenshot({ path: `/home/claude/shots/${name}_skins.png` });
    await p.click('#shop .back'); await p.waitForTimeout(300);
    await p.click('.mi[data-go=sel]'); await p.waitForTimeout(500); await p.screenshot({ path: `/home/claude/shots/${name}_sel.png` });
    await p.click('.mcard[data-i="0"]'); await p.click('.dopt[data-d="0"]'); await p.waitForTimeout(500); await p.screenshot({ path: `/home/claude/shots/${name}_card.png` });
    await p.click('#card'); await p.waitForTimeout(1200);
    // tap somewhere to move
    if(mob) await p.touchscreen.tap(200,600); else await p.mouse.click(700,500);
    await p.waitForTimeout(1500); await p.screenshot({ path: `/home/claude/shots/${name}_game.png` });
    // hide test
    await p.evaluate(()=>{const G=KT.G,h=G.hides[0];G.p.x=h.x+30;G.p.y=h.y;}); await p.waitForTimeout(200);
    await p.click('#bHide',{force:true}); await p.waitForTimeout(700); await p.screenshot({ path: `/home/claude/shots/${name}_hide.png` });
    await p.waitForTimeout(800); await p.screenshot({ path: `/home/claude/shots/${name}_rustled.png` });
    // get caught
    await p.evaluate(()=>{const G=KT.G; G.cops[0].x=G.p.x; G.cops[0].y=G.p.y; G.cops[0].state='chase'}); await p.waitForTimeout(400);
    await p.evaluate(()=>{const G=KT.G; if(G.p.hidden){} }); await p.waitForTimeout(3200); await p.screenshot({ path: `/home/claude/shots/${name}_jail.png` });
    console.log(name,'over?',await p.evaluate(()=>KT.G&&KT.G.over), 'errs', p.errs);
    await p.close();
  }}
  if(mode==='all'||mode==='win'){
    const p=await mk({width:1100,height:700},false); await p.evaluate(()=>{KT.SAVE.tutDone=true});
    await p.click('.mi[data-go=sel]'); await p.click('.mcard[data-i="0"]'); await p.click('.dopt[data-d="0"]'); await p.waitForTimeout(400); await p.click('#card'); await p.waitForTimeout(500);
    await p.evaluate(()=>{const G=KT.G; for(const c of G.cops){c.stun=999} for(const k of G.kids){G.p.x=k.x;G.p.y=k.y-6; }});
    await p.waitForTimeout(100);
    await p.evaluate(()=>{const G=KT.G; for(const k of G.kids){ if(!k.stolen){G.p.x=k.x;G.p.y=k.y-6;} } });
    for(let i=0;i<8;i++){ await p.evaluate(()=>{const G=KT.G; const k=G.kids.find(k=>!k.stolen); if(k){G.p.x=k.x;G.p.y=k.y-6;} }); await p.waitForTimeout(80);}
    await p.waitForTimeout(1300); await p.screenshot({ path: `/home/claude/shots/win_vanarrive.png` });
    await p.evaluate(()=>{const G=KT.G; G.p.x=G.van.x; G.p.y=G.van.y-8;}); await p.waitForTimeout(1600);
    await p.waitForTimeout(1500); await p.screenshot({ path: `/home/claude/shots/win_van1.png` });
    await p.waitForTimeout(800); await p.screenshot({ path: `/home/claude/shots/win_van2.png` });
    console.log('win errs',p.errs, await p.evaluate(()=>JSON.stringify(KT.SAVE)));
  }
  if(mode==='all'||mode==='maps'){
    const p=await mk({width:1300,height:800},false);
    for(let i=0;i<12;i++){ await p.evaluate(i=>{ startLevel(i,2) },i).catch(async()=>{}); }
    console.log('maps (startLevel not global?)');
  }
  await b.close();
})();
