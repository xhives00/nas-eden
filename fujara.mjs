// Vlastná fujara: melódia aj zvuk sú naše, vypočítané, bez cudzej nahrávky. Používa ju nahravky.mjs, skúšobne: node fujara.mjs von.wav
// Dlhá píšťala v G má jeden základný tón a hráč silou dychu skáče po jeho násobkoch (diel). Tri dierky ho posunú: 0 = G, 1 = A, 2 = H, 3 = C.
import fs from 'fs';
export const SR = 44100; const G = 98, DIERKA = [1, 9 / 8, 5 / 4, 4 / 3], TAU = Math.PI * 2, K = 26;
// nota: [dĺžka v s, dierka, diel, sila, { s: koľko dielov hučí naraz, t: trilok na dierku, od: kedy sa trilok začne, r: trilkov za s, k: sila na konci }]
export const FRAZY = [
  // rozfuk: všetky vysoké tóny naraz a potom vodopádom dolu
  [0, [[.14, 0, 9, .7, { s: 2.2 }], [.4, 0, 14, 1, { s: 1.7 }], [.19, 0, 13, .95, { s: 1.2 }], [.19, 0, 12, 1, { s: 1 }], [.19, 0, 11, .9, { s: .9 }], [.18, 0, 10, .95, { s: .7 }], [.18, 0, 9, .9, { s: .55 }], [.3, 0, 8, 1], [.17, 0, 7, .85], [.4, 0, 6, .95, { t: 1, od: .16, r: 9 }], [.16, 0, 5, .8], [.45, 0, 4, .9, { t: 1, od: .2, r: 8 }], [.17, 0, 3, .8], [1.15, 0, 2, .95, { t: 1, od: .35, r: 6.5, k: .35 }]]],
  // druhý rozfuk sa zastaví vysoko
  [4.7, [[.12, 0, 7, .7, { s: 1.6 }], [.32, 0, 11, 1, { s: 1.4 }], [.16, 0, 10, .9, { s: .8 }], [.16, 0, 9, .95, { s: .5 }], [.5, 0, 8, 1, { t: 1, od: .3, r: 10 }], [.2, 0, 7, .9], [.13, 0, 8, .9], [.32, 0, 7, .9], [.95, 0, 6, .95, { k: .5 }]]],
  // clivá melódia
  [7.8, [[.34, 0, 4, .75], [.86, 0, 6, .95], [.07, 1, 6, .9], [.2, 0, 6, .9], [.56, 0, 7, 1], [.24, 1, 6, .9], [.22, 0, 6, .85], [.86, 3, 4, .9, { t: 2, od: .3, r: 7, k: .45 }]]],
  [11.42, [[.3, 1, 4, .75], [.3, 3, 4, .85], [.6, 2, 4, .95], [.06, 3, 4, .9], [.2, 2, 4, .85], [.34, 1, 4, .85], [.86, 0, 4, .9, { t: 1, od: .28, r: 7.5, k: .4 }]]],
  // odpoveď klesne až do hlbokého mrmlania
  [14.24, [[.3, 0, 6, .85], [.24, 0, 5, .85], [.2, 1, 4, .8], [.46, 0, 4, .9], [.07, 1, 3, .8], [.36, 0, 3, .85], [1.36, 0, 2, .95, { t: 1, od: .3, r: 6, k: .2 }]]]
];
export const zahraj = (noty, semeno = 1, f0 = G, dozvuk = .55) => {
  let r = semeno * 7919 + 17; const R = () => { r = r + 0x6D2B79F5 | 0; let x = Math.imul(r ^ r >>> 15, 1 | r); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }, dl = noty.reduce((a, n) => a + n[0], 0), N = Math.round((dl + dozvuk) * SR), o = new Float32Array(N), B = 32, dt = B / SR;
  const faza = Array.from({ length: K + 1 }, () => R() * TAU), A = new Float64Array(K + 1), M = new Float64Array(K + 1).fill(1), Mc = new Float64Array(K + 1).fill(1), y1 = new Float64Array(K + 1), y2 = new Float64Array(K + 1), krok = new Float64Array(K + 1), c1 = new Float64Array(K + 1), c2 = new Float64Array(K + 1), g = new Float64Array(K + 1), dA = new Float64Array(K + 1);
  let i = 0, od = 0, D = DIERKA[noty[0][1]], P = 0, dych = 0, fuk = 0, naraz = 0, vf = 0, kol = 0, kolC = 0, jed = 0, ls = 0, hs = 0, dc = 0, dcx = 0;
  for (let b = 0; b < N; b += B) {
    const t = b / SR; while (i < noty.length && t >= od + noty[i][0]) { od += noty[i][0]; i++; if (i < noty.length) { const q = noty[i][0] < .1 || noty[i - 1][0] < .1 ? .15 : noty[i][4]?.s || noty[i - 1][4]?.s ? .8 : .55; fuk = Math.max(fuk, q); naraz = q; P *= 1 - .8 * q; } } if (!b) fuk = naraz = 1;
    const n = noty[Math.min(i, noty.length - 1)], h = n[4] || {}, u = t - od, znie = i < noty.length, tr = h.t !== undefined && u > h.od && Math.sin((u - h.od) * TAU * (h.r + 1.5 * Math.sin(u * 2.1))) > .1;
    // dierka sa odkryje rýchlo, tlak dychu sa mení pomaly
    D += (DIERKA[tr ? h.t : n[1]] - D) * (1 - Math.exp(-dt / .006)); const kon = h.k === undefined ? 1 : 1 + (h.k - 1) * Math.min(1, u / n[0]) ** 1.6, nab = n[0] > .4 ? .82 + .18 * Math.sin(Math.min(1, u / n[0]) * Math.PI) : 1, dalej = noty[i + 1], medzera = dalej && n[0] > .1 && dalej[0] > .1 && u > n[0] - (h.s ? .05 : .036) ? (h.s ? .05 : .3) : 1, ciel = znie ? n[3] * kon * nab * medzera : 0;
    P += (ciel - P) * (1 - Math.exp(-dt / (znie ? medzera < 1 ? .012 : .026 : .06))); vf += dt * (4.5 + .5 * Math.sin(t * 1.3)); const vib = n[0] > .4 && !tr ? Math.min(1, Math.max(0, u - .22) / .4) * Math.sin(vf * TAU) : 0;
    if (R() < dt * 7) kolC = R() * 2 - 1; kol += (kolC - kol) * dt * 9; fuk *= Math.exp(-dt / .05); naraz *= Math.exp(-dt / .022); dych += ((znie ? .35 + P * .65 : 0) - dych) * (1 - Math.exp(-dt / .05));
    const f = f0 * D * (1 + .0045 * vib + .003 * kol + .012 * (P - .9)), s = (h.s || .27) + 1.5 * naraz, rev = h.s ? 1 : 0;
    for (let k = 1; k <= K; k++) {
      if (R() < dt * 16) Mc[k] = .15 + 1.25 * R(); M[k] += (Mc[k] - M[k]) * dt * 28; const q = k - n[2], c = P * (1 + .1 * vib) * Math.exp(-q * q / 2 / s / s) * (rev ? M[k] * .42 : 1), ta = c > A[k] ? .012 + 2.2 / (k * f) : .02 + 5 / (k * f);
      dA[k] = (A[k] + (c - A[k]) * (1 - Math.exp(-dt / ta)) - A[k]) / B; const w = k * f / SR; krok[k] = TAU * w; const bw = 9 + k * 1.6, p = Math.exp(-Math.PI * bw / SR); c1[k] = 2 * p * Math.cos(TAU * w); c2[k] = -p * p; g[k] = dych * (1 - p) * Math.exp(-Math.abs(q) / 5.5) * Math.min(1, (k + 1) / 6) * (1 + .8 * rev);
    }
    for (let j = b; j < Math.min(N, b + B); j++) {
      const z = R() * 2 - 1; let x = 0, e = 0;
      for (let k = 1; k <= K; k++) { A[k] += dA[k]; faza[k] += krok[k]; if (A[k] > 1e-5) x += A[k] * Math.sin(faza[k]); const y = g[k] * z + c1[k] * y1[k] + c2[k] * y2[k]; y2[k] = y1[k]; y1[k] = y; e += y; }
      // zosilnenie na hrane píšťaly pridá vyššie násobky, šum dychu je tmavý a pri nasadení silnejší
      x /= 1 + .25 * Math.abs(x); x = x + .24 * x * x + .3 * x * x * x; ls += (z - ls) * .32; hs += (ls - hs) * .05; const v = x * .5 + e * .15 * (medzera < 1 ? .3 : 1) + (ls - hs) * (.0025 * dych + .02 * fuk);
      dc = v - dcx + .996 * dc; dcx = v; o[j] = dc;
    }
  }
  return ozvena(o);
};
// dozvuk lesa a kopcov: osem prepletených oneskorení, ktoré rýchlo tmavnú
const ozvena = x => { const L = [1433, 1601, 1867, 2053, 2251, 2399, 2617, 2797], b = L.map(l => new Float32Array(l)), lp = new Float64Array(8), o = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { let s = 0; const y = b.map((q, j) => { const v = q[i % L[j]]; lp[j] += (v - lp[j]) * .42; s += lp[j]; return lp[j]; }); for (let j = 0; j < 8; j++) b[j][i % L[j]] = x[i] * .5 + (y[j] - s / 4) * .8; o[i] = x[i] + s * .03; } const f = SR * .25; for (let i = 0; i < f; i++) o[x.length - 1 - i] *= i / f; return o; };
// jeden dlhý tón na sprievod, m = výška podľa klavíra
export const ton = (m, dl) => { const f = 440 * 2 ** ((m - 69) / 12), n = m < 60 ? 2 : m < 67 ? 3 : m < 74 ? 4 : 6; return zahraj([[dl, 0, n, .95]], m, f / n, .05); };
if (process.argv[1]?.endsWith('fujara.mjs') && process.argv[2]) { const F = FRAZY.map(([t, n], i) => [t, zahraj(n, i + 1)]), N = Math.round((F.at(-1)[0] + 5) * SR), x = new Float32Array(N); for (const [t, y] of F) y.forEach((v, i) => { x[Math.round(t * SR) + i] += v; }); let mx = 0; for (const v of x) mx = Math.max(mx, Math.abs(v)); const d = new Int16Array(N); x.forEach((v, i) => { d[i] = v / mx * 30000; }); const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + N * 2, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(N * 2, 40); fs.writeFileSync(process.argv[2], Buffer.concat([h, Buffer.from(d.buffer)])); console.log('špička', mx.toFixed(2), 'frázy', F.map(([t, y]) => `${t}–${(t + y.length / SR).toFixed(2)}`).join(', ')); }
