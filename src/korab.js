// Veľké lode: trup sa vypočíta z rebier, plachty zo zakrivených pásov. Používa ich pirátska loď aj tri neznáme lode na mori.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { geo, mat, lerp, smooth, clamp } from './util.js';
const TAU = Math.PI * 2, PI = Math.PI, two = f => [...f(1), ...f(-1)], rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat(), col = new T.Color();
export const matPl = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); // plachty vidno z oboch strán
// zberač štvorcov: každý má vlastnú farbu, takže dosky majú ostré hrany
const zber = () => { const p = [], c = [], ix = []; return { q(a, b, d, e, f) { const n = p.length / 3; p.push(...a, ...b, ...d, ...e); col.set(f); for (let i = 0; i < 4; i++) c.push(col.r, col.g, col.b); ix.push(n, n + 2, n + 1, n, n + 3, n + 2); }, geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; } }; };
// L, W polovica dĺžky a šírky, k hĺbka kýlu, S(u) výška boku, D(u) výška paluby (u od -1 kormy po 1 provu), st šírka kormy, ra predklon provy, F(v, i) farba dosky, P farba paluby, lem farba okraja
export function trup({ L, W, k = 1.1, S, D, st = .7, ra = .9, F, P = ['#d9a573', '#cf9862'], lem = '#ffcf4d', N = 26, M = 8, schod = [] }) {
  const Z = zber(), U = [...Array.from({ length: N + 1 }, (_, i) => -1 + 2 * i / N), ...schod.flatMap(s => [s - .0005, s + .0005])].sort((a, b) => a - b);
  const sir = u => u > .05 ? W * Math.max(.02, 1 - ((u - .05) / .95) ** 2.3) ** .62 : u < -.2 ? W * (st ? 1 - (1 - st) * ((-.2 - u) / .8) ** 2 : Math.max(.02, 1 - ((-.2 - u) / .8) ** 2.3) ** .62) : W;
  const kyl = u => -k + k * 1.5 * Math.max(0, (u - .5) / .5) ** 2 + (st ? .5 * k : k * 1.5) * Math.max(0, (-u - .5) / .5) ** 2;
  const bod = (u, v, q = 0) => { const s = S(u), y = lerp(kyl(u), s, v); return [(Math.max(0, sir(u) * Math.sin(v ** .75 * PI / 2) ** .7 - q)), y, u * L + ra * v * smooth(.5, 1, u) - (st ? 0 : ra * v * smooth(.5, 1, -u))]; }, mir = p => [-p[0], p[1], p[2]];
  const vD = u => clamp((D(u) - kyl(u)) / (S(u) - kyl(u)), .1, .98);
  for (let i = 0; i < U.length - 1; i++) {
    const a = U[i], b = U[i + 1]; for (let j = 0; j < M; j++) { const v = j / M, w = (j + 1) / M, f = F(j, i), q = [bod(a, v), bod(b, v), bod(b, w), bod(a, w)]; Z.q(q[0], q[1], q[2], q[3], f); Z.q(mir(q[1]), mir(q[0]), mir(q[3]), mir(q[2]), f); }
    const va = vD(a), vb = vD(b), T_ = .16, r = [bod(a, 1), bod(b, 1), bod(b, 1, T_), bod(a, 1, T_), bod(a, va, T_), bod(b, vb, T_)].map(p => [...p]); for (const e of [0, 1, 2, 3]) r[e][1] += .06; const f = P[i % 2];
    Z.q(r[0], r[1], r[2], r[3], lem); Z.q(mir(r[1]), mir(r[0]), mir(r[3]), mir(r[2]), lem); Z.q(r[3], r[2], r[5], r[4], F(M - 2, i)); Z.q(mir(r[2]), mir(r[3]), mir(r[4]), mir(r[5]), F(M - 2, i));
    Z.q(mir(r[4]), r[4], r[5], mir(r[5]), f);
  }
  if (st) for (let j = 0; j < M; j++) { const a = bod(-1, j / M), b = bod(-1, (j + 1) / M); Z.q(mir(a), a, b, mir(b), F(j, 0)); }
  return Z.geo();
}
// štvorhranná plachta nadutá vetrom: x stred, y spodok, z, šírka dole a hore, výška, vydutie, farba pása f(i)
export function plachta(x, y, z, w0, w1, h, d, f, n = 10, m = 6) { const Z = zber(), b = (i, j) => { const u = i / n, v = j / m, w = lerp(w0, w1, v); return [x + (u - .5) * w, y + v * h + Math.sin(u * PI) * .22 * (1 - v), z + Math.sin(u * PI) ** .8 * Math.sin((v * .85 + .12) * PI) * d]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) Z.q(b(i, j), b(i + 1, j), b(i + 1, j + 1), b(i, j + 1), f(i, j)); return Z.geo(); }
// lano medzi dvoma bodmi
export const lano = (a, b, r = .035, c = '#8a6a48') => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), rx = Math.atan2(Math.hypot(d[0], d[2]), d[1]), ry = Math.atan2(d[0], d[2]); return natoc(['c', c, 0, 0, 0, r, l, r], a, b, rx, ry); };
const eu = new T.Euler(), q1 = new T.Quaternion(); const natoc = (p, a, b, rx, ry) => { q1.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); eu.setFromQuaternion(q1); return [p[0], p[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, p[5], p[6], p[7], eu.x, eu.y, eu.z]; };
// hotová loď: G zliate geometrie trupu a vecí, Pl plachty
export const lodka = (G, Pl, m = mat) => { const g = new T.Group(), t = new T.Mesh(G, m); t.castShadow = true; g.add(t); if (Pl) { const p = new T.Mesh(Pl, matPl); p.castShadow = true; g.add(p); g.userData.pl = p; } return g; };
const cache = new Map(), drz = (k, f) => { let q = cache.get(k); if (!q) { q = f(); for (const g of q) if (g) g.userData.keep = true; cache.set(k, q); } return q; };
export const spoj = L => mergeGeometries(L.map(g => { if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); g.deleteAttribute('uv'); return g; }));

// ---------------- pirátska loď ----------------
// kormidelník stojí na vyvýšenej korme, paluba je pod ním; všetko v metroch od stredu lode, prova je +z
export const KP = { L: 6.6, W: 2.45, pal: 1.5, zad: 2.75, pred: 2, kor: -4.6, R: 6.5 };
const HN = ['#a5632f', '#b8733a', '#a5632f', '#b8733a', '#8f3f3a', '#f3e2c4', '#a5632f', '#7c4524'];
const vies = (x, y, z, s = 1) => [['c', '#5a4434', x, y + .28 * s, z, .03, .3 * s, .03], ['s', '#ffd76a', x, y, z, .15 * s, .19 * s, .15 * s], ['k', '#5a4434', x, y + .2 * s, z, .17 * s, .13 * s, .17 * s], ['c', '#5a4434', x, y - .19 * s, z, .11 * s, .05 * s, .11 * s]];
const stozar = (z, y0, h, r) => [['c', '#a87448', 0, y0 + h / 2, z, r, h, r], ['s', '#ffcf4d', 0, y0 + h + .08, z, r * 1.7], ...[.12, .5].map(q => ['C', '#7c4524', 0, y0 + h * q, z, r * 1.35, .12, r * 1.35])];
const rahno = (y, z, w) => [['c', '#8f5f38', 0, y, z, .075, w, .075, 0, 0, PI / 2], ...two(s => [['s', '#ffcf4d', s * w / 2, y, z, .12]])];
// usmiata pirátska tvár na plachtu a vlajku: páska cez oko a prekrížené kosti z cukríkov
const tvar = (x, y, z, s, c = '#fffaf2') => [['s', c, x, y, z, .62 * s, .54 * s, .07 * s], ['s', c, x, y - .36 * s, z, .36 * s, .26 * s, .06 * s], ['s', '#3a3040', x - .23 * s, y - .02 * s, z + .07 * s, .11 * s, .15 * s, .03 * s], ['l', '#fff', x - .2 * s, y + .05 * s, z + .1 * s, .035 * s], ['s', '#3a3040', x + .23 * s, y - .02 * s, z + .07 * s, .19 * s, .17 * s, .03 * s], ['b', '#3a3040', x + .02 * s, y + .2 * s, z + .06 * s, 1.12 * s, .07 * s, .03 * s, 0, 0, -.42], ['s', '#ff9ecb', x - .38 * s, y - .22 * s, z + .055 * s, .1 * s, .07 * s, .02 * s], ...rep(7, i => { const a = PI * (1.18 + i * .107); return [['s', '#c94f5f', x + Math.cos(a) * .24 * s, y - .2 * s + Math.sin(a) * .16 * s, z + .075 * s, .045 * s, .04 * s, .03 * s]]; })];
export function korab(low) {
  const [G, Pl] = drz('korab' + (low ? 1 : 0), () => {
    const H = q => q.map(p => p[0] === 's' && Math.max(p[5], p[6] ?? p[5]) < .16 ? ['l', ...p.slice(1)] : p[0] === 's' && low ? ['m', ...p.slice(1)] : p), S = u => 2.25 + 1.45 * smooth(-.35, -.62, u) + .9 * smooth(.35, 1, u) + .12 * u * u, D = u => u < -.47 ? KP.zad : u > .56 ? KP.pred : KP.pal;
    const T_ = trup({ L: KP.L, W: KP.W, k: 1.2, S, D, st: .8, ra: 1.1, N: low ? 16 : 28, schod: [-.47, .56], F: (v, i) => v === 4 && i % 3 === 1 ? '#a5483f' : HN[v] });
    const v = [
      // kormidlo a zadná paluba
      ['c', '#7c4524', 0, KP.zad + .4, -3.75, .11, .8, .11], ['Q', '#a5632f', 0, KP.zad + .95, -3.62, .5, .5, .22], ...rep(8, i => { const a = i * PI / 4; return [['c', '#8f5f38', Math.cos(a) * .4, KP.zad + .95 + Math.sin(a) * .4, -3.62, .04, .62, .04, 0, 0, a + PI / 2], ['s', '#ffcf4d', Math.cos(a) * .74, KP.zad + .95 + Math.sin(a) * .74, -3.62, .07]]; }), ['s', '#ffcf4d', 0, KP.zad + .95, -3.58, .13],
      // kapitánska kajuta: dvere, okienka vzadu, lampáše
      ['b', '#5f3420', 0, 2.05, -3.02, .85, 1.15, .1], ['s', '#ffcf4d', .28, 2.05, -2.94, .06], ...two(s => [['s', '#ffe9a0', s * 1.15, 2.2, -3.0, .24, .26, .06], ['t', '#7c4524', s * 1.15, 2.2, -2.98, .25, .27, .2]]), ...[-1.1, 0, 1.1].flatMap(x => [['b', '#ffe9a0', x, 2.1, -6.62, .72, .8, .1], ['b', '#ffcf4d', x, 2.1, -6.68, .08, .8, .06], ['b', '#ffcf4d', x, 2.1, -6.68, .72, .08, .06], ['b', '#7c4524', x, 1.62, -6.66, .9, .14, .2], ['s', ['#ff8fb1', '#ffd84a', '#8fd0ff'][Math.round(x) + 1 | 0], x - .2, 1.76, -6.72, .14], ['s', '#ff6f91', x + .2, 1.76, -6.72, .14], ['s', '#5fbf7a', x, 1.72, -6.72, .15, .1, .12]]), ...two(s => vies(s * 1.75, 4.25, -6.5, 1.5)), ...two(s => [['c', '#7c4524', s * 1.75, 4.0, -6.5, .05, .5, .05]]),
      // schody na zadnú palubu
      ...rep(4, i => two(s => [['b', '#c98f5c', s * 1.6, 1.62 + i * .3, -2.35 - i * .22, .8, .14, .34]])),
      // stožiare s ráhnami, kôš
      ...stozar(.6, 1.4, 7.6, .17), ...stozar(4.1, 1.8, 5.5, .14), ...rahno(8.1, .75, 3.6), ...rahno(4.55, .75, 4.7), ...rahno(6.7, 4.2, 2.7), ...rahno(3.95, 4.2, 3.6), ['D', '#b8733a', 0, 8.62, .6, .62, .55, .62, PI], ['Q', '#ffcf4d', 0, 8.9, .6, .62, .62, .3, PI / 2],
      // čeleň s papagájom namiesto sochy
      lano([0, 2.9, 6.6], [0, 4.2, 9.2], .11, '#a87448'), ['s', '#ffcf4d', 0, 4.22, 9.25, .17], ['S', '#ff5f6f', 0, 2.75, 7.75, .5, .62, .55], ['S', '#ff7f7f', 0, 3.42, 8.05, .42, .4, .42], ['s', '#ffd84a', 0, 3.34, 8.44, .15, .2, .2, .6], ...two(s => [['s', '#fff', s * .2, 3.52, 8.36, .13], ['l', '#3a3040', s * .2, 3.53, 8.46, .07], ['s', '#ffd84a', s * .5, 2.72, 7.6, .15, .5, .36, .3], ['s', '#5aa8ff', s * .52, 2.5, 7.42, .13, .4, .3, .5]]), ...rep(3, i => [['s', ['#ff5f6f', '#ffd84a', '#5aa8ff'][i], 0, 3.85 - i * .03, 7.95 - i * .14, .07, .22, .09, -.4 - i * .3]]),
      // laná
      ...two(s => rep(3, i => [lano([s * 2.3, 2.45, .1 + i * .55], [s * .1, 7.9, .6], .032)])), ...two(s => [lano([s * 1.75, 2.85, 4.1], [s * .08, 6.6, 4.1], .03)]), lano([0, 8.9, .6], [0, 4.2, 9.1], .028), lano([0, 8.7, .6], [0, 3.8, -6.3], .028), ...two(s => rep(5, i => [['c', '#8a6a48', s * (2.06 - i * .38), 3.05 + i * .95, .6, .022, .95 - i * .16, .022, PI / 2]])),
      // delá na konfety: hlavne z bokov s farebnými bodkami
      ...two(s => [-1.7, .1, 1.9].flatMap(z => [['C', '#6b7088', s * 2.35, 1.45, z, .24, .95, .24, 0, 0, PI / 2], ['Q', '#ffcf4d', s * 2.84, 1.45, z, .24, .24, .3, 0, PI / 2], ['s', '#4a3b52', s * 2.86, 1.45, z, .06, .19, .19], ['s', ['#ff6f91', '#ffd84a', '#7fe39a'][Math.round(z + 2) % 3], s * 2.9, 1.5, z + .06, .07], ['s', '#8fd0ff', s * 2.9, 1.4, z - .07, .06]])),
      // truhlica, sudy, kotva, lavice
      ['b', '#8a5a34', 1.35, 1.78, 2.75, .8, .5, .55, 0, .5], ['c', '#8a5a34', 1.35, 2.03, 2.75, .27, .8, .27, 0, .5, PI / 2], ['b', '#ffcf4d', 1.45, 2.0, 2.98, .16, .22, .08, 0, .5], ...rep(5, i => [['l', '#ffe27a', 1.05 + i * .16, 2.02 + i % 2 * .08, 2.6 + i % 3 * .1, .1, .05, .1]]), ...[[-1.55, 2.6], [-1.15, 3.15], [1.75, -1.9]].flatMap(([x, z]) => [['C', '#b8733a', x, 1.88, z, .33, .75, .33], ['Q', '#6b7088', x, 1.68, z, .33, .33, .14, PI / 2], ['Q', '#6b7088', x, 2.08, z, .33, .33, .14, PI / 2]]), ...two(s => [['b', '#c98f5c', s * 1.35, 1.78, -.6, .5, .12, 1.7], ['b', '#8f5f38', s * 1.35, 1.6, -.6, .3, .3, 1.4]]),
      ...two(s => [['c', '#6b7088', s * 2.02, 1.35, 4.35, .07, 1.2, .07], ['t', '#6b7088', s * 2.02, 2, 4.35, .15, .15, .2, 0, PI / 2], ['t', '#6b7088', s * 2.04, .92, 4.35, .36, .36, .18, 0, PI / 2]]),
      // vlajka
      ['b', '#4a4160', .62, 9.62, .6, 1.25, .78, .06, 0, .06], ['c', '#a87448', 0, 9.5, .6, .05, 1.1, .05], ...tvar(.64, 9.64, .66, .42), ...tvar(0, 6.2, 1.86, 1.35).map(q => { q[4] += .02; return q; })
    ];
    const pruh = (i, j) => i % 2 ? '#fff6ea' : '#ff7a7f', Pl = spoj([plachta(0, 4.75, .8, 4.4, 3.4, 3.25, 1.05, pruh), plachta(0, 4.1, 4.25, 3.3, 2.5, 2.5, .8, pruh, 8, 5)]);
    return [spoj([T_, geo(H(v))]), Pl];
  }); return lodka(G, Pl);
}
