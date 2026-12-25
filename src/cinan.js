// Čínsky drak (z pagody pre piatich, vlastný z Dračej hory pre troch): jedno mäkké telo na dlhej reťazi kostí, ktorá sa vlní za hlavou ako šarkan.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp, geo, hi, smooth } from './util.js';
import { blob, E, C, P } from './blob.js';
import { skinned, mix } from './body.js';
import { height } from './zem.js';
const R = '#e23b35', R2 = '#f5584a', G = '#ffd35c', G2 = '#fff0b0', O = '#ff9d2e', K = '#3a3040', PI = Math.PI, two = f => [...f(1), ...f(-1)], rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
const D = .56, N = 23, MID = [0, 3, 6, 9, 12], NECK = [[2.55, 0], [2.0, 0], [1.4, 0], [.7, 0]], RY = .8, HS = 1.3; // rozostup článkov, ich počet, kde sú sedadlá, hlava a krk
// kosti: 0 hlava, 1–3 krk, 4… telo, potom štyri nohy, dva fúzy a čeľusť
const B0 = 4, LEG = B0 + N, FUZ = LEG + 4, JAW = FUZ + 2, ALL = JAW + 1, Z = [...NECK.map(n => n[0]), ...Array.from({ length: N }, (_, i) => -i * D)], rad = z => z > 0 ? .5 - .1 * smooth(0, 1.9, z) : .5 + .05 * Math.sin(clamp(-z / 7, 0, 1) * PI) - .4 * smooth(6.6, 12.2, -z);
const SAD = ['#3f8fe0', '#43b581', '#9a62e0', '#ff7fae', '#2fb5c4'];
const LEGP = [[1, 1.45], [-1, 1.45], [1, 10.4], [-1, 10.4]]; // strana a článok, pri ktorom noha vyrastá
const spine = z => { if (z >= Z[0]) return [[0, 1]]; for (let i = 1; i < Z.length; i++) if (z >= Z[i]) { const t = smooth(0, 1, (z - Z[i]) / (Z[i - 1] - Z[i])); return [[i - 1, t], [i, 1 - t]]; } return [[Z.length - 1, 1]]; };
let made = {};
// farby vlastných drakov: [názov, telo, hriva]; 'd' je dračí duch
export const DFARBY = [['Nefritový', '#2fb583', '#ffe08a'], ['Oblohový', '#3f97ea', '#d9f3ff'], ['Fialový', '#8f62e0', '#ffc2ec'], ['Ružový', '#ff7fb0', '#fff0b8'], ['Perleťový', '#f3ecff', '#a9c8ff'], ['Polnočný', '#454a8c', '#ffd35c']], DUCH = ['Dračí duch', '#bfe4ff', '#ffffff'];
// prefarbí sa len to, čo je na pôvodnom drakovi červené a oranžové; vlastný drak má tri sedadlá
function ofarbi(low, f) {
  const k = low + '|' + f; if (made[k]) return made[k]; const z = shape(low), [, telo, hriva] = f === 'd' ? DUCH : DFARBY[f] || DFARBY[0], g = new T.BufferGeometry(); for (const q in z.attributes) g.setAttribute(q, z.attributes[q]);
  const c = z.attributes.color.clone(), q = new T.Color(), a = {}, A = new T.Color(telo), B = new T.Color(hriva), la = new T.Color(R).getHSL({}, T.SRGBColorSpace).l; for (let i = 0; i < c.count; i++) { q.setRGB(c.getX(i), c.getY(i), c.getZ(i)); q.getHSL(a, T.SRGBColorSpace); const h = a.h > .5 ? a.h - 1 : a.h; if (a.s < .45 || Math.abs(h) > .12) continue; if (h < .035 && a.l < .72) { const s = a.l / la; q.copy(A).convertLinearToSRGB().multiplyScalar(Math.min(1.16, .3 + .7 * s)).convertSRGBToLinear(); } else if (h >= .035 && a.l < .72) q.lerp(B, .85); else continue; if (f === 'd') q.multiplyScalar(1.18); c.setXYZ(i, q.r, q.g, q.b); }
  g.setAttribute('color', c); const [s0, s3, po] = z.userData.sed, od = f === 'd' ? s0 : s3, I = z.index.array, J = new I.constructor(I.length - (po - od)); J.set(I.subarray(0, od)); J.set(I.subarray(po), od); g.setIndex(new T.BufferAttribute(J, 1)); g.userData.keep = true; return made[k] = g;
}
function shape(low) {
  if (made[low]) return made[low]; const cell = low ? .125 : .088, parts = [], add = (g, w) => { g.deleteAttribute('fur'); const p = g.attributes.position, n = p.count, si = new Uint8Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) w(p.getX(i), p.getY(i), p.getZ(i)).forEach(([b, k], j) => { si[i * 4 + j] = b; sw[i * 4 + j] = k; }); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); parts.push(g); return g; }, small = L => geo(low ? L : hi(L)), one = b => () => [[b, 1]];
  // telo s hrivou po chrbte; pri sedadlách je chrbát hladký
  const seg = [2.35, 1.6, .8, 0, -1, -2, -3, -4, -5, -6, -7, -8, -9, -10, -11, -12.1], onSeat = z => MID.some(m => Math.abs(z + m * D) < .52), tuft = rep(38, i => { const z = 1.95 - i * .37; return onSeat(z) ? [] : [C(0, rad(z) - .05, z, .11 - .001 * i, 0, rad(z) + .3 - Math.max(0, i - 24) * .012, z - .24, .025, { c: i % 2 ? O : G, k: .04 })]; });
  const b = add(blob([...seg.slice(1).map((z, i) => C(0, 0, seg[i], rad(seg[i]), 0, 0, z, rad(z), { c: R, k: .1 })), ...tuft, ...rep(7, i => { const a = (i - 3) * .42; return [C(0, 0, -11.8, .13, Math.sin(a) * .95, Math.cos(a) * .3 + Math.abs(a) * .5, -12.7 - Math.cos(a * 1.3) * .75, .035, { c: i % 2 ? O : G, k: .06 })]; })], { cell }).geo, (x, y, z) => spine(z));
  // šupiny a zlaté brucho sa domaľujú priamo na telo
  { const p = b.attributes.position, c = b.attributes.color, cr = new T.Color(R), hl = new T.Color(R2), dk = new T.Color('#b9262c'), go = new T.Color(G), g2 = new T.Color(G2), q = new T.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = rad(z), h = Math.hypot(x, y); if (h > r + .07 || z < -11.7) continue; const a = Math.atan2(x, y), be = smooth(2.02, 2.16, Math.abs(a)); const u = a * r / .27, row = z / .3, ro = Math.floor(row), f = row - ro, w = Math.abs(((u + (ro % 2 ? .5 : 0)) % 1 + 1) % 1 - .5) * 2, sc = f + w * w * .45; q.copy(cr).lerp(hl, smooth(.35, .95, sc)).lerp(dk, smooth(1, 1.25, sc) * .75 + (1 - smooth(0, .18, f)) * .0); if (be > 0) { const s = Math.abs((z / .34 % 1 + 1) % 1 - .5) * 2; q.lerp(go.clone().lerp(g2, smooth(.2, .9, s)), be); } c.setXYZ(i, q.r, q.g, q.b); } }
  // sedadlá: farebný vankúš so zlatým lemom
  const vankus = (m, i) => { const z = -m * D, r = rad(z); return [['s', G, 0, r - .06, z, .46, .15, .5], ['s', SAD[i], 0, r + .015, z, .4, .15, .43], ['s', G, 0, r + .15, z, .07, .05, .07], ['s', SAD[i], 0, r + .1, z - .42, .3, .2, .1], ...two(s => [['l', G, .47 * s, r - .3, z, .07, .12, .07], ['c', SAD[i], .43 * s, r - .12, z, .05, .3, .4, 0, 0, .3 * s]])]; }, iS = parts.length; add(small(MID.slice(0, 3).flatMap(vankus)), (x, y, z) => spine(z)); add(small(MID.slice(3).flatMap((m, i) => vankus(m, i + 3))), (x, y, z) => spine(z));
  // hlava
  const H = 2.55, big = (g, w) => { g.translate(0, 0, -H); g.scale(HS, HS, HS); g.translate(0, 0, H); return add(g, w); }, h = (l) => l.map(p => ({ ...p, z: p.z + H })), hx = l => l.map(p => [p[0], p[1], p[2], p[3], p[4] + H, ...p.slice(5)]);
  big(blob(h([E(0, .12, 0, .62, .56, .6, { c: R }), E(0, -.04, .66, .46, .32, .46, { c: R, k: .16 }), ...two(s => [E(.19 * s, .14, 1.0, .15, .13, .14, { c: R2, k: .07 }), E(.36 * s, -.12, .62, .2, .17, .3, { c: R, k: .1 }), C(.18 * s, .58, .34, .085, .56 * s, .72, .12, .035, { c: O, k: .05 }), C(.24 * s, .5, -.1, .085, .4 * s, 1.02, -.34, .07, { c: G2, k: .04 }), C(.4 * s, 1.02, -.34, .07, .36 * s, 1.36, -.66, .035, { c: G2, k: .03 }), C(.37 * s, .9, -.28, .06, .66 * s, 1.14, -.16, .03, { c: G2, k: .03 }), C(.5 * s, .3, -.2, .12, .92 * s, .42, -.42, .04, { c: R2, k: .06, fl: .5 })]), ...rep(11, i => { const a = -2.35 + i * .47; return [C(Math.sin(a) * .44, .1 + Math.cos(a) * .42, -.2, .16, Math.sin(a) * .86, .1 + Math.cos(a) * .78, -.66 - (i % 2) * .16, .035, { c: i % 2 ? G : O, k: .06 })]; }), P(0, -.26, .72, .44, .13, .5, { c: G }), P(0, .3, .5, .1, .3, .5, { c: O, ed: .05 })]), { cell: low ? .1 : .07 }).geo, one(0));
  const eye = two(s => [['s', '#ffffff', .285 * s, .36, .42, .21], ['s', K, .325 * s, .37, .54, .13], ['l', '#ffffff', .37 * s, .45, .635, .045], ['l', '#ffffff', .29 * s, .32, .655, .022], ['s', '#ff9aa8', .47 * s, .0, .66, .1, .07, .1], ['m', '#8f1f2a', .19 * s, .17, 1.125, .05, .04, .03], ['k', '#ffffff', .24 * s, -.3, .93, .05, .16, .05, PI]]);
  big(small(hx([...eye, ...rep(13, i => { const u = i / 6 - 1; return [['l', '#8f1f2a', u * .36, -.19 + u * u * .1, 1.06 - u * u * .26, .032, .026, .026]]; })])), one(0));
  // čeľusť s jazykom a bradou
  big(blob(h([E(0, -.36, .56, .34, .12, .42, { c: G }), P(0, -.27, .62, .24, .08, .36, { c: '#ff7f9c', ed: .03 }), ...rep(5, i => [C((i - 2) * .11, -.4, .55, .07, (i - 2) * .17, -.86 + Math.abs(i - 2) * .12, .42, .025, { c: i % 2 ? O : G2, k: .04 })])]), { cell: low ? .1 : .07 }).geo, one(JAW));
  // fúzy
  two(s => [s]).forEach((s, i) => big(blob(h([C(.3 * s, -.02, .98, .05, .86 * s, .16, 1.0, .042, { c: G }), C(.86 * s, .16, 1.0, .042, 1.3 * s, .02, .62, .032, { c: G, k: .02 }), C(1.3 * s, .02, .62, .032, 1.52 * s, .18, .16, .015, { c: G, k: .02 })]), { cell: .055 }).geo, one(FUZ + i)));
  // nôžky so zlatými pazúrikmi
  LEGP.forEach(([s, n], i) => add(blob([C(.3 * s, -.16, -n * D, .21, .56 * s, -.44, -n * D + .06, .15, { c: R }), C(.56 * s, -.44, -n * D + .06, .15, .6 * s, -.66, -n * D + .26, .13, { c: R, k: .05 }), C(.52 * s, -.36, -n * D - .06, .08, .72 * s, -.3, -n * D - .34, .02, { c: O, k: .04 }), ...[-1, 0, 1].map(q => C((.6 + q * .1) * s, -.7, -n * D + .32, .065, (.6 + q * .19) * s, -.74, -n * D + .52, .035, { c: G, k: .02 }))], { cell: low ? .1 : .065 }).geo, one(LEG + i)));
  for (const g of parts) for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'skinIndex', 'skinWeight'].includes(k)) g.deleteAttribute(k);
  const g = mergeGeometries(parts), po = n => parts.slice(0, n).reduce((a, q) => a + q.index.count, 0); g.userData.keep = true; g.userData.sed = [po(iS), po(iS + 1), po(iS + 2)]; return made[low] = g;
}
const v = () => new T.Vector3(), UP = new T.Vector3(0, 1, 0), f = v(), r = v(), u = v(), a = v(), b = v(), m = new T.Matrix4(), mr = new T.Matrix4(), e = new T.Euler();
const inv = Array.from({ length: ALL }, (_, i) => i); // pokojová poloha kostí
const rest = i => i < B0 + N ? [0, 0, Z[i]] : i < FUZ ? [LEGP[i - LEG][0] * .3, -.16, -LEGP[i - LEG][1] * D] : i < JAW ? [(i === FUZ ? 1 : -1) * .3 * HS, -.02, Z[0] + .98 * HS] : [0, -.24 * HS, Z[0] + .2 * HS];
export class Cinan {
  constructor(low = false, farba) {
    this.g = new T.Group(); this.B = inv.map(() => { const q = new T.Bone(); q.matrixAutoUpdate = q.matrixWorldAutoUpdate = false; return q; }); this.sk = new T.Skeleton(this.B, inv.map(i => { const [x, y, z] = rest(i); return new T.Matrix4().makeTranslation(-x, -y, -z); }));
    this.m = new T.SkinnedMesh(farba === undefined ? shape(low ? 1 : 0) : ofarbi(low ? 1 : 0, farba), skinned); this.m.castShadow = true; this.m.boundingSphere = new T.Sphere(new T.Vector3(0, 1, -3), 15); this.g.add(this.m); this.m.bind(this.sk, new T.Matrix4());
    this.p = Array.from({ length: N }, v); this.q = Array.from({ length: N }, v); this.o = v(); this.sc = 1; this.seat = [RY + .56, 0]; this.pv = RY; this.t = Math.random() * 9; this.f = 0; this.by = this.pi = this.ro = this.air = this.gl = this.mv = this.sq = this.tr = this.yr = this.vy = 0; this.r0 = null; this.cina = 1;
  }
  // s rýchlosť, o.vy zvislá rýchlosť; poloha a otočenie sa čítajú z postavičky, na ktorej drak visí
  update(dt, s, o = {}) {
    const g = this.g.parent || this.g, X = g.position.x, Y = g.position.y, ZZ = g.position.z, yaw = g.rotation.y, t = this.t += dt, k = Math.min(1, dt * 5), mv = this.mv += (clamp(s / 9, 0, 1) - this.mv) * k; this.tr = Math.max(0, this.tr - dt); this.f += dt * (1.7 + mv * 3.6);
    let dy = yaw - (this.r0 ?? yaw); dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.r0 = yaw; this.yr += (clamp(dy / Math.max(dt, .004), -3, 3) - this.yr) * k; this.vy += (clamp(o.vy || 0, -14, 14) - this.vy) * k;
    this.by = Math.sin(this.f * .9) * (.1 + .07 * mv) + Math.max(0, Math.sin(this.tr * 5)) * .25; this.pi = -this.vy * .035 + Math.cos(this.f * .9) * .05 * mv; this.ro = -this.yr * .13;
    const p = this.p, q = this.q, sy = Math.sin(yaw), cy = Math.cos(yaw), n0 = a.set(X, Y + RY + this.by, ZZ), jump = this.o.distanceTo(n0) > 7 || !this.on; this.on = 1; this.o.copy(n0);
    if (jump) for (let i = 0; i < N; i++) p[i].set(X - sy * i * D, n0.y, ZZ - cy * i * D); p[0].copy(n0); const kv = Math.min(.5, dt * (2.2 + 3 * mv)); let px = -sy, py = Math.sin(this.pi) * .7, pz = -cy;
    for (let i = 1; i < N; i++) { const c = p[i]; let x = c.x - p[i - 1].x, y = c.y - p[i - 1].y, z = c.z - p[i - 1].z, l = Math.hypot(x, y, z) || 1; x = x / l + px * kv * 1.2; y = y / l * (1 - Math.min(.4, dt * 5)); z = z / l + pz * kv * 1.2; { /* chvost nikdy nevisí zvislo */ let h = Math.hypot(x, z); if (h < .01) { x = -sy; z = -cy; h = 1; } if (Math.abs(y) > h * .62) y = Math.sign(y) * h * .62; } l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const d = x * px + y * py + z * pz; if (d < .82) { const w = (.82 - d) * 1.6 + .1; x += px * w; y += py * w; z += pz * w; l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; } c.set(p[i - 1].x + x * D, p[i - 1].y + y * D, p[i - 1].z + z * D); if (i % 3 === 0) { const h = c.y < 26 ? Math.max(0, height(c.x, c.z)) + .62 : -99; this.hh = Math.min(h, p[i - 1].y + .5); } if (c.y < this.hh) c.y += (this.hh - c.y) * Math.min(1, dt * 12); px = x; py = y; pz = z; }
    for (let i = 0; i < N; i++) { const w = Math.min(1, i / 5), A = (.13 + .13 * mv) * w * (1 + i * .03), L = (.1 + .16 * mv) * w * (1 + i * .05), ph = this.f - i * .5, c = q[i].copy(p[i]), n = p[Math.min(N - 1, i + 1)], h = p[Math.max(0, i - 1)], dx = h.x - n.x, dz = h.z - n.z, l = Math.hypot(dx, dz) || 1; c.y += Math.sin(ph) * A; c.x += dz / l * Math.sin(ph * .62 + 1) * L; c.z -= dx / l * Math.sin(ph * .62 + 1) * L; }
    // krk sa zdvihne a hlava sa pozrie do zákruty
    const tu = clamp(this.yr * .16, -.45, .45), up = -this.pi, bob = Math.sin(this.f * .9 + .8) * .07, look = tu * 1.5 + Math.sin(t * .5) * .12 * (1 - mv), put = (i, d, h, k) => { const w = yaw + tu * k; b.set(X + Math.sin(w) * d, n0.y + h + up * d * .8 + bob * k, ZZ + Math.cos(w) * d); return b; }, neck = [put(0, 2.3, 1.2, 1.3).clone(), put(0, 1.72, .92, 1).clone(), put(0, 1.22, .52, .7).clone(), put(0, .64, .14, .3).clone()];
    const set = (i, at, F, roll) => { r.crossVectors(UP, F).normalize(); u.crossVectors(F, r); m.makeBasis(r, u, F); if (roll) m.multiply(mr.makeRotationZ(roll)); m.setPosition(at); this.B[i].matrixWorld.copy(m); };
    for (let i = 0; i < N; i++) { f.subVectors(i ? q[i - 1] : neck[3], q[Math.min(N - 1, i + 1)]); if (f.lengthSq() < 1e-6) f.set(sy, 0, cy); set(B0 + i, q[i], f.normalize(), this.ro * Math.max(0, 1 - i / 14)); }
    for (let i = 3; i > 0; i--) { f.subVectors(neck[i - 1], i === 3 ? q[0] : neck[i + 1]).normalize(); set(i, neck[i], f, this.ro); }
    const hw = yaw + look, hp = -.05 - up * .5 + Math.sin(this.f * .9 + 2) * .05 - Math.max(0, Math.sin(this.tr * 3)) * .3; f.set(Math.sin(hw) * Math.cos(hp), -Math.sin(hp), Math.cos(hw) * Math.cos(hp)); set(0, neck[0], f, this.ro * .7 + Math.sin(t * .8) * .05);
    const sub = (i, par, ex, ey, ez) => { const [x, y, z] = rest(i), [, , z0] = rest(par); mr.makeRotationFromEuler(e.set(ex, ey, ez)).setPosition(x, y, z - z0); this.B[i].matrixWorld.multiplyMatrices(this.B[par].matrixWorld, mr); };
    LEGP.forEach(([s, n], i) => { const w = Math.sin(this.f * 1.5 + (i === 1 || i === 2 ? PI : 0)); sub(LEG + i, B0 + Math.round(n), .25 + w * (.22 + .3 * mv) + mv * .5, 0, s * (.12 + mv * .18)); }); for (const s of [1, -1]) sub(s > 0 ? FUZ : FUZ + 1, 0, Math.sin(t * 2.2 + s) * .1, s * (.12 * mv + Math.sin(t * 2.6 + s * .7) * .16), s * Math.sin(t * 1.9) * .16); sub(JAW, 0, .06 + Math.max(0, Math.sin(this.tr * 2.6)) * .42 + Math.max(0, Math.sin(t * .7) - .9) * .8, 0, 0);
  }
  // sedadlo i (0 je ten, kto riadi): poloha chrbta, smer a sklon
  miesto(i, out) { const n = MID[i] ?? MID[4], M = this.B[B0 + n].matrixWorld.elements, h = rad(-n * D) + .06; out.x = M[12] + M[4] * h; out.y = M[13] + M[5] * h; out.z = M[14] + M[6] * h; out.r = Math.atan2(M[8], M[10]); out.p = -Math.asin(clamp(M[9], -1, 1)); return out; }
  get chvost() { return this.q[N - 1]; }
  dispose() { this.sk.dispose(); this.g.parent?.remove(this.g); }
}
export const chystaj = low => shape(low ? 1 : 0);
export const MIEST = MID.length;
