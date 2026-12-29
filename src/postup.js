// Postup hrou: čo už má hráč otvorené (0 záhrada, 1 Oblačné mesto alebo more, 2 oboje, 3 Trampolínový ostrov). Zvyčajne sú oblaky skôr, poradie si však volí každý sám. Podľa toho sa mení, čo sa dá nájsť. Hráč to nikde nevidí ako úroveň.
import { ITEMS } from './data.js';
const R = Math.random;
// suroviny, ktoré bývajú v truhliciach a darčekoch: na začiatku obyčajné, neskôr vzácnejšie; kľúč hv sú hviezdičky
export const BALIK = [
  [{ drevo: 8, kamen: 5 }, { hlina: 6, slama: 5 }, { dosky: 5 }, { ovocie: 6 }, { uhlie: 4, kamen: 4 }, { voda: 6, zito: 4 }, { zlatak: 2 }],
  [{ dosky: 10 }, { kvadre: 5 }, { tehly: 5 }, { banan: 3, kokos: 3 }, { musla: 3, ryba: 2 }, { vlna: 3 }, { zlatak: 4 }, { krystal: 1, uhlie: 4 }],
  [{ tehly: 8, kvadre: 6 }, { krystal: 3 }, { zlkvadre: 2 }, { pierko: 2, vlna: 3 }, { svetre: 1, kolac: 2 }, { zlatak: 6 }, { hv: 3 }, { hv: 4 }],
  [{ krystal: 4 }, { zlkvadre: 3 }, { zlatak: 8 }, { svetre: 1, pierko: 2 }, { hv: 5 }, { hv: 6 }]
];
// kto je prvý v oblakoch a na more ešte len pôjde, nájde veci z oblakov a na stavby v záhrade
const OBLACNY = [{ dosky: 10 }, { kvadre: 5 }, { tehly: 6 }, { pierko: 1, vlna: 3 }, { uhlie: 5, hlina: 6 }, { zlatak: 4 }, { krystal: 1, uhlie: 4 }, { hv: 2 }, { hv: 3 }];
// šanca na poklad, nástroj a dáždnik (zvyšok sú suroviny), ist: najneskôr koľký nález po sebe je niečo vzácne, r: najvzácnejší poklad, d: najvzácnejší dáždnik
const SANCE = [{ p: .14, m: .12, dz: 0, ist: 5, r: 1, d: 0 }, { p: .28, m: .16, dz: .05, ist: 4, r: 2, d: 1 }, { p: .34, m: .16, dz: .08, ist: 4, r: 3, d: 1 }, { p: .34, m: .16, dz: .14, ist: 3, r: 3, d: 2 }];
export function createPostup(X) {
  const { S, toast } = X, W = {}, ja = () => S.players?.[X.net?.uid] || {}, P = () => `game/players/${X.net.uid}/`;
  W.oblaky = () => X.duha.hotovo() || X.oblaky.pocet() > 0; W.kde = () => X.skok.bol() ? 3 : W.oblaky() + X.has('molo');
  W.vzacnost = () => SANCE[W.kde()].r; W.dazd = () => W.oblaky() ? SANCE[W.kde()].d : 0;
  // suroviny z náhodného balíčka, pri vyššej etape občas aj zo skoršej
  const popis = q => Object.entries(q).map(([k, n]) => k === 'hv' ? `${n}× ⭐` : `${n}× ${ITEMS[k][0]}`).join(', ');
  W.suroviny = od => { const k = W.kde(), n = k && R() < .3 ? k - 1 : k, L = n === 1 && W.oblaky() ? OBLACNY : BALIK[n], q = L[Math.floor(R() * L.length)]; for (const a in q) a === 'hv' ? X.net.inc(P() + 'obl/h', q[a]) : X.net.inc('game/store/' + a, q[a]); X.fly(Object.entries(q).map(([a, n]) => `+${n} ${a === 'hv' ? '⭐' : ITEMS[a][1]}`).join(' ')); toast(`${od} ${popis(q)}`, 'big'); return q; };
  // jeden nález. T: nadpisy podľa toho, čo z neho vypadne; ist = 1 znamená, že to určite nebudú suroviny
  W.nalez = (T, ist = 0) => {
    const s = { ...SANCE[W.kde()] }, n = ja().smola || 0; s.d = W.dazd(); if (!s.d) s.dz = 0; const spolu = s.p + s.m + s.dz, r = R() * (ist || n >= s.ist - 1 ? spolu : 1), poklad = () => X.album.odmena('truhla', T.p, s.r), /* prvý nástroj je za úlohu z tabule (src/ulohy.js); kto ju vynechá, nájde ho až na mori */ nastroj = () => (X.muzika.pocet() > 0 || W.kde() > 0) && X.muzika.najdi(T.m), dazdnik = () => s.d > 0 && X.dazd.najdi(T.d, s.d);
    const L = r < s.dz ? [dazdnik, poklad, nastroj] : r < s.dz + s.m ? [nastroj, poklad] : r < spolu ? [poklad, nastroj] : [];
    if (L.some(f => f())) { if (n) X.net.set(P() + 'smola', 0); return true; }
    X.net.set(P() + 'smola', n + 1); W.suroviny(T.s); return false;
  };
  return W;
}
