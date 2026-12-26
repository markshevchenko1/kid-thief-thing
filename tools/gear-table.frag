#version 300 es
precision highp float; precision highp int;
uniform vec2 R, OFF; uniform int WHO; uniform int AA; out vec4 O;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float sM(float a,float b,float k){return -sm(-a,-b,k);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xy)-r,abs(p.z)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}

// materials: 1 table 2 knit 3 leather 4 canvas 5 cash 6 steel 7 plastic 8 paper band 9 webbing 10 black hole 11 screen
vec2 mn(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 loc(vec3 p,vec3 o,float a){p-=o;p.xz=rot(a)*p.xz;return p;}
float sd2box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 mL(vec3 p){return loc(p,vec3(-1.15,0,1.05),.20);}
float cell(vec2 q,vec2 r){return (length(q/r)-1.)*min(r.x,r.y);}
float slot2(vec2 q){
  if(WHO==2){vec2 a=vec2(abs(q.x)-.40,q.y+.16);a.x+=.03*sign(q.x);return cell(a,vec2(.21,.155));}
  if(WHO==4||WHO==8){vec2 a=vec2(abs(q.x)-.37,q.y+.20);a=rot(WHO==8?-.0:.12)*a;float d=cell(a,vec2(.26,.15));if(WHO==4)d=min(d,cell(q-vec2(0,.50),vec2(.30,.11)));return d;}
q.y+=.10*q.x*q.x;return sd2box(q-vec2(0,-.18),vec2(.62,.135),.13);}
vec2 bala(vec3 p){
  vec3 q=mL(p);if(length(q)>2.6)return vec2(length(q)-2.3,2.);
  float w=.98-.10*smoothstep(.2,1.0,q.z)+.05*smoothstep(1.1,1.7,q.z)+.03*sin(q.z*5.+1.); 
  float d2=q.z<-.35?length(vec2(q.x*(1.1/w)*.93,(q.z+.35)))-1.0*.98:abs(q.x)-w; d2=sM(d2,q.z-1.62-.06*sin(q.x*3.+.5),.12);
  float f=(fbm(vec3(q.x*1.6,1.,q.z*1.9))-.5)*.26*smoothstep(0.,-.5,d2)+.05*sin(q.x*2.3+q.z*3.8+3.*fbm(vec3(q.xz,2.)))*smoothstep(.4,1.,q.z);
  float top=.20+.16*smoothstep(0.,-.9,d2)+f; top+=.05*smoothstep(.10,.03,abs(slot2(q.xz)-.05));
  float v=max(d2,abs(q.y-top*.5)-top*.5+.09);vec2 e=vec2(d2+.12,abs(q.y-top*.5)-top*.5+.12);v=min(max(e.x,e.y),0.)+length(max(e,0.))-.12;
  float s=max(slot2(q.xz),.13-q.y);v=sM(v,-s,.05);
  float hem=0.*length(vec2(q.z-1.55-.06*sin(q.x*3.+.5),q.y-top*.72))-.0;
  if(WHO==2){float rp=length(vec2(d2+.02,q.y-top*.5))-.06;rp=max(rp,abs(q.z-.98)-9.);float ro=length(vec2(q.z-1.02-.10*q.x*q.x,q.y-top-.0))-.075+.02*sin(q.x*34.+q.y*20.);ro=max(ro,abs(q.x)-1.02);return mn(vec2(v*.55,2.),vec2(ro*.6,14.));}
  return vec2(v*.55,2.);
}
vec3 fc3(vec3 p){vec3 q=mL(p);q.yz=rot(-.05)*q.yz;return vec3(q.x,-q.z+.22,q.y+.12)/1.27;}
vec2 hard(vec3 p){
  vec3 h=fc3(p);float L=length(h-vec3(0,0,.3));if(L>1.8)return vec2(L-1.5,12.);vec3 q=vec3(abs(h.x),h.yz);
  if(WHO==3){
    vec3 g=h-vec3(0,.24,.42);g.z+=.42*g.x*g.x;float bx=box(g,vec3(.66,.25+.02*cos(g.x*5.),.20),.11);float nose=length(vec2(h.x*.9,h.y+.08))-.14;bx=sM(bx,-nose,.08);
    float inn=box(g-vec3(0,.0,.18),vec3(.56,.175,.07),.09);inn=sM(inn,-(nose-.07),.08);vec2 r=vec2(sM(bx,-inn,.02)*.7,15.);float ln=max(box(g-vec3(0,0,.10),vec3(.58,.20,.03),.03),-(nose-.05));r=mn(r,vec2(ln*.7,16.));
    float a=length(vec2(abs(h.x)-.92,h.y-.26+.10*sin(h.x*5.)))-.0;vec3 st=vec3(q.x-.95,h.y-.27-.12*sin(q.x*4.+2.),h.z-.17);r=mn(r,vec2(box(st,vec3(.36,.10,.035),.02)*.7,9.));
    float o=ell(h-vec3(0,-.62,.24),vec3(.43,.46,.44));o=sm(o,cap(h,vec3(0,-.26,.52),vec3(0,-.58,.62),.10,.17),.18);o=sm(o,cap(q,vec3(.22,-.62,.46),vec3(.52,-.70,.44),.15,.16),.10);r=mn(r,vec2(o*.8,15.));
    vec3 vp=h-vec3(0,-.62,.74);float va=cyl(vp,.155,.07,.02);va=max(va,-max(cyl(vp-vec3(0,0,.05),.118,.04,.005),.012-abs(mod(vp.y+.02,.04)-.02)));r=mn(r,vec2(va,15.));
    vec3 c=q-vec3(.70,-.74,.52);c.xz=rot(-.50)*c.xz;c.yz=rot(-.15)*c.yz;float cy=cyl(c,.275,.125,.03),gr=length(c.xy);cy=max(cy,-max(abs(gr-.212)-.012,-(c.z-.105)));cy=max(cy,-max(length(mod(c.xy+.0275,.055)-.0275)-.014,max(gr-.17,-(c.z-.10))));cy-=.006*step(.24,gr)*sin(atan(c.x,c.y)*46.);r=mn(r,vec2(cy*.8,17.));
    return r*vec2(1.27,1.);}
  float o;
  if(WHO==9){ o=ell(h-vec3(0,-.05,-.05),vec3(.80,1.12,.86));o=sM(o,-(.0-h.z*0.+ (abs(h.y+.02)-.0)*0.+1.),.01);o=sM(o,(h.z-.70+.10*abs(h.x)),.10);
    o=min(o,max(abs(h.x)-.030,o-.028));o=min(o,max(abs(h.y-.42+.0*h.x)-.05,o-.030)); for(int i=0;i<5;i++){float y=.42;float x=float(i)*.17;o=min(o,length(vec3(q.x-x,h.y-y,o))-.030);} for(int i=0;i<4;i++)o=min(o,length(vec3(q.x-.0-.10,h.y+.25+float(i)*.20,o))-.026);
  } else if(WHO==6){ o=ell(h-vec3(0,.12,-.02),vec3(.76,.98,.86));o=sm(o,ell(h-vec3(0,-.45,.10),vec3(.60,.72,.70)),.4);o=sM(o,-ell(q-vec3(.31,.06,.98),vec3(.24,.17,.20)),.16);o=sm(o,cap(h,vec3(0,.30,.76),vec3(0,-.22,.84),.03,.07),.25);
  } else { o=ell(h-vec3(0,.18,-.02),vec3(.72,.92,.90)); o=sm(o,ell(h-vec3(0,-.38,.16),vec3(.53,.80,.68)),.35); o=sm(o,ell(h-vec3(0,-.95,.55),vec3(.17,.15,.19)),.35);
    o=sm(o,ell(q-vec3(.40,-.20,.50),vec3(.15,.13,.2)),.3); o=sm(o,cap(q,vec3(.10,.19,.80),vec3(.42,.17,.62),.06,.06),.2); o=sM(o,-(ell(q-vec3(.31,.0,.94),vec3(.20,.13,.18))),.16); o=sm(o,cap(h,vec3(0,.14,.78),vec3(0,-.27,.95),.03,.05),.17); }
  float m=max(abs(o)-.024,.12-h.z);vec2 e=vec2(q.x-.31,h.y);float ho;
  if(WHO==9)ho=sd2box(vec2(q.x-.33,h.y-.10),vec2(.22,.045),.03);
  else if(WHO==6){e.y-=.05;ho=cell(e,vec2(.185,.125));vec2 u=vec2(q.x,h.y);float k=1.;for(int i=0;i<3;i++){k=min(k,length(u-vec2(.14+.13*float(i),-.42+.04*float(i)))-.038);k=min(k,length(u-vec2(.10+.12*float(i),-.62+.06*float(i)))-.038);k=min(k,length(u-vec2(.0+.17*float(i),.66-.07*float(i)))-.038);}k=min(k,length(u-vec2(.08,-.82))-.038);ho=min(ho,k);}
  else if(WHO==5){e=rot(-.30)*e;ho=length(vec2(e.x*.36,e.y+.3*e.x*e.x))-.040;}
  else{e=rot(-.13)*e;ho=length(vec2(e.x*.40,e.y+.35*e.x*e.x))-.050;}
  m=sM(m,-max(ho,.3-h.z),.02);vec2 r=vec2(m*.7,12.);
  vec3 st=vec3(q.x-.90,h.y-.10-.10*sin(q.x*5.+1.),h.z-.16);r=mn(r,vec2(box(st,vec3(.28,.075,.03),.02)*.7,9.)); // strap
  return r*vec2(1.27,1.);
}

float glove(vec3 q){
  float d=box(q-vec3(0,.17,.10),vec3(.50,.17,.55),.16);d=sm(d,box(q-vec3(0,.17,.95),vec3(.42,.16,.45),.13),.16);
  float a[4];
  d=sm(d,cap(q,vec3(-.38,.17,-.35),vec3(-.60,.13,-1.10),.135,.115),.07);d=sm(d,cap(q,vec3(-.13,.18,-.40),vec3(-.20,.20,-1.38),.14,.12),.07);
  d=sm(d,cap(q,vec3(.13,.18,-.40),vec3(.16,.14,-1.42),.14,.12),.07);d=sm(d,cap(q,vec3(.38,.17,-.35),vec3(.50,.17,-1.22),.135,.115),.07);
  d=sm(d,cap(q,vec3(-.40,.17,.30),vec3(-.92,.15,-.20),.16,.125),.12);
  d+=.035*(fbm(q*3.6)-.5)+.014*sin(q.z*17.+3.*n3(q*3.))*smoothstep(-.3,-.8,q.z)*smoothstep(.05,.3,q.y); 
  d+=.016*smoothstep(.03,.0,abs(q.z-.66)); d=max(d,-(length((q-vec3(0,.20,1.45))*vec3(.8,2.2,1.))-.26));
  return d*.75;}
vec3 CQ;
vec2 cash(vec3 p,vec3 o,float a){vec3 q=loc(p,o+vec3(0,.16,0),a);float n=n3(vec3(q.x*2.,floor(q.y*40.),q.z*2.));float d=box(q,vec3(.80+.012*n,.155+.02*sin(q.x*2.+o.x*9.),.345+.012*n),.012);if(d<.02)CQ=q;float b=box(q,vec3(.16,.166+.02*sin(q.x*2.+o.x*9.),.356),.012);return mn(vec2(d*.8,5.),vec2(b*.8,8.));}
float bar(vec3 p){vec3 q=loc(p,vec3(.0,.14,3.02),.16);float d=cap(q,vec3(-2.3,0,0),vec3(2.1,0,0),.105,.105);d=sm(d,cap(q,vec3(2.1,0,0),vec3(2.55,0,-.22),.105,.11),.06);d=sm(d,cap(q,vec3(2.55,0,-.22),vec3(2.60,.0,-.70),.11,.09),.08);d=sm(d,box(q-vec3(-2.55,.0,0),vec3(.32,.035,.15),.03),.12);d=max(d,-box(q-vec3(2.60,0,-.80),vec3(.03,.3,.14),.01));return d*.8;}
int tool(){return WHO==1||WHO==7||WHO==9?1:WHO==2?2:WHO==3||WHO==5?3:WHO==8?4:0;}
vec2 tools(vec3 p){
  int t=tool();if(t==0)return vec2(bar(p),6.);vec3 q=loc(p,vec3(t==3?.35:.05,0,t==3?3.45:3.0+.12),.16);float bb=box(q-vec3(0,.3,0),vec3(3.,.5,.8),.1);if(bb>.5)return vec2(bb-.2,7.);
  if(t==1){vec3 k=q-vec3(0,.27,0);k=vec3(k.z,k.y,k.x);float d=cyl(k,.20+.006*sin(k.z*60.)*step(abs(k.z+.2),.8),1.45,.03);d=sm(d,cyl(k-vec3(0,0,1.62),.29,.28,.04),.12);d=max(d,-cyl(k-vec3(0,0,1.95),.24,.12,.01));d=min(d,cyl(k-vec3(0,0,-1.5),.215,.10,.02));vec2 r=vec2(d*.8,7.);r=mn(r,vec2(length(vec3(k.x,k.y-.20,k.z-1.05)*vec3(1.,1.,.6))-.07,6.));return mn(r,vec2(cyl(k-vec3(0,0,1.80),.24,.02,.005),18.));}
  if(t==2){vec3 k=q-vec3(.1,.33,0);k=vec3(k.z,k.y,k.x);float d=cyl(k,.32,.85,.05);d=min(d,cyl(k-vec3(0,0,1.0),.15,.22,.03));vec2 r=vec2(d,19.);r=mn(r,vec2(box(k-vec3(0,.20,.85),vec3(.07,.03,.55),.02),6.));vec3 g=k-vec3(.0,.30,1.28);r=mn(r,vec2(length(vec2(length(g.yz)-.17,g.x))-.025,6.));return r;}
  if(t==3){vec2 r=vec2(box(q-vec3(0,.05,0),vec3(1.9,.045,.58),.04)-.01*fbm(q*4.),3.);for(int i=0;i<6;i++){float x=-1.45+float(i)*.56;vec3 k=q-vec3(x,.13,0);float d=cap(k,vec3(0,0,.42),vec3(0,0,-.45),.055,.035);d=min(d,cap(k,vec3(0,0,-.45),vec3(0,.0,-.86),.024,.018));d=min(d,cap(k,vec3(0,0,-.86),vec3(.05+.03*float(i-3),.0,-.96),.018,.018));r=mn(r,vec2(d,6.));}float b=max(abs(length(vec2(q.z-.12,(q.y-.06)*1.))-.14)-.018,-q.y);b=max(max(abs(q.z-.12)-.10,abs(q.y-.19)-.015),abs(q.x)-1.75);return mn(r,vec2(b,9.));}
  vec3 k=q-vec3(-.1,.10,0);float d=cap(k,vec3(-2.6,0,0),vec3(2.0,0,0),.075,.10);vec2 r=vec2(d,7.);r=mn(r,vec2(length(k-vec3(2.28,.10,0))-.24,20.));r=mn(r,vec2(cyl(vec3(k.z,k.y,k.x-1.98),.13,.09,.02),20.));return mn(r,vec2(cyl(vec3(k.z,k.y,k.x+2.6),.095,.12,.02),20.));}
vec3 dL(vec3 p){return loc(p,vec3(.25,0,-2.15),-.07);}
vec2 duffel(vec3 p){
  vec3 q=dL(p);float bd=box(q-vec3(0,1.,0),vec3(3.,1.5,1.7),.3);if(bd>1.)return vec2(bd-.6,4.);
  float sag=.10*cos(q.x*1.3);float ey=1.0+sag;vec3 k=q-vec3(0,.98,0);float r=1.0;vec2 e=vec2(length(k.yz*vec2(1./ey,.92))-r,abs(k.x)-2.35)+.28;float d=min(max(e.x,e.y),0.)+length(max(e,0.))-.28;
  float fo=(fbm(vec3(q.x*.9,q.y*2.4,q.z*1.6)+5.)-.5)*.30+.05*sin(q.x*3.2+4.*fbm(q*.9))*smoothstep(1.3,.4,q.y);d-=fo; d=max(d,-q.y);
  // open zip along the top
  float op=length(vec2(q.x*.42,(q.z-.12)*1.5+.10*sin(q.x*1.7)))-.62; float sh=abs(d+.03)-.03; float o2=max(op,.9-q.y); 
  float s=sM(d,-max(o2,-(d+.55)),.05); vec2 r2=vec2(s*.55,4.);
  float rim=length(vec2(op*.8,d))-.05; if(q.y>1.)r2=mn(r2,vec2(rim*.5,9.));
  for(int i=0;i<2;i++){float x=i==0?-1.05:1.05;float st=max(abs(q.x-x-.02*sin(q.y*4.))-.13,abs(d-.02)-.03); if(op<.02)st=1.; r2=mn(r2,vec2(st*.55,9.));}
  // handle falling forward
  {vec3 h=q-vec3(0,1.28,1.02);h.yz=rot(-.62)*h.yz;float u=length(vec2(max(abs(h.x)-.55,0.),h.y*1.05+.0))-.0;float a=length(vec2(max(abs(h.x)-.62,0.)*1.15,h.y))-.44;float ha=max(max(abs(a)-.035,-(-h.y)-.0),abs(h.z)-.10); if(h.y<.0)r2=mn(r2,vec2((length(vec2(max(abs(a)-.02,0.),max(abs(h.z)-.09,0.)))-.02)*.7,9.));}
  float pk=max(sd2box(q.xy-vec2(0,.72),vec2(.80,.36),.10),abs(d-.03)-.05);if(q.z>0.)r2=mn(r2,vec2(pk*.55,4.));
  return r2;}
vec2 radio(vec3 p){vec3 q=loc(p,vec3(-2.72,.24,-.02),-.32);float d=box(q,vec3(.36,.22,.80),.07);d=max(d,-max(box(q-vec3(0,.22,-.22),vec3(.24,.03,.17),.01),-1.));vec2 r=vec2(d,7.);for(int i=0;i<4;i++){float z=.18+float(i)*.12;d=box(q-vec3(0,.215,z),vec3(.22,.02,.025),.01);r.x=max(r.x,-d);}
  r=mn(r,vec2(box(q-vec3(0,.195,-.22),vec3(.23,.012,.16),.01),11.));r=mn(r,vec2(cap(q,vec3(.24,.02,-.8),vec3(.24,.02,-2.0),.075,.055),7.));r=mn(r,vec2(cap(q,vec3(-.16,.02,-.78),vec3(-.16,.02,-.96),.10,.095),7.));return r;}
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.); if(p.y>2.8)return vec2(p.y-2.6,1.);
  if(WHO==0||WHO==2||WHO==4||WHO==8)r=mn(r,bala(p));else r=mn(r,hard(p));
  {vec3 a=loc(p,vec3(1.18,.0,1.62),.42);a.x=-a.x;float b1=length(a-vec3(0,.2,0))-1.9;r=mn(r,vec2(b1>.3?b1:glove(a),3.));vec3 b=loc(p,vec3(2.05,.22,1.42),-.10);b.xy=rot(.10)*b.xy;float b2=length(b-vec3(0,.2,0))-1.9;r=mn(r,vec2(b2>.3?b2:glove(b),3.));}
  r=mn(r,tools(p));if(WHO==1)r=mn(r,vec2(box(loc(p,vec3(-2.45,.10,1.95),.5),vec3(.24,.10,.62),.03),21.)); r=mn(r,duffel(p)); r=mn(r,radio(p));
  {float bb=box(p-vec3(1.95,.5,-.45),vec3(1.4,.7,1.),.1);if(bb>.4)r=mn(r,vec2(bb,5.));else{r=mn(r,cash(p,vec3(1.72,0,-.42),.10));r=mn(r,cash(p,vec3(1.78,.33,-.46),-.06));r=mn(r,cash(p,vec3(2.55,0,-.02),-.75));r=mn(r,cash(p,vec3(1.70,.66,-.40),.22));}}
  {float bb=box(p-vec3(.2,1.6,-2.1),vec3(1.8,.6,.9),.1);if(bb<.4){r=mn(r,cash(p,vec3(-.55,1.22,-2.12),.3));r=mn(r,cash(p,vec3(.40,1.26,-2.20),-.25));r=mn(r,cash(p,vec3(-.05,.98,-2.15),.1));}else r=mn(r,vec2(bb,5.));}
  return r;}
vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float shadow(vec3 o,vec3 lp,float w){vec3 d=lp-o;float L=length(d);d/=L;float t=.04,r=1.;for(int i=0;i<60;i++){float h=map(o+d*t).x;r=min(r,.5+.5*h/(w*t));if(r<0.)break;t+=clamp(h,.025,.3);if(t>L||o.y+d.y*t>3.)break;}r=max(r,0.);return r*r*(3.-2.*r);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<=6;i++){float h=.05*float(i*i)*.4+.02;s+=(h-map(p+n*h).x)*w;w*=.7;}return clamp(1.-1.3*s,0.,1.);}
float ggx(vec3 n,vec3 v,vec3 l,float r,float f0){vec3 h=normalize(v+l);float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),lh=max(dot(l,h),0.);float d=nh*nh*(a2-1.)+1.;float D=a2/(3.1416*d*d),k=a*.5;float F=f0+(1.-f0)*pow(1.-lh,5.);return D*F*nl/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k));}

float knit(vec2 q){float col=fract(q.x*21.)-.5,v=q.y*20.+abs(col)*1.4,s=abs(fract(v)-.5)*2.;return (.45+.55*(1.-s*s))*smoothstep(.0,.25,.5-abs(col));}
float line(float d,float w){return smoothstep(w,w*.4,abs(d));}
vec2 plan(vec3 p){vec3 q=loc(p,vec3(-.55,0,.72),-.12);float in1=sd2box(q.xz,vec2(2.75,2.05),.02);vec2 u=q.xz;float l=0.;
  l=max(l,line(sd2box(u,vec2(2.45,1.75),.0),.028));l=max(l,line(sd2box(u-vec2(-1.5,-.8),vec2(.9,.75),.0),.018));l=max(l,line(sd2box(u-vec2(.6,-.9),vec2(.8,.6),.0),.018));l=max(l,line(sd2box(u-vec2(1.9,.5),vec2(.45,1.),.0),.018));l=max(l,line(sd2box(u-vec2(-1.7,1.1),vec2(.6,.5),.0),.018));
  vec2 gr=abs(fract(u*4.)-.5);l=max(l,.18*smoothstep(.47,.5,max(gr.x,gr.y)));return vec2(in1,l);}
float surf(int id,vec3 p){
  if(id==1){float pl=plan(p).x;return pl<0.?.004*fbm(p*3.):.004*fbm(vec3(p.x*2.,1.,p.z*40.))-.012*smoothstep(.02,.0,abs(fract(p.z*.62+.2)-.5)-.0);}
  if(id==2&&WHO==2){vec3 q=mL(p);return .012*(sin(q.x*62.+2.*n3(q*5.))*.5+sin(q.z*62.+2.*n3(q*5.+4.))*.5)+.008*fbm(p*12.);}
  if(id==12)return WHO==9?.003*fbm(p*20.)+.002*n3(vec3(p.x*5.,1.,p.z*70.)):.002*fbm(p*9.)+.0006*n3(p*60.);if(id==15)return .004*fbm(p*30.);
  if(id==2){vec3 q=mL(p);return knit(q.xz)*.016+.004*n3(p*50.);} if(id==3)return .0028*fbm(p*18.)+.0012*n3(p*70.);
  if(id==4){return .0012*sin(p.x*120.)*sin((p.y+p.z)*120.)+.006*fbm(p*9.);} if(id==5)return .004*n3(vec3(p.x*3.,p.y*150.,p.z*3.)); if(id==6)return .003*fbm(p*22.); if(id==7)return .0015*n3(p*70.); if(id==9)return .004*sin(p.x*90.); return 0.;}
struct M{vec3 a;float r,f;};
vec3 shade(vec3 ro,vec3 rd){
  float t=6.;vec2 r;for(int i=0;i<240;i++){r=map(ro+rd*t);if(r.x<.001)break;t+=r.x*.85;if(t>40.)break;}
  if(t>40.)return vec3(.002);
  vec3 p=ro+rd*t,n=nrm(p,.0015);int id=int(r.y+.1);{float e=.004;vec3 g=vec3(surf(id,p+vec3(e,0,0)),surf(id,p+vec3(0,e,0)),surf(id,p+vec3(0,0,e)))-surf(id,p);g/=e;n=normalize(n-(g-n*dot(g,n)));}
  map(p);vec3 cq=CQ;float gr=fbm(p*2.3),fine=fbm(p*14.);M m=M(vec3(.03),.6,.04);
  if(id==1){vec2 pl=plan(p);if(pl.x<0.){{bool kr=WHO==2||WHO==4||WHO==6||WHO==8;m.a=kr?mix(vec3(.21,.165,.105),vec3(.03,.025,.02),pl.y*(.6+.4*fine)):WHO==5||WHO==7?mix(vec3(.022,.026,.032),vec3(.28,.31,.34),pl.y*(.6+.4*fine)):mix(vec3(.060,.095,.145),vec3(.34,.42,.50),pl.y*(.6+.4*fine));}m.a*=.75+.5*gr;m.a*=1.-.35*smoothstep(.03,.0,abs(p.x+.62+.12*p.z));vec3 q=loc(p,vec3(-.55,0,.72),-.12);float path=length(vec2(q.x-1.55,q.z+1.55))-.17;m.a=mix(m.a,vec3(.45,.03,.03),line(path,.03));m.r=.75;}
    else{float g2=fbm(vec3(p.x*1.1,3.,p.z*16.+2.*fbm(p*.8)));m.a=mix(vec3(.030,.019,.012),vec3(.085,.052,.030),g2);m.a*=.55+.8*gr;m.a*=smoothstep(.0,.02,abs(fract(p.z*.62+.2)-.5))*.8+.2;m.r=.42+.3*gr;m.f=.045;}}
  else if(id==2){vec3 q=mL(p);float k=knit(q.xz);m.a=vec3(.017,.018,.022)*(.35+1.1*k);
    if(WHO==4)m.a=vec3(.050,.052,.030)*(.35+1.0*k);
    if(WHO==2){float w=.5+.5*sin(q.x*62.+2.*n3(q*5.))*sin(q.z*62.+2.*n3(q*5.+4.));m.a=vec3(.20,.145,.085)*(.45+.6*w)*(.6+.7*gr);float ln=line(q.x-.05+.04*sin(q.z*4.),.022)*step(q.z,-.45);ln=max(ln,line(abs(fract(q.z*6.)-.5),.10)*step(abs(q.x-.05),.10)*step(q.z,-.45));m.a*=1.-.8*ln;m.a*=1.-.5*smoothstep(.16,.0,slot2(q.xz));}
    if(WHO==8){float b=0.;vec2 u=q.xz;float ax=abs(u.x);float sk=max(ax-.80+.25*smoothstep(.1,.6,u.y),-1.05-u.y);sk=smoothstep(.05,-.03,max(sk,u.y-.95));float eye=smoothstep(.10,.16,slot2(u));float nose=smoothstep(.0,.04,max(ax*1.7-(u.y-.10)*.9,u.y-.34));float teeth=1.;if(u.y>.48&&u.y<.86){teeth=smoothstep(.02,.05,abs(fract(u.x*6.5)-.5)*.3)*smoothstep(.015,.035,abs(u.y-.67));}float chk=smoothstep(.0,.08,length(vec2(ax-.74,u.y-.34))-.20);b=sk*eye*nose*teeth*chk;b*=smoothstep(.30,.55,fbm(vec3(u*7.,1.))+.12);m.a=mix(m.a,vec3(.36,.34,.29)*(.4+.8*k),b*.9);}
    if(slot2(q.xz)<.0&&q.y<.2)m.a*=.25;m.r=.9;}
  else if(id==12){vec3 h=fc3(p);float dirt=smoothstep(.42,.72,gr);vec3 w=mix(vec3(.46,.45,.415),vec3(.20,.18,.15),dirt*.75)*(.8+.3*fine);vec3 k=vec3(.014,.014,.017);m.a=w;m.r=.42+.25*dirt;m.f=.05;float sc=smoothstep(.86,.92,n3(vec3(h.x*60.+h.y*22.,h.y*4.-h.x*3.,2.)))*smoothstep(.45,.6,fbm(h*3.+4.));
    if(WHO==5){m.a=k;float b=smoothstep(.16,.13,abs(h.y-.02+.10*h.x))*smoothstep(.30,.5,fbm(vec3(h.x*3.,h.y*22.,1.))+.13);m.a=mix(m.a,vec3(.26,.012,.012),b);m.r=.27+.2*gr;m.a=mix(m.a,vec3(.12),sc*.5);}
    else if(WHO==7){float e2=h.x+.05*sin(h.y*7.)+.04*fbm(h*5.);m.a=mix(w,k,smoothstep(-.012,.012,e2-.03));m.a=mix(m.a,vec3(.12),sc*.5);}
    else if(WHO==6){float ch=smoothstep(.02,.0,max(abs(h.x)-(h.y-.42)*.42,-(h.y-.42)))*step(.42,h.y);ch=max(ch,smoothstep(.02,.0,max(abs(abs(h.x)*.5+h.y+.26)-.045,.40-abs(h.x))));ch*=smoothstep(.32,.5,fbm(h*7.)+.1);m.a=mix(w,vec3(.20,.015,.015),ch);m.a=mix(m.a,vec3(.10,.09,.08),sc*.8);}
    else if(WHO==9){float rs=smoothstep(.50,.74,fbm(p*3.));m.a=mix(vec3(.13,.135,.145),vec3(.10,.045,.022),rs*.8)*(.7+.5*fine);m.r=.36+.35*rs;m.f=.45*(1.-rs)+.04;}
    else m.a=mix(m.a,vec3(.12,.11,.10),sc*.8);}
  else if(id==14){m.a=vec3(.17,.12,.065)*(.6+.8*fine);m.r=.85;}
  else if(id==15){m.a=vec3(.014,.015,.017)*(.7+.7*gr);m.r=.42+.25*fine;m.f=.05;}
  else if(id==16){m.a=vec3(.012,.008,.003);m.r=.09;m.f=.10;}
  else if(id==17){m.a=vec3(.035,.038,.040)*(.7+.6*gr);m.r=.38+.2*fine;m.f=.06;}
  else if(id==18){m.a=vec3(.25,.24,.20);m.r=.12;m.f=.1;}
  else if(id==19){vec3 q=loc(p,vec3(.05,0,3.12),.16);m.a=vec3(.060,.068,.045)*(.7+.6*gr);m.a=mix(m.a,vec3(.36,.30,.12),step(abs(q.x+.35),.09));float b=n3(vec3(q.x*16.,floor(q.z*9.),1.));m.a=mix(m.a,vec3(.30),step(.55,b)*step(abs(q.x-.35),.32)*step(abs(q.z-.05),.12)*.8);m.r=.5;}
  else if(id==20){m.a=vec3(.34,.23,.075);m.r=.24;m.f=.6;}
  else if(id==21){vec3 q=loc(p,vec3(-2.45,.10,1.95),.5);m.a=mix(vec3(.30,.10,.14),vec3(.40,.38,.36),step(.38,abs(q.z)));m.a*=1.-.6*step(abs(q.x),.08)*step(abs(q.z),.26)*step(.4,n3(vec3(q.z*20.,1.,1.)));m.r=.4;}
  else if(id==3){m.a=(WHO==2?vec3(.075,.045,.022):WHO==5?vec3(.055,.006,.007):WHO==7?vec3(.16,.158,.15):WHO==4?vec3(.030,.030,.018):vec3(.0085,.0088,.010))*(.7+.7*gr);m.r=.46+.2*fine;m.f=.05;}
  else if(id==4){m.a=(WHO==2?vec3(.050,.040,.026):WHO==4||WHO==3?vec3(.030,.035,.024):WHO==8?vec3(.040,.014,.014):vec3(.024,.027,.028))*(.65+.7*gr);m.r=.82;}
  else if(id==5){float ed=1.-smoothstep(.7,.95,n.y);m.a=mix(vec3(.17,.215,.150),vec3(.33,.345,.27)*(.6+.6*n3(vec3(p.x*2.,p.y*130.,p.z*2.))),ed);if(ed<.5){m.a=vec3(.25,.29,.215)*(.8+.4*gr);float bd=sd2box(cq.xz,vec2(.80,.345),.01);float ink=line(bd+.045,.012)+line(bd+.075,.006);float ov=length(vec2(cq.x,cq.z)*vec2(1.,.8))-.2;ink+=smoothstep(.30,.0,abs(fract((cq.x+cq.z*.4)*34.)-.5))*.35*step(bd,-.09);ink+=.7*step(.35,n3(vec3(cq.xz*26.,1.)))*step(length((vec2(abs(cq.x)-.60,cq.z))*vec2(1.,.6))-.09,0.);m.a*=1.-.72*clamp(ink,0.,1.);}m.r=.8;}
  else if(id==6){float rs=smoothstep(.5,.72,fbm(p*4.));m.a=mix(vec3(.035,.036,.04),vec3(.11,.05,.025),rs*.7);m.r=.30+.4*rs;m.f=.35*(1.-rs)+.04;}
  else if(id==7){m.a=vec3(.013,.014,.016);m.r=.45;m.f=.05;}
  else if(id==8){m.a=vec3(.44,.36,.22);m.r=.8;}
  else if(id==9){m.a=vec3(.012);m.r=.7;}
  else if(id==11){m.a=vec3(.02,.03,.02);m.r=.15;}
  vec3 v=-rd,lp=vec3(-.7,8.2,-.6),L=lp-p;float d2=dot(L,L);L=normalize(L);float cone=smoothstep(.80,.985,dot(-L,normalize(vec3(.09,-1.,.14))));
  vec3 P=p+n*.015;float s1=shadow(P,lp,.055),A=ao(p,n);vec3 C=vec3(1.,.80,.55)*300./d2*cone*.85;
  vec3 c=C*s1*(m.a*max(dot(n,L),0.)/3.14+ggx(n,v,L,m.r,m.f)*.7);
  vec3 lb=vec3(-9.,4.,-7.);vec3 Lb=normalize(lb-p);float s2=shadow(P,p+Lb*7.,.1);c+=vec3(.25,.42,.85)*2.1*s2*(m.a*max(dot(n,Lb),0.)/3.14+ggx(n,v,Lb,m.r,m.f));
  vec3 Lr=normalize(vec3(9.,2.6,-4.)-p);float s3=shadow(P,p+Lr*7.,.1);c+=vec3(1.,.06,.05)*2.4*s3*(m.a*max(dot(n,Lr),0.)/3.14+ggx(n,v,Lr,m.r,m.f));
  c+=m.a*A*(vec3(.10,.075,.05)*cone+vec3(.012,.016,.026)); if(id==11)c+=vec3(.10,.26,.12)*.16*(.6+.4*sin(p.z*40.));
  return c;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 s=vec3(0);vec2 fc=gl_FragCoord.xy+OFF;for(int j=0;j<AA;j++)for(int i=0;i<AA;i++){vec2 u=(fc+vec2(float(i)+.5,float(j)+.5)/float(AA)-.5-.5*R)/R.y;
  vec3 ta=vec3(0,.25,.10),ro=vec3(-.6,10.2,9.0);vec3 w=normalize(ta-ro),a=normalize(cross(w,vec3(0,1,0))),b=cross(a,w);s+=min(shade(ro,normalize(u.x*a+u.y*b+1.52*w)),vec3(6.));}
  s/=float(AA*AA);vec2 u=fc/R-.5;s*=1.-1.1*dot(u,u);s=aces(s*1.5);s=pow(s,vec3(1./2.2));s+=(h1(vec3(fc,3.))-.5)*.02;O=vec4(s,1);}
