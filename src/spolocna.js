// „Hráme spolu“: vlastná pesnička pre celú kapelu. Sloha a dvakrát refrén v C dur, každý nástroj má svoj hlas: hráč vedie melódiu (na bubne rytmus), tuba drží basy, harmonika akordy,
// xylofón cinká rozložené akordy, ponožkofón v slohe odpovedá na konci riadkov a v refréne spieva melódiu, trúbka a flauta druhý hlas, bubienok pochod s vírením pred refrénom.
import { cit, akord } from './kusy.js';
const OD = 8, SL = 8, B = 200, D = 205; // predohra, takty slohy, koľko dielov má kus, dĺžka osminy
const CH = 'c g am em f c g c | f g em am f g c c | f g em am dm g c/g c'.replaceAll('|', '').trim().split(/\s+/);
const M = `c5*2 g4*2 c5*2 g4*2 | g4 c5 e5*2 e5 d5 c5*2 | d5*2 b4*2 g4*4 | a4 c5 e5*2 e5 d5 c5*2 | b4*2 g4*2 e4*4 | f4 a4 c5*2 c5 b4 a4*2 | g4*2 c5*2 e5*4 | d5*2 e5 d5*2 c5 b4*2 | c5*6 e5 g5
 | 'a5*3 g5 f5*2 a5*2 | 'g5*3 f5 d5*2 g5*2 | 'g5*3 e5 b4*2 e5*2 | 'c6*3 b5 a5*4 | 'a5*2 c6*2 a5*2 f5*2 | g5*2 a5 b5 'd6*4 | 'c6*3 b5 g5*2 e5*2 | g5*8
 | 'a5*3 g5 f5*2 a5*2 | 'g5*3 f5 d5*2 g5*2 | 'g5*3 e5 b4*2 e5*2 | c5 d5 e5*2 'a5*4 | 'f5*2 a5*2 f5 e5 d5*2 | d5*2 e5*2 d5*2 b4*2 | c5*2 e5*2 g5*2 b5*2 | 'c5+e5+g5+c6*8`;
const RAD = [0, 2, 4, 5, 7, 9, 11], vyssie = (n, o) => { let i = RAD.indexOf(n % 12); if (i < 0) return n + 4; i += o; return n - n % 12 + RAD[i % 7] + 12 * Math.floor(i / 7); };
export const SPOLU = {
  n: 'Hráme spolu', D, b: B, t: 2, p: 410, m: M, od: 0, A: CH.map((a, i) => [i ? OD + i * 8 : 0, a.split('/')[0]]), ref: (OD + SL * 8) * D,
  // kap = sprievod (škriatok alebo hráč, ktorý sa pridal), vedie = nástroj toho, kto kapelu vedie
  hlasy(id, N, kap, vedie) {
    const o = [], h = N.h, c = N.c, zem = (x, d = c) => { let m = d + ((x % 12) + 12 - d % 12) % 12; return m; }, L = this.n0, st = L.reduce((a, q) => a + q[1], 0) / L.length, pos = d => Math.round((d + 9 - st) / 12) * 12, spev = (v, f = n => n, od = 0) => { const s = pos(c + (!kap && (h === 'aku' || h === 'bas' || id === 'fujara') ? 12 : 0)); for (const [u, m, l, w] of L) if (u >= od) o.push([u, f(m) + s, l, w * v]); };
    // takt po takte: r základný tón, q tóny akordu, R = refrén
    const takty = f => CH.forEach((a, i) => { const [x, y] = a.split('/').map(akord); f(OD + i * 8, x[0], x[1], i >= SL, i, y || x); }), kon = B - 8, vir = (u, d, a, b, k = 0) => { for (let i = 0; i < d * 2; i++) o.push([u + i / 2, 0, .7, a + (b - a) * i / d / 2, k]); };
    if (h === 'bic') {
      const s = kap ? .8 : 1.1, B1 = id === 'bubon' ? 1 : 0; o.push([0, 0, 1, .7 * s, B1], [2, 0, 1, .4 * s, B1], [4, 0, 1, .7 * s, B1], [6, 0, 1, .4 * s, B1], [7, 0, 1, .4 * s, B1]);
      takty((u, r, q, R, i) => { const t = (d, v, k = B1) => o.push([u + d, 0, 1, v * s, k]); if (u >= kon) { t(0, 1.1, id === 'triangel' ? 1 : 0); return; }
        if (id === 'gong') { if (i === SL || i === 16) o.push([u, 0, 16, .8, 0]); return; } if (id === 'triangel') { t(0, R ? .7 : .45, i % 2 ? 0 : 1); t(4, .45, 0); if (R) { t(2, .4, 0); t(6, .4, 0); t(7, .3, 0); } return; }
        if (id === 'bubon') { t(0, .9); t(4, .7); if (R) t(3, .45); if (i % 8 === 7) t(6, .6); return; }
        t(0, .85); t(2, .4); t(4, .7); if (i % 8 === 7) vir(u + 5, 3, .3 * s, .85 * s); else { t(6, .45); t(7, .35); if (R) { t(3, .4); t(5, .35); t(1, .22); } } }); return o;
    }
    if (!kap) { // kto vedie, hrá melódiu; strunové nástroje si k nej pribrnkávajú
      spev(1); if (h === 'aku' || h === 'arp') takty((u, r, q, R) => { if (u < kon) q.forEach((x, j) => { o.push([u + j * .1, zem(r + x), 3, .42]); if (R) o.push([u + 4 + j * .1, zem(r + x), 3, .36]); }); }); return o;
    }
    if (h === 'bas') { o.push([0, zem(0), 3.6, .8], [4, zem(7), 3.6, .7]); takty((u, r, q, R, i, [r2, q2]) => { const z = zem(r), v = zem(r2 + 7), d = i + 1 < CH.length ? zem(akord(CH[i + 1].split('/')[0])[0]) : z; if (u >= kon) return o.push([u, z, 8, 1.1]); if (!R) return o.push([u, z, 3.6, .95], [u + 4, v, 3.4, .75]); o.push([u, z, 1.8, 1], [u + 2, z, 1.6, .6], [u + 4, v, 1.8, .85], [u + 6, r2 === r ? vyssie(z, 2) : zem(r2), 1, .6], [u + 7, d > z ? d - 1 : d + 2, 1, .55]); }); return o; }
    if (h === 'aku') { takty((u, r, q, R) => { const T = [...q, 12].map(x => zem(r) + x); if (u >= kon) return T.forEach((m, j) => o.push([u + j * .12, m, 8, .8])); if (!R) [0, 2, 3, 2, 1, 2, 3, 2].forEach((k, j) => o.push([u + j, T[k], 2.4, j ? .42 : .65])); else [0, 2, 3, 4, 6, 7].forEach(d => T.forEach((m, j) => o.push([u + d + j * .05, m, 1.6, (d % 4 ? .32 : .5) - j * .03]))); }); return o; }
    // rozložené akordy hore a dolu
    const perly = (v, o8 = 0, od = 0) => takty((u, r, q, R, i, [r2, q2]) => { if (i < od || u >= kon) return; const T = [...q, 12, q[1] + 12].map(x => zem(r) + o8 + x), T2 = [...q2, 12, q2[1] + 12].map(x => zem(r2) + o8 + x); [0, 1, 2, 3, 4, 3, 2, 1].forEach((k, j) => o.push([u + j, (j > 3 ? T2 : T)[k], 1.8, v * (j % 4 ? .75 : 1)])); }), akordy = (v, d, l) => takty((u, r, q, R, i, [r2, q2]) => { if (u < kon) for (const e of d(R)) for (const x of e > 3 ? q2 : q) o.push([u + e, zem((e > 3 ? r2 : r) + x), l(R), v]); }), zaver = v => [0, 4, 7, 12].forEach((x, j) => o.push([kon + j * .08, zem(0) + x, 7.5, v]));
    if (vedie && id === 'ponozkofon') { spev(.95); return o; } // hráč drží rytmus, melódiu preberie ponožkofón
    if (id === 'harfa' || id === 'zvonky') perly(.5); else if (id === 'xylofon') { perly(.5, 0); for (const [u, m, l, w] of L) if (u >= OD + 16 * 8 && u < kon) o.push([u, m + pos(c), l, w * .5]); }
    else if (id === 'harmonika' || id === 'piano') { [0, 4].forEach(u => [0, 4, 7].forEach(x => o.push([u, zem(x), 3.4, .3]))); akordy(.34, R => R ? [2, 3, 6, 7] : [0, 4], R => R ? .8 : 3.6); }
    else if (id === 'ponozkofon') { takty((u, r, q, R, i) => { if (!R && i % 2) o.push([u + 4, zem(r + q[1]), 1, .6], [u + 5, zem(r + q[2]), 1, .55], [u + 6, zem(r) + 12 * (zem(r) < c + 5), 2, .7]); }); spev(.62, n => n, OD + SL * 8); return o; }
    else if (id === 'flauta' || id === 'ninera') { spev(.5, n => vyssie(n, 2), OD + 32); o.splice(0, o.length, ...o.filter(q => q[0] < kon)); }
    else if (id === 'trubka' || id === 'saxofon') takty((u, r, q, R, i) => { if (i < 4 || u >= kon) return; if (!R) return o.push([u, zem(r + q[1]), 7, .4]); o.push([u, zem(r + q[2]), 2.6, .6], [u + 3, zem(r + q[2]), 1, .45], [u + 4, zem(r + q[1]), i % 2 ? 1.6 : 3.4, .6]); if (i % 2) o.push([u + 6, zem(r + q[2]), .8, .45], [u + 7, zem(r + q[2]), .8, .5]); });
    else takty((u, r, q, R, i, [r2, q2]) => { if (u < kon) o.push([u, zem(r + q[1]), 3.9, .5], [u + 4, zem(r2 + (R ? q2[2] : q2[1])), 3.8, .45]); }); // husle, gajdy, fujara: dlhé tóny
    zaver(.55); return o;
  }
};
SPOLU.n0 = cit(M); SPOLU.L = D * B;
