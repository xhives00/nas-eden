// Strom stavieb: čo po čom prichádza, čo na to treba a čo sa tým odomkne. Rovnaké dáta používa hra aj prehľad mimo nej.
import { male } from './jazyk.js';
import { BUILDS, ITEMS, CATS } from './data.js';
const OSTROV = { ostrov: ['🏝️', 'Kokosový ostrov'], lad: ['🧊', 'Ľadový ostrov'], cuk: ['🍭', 'Cukríkový ostrov'], hrib: ['🍄', 'Hríbový ostrov'], pir: ['🏴‍☠️', 'Pirátsky ostrov'], skr: ['🧦', 'Ostrov škriatkov'] };
// uzol: id, stĺpec, riadok, rodič; ostrovy majú vlastný uzol, aby lodenica nemala dvadsať vetiev
export function strom(names = {}) {
  const N = new Map(), kids = new Map(), add = (id, up) => { N.set(id, { id, up }); (kids.get(up) || kids.set(up, []).get(up)).push(id); };
  for (const k in OSTROV) if (Object.values(BUILDS).some(b => b.isle === k)) add('o:' + k, 'molo');
  for (const k in BUILDS) if (!BUILDS[k].stare) add(k, BUILDS[k].isle ? 'o:' + BUILDS[k].isle : BUILDS[k].after || '');
  const size = k => (kids.get(k) || []).reduce((a, q) => a + size(q), 1); let row = 0, cols = 0;
  const walk = (k, d) => { const n = N.get(k), L = [...(kids.get(k) || [])].sort((a, b) => size(a) - size(b)); n.x = d; cols = Math.max(cols, d); if (!L.length) { n.y = row++; return; } L.forEach(q => walk(q, d + 1)); n.y = (N.get(L[0]).y + N.get(L[L.length - 1]).y) / 2; };
  for (const k of [...(kids.get('') || [])].sort((a, b) => size(b) - size(a))) walk(k, 0);
  for (const n of N.values()) { const o = n.id.startsWith('o:') && OSTROV[n.id.slice(2)], b = BUILDS[n.id]; n.isle = !!o; n.i = o ? o[0] : b.i; n.n = o ? names[n.id.slice(2)] || o[1] : b.n; n.kids = kids.get(n.id) || []; }
  return { N, rows: row, cols: cols + 1 };
}
// v ktorej stavbe sa surovina vyrába (nič = nájdeš ju vonku)
export const odkial = k => Object.keys(BUILDS).find(t => { const b = BUILDS[t]; return b.make?.some(m => k in m[1]) || b.field?.[0] === k || (b.pen && k in b.pen[2]); });
export const dava = t => { const b = BUILDS[t]; return b.make ? [...new Set([...(b.field ? [b.field[0]] : []), ...b.make.flatMap(m => Object.keys(m[1]))])] : b.field ? [b.field[0]] : b.pen ? Object.keys(b.pen[2]) : []; };
export const skupina = t => CATS.find(c => c[4]?.includes(t))?.[0] || (BUILDS[t]?.isle ? 'ostrovy' : 'domy');
export const cena = (o, m = 1) => Object.entries(o).map(([k, n]) => `${n * m > 1 ? n * m + '× ' : ''}${ITEMS[k][1]} ${male(ITEMS[k][0])}`).join(', ');
// čiary medzi uzlami
export const spoje = (T, X, Y, w, h) => [...T.N.values()].filter(n => n.up).map(n => { const p = T.N.get(n.up), x1 = X(p.x) + w, y1 = Y(p.y) + h / 2, x2 = X(n.x), y2 = Y(n.y) + h / 2, m = (x1 + x2) / 2; return [n, `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`]; });
