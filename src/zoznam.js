// Zoznam úloh v hornej lište: čo má hráč načaté a ešte nedokončil, koľko mu chýba a kde to je. Každá časť hry sama povie, čo je v nej rozrobené
// (W.ulohy vracia { i, n, t, p: [koľko, z koľkých], k: [x, z], dar, h: riadok hore }), tu sa to len zoradí a ukáže.
const esc = v => String(v).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
export function createZoznam(X, casti) {
  const { S } = X, W = {}, B = document.querySelector('#bU'), pocet = B.querySelector('u'); let bT = 0, bol = '';
  // najprv odmeny, potom úlohy z tabule, ostatné podľa toho, čo je bližšie
  W.vsetky = () => { const L = casti().flatMap((q, i) => (q.ulohy?.() || []).map(u => ({ ...u, tab: !i }))), d = u => u.k ? Math.hypot(u.k[0] - S.x, u.k[1] - S.z) : 0; return L.sort((a, b) => !!b.dar - !!a.dar || b.tab - a.tab || d(a) - d(b)); };
  const mapa = k => k ? `<button class="btn soft" data-a="kde" data-v="${k[0]},${k[1]}" aria-label="Ukázať na mape">🗺️<small>Na mape</small></button>` : '';
  // jednu úlohu si hráč môže vybrať, tá potom svieti hore, kým ju nedokončí; pamätá si to zariadenie
  const KEY = 'eden-uloha', kluc = u => u.i + u.n; let sl = '', su = null, sT = -1e9; try { sl = localStorage[KEY] || ''; } catch { }
  const vyber = k => { sl = sl === k ? '' : k; sT = -1e9; try { localStorage[KEY] = sl; } catch { } };
  W.rada = skuska => { if (!sl || skuska) return null; const t = performance.now(); if (t - sT > 500) { sT = t; su = W.vsetky().find(u => kluc(u) === sl); if (!su && S.bOk) { if (++chyb > 6) vyber(sl); } else chyb = 0; } return !su ? null : su.h ? su.h() : `${su.i} ${su.n}${su.p ? `: ${su.p[0]}/${su.p[1]}` : ''}`; }; let chyb = 0;
  const karta = u => `<div class="uloha ${u.dar ? 'dar' : 'robi'}"><b>${u.i}</b><div><strong>${u.n}</strong>${u.p ? `<em>${u.p[0]}/${u.p[1]}</em>` : ''}<p>${esc(u.t)}</p>${u.p ? `<i class="pas"><i style="width:${Math.round(Math.min(1, u.p[0] / u.p[1]) * 100)}%"></i></i>` : ''}</div><div class="ub">${mapa(u.k)}<button class="btn ${sl === kluc(u) ? '' : 'soft'}" data-a="sleduj" data-v="${esc(kluc(u))}">📍<small>${sl === kluc(u) ? 'Svieti hore' : 'Ukázať hore'}</small></button></div></div>`;
  W.sheet = () => { const L = W.vsetky(), n = X.ulohy.nova(), nova = n ? `<div class="uloha nova"><b>📌</b><div><strong>Nová úloha</strong><p>Čaká na tabuli na námestí.</p></div>${mapa(n)}</div>` : '';
    X.sheet('📌 Úlohy', L.length ? `<p class="note">Toto máš rozrobené. Na mape má každá úloha značku 📌.</p>${L.map(karta).join('')}${nova}` : `<p>Teraz nemáš rozrobenú žiadnu úlohu.</p>${nova || '<p class="note">Nové úlohy pribúdajú na tabuli na námestí a dávajú ich aj kamaráti na ostrovoch. Na mape ich ukazuje 📌.</p>'}`, (a, v) => { if (a === 'sleduj') { vyber(v); X.sfx.tap(); return X.show(W.sheet); } if (a !== 'kde') return; const [x, z] = v.split(',').map(Number); X.show(() => X.map.sheet({ x, z })); }, 'uls'); };
  W.tick = dt => { if ((bT -= dt) > 0 || S.mode !== 'play') return; bT = 1.2; const L = W.vsetky(), t = L.length ? String(L.length) : '', k = t + (L.some(u => u.dar) ? '!' : ''); if (k === bol) return; bol = k; pocet.textContent = t; B.classList.toggle('dar', k.endsWith('!')); };
  return W;
}
