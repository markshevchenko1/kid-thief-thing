// Shaders: every place at every level, stepping down under 20 fps (and only then, and only if you allow it), the settings, and a graphics chip that goes away
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [], p = await b.newPage({ viewport: { width: 590, height: 410 } });
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/shaders off|gl error|GL_INVALID/.test(m.text())) errs.push(m.text()); }); await p.route('**/fonts.g*/**', r => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(400);
  errs.push(...await p.evaluate(async () => {
    const out = [], ok = (v, s) => { if (!v) out.push(s); }, S = KT.SAVE, H = KT.SHADE, wait = ms => new Promise(f => setTimeout(f, ms)); Object.assign(S, { tutDone: true, snd: false }); let gl;
    const go = (m, l, storm = false) => { S.shader = l; KT.start(m, 2, 'front', storm); KT.UI.cur = 'game'; KT.HUD.paused = true; KT.G.intro = null; }, vis = c => c && c.style.display === 'block';
    ok(H.level() === 'high', 'high is not the start'); S.light = 'low'; ok(H.level() === 'low', 'an old LOW setting is forgotten'); delete S.light;
    const px = () => { const w = H.cv.width, h = H.cv.height, d = new Uint8Array(w * h * 4); KT.draw(); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); return d; };
    for (let m = 0; m < 12; m++) for (const l of ['high', 'medium', 'low', 'off']) {
      go(m, l, m === 0); KT.spawn(1); for (let i = 0; i < 40; i++) KT.step(1 / 60); KT.G.over = null; gl = H.gl; const name = `map ${m + 1} ${l}`; ok(H.on() === (l !== 'off'), name + ': on ' + H.on()); ok(vis(H.cv) === (l !== 'off') && vis(H.top) === (l !== 'off'), name + ': pictures'); if (l === 'off') { KT.draw(); continue; }
      const d = px(); let bad = 0, dark = 0, n = d.length / 4; for (let i = 0; i < d.length; i += 4) { if (Math.max(d[i], d[i + 1], d[i + 2]) > d[i + 3] + 1) bad++; if (d[i + 3] > 245 && d[i] + d[i + 1] + d[i + 2] < 24) dark++; } ok(!bad, `${name}: ${bad} points brighter than their alpha`); ok(dark < n * .35, `${name}: ${(dark / n * 100).toFixed(0)}% is black`); ok(!gl.getError(), name + ': gl error');
    }
    // the way down
    const run = (fps, s) => { for (let t = 0; t < s; t += 1 / fps) { H.watch(1 / fps); KT.PERF.watch(Math.min(.05, 1 / fps)); } };
    go(3, 'high'); run(24, 12); ok(S.shader === 'high', '24 fps lowers shaders'); H.watch(5); run(60, 3); ok(S.shader === 'high', 'one long pause lowers shaders');
    for (const want of ['medium', 'low', 'off']) { H.acc_ = H.n_ = 0; run(15, 2.2); ok(S.shader === want, `15 fps: ${S.shader} instead of ${want}`); KT.draw(); } run(15, 5); ok(S.shader === 'off' && !H.on() && !vis(H.cv), 'not off'); ok(S.shaderCut, 'settings do not know why');
    S.autoShader = false; H.set('high'); ok(H.on() && !S.shaderCut, 'cannot go back to high during a job'); const w = document.getElementById('cv').width; Object.assign(KT.PERF, { done: false, i: 0, slow: 0, wait: 0 }); run(10, 12); ok(S.shader === 'high' && document.getElementById('cv').width === w, 'changes although it may not');
    // settings
    KT.UI.setTab = 'graphics'; KT.UI.renderSettings(); const q = s => document.querySelector('#setBody ' + s); ok(document.querySelectorAll('#setBody [data-sh]').length === 4 && !q('[data-lq]'), 'levels in settings'); q('[data-sh=medium]').click(); ok(S.shader === 'medium' && q('[data-sh=medium]').classList.contains('yel'), 'tap on medium'); q('[data-tick=autoShader]').click(); ok(H.auto(), 'switch on'); q('[data-tick=autoShader]').click(); ok(!H.auto(), 'switch off');
    // the chip goes away and comes back
    KT.draw(); const x = gl.getExtension('WEBGL_lose_context'); x.loseContext(); await wait(100); ok(!H.on() && !vis(H.cv), 'still on without a chip'); KT.draw(); x.restoreContext(); await wait(300); ok(H.on() && vis(H.cv), 'does not come back'); KT.draw(); ok(!gl.getError(), 'gl error after coming back');
    KT.UI.go('menu'); await wait(900); ok(!vis(H.cv) && !vis(H.top), 'shaders over the menu'); return out;
  }));
  console.log('errors', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})();
