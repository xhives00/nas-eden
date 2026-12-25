// Dážď: tenké čiarky, ktoré padajú z neba, a dopady. Na zemi kvapka vyprskne, na vode spraví kruhy. Všetko počíta grafická karta, výšku zeme číta z tej istej mapy ako tráva.
import * as T from 'three'; import { hash } from './util.js';
const VYSKA = `uniform sampler2D hm;uniform vec3 hc;uniform int hl;uniform float rovno;
  vec4 tx(ivec2 i){return texelFetch(hm,clamp(i,ivec2(0),ivec2(hl)),0);} float hh(vec4 a){return mod(a.a,32.)-8.;}
  vec3 zem(vec2 w){if(rovno>.5)return vec3(.02,0.,0.);vec2 g=((w-hc.xy)/(hc.z*2.)+.5)*float(hl);ivec2 i=ivec2(floor(g));vec2 f=fract(g);float a=hh(tx(i)),b=hh(tx(i+ivec2(1,0))),c=hh(tx(i+ivec2(0,1))),e=hh(tx(i+ivec2(1,1))),s=float(hl)/(hc.z*2.);return vec3(mix(mix(a,b,f.x),mix(c,e,f.x),f.y),mix(b-a,e-c,f.y)*s,mix(c-a,e-b,f.x)*s);}
  // miesto vo svete: každá kvapka má svoje a drží na ňom, aj keď hráč beží; preskočí až na okraji okolo hráča, kde je už priehľadná
  vec2 miesto(vec2 q,float R,out float kraj){vec2 d=mod(q*2.*R-ctr.xz,2.*R)-R;kraj=1.-smoothstep(.72,.98,max(abs(d.x),abs(d.y))/R);return ctr.xz+d;}
  float ha(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}`;
export function createDazd(scene, gu, low) {
  const u = { ctr: { value: new T.Vector3() }, hm: gu.hm, hc: gu.hc, hl: gu.hl, rovno: { value: 0 }, t: { value: 0 }, k: { value: 0 }, dir: { value: 1 }, col: { value: new T.Color('#dfeaf5') } }, W = { u };
  const inst = (n, pos, uv, ix, sem) => { const g = new T.InstancedBufferGeometry(), o = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) o[i] = hash(i, sem); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.setAttribute('o', new T.InstancedBufferAttribute(o, 4)); g.instanceCount = n; return g; };
  const sieta = (g, vs, fs) => { const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `precision highp float;attribute vec4 o;uniform vec3 ctr;uniform float t,k,dir;${VYSKA}${vs}`, fragmentShader: `precision highp float;uniform vec3 col;${fs}` })); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; scene.add(m); return m; };
  // padajúce čiarky: každá má pri každom páde iné miesto a končí presne na zemi alebo na hladine
  const N = low ? 480 : 1100, H = 19, cary = sieta(inst(N, [-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], [0, 0, 1, 0, 0, 1, 1, 1], [0, 1, 2, 2, 1, 3], 61), `varying float a;varying vec2 q;void main(){
    float dno=ctr.y-6.,f=-dir*(o.z*${H.toFixed(1)}+t*(17.+7.*o.w))-dno,c=floor(f/${H.toFixed(1)}),kr;f-=c*${H.toFixed(1)};float R=9.+17.*o.w;vec2 w=miesto(vec2(ha(o.xy*91.+c),ha(o.yx*57.+c*1.7)),R,kr);float L=.55+.5*o.w,y=dno+f,h=max(zem(w).x,0.),y0=max(y,h),y1=y+L;
    vec4 A=viewMatrix*vec4(w.x,y0,w.y,1.),B=viewMatrix*vec4(w.x+.07*L,max(y1,h),w.y+.03*L,1.),v=mix(A,B,uv.y);vec2 d=normalize(B.xy-A.xy+vec2(0.,1e-4));v.xy+=vec2(-d.y,d.x)*position.x*max(.013,-v.z*.0017);q=vec2(uv.x*2.-1.,uv.y);
    a=kr*k*step(o.x,.25+k)*(.5+.5*o.y)*smoothstep(1.,3.,-v.z);if(y1<=h)v=vec4(0.,0.,9.,1.);gl_Position=projectionMatrix*v;}`, `varying float a;varying vec2 q;void main(){gl_FragColor=vec4(col,a*.85*(1.-q.x*q.x)*(1.-q.y*.7));\n#include <colorspace_fragment>\n}`);
  // dopad: ležatý kruh (na vode dva a väčšie) a nad ním tri odskočené kvapôčky
  const M = low ? 200 : 480, dopad = sieta(inst(M, [-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1, -1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], [-1, -1, 1, -1, -1, 1, 1, 1, -1, 0, 1, 0, -1, 1, 1, 1], [0, 2, 1, 1, 2, 3, 4, 5, 6, 6, 5, 7], 67), `varying float a,f,vo,st;varying vec2 q;void main(){
    st=float(gl_VertexID>3);float P=.42+.25*o.w;f=o.z*9.+t/P;float c=floor(f);f-=c;if(dir<0.)f=1.-f;float R=5.+15.*o.w,kr;vec2 w=miesto(vec2(ha(o.xy*83.+c),ha(o.yx*47.+c*1.3)),R,kr);vec3 g=zem(w);vo=step(g.x,-.04);float y=vo>.5?.06:g.x+.03;if(vo>.5)g.yz=vec2(0.);
    float s=vo>.5?.46+.3*o.y:.2+.1*o.y;vec3 p=vec3(w.x,y,w.y);if(st<.5){p.x+=position.x*s;p.z+=position.z*s;p.y+=dot(position.xz*s,clamp(g.yz,-1.5,1.5));}
    vec4 v=viewMatrix*vec4(p,1.);if(st>.5){v.x+=position.x*.2;v.y+=position.y*.34;}q=uv;a=kr*k*step(o.x,.25+k)*(1.-smoothstep(15.,21.,-v.z));if(g.x>23.)v=vec4(0.,0.,9.,1.);gl_Position=projectionMatrix*v;}`, `varying float a,f,vo,st;varying vec2 q;
    float kruh(float r,float R,float w){return smoothstep(w,0.,abs(r-R))*step(r,1.);}
    void main(){float c;if(st<.5){float r=length(q);c=kruh(r,.12+.8*f,.16)*(1.-f)*(1.-f*.4);if(vo>.5)c=max(c,kruh(r,.8*max(0.,f-.28),.12)*(1.-f)*.8*step(.3,f));c*=vo>.5?.85:.6;}
    else{float h=4.*f*(1.-f);c=0.;for(int i=0;i<3;i++){float s=float(i)-1.;vec2 m=vec2(s*f*.75,.08+h*(.75-.22*abs(s)));vec2 d=(q-m)*vec2(1.,1.7);c=max(c,smoothstep(.17,.06,length(d)));}c*=(1.-f*f)*.9;}
    if(c*a<.02)discard;gl_FragColor=vec4(col,c*a);\n#include <colorspace_fragment>\n}`);
  W.update = (dt, k, x, y, z, vpred, rovno, dir, farba) => { cary.visible = dopad.visible = k > .02; if (!cary.visible) return; u.t.value = (u.t.value + dt) % 900; u.k.value = k; u.ctr.value.set(x, y, z); if (vpred) { u.ctr.value.x += vpred.x * 6; u.ctr.value.z += vpred.z * 6; } u.rovno.value = +rovno; u.dir.value = dir; u.col.value.copy(farba).lerp(new T.Color('#ffffff'), .72); };
  return W;
}
