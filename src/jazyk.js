// Jazyk hry. Zdrojový kód je po slovensky; pri zostavení sa texty zo slovníka (preklad/en.json, de.json) obalia volaním __L / __T.
// Preklad sa načíta pred hrou ako window.__J = {slovenský text: preklad}; bez neho je hra po slovensky.
const J = globalThis.__J || null, KEY = 'bupici-jazyk';
export { __L as poJaz, __S as poSk };
export const JAZYK = globalThis.__jazyk || 'sk', JAZYKY = { sk: 'Slovenčina', en: 'English', de: 'Deutsch' };
export const __L = s => J && J[s] || s;
export const __T = (k, ...a) => __L(k).replace(/\{(\d+)\}/g, (_, i) => `${a[i]}`);
// text, ktorý ide do databázy, je vždy slovenský, aby ho každý videl vo svojom jazyku
let Z = null; export const __S = s => { if (!J) return s; if (!Z) { Z = new Map(); for (const k in J) if (!Z.has(J[k])) Z.set(J[k], k); } return Z.get(s) ?? s; };
// nemecké podstatné mená ostávajú s veľkým písmenom
export const male = s => JAZYK === 'de' ? s : s.toLowerCase();
// prídavné meno pred menom zvieraťa: v nemčine sa skloňuje podľa rodu
const ROD = { Huhn: 'es', Schaf: 'es', Schwein: 'es', Pony: 'es', Capybara: 'es', 'Gummibärchen': 'es', Ziege: 'e', Kuh: 'e', 'Schildkröte': 'e', Turboschnecke: 'e' };
export const prid = (a, n) => JAZYK === 'de' ? a + (ROD[n] || 'er') + ' ' + n : a + ' ' + n.toLowerCase();
export const nastavJazyk = j => { try { if (j === 'sk') localStorage.removeItem(KEY); else localStorage.setItem(KEY, j); } catch { } };
const VLAJKY = {
  sk: '<path fill="#fff" d="M0 0h24v6H0z"/><path fill="#2f63c4" d="M0 6h24v5H0z"/><path fill="#e2403f" d="M0 11h24v5H0z"/><path fill="#e2403f" stroke="#fff" stroke-width="1.1" d="M4 4h7v4.6c0 2.4-1.6 3.6-3.5 4.6C5.6 12.2 4 11 4 8.6z"/><path stroke="#fff" stroke-width="1.1" d="M7.5 5.3v5.6M6 6.9h3M5.5 8.7h4"/>',
  en: '<path fill="#27428f" d="M0 0h24v16H0z"/><path stroke="#fff" stroke-width="3.2" d="M0 0l24 16M24 0L0 16"/><path stroke="#d8343f" stroke-width="1.2" d="M0 0l24 16M24 0L0 16"/><path stroke="#fff" stroke-width="5" d="M12 0v16M0 8h24"/><path stroke="#d8343f" stroke-width="3" d="M12 0v16M0 8h24"/>',
  de: '<path fill="#2b2b2b" d="M0 0h24v5.4H0z"/><path fill="#d9333f" d="M0 5.3h24v5.4H0z"/><path fill="#f7c948" d="M0 10.6h24V16H0z"/>'
};
export const vlajka = j => `<svg class="vl" viewBox="0 0 24 16" aria-hidden="true">${VLAJKY[j]}</svg>`;
export const vyberJazyka = () => Object.keys(JAZYKY).map(j => `<button type="button" data-a="jaz" data-v="${j}" lang="${j}" class="${j === JAZYK ? 'on' : ''}" aria-pressed="${j === JAZYK}">${vlajka(j)}<span>${JAZYKY[j]}</span></button>`).join('');
