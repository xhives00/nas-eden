// Stopa vzácnych zvierat: dúhová nechá za sebou dúhu, ostatné iskry, hviezdy, cukríky alebo mätu. Vidia ju všetci.
import * as T from 'three';
const N = 72, W = 7, LIFE = 4.2, WIDE = 1.05;
class Duha {
  constructor(scene) {
    this.P = []; const g = this.g = new T.BufferGeometry(), ix = []; this.p = new Float32Array(N * W * 3); this.a = new Float32Array(N * W); const u = new Float32Array(N * W); for (let i = 0; i < N * W; i++) u[i] = i % W / (W - 1); for (let i = 0; i < N - 1; i++) for (let j = 0; j < W - 1; j++) { const a = i * W + j, b = a + W; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('a', new T.BufferAttribute(this.a, 1).setUsage(T.DynamicDrawUsage)); g.setAttribute('u', new T.BufferAttribute(u, 1)); g.setIndex(ix);
    this.m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute float a,u;varying float A,U;void main(){A=a;U=u;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying float A,U;vec3 k(float i){return i<.5?vec3(1.,.27,.3):i<1.5?vec3(1.,.56,.2):i<2.5?vec3(1.,.87,.28):i<3.5?vec3(.38,.86,.42):i<4.5?vec3(.27,.66,1.):vec3(.62,.42,.98);}
      void main(){float x=U*6.,i=floor(x),f=fract(x);vec3 c=mix(k(i),k(min(5.,i+1.)),smoothstep(.72,1.,f));float e=smoothstep(0.,.07,U)*(1.-smoothstep(.93,1.,U));float a=A*e*.86;if(a<.01)discard;gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}` })); this.m.frustumCulled = false; this.m.renderOrder = 2; this.m.visible = false; scene.add(this.m); this.s = scene;
  }
  // now v sekundách; bod sa pridá, keď sa zviera pohne
  push(x, y, z, now) { const P = this.P, q = P[P.length - 1]; if (q && Math.hypot(q[0] - x, q[2] - z) + Math.abs(q[1] - y) * .5 < .34) return; if (q && Math.hypot(q[0] - x, q[2] - z) > 6) P.length = 0; P.push([x, y, z, now]); if (P.length > N) P.shift(); }
  tick(now) {
    const P = this.P; while (P.length && now - P[0][3] > LIFE) P.shift(); this.m.visible = P.length > 1; if (P.length < 2) return;
    for (let i = 0; i < P.length; i++) { const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1, age = (now - p[3]) / LIFE, al = Math.min(1, (P.length - 1 - i) / 3) * Math.min(1, (1 - age) * 1.7) * Math.min(1, i / 4 + (age > .5 ? 0 : .4)), w = WIDE * (1 + age * .25); dx /= l; dz /= l;
      for (let j = 0; j < W; j++) { const u = j / (W - 1) * 2 - 1, o = i * W + j; this.p[o * 3] = p[0] + dz * u * w; this.p[o * 3 + 1] = p[1] + (1 - u * u) * .34 + age * .3 + Math.sin(now * 3 + i * .5) * .04; this.p[o * 3 + 2] = p[2] - dx * u * w; this.a[o] = al; } }
    this.g.setDrawRange(0, (P.length - 1) * (W - 1) * 6); for (const k of ['position', 'a']) this.g.attributes[k].needsUpdate = true;
  }
  dispose() { this.s.remove(this.m); this.g.dispose(); this.m.material.dispose(); }
}
export function createTrails(X) {
  const { S, fx, scene, others, height } = X, L = new Map(), R = Math.random, two = r => (R() - .5) * 2 * r; let t = 0;
  // v 6 sú kvietky pod nohami, keď hráč privonia ku kytici
  // k: 'pet:druh:v' alebo 'nov:druh:v', y je výška zvieraťa
  const one = (id, k, x, y, z, r, sp, dt) => {
    if (sp > 4 && k?.startsWith('nov:turbo') && R() < dt * 22) for (const s of [1, -1]) fx.add(x - Math.sin(r) * 1.35 + Math.cos(r) * .34 * s, y + .6, z - Math.cos(r) * 1.35 - Math.sin(r) * .34 * s, { vx: -Math.sin(r) * 2, vz: -Math.cos(r) * 2, vy: .7, l: .8, s: .34 + R() * .2, gr: 1.1, sh: 4, c: R() < .3 ? '#ffcf6b' : '#f2f4fa', a: .75 });
    let v = /^(pet|nov):/.test(k) ? +k.split(':')[2] : 0; if (v > 5 && k[4] !== 'x') v += 15; // 21 strieborná, 22 chrómová, 23 diamantová
    let o = L.get(id); if (!v) { if (o?.d) { o.d.tick(t); if (!o.d.P.length) { o.d.dispose(); L.delete(id); } } return; } if (!o) L.set(id, o = { q: 0 }); const bx = x - Math.sin(r) * .7, bz = z - Math.cos(r) * .7, G = Math.max(height(x, z), 0), n = X.low ? .55 : 1;
    if (v === 2) { o.d ||= new Duha(scene); if (sp > 1) o.d.push(bx, Math.max(y, G) + .38, bz, t); o.d.tick(t); } else if (o.d) { o.d.tick(t); }
    if ((o.q -= dt * (sp > 1 ? 1 : .16)) > 0) return; o.q = (v === 2 ? .12 : .045) / n;
    if (v === 1) { fx.add(bx + two(.5), y + .3 + R() * 1, bz + two(.5), { vy: .3 + R() * .5, l: 1.6, s: .36 + R() * .2, sh: 2, c: fx.pick(['#ffd23f', '#ffe99a', '#ffb52e']), sp: two(4) }); fx.add(bx + two(.7), G + .12, bz + two(.7), { l: 2.8, s: .17, c: '#fff0b0' }); }
    if (v === 2) fx.add(bx + two(.8), y + .5 + R() * .8, bz + two(.8), { vy: .4, l: 1.2, s: .22, sh: 2, c: fx.pick(['#ff8a8a', '#ffe066', '#9be59b', '#8ac8ff', '#c3a2ff']), sp: two(5) });
    if (v === 3) { const c = fx.pick(['#ffe066', '#c9d2ff', '#ffffff', '#8f9cf0']); fx.add(bx + two(.8), y + .2 + R() * 1.7, bz + two(.8), { vy: .15 + R() * .5, l: 2.4, s: .3 + R() * .36, sh: 2, c, sp: two(2.5), w: .3 }); if (R() < .3) fx.add(bx, y + .9, bz, { l: 1.4, s: .9, gr: .8, sh: 4, c: '#6f7fe0', a: .4 }); }
    if (v === 4) { fx.add(bx + two(.4), y + .7, bz + two(.4), { vx: two(1.2), vz: two(1.2), vy: 2 + R() * 1.6, g: 9, l: 3, s: .24 + R() * .1, c: fx.pick(['#ff6fa6', '#ffd23f', '#6fd6e8', '#b58cff', '#ffffff']), fl: 1 }); if (R() < .4) fx.add(bx + two(.5), y + 1, bz + two(.5), { vy: .7, l: 1.7, s: .42, sh: 5, c: fx.pick(['#ff7fa6', '#ffb3d1']), w: .5 }); }
    if (v === 5) { fx.add(bx + two(.5), y + .8 + R() * .5, bz + two(.5), { vx: two(.7), vz: two(.7), vy: .5, g: .9, d: .5, l: 2.4, s: .34, sh: 1, c: fx.pick(['#8fe3c8', '#5fcfa4', '#d3fff0']), sp: two(4), w: 1.1, fl: 1 }); if (y < G + .5 && G > .1) fx.add(bx + two(.8), G + .16, bz + two(.8), { l: 5.5, s: .34 + R() * .14, sh: 7, c: fx.pick(['#ffffff', '#ffc4dc', '#d9f7ee']) }); }
    if (v === 21) { fx.add(bx + two(.5), y + .3 + R(), bz + two(.5), { vy: .25 + R() * .4, l: 1.7, s: .28 + R() * .2, sh: 2, c: fx.pick(['#ffffff', '#dfe8ff', '#c9d6f2']), sp: two(3) }); fx.add(bx + two(.7), G + .12, bz + two(.7), { l: 2.4, s: .16, c: '#eef3ff' }); }
    if (v === 22) { fx.add(bx + two(.35), y + .25 + R() * .9, bz + two(.35), { l: .55, s: .5 + R() * .3, gr: .5, sh: 4, c: fx.pick(['#dbeaff', '#ffffff', '#a9ccff']), a: .5 }); if (R() < .5) fx.add(bx + two(.5), y + .4 + R(), bz + two(.5), { vy: .2, l: .8, s: .3 + R() * .2, sh: 2, c: fx.pick(['#ffffff', '#7fb6ff']), sp: two(8) }); }
    if (v === 23) { fx.add(bx + two(.8), y + .2 + R() * 1.6, bz + two(.8), { vy: .2 + R() * .4, l: 1.8, s: .24 + R() * .4, sh: 2, c: fx.pick(['#ffffff', '#bff0ff', '#e3d2ff', '#ffd3ec', '#c9ffe9']), sp: two(5), w: .3 }); if (y < G + .5 && G > .1) fx.add(bx + two(.8), G + .14, bz + two(.8), { l: 4.5, s: .26 + R() * .16, sh: 2, c: fx.pick(['#ffffff', '#bff0ff', '#e3d2ff']), sp: two(1) }); }
    if (v === 10) fx.add(bx + two(.5), y + .5 + R() * .8, bz + two(.5), { vy: .5 + R() * .5, l: 1.5, s: .3 + R() * .12, sh: 5, c: fx.pick(['#ff7fa6', '#ff5f7f', '#ffb3c7']), w: .6 });
    if (v === 11) fx.add(bx + two(.6), y + .3 + R() * 1.1, bz + two(.6), { vy: .25 + R() * .4, l: 1.9, s: .26 + R() * .22, sh: 2, c: fx.pick(['#ffe066', '#fff3b0', '#bfe9ff']), sp: two(3) });
    if (v === 12 && R() < .5) fx.add(bx + two(.5), y + 1 + R() * .7, bz + two(.5), { vy: .9 + R() * .5, l: 1.7, s: .42, sh: 8, c: fx.pick(['#6b7cf0', '#ff6fa3', '#3cbf8f', '#ff9b3d']), w: .9 });
    if (v === 13) fx.add(bx + two(.4), y + .3 + R() * .5, bz + two(.4), { vx: two(.8), vz: two(.8), vy: 1.6 + R() * 1.4, g: 2.6, l: 1, s: .2 + R() * .16, c: fx.pick(['#ff7a2f', '#ffcf4d', '#ff5f4a']) });
    if (v === 7) { fx.add(bx + two(.6), y + .4 + R() * 1.4, bz + two(.6), { vy: .4 + R() * .5, l: 1.5, s: .2 + R() * .14, sh: 2, c: fx.pick(['#bfe58a', '#e2f5b8', '#ffe27a']), sp: two(4) }); }
    if (v === 6) { fx.add(bx + two(.6), y + 1 + R() * .8, bz + two(.6), { vx: two(.7), vz: two(.7), vy: .3, g: .9, d: .5, l: 2.4, s: .3, sh: 1, c: fx.pick(['#ffc4dc', '#ffe99a', '#d9c4ff']), sp: two(4), w: 1.1, fl: 1 }); if (y < G + .5 && G > .1) fx.add(bx + two(.9), G + .16, bz + two(.9), { l: 6.5, s: .4 + R() * .2, sh: 7, c: fx.pick(['#ffffff', '#ff9ecb', '#ffe066', '#c3a2ff', '#ff8a8a', '#8ac8ff']) }); }
  };
  return dt => {
    t += dt; const me = X.me; if (!me) return; one('me', S.x > X.FARX ? '' : S.k, S.x, S.y, S.z, S.r, S.sp, dt); one('me+', S.tr ? 'pet:x:' + S.tr : '', S.x, S.y, S.z, S.r, S.sp, dt); for (const [id, o] of others) { const p = o.g.position, far = Math.hypot(p.x - S.x, p.z - S.z) > 55 || p.x > X.FARX; one(id, far ? '' : o.pk, p.x, p.y, p.z, o.g.rotation.y, o.ps || 0, dt); one(id + '+', far || !o.tr ? '' : 'pet:x:' + o.tr, p.x, p.y, p.z, o.g.rotation.y, o.ps || 0, dt); } for (const [id, o] of L) if (!id.startsWith('me') && !others.has(id.replace('+', ''))) { o.d?.dispose(); L.delete(id); }
  };
}
