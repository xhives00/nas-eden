// Zvieratá, ktoré naozaj chodia: kosti, krok, cval, skok a let. Rovnako sa hýbu pod jazdcom, vo výbehu aj líška zlodejka.
import * as T from 'three';
import { clamp, smooth, geo, mat } from './util.js';
import { skin, skinned, mix } from './body.js';
import { petGeo } from './critters.js'; import { jeKov, kovMat, kovKosti, leskni } from './kov.js';
import { blob, C } from './blob.js';
// L nohy [x, z, výška bedra, hrúbka, počet], H hlava [y, z otočného bodu, smer roviny y, z], T chvost [y, z, odkiaľ], W krídla [x, y, z, dĺžka, farby], sc veľkosť pri jazdení, sz kde sa sedí
export const RIG = {
  sliepka: { L: [.1, 0, .24, .045, 2], H: [.62, .14, .8, .6], T: [.52, -.26, -.28], W: [.27, .56, .06, .62, 0], sc: 2.35, sz: -.06 },
  pav: { L: [.1, 0, .34, .045, 2], H: [.68, .2, .92, .38], T: [.6, -.27, -.27], W: [.21, .68, .06, .72, 1], sc: 1.95, sz: -.1, fan: 1 },
  ovecka: { L: [.19, .24, .45, .085, 4], H: [.84, .4, .2, .98], sc: 1.55, sz: -.06 },
  koza: { L: [.16, .26, .5, .085, 4], H: [.88, .32, .6, .8], T: [.88, -.42, -.46], sc: 1.6, sz: -.08 },
  prasa: { L: [.2, .26, .3, .11, 4], H: [.72, .24, .15, .99], T: [.66, -.52, -.55], sc: 1.6, sz: -.12 },
  krava: { L: [.24, .34, .52, .115, 4], H: [1, .42, .35, .94], T: [1, -.62, -.64, .1], sc: 1.5, sz: -.1 },
  ponik: { L: [.19, .32, .55, .1, 4], H: [1, .34, .6, .8], T: [1, -.54, -.55], sc: 1.55, sz: -.1 },
  kapybara: { L: [.2, .28, .26, .11, 4], H: [.74, .22, .2, .98], sc: 1.65, sz: -.18 },
  korytnacka: { F: [[.36, .2, .28, .62, .09, .42], [.32, .18, -.38, .48, .08, -.56]], H: [.32, .42, .3, .95], T: [.2, -.5, -.54], sc: 1.75, sz: -.08 },
  papagaj: { H: [.92, .1, 1, 0], T: [.36, -.08, 0], W: [.17, .78, .02, .85, 2], sc: 2.1, sz: -.06, up: .5 },
  liska: { L: [.12, .24, .36, .065, 4], H: [.58, .3, .35, .94], T: [.5, -.36, -.4], sc: 1.7, sz: -.08 },
  tucniak: { L: [.12, .02, .17, .07, 2], H: [.68, .12, .85, .5], T: [.32, -.34, -.38], sc: 2.05, sz: -.1 },
  medvedik: { L: [.2, .25, .3, .125, 4], H: [.8, .24, .35, .94], T: [.6, -.48, -.5], sc: 1.6, sz: -.14 },
  drak: { L: [.19, .26, .36, .105, 4], H: [.94, .3, .55, .84], T: [.62, -.44, -.47], W: [.24, .86, -.02, 1.02, 3], sc: 1.62, sz: -.1 },
  opica: { L: [.16, .24, .42, .08, 4], H: [.82, .3, .35, .94], T: [.7, -.38, -.42], sc: 1.62, sz: -.08 },
  turbo: { H: [.55, .5, .3, .95], T: [.12, -.6, -.66], sc: 1.7, sz: -.1 },
  sob: { L: [.19, .46, .55, .1, 4], H: [1.02, .5, .6, .8], T: [1, -.7, -.72], sc: 1.62, sz: .1, m: -.44, nos: [0, 1.42, 1.17] }
};
const legsOf = R => R.F ? R.F.flatMap(f => [1, -1].map(s => ({ a: [f[0] * s, f[1], f[2]], b: [f[3] * s, f[4], f[5]], r: .11 }))) : R.L ? (R.L[4] === 2 ? [[1, 1], [-1, 1]] : [[1, 1], [-1, 1], [1, -1], [-1, -1]]).map(([s, q]) => ({ a: [R.L[0] * s, R.L[2] + .05, R.L[1] * q], b: [R.L[0] * s, 0, R.L[1] * q], r: R.L[3] })) : [];
// kosti: 0 trup, 1 hlava, 2 chvost, 3–4 krídla, potom horná a dolná časť každej nohy
const joints = kind => { const R = RIG[kind], L = legsOf(R), W = R.W || [0, .5, 0], up = R.L ? R.L[2] + .18 : .4; return [[0, up, 0, -1], [0, R.H[0], R.H[1], 0], [0, ...(R.T || [up, -.3]).slice(0, 2), 0], [W[0], W[1], W[2], 0], [-W[0], W[1], W[2], 0], ...L.flatMap((l, i) => [[...l.a, 0], [...l.a.map((v, k) => v + (l.b[k] - v) * .5), 5 + i * 2]])]; };
// ku ktorej kosti patrí každý bod modelu
export function weigh(g, kind) {
  const R = RIG[kind]; if (!R || g.attributes.skinIndex) return g; const p = g.attributes.position, n = p.count, si = new Uint8Array(n * 4), sw = new Float32Array(n * 4), L = legsOf(R), H = R.H, Q = R.T, two = R.L?.[4] === 2;
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = []; let rest = 1; const put = (b, w) => { w = Math.min(rest, w); if (w > .004) { q.push([b, w]); rest -= w; } };
    L.forEach((l, k) => { const d = l.b.map((v, j) => v - l.a[j]), D = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], t = ((x - l.a[0]) * d[0] + (y - l.a[1]) * d[1] + (z - l.a[2]) * d[2]) / D, u = clamp(t, 0, 1), far = two ? x * l.a[0] > 0 && y < R.L[2] - .02 ? 0 : 9 : Math.hypot(x - l.a[0] - d[0] * u, y - l.a[1] - d[1] * u, z - l.a[2] - d[2] * u), w = (1 - smooth(l.r * 1.45, l.r * 2.3, far)) * smooth(.02, .4, t); if (w <= 0) return; const low = smooth(.42, .62, t); put(6 + k * 2, w * low); put(5 + k * 2, w * (1 - low)); });
    if (R.fan) put(2, z < -.1 && Math.hypot(x, y - .58) > .72 ? 1 : 1 - smooth(-.27, -.22, z)); /* očká na perách patria celé k chvostu, inak sa pri sklopení natiahnu do ostňov */ put(1, smooth(-.07, .09, (y - H[0]) * H[2] + (z - H[1]) * H[3]) * (kind === 'korytnacka' || H[2] > .9 ? 1 : smooth(H[0] - .34, H[0] - .16, y)));
    if (Q && !R.fan && (kind === 'papagaj' ? y < .36 && z < .02 : z < Q[2] + .05) && (!Q[3] || Math.abs(x) < Q[3])) put(2, kind === 'papagaj' ? 1 - smooth(.2, .36, y) : 1 - smooth(Q[2] - .08, Q[2] + .04, z));
    if (rest > .004) q.push([0, rest]); q.sort((a, b) => b[1] - a[1]); const s = q.slice(0, 4).reduce((a, b) => a + b[1], 0); q.slice(0, 4).forEach(([b, w], m) => { si[i * 4 + m] = b; sw[i * 4 + m] = w / s; });
  }
  g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); return g;
}
// deka so sedlom, ktorá presne sadne na chrbát: polomer trupu sa odmeria z modelu
const saddles = new Map(); const TRIM = ['#ffd84a', '#ffffff', '#ffffff', '#ffe066', '#ffffff', '#ff9ecb', '#ffffff', '#ffd84a', '#ffe9a0'], CLOTH = ['#e8504f', '#d9484a', '#8a5bd6', '#2f3b86', '#ff6fa6', '#2fa58a', '#4f7fd0', '#e8413f', '#7a4fd0'];
function saddle(kind, v, g) {
  const key = kind + v; let q = saddles.get(key); if (q) return q; const R = RIG[kind], p = g.attributes.position, si = g.attributes.skinIndex, zs = R.sz, w = kind === 'sliepka' || kind === 'pav' || kind === 'papagaj' ? .13 : .2; let top = 0, lo = 9;
  for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < .07 && Math.abs(p.getZ(i) - zs) < .09) { if (!si.getX(i)) top = Math.max(top, p.getY(i)); lo = Math.min(lo, p.getY(i)); }
  const cy = (top + lo) / 2, U = 14, V = 5, rad = (a, z) => { let m = 0; for (let i = 0; i < p.count; i++) { if (si.getX(i)) continue; if (Math.abs(p.getZ(i) - z) > .075) continue; const x = p.getX(i), y = p.getY(i) - cy, r = Math.hypot(x, y); let d = Math.atan2(x, y) - a; if (Math.abs(d) < .2) m = Math.max(m, r * Math.cos(d)); } return m; }, A = 1.22, pos = [], col = [], idx = [], c1 = new T.Color(CLOTH[v]), c2 = new T.Color(TRIM[v]);
  const grid = []; for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) grid.push(rad((i / U * 2 - 1) * A, zs + (j / V * 2 - 1) * w)); const at = (i, j) => { let s = 0, n = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I > U || J > V) continue; const r = grid[I * (V + 1) + J]; if (r) { s += r; n++; } } return Math.max(n ? s / n : .3, grid[i * (V + 1) + j] || 0); };
  for (const [k, out] of [[1, .035], [-1, -.02]]) for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) { const a = (i / U * 2 - 1) * A, r = at(i, j) + out, e = i === 0 || i === U || j === 0 || j === V; pos.push(Math.sin(a) * r, cy + Math.cos(a) * r, zs + (j / V * 2 - 1) * w * (k > 0 ? 1.04 : 1)); const c = e ? c2 : c1; col.push(c.r, c.g, c.b); if (k > 0 && i && j) { const o = i * (V + 1) + j, m = o - V - 1; idx.push(m - 1, m, o, m - 1, o, o - 1); } }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); b.setAttribute('color', new T.Float32BufferAttribute(col, 3)); b.setIndex(idx); b.computeVertexNormals(); const y = cy + at(U / 2, 2), wide = Math.min(.17, w);
  const s = geo([['s', mix('#8a5236', CLOTH[v], .2), 0, y + .035, zs, wide * .95, .05, w * .82], ['s', '#6f4029', 0, y + .075, zs + w * .82, wide * .55, .065, .05], ['s', '#6f4029', 0, y + .085, zs - w * .86, wide * .85, .075, .05]]); s.userData.keep = b.userData.keep = true; q = { b, s, y: y + .05, z: zs }; saddles.set(key, q); return q;
}
// roztiahnuté krídla: vysunú sa pri behu a vo vzduchu
const FEATH = [['#fffaf2', '#f1d9b8', '#e8c49a'], ['#2fa58a', '#57c9a0', '#ffd84a'], ['#3f7fe0', '#4aa8f0', '#ffd84a'], ['#ffb86b', '#ffd59a', '#ff9f5a']], VARC = [null, ['#ffc53a', '#ffe08c', '#f2ab2e'], ['#ff8a8a', '#fff08a', '#8ac8ff'], ['#4b5bb5', '#8f9cf0', '#ffe066'], ['#ff9ecb', '#ffd3e6', '#ffffff'], ['#8fe3c8', '#d3fff0', '#ffffff'], ['#d3dae6', '#eef2f9', '#b2bccd'], ['#e6edf6', '#fbfdff', '#c3d0e2'], ['#bfeaff', '#ecfbff', '#a9d4ff']], wings = new Map();
const wingGeo = (i, v) => { const k = i + 'w' + v; let q = wings.get(k); if (!q) { const [a, b, c] = VARC[v] || FEATH[i], f = (x, z, r, l, col) => C(.12, 0, 0, .07, x * l, 0, z * l, r, { c: col, k: .05, fl: 0 }); q = [1, -1].map(s => { const g = blob([C(0, 0, 0, .075, .42, .015, .06, .085, { c: a, k: .08 }), f(1, .02, .085, 1, b), f(.95, -.2, .09, .98, c), f(.82, -.36, .095, .95, b), f(.62, -.48, .1, .9, c), f(.38, -.5, .1, .8, b), C(.12, .03, .03, .09, .5, .04, 0, .1, { c: a, k: .06 })], { cell: .05 }).geo, p = g.attributes.position, ix = g.index.array; g.deleteAttribute('fur'); for (let j = 0; j < p.count; j++) p.setY(j, p.getY(j) * .55 + Math.sin(Math.min(1, p.getX(j)) * Math.PI) * .07); if (s < 0) { for (let j = 0; j < p.count; j++) p.setX(j, -p.getX(j)); for (let j = 0; j < ix.length; j += 3) { const t = ix[j]; ix[j] = ix[j + 1]; ix[j + 1] = t; } } g.computeVertexNormals(); if (jeKov(v)) leskni(g); g.userData.keep = true; return g; }); wings.set(k, q); } return q; };
// žiara červeného nosa
let zM; const ziara = () => { if (!zM) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,90,90,.9)'); g.addColorStop(.4, 'rgba(255,60,70,.35)'); g.addColorStop(1, 'rgba(255,60,70,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); zM = new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthWrite: false, transparent: true, opacity: .6 }); } return zM; };
const clothM = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), PI2 = Math.PI * 2, mix1 = (a, b, t) => a + (b - a) * t;
const WALK = [.25, .75, 0, .5], GALOP = [.5, .64, 0, .12];
export class Zver {
  constructor(kind, v = 0, seed = 0, ride = false) {
    const R = this.R = RIG[kind], g = petGeo(kind, v, seed), J = joints(kind); this.kind = kind; this.g = new T.Group(); const B = this.B = J.map(() => new T.Bone()); J.forEach((j, i) => { const o = j[3] < 0 ? [0, 0, 0] : J[j[3]]; B[i].position.set(j[0] - o[0], j[1] - o[1], j[2] - o[2]); if (j[3] >= 0) B[j[3]].add(B[i]); }); this.y0 = B[0].position.y;
    this.m = new T.SkinnedMesh(g, jeKov(v) ? kovKosti(v) : skinned); this.m.castShadow = true; g.boundingSphere || g.computeBoundingSphere(); this.m.boundingSphere = new T.Sphere(g.boundingSphere.center.clone(), g.boundingSphere.radius * 1.5); this.g.add(B[0], this.m); this.g.updateWorldMatrix(true, true); this.sk = new T.Skeleton(B); this.m.bind(this.sk);
    this.legs = []; for (let i = 5; i < B.length; i += 2) this.legs.push([B[i], B[i + 1]]); this.sc = (ride ? R.sc : 1) * (v ? ride ? 1.08 : 1.18 : 1); this.g.scale.setScalar(this.sc); this.f = seed * 1.7 % 6; this.t = seed % 50; this.a = this.sq = this.gl = this.air = this.mv = this.gr = 0; this.by = this.pi = this.ro = 0; this.leg = (R.L ? R.L[2] : .3) * this.sc;
    if (R.W) this.wg = wingGeo(R.W[4], v).map((q, i) => { const m = new T.Mesh(q, jeKov(v) ? kovMat(v) : skin); m.castShadow = true; m.visible = false; B[3 + i].add(m); return m; });
    if (ride) { const s = saddle(kind, v, g), h = new T.Mesh(s.b, clothM), k = new T.Mesh(s.s, mat); h.castShadow = true; for (const m of [h, k]) { m.position.y = -this.y0; B[0].add(m); } this.seat = [s.y * this.sc, s.z * this.sc]; this.pv = this.y0 * this.sc; }
    if (R.nos) { const n = this.nos = new T.Sprite(ziara()); n.position.set(R.nos[0], R.nos[1] - R.H[0], R.nos[2] - R.H[1] + .04); B[1].add(n); }
  }
  // s: rýchlosť v m/s, o: { air vo vzduchu, vy zvislá rýchlosť, swim pláva, dig hrabe, eat pasie sa }
  update(dt, s, o = {}) {
    if (o.let) s = Math.max(s, 4.6); // vo vzduchu cvála ďalej
    const R = this.R, B = this.B, D = Math.min(1, dt * 9), t = this.t += dt, two = R.L?.[4] === 2, mv = this.mv = mix1(this.mv, s > .08 ? 1 : 0, D), gl = this.gl = mix1(this.gl, smooth(2.6, 6.5, s), D), was = this.air, air = this.air = mix1(this.air, o.air ? 1 : 0, Math.min(1, dt * 12)), vy = clamp(o.vy || 0, -12, 12); if (o.air) this.sq = 0; else if (was > .5 && !this.dn) { this.sq = 1; this.dn = 1; } if (o.air) this.dn = 0; const sq = this.sq = Math.max(0, this.sq - dt * 3.4), land = Math.sin(sq * Math.PI) * .9;
    const L = 2.5 * this.leg + .2 + s * (two ? .17 : .25); if (s > .08) this.f += dt * Math.min(19, PI2 * s / L) * (1 - air * .85); const f = this.f, sf = Math.sin(f), A = mv * clamp(.3 + s * .1 / Math.sqrt(this.sc), 0, two ? .85 : .78) * (1 - air), eat = this.gr = mix1(this.gr, o.eat ? 1 : 0, Math.min(1, dt * 2.5)), dig = o.dig || 0;
    // trup: pri kroku sa pohupuje, vo cvale letí a kolíše sa dopredu a dozadu
    const hop = two ? Math.abs(Math.sin(f)) * .1 : mix1(Math.abs(Math.cos(f)) * .03, (.5 - .5 * sf) * .2, gl), br = Math.sin(t * 2.4) * .012 * (1 - mv); this.by = (hop * mv * (1 - air) - land * .16) * this.leg / .55 * .9 + (R.up ? (R.up + Math.sin(t * 3) * .07) * (this.seat ? 1 : 0) : 0);
    this.pi = (two ? .1 * mv : -Math.cos(f - 3.9) * .14 * gl * mv) * (1 - air) - air * vy * .034 + land * .08 + dig * (.2 + Math.sin(t * 19) * .05) - (o.let ? vy * .04 : 0); if (this.nos) this.nos.scale.setScalar(.62 + Math.sin(t * 3.1) * .1); this.ro = (Math.sin(f) * .045 * (1 - gl) * (two ? 1.8 : 1) * mv + (o.swim ? Math.sin(t * 2) * .05 : 0)); const b = B[0]; b.position.y = this.y0 + this.by / this.sc; b.rotation.set(this.pi, Math.sin(t * 9) * .05 * dig, this.ro); b.scale.set(1 + br + land * .05, 1 + br - land * .1, 1 + br);
    // hlava vyrovnáva kolísanie, kýve sa a občas sa obzrie
    const lk = Math.sin(t * .5) + Math.sin(t * 1.27) * .6; B[1].rotation.set(-this.pi * .75 + (two ? Math.sin(f * 2) * .12 : Math.sin(f + 1) * .1) * mv * (1 - air) + eat * (R.H[0] > .8 ? 1 : .55) * (1 + Math.sin(t * 7) * .06) + dig * (.35 + Math.sin(t * 13) * .22), lk * .22 * (1 - mv) * (1 - eat * .6), Math.sin(t * .8) * .06 * (1 - mv)); if (two) B[1].position.z = R.H[1] + Math.sin(f * 2) * .035 * mv;
    // chvost
    const tl = B[2].rotation; if (R.fan) tl.set(-.95 * clamp(s / 6, 0, 1) - air * .35 + Math.sin(t * 1.3) * .04, 0, Math.sin(t * 2) * .03 + Math.sin(f) * .06 * mv); else tl.set((this.kind === 'krava' || this.kind === 'ponik' ? .75 : this.kind === 'liska' ? .28 : .3) * gl * mv + air * .5 + Math.sin(f + .8) * .16 * mv - dig * .5, Math.sin(t * (2.4 + dig * 9)) * (.22 + .1 * (1 - mv) + dig * .3), 0);
    // krídla: pri behu sa chvejú, vo vzduchu mávajú
    if (R.W) { const fly = Math.max(air, R.up && this.seat ? .75 + .25 * mv : 0), fa = Math.sin(t * (o.air || !R.up ? 24 : 15)), w = fly * (1.25 + fa * .75) + (1 - fly) * (mv * gl * (.45 + Math.sin(t * 20) * .22) + Math.max(0, Math.sin(t * .7) - .95) * 14 * Math.abs(Math.sin(t * 16)) * .4), k = R.W[3] * clamp(fly + mv * gl * .62, 0, 1); this.wg.forEach((m, i) => { m.visible = k > .08; m.scale.set(k, k, k); }); B[3].rotation.set(0, .15, w - .35); B[4].rotation.set(0, -.15, .35 - w); }
    if (R.F) { const w = o.swim ? 5.5 : 1.7 + s * .7, a = o.swim ? .65 : .42 * mv + .02; this.legs.forEach(([u], i) => { const q = i % 2 ? -1 : 1, p = t * w + (i === 1 || i === 2 ? o.swim ? 0 : Math.PI : 0), k = i > 1 ? .6 : 1; u.rotation.set(0, Math.sin(p) * a * q * k, (Math.cos(p) * a * .55 + (air ? .35 : 0)) * q * k); }); return; }
    this.legs.forEach(([u, d], i) => {
      const back = i > 1, p = f + (two ? i * Math.PI : mix1(WALK[i], GALOP[i], gl) * PI2), sn = Math.sin(p), cs = Math.cos(p); let x = -A * sn + (back ? -.05 : .02) * gl, k = Math.max(0, cs) * A * (back ? 1.15 : 1.5); if (two) k = Math.max(0, cs) * A * 1.3;
      const up = smooth(-3, 4, vy), ax = two ? .5 : back ? mix1(-.55, .75, up) : mix1(-.75, -.95, up), ak = two ? -.5 : back ? mix1(.4, .35, up) : mix1(.35, 1.55, up); x = mix1(x, ax, air); k = mix1(k, ak, air); if (land) { x -= land * (back ? .35 : .3); k += land * .6; } if (dig && !back) { x = -.5 + Math.sin(t * 19 + i * Math.PI) * .55; k = .5; } u.rotation.x = x - this.pi * .8; d.rotation.x = k;
    });
  }
  // miesto pre spolujazdca (len na sobovi)
  miesto(i, out) { const g = this.g.parent, r = g.rotation.y, z0 = (this.R.m ?? 0) * this.sc, y0 = this.seat[0] - this.pv, c = Math.cos(this.pi), s = Math.sin(this.pi), z = y0 * s + z0 * c; out.x = g.position.x + Math.sin(r) * z; out.z = g.position.z + Math.cos(r) * z; out.y = g.position.y + this.pv + this.by + y0 * c - z0 * s; out.r = r; out.p = this.pi * .7; return out; }
  dispose() { this.sk.dispose(); this.g.parent?.remove(this.g); }
}
