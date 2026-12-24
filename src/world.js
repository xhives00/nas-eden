import * as T from 'three';
import { litM } from './domy.js';
import { E, C, P, blob, rim } from './blob.js';
import { clamp, lerp, smooth, rng, hash, geo, mat, mesh, sfx } from './util.js';
export const SIZE = 76, ARENA = 400;
const vn = (x, z) => { const a = Math.floor(x), b = Math.floor(z), u = x - a, v = z - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return lerp(lerp(hash(a, b), hash(a + 1, b), s), lerp(hash(a, b + 1), hash(a + 1, b + 1), s), t); };
export const riverX = z => 10 + Math.sin(z * .07) * 11 + Math.sin(z * .15 + 2) * 3;
export const LAKES = [[-30, 26, 14], [36, -8, 9]];
const HILLS = [[-36, -34, 26, 13], [-10, -52, 16, 7], [44, 36, 18, 8], [50, -42, 14, 6]];
export function height(x, z) {
  if (x > 200) return 0;
  const r = Math.hypot(x, z); let h = 1.5 + (vn(x * .05 + 9, z * .05 + 5) - .5) * 2.2 + (vn(x * .16, z * .16) - .5) * .35;
  for (const [a, b, s, k] of HILLS) { const d = Math.hypot(x - a, z - b) / s; if (d < 1) h += k * (1 - smooth(0, 1, d)); }
  h = lerp(h, 1.5, 1 - smooth(9, 18, Math.hypot(x + 6, z - 2))); // námestie uprostred je rovné
  const dr = Math.abs(x - riverX(z)); h = lerp(-1.1, h, smooth(1.8, 6.5, dr));
  for (const [a, b, s] of LAKES) h = lerp(-1.6, h, smooth(s * .72, s * 1.2, Math.hypot(x - a, z - b)));
  return lerp(h, -2.4, smooth(SIZE - 13, SIZE, r + (vn(x * .08, z * .08) - .5) * 9));
}
// Ročné obdobia ležia na mape vedľa seba: jar JZ, leto JV, jeseň SV, zima SZ. Vráti váhy [jar, leto, jeseň, zima].
export const season = (x, z) => { const n = (vn(x * .07 + 3, z * .07 + 8) - .5) * 14, a = smooth(-5, 5, x + n), b = smooth(-5, 5, z + n), w = [(1 - a) * b, a * b, a * (1 - b), (1 - a) * (1 - b)], c = 1 - smooth(11, 19, Math.hypot(x - SPAWN[0], z - SPAWN[1])); return w.map((v, i) => lerp(v, i === 0 || i === 1 ? .5 : 0, c)); };
export const seasonAt = (x, z) => { const w = season(x, z); return w.indexOf(Math.max(...w)); };
export const SPAWN = [-6, 2];
export const NODE = {
  drevo: { n: 'strom', hits: 3, give: 2, back: 100, rad: .7 }, kamen: { n: 'skala', hits: 3, give: 2, back: 100, rad: 1 }, zlatak: { n: 'zlatý kameň', hits: 3, give: 1, back: 130, rad: 1 },
  hlina: { n: 'hlina', hits: 2, give: 2, back: 80, rad: 0 }, ovocie: { n: 'ovocie', hits: 1, give: 1, back: 260, rad: 0 }, slama: { n: 'vysoká tráva', hits: 1, give: 2, back: 60, rad: 0 }, uhlie: { n: 'uhlie', hits: 3, give: 2, back: 110, rad: .9 }
};
// Stromy a skaly sú mäkké zliate tvary; zopár trojuholníkov, ale hladké tieňovanie.
const bark = (c, h, r = .24, lean = 0) => [C(0, -.1, 0, r * 1.5, lean * .4, .35, 0, r, { c, k: .12 }), C(lean * .4, .35, 0, r, lean, h, 0, r * .72, { c, k: .12 })];
const crown = (c, c2, c3, y = 2.6, R = 1) => [E(0, y, 0, 1.12 * R, 1 * R, 1.12 * R, { c, k: .14 }), E(.72 * R, y - .32, .34, .72 * R, .62 * R, .7 * R, { c: c2, k: .1 }), E(-.68 * R, y - .22, -.3, .76 * R, .66 * R, .74 * R, { c: c3, k: .1 }), E(-.3 * R, y - .42, .7 * R, .62 * R, .52 * R, .56 * R, { c: c2, k: .1 }), E(.25 * R, y - .3, -.78 * R, .62 * R, .55 * R, .56 * R, { c: c3, k: .1 }), E(.1 * R, y + .62 * R, .1, .72 * R, .56 * R, .7 * R, { c: c2, k: .12 })];
const dots = (n, R, y, c, r = .13) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, e = -.35 + i / n * 1.1; return E(Math.cos(a) * Math.cos(e) * R, y + Math.sin(e) * R * .9, Math.sin(a) * Math.cos(e) * R, r, r, r, { c, k: .02 }); });
const pine = (c, c2, c3) => [...bark('#94694d', 1.2, .22), ...[[1.15, 1.25, .62, c], [1.95, 1, .56, c2], [2.7, .74, .5, c], [3.35, .46, .44, c2]].flatMap(([y, r, h, k], j) => [C(0, y - .05, 0, r * .8, 0, y + h * 1.25, 0, .1, { c: k, k: .1 }), ...Array.from({ length: 6 }, (_, i) => { const a = i * 1.047 + j * .5; return E(Math.cos(a) * r * .72, y - .1, Math.sin(a) * r * .72, r * .42, .2, r * .42, { c: c3 || k, k: .16 }); })])];
const TREES = [
  [...bark('#a9785a', 2, .25, .1), ...crown('#7fc96b', '#94da7e', '#6dbb60')],
  pine('#4fa577', '#5bb584'),
  [...bark('#f3ece2', 2.4, .17, -.08), P(.1, .9, .15, .14, .05, .14, { c: '#5c5148' }), P(-.12, 1.5, .1, .14, .05, .14, { c: '#5c5148' }), E(0, 2.75, 0, .8, 1.15, .8, { c: '#b9dd6a', k: .12 }), E(.3, 2.3, .3, .55, .6, .5, { c: '#cbe884', k: .12 }), E(-.28, 2.5, -.25, .55, .7, .5, { c: '#a8d05c', k: .12 }), E(0, 3.6, 0, .5, .6, .5, { c: '#cbe884', k: .15 })],
  [...bark('#9b6f5a', 1.8, .24, -.14), ...crown('#ffb7cf', '#ffcfdf', '#ff9fc0', 2.45, 1.05)],
  [...bark('#94694d', 2, .25, .12), ...crown('#f39a4b', '#ffb75c', '#e47a3c')],
  [...bark('#f3ece2', 2.4, .17, .1), P(.1, .9, .15, .14, .05, .14, { c: '#5c5148' }), E(0, 2.75, 0, .8, 1.1, .8, { c: '#f6cf4f', k: .12 }), E(.3, 2.3, .3, .55, .6, .5, { c: '#f0a640', k: .12 }), E(-.28, 2.5, -.25, .55, .7, .5, { c: '#e8694a', k: .12 }), E(0, 3.6, 0, .5, .6, .5, { c: '#ffdf74', k: .15 })],
  pine('#5aa58c', '#69b39a', '#ffffff'),
  [...bark('#a08578', 1.9, .24, .1), ...crown('#f4f9ff', '#ffffff', '#dbe8f7', 2.5)]
];
const TS = [[3, 3, 2, 0], [0, 0, 1, 2], [4, 5, 4, 1], [6, 6, 6, 7]];
const ROCKS = {
  kamen: [E(0, .42, 0, 1, .75, .85, { c: '#b4b8c8' }), E(.62, .26, .32, .52, .46, .5, { c: '#a3a7b9', k: .06 }), E(-.55, .24, .46, .42, .38, .4, { c: '#c8ccd8', k: .06 }), E(-.2, .85, -.15, .5, .38, .45, { c: '#c4c8d5', k: .1 }), P(-.1, 1.15, 0, .7, .22, .6, { c: '#a9d089', ed: .12 })],
  zlatak: [E(0, .42, 0, .95, .72, .85, { c: '#d9cdb8' }), E(.55, .28, .35, .48, .44, .46, { c: '#e6dbc6', k: .06 }), E(-.35, .92, .3, .27, .26, .25, { c: '#ffcb3c', k: .03 }), E(.42, .74, .48, .2, .2, .2, { c: '#ffd65c', k: .03 }), E(-.6, .4, .55, .19, .18, .18, { c: '#ffcb3c', k: .03 }), E(.1, 1.08, -.2, .2, .19, .2, { c: '#ffe38a', k: .03 })],
  hlina: [E(0, .1, 0, 1.1, .45, 1, { c: '#c07a51' }), E(.5, .16, .3, .56, .4, .5, { c: '#d48e64', k: .1 }), E(-.42, .18, -.28, .58, .42, .56, { c: '#ad6943', k: .1 }), E(0, .4, .1, .4, .28, .38, { c: '#d9976f', k: .12 })],
  uhlie: [E(0, .38, 0, .98, .7, .86, { c: '#8d8fa0' }), E(.46, .66, .42, .34, .3, .32, { c: '#3a3747', k: .03 }), E(-.38, .78, .34, .28, .26, .28, { c: '#45414f', k: .03 }), E(0, .3, .78, .33, .28, .28, { c: '#3a3747', k: .03 }), E(.1, 1, -.1, .26, .22, .26, { c: '#45414f', k: .03 })],
  ovocie: [E(0, .3, 0, .5, .4, .5, { c: '#63b556' }), E(.3, .25, .2, .3, .26, .3, { c: '#79c869', k: .06 }), E(-.28, .28, -.18, .32, .28, .3, { c: '#79c869', k: .06 }), ...Array.from({ length: 8 }, (_, i) => E(Math.cos(i * .8) * .47, .3 + i % 3 * .15, Math.sin(i * .8) * .47, .12, .13, .12, { c: i % 2 ? '#ff4765' : '#ff6f83', k: .01 }))]
};
for (const k of ['kamen', 'zlatak', 'uhlie']) ROCKS[k + 'Z'] = [...ROCKS[k].filter(p => p.ed === undefined), P(0, 1.2, 0, 1.6, .55, 1.6, { c: '#ffffff', ed: .1 })];
const HAY = [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap(i => { const a = i * 2.4, r = .1 + i % 3 * .1, h = 1.1 + i % 3 * .22, tx = Math.cos(a) * r * 2.4, tz = Math.sin(a) * r * 2.4; return [['q', i % 2 ? '#e9d27c' : '#d3bb60', (Math.cos(a) * r + tx) / 2, h / 2, (Math.sin(a) * r + tz) / 2, .055, h, .055, Math.sin(a) * .2, 0, -Math.cos(a) * .2], ['z', '#f0dc8e', tx * 1.1, h, tz * 1.1, .06, .2, .06, Math.sin(a) * .3, 0, -Math.cos(a) * .3]]; });
export function createWorld(scene, low) {
  const W = { nodes: [], byId: new Map(), upd: [] }, root = new T.Group(); scene.add(root); W.root = root;
  // terén
  const N = 128, g = new T.PlaneGeometry(SIZE * 2.3, SIZE * 2.3, N, N); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, cs = new Float32Array(p.count * 3), c = new T.Color(), c2 = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = height(x, z); p.setY(i, h);
    const n = vn(x * .11 + 40, z * .11); c.set('#a5dd82').lerp(c2.set('#7fc873'), n);
    const se = season(x, z); c.lerp(c2.set(n > .5 ? '#a8e07f' : '#bdeb95'), se[0] * .7).lerp(c2.set(n > .5 ? '#d9b25e' : '#e8c878'), se[2]).lerp(c2.set(n > .5 ? '#cfdef0' : '#dfe9f6'), se[3]);
    if (h > 5 && se[3] < .5) c.lerp(c2.set('#c9dfa0'), smooth(5, 11, h) * .8); if (h < .75) c.lerp(c2.set('#f6e3b0'), 1 - smooth(.35, .75, h)); if (h < -.2) c.lerp(c2.set('#9fcfc0'), smooth(.2, 1.4, -h));
    const dp = Math.hypot(x - SPAWN[0], z - SPAWN[1]); if (dp < 5) c.lerp(c2.set('#f2dcae'), .75 * (1 - smooth(3.5, 5, dp)));
    cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new T.BufferAttribute(cs, 3)); g.computeVertexNormals();
  const NS = 128, nd = new Uint8Array(NS * NS * 4); { const tile = (x, y, f, k) => { const u = x / NS * f, v = y / NS * f, a = Math.floor(u), b = Math.floor(v), e = u - a, d = v - b, s = e * e * (3 - 2 * e), t = d * d * (3 - 2 * d), h = (i, j) => hash((i % f) + k * 97, (j % f) + k * 31); return lerp(lerp(h(a, b), h(a + 1, b), s), lerp(h(a, b + 1), h(a + 1, b + 1), s), t); }; for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) nd.set([tile(x, y, 8, 1) * 255, tile(x, y, 32, 2) * 255, 0, 255], (y * NS + x) * 4); }
  const ntx = new T.DataTexture(nd, NS, NS); ntx.wrapS = ntx.wrapT = T.RepeatWrapping; ntx.magFilter = T.LinearFilter; ntx.minFilter = T.LinearMipmapLinearFilter; ntx.generateMipmaps = true; ntx.needsUpdate = true;
  const gm = new T.MeshLambertMaterial({ vertexColors: true }); gm.onBeforeCompile = s => { s.uniforms.nz = { value: ntx }; s.vertexShader = 'varying vec2 wp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=position.xz;'); s.fragmentShader = 'varying vec2 wp;uniform sampler2D nz;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{vec2 a=texture2D(nz,wp*.0687).rg,b=texture2D(nz,wp.yx*.281).rg;diffuseColor.rgb*=.9+.17*(a.r*.6+a.g*.4)+.07*b.g;}'); };
  const ground = new T.Mesh(g, gm); ground.receiveShadow = true; root.add(ground); W.ground = ground;
  // mapa výšky a farby pre trávu, ktorá rastie vždy okolo hráča
  const MN = 256, ht = new Float32Array(MN * MN * 4), hf = v => v; { const L = (N + 1); for (let j = 0; j < MN; j++) for (let i = 0; i < MN; i++) { const x = (i / (MN - 1) - .5) * SIZE * 2, z = (j / (MN - 1) - .5) * SIZE * 2, gx = clamp((x / (SIZE * 2.3) + .5) * N, 0, N - 1), gz = clamp((z / (SIZE * 2.3) + .5) * N, 0, N - 1), a = Math.floor(gx) + Math.floor(gz) * L, u = gx % 1, v = gz % 1, q = k => lerp(lerp(cs[a * 3 + k], cs[a * 3 + 3 + k], u), lerp(cs[(a + L) * 3 + k], cs[(a + L) * 3 + 3 + k], u), v), h = lerp(lerp(p.getY(a), p.getY(a + 1), u), lerp(p.getY(a + L), p.getY(a + L + 1), u), v), se = season(x, z), dp = Math.hypot(x - SPAWN[0], z - SPAWN[1]); const den = smooth(.8, 1.15, h) * (1 - se[3]) * (1 - se[2] * .45) * smooth(4.6, 6.2, dp) * (.55 + .6 * vn(x * .13 + 5, z * .13 + 31)); const o = (j * MN + i) * 4; ht[o] = hf(q(0)); ht[o + 1] = hf(q(1)); ht[o + 2] = hf(q(2)); ht[o + 3] = hf(Math.round(clamp(den, 0, 1) * 15) * 32 + h + 8); } }
  const htx = new T.DataTexture(ht, MN, MN, T.RGBAFormat, T.FloatType); htx.needsUpdate = true;
  const GR = low ? 1500 : 4200, RR = low ? 26 : 34, gb = new T.InstancedBufferGeometry(), gi = new Float32Array(GR * 4), gv = [], gt = []; for (const [a, h, o] of [[0, .42, 0], [2.1, .34, .05], [4.2, .37, -.04]]) { const c = Math.cos(a), s = Math.sin(a), w = .045, bx = c * .05 + o, bz = s * .05; gv.push(bx - s * w, 0, bz + c * w, bx + s * w, 0, bz - c * w, bx + c * .14, h, bz + s * .14); gt.push(0, 0, 1); } for (let i = 0; i < GR; i++) { gi[i * 4] = hash(i, 11); gi[i * 4 + 1] = hash(i, 23); gi[i * 4 + 2] = hash(i, 37); gi[i * 4 + 3] = hash(i, 41); } gb.setAttribute('position', new T.Float32BufferAttribute(gv, 3)); gb.setAttribute('tip', new T.Float32BufferAttribute(gt, 1)); gb.setAttribute('o', new T.InstancedBufferAttribute(gi, 4)); gb.instanceCount = GR;
  const gu = { ctr: { value: new T.Vector3() }, hm: { value: htx }, B: { value: Array.from({ length: 24 }, () => new T.Vector3(999, 999, 0)) }, lit: { value: new T.Color('#fff') }, fogC: { value: new T.Color() }, fogN: { value: 50 }, fogF: { value: 170 }, t: { value: 0 }, fo: { value: new T.Vector3() } }; W.grassU = gu;
  const grass = new T.Mesh(gb, new T.ShaderMaterial({ uniforms: gu, side: T.DoubleSide, vertexShader: `precision highp float;attribute float tip;attribute vec4 o;uniform vec3 ctr,fo;uniform sampler2D hm;uniform vec3 B[24];uniform float t;varying vec3 vC;varying float vT,vD;
    vec4 tx(ivec2 i){return texelFetch(hm,clamp(i,ivec2(0),ivec2(${MN - 1})),0);}
    void main(){float R=${RR.toFixed(1)};vec2 w=ctr.xz+mod(o.xy*R-ctr.xz,R)-R*.5;vec2 g=(w/${(SIZE * 2).toFixed(1)}+.5)*${(MN - 1).toFixed(1)};ivec2 i=ivec2(floor(g));vec2 f=fract(g);vec4 a=tx(i),b=tx(i+ivec2(1,0)),c=tx(i+ivec2(0,1)),e=tx(i+ivec2(1,1));float den=floor(a.a/32.)/15.;
    float h=mix(mix(mod(a.a,32.),mod(b.a,32.),f.x),mix(mod(c.a,32.),mod(e.a,32.),f.x),f.y)-8.;float d=distance(w,ctr.xz);float k=step(o.z,den)*(1.-smoothstep(R*.36,R*.5,d))*(.65+.75*o.w);for(int q=0;q<24;q++)if(distance(w,B[q].xy)<B[q].z)k=0.;
    float s=sin(o.w*40.),c2=cos(o.w*40.);vec3 p=position*k;p.xz=mat2(c2,s,-s,c2)*p.xz;float wa=sin(t*1.7+w.x*.5+w.y*.35)*.09+sin(t*3.1+w.x*1.3)*.03;p.x+=wa*tip*k;vec2 aw=w-fo.xy;float fd=length(aw);p.xz+=aw/max(fd,.1)*tip*k*.3*(1.-smoothstep(.3,1.3,fd));p.y*=1.-.45*(1.-smoothstep(.2,1.,fd));
    vC=mix(a.rgb,c.rgb,f.y);vT=tip;vec4 v=viewMatrix*vec4(w.x+p.x,h+p.y-.03,w.y+p.z,1.);vD=-v.z;if(k<.01)v=vec4(0.,0.,9.,1.);gl_Position=projectionMatrix*v;}`, fragmentShader: `precision highp float;varying vec3 vC;varying float vT,vD;uniform vec3 lit,fogC;uniform float fogN,fogF;void main(){vec3 c=vC*mix(.82,1.28,vT)*lit;c=mix(c,fogC,smoothstep(fogN,fogF,vD));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` })); grass.frustumCulled = false; root.add(grass);
  // voda
  const wu = { t: { value: 0 }, sky: { value: new T.Color('#bfe9ff') }, dim: { value: 1 } };
  const water = new T.Mesh(new T.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    uniforms: wu, transparent: true, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `precision highp float;varying vec3 w;uniform float t,dim;uniform vec3 sky;void main(){vec2 p=w.xz;float a=sin(p.x*.9+t*1.1+sin(p.y*.7+t))*sin(p.y*1.1-t*.9+sin(p.x*.6));float s=smoothstep(.82,.95,a);float d=length(w-cameraPosition);
    vec3 c=mix(vec3(.36,.75,.86),sky,.18+.5*smoothstep(40.,190.,d));c=mix(c,vec3(1.),s*.5*(1.-smoothstep(30.,80.,d)));gl_FragColor=vec4(c*dim,.8+.2*smoothstep(60.,150.,d));#include <colorspace_fragment>
    }`.replace('#include', '\n#include') }));
  root.add(water); W.water = wu;
  // tečúci potok: pás s bežiacimi vlnkami
  const V = [], U = [], I = []; let k = 0;
  for (let z = -SIZE; z <= SIZE; z += 1.5, k++) { const x = riverX(z); for (const s of [-1, 1]) { V.push(x + s * 3.1, .04, z); U.push(s, z); } if (k) { const a = k * 2; I.push(a - 2, a, a - 1, a - 1, a, a + 1); } }
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(V, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); rg.setIndex(I);
  root.add(new T.Mesh(rg, new T.ShaderMaterial({
    uniforms: wu, transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'precision highp float;varying vec2 u;uniform float t,dim;void main(){float z=u.y-t*3.2;float a=sin(u.x*9.+sin(z*.5)*2.)*sin(z*1.3+sin(u.x*5.)*1.2);float f=smoothstep(.62,.9,a)*(1.-u.x*u.x);gl_FragColor=vec4(vec3(1.)*dim,f*.75);}' })));
  // príroda
  const R = rng(20261224), lists = {}; const put = (key, o) => (lists[key] ??= []).push(o);
  const dry = (x, z, m = .8) => height(x, z) > m && Math.hypot(x, z) < SIZE - 13;
  const nodeAt = (id, type, key, x, z, s) => { const n = { id, type, x, z, y: height(x, z), s, r: R() * 6.28, key }; W.nodes.push(n); W.byId.set(id, n); put(key, n); };
  for (let i = 0; i < 760; i++) { const x = (R() - .5) * 140, z = (R() - .5) * 140, sp = R(), s = .8 + R() * .55, f = vn(x * .045 + 70, z * .045 + 20); if (!dry(x, z, .95) || Math.hypot(x - SPAWN[0], z - SPAWN[1]) < 13 || (f < .52 && sp > .12)) continue; const h = height(x, z); nodeAt('t' + i, 'drevo', 'tree' + TS[seasonAt(x, z)][Math.floor(sp * 39.9) % 4], x, z, s); }
  const scatter = (pre, type, n, ok) => { for (let i = 0; i < n * 14 && n; i++) { const x = (R() - .5) * 132, z = (R() - .5) * 132, s = .75 + R() * .45; if (!dry(x, z, .5) || !ok(x, z, height(x, z)) || Math.hypot(x - SPAWN[0], z - SPAWN[1]) < 8 || W.nodes.some(o => Math.hypot(o.x - x, o.z - z) < 2.4)) continue; nodeAt(pre + i, type, ROCKS[type + 'Z'] && seasonAt(x, z) === 3 ? type + 'Z' : type, x, z, s); n--; } };
  const nearW = (x, z) => [[4, 0], [-4, 0], [0, 4], [0, -4]].some(([a, b]) => height(x + a, z + b) < 0);
  scatter('k', 'kamen', 34, () => true); scatter('z', 'zlatak', 14, (x, z, h) => h > 3.2); scatter('u', 'uhlie', 20, (x, z, h) => h > 2.6); scatter('h', 'hlina', 24, nearW); scatter('s', 'slama', 40, (x, z, h) => h < 4);
  scatter('o', 'ovocie', 26, (x, z, h) => h < 6 && seasonAt(x, z) !== 3); const FL = ['#ff8fb1', '#ffd45e', '#b79cff', '#ffffff', '#ff9e6b', '#8ec5ff'];
  for (let i = 0; i < (low ? 500 : 900); i++) { const x = (R() - .5) * 136, z = (R() - .5) * 136, q = R(), s = .7 + R() * .6; if (dry(x, z, .85) && vn(x * .09 + 11, z * .09 + 60) > .45 - season(x, z)[0] * .15 && season(x, z)[3] < .4 && (season(x, z)[2] < .5 || q < .25)) put('flower', { x, z, y: height(x, z), s, r: q * 6, c: FL[Math.floor(q * 6)] }); }
  for (let i = 0; i < 40; i++) { const x = (R() - .5) * 130, z = (R() - .5) * 130; if (dry(x, z, 1) && (season(x, z)[2] > .5 || season(x, z)[0] > .8)) put('mush', { x, z, y: height(x, z), s: .7 + R() * .8, r: 0 }); }
  for (const [a, b, s] of LAKES) for (let i = 0; i < 9; i++) { const q = R() * 6.28, d = s * (.35 + R() * .3); put('lily', { x: a + Math.cos(q) * d, z: b + Math.sin(q) * d, y: .05, s: .6 + R() * .5, r: q }); }
  const GE = {
    flower: geo([['q', '#6fb868', 0, .22, 0, .03, .5, .03], ...[0, 1, 2, 3, 4].map(i => ['z', '#ffffff', Math.cos(i * 1.257) * .13, .46, Math.sin(i * 1.257) * .13, .105, .045, .105]), ['z', '#ffe58a', 0, .48, 0, .08], ['z', '#7cc56a', .09, .16, 0, .11, .03, .05, 0, .6, .5]]),
    grass: geo([['k', '#8fd477', 0, .16, 0, .06, .34, .06], ['k', '#7cc56a', .1, .12, .04, .05, .26, .05, 0, 0, -.35], ['k', '#7cc56a', -.09, .13, -.03, .05, .28, .05, 0, 0, .35]]),
    mush: geo([['c', '#fff4e2', 0, .2, 0, .1, .4, .1], ['h', '#f2685f', 0, .36, 0, .3, .26, .3], ['l', '#fff', .12, .55, .12, .06], ['l', '#fff', -.14, .52, .08, .05]]),
    lily: geo([['c', '#6cc283', 0, 0, 0, .8, .05, .8], ['s', '#ffc4dc', 0, .14, 0, .24, .18, .24], ['l', '#ffe58a', 0, .28, 0, .1]])
  };
  const soft = (l, cell) => { const g = blob(l, { cell }).geo; g.deleteAttribute('fur'); return g; }; TREES.forEach((t, i) => { GE['tree' + i] = soft(t, low ? .36 : .29); GE['far' + i] = soft(t, .52); }); for (const q in ROCKS) GE[q] = soft(ROCKS[q], q === 'ovocie' ? .1 : low ? .24 : .19); GE.slama = geo(HAY);
  const wood = rim(new T.MeshLambertMaterial({ vertexColors: true }), .3); // koruny sa jemne kývu vo vetre
  { const base = wood.onBeforeCompile; wood.onBeforeCompile = s => { base(s); s.uniforms.wt = wu.t; s.vertexShader = 'uniform float wt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{float q=max(0.,position.y-1.);float a=wt*1.3+instanceMatrix[3].x*.35+instanceMatrix[3].z*.2;transformed.x+=sin(a)*q*.028;transformed.z+=cos(a*.8)*q*.022;}\n#endif'); }; wood.customProgramCacheKey = () => 'wood'; }
  const d = new T.Object3D(), tint = new T.Color(), FAR = { flower: 44, mush: 46, ovocie: 70, slama: 64, lily: 80 }; W.inst = {}; let stale = true;
  const place = (o, f = 1) => { d.position.set(o.x, o.y - .05, o.z); d.rotation.set(0, o.r, 0); d.scale.setScalar(o.s * f); d.updateMatrix(); (o.mt ||= new Float32Array(16)).set(d.matrix.elements); o.on = f > .005; stale = true; };
  for (const q in lists) {
    const L = lists[q], tree = q.startsWith('tree'), n = L.length, mk = g => { const m = new T.InstancedMesh(g, tree ? wood : mat, n); m.castShadow = !['flower', 'lily', 'mush', 'ovocie', 'hlina'].includes(q); m.frustumCulled = false; m.count = 0; if (tree || L[0].c) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); root.add(m); return { m, L: new Array(n).fill(null) }; };
    L.forEach((o, i) => { place(o); if (tree || o.c) { if (o.c) tint.set(o.c); else tint.setScalar(.88 + hash(i, 3) * .16); o.cl = [tint.r, tint.g, tint.b]; } }); const near = mk(GE[q]), far = tree && mk(GE['far' + q.slice(4)]); if (far) far.m.castShadow = false; W.inst[q] = { L, near, far, R: FAR[q] || 150 };
  }
  const LZ = new T.Vector3(22, 42, 16).normalize(), LX = new T.Vector3(0, 1, 0).cross(LZ).normalize(), LY = new T.Vector3().crossVectors(LZ, LX);
  W.GE = GE; W.wood = wood;
  const fr = new T.Frustum(), pm = new T.Matrix4(), sp1 = new T.Sphere(); let ck = 0;
  const cull = (cam, px, pz) => { // px, pz: hráč; okolo neho treba aj veci za chrbtom, lebo vrhajú tiene
    cam.updateMatrixWorld(); fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const c = cam.position;
    for (const q in W.inst) { const { L, near, far, R } = W.inst[q]; let a = 0, b = 0, ca = stale, cb = stale; for (const o of L) { if (!o.on) continue; const dx = o.x - c.x, dz = o.z - c.z, D = dx * dx + dz * dz; if (D > R * R) continue; const nr = Math.abs(o.x - px) < 20 && Math.abs(o.z - pz) < 20; if (!nr || !near.m.castShadow) { sp1.center.set(o.x, o.y + 1.6 * o.s, o.z); sp1.radius = 3 * o.s; if (!fr.intersectsSphere(sp1)) continue; } if (far && D > 1300 && !nr) { if (far.L[b] !== o) { far.L[b] = o; cb = true; } b++; } else { if (near.L[a] !== o) { near.L[a] = o; ca = true; } a++; } }
      for (const [e, n, ch] of far ? [[near, a, ca], [far, b, cb]] : [[near, a, ca]]) { e.m.count = n; e.m.visible = n > 0; if (!ch) continue; const M = e.m.instanceMatrix, C = e.m.instanceColor; for (let i = 0; i < n; i++) { M.array.set(e.L[i].mt, i * 16); if (C) C.array.set(e.L[i].cl, i * 3); } M.needsUpdate = true; if (C) C.needsUpdate = true; } } stale = false; };
  W.hide = (n, h) => { if (!!n.hid !== h) { n.hid = h; place(n, h ? .001 : n.f ?? 1); } };
  W.show = (n, f) => { if (n.f !== f) { n.f = f; place(n, f); } };
  // živé tvory
  const birds = [], C = ['#ff8fa3', '#7cc4ff', '#ffd45e', '#ffffff', '#b79cff', '#ffa86b'];
  for (let i = 0; i < 9; i++) { const o = new T.Group(); o.add(mesh([['s', C[i % 6], 0, 0, 0, .28, .24, .4], ['s', C[i % 6], 0, .16, .34, .2], ['k', '#ffb347', 0, .14, .58, .07, .2, .07, Math.PI / 2], ['l', '#333', .12, .2, .46, .04], ['l', '#333', -.12, .2, .46, .04]], false)); for (const s of [1, -1]) { const w = mesh([['s', C[(i + 1) % 6], .4 * s, 0, 0, .42, .05, .22]], false); o.add(w); o[s > 0 ? 'w1' : 'w2'] = w; } root.add(o); birds.push({ o, a: i * 1.7, R: 14 + i * 5, cx: Math.sin(i * 5) * 22, cz: Math.cos(i * 3) * 22, h: 9 + i % 4 * 2.2, v: .16 + i % 3 * .05 }); }
  const fish = []; const spots = [...LAKES.map(l => [l[0], l[1], l[2] * .5]), ...LAKES.map(l => [l[0], l[1], l[2] * .4]), ...[-40, -10, 20, 45].map(z => [riverX(z), z, 1])];
  spots.forEach(([x, z, r], i) => { const o = mesh([['s', C[i % 6], 0, 0, 0, .2, .26, .45], ['k', C[(i + 2) % 6], 0, 0, -.52, .22, .32, .08, Math.PI / 2], ['l', '#333', .15, .08, .26, .05], ['l', '#333', -.15, .08, .26, .05]], false); root.add(o); fish.push({ o, x, z, r, i }); });
  const flies = []; for (let i = 0; i < 18; i++) { const bee = i % 4 === 3, o = new T.Group(); if (bee) o.add(mesh([['s', '#ffd23f', 0, 0, 0, .13, .12, .18], ['s', '#4a3b2a', 0, 0, .02, .135, .125, .05]], false)); for (const s of [1, -1]) { const w = mesh([['s', bee ? '#ffffff' : C[i % 6], .14 * s, 0, .05, .15, .02, .13], ['s', bee ? '#ffffff' : C[(i + 3) % 6], .1 * s, 0, -.1, .1, .02, .09]], false); o.add(w); o[s > 0 ? 'w1' : 'w2'] = w; } root.add(o); const f = lists.flower[(i * 37) % lists.flower.length]; flies.push({ o, f, i }); }
  const FF = low ? 50 : 90, gl = new T.BufferGeometry(), gp = new Float32Array(FF * 3); gl.setAttribute('position', new T.BufferAttribute(gp, 3));
  const glow = new T.Points(gl, new T.PointsMaterial({ color: '#fff3a0', size: .3, transparent: true, opacity: 0, depthWrite: false })); glow.frustumCulled = false; root.add(glow);
  // obloha a počasie
  const sun = new T.DirectionalLight('#fff1d6', 2.1), hemi = new T.HemisphereLight('#e4f4ff', '#b9d99a', 1.75); sun.castShadow = true; sun.shadow.mapSize.setScalar(low ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .05; scene.add(sun, sun.target, hemi); scene.fog = new T.Fog('#cfeeff', 45, 170); scene.background = new T.Color('#aee1ff');
  const clouds = new T.Group(), cm = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#9fb4c8', emissiveIntensity: .42, fog: false }), cgs = [0, 1, 2].map(v => { const g = blob([E(0, 0, 0, 3.4, 1.5, 2.1, { c: '#fff', k: .9 }), E(2.6, -.25, .4, 2, 1.05, 1.5, { c: '#fff', k: .9 }), E(-2.7, -.3, -.2, 2.2, 1.1, 1.6, { c: '#fff', k: .9 }), E(.9 - v * .8, 1.05, 0, 1.9, 1.35, 1.6, { c: '#fff', k: .7 }), E(-1.4 + v * .5, .75, .5, 1.5, 1.1, 1.3, { c: '#fff', k: .7 }), P(0, -1.6, 0, 9, 1.1, 6, { c: '#dbe8f5', ed: .5 })], { cell: .8, ao: .5 }).geo; g.deleteAttribute('fur'); return g; });
  for (let i = 0; i < 12; i++) { const s = 1 + hash(i, 9), q = new T.Mesh(cgs[i % 3], cm); q.scale.setScalar(s * 1.15); q.position.set((hash(i, 1) - .5) * 240, 34 + hash(i, 2) * 14, (hash(i, 3) - .5) * 240); q.rotation.y = hash(i, 5) * 6; clouds.add(q); } scene.add(clouds);
  // obloha: plynulý prechod farieb a slnko alebo mesiac
  const su = { top: { value: new T.Color() }, bot: { value: new T.Color() }, sd: { value: new T.Vector3(.4, .75, .3).normalize() }, sc: { value: new T.Color('#fff6d8') }, nt: { value: 0 } }, sky = new T.Mesh(new T.SphereGeometry(300, 24, 14), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: su, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p;}', fragmentShader: `varying vec3 d;uniform vec3 top,bot,sd,sc;uniform float nt;void main(){vec3 v=normalize(d);float h=smoothstep(-.02,.62,v.y);vec3 c=mix(bot,top,h);float a=max(dot(v,sd),0.);float disc=smoothstep(.9965,.9975,a);float moon=1.-smoothstep(.9962,.9972,max(dot(v,normalize(sd+vec3(.045,.02,0.))),0.))*nt;c+=sc*(pow(a,160.)*.35+pow(a,8.)*.13*(1.-nt*.6));c=mix(c,vec3(1.,.98,.9),disc*moon);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` })); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  const PN = low ? 500 : 900, pg = new T.BufferGeometry(), pp = new Float32Array(PN * 3); for (let i = 0; i < PN; i++) { pp[i * 3] = (Math.random() - .5) * 44; pp[i * 3 + 1] = Math.random() * 22; pp[i * 3 + 2] = (Math.random() - .5) * 44; } pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 32; { const x = dot.getContext('2d'); const q = x.createRadialGradient(16, 16, 2, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(.6, '#ffffffcc'); q.addColorStop(1, '#ffffff00'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); } glow.material.map = new T.CanvasTexture(dot);
  const drops = new T.Points(pg, new T.PointsMaterial({ map: glow.material.map, size: .16, transparent: true, depthWrite: false, opacity: 0 })); drops.frustumCulled = false; scene.add(drops);
  const bow = new T.Group();['#ff8a8a', '#ffc078', '#fff08a', '#9be59b', '#8ac8ff', '#c3a2ff'].forEach((q, i) => bow.add(new T.Mesh(new T.TorusGeometry(62 - i * 1.5, .8, 6, 60, Math.PI), new T.MeshBasicMaterial({ color: q, transparent: true, opacity: 0, fog: false, depthWrite: false })))); bow.position.set(0, -6, -95); scene.add(bow);
  const sg = new T.BufferGeometry(), sp = []; for (let i = 0; i < 350; i++) { const a = hash(i, 5) * 6.28, e = .12 + hash(i, 6) * 1.4; sp.push(Math.cos(a) * Math.cos(e) * 230, Math.sin(e) * 230, Math.sin(a) * Math.cos(e) * 230); } sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); const stars = new T.Points(sg, new T.PointsMaterial({ color: '#fff', size: 1.7, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(stars);
  // Počasie aj denný čas sa počítajú z hodín, takže ich majú všetci rovnaké bez posielania dát.
  const KIND = ['slnko', 'slnko', 'mraky', 'dážď', 'dúha', 'sneh', 'slnko', 'hmla'], ICON = { slnko: '☀️', mraky: '⛅', 'dážď': '🌧️', 'dúha': '🌈', sneh: '❄️', hmla: '🌫️' }, SEG = 150;
  const kindAt = s => { const q = KIND[Math.floor(hash(s, 77) * 8)]; return kindRaw(s - 1) === 'dážď' ? 'dúha' : q === 'dúha' ? 'slnko' : q; }, kindRaw = s => KIND[Math.floor(hash(s, 77) * 8)];
  const w = { cloud: .2, rain: 0, snow: 0, fog: 0, bow: 0 }, sk = new T.Color(), s2 = new T.Color(), s3 = new T.Vector3(); let chirp = 3;
  W.weather = now => { let s = W.force || kindAt(Math.floor(now / 1000 / SEG)); if (W.sea === 3) s = s === 'dážď' ? 'sneh' : s; else if (s === 'sneh' && !W.force) s = 'mraky'; return { k: s, icon: ICON[s] }; };
  W.dayT = now => (now / 1000 % 720) / 720;
  W.update = (dt, now, px, py, pz, camera) => { W.sea = px < 200 ? seasonAt(px, pz) : -1; root.visible = px < 200; if (camera && px < 200 && (stale || ++ck % 3 === 0)) cull(camera, px, pz);
    const t = now / 1000 % 100000; wu.t.value = t; const q = W.weather(now).k, e = Math.min(1, dt * .5);
    w.cloud = lerp(w.cloud, { slnko: .15, mraky: .7, 'dážď': 1, 'dúha': .3, sneh: .75, hmla: .6 }[q], e); w.rain = lerp(w.rain, +(q === 'dážď' && px < 200 || !!W.wet), W.wet ? .1 : e); w.snow = lerp(w.snow, W.sea === 3 ? 1 : +(q === 'sneh' && px < 200), e); w.fog = lerp(w.fog, +(q === 'hmla'), e); w.bow = lerp(w.bow, +(q === 'dúha'), e);
    const a = W.force ? .3 : W.dayT(now), night = smooth(.82, .87, a) * (1 - smooth(.96, 1, a)), dusk = Math.max(0, 1 - Math.abs(a - .81) / .06) + Math.max(0, 1 - Math.abs(a - .98) / .03); W.night = night;
    sk.set('#9edcff').lerp(s2.set('#c5d5e2'), w.cloud * .75).lerp(s2.set('#ffc7a8'), Math.min(1, dusk) * .6).lerp(s2.set('#34406f'), night * .93); scene.background.copy(sk); su.top.value.copy(sk).lerp(s2.set(night > .5 ? '#141c44' : '#4aa8ee'), .55 * (1 - w.cloud * .6)); su.bot.value.copy(sk).lerp(s2.set('#ffffff'), .42 * (1 - night)).lerp(s2.set('#ffd9b0'), Math.min(1, dusk) * .5); su.nt.value = night; su.sc.value.set('#fff6d8').lerp(s2.set('#cdd8ff'), night).multiplyScalar(1 - w.cloud * .7); scene.fog.color.copy(sk).lerp(s2.set('#ffffff'), .22 * (1 - night)); scene.fog.near = lerp(50, 12, w.fog); scene.fog.far = lerp(175, 60, w.fog); wu.sky.value.copy(scene.fog.color); wu.dim.value = 1 - night * .55;
    sun.intensity = lerp(2.2, 1.05, w.cloud) * (1 - night * .62); hemi.intensity = lerp(1.75, 1.6, w.cloud) * (1 - night * .36); sun.color.set('#fff1d6').lerp(s2.set('#ffb58a'), Math.min(1, dusk) * .7).lerp(s2.set('#a9bcff'), night);
    { const u = 52 / sun.shadow.mapSize.x, a = Math.round((px * LX.x + pz * LX.z) / u) * u, b = Math.round((px * LY.x + py * LY.y + pz * LY.z) / u) * u, e = px * LZ.x + py * LZ.y + pz * LZ.z; sun.target.position.set(0, 0, 0).addScaledVector(LX, a).addScaledVector(LY, b).addScaledVector(LZ, e); sun.position.copy(sun.target.position).addScaledVector(LZ, 50); } stars.material.opacity = night; stars.position.set(px, 0, pz); glow.material.opacity = night * (.75 + .25 * Math.sin(t * 2)); glow.visible = night > .03; if (glow.visible && px < 200) { for (let i = 0; i < FF; i++) { const wx = hash(i, 1) * 40 + Math.sin(t * .4 + i) * 1.6, wz = hash(i, 4) * 40 + Math.cos(t * .33 + i * 2) * 1.6, x = px + ((wx - px) % 40 + 40) % 40 - 20, z = pz + ((wz - pz) % 40 + 40) % 40 - 20; gp[i * 3] = x; gp[i * 3 + 1] = Math.max(0, height(x, z)) + .5 + hash(i, 2) * 1.9 + Math.sin(t + i * 1.3) * .3; gp[i * 3 + 2] = z; } gl.attributes.position.needsUpdate = true; } litM.color.setScalar(1 + night * .25);
    clouds.position.set(px * .6, 0, pz * .6); clouds.children.forEach((o, i) => { o.position.x += dt * (.5 + i % 3 * .3); if (o.position.x > 130) o.position.x = -130; o.visible = i < 4 + w.cloud * 9; });
    bow.children.forEach(o => o.material.opacity = w.bow * .5); bow.visible = w.bow > .02;
    const wet = Math.max(w.rain, w.snow); drops.visible = wet > .03; if (drops.visible) { const sn = w.snow > w.rain; drops.material.opacity = wet * .85; drops.material.size = sn ? .24 : .2; drops.material.color.set(sn ? '#fff' : '#7fb6ee'); drops.position.set(px, py - 2, pz); for (let i = 0; i < PN; i++) { let y = pp[i * 3 + 1] - dt * (sn ? 2.2 : 17); if (sn) pp[i * 3] += Math.sin(t + i) * dt * .7; if (y < 0) y += 22; pp[i * 3 + 1] = y; } pg.attributes.position.needsUpdate = true; }
    grass.visible = px < 200; if (px > 200) return; gu.ctr.value.set(px, 0, pz); if (camera) { camera.getWorldDirection(s3); gu.ctr.value.x += s3.x * 9; gu.ctr.value.z += s3.z * 9; } gu.fo.value.set(px, pz, 0); gu.t.value = t; gu.fogC.value.copy(scene.fog.color); gu.fogN.value = scene.fog.near; gu.fogF.value = scene.fog.far; gu.lit.value.copy(sun.color).multiplyScalar(sun.intensity * .8).add(s2.set('#d9f0d0').multiplyScalar(hemi.intensity * .85)).multiplyScalar(.3183);
    for (const b of birds) { const g = b.a + t * b.v; b.o.position.set(b.cx + Math.cos(g) * b.R, b.h + Math.sin(t + b.a) * 1.2, b.cz + Math.sin(g) * b.R); b.o.rotation.y = -g; const f = Math.sin(t * 9 + b.a) * .7; b.o.w1.rotation.z = f; b.o.w2.rotation.z = -f; }
    for (const f of fish) { const c = (t * .23 + f.i * .37) % 1, g = f.i * 2 + Math.floor(t * .23 + f.i * .37) * 1.9, jump = c < .2; f.o.visible = jump; if (jump) { const u = c / .2; f.o.position.set(f.x + Math.cos(g) * f.r * .5 + Math.sin(g) * (u - .5) * 2.4, Math.sin(u * Math.PI) * 1.4 - .2, f.z + Math.sin(g) * f.r * .5 + Math.cos(g) * (u - .5) * 2.4); f.o.rotation.set((u - .5) * 2.4, g, 0); } }
    for (const { o, f, i } of flies) { const g = t * .7 + i; o.position.set(f.x + Math.sin(g) * 1.6 + Math.sin(g * 2.7) * .4, f.y + .9 + Math.sin(g * 1.9) * .35, f.z + Math.cos(g * .8) * 1.6); o.rotation.y = g; const fl = Math.sin(t * (i % 4 === 3 ? 40 : 13) + i) * .9; o.w1.rotation.z = fl; o.w2.rotation.z = -fl; }
    if ((chirp -= dt) < 0) { chirp = 5 + Math.random() * 9; if (night < .3 && w.rain < .3) sfx.chirp(); }
  };
  return W;
}
