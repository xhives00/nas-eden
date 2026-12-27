// Ihličnany: poschodia ovisnutých konárov sú hladké zvončeky s laločnatým okrajom. Zliate guľôčky (blob.js) by z tenkých konárov spravili hrudky,
// preto majú vlastnú sieť. Každý strom je funkcia (podrobnosť 0 zblízka, 1 zblízka na slabom mobile, 2 ďalej, 3 v diaľke) → geometria s farbami.
import * as T from 'three';
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, col = h => new T.Color(h), BIELA = col('#ffffff');
class Siet { // rotačné telesá za sebou v jednej sieti; o = posun a ohyb toho, čo sa práve pridáva
  constructor() { this.p = []; this.c = []; this.i = []; this.o = q => q; }
  // bod(k, a) → [x, y, z, farba, jas]: k je prstenec zhora nadol, a uhol
  telo(R, n, bod) { const s = this.p.length / 3; for (let k = 0; k < R; k++) for (let j = 0; j < n; j++) { const [x, y, z, c, t = 1] = bod(k, j / n * TAU); this.p.push(...this.o([x, y, z])); this.c.push(c.r * t, c.g * t, c.b * t); if (k) { const a = s + (k - 1) * n + j, b = s + (k - 1) * n + (j + 1) % n, d = a + n, e = b + n; this.i.push(a, b, d, b, e, d); } } }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeVertexNormals(); return g; }
}
const kmen = (S, l, c, h, r) => { const K = l > 1 ? [[h, r * .75], [-.12, r * 1.5]] : [[h, r * .75], [.26, r], [-.12, r * 1.75]], f = col(c), m = K.length; S.telo(m, l > 1 ? 4 : 8, (k, a) => { const R = K[k][1] * (k === m - 1 && l < 2 ? 1 + .22 * Math.cos(a * 4) : 1); return [Math.cos(a) * R, K[k][0], Math.sin(a) * R, f, k ? 1 : .7]; }); };
const gula = (S, x, y, z, rx, ry, c, n = 5) => S.telo(4, n, (k, a) => { const e = k / 3 * Math.PI, r = Math.sin(e) * rx * 1.1; return [x + Math.cos(a) * r, y + Math.cos(e) * ry, z + Math.sin(a) * r, c]; });
const UU = [[0, .32, .64, .88, 1], [0, .45, .82, 1], [0, .55, 1], [0, 1]];
// L = poschodia zdola [výška okraja, polomer, výška zvončeka]; n lalokov, c = [tmavá, svetlá], kon = končeky, sneh, sis = šišky, gul = farebné guľky, kr = ohnutý vršok
const vrstvy = (S, l, L, { n = 7, c, kon, sneh = 0, sis = 0, gul, kr = 0, vrch = .3, km = '#94694d', r = .22, lalok = .2, na = [0, 0, 1] }) => {
  const H = L.at(-1)[0] + L.at(-1)[2] + vrch, [X0, Z0, V] = na; S.o = ([x, y, z]) => { const t = Math.max(0, y / H - .35) / .65; return [X0 + V * (x + kr * t ** 2.2), V * (y - Math.abs(kr) * t ** 4 * .42), Z0 + V * z]; };
  const C = c.map(col), K = col(kon), N = n * [4, 3, 2, 1][l], U = UU[l], D = l ? 1 : 2, P = l > 2 ? L.filter((_, i) => !(i % 2)) : L; kmen(S, l, km, L[0][0] + .3, r);
  [...P].reverse().forEach(([y0, R, h0], j, A) => { const hor = !j, h = h0 + (hor ? vrch : l > 2 ? .6 : 0) + (hor && l > 2 && P.at(-1) !== L.at(-1) ? .7 : 0), ri = hor ? 0 : A[j - 1][1] * .34, f = j * .5;
    S.telo(U.length + D, N, (k, a) => { const p = l > 2 ? .6 : .5 + .5 * Math.cos(n * (a + f)), pod = k >= U.length, t = pod ? 1 : U[k], b = t * t, vis = h0 * .24 * p; let q, y;
      if (!pod) { q = mix(ri, R, Math.sin(t * Math.PI / 2) * .45 + t * .55) * (1 + lalok * b * (p - .6)); y = y0 + h * (1 - t * .5 - b * .5) - vis * b; }
      else { const kraj = D > 1 && k === U.length; q = kraj ? R * (1 + lalok * (p - .6)) * .9 : R * .4; y = y0 + (kraj ? -.09 - vis : .06 - vis * .4); }
      const g = C[(j + (p > .5 ? 1 : 0)) % 2].clone(), x = [Math.cos(a) * q, y, Math.sin(a) * q]; if (pod) return [...x, g, .62]; g.lerp(K, t > .8 ? .75 * p : 0);
      if (sneh && (hor || l > 2 ? !hor || t < .9 : t < (p > .5 ? .93 : .7) && t > .05)) g.lerp(BIELA, l > 2 && !hor ? .6 : .96); return [...x, g, sneh ? 1 : mix(.72, 1.06, t)]; });
    if (l > 1) return; for (let i = 0; i < n; i++) { const a = -f + i / n * TAU, x = Math.cos(a), z = Math.sin(a), y = y0 - h0 * .24, q = R * (1 + lalok * .4); if (sis && !hor && (i + j) % 2) gula(S, x * q * .98, y - .17, z * q * .98, .1, .21, col(i % 4 > 1 ? '#a8683c' : '#c98a52')); if (gul) gula(S, x * q * .97, y - .02, z * q * .97, .14, .14, col(gul[(i + j) % gul.length])); } });
  if (gul && l < 3) gula(S, 0, H + .1, 0, .22, .22, col(gul[0]), 7);
};
export const smrek = (L, o) => l => { const S = new Siet(); vrstvy(S, l, L, o); return S.geo(); };
// tri mladé smreky pri sebe, M = [x, z, veľkosť]
export const hajik = (L, o, M) => l => { const S = new Siet(); for (const na of M) vrstvy(S, Math.min(3, l && l + 1), L, { ...o, na }); return S.geo(); };
// štíhly plamienok s točitými rebrami
export const tuja = c => l => { const S = new Siet(), n = [18, 12, 6, 5][l], m = [11, 8, 5, 3][l], C = c.map(col); kmen(S, l, '#94694d', .8, .18);
  S.telo(m + 2, n, (k, a) => { const u = 1 - Math.min(1, k / m), p = .5 + .5 * Math.cos(6 * a + u * 6), q = k > m ? .2 : .86 * (u < .28 ? mix(.62, 1, Math.sin(u / .28 * Math.PI / 2)) : (1 - ((u - .28) / .72) ** 1.55) ** .85) * (l > 1 ? .95 : .86 + .24 * p); return [Math.cos(a) * q + .14 * u ** 3, .46 + u * 4.15 + (k > m ? .12 : 0), Math.sin(a) * q, C[0].clone().lerp(C[p > .6 ? 2 : 1], l > 1 ? .6 : .4 + .5 * p), k > m ? .6 : mix(.76, 1.08, u)]; }); return S.geo(); };
