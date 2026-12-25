// Vlastné servery verejnej hry: štvormiestny kód, najviac dva na hráča (stráži to aj databáza, viď pravidla.mjs), zoznam mojich a navštívených.
import { vhodne, uprav } from './slova.js';
export const ZN = 'BCDFGHJKMNPQRSTVWXZ23456789', MIEST_SRV = 1000, DEN = 864e5, TICHO = 90, KONIEC = 100; // bez samohlások, O, 0, I a 1: nič sa nepomýli a z kódu nevznikne slovo
export const MENA = [['🦔', 'Ježkova lúka'], ['🐝', 'Medová dolina'], ['🌈', 'Dúhový kopec'], ['🍓', 'Jahodový sad'], ['🐸', 'Žabia zátoka'], ['🦉', 'Soví háj'], ['🍄', 'Hríbikový les'], ['🐚', 'Mušľová pláž'], ['⭐', 'Hviezdna čistina'], ['🥕', 'Mrkvové pole'], ['🦋', 'Motýlia záhrada'], ['🐿️', 'Veveričkovo'], ['🍯', 'Medníkovo'], ['🐢', 'Korytnačí ostrov'], ['🎈', 'Balónikovo'], ['🫧', 'Bublinkovo']];
export const jeKod = k => typeof k === 'string' && k.length === 4 && [...k].every(c => ZN.includes(c)), kod = t => [...String(t || '').toUpperCase()].filter(c => ZN.includes(c)).join('').slice(0, 4), meno = n => { const [, i, t] = typeof n === 'string' && n.match(/^(\d\d?):(.+)$/) || [], M = MENA[(+(i ?? n) || 0) % MENA.length] || MENA[0]; return t && vhodne(t) ? [M[0], t] : M; };
// názov servera do databázy: číslo zo zoznamu, alebo vlastný ako „číslo obrázka:text“; null, keď sa nehodí
export const cistyNazov = t => uprav(t), nazov = (i, t) => { const q = uprav(t); return !q || q === MENA[i][1] ? i : vhodne(q) ? `${i}:${q}` : null; };
const KEY = 'bupici-kody', nahoda = () => { let k; do k = Array.from({ length: 4 }, () => ZN[Math.random() * ZN.length | 0]).join(''); while (/[A-Z]{3}/.test(k)); return k; };
export const bol = () => { try { return JSON.parse(localStorage[KEY] || '[]').filter(jeKod); } catch { return []; } }, pamataj = (k, prec) => { try { localStorage[KEY] = JSON.stringify([...(prec ? [] : [k]), ...bol().filter(q => q !== k)].slice(0, 6)); } catch { } };
// spoločné servery 1 až 3, na ktorých toto zariadenie už hralo (nováčikom sa neponúkajú)
export const spolocne = z => { const jeS = q => /^[123]$/.test(q); let L = []; try { L = JSON.parse(localStorage[KEY + '-spol'] || '[]').filter(jeS); if (jeS(z) && !L.includes(z)) localStorage[KEY + '-spol'] = JSON.stringify(L = [z, ...L]); } catch { } return L; };
// jedno prečítanie z databázy; undefined, keď sa na to nesmie pozerať
export const raz = (net, p) => new Promise(ok => { let off, hot = 0; const von = v => { if (hot++) return; setTimeout(() => off?.()); ok(v); }; off = net.on(p, v => von(v ?? null), () => von(undefined)); });
// môj zoznam: ktoré z mojich serverov ešte platia
export const moje = async net => { const V = await raz(net, 'vlast/' + net.uid) || {}, L = []; for (const i in V) { const K = V[i]?.k && await raz(net, 'kod/' + V[i].k); if (K && K.t === V[i].t && (await raz(net, `mie/${K.m}/t`)) === K.t) L.push({ k: V[i].k, i, ...K }); } return L; };
// po 90 dňoch bez hrania hra upozorňuje, po 100 sa server zmaže. Zmazať ho smie ktokoľvek, zvyčajne to spraví stráženie (straz/uprac.mjs).
export const dniDoKonca = (p, now) => p && p < now - TICHO * DEN ? Math.max(1, Math.ceil((p - now) / DEN) + KONIEC) : 0;
export async function uprac({ citaj, zapis, now }) {
  const M = await citaj('mie') || {}; let n = 0;
  for (const m in M) if (M[m] && M[m].p < now - KONIEC * DEN) { const k = await citaj('taj/' + m); if (!k) continue; const s = await citaj('kod/' + k); await zapis({ ['mie/' + m]: null, ['taj/' + m]: null, ['kod/' + k]: null, ['srv/' + k]: null, ...(s ? { [`vlast/${s.u}/${s.i}`]: null } : {}) }); n++; }
  return n;
}
export const kolko = async net => Math.min(9, +(await raz(net, 'lim/' + net.uid)) || 2);
export async function zaloz(net, n) {
  const uid = net.uid, V = await raz(net, 'vlast/' + uid) || {}, lim = await kolko(net);
  await uprac({ citaj: p => raz(net, p), zapis: net.multi, now: net.now() }).catch(() => { });
  for (let kolo = 0; kolo < 6; kolo++) {
    const M = await raz(net, 'mie') || {}, t = Math.round(net.now()), i = Array.from({ length: lim }, (_, q) => String(q)).find(q => !V[q] || M[V[q].m]?.t !== V[q].t); if (i === undefined) return { chyba: 'limit', lim };
    const F = []; for (let m = 0; m < MIEST_SRV; m++) if (!M[m]) F.push(m); if (!F.length) return { chyba: 'plno' };
    const m = String(F[Math.random() * F.length | 0]), k = nahoda(); if (await raz(net, 'kod/' + k)) continue;
    try { await net.multi({ ['mie/' + m]: { t, p: t, i }, ['taj/' + m]: k, [`vlast/${uid}/${i}`]: { k, t, m }, ['kod/' + k]: { u: uid, t, m, i, n } }); return { k }; } catch { }
  }
  return { chyba: 'siet' };
}
export const premenuj = (net, k, n) => (net.write || net.set)(`kod/${k}/n`, n);
export const zrus = (net, s) => net.multi({ ['mie/' + s.m]: null, ['taj/' + s.m]: null, [`vlast/${net.uid}/${s.i}`]: null, ['kod/' + s.k]: null, ['srv/' + s.k]: null });
export const odkaz = k => `${location.origin}${location.pathname}?k=${k}`;
// pozvánka pre kamaráta: odkaz ho po prihlásení vezme rovno na server, kód je pre toho, kto sedí vedľa
const zdielaj = () => !!navigator.share && matchMedia('(pointer:coarse)').matches, text = (k, m) => `Poď sa so mnou hrať do Bupíkov! Server ${m}, kód ${k}.`;
export async function posli(k, m, toast, kopia) { const url = odkaz(k), t = text(k, m); if (!kopia && zdielaj()) return navigator.share({ title: 'Bupíci', text: t, url }).catch(() => { }); try { await navigator.clipboard.writeText(`${t}\n${url}`); toast('Pozvánka je skopírovaná. Vlož ju kamarátovi do správy 💌'); } catch { toast(`Povedz kamarátom kód ${k} 🙂`); } }
// d je meno atribútu, na ktorý počúva okno: „p“ v úvode, „a“ v hre
export const pozvanka = (k, m, d) => { const t = encodeURIComponent(`${text(k, m)}\n${odkaz(k)}`), B = (a, n, c = '') => `<button class="btn ${c}" data-${d}="${a}" data-k="${k}" data-m="${m}">${n}</button>`; return `<p class="pt">Pošli kamarátovi odkaz, dovedie ho rovno na tento server.</p><div class="row poz">${zdielaj() ? B('posli', '💌 Poslať pozvánku') + B('kopia', '📋 Kopírovať odkaz', 'soft') : `${B('kopia', '📋 Kopírovať pozvánku')}<a class="btn soft" href="https://wa.me/?text=${t}" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a><a class="btn soft" href="mailto:?subject=${encodeURIComponent('Bupíci: pozvánka')}&body=${t}">✉️ Mail</a>`}</div><div class="vedla"><p class="pt">Sedí vedľa teba? Povedz mu kód:</p><div class="kody vel">${[...k].map(c => `<b>${c}</b>`).join('')}</div></div>`; };
// klávesnica na kód: na mobile sa neotvára systémová, na počítači sa dá aj písať
export const klavesy = () => `<div class="kody" aria-label="Kód servera">${'<b></b>'.repeat(4)}</div><div class="znaky">${[...ZN].map(c => `<button data-c="${c}">${c}</button>`).join('')}<button data-c="<" aria-label="Zmazať">⌫</button></div>`;
export const PLNO = { plno: 'Práve je založených priveľa serverov. Skús to o pár dní, alebo sa pridaj ku kamarátovi 🙂', siet: 'Nepodarilo sa, skontroluj internet a skús to znova.' };
