// Verejná hra: každý server má vlastný postup hráča. Celá jeho postava je v u/<hráč>/p/post/s<server>: vzhľad, úlohy, poklady aj suroviny (store).
// Do 30. 12. 2026 boli úlohy, poklady a suroviny spoločné pre všetky servery, priamo v u/<hráč>/p a u/<hráč>/store. Tie tam ostávajú nedotknuté a pri prvom vstupe na starý server sa z nich spraví kópia.
//   vl = 1: server prevzal spoločný postup, vl = 2: na serveri sa začalo od nuly
import { raz, jeKod } from './kody.js';
export const OSOB = ['name', 'animal', 'color', 'hat', 'buddy', 'wear', 'farba', 'zac'];
const zije = (q, t) => !!(q?.name && q.animal && (t === undefined || (q.t || 0) === t)), spolocny = v => { const { post, kr, ...o } = v?.p || {}; for (const k of OSOB) delete o[k]; return { ...o, ...(v?.store ? { store: v.store } : {}) }; };
// kto hral, keď ešte postavy nepatrili k serverom, a žiadnu takú nemá, tomu doterajší postup prejde na prvú novú postavu
export const zdedi = (p, store) => Object.values(p?.post || {}).some(q => zije(q)) ? null : (o => Object.keys(o).length ? o : null)(spolocny({ p, store }));
// 0 nič netreba, 1 stačí potichu prevziať, 2 hráč má viac starých serverov, tak si vyberie
export async function treba(net, z, t = 0) {
  const v = await raz(net, 'u/' + net.uid), P = v?.p?.post || {}, q = P['s' + z]; if (!zije(q, t) || q.vl) return 0; if (!Object.keys(spolocny(v)).length) return 1;
  for (const k in P) { const s = k.slice(1), o = P[k]; if (s === z || !zije(o) || o.vl === 2) continue; if (!jeKod(s) || (await raz(net, 'kod/' + s))?.t === o.t) return 2; }
  return 1;
}
export async function rozdel(net, z, t = 0, odznova = false) {
  const v = await raz(net, 'u/' + net.uid), q = v?.p?.post?.['s' + z]; if (!zije(q, t) || q.vl) return;
  // kto začína odznova, má na sebe len to, čo si vybral pri tvorbe postavy
  const n = odznova ? { ...q, ...(q.zac ? { hat: 'nic', buddy: 'nic', wear: 'nic', ...(q.farba ? { color: q.farba } : {}), ...q.zac } : {}), vl: 2 } : { ...spolocny(v), ...q, vl: 1 }; if (odznova) delete n.farba;
  await (net.write || net.set)(`u/${net.uid}/p/post/s${z}`, n);
}
