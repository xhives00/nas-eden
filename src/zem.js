// Tvar sveta: výšky, biotopy, potok, mostíky a ostrovy. Len čísla, nič sa tu nekreslí.
import { lerp, smooth, hash } from './util.js';
export const SIZE = 156, ARENA = 1200, FARX = 900; // polomer záhrady, stred minihier, od akého x sme v minihre
// Ostrovy: b číslo kraja, stred, polomer, H kopce [x, z, šírka, výška] a L jazierka [x, z, polomer] od stredu, ice zamrznuté jazierko
export const ISLES = [
  { id: 'ostrov', n: 'Rajský ostrov', i: '🏝️', b: 5, x: 318, z: 236, r: 62, H: [[-14, -16, 27, 19], [26, -24, 14, 5], [-32, 20, 14, 5]], L: [[18, 16, 11]], d: 'Dedinka ostrovanov, hula pri bubnoch, kokosy a papagáje.' },
  { id: 'lad', n: 'Ľadový ostrov', i: '❄️', b: 6, x: -230, z: -185, r: 50, H: [[-16, -12, 25, 15], [15, -24, 16, 8], [-26, 18, 14, 5]], L: [], ice: [13, 12, 13], d: 'Polárna žiara, tučniaky a medveď Šmyk, ktorý vyrába sánky.' },
  { id: 'cuk', n: 'Cukrový ostrov', i: '🍭', b: 7, x: -250, z: 165, r: 48, H: [[-16, 15, 18, 7], [19, 18, 14, 5], [-14, -22, 12, 4]], L: [[5, -4, 9]], d: 'Želé, na ktorom sa skáče, jazero z milkshaku a medvedíky.' },
  { id: 'hrib', n: 'Hríbikový ostrov', i: '🍄', b: 8, x: 245, z: -175, r: 50, H: [[18, -14, 20, 9], [15, 21, 14, 5], [-16, -22, 14, 6]], L: [[-5, 5, 8]], d: 'Vždy je tu súmrak, hríby svietia a dráčiky sa dajú osedlať.' },
  { id: 'pir', n: 'Pirátsky ostrov', i: '⚓', b: 9, x: 60, z: 300, r: 46, H: [[11, 11, 18, 8], [-17, 9, 12, 4]], L: [], d: 'Stroskotaná loď, opice, zakopaný poklad a kapitán, ktorý predáva mapy pokladov.' },
  { id: 'skr', n: 'Ostrov škriatkov', i: '🧝', b: 10, x: 325, z: 30, r: 46, H: [[-13, -17, 17, 7], [20, 14, 13, 5], [16, -20, 11, 4]], L: [[-12, 16, 7.5]], d: 'Všetko je tu naopak. Ponožky rastú na stromoch, dážď padá hore a niekto sa ti zakráda za chrbtom.' },
  { id: 'drh', n: 'Dračia hora', a: 'Dračiu horu', i: '🐉', b: 12, x: -268, z: -12, r: 58, H: [], L: [], d: 'Na vrchole spí dračí duch. Kto splní jeho skúšky, dostane vlastného draka.' }
];
// Dračia hora: jeden vysoký vrch, okolo ktorého sa dvakrát otočí chodník. Bod chodníka s (0 pri móle, 2 na vrchole) → [x, z, výška, uhol]
export const HORA = { x: -268, z: -12, a: Math.atan2(12, 268), R: 41, r: 9.5, T: 2, d: 1.9, v: 22.5, w: 2.4 };
export const chodnik = s => { const a = HORA.a + s * Math.PI * 2, r = HORA.R - (HORA.R - HORA.r) * s / HORA.T; return [HORA.x + Math.cos(a) * r, HORA.z + Math.sin(a) * r, HORA.d + (HORA.v - HORA.d) * s / HORA.T, a]; };
// výška hory a či sme na rovnom (0 chodník a vrchol, 1 uprostred zrázu): každá otočka chodníka je rovná, medzi nimi je zráz
export const hora = (a, b) => {
  const q = Math.hypot(a, b); let u = (Math.atan2(b, a) - HORA.a) / (Math.PI * 2); u -= Math.floor(u); const k = (HORA.R - HORA.r) / HORA.T, V = s => HORA.d + (HORA.v - HORA.d) * Math.min(HORA.T, Math.max(0, s)) / HORA.T, P = s => Math.max(5, HORA.R - k * s);
  let s = u - 1; if (q >= P(s) - HORA.w) return [V(s), 0]; for (; s < HORA.T; s++) { const o = P(s) - HORA.w, i = P(s + 1) + HORA.w; if (q >= i) { const t = o > i ? Math.min(1, (o - q) / (o - i)) : 1; return t <= 0 ? [V(s), 0] : [lerp(V(s), V(s + 1), smooth(0, 1, t)), Math.sin(t * Math.PI) * Math.min(1, (V(s + 1) - V(s)) / 5)]; } if (q >= P(s + 1) - HORA.w) return [V(s + 1), 0]; } return [HORA.v, 0];
};
// ako ďaleko je stred chodníka
export const odChodnika = (x, z) => { const a = x - HORA.x, b = z - HORA.z, q = Math.hypot(a, b); let u = (Math.atan2(b, a) - HORA.a) / (Math.PI * 2), m = 99; u -= Math.floor(u); for (let s = u; s <= HORA.T; s++) m = Math.min(m, Math.abs(q - HORA.R + (HORA.R - HORA.r) * s / HORA.T)); return m; };
// dedinka škriatkov: [čo, x, z od stredu ostrova, polomer, natočenie]; nič iné tam nerastie
export const OBEC = [['parket', 15, -2, 6.4, -1.57], ['domcek', -25, 9, 3.3, 2.2], ['skrbota', 4, 25, 3, 3], ['skrsnura', -5, 3, 3, .5], ['skrlyz', -20.6, 18.5, 2, 1.2], ['prvy', 4, -9, 2.6, -1.2]];
export const ISLE = ISLES[0];
// Oblačné mesto visí nad záhradou, v skutočnosti však leží ďaleko na západe: tak sa tvári ako obyčajný terén a nič zo záhrady doň nezasahuje.
// D ploché oblaky [x, z, polomer, výška], M dúhové mosty medzi nimi [odkiaľ, kam]
export const OBLAK = { id: 'obl', n: 'Oblačné mesto', i: '☁️', b: 11, x: -760, z: 0, r: 75, H: [], L: [], d: 'Bývajú tu škriatkovia s krídlami a všetci majú pre teba nejakú úlohu.' }, naObl = x => x < -600;
// Trampolínový ostrov leží za hranicou sveta: loďou ani letom sa tam nedá, doletí tam len ten, kto podľa Skákacej mapy správne namieri delo (src/trampoliny.js)
export const SKOK = { id: 'skok', n: 'Trampolínový ostrov', a: 'Trampolínový ostrov', i: '🤸', b: 13, x: 680, z: 56, r: 75, H: [], L: [], d: 'Kto skáče z trampolíny na trampolínu, letí stále vyššie.' }, naSkok = x => x > 560 && x < FARX;
export const OBL = { D: [[0, 0, 22, 1], [34, -8, 10, 3.2], [-34, -6, 11, 2.6], [20, 34, 9.5, 4.4], [-23, 33, 9.5, 5.2], [2, -42, 8.5, 9.4], [8, -27.5, 5.6, 5.4]], M: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 3], [2, 4]] };
OBL.K = OBL.M.map(([a, b]) => { const [x, z, r, y] = OBL.D[a], [u, v, s, w] = OBL.D[b], L = Math.hypot(u - x, v - z), dx = (u - x) / L, dz = (v - z) / L; return { x: x + dx * (r - 2.6), z: z + dz * (r - 2.6), dx, dz, L: L - r - s + 5.2, a: y - .1, b: w - .1 }; });
const oblH = (a, b) => {
  let h = -30; for (const [i, j, r, y] of OBL.D) { const x = a - i, z = b - j; if (Math.abs(x) > r || Math.abs(z) > r) continue; const d = Math.hypot(x, z) / r; if (d < 1) { const t = Math.max(0, d - .84) / .16; h = Math.max(h, y + (vn(a * .2 + 40, b * .2 + 40) - .5) * .5 * (1 - t) - t * t * 1.3); } }
  for (const K of OBL.K) { const x = a - K.x, z = b - K.z, u = x * K.dx + z * K.dz; if (u < 0 || u > K.L || Math.abs(x * K.dz - z * K.dx) > 1.6) continue; const q = u / K.L; h = Math.max(h, lerp(K.a, K.b, q) + Math.sin(q * Math.PI) * (.5 + K.L * .045)); } return h;
};
export const SPAWN = [-6, 2], SQUARE = 5.6; // štart a polomer námestia, kde sa nestavia
export const vn = (x, z) => { const a = Math.floor(x), b = Math.floor(z), u = x - a, v = z - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return lerp(lerp(hash(a, b), hash(a + 1, b), s), lerp(hash(a, b + 1), hash(a + 1, b + 1), s), t); };
export const riverX = z => 10 + Math.sin(z * .07) * 11 + Math.sin(z * .15 + 2) * 3;
export const LAKES = [[-30, 26, 14], [36, -8, 9], [-98, 34, 15], [76, -68, 13], [-34, 104, 13], [84, 94, 8]];
export const ICE = [-64, -64, 15]; // zamrznuté jazero v zime
const HILLS = [[-36, -34, 26, 13], [-10, -52, 16, 7], [44, 36, 18, 8], [50, -42, 14, 6], [-102, -84, 38, 24], [-58, -118, 24, 11], [66, -108, 28, 13], [116, -46, 24, 10], [-104, 86, 24, 9], [-66, 122, 18, 6], [112, 22, 20, 8]];
export const ICE2 = [ISLES[1].x + ISLES[1].ice[0], ISLES[1].z + ISLES[1].ice[1], ISLES[1].ice[2]]; export const CRATER = [ISLE.x - 14, ISLE.z - 16];
export const desert = (x, z) => { const d = Math.hypot(x - 96, z - 74); return d > 66 ? 0 : 1 - smooth(34, 48, d + (vn(x * .06 + 50, z * .06 + 20) - .5) * 20); };
// ktorý ostrov je na tomto mieste (m = koľko metrov okolo brehu ešte rátame); blízko záhrady odpovie hneď
// najbližšie miesto vo svete: za hranicou je už len prázdno (rovnaká hranica platí pre lode aj lietanie)
// pri Trampolínovom ostrove: až sem sa dá od domova doplávať, ďalej loď otočí vlna a plavca odpinkne delfín (src/priboj.js)
export const priSkoku = (x, z) => x > 440 && x <= 560 && (x > 546 || Math.hypot(x - SKOK.x, z - SKOK.z) < 142);
export const kraj = (x, z, doma) => { if (!Number.isFinite(x + z)) return [...SPAWN]; if (x < -600) { const a = x + 760, d = Math.hypot(a, z); return d > 96 ? [a / d * 96 - 760, z / d * 96] : [x, z]; } if (naSkok(x)) { const a = x - SKOK.x, b = z - SKOK.z, d = Math.hypot(a, b), m = SKOK.r + 16; return d > m ? [SKOK.x + a / d * m, SKOK.z + b / d * m] : [x, z]; } const a = (x - 41) / 415, b = (z - 56) / 365, q = a ** 4 + b ** 4; if (q <= 1) return [x, z]; const k = .997 / q ** .25, e = [41 + a * k * 415, 56 + b * k * 365]; if (x < 440 || doma) return e; /* na východe vedie v mori pás až k Trampolínovému ostrovu */ const c = [Math.min(x, 552), Math.max(SKOK.z - 125, Math.min(SKOK.z + 125, z))]; return Math.hypot(c[0] - x, c[1] - z) < Math.hypot(e[0] - x, e[1] - z) ? c : e; }, vMori = (x, z) => { const [a, b] = kraj(x, z); return a === x && b === z; };
export const isleAt = (x, z, m = 14) => { if (x * x + z * z < 48400) return null; if (x < -600) return OBLAK; if (naSkok(x)) return SKOK; for (const I of ISLES) { const a = x - I.x, b = z - I.z; if (a * a + b * b < (I.r + m) * (I.r + m)) return I; } return null; };
export const onIsle = (x, z) => !!isleAt(x, z), isleById = id => ISLES.find(I => I.id === id);
// sánkarská dráha: z najvyššieho kopca Ľadového ostrova na zamrznuté jazero; usek vráti metre od vrcholu a do strany
const SI = ISLES.find(q => q.id === 'lad'), SA = Math.atan2(SI.ice[0] - SI.H[0][0], SI.ice[1] - SI.H[0][1]); export const DRAHA = { x: SI.x + SI.H[0][0], z: SI.z + SI.H[0][1], a: SA, dl: 24, w: 2.7, most: 20.5 };
export const usek = (x, z) => { const a = x - DRAHA.x, b = z - DRAHA.z, s = Math.sin(SA), c = Math.cos(SA); return [a * s + b * c, a * c - b * s]; }, naDrahe = (x, z, m = 1.4) => { if (Math.abs(x - DRAHA.x) > 44 || Math.abs(z - DRAHA.z) > 44) return false; const [d, s] = usek(x, z); return d > -2.5 && d < DRAHA.dl + 3 && Math.abs(s) < DRAHA.w + m; };
export const onIce = (x, z) => [ICE, ICE2].some(I => Math.hypot(x - I[0], z - I[1]) < I[2] * .88), snowy = b => b === 3 || b === 6;
// Malé ostrovčeky na šírom mori: H kopce [x, z, šírka, výška] od stredu, každý má vlastnú záhadu (src/ostrovceky.js)
export const OSTROVCEKY = [
  { id: 'palma', n: 'Ostrovček jednej palmy', i: '🌴', x: 80, z: 200, r: 11, H: [[-1, -1, 8, .8]], d: 'Na piesku je krížik. Že by tam niekto niečo zakopal?' },
  { id: 'majak', n: 'Starý maják', i: '🗼', x: 170, z: 90, r: 11, H: [[0, 0, 7, 1.6]], d: 'Už dávno nesvieti. Skús ho rozsvietiť!' },
  { id: 'koryt', n: 'Korytnačí ostrov', i: '🐢', x: -65, z: 210, r: 11, H: [[0, 0, 10, 2.8]], d: 'Moment, tento ostrov dýcha!' },
  { id: 'vrak', n: 'Vrak lode Buchta', i: '⚓', x: -155, z: 350, r: 13, H: [], d: 'Truhlicu kapitána Buchtu stráži krab Klepeto.' },
  { id: 'perla', n: 'Ostrov obrej mušle', i: '🦪', x: 235, z: -65, r: 10, H: [], d: 'Mušľa zíva a v papuľke jej niečo svieti.' },
  { id: 'jasky', n: 'Krištáľová jaskyňa', i: '💎', x: -175, z: -246, r: 11, H: [[0, -3, 9, 1.2]], d: 'Krištály zvonia, keď sa ich dotkneš.' },
  { id: 'hlavy', n: 'Spievajúce hlavy', i: '🗿', x: 396, z: -50, r: 12, H: [[0, -2, 9, .7]], d: 'Tri kamenné hlavy čakajú, kto si s nimi zaspieva.' },
  { id: 'kupele', n: 'Kapybarie kúpele', i: '♨️', x: -40, z: -200, r: 11, H: [], d: 'Horúci prameň uprostred mora. Kapybary už sedia vnútri.' },
  { id: 'sopka', n: 'Bublinková sopka', i: '🫧', x: 385, z: -200, r: 13, H: [], d: 'Namiesto lávy chrlí bubliny. A občas aj návštevníkov.' }
];
export const ostrovcek = (x, z, m = 0) => { if (x < -600 || x * x + z * z < 28000) return null; for (const I of OSTROVCEKY) { const a = x - I.x, b = z - I.z, r = I.r + m; if (a < r && a > -r && b < r && b > -r && a * a + b * b < r * r) return I; } return null; };
const vyskaO = (I, x, z) => { const a = x - I.x, b = z - I.z, q = Math.hypot(a, b); let h = 1 + (vn(x * .3, z * .3) - .5) * .35; for (const [i, j, s, k] of I.H) { const d = Math.hypot(a - i, b - j) / s; if (d < 1) h += k * (1 - smooth(0, 1, d)); } if (I.id === 'sopka') h += 4 * (1 - smooth(1.6, 7, q)) - .6 * (1 - smooth(1, 1.7, q)); if (I.id === 'kupele') h = lerp(.2, h, smooth(3, 3.7, q)); return lerp(h, -2.4, smooth(I.r - 5, I.r, q + (I.id === 'koryt' ? 0 : (vn(x * .2, z * .2) - .5) * 3))); };
export function height(x, z) {
  if (x > FARX) return 0; if (x < -600) return oblH(x - OBLAK.x, z - OBLAK.z);
  const I = isleAt(x, z, 20); if (I) {
    const a = x - I.x, b = z - I.z, q = Math.hypot(a, b); let h = I.id === 'drh' ? lerp(.95, hora(a, b)[0] + (vn(x * .17, z * .17) - .5) * .4, smooth(3, 8, Math.hypot(a - 46, b - 2))) : I === SKOK ? 1.45 + (vn(x * .1, z * .1) - .5) * .7 : 1.7 + (vn(x * .06, z * .06) - .5) * 2 + (vn(x * .17, z * .17) - .5) * .4;
    for (const [i, j, s, k] of I.H) { const d = Math.hypot(a - i, b - j) / s; if (d < 1) h += k * (1 - smooth(0, 1, d)); }
    if (I === ISLE) h -= 5.5 * (1 - smooth(1.5, 5.5, Math.hypot(x - CRATER[0], z - CRATER[1]))); for (const [i, j, s] of I.L) h = lerp(-1.6, h, smooth(s * .7, s * 1.2, Math.hypot(a - i, b - j)));
    if (I.ice) { const d = Math.hypot(x - ICE2[0], z - ICE2[1]); if (d < ICE2[2] * 1.3) h = lerp(.7, h, smooth(ICE2[2] * .85, ICE2[2] * 1.3, d)); }
    return lerp(h, -2.4, smooth(I.r - 13, I.r, q + (vn(x * .09, z * .09) - .5) * 10));
  }
  const r = Math.hypot(x, z); if (r > SIZE + 6) { const o = ostrovcek(x, z); return o ? vyskaO(o, x, z) : -2.4; }
  let h = 1.5 + (vn(x * .05 + 9, z * .05 + 5) - .5) * 2.2 + (vn(x * .16, z * .16) - .5) * .35;
  const D = desert(x, z); if (D) h += D * (.9 + Math.sin(x * .15 + Math.sin(z * .08) * 2.2 + z * .05) * .9);
  for (const [i, j, s, k] of HILLS) { const d = Math.hypot(x - i, z - j) / s; if (d < 1) h += k * (1 - smooth(0, 1, d)); }
  h = lerp(h, 1.5, 1 - smooth(9, 18, Math.hypot(x + 6, z - 2))); // námestie uprostred je rovné
  const dr = Math.abs(x - riverX(z)); if (dr < 6.5) h = lerp(-1.1, h, smooth(1.8, 6.5, dr));
  for (const [i, j, s] of LAKES) { const d = Math.hypot(x - i, z - j); if (d < s * 1.2) h = lerp(-1.6, h, smooth(s * .72, s * 1.2, d)); }
  const di = Math.hypot(x - ICE[0], z - ICE[1]); if (di < ICE[2] * 1.3) h = lerp(.7, h, smooth(ICE[2] * .85, ICE[2] * 1.3, di));
  return lerp(h, -2.4, smooth(SIZE - 13, SIZE, r + (vn(x * .08, z * .08) - .5) * 9));
}
// Ročné obdobia ležia na mape vedľa seba: jar JZ, leto JV, jeseň SV, zima SZ. Sneh je len v zimnej časti záhrady a na Ľadovom ostrove, na ostrovčekoch je vždy leto. Vráti váhy [jar, leto, jeseň, zima].
export const season = (x, z) => { const I = isleAt(x, z); if (I || x > 200 || ostrovcek(x, z, 3)) return I?.b === 6 ? [0, 0, 0, 1] : [0, 1, 0, 0]; const n = (vn(x * .07 + 3, z * .07 + 8) - .5) * 14, a = smooth(-5, 5, x + n), b = smooth(-5, 5, z + n), w = [(1 - a) * b, a * b, a * (1 - b), (1 - a) * (1 - b)], c = 1 - smooth(11, 19, Math.hypot(x - SPAWN[0], z - SPAWN[1])); return w.map((v, i) => lerp(v, i === 0 || i === 1 ? .5 : 0, c)); };
export const seasonAt = (x, z) => { const w = season(x, z); return w.indexOf(Math.max(...w)); };
// 0 jar, 1 leto, 2 jeseň, 3 zima, 4 púšť, 5 Rajský, 6 Ľadový, 7 Cukrový, 8 Hríbikový, 9 Pirátsky ostrov, 10 Ostrov škriatkov, 11 Oblačné mesto, 12 Dračia hora, 13 Trampolínový ostrov
export const suchoBlizko = (x, z, m) => isleAt(x, z, m) || ostrovcek(x, z, m); // veľký ostrov alebo ostrovček do m metrov od brehu
export const biome = (x, z) => isleAt(x, z)?.b ?? (desert(x, z) > .5 ? 4 : seasonAt(x, z));
export const BIOME = ['na jarnej lúke', 'v letnom háji', 'v jesennom lese', 'v zimnej krajine', 'na púšti', 'na Rajskom ostrove', 'na Ľadovom ostrove', 'na Cukrovom ostrove', 'na Hríbikovom ostrove', 'na Pirátskom ostrove', 'na Ostrove škriatkov', 'v oblakoch', 'na Dračej hore', 'na Trampolínovom ostrove'];
// Mostíky cez potok: stred, smer naprieč vodou, polovica dĺžky a výška brehov.
export const BRIDGES = [2, -36, 36, 78, -78, 116, -116].map(z => { const x = riverX(z), m = (riverX(z + .5) - riverX(z - .5)), n = Math.hypot(1, m), dx = 1 / n, dz = -m / n, L = 7; return { x, z, dx, dz, L, a: height(x - dx * L, z - dz * L), b: height(x + dx * L, z + dz * L) }; });
export const deck = (B, u) => lerp(B.a, B.b, (u / B.L + 1) / 2) + 1.1 * (1 - (u / B.L) ** 2);
// most pod nohami: y je výška hráča, aby sa popod most dalo aj plávať
export const onBridge = (x, z, y) => { for (const B of BRIDGES) { const u = (x - B.x) * B.dx + (z - B.z) * B.dz, v = (z - B.z) * B.dx - (x - B.x) * B.dz; if (Math.abs(u) <= B.L && Math.abs(v) < 1.4) { const k = deck(B, u); if (y > k - 1.1) return { B, u, v, k }; } } return null; };
// najbližší bod pevniny (pri vystupovaní z lode) alebo null
export const shore = (x, z, R = 7) => { let best = null, bd = R; for (let i = 0; i < 24; i++) { const a = i * .2618, c = Math.cos(a), s = Math.sin(a); for (let d = 1; d < bd; d += .5) if (height(x + c * d, z + s * d) > .35) { bd = d; best = [x + c * (d + .6), z + s * (d + .6)]; break; } } return best; };
export const NODE = {
  drevo: { n: 'strom', hits: 3, give: 2, back: 150, rad: .7, grow: 1 }, kamen: { n: 'skala', hits: 3, give: 3, back: 100, rad: 1 }, zlatak: { n: 'zlatý kameň', hits: 3, give: 2, back: 130, rad: 1 },
  hlina: { n: 'hlina', hits: 2, give: 2, back: 80, rad: 0 }, ovocie: { n: 'ovocie', hits: 1, give: 1, back: 200, rad: 0 }, slama: { n: 'vysoká tráva', hits: 1, give: 2, back: 60, rad: 0 }, uhlie: { n: 'uhlie', hits: 3, give: 2, back: 110, rad: .9 },
  kaktus: { n: 'Kaktus', hits: 2, give: 2, back: 90, rad: .6, grow: 1, item: 'voda' },
  kokos: { n: 'kokosová palma', hits: 3, give: 2, back: 120, rad: .5, grow: 1 }, ananas: { n: 'ananás', hits: 1, give: 1, back: 90, rad: 0, grow: 1 }, musla: { n: 'mušľa', hits: 1, give: 1, back: 110, rad: 0 }, krystal: { n: 'krištáľ', hits: 4, give: 1, back: 140, rad: .8 },
  lad: { n: 'kus ľadu', hits: 3, give: 2, back: 90, rad: .8 }, cukrik: { n: 'cukrík', hits: 1, give: 2, back: 90, rad: 0, grow: 1 }, hrib: { n: 'svietiaci hríbik', hits: 1, give: 1, back: 90, rad: 0, grow: 1 }, banan: { n: 'banánovník', hits: 3, give: 2, back: 110, rad: .5, grow: 1 }, ponozka: { n: 'ponožkový strom', hits: 3, give: 2, back: 100, rad: .5, grow: 1 }
};
export const TALL = { drevo: 1, kokos: 1, banan: 1, ponozka: 1 }; // čo je vysoké ako strom: padá, šuští a pred kamerou sa schová
