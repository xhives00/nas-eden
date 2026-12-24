import * as T from 'three';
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
const TREES = [
  [['c', '#a9785a', 0, .9, 0, .26, 1.8, .26], ['s', '#7fc96b', 0, 2.7, 0, 1.35, 1.25, 1.35], ['s', '#93d87c', .7, 2.2, .4, .8], ['s', '#6fbb60', -.7, 2.3, -.3, .85]],
  [['c', '#94694d', 0, .5, 0, .24, 1, .24], ['k', '#4fa577', 0, 1.7, 0, 1.35, 1.7, 1.35], ['k', '#5bb584', 0, 2.6, 0, 1.05, 1.5, 1.05], ['k', '#6cc795', 0, 3.45, 0, .7, 1.2, .7]],
  [['c', '#f3ece2', 0, 1.2, 0, .18, 2.4, .18], ['l', '#5c5148', .12, 1, .1, .08, .05, .08], ['l', '#5c5148', -.1, 1.6, .12, .08, .05, .08], ['s', '#b9dd6a', 0, 3, 0, 1, 1.4, 1]],
  [['c', '#a9785a', 0, .8, 0, .26, 1.6, .26], ['s', '#ffb7cf', 0, 2.5, 0, 1.4, 1.15, 1.4], ['s', '#ffcbdd', .7, 2.1, .5, .75], ['s', '#ff9fc0', -.7, 2.2, .1, .7]],
  [['c', '#94694d', 0, .9, 0, .26, 1.8, .26], ['s', '#f39a4b', 0, 2.7, 0, 1.35, 1.25, 1.35], ['s', '#ffb75c', .7, 2.2, .4, .8], ['s', '#e87d3e', -.7, 2.3, -.3, .85]],
  [['c', '#f3ece2', 0, 1.2, 0, .18, 2.4, .18], ['s', '#f6cf4f', 0, 3, 0, 1, 1.4, 1], ['s', '#e85f4a', .4, 2.4, .4, .55]],
  [['c', '#94694d', 0, .5, 0, .24, 1, .24], ['k', '#5aa58c', 0, 1.7, 0, 1.35, 1.7, 1.35], ['k', '#fff', 0, 2.2, 0, 1, 1.2, 1], ['k', '#5aa58c', 0, 2.65, 0, 1.02, 1.4, 1.02], ['k', '#fff', 0, 3.6, 0, .72, 1.3, .72]],
  [['c', '#a08578', 0, .9, 0, .26, 1.8, .26], ['s', '#f4f9ff', 0, 2.6, 0, 1.3, 1.15, 1.3], ['s', '#e2eefa', .7, 2.1, .4, .75], ['s', '#fff', -.6, 2.4, -.3, .8]]
];
const TS = [[3, 3, 2, 0], [0, 0, 1, 2], [4, 5, 4, 1], [6, 6, 6, 7]];
const ROCKS = {
  kamen: [['s', '#b9bccb', 0, .5, 0, 1.05, .8, .9], ['s', '#a7aabb', .7, .3, .3, .55, .45, .5], ['s', '#cdd0dc', -.5, .3, .5, .45, .4, .4]],
  zlatak: [['s', '#f1d9a0', 0, .5, 0, 1, .8, .9], ['s', '#ffe9b8', .6, .35, .4, .5], ['o', '#ffcf4d', -.35, 1, .4, .28], ['o', '#ffcf4d', .5, .8, .5, .2]],
  hlina: [['s', '#c98258', 0, .15, 0, 1.1, .5, 1], ['s', '#d9946a', .5, .2, .3, .6, .4, .5], ['s', '#b87049', -.4, .2, -.3, .6, .4, .6]],
  uhlie: [['s', '#8d8fa0', 0, .45, 0, 1, .75, .9], ['s', '#3d3a4a', .5, .7, .4, .36], ['s', '#3d3a4a', -.4, .8, .35, .3], ['s', '#4a4759', 0, .35, .8, .34]],
  ovocie: [['m', '#6fbb60', 0, .3, 0, .55, .42, .55], ...[0, 1, 2, 3, 4, 5].map(i => ['m', i % 2 ? '#ff5470' : '#ff7a8c', Math.cos(i * 1.05) * .45, .35 + i % 3 * .13, Math.sin(i * 1.05) * .45, .13])],
  slama: [0, 1, 2, 3, 4, 5, 6].map(i => ['k', i % 2 ? '#e9d27c' : '#d9c268', Math.cos(i * 2.4) * .3, .6, Math.sin(i * 2.4) * .3, .1, 1.3 + i % 3 * .2, .1, Math.sin(i * 2.4) * .3, 0, -Math.cos(i * 2.4) * .3])
};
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
  const ground = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); ground.receiveShadow = true; root.add(ground); W.ground = ground;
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
  for (let i = 0; i < 560; i++) { const x = (R() - .5) * 140, z = (R() - .5) * 140, sp = R(), s = .8 + R() * .55, f = vn(x * .045 + 70, z * .045 + 20); if (!dry(x, z, .95) || Math.hypot(x - SPAWN[0], z - SPAWN[1]) < 13 || (f < .56 && sp > .1)) continue; const h = height(x, z); nodeAt('t' + i, 'drevo', 'tree' + TS[seasonAt(x, z)][Math.floor(sp * 39.9) % 4], x, z, s); }
  const scatter = (pre, type, n, ok) => { for (let i = 0; i < n * 14 && n; i++) { const x = (R() - .5) * 132, z = (R() - .5) * 132, s = .75 + R() * .45; if (!dry(x, z, .5) || !ok(x, z, height(x, z)) || Math.hypot(x - SPAWN[0], z - SPAWN[1]) < 8 || W.nodes.some(o => Math.hypot(o.x - x, o.z - z) < 2.4)) continue; nodeAt(pre + i, type, type, x, z, s); n--; } };
  const nearW = (x, z) => [[4, 0], [-4, 0], [0, 4], [0, -4]].some(([a, b]) => height(x + a, z + b) < 0);
  scatter('k', 'kamen', 34, () => true); scatter('z', 'zlatak', 14, (x, z, h) => h > 3.2); scatter('u', 'uhlie', 20, (x, z, h) => h > 2.6); scatter('h', 'hlina', 24, nearW); scatter('s', 'slama', 40, (x, z, h) => h < 4);
  scatter('o', 'ovocie', 26, (x, z, h) => h < 6 && seasonAt(x, z) !== 3); const FL = ['#ff8fb1', '#ffd45e', '#b79cff', '#ffffff', '#ff9e6b', '#8ec5ff'];
  for (let i = 0; i < (low ? 500 : 900); i++) { const x = (R() - .5) * 136, z = (R() - .5) * 136, q = R(), s = .7 + R() * .6; if (dry(x, z, .85) && vn(x * .09 + 11, z * .09 + 60) > .45 - season(x, z)[0] * .15 && season(x, z)[3] < .4 && (season(x, z)[2] < .5 || q < .25)) put('flower', { x, z, y: height(x, z), s, r: q * 6, c: FL[Math.floor(q * 6)] }); }
  for (let i = 0; i < (low ? 700 : 1500); i++) { const x = (R() - .5) * 136, z = (R() - .5) * 136, s = .6 + R() * .7; if (dry(x, z, .8) && season(x, z)[3] < .5) put('grass', { x, z, y: height(x, z), s, r: s * 9 }); }
  for (let i = 0; i < 40; i++) { const x = (R() - .5) * 130, z = (R() - .5) * 130; if (dry(x, z, 1) && (season(x, z)[2] > .5 || season(x, z)[0] > .8)) put('mush', { x, z, y: height(x, z), s: .7 + R() * .8, r: 0 }); }
  for (const [a, b, s] of LAKES) for (let i = 0; i < 9; i++) { const q = R() * 6.28, d = s * (.35 + R() * .3); put('lily', { x: a + Math.cos(q) * d, z: b + Math.sin(q) * d, y: .05, s: .6 + R() * .5, r: q }); }
  const GE = {
    flower: geo([['c', '#6fb868', 0, .22, 0, .03, .45, .03], ...[0, 1, 2, 3, 4].map(i => ['l', '#ffffff', Math.cos(i * 1.257) * .13, .46, Math.sin(i * 1.257) * .13, .1, .05, .1]), ['l', '#ffe58a', 0, .48, 0, .08]]),
    grass: geo([['k', '#8fd477', 0, .16, 0, .06, .34, .06], ['k', '#7cc56a', .1, .12, .04, .05, .26, .05, 0, 0, -.35], ['k', '#7cc56a', -.09, .13, -.03, .05, .28, .05, 0, 0, .35]]),
    mush: geo([['c', '#fff4e2', 0, .2, 0, .1, .4, .1], ['h', '#f2685f', 0, .36, 0, .3, .26, .3], ['l', '#fff', .12, .55, .12, .06], ['l', '#fff', -.14, .52, .08, .05]]),
    lily: geo([['c', '#6cc283', 0, 0, 0, .8, .05, .8], ['s', '#ffc4dc', 0, .14, 0, .24, .18, .24], ['l', '#ffe58a', 0, .28, 0, .1]])
  };
  TREES.forEach((t, i) => GE['tree' + i] = geo(t, true)); for (const q in ROCKS) GE[q] = geo(ROCKS[q], true);
  const d = new T.Object3D(), tint = new T.Color(); W.inst = {};
  const place = (o, f = 1) => { d.position.set(o.x, o.y - .05, o.z); d.rotation.set(0, o.r, 0); d.scale.setScalar(Math.max(.0001, o.s * f)); d.updateMatrix(); o.m.setMatrixAt(o.i, d.matrix); o.m.instanceMatrix.needsUpdate = true; };
  for (const q in lists) {
    const m = new T.InstancedMesh(GE[q], mat, lists[q].length); m.castShadow = !['flower', 'grass', 'lily', 'mush'].includes(q); m.frustumCulled = false; W.inst[q] = m;
    lists[q].forEach((o, i) => { o.m = m; o.i = i; place(o); if (o.c) m.setColorAt(i, tint.set(o.c)); else if (q.startsWith('tree')) m.setColorAt(i, tint.setScalar(.88 + hash(i, 3) * .16)); }); root.add(m);
  }
  W.hide = (n, h) => { if (!!n.hid !== h) { n.hid = h; place(n, h ? .001 : n.f ?? 1); } };
  W.show = (n, f) => { if (n.f !== f) { n.f = f; place(n, f); } };
  // živé tvory
  const birds = [], C = ['#ff8fa3', '#7cc4ff', '#ffd45e', '#ffffff', '#b79cff', '#ffa86b'];
  for (let i = 0; i < 9; i++) { const o = new T.Group(); o.add(mesh([['s', C[i % 6], 0, 0, 0, .28, .24, .4], ['s', C[i % 6], 0, .16, .34, .2], ['k', '#ffb347', 0, .14, .58, .07, .2, .07, Math.PI / 2], ['l', '#333', .12, .2, .46, .04], ['l', '#333', -.12, .2, .46, .04]], false)); for (const s of [1, -1]) { const w = mesh([['s', C[(i + 1) % 6], .4 * s, 0, 0, .42, .05, .22]], false); o.add(w); o[s > 0 ? 'w1' : 'w2'] = w; } root.add(o); birds.push({ o, a: i * 1.7, R: 14 + i * 5, cx: Math.sin(i * 5) * 22, cz: Math.cos(i * 3) * 22, h: 9 + i % 4 * 2.2, v: .16 + i % 3 * .05 }); }
  const fish = []; const spots = [...LAKES.map(l => [l[0], l[1], l[2] * .5]), ...LAKES.map(l => [l[0], l[1], l[2] * .4]), ...[-40, -10, 20, 45].map(z => [riverX(z), z, 1])];
  spots.forEach(([x, z, r], i) => { const o = mesh([['s', C[i % 6], 0, 0, 0, .2, .26, .45], ['k', C[(i + 2) % 6], 0, 0, -.52, .22, .32, .08, Math.PI / 2], ['l', '#333', .15, .08, .26, .05], ['l', '#333', -.15, .08, .26, .05]], false); root.add(o); fish.push({ o, x, z, r, i }); });
  const flies = []; for (let i = 0; i < 18; i++) { const bee = i % 4 === 3, o = new T.Group(); if (bee) o.add(mesh([['s', '#ffd23f', 0, 0, 0, .13, .12, .18], ['s', '#4a3b2a', 0, 0, .02, .135, .125, .05]], false)); for (const s of [1, -1]) { const w = mesh([['s', bee ? '#ffffff' : C[i % 6], .14 * s, 0, .05, .15, .02, .13], ['s', bee ? '#ffffff' : C[(i + 3) % 6], .1 * s, 0, -.1, .1, .02, .09]], false); o.add(w); o[s > 0 ? 'w1' : 'w2'] = w; } root.add(o); const f = lists.flower[(i * 37) % lists.flower.length]; flies.push({ o, f, i }); }
  const gl = new T.BufferGeometry(), gp = []; for (let i = 0; i < 70; i++) { const f = lists.flower[(i * 53) % lists.flower.length]; gp.push(f.x + hash(i, 1) * 4, f.y + .6 + hash(i, 2) * 1.8, f.z + hash(i, 4) * 4); } gl.setAttribute('position', new T.Float32BufferAttribute(gp, 3));
  const glow = new T.Points(gl, new T.PointsMaterial({ color: '#fff3a0', size: .22, transparent: true, opacity: 0, depthWrite: false })); root.add(glow);
  // obloha a počasie
  const sun = new T.DirectionalLight('#fff1d6', 2.1), hemi = new T.HemisphereLight('#e4f4ff', '#b9d99a', 1.75); sun.castShadow = true; sun.shadow.mapSize.setScalar(low ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .05; scene.add(sun, sun.target, hemi); scene.fog = new T.Fog('#cfeeff', 45, 170); scene.background = new T.Color('#aee1ff');
  const clouds = new T.Group(); for (let i = 0; i < 12; i++) { const s = 1 + hash(i, 9), q = new T.Mesh(geo([['s', '#fff', 0, 0, 0, 4 * s, 1.6 * s, 2.4 * s], ['s', '#fff', 3 * s, -.2, .5, 2.6 * s, 1.2 * s, 2 * s], ['s', '#fff', -3 * s, -.2, -.3, 2.8 * s, 1.3 * s, 2 * s]]), new T.MeshLambertMaterial({ vertexColors: true, emissive: '#8899aa', emissiveIntensity: .35, fog: false })); q.position.set((hash(i, 1) - .5) * 240, 34 + hash(i, 2) * 14, (hash(i, 3) - .5) * 240); clouds.add(q); } scene.add(clouds);
  const PN = low ? 500 : 900, pg = new T.BufferGeometry(), pp = new Float32Array(PN * 3); for (let i = 0; i < PN; i++) { pp[i * 3] = (Math.random() - .5) * 44; pp[i * 3 + 1] = Math.random() * 22; pp[i * 3 + 2] = (Math.random() - .5) * 44; } pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 32; { const x = dot.getContext('2d'); const q = x.createRadialGradient(16, 16, 2, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(.6, '#ffffffcc'); q.addColorStop(1, '#ffffff00'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); } glow.material.map = new T.CanvasTexture(dot);
  const drops = new T.Points(pg, new T.PointsMaterial({ map: glow.material.map, size: .16, transparent: true, depthWrite: false, opacity: 0 })); drops.frustumCulled = false; scene.add(drops);
  const bow = new T.Group();['#ff8a8a', '#ffc078', '#fff08a', '#9be59b', '#8ac8ff', '#c3a2ff'].forEach((q, i) => bow.add(new T.Mesh(new T.TorusGeometry(62 - i * 1.5, .8, 6, 60, Math.PI), new T.MeshBasicMaterial({ color: q, transparent: true, opacity: 0, fog: false, depthWrite: false })))); bow.position.set(0, -6, -95); scene.add(bow);
  const sg = new T.BufferGeometry(), sp = []; for (let i = 0; i < 350; i++) { const a = hash(i, 5) * 6.28, e = .12 + hash(i, 6) * 1.4; sp.push(Math.cos(a) * Math.cos(e) * 230, Math.sin(e) * 230, Math.sin(a) * Math.cos(e) * 230); } sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); const stars = new T.Points(sg, new T.PointsMaterial({ color: '#fff', size: 1.7, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(stars);
  // Počasie aj denný čas sa počítajú z hodín, takže ich majú všetci rovnaké bez posielania dát.
  const KIND = ['slnko', 'slnko', 'mraky', 'dážď', 'dúha', 'sneh', 'slnko', 'hmla'], ICON = { slnko: '☀️', mraky: '⛅', 'dážď': '🌧️', 'dúha': '🌈', sneh: '❄️', hmla: '🌫️' }, SEG = 150;
  const kindAt = s => { const q = KIND[Math.floor(hash(s, 77) * 8)]; return kindRaw(s - 1) === 'dážď' ? 'dúha' : q === 'dúha' ? 'slnko' : q; }, kindRaw = s => KIND[Math.floor(hash(s, 77) * 8)];
  const w = { cloud: .2, rain: 0, snow: 0, fog: 0, bow: 0 }, sk = new T.Color(), s2 = new T.Color(); let chirp = 3;
  W.weather = now => { let s = W.force || kindAt(Math.floor(now / 1000 / SEG)); if (W.sea === 3) s = s === 'dážď' ? 'sneh' : s; else if (s === 'sneh' && !W.force) s = 'mraky'; return { k: s, icon: ICON[s] }; };
  W.dayT = now => (now / 1000 % 720) / 720;
  W.update = (dt, now, px, py, pz, camera) => { W.sea = px < 200 ? seasonAt(px, pz) : -1;
    const t = now / 1000 % 100000; wu.t.value = t; const q = W.weather(now).k, e = Math.min(1, dt * .5);
    w.cloud = lerp(w.cloud, { slnko: .15, mraky: .7, 'dážď': 1, 'dúha': .3, sneh: .75, hmla: .6 }[q], e); w.rain = lerp(w.rain, +(q === 'dážď' && px < 200 || !!W.wet), W.wet ? .1 : e); w.snow = lerp(w.snow, W.sea === 3 ? 1 : +(q === 'sneh' && px < 200), e); w.fog = lerp(w.fog, +(q === 'hmla'), e); w.bow = lerp(w.bow, +(q === 'dúha'), e);
    const a = W.force ? .3 : W.dayT(now), night = smooth(.82, .87, a) * (1 - smooth(.96, 1, a)), dusk = Math.max(0, 1 - Math.abs(a - .81) / .06) + Math.max(0, 1 - Math.abs(a - .98) / .03); W.night = night;
    sk.set('#9edcff').lerp(s2.set('#c5d5e2'), w.cloud * .75).lerp(s2.set('#ffc7a8'), Math.min(1, dusk) * .6).lerp(s2.set('#34406f'), night * .93); scene.background.copy(sk); scene.fog.color.copy(sk).lerp(s2.set('#ffffff'), .22 * (1 - night)); scene.fog.near = lerp(50, 12, w.fog); scene.fog.far = lerp(175, 60, w.fog); wu.sky.value.copy(scene.fog.color); wu.dim.value = 1 - night * .55;
    sun.intensity = lerp(2.2, 1.05, w.cloud) * (1 - night * .72); hemi.intensity = lerp(1.75, 1.6, w.cloud) * (1 - night * .45); sun.color.set('#fff1d6').lerp(s2.set('#ffb58a'), Math.min(1, dusk) * .7).lerp(s2.set('#a9bcff'), night);
    sun.target.position.set(px, py, pz); sun.position.set(px + 22, py + 42, pz + 16); stars.material.opacity = night; stars.position.set(px, 0, pz); glow.material.opacity = night * (.6 + .4 * Math.sin(t * 2));
    clouds.position.set(px * .6, 0, pz * .6); clouds.children.forEach((o, i) => { o.position.x += dt * (.5 + i % 3 * .3); if (o.position.x > 130) o.position.x = -130; o.visible = i < 4 + w.cloud * 9; });
    bow.children.forEach(o => o.material.opacity = w.bow * .5); bow.visible = w.bow > .02;
    const wet = Math.max(w.rain, w.snow); drops.visible = wet > .03; if (drops.visible) { const sn = w.snow > w.rain; drops.material.opacity = wet * .85; drops.material.size = sn ? .24 : .2; drops.material.color.set(sn ? '#fff' : '#7fb6ee'); drops.position.set(px, py - 2, pz); for (let i = 0; i < PN; i++) { let y = pp[i * 3 + 1] - dt * (sn ? 2.2 : 17); if (sn) pp[i * 3] += Math.sin(t + i) * dt * .7; if (y < 0) y += 22; pp[i * 3 + 1] = y; } pg.attributes.position.needsUpdate = true; }
    if (px > 200) return;
    for (const b of birds) { const g = b.a + t * b.v; b.o.position.set(b.cx + Math.cos(g) * b.R, b.h + Math.sin(t + b.a) * 1.2, b.cz + Math.sin(g) * b.R); b.o.rotation.y = -g; const f = Math.sin(t * 9 + b.a) * .7; b.o.w1.rotation.z = f; b.o.w2.rotation.z = -f; }
    for (const f of fish) { const c = (t * .23 + f.i * .37) % 1, g = f.i * 2 + Math.floor(t * .23 + f.i * .37) * 1.9, jump = c < .2; f.o.visible = jump; if (jump) { const u = c / .2; f.o.position.set(f.x + Math.cos(g) * f.r * .5 + Math.sin(g) * (u - .5) * 2.4, Math.sin(u * Math.PI) * 1.4 - .2, f.z + Math.sin(g) * f.r * .5 + Math.cos(g) * (u - .5) * 2.4); f.o.rotation.set((u - .5) * 2.4, g, 0); } }
    for (const { o, f, i } of flies) { const g = t * .7 + i; o.position.set(f.x + Math.sin(g) * 1.6 + Math.sin(g * 2.7) * .4, f.y + .9 + Math.sin(g * 1.9) * .35, f.z + Math.cos(g * .8) * 1.6); o.rotation.y = g; const fl = Math.sin(t * (i % 4 === 3 ? 40 : 13) + i) * .9; o.w1.rotation.z = fl; o.w2.rotation.z = -fl; }
    if ((chirp -= dt) < 0) { chirp = 5 + Math.random() * 9; if (night < .3 && w.rain < .3) sfx.chirp(); }
  };
  return W;
}
