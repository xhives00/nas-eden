// Skiny: farby a vzory celej postavičky, ktoré sa dajú len nájsť. Vzor sa namaľuje priamo na povrch tela, kovové sa lesknú ako vzácne zvieratá.
import * as T from 'three'; import { clamp, lerp, smooth, hash } from './util.js'; import { leskni } from './kov.js';
const A = new T.Color(), B = new T.Color(), H = new Map(), c = h => H.get(h) || H.set(h, new T.Color(h)).get(h), mi = (a, b, t) => A.copy(c(a)).lerp(B.copy(c(b)), clamp(t, 0, 1));
// najbližší bod náhodnej mriežky: vzdialenosť a číslo bodky
const bodka = (x, y, z, s, o = .7) => { const X = Math.floor(x / s), Y = Math.floor(y / s), Z = Math.floor(z / s); let d = 9, n = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const a = (X + i) * 73 + (Z + k) * 151, b = (Y + j) * 91 + (Z + k) * 17, q = [hash(a, b), hash(a + 5, b), hash(a, b + 7)], e = Math.hypot((X + i + .5 + (q[0] - .5) * o) * s - x, (Y + j + .5 + (q[1] - .5) * o) * s - y, (Z + k + .5 + (q[2] - .5) * o) * s - z); if (e < d) { d = e; n = q[0]; } } return [d, n]; };
const DU = ['#ff8f9c', '#ffbe7a', '#ffe98a', '#a5e39c', '#8fd0f7', '#a9a5fa', '#e0aefc'];
// c základná farba, vz vzácnosť, kov číslo odlesku z kov.js, f vzor v bode (x, y, z)
export const SKINY = {
  tigrik: { n: 'Tigrík', i: '🐯', vz: 1, c: '#f7a24f', d: 'Pásiky, ktoré v tráve skoro nevidno. Skoro.', f: (x, y, z) => { const s = Math.sin(y * 17 + Math.abs(x) * 7 + Math.sin(z * 6) * 1.1); return z > .22 && Math.abs(x) < .24 && y < 1.02 ? mi('#fff1dc', '#f7a24f', .1) : mi('#f7a24f', '#4b3038', smooth(.42, .7, s)); } },
  leopard: { n: 'Leopard', i: '🐆', vz: 1, c: '#f4c67c', d: 'Každá škvrna je iná, spočítaj ich.', f: (x, y, z) => { const [d, n] = bodka(x, y, z, .235), r = .058 + n * .03; return d < r * .55 ? mi('#d99a55', '#f4c67c', 0) : mi('#6a4531', '#f4c67c', smooth(r, r + .035, d)); } },
  zebra: { n: 'Zebra', i: '🦓', vz: 1, c: '#ffffff', d: 'Biela s čiernymi pásikmi, alebo čierna s bielymi?', f: (x, y, z) => mi('#ffffff', '#3c3644', smooth(-.12, .2, Math.sin(y * 21 + Math.sin(x * 5 + z * 3) * 1.5))) },
  lienka: { n: 'Lienka', i: '🐞', vz: 1, c: '#f2564b', d: 'Prinesie šťastie každému, kto ju stretne.', f: (x, y, z) => { const [d] = bodka(x, y, z, .36, .35); return mi('#3a3040', '#f2564b', smooth(.085, .12, d)); } },
  melon: { n: 'Melónik', i: '🍉', vz: 2, c: '#63c46e', d: 'Zvonka zelený, bruško sladučké.', f: (x, y, z) => { if (z > .1 && Math.hypot(x / .34, (y - .6) / .4) < 1) { const [d] = bodka(x, y, z, .17, .4); return Math.hypot(x / .34, (y - .6) / .4) > .86 ? mi('#eafbd8', '#ffffff', .3) : mi('#4b3038', '#ff7c8d', smooth(.018, .042, d)); } return mi('#63c46e', '#2f8a4c', smooth(.1, .5, Math.sin(Math.atan2(x, z) * 9 + Math.sin(y * 9) * .8))); } },
  vata: { n: 'Cukrová vata', i: '🍭', vz: 2, c: '#ffc2e4', d: 'Ružová, modrá a určite lepkavá.', f: (x, y, z) => mi('#ffb0dc', '#a9defc', .5 + .5 * Math.sin(y * 5.2 + Math.atan2(x, z) * 2)) },
  duhovy: { n: 'Dúhový', i: '🌈', vz: 2, c: '#ffe98a', d: 'Celá dúha od uší až po päty.', f: (x, y, z) => { const u = clamp((2.15 - y) / 2.15, 0, .999) * 6, i = Math.floor(u); return mi(DU[i], DU[i + 1], smooth(.25, .75, u - i)); } },
  ladovy: { n: 'Ľadový', i: '🧊', vz: 2, c: '#a8e2fa', kov: 6, d: 'Studí len na pohľad.' },
  strieb: { n: 'Strieborný', i: '🥈', vz: 2, c: '#ccd4e2', kov: 6, d: 'Vyleštený ako lyžička na nedeľný obed.' },
  lava: { n: 'Lávový', i: '🌋', vz: 3, c: '#4a3641', d: 'Pod kožúškom to žeravo svieti.', f: (x, y, z) => { const n = Math.sin(x * 9 + Math.sin(y * 7) * 1.6) + Math.sin(y * 10 + Math.sin(z * 8) * 1.5) + Math.sin(z * 9 + x * 4), k = Math.abs(n); return k < .16 ? mi('#fff0a0', '#ffb52e', k / .16) : mi('#ff6a2b', '#4a3641', smooth(.16, .5, k)); }, zar: 1 },
  galaxia: { n: 'Galaxia', i: '🌌', vz: 3, c: '#4a3f92', d: 'Nosí na sebe celé nočné nebo.', f: (x, y, z) => { const [d, n] = bodka(x, y, z, .19, .9); if (d < .034) return mi(n > .5 ? '#ffffff' : '#ffe88a', '#ffffff', .3); const u = .5 + .5 * Math.sin(x * 4 + y * 5 + Math.sin(z * 5) * 1.6); return u > .55 ? mi('#5b48ad', '#d86fc4', (u - .55) * 1.7) : mi('#2f2f73', '#5b48ad', u / .55); }, zar: 1 },
  zlaty: { n: 'Zlatý', i: '🥇', vz: 3, c: '#ffc83f', kov: 1, d: 'Celý zo zlata, od nosa po chvost.' },
  chrom: { n: 'Chrómový', i: '🪞', vz: 3, c: '#eef2f8', kov: 7, d: 'Zrkadlí sa v ňom obloha aj celá záhrada.' },
  diamant: { n: 'Diamantový', i: '💎', vz: 3, c: '#e2f6ff', kov: 8, d: 'Blýska sa pri každom kroku. Vzácnejší už nie je.' }
};
export const SIDS = Object.keys(SKINY);
// prefarbí telo: len to, čo má farbu srsti, teda nie oblečenie, líčka a biele ponožky
export function vzor(g, sk, farby) {
  const P = g.attributes.position, C = g.attributes.color, F = g.attributes.fur, n = P.count, L = farby.map(h => { const q = c(h); return [q.r, q.g, q.b, q.r * q.r + q.g * q.g + q.b * q.b]; }), w = new Float32Array(n), y0 = Math.sqrt(L[0][3]);
  for (let i = 0; i < n; i++) { const r = C.getX(i), e = C.getY(i), b = C.getZ(i); let d = 9, t = 1; /* farba má v sebe zapečené tiene, preto sa porovnáva odtieň a tieň sa zachová */ for (const q of L) { const u = clamp((r * q[0] + e * q[1] + b * q[2]) / q[3], .35, 1.05), v = Math.hypot(r - q[0] * u, e - q[1] * u, b - q[2] * u); if (v < d) { d = v; t = u * Math.sqrt(q[3]) / y0; } } const y = P.getY(i); let k = 1 - smooth(.05, .16, d); if (F.array[i] < .02 && y < 1.03) k = 0; w[i] = k; if (!sk.f || k < .01) continue; const q = sk.f(P.getX(i), y, P.getZ(i)), j = sk.zar ? .4 + .6 * Math.min(1, t) : clamp(t, .45, 1.1); C.setXYZ(i, lerp(r, Math.min(1, q.r * j), k), lerp(e, Math.min(1, q.g * j), k), lerp(b, Math.min(1, q.b * j), k)); }
  return w;
}
export const kovy = (g, w) => { leskni(g, 0); g.attributes.kov.array.set(w); return g; };
