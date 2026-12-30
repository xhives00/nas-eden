// Súhrnné počty verejnej hry: kam sa noví hráči dostanú, kde prestanú, čo vyskúšajú a ako dlho vydržia. Číta ich prehlad/prehlad.js.
// Do databázy ide len „o jeden viac“ v súčte za deň (stat/d/<deň>/g_0…), nikdy nie kto to bol. Pri postavičke je u/<hráč>/p/kr: deň, keď začala hrať, a kroky, ktoré sa už zarátali, aby sa nerátali dvakrát.
// Počítajú sa len hráči, ktorí začali až s touto verziou, a nikdy nie správca. Čo sa tu zbiera, musí sedieť s verejna/rodicia*.html.
import { isleAt, naObl, naSkok, ostrovcek, FARX } from './zem.js';
const VYDRZ = [5, 15, 30, 60], den = t => +new Date(t).toISOString().slice(0, 10).replaceAll('-', ''), cas = d => Date.UTC(d / 1e4 | 0, (d / 100 | 0) % 100 - 1, d % 100);
export function createSucty(X) {
  const { S } = X, net = X.net, P = `game/players/${net.uid}/kr`, p0 = S.players[net.uid], kr = { ...p0?.kr }, dnes = den(net.now()), ja = () => S.players[net.uid] || {}, moje = () => Object.entries(S.builds).filter(([id]) => net.moja(id)).map(q => q[1]);
  if (!kr.d && (p0?.animal || p0?.davno)) return { tik() { } }; // hral už pred zavedením počtov
  let s = 0, spolu = 0, m = 0, x = null, z = 0, zive = 0, prve = 0; const dotyk = () => zive = 60; addEventListener('pointerdown', dotyk); addEventListener('keydown', dotyk);
  const krok = (id, v = 1) => { if (kr[id]) return; kr[id] = v; Promise.resolve(net.set(`${P}/${id}`, v)).then(() => net.plus('g_0' + (id === 'd' ? 'start' : id))).catch(() => { }); };
  const KROKY = {
    // hlavná cesta
    post: () => true, chod: () => m > 15, zber: () => S.got, stavba: () => moje().length, dom: () => moje().some(b => b.p >= 100), lod: () => X.has('molo'),
    ostrov: () => S.x > -600 && S.x < FARX && !naSkok(S.x) && (isleAt(S.x, S.z, 0) || ostrovcek(S.x, S.z)), oblaky: () => naObl(S.x), tramp: () => naSkok(S.x),
    // čo vyskúšali popri nej
    jazda: () => S.ride?.kind, lov: () => S.fish, hra: () => ja().poc?.hry > 0, hudba: () => S.hud, tanec: () => X.tance.moj(), sarkan: () => S.sark, delo: () => S.fly?.b, spolu: () => spolu > 60,
    // návraty
    d1: () => dnes > kr.d, d7: () => cas(dnes) - cas(kr.d) >= 7 * 864e5
  };
  const tik = () => {
    if (S.admin || document.hidden) return; krok('d', dnes); if (S.mode !== 'play' || ++s < 4) return; // prvé tri sekundy sa čaká, či to nie je správca
    const d = x === null ? 0 : Math.hypot(S.x - x, S.z - z); x = S.x; z = S.z; if (d > .3) { zive = 60; if (d < 40) m += d; } if (X.others.size) spolu++;
    if (!kr.post) prve = 1; for (const id in KROKY) if (!kr[id] && KROKY[id]()) krok(id);
    const U = ja().ul || {}; for (const id in U) if (/^[a-z0-9]+$/.test(id)) { krok('u' + id + '1'); if (U[id] > 1) krok('u' + id + '2'); }
    // ako dlho vydržali v úplne prvom hraní; kto minútu nič nerobí, tomu čas nebeží
    if (prve && zive > 0) { zive--; prve++; for (const n of VYDRZ) if (prve === n * 60) net.plus('g_0m' + n); }
  };
  setInterval(tik, 1000); return { tik };
}
