// Sklad: spoločná stavba, do ktorej si hráči odkladajú suroviny. Obsah je pri stavbe (builds/<id>/sk/<surovina>), takže ho vidí a vie vybrať každý na serveri.
// Vo verejnej hre má každý svoje zásoby a cez sklad si ich hráči podávajú, v domácej sú zásoby spoločné a v sklade ležia tie, ktoré nemá nikto omylom minúť.
import { ITEMS } from './data.js';
const MAX = 99999, PORADIE = Object.keys(ITEMS);
export const obsah = b => { const o = {}; for (const k in b?.sk || {}) { const n = Math.floor(+b.sk[k]); if (ITEMS[k] && n > 0) o[k] = Math.min(MAX, n); } return o; };
export function createSklad(X) {
  const { S, sfx } = X, W = {}, KOLKO = [1, 10, 0]; let tab = 'dnu', kus = 10, robi = 0;
  W.prazdny = b => !Object.keys(obsah(b)).length;
  W.html = (id, b) => {
    const O = obsah(b), Z = tab === 'dnu' ? S.store : O, L = PORADIE.filter(k => Math.floor(Z[k] || 0) > 0), spolu = Object.values(O).reduce((a, n) => a + n, 0), prep = (a, v, on, t) => `<button class="btn ${on ? '' : 'soft'}" data-a="${a}" data-v="${v}">${t}</button>`;
    return `<p class="note">${X.verejna ? 'Čo sem odložíš, môže si vybrať každý, kto je na tomto serveri. Takto si suroviny aj podáte.' : 'Čo sem odložíte, to nikto omylom neminie na stavby. Vybrať to môže každý z vás.'}</p><div class="row skl-t">${prep('sk-t', 'dnu', tab === 'dnu', '📥 Odložiť')}${prep('sk-t', 'von', tab === 'von', `📤 Vybrať${spolu ? ` (${spolu})` : ''}`)}</div><div class="row skl-n">${KOLKO.map(n => prep('sk-n', n, kus === n, n ? n + '×' : 'Všetko')).join('')}</div>${L.length ? `<div class="grid skl">${L.map(k => `<button class="item" data-a="sk-i" data-v="${k}"><b>${ITEMS[k][1]}</b><span>${ITEMS[k][0]}</span><em>${Math.floor(Z[k])}</em></button>`).join('')}</div>` : `<p class="note" style="text-align:center">${tab === 'dnu' ? 'V batohu teraz nemáš nič, čo by sa dalo odložiť.' : 'Sklad je zatiaľ prázdny. Niečo doň odlož.'}</p>`}`;
  };
  W.act = async (id, a, v) => {
    if (a === 'sk-t') { tab = v; sfx.tap(); return X.refresh(); } if (a === 'sk-n') { kus = +v; sfx.tap(); return X.refresh(); } if (a !== 'sk-i' || !ITEMS[v] || robi) return; const b = S.builds[id]; if (!b) return; robi = 1;
    try {
      const mam = Math.floor((tab === 'dnu' ? S.store : obsah(b))[v] || 0), n = Math.min(mam, kus || mam); if (n < 1) { sfx.no(); return; } const P = `game/builds/${id}/sk/${v}`;
      if (tab === 'dnu') { if (!await X.spend({ [v]: n })) { sfx.no(); return; } X.net.inc(P, n); X.fly(`📦 +${n} ${ITEMS[v][1]}`); }
      // z jednej kôpky môžu brať viacerí naraz, preto sa najprv odpočíta a až potom pripíše
      else { let ok = false; const h = await X.net.tx(P, q => { ok = Math.floor(+q || 0) >= n; return q === null ? null : ok ? (q - n || null) : undefined; }); if (!h || !ok) { sfx.no(); X.toast('Niekto bol rýchlejší, toľko tam už nie je.'); return; } X.net.inc('game/store/' + v, n); X.fly(`+${n} ${ITEMS[v][1]}`); }
      sfx.pop();
    } finally { robi = 0; X.refresh(); }
  };
  return W;
}
