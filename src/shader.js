// ===== SHADERS: the light of a level, worked out on the graphics chip =====
// Three pictures lie on top of each other: `cv` (the level and everybody in it), the shader picture and `top` (signs, rain, words). The level is
// never copied into the graphics chip while you play: that copy is what made the old WebGL version lag on the iPad. Instead the shader picture is see-through. Every point of
// it says how much of the level stays visible and which light is added, and the browser lays it over the level. The chip only gets the
// painted level once, while it loads: out of that come the bumps in the floor (`nrm`), what shines and what blocks light (`geo`) and all lamps (`lamp`).
// Each frame: every moving light is added into a small picture (`acc`), shadows included, then one pass turns that into the shader picture.
// Without WebGL, or with shaders OFF, FX.paint in fx.js draws the plain night instead.
const SHADERS = ['high', 'medium', 'low', 'off'];
// k: shader points per point on the screen, max: at most this many, steps: how finely shadows are looked for, folk: people cast a shadow in torch light
const SHQ = { high: { k: 1, max: 1e6, acc: .6, steps: 20, folk: 4 }, medium: { k: .6, max: 5e5, acc: .7, steps: 13, folk: 0 }, low: { k: .34, max: 2e5, acc: 1, steps: 9, folk: 0 } };
// gloss: how polished the floor is, bump: how strongly light catches relief, fog: mist near the ground, mist: its colour
const SURFACE = {
  park: { gloss: .06, bump: 1.1, fog: .55, mist: [.5, .64, .8] }, school: { gloss: .62, bump: .7, fog: .12, mist: [.6, .8, .8] }, pool: { gloss: .7, bump: .7, fog: .42, mist: [.45, .8, .95] }, mall: { gloss: .95, bump: .55, fog: .16, mist: [.8, .55, .95] },
  market: { gloss: .7, bump: .6, fog: .14, mist: [.65, .8, .95] }, library: { gloss: .3, bump: .9, fog: .2, mist: [.95, .8, .6] }, office: { gloss: .3, bump: .8, fog: .12, mist: [.6, .75, 1] }, cinema: { gloss: .25, bump: .9, fog: .3, mist: [.95, .55, .6] },
  station: { gloss: .6, bump: .9, fog: .4, mist: [.85, .75, .65] }, museum: { gloss: .9, bump: .7, fog: .16, mist: [.95, .85, .7] }, fair: { gloss: .1, bump: 1.1, fog: .45, mist: [.75, .62, .95] }, airport: { gloss: 1, bump: .5, fog: .14, mist: [.65, .8, 1] },
};
const GW = 1024, GH = 736, GP = 96; // the painted level in points, with its rim
const GL_HEAD = 'precision highp float;varying vec2 v;';
const GL_VS = 'attribute vec2 p;varying vec2 v;uniform float flip;void main(){v=p;gl_Position=vec4((p*2.-1.)*vec2(1.,flip),0.,1.);}';
const GL_BOX = 'attribute vec2 p;varying vec2 v;uniform vec4 box,cam;void main(){v=box.xy+p*box.zw;gl_Position=vec4((v-cam.xy)*cam.zw*2.-1.,0.,1.);}'; // v: the place in the level
const GL_UV = 'vec2 uv(vec2 w){return (w+96.)/vec2(1024.,736.);}';
const GLSL = {
  // relief from the painted picture: dark lines are grooves, bright spots stick out
  relief: ['', `uniform sampler2D src;uniform vec2 px;float h(float x,float y){return dot(texture2D(src,v+vec2(x,y)*px).rgb,vec3(.3,.5,.2));}
void main(){float a=h(-1.,-1.),b=h(0.,-1.),c=h(1.,-1.),d=h(-1.,0.),e=h(1.,0.),f=h(-1.,1.),g=h(0.,1.),i=h(1.,1.);vec2 n=vec2(a+2.*d+f-c-2.*e-i,a+2.*b+c-f-2.*g-i);n/=1.+length(n);gl_FragColor=vec4(n*.5+.5,h(0.,0.),1.);}`],
  // one soft round light without shadows: what you, the kids and the loot need to be seen
  glow: ['box', `uniform vec4 l;uniform vec3 col;void main(){float q=clamp(1.-distance(v,l.xy)/l.w,0.,1.);gl_FragColor=vec4(col*q*q*(1.6-.6*q)*.5,0.);}`],
  // a light with real shadows: from the light towards each point, always jumping as far as nothing can be in the way
  beam: ['box', `uniform vec4 l,cone,mat,bar;uniform vec3 col;uniform sampler2D geo,nrm;
#if FOLK>0
uniform vec4 who[FOLK];
#endif
${GL_UV}
float shade(vec2 d,float D){float t=4.,s=1.,E=D-10.-14.*max(0.,-d.y);for(int i=0;i<STEPS;i++){if(t>=E)break;vec2 o=l.xy+d*t;float h=texture2D(geo,uv(o)).r*64.;if(bar.z>0.){vec2 e=max(abs(o-bar.xy)-bar.zw,0.);h=min(h,length(e));}if(t>13.)s=min(s,h*mat.w/(D-t+4.)+1.-smoothstep(0.,16.,E-t));t+=max(h,3.);}return smoothstep(.05,1.,s);}
void main(){vec2 r=v-l.xy;float D=length(r);if(D>l.w)discard;vec2 d=r/max(D,.01);float x=D/l.w,a,c=1.;
if(cone.z>-1.){float q=dot(d,cone.xy);c=smoothstep(cone.z-.012,cone.z+cone.w,q);if(c<=0.)discard;float hot=smoothstep(cone.z,1.,q);a=smoothstep(1.,.72,x)*mix(.16,1.,smoothstep(.02,.34,x))*(1.2-.55*x)*(.62+.6*hot*hot);}else{float q=1.-x;a=q*q*(1.7-.7*q);}
if(cone.z<=-1.&&cone.w>0.){float q=dot(d,cone.xy);a*=.28+1.5*pow(max(0.,q*.5+.5),6.);}
float s=shade(d,D);
#if FOLK>0
for(int i=0;i<FOLK;i++){vec2 o=who[i].xy-l.xy;float f=dot(o,d);if(who[i].z>0.&&f>6.&&D>f){float w=abs(o.x*d.y-o.y*d.x);s*=1.-(1.-smoothstep(who[i].z*.55,who[i].z*(1.+(D-f)*.006),w))*.78*smoothstep(0.,8.,D-f)*(1.-smoothstep(60.,170.,D-f)*.6);}}
#endif
float air=a*s*c;
#ifdef FINE
vec3 n=texture2D(nrm,uv(v)).xyz;n.xy=(n.xy-.5)*2.*mat.x;float gl=texture2D(geo,uv(v)).b;vec3 L=normalize(vec3(-r,l.z)),H=normalize(L+vec3(0.,.42,.9)),N=normalize(vec3(n.xy,1.));
float rel=clamp(1.+dot(n.xy,-d)*min(D/l.z,2.2),.25,2.4),sp=pow(max(dot(N,H),0.),46.)*gl*1.5;gl_FragColor=vec4(col*air*(rel+sp)*.5,air*mat.z);
#else
gl_FragColor=vec4(col*air*.5,air*mat.z);
#endif
}`],
  // which way the lamp light comes from, kept in four halves because light can only be added
  side: ['box', `uniform vec4 l;uniform sampler2D geo;void main(){vec2 r=l.xy-v;float D=length(r),q=clamp(1.-D/l.w,0.,1.);vec2 d=r/max(D,8.)*q*q*l.z;gl_FragColor=vec4(max(d,0.),max(-d,0.))*.7;}`],
  // everything together: how much of the level you see (alpha) and the light on top of it (rgb)
  final: ['', `uniform vec4 cam,amb,dyn,mat;uniform vec3 mist,bolt,edge;uniform vec2 size;uniform float T,wet,mirror;uniform sampler2D geo,nrm,alb,soft,lamp,side,acc,noise;
${GL_UV}
void main(){vec2 w=cam.xy+v*cam.zw,u=uv(w);vec4 A=texture2D(acc,v),g=texture2D(geo,u);vec3 base=texture2D(soft,u).rgb;float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);
vec3 lit=texture2D(lamp,u).rgb*2.*dyn.x;vec3 add=vec3(0.);float water=g.g*in_,gloss=clamp(g.b+wet*.4*step(.01,g.b),0.,1.)*in_;vec2 n=vec2(0.);
vec4 z1=texture2D(noise,w*.0031+vec2(T*.011,T*.006)),z2=texture2D(noise,w*.0067+vec2(-T*.013,T*.009));
#ifdef FINE
n=(texture2D(nrm,u).xy-.5)*2.;vec4 sd=texture2D(side,u);vec2 from=(sd.xy-sd.zw)*1.43;vec2 rip=(texture2D(noise,w*.013+vec2(T*.03,-T*.021)).rg+texture2D(noise,w*.019-vec2(T*.027,T*.017)).gr-1.);
n=mix(n,rip*.9,water);float sum=length(from);lit*=clamp(1.+dot(n,from/max(sum,.05))*mat.y*1.5*min(1.,sum*4.),.3,2.);
#endif
vec3 L=lit+A.rgb*2.;
#ifdef FINE
// polished floors: lamps and torches stretch out towards you
vec2 off=n*vec2(20.,26.);vec3 r1=texture2D(lamp,uv(w+off+vec2(0.,-24.))).rgb*2.*dyn.x+texture2D(lamp,uv(w+off*1.6+vec2(0.,-46.))).rgb*dyn.x;float rl=dot(r1,vec3(.34));add+=r1*rl*gloss*.3;
vec3 r2=texture2D(acc,v+(n*18.+vec2(0.,-14.))/cam.zw).rgb;add+=r2*dot(r2,vec3(.5))*gloss*.22;
#endif
#ifdef MIRROR
// the wall behind a polished floor stands upside down in it
float far=g.a*64.;if(gloss>.02&&far<60.&&water<.5){vec2 m=vec2(w.x+n.x*5.,w.y-far*2.-2.+n.y*5.);vec2 mu=uv(m);vec3 q=texture2D(alb,mu).rgb*(amb.a*.8+texture2D(lamp,mu).rgb*2.4*dyn.x+texture2D(acc,(m-cam.xy)/cam.zw).rgb);add+=q*gloss*mirror*pow(1.-far/60.,1.4);}
#endif
#ifdef FINE
// moving light on the bottom of the water, and its glitter
if(water>.01){float k=1.-abs(z1.r+texture2D(noise,w*.011-vec2(T*.02,0.)).g-1.);float k2=1.-abs(texture2D(noise,w*.017+vec2(0.,T*.03)).r+texture2D(noise,w*.014+vec2(T*.024,T*.01)).g-1.);float ca=pow(max(k*k2,0.),5.);add+=(vec3(.25,.6,.7)*(amb.a*.24)+min(L,.9)*vec3(.3,.62,.7)*.42)*ca*water;}
#endif
vec3 see=amb.rgb*amb.a+L;see*=1.+bolt*(1.+dot(n,vec2(-.7,-.7))*1.4);
float hi=max(see.r,max(see.g,see.b)),lo=min(see.r,min(see.g,see.b)),keep=min(1.,mix(lo,hi,.45));
add+=max(see-keep,0.)*base*1.15;
add+=amb.rgb*.018;
// mist and light hanging in the air
float f=z1.r*z2.g*2.6;f=f*f*mat.z;vec3 hue=A.rgb/(max(A.r,max(A.g,A.b))+.02);add+=mist*f*(amb.rgb*amb.a*.22+L*.3)+hue*A.a*(.62+.75*z2.r);
#ifdef FINE
add+=L*L*.022;
#endif
// dark edges, red while they are after you
vec2 e=(v-.5)*vec2(1.02,1.08);float ed=dot(e,e)*2.;float vg=1.-smoothstep(.22,1.05,ed)*edge.x;keep*=vg;add*=vg;float hw=smoothstep(.16,.8,ed)*edge.y;keep*=1.-hw;add=add*(1.-hw)+vec3(1.,.07,.12)*(edge.z+hw*.035);
#ifdef FINE
float gr=fract(sin(dot(floor(v*size),vec2(12.9898,78.233))+fract(T)*43.)*43758.5453)-.5;add+=gr*.014*(.4+hi*.5);
#else
add+=(fract(sin(dot(floor(v*size),vec2(12.9898,78.233)))*43758.5453)-.5)*.006;
#endif
add=clamp(add,0.,1.);add=add/(1.+max(add.r,max(add.g,add.b))*.35);
float top=max(add.r,max(add.g,add.b));gl_FragColor=vec4(add,1.-keep*(1.-top));}`],
};

const SHADE = {
  gl: null, cv: null, top: null, dead: false, P: {}, G: null,
  level() { const s = SAVE.shader; return SHADERS.includes(s) ? s : SAVE.light === 'low' ? 'low' : 'high'; },
  on() { return !this.dead && this.level() !== 'off' && !!this.gl && this.G === G; },
  show(on) { on = on && this.on(); for (const c of [this.cv, this.top]) if (c) setSty(c, 'display', on ? 'block' : 'none'); },
  size() { if (!this.top) return; this.top.width = cv.width; this.top.height = cv.height; },
  init() { // the two pictures over the level. Made once, the first time a level needs them
    if (this.gl || this.dead) return;
    const mk = () => { const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:none;pointer-events:none'; return c; };
    const c = this.cv = mk(), o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }; let gl = null; try { gl = c.getContext('webgl', o); } catch (e) { }
    if (!gl || gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision < 23) { this.dead = true; return; }
    this.top = mk(); this.octx = this.top.getContext('2d'); cv.after(c, this.top); this.gl = gl; this.size();
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; this.show(false); }); // the iPad took the chip away: plain night until it comes back
    c.addEventListener('webglcontextrestored', () => { this.dead = false; this.P = {}; this.G = this.tx = this.acc = null; if (G && !G.over) try { this.load(); this.show(FXON); } catch (e) { this.fail(e); } });
  },
  fail(e) { console.warn('shaders off:', e); this.dead = true; this.show(false); },
  prog(name, q) { // compiled once per level of quality
    const key = name + q, gl = this.gl; if (this.P[key]) return this.P[key]; const Q = SHQ[q], [kind, fs] = GLSL[name], def = `#define STEPS ${name === 'beam' && q === 'bake' ? 48 : Q ? Q.steps : 1}\n#define FOLK ${Q && Q.folk || 0}\n${Q && q !== 'low' ? '#define FINE\n' : ''}${q === 'high' ? '#define MIRROR\n' : ''}`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, kind ? GL_BOX : GL_VS), b = sh(gl.FRAGMENT_SHADER, def + GL_HEAD + fs);
    gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ' ' + (gl.getShaderInfoLog(b) || gl.getShaderInfoLog(a) || gl.getProgramInfoLog(p)));
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return this.P[key] = { p, u };
  },
  use(name, q) { const P = this.prog(name, q); this.gl.useProgram(P.p); return P.u; },
  tex(w, h, src, repeat) { // src: a canvas, raw bytes or nothing (to be drawn into)
    const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    src && src.getContext ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src || null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t;
  },
  target(w, h) { const gl = this.gl, t = this.tex(w, h), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; },
  into(T) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, T ? T.f : null); T ? gl.viewport(0, 0, T.w, T.h) : gl.viewport(0, 0, this.cv.width, this.cv.height); },
  bind(u, list) { const gl = this.gl; let i = 0; for (const k in list) if (u[k]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, list[k]); gl.uniform1i(u[k], i++); } },
  quad() { this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); },
  noise() { // soft clouds that tile, two different ones
    const N = 128, d = new Uint8Array(N * N * 4), at = (x, y, p, s) => { const g = N / p, X = x / g, Y = y / g, i = Math.floor(X), j = Math.floor(Y), f = X - i, e = Y - j, a = f * f * (3 - 2 * f), b = e * e * (3 - 2 * e), h = (m, n) => hsh(m % p, n % p, s); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; for (let c = 0; c < 2; c++) d[i + c] = 255 * (at(x, y, 6, 200 + c) * .5 + at(x, y, 13, 210 + c) * .3 + at(x, y, 31, 220 + c) * .2); d[i + 3] = 255; } return this.tex(N, N, d, true);
  },
  geo() { // one point per 4: how far to the nearest thing that blocks light, water, polish, how far below a wall
    const W = GW / 4, H = GH / 4, d = new Uint8Array(W * H * 4), g = G.grid, S = SURFACE[G.map.theme] || SURFACE.park, wet = ['pool', 'pond', 'fountain'].includes(G.th.W), at = (x, y) => (g[y] || '')[x] || '#', gate = (x, y) => 'VCX'.includes(at(x, y));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i * 4 + 2 - GP, y = j * 4 + 2 - GP, tx = Math.floor(x / TILE), ty = Math.floor(y / TILE), ch = at(tx, ty), o = (j * W + i) * 4; let m = 64;
      if (opaqueAt(tx, ty)) m = 0; else for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) if (opaqueAt(tx + a, ty + b)) m = Math.min(m, Math.hypot(Math.max((tx + a) * TILE - x, 0, x - (tx + a + 1) * TILE), Math.max((ty + b) * TILE - y, 0, y - (ty + b + 1) * TILE)));
      const floor = '.,KPG'.includes(ch) || gate(tx, ty); let far = 64; if (floor) for (let b = 1; b < 3; b++) if (at(tx, ty - b) === '#') { far = y - (ty - b + 1) * TILE; break; } else if (!'.,KPG'.includes(at(tx, ty - b))) break;
      d[o] = m * 255 / 64; d[o + 1] = ch === 'W' && wet ? 255 : 0; d[o + 2] = floor ? 255 * S.gloss : ch === 'W' && wet ? 255 : 0; d[o + 3] = Math.min(255, far * 255 / 64); }
    for (const [x, y, w] of (G.storm && G.storm.pools) || []) for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = Math.hypot(i * 4 + 2 - GP - x, (j * 4 + 2 - GP - y) * 2.2) / (w * 1.25), o = (j * W + i) * 4; if (q < 1 && d[o + 2]) d[o + 2] = Math.max(d[o + 2], 255 * Math.min(1, (1 - q) * 3)); }
    return this.tex(W, H, d);
  },
  load() { // once per level, while it loads
    this.G = null; if (this.level() === 'off') return; this.init(); if (this.dead) return; const gl = this.gl, q = this.level();
    try {
      if (!this.tx) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.nrm = this.target(GW * 2, GH * 2); this.lamp = this.target(GW / 2, GH / 2); this.side = this.target(GW / 4, GH / 4); this.tx = { noise: this.noise() }; this.big = document.createElement('canvas'); this.small = [document.createElement('canvas'), document.createElement('canvas')]; }
      const pic = (c, k) => { const w = GW * k, h = GH * k; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const o = c.getContext('2d'); o.imageSmoothingQuality = 'high'; return o; }, pr = G.pr, X = this.tx;
      for (const k of ['geo', 'alb', 'soft']) if (X[k]) gl.deleteTexture(X[k]);
      pic(this.big, 2).drawImage(pr.cv, 0, 0, GW * 2, GH * 2); pic(this.small[0], 1).drawImage(this.big, 0, 0, GW, GH); pic(this.small[1], .125).drawImage(this.small[0], 0, 0, GW / 8, GH / 8);
      X.geo = this.geo(); X.alb = this.tex(0, 0, this.small[0]); X.soft = this.tex(0, 0, this.small[1]); X.nrm = this.nrm.t; X.lamp = this.lamp.t; X.side = this.side.t;
      gl.disable(gl.BLEND); const src = this.tex(0, 0, this.big); this.into(this.nrm); let u = this.use('relief', ''); gl.uniform1f(u.flip, 1); gl.uniform2f(u.px, .5 / GW, .5 / GH); this.bind(u, { src }); this.quad(); gl.deleteTexture(src);
      const all = [-GP, -GP, 1 / GW, 1 / GH]; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0); this.into(this.lamp); gl.clear(gl.COLOR_BUFFER_BIT);
      for (const l of G.lamps) if (!l.dead) this.lampLight(l, all, 'bake', 1);
      this.into(this.side); gl.clear(gl.COLOR_BUFFER_BIT); u = this.use('side', ''); gl.uniform4fv(u.cam, all); for (const l of G.lamps) if (!l.dead && l.kind) { const r = l.r * 1.35; gl.uniform4f(u.l, l.x, l.y, l.k, r); gl.uniform4f(u.box, l.x - r, l.y - r, r * 2, r * 2); this.quad(); }
      for (const n of ['glow', 'beam', 'final']) this.prog(n, n === 'glow' ? '' : q); if (gl.getError()) throw new Error('gl error'); this.G = G;
    } catch (e) { this.fail(e); }
  },
  mixCol: (c, k) => { const m = Math.max(...c); return c.map(v => (.35 + .65 * v / m) * k); }, // coloured, but never so much that the level turns into one colour
  lampLight(l, cam, q, on) { if (l.kind) this.beam(q, cam, l.x, l.y, l.kind === 'low' ? 20 : 30, l.r * 1.35, this.mixCol(l.col, l.k * 1.55 * on), null, 0, 16); else this.glow(cam, l.x, l.y, l.r * 1.1, this.mixCol(l.col, l.k * (.45 + (l.tk ?? .3)) * on)); },
  glow(cam, x, y, r, col) { const gl = this.gl, u = this.use('glow', ''); gl.uniform4fv(u.cam, cam); gl.uniform4f(u.box, x - r, y - r, r * 2, r * 2); gl.uniform4f(u.l, x, y, 0, r); gl.uniform3fv(u.col, col); this.quad(); },
  beam(q, cam, x, y, z, r, col, cone, vol = 0, hard = 16, who) { // cone: [direction x, y, cosine of half its width, softness]
    const gl = this.gl, u = this.use('beam', q); gl.uniform4fv(u.cam, cam); gl.uniform4f(u.box, x - r, y - r, r * 2, r * 2); gl.uniform4f(u.l, x, y, z, r); gl.uniform3fv(u.col, col); gl.uniform4fv(u.cone, cone || [1, 0, -1, 0]); gl.uniform4f(u.mat, this.bump, 0, vol, hard);
    { const T = G.train, S = T && trainSpan(T), a = S && Math.max(-GP, S[0]), b = S && Math.min(GW - GP, S[1]); if (S && b > a) gl.uniform4f(u.bar, (a + b) / 2, T.my, (b - a) / 2, TILE); else gl.uniform4f(u.bar, 0, 0, 0, 0); } // the night train blocks light like a wall (middle, half size)
    this.bind(u, { geo: this.tx.geo, nrm: this.nrm.t }); if (u.who) { const a = new Float32Array(16); (who || []).slice(0, 4).forEach((e, i) => a.set([e.x, e.y, 9, 0], i * 4)); gl.uniform4fv(u.who, a); } this.quad();
  },
  frame() { // called with the camera set. Everything drawn after this goes on the top picture
    const q = this.level(), Q = SHQ[q], gl = this.gl, [cx, cy, Z] = G.camInfo, [ox, oy] = G.camOff || [0, 0], t = G.t, p = G.p, N = G.night, S = SURFACE[G.map.theme] || SURFACE.park, off = G.blackT > 0; this.bump = S.bump;
    const k = Math.min(Q.k, Math.sqrt(Q.max / (VW * VH))), W = Math.ceil(VW * k), H = Math.ceil(VH * k), aw = Math.ceil(W * Q.acc), ah = Math.ceil(H * Q.acc); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; }
    if (!this.acc || this.acc.w !== aw || this.acc.h !== ah) { if (this.acc) { gl.deleteTexture(this.acc.t); gl.deleteFramebuffer(this.acc.f); } this.acc = this.target(aw, ah); }
    const x0 = cx - (VW / 2 + ox) / Z, y0 = cy - (VH / 2 + oy) / Z, vw = VW / Z, vh = VH / Z, cam = [x0, y0, 1 / vw, 1 / vh], seen = (x, y, r) => x + r > x0 && x - r < x0 + vw && y + r > y0 && y - r < y0 + vh;
    this.into(this.acc); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (const [x, y, r, a] of revealed()) if (seen(x, y, r)) this.glow(cam, x, y, r * 1.1, [a * .62, a * .64, a * .68]);
    for (const l of G.lamps) if (l.dead && !off && seen(l.x, l.y, l.r)) this.lampLight(l, cam, q, l.on = badLamp(l, t));
    const crowd = Q.folk ? [p.hidden || p.crawl ? null : p, ...G.kids, ...(G.folk || []), ...G.cops] : [];
    for (const o of G.cops) { if (!torchOn(o) || !seen(o.x, o.y, G.cop.viewR)) continue; const b = torchBeam(o, 26), r = b.R, col = b.hot ? [1.5, .62, .52] : b.sus ? [1.5, 1.05, .6] : [1.3, 1.2, 1.02], c = [Math.cos(o.face), Math.sin(o.face), Math.cos(G.cop.viewA), .09];
      const who = crowd.filter(e => e && e !== o && !e.stolenGone && !(e.enterDelay > 0) && (e.x - o.x) * c[0] + (e.y - o.y) * c[1] > 0 && dist(e.x, e.y, o.x, o.y) < r).sort((a, d) => dist(a.x, a.y, o.x, o.y) - dist(d.x, d.y, o.x, o.y)); this.beam(q, cam, o.x, o.y, 26, r, col, c, .085, 26, who); }
    if (G.vanT >= 0 && G.vanArr > 0) { const v = G.van, V = G.vanNow, a = G.vanArr; if (V) this.glow(cam, V.x + Math.cos(V.ang) * 34, V.y + Math.sin(V.ang) * 34, 120, [.8, .74, .6]); this.glow(cam, v.x, v.y, 140, (G.hot ? [1, .3, .26] : [.45, 1, .6]).map(c => c * a * .8)); }
    if (G.policeIn && !G.tut) { // two turning lamps outside the door they came through. Tables and shelves throw long shadows that sweep through the room
      const d = G.door, x = d.x - d.dx * 18, y = d.y - d.dy * 18, a = t * 3.3, s = hunted() ? .75 : 1.1; if (seen(x, y, 420)) for (const [col, r] of [[[1.5, .2, .26], 0], [[.28, .46, 1.7], Math.PI]]) this.beam(q, cam, x, y, 40, 420, col.map(c => c * s), [Math.cos(a + r), Math.sin(a + r), -1, 1], .03, 14);
      const dg = DANGER(), near = clamp(1.15 - dist(p.x, p.y, d.x, d.y) / 900, .25, 1), [rd, bl] = policeBeat(t); for (const [f, col, e] of [[rd, [1, .12, .18], -1], [bl, [.16, .34, 1], 1]]) this.glow(cam, x0 + vw * (.5 + e * .56), y0 + vh * .4, vw * .5, col.map(c => c * f * (.16 + .26 * dg) * near));
    }
    this.into(null); gl.disable(gl.BLEND); const u = this.use('final', q), dk = Math.min(.92, N.dark + .05 + (off ? .12 : 0)), m = Math.max(...N.amb), hue = N.amb.map(v => .62 + .38 * v / m), b = boltLight(), dg = DANGER(), fl = .965 + Math.sin(t * 9) * .012 + Math.sin(t * 23.7) * .012;
    gl.uniform1f(u.flip, -1); gl.uniform4f(u.cam, x0, y0, vw, vh); gl.uniform4f(u.amb, ...hue, 1 - dk); gl.uniform4f(u.dyn, off ? 0 : fl, 0, 0, 0); gl.uniform4f(u.mat, S.gloss, S.bump, S.fog * (G.storm ? 1.5 : 1) * (hunted() ? .6 : 1), 0); gl.uniform3fv(u.mist, S.mist); gl.uniform3f(u.bolt, b * 1.1, b * 1.25, b * 1.6); gl.uniform3f(u.edge, .8, Math.min(1, HEAT.weight() * 1.6), dg > 0 && !G.over ? dg * (.03 + .015 * Math.sin(t * 9)) : 0);
    gl.uniform2f(u.size, W, H); gl.uniform1f(u.T, t % 1000); gl.uniform1f(u.wet, G.storm ? 1 : 0); gl.uniform1f(u.mirror, .55); this.bind(u, { geo: this.tx.geo, nrm: this.nrm.t, alb: this.tx.alb, soft: this.tx.soft, lamp: this.lamp.t, side: this.side.t, acc: this.acc.t, noise: this.tx.noise }); this.quad();
    const M = ctx.getTransform(), o = this.octx; o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, this.top.width, this.top.height); o.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.restore(); o.save(); o.setTransform(M); ctx = o;
  },
  // ----- too slow? -----
  auto() { return SAVE.autoShader !== false; },
  acc_: 0, n_: 0,
  watch(sec) { // real seconds since the last frame. Under 20 frames a second for two seconds: one level down, and off after low
    if (!this.auto() || G.intro || G.over || sec > 1 || this.level() === 'off') { this.acc_ = this.n_ = 0; return; } this.acc_ += sec; this.n_++; if (this.acc_ < 2) return; const fps = this.n_ / this.acc_; this.acc_ = this.n_ = 0; if (fps < 20) this.lower();
  },
  lower() { const s = SHADERS[SHADERS.indexOf(this.level()) + 1]; this.set(s); SAVE.shaderCut = true; persist(); if (!hunted()) HUD.banner(s === 'off' ? 'SHADERS OFF|the game was too slow' : `SHADERS ON ${s.toUpperCase()}|the game was too slow`, 2.4); },
  set(s) { SAVE.shader = s; SAVE.shaderCut = false; this.acc_ = this.n_ = 0; if (!G) return; if (s === 'off') this.G = null; else if (this.G !== G) this.load(); else try { this.prog('beam', s); this.prog('final', s); } catch (e) { this.fail(e); } this.show(FXON); },
};
