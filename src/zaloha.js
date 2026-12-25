// Verejná hra: kópia mojej postavičky, surovín a pokladov ostáva aj v tomto zariadení. Keby sa v databáze stratila, pri ďalšom vstupe sa vráti sama.
// Kópie sú dve (dnešná a z predošlého dňa hrania) a patria len k jednému číslu hráča. Zmazanie postavičky zmaže aj ich.
const KEY = 'bupici-zaloha', DNI = [KEY, KEY + '-predtym']; let nie = false;
const citaj = k => { try { return JSON.parse(localStorage[k]); } catch { return null; } }, den = t => new Date(t).toDateString();
export const zalohuj = (u, p, s, t = Date.now()) => {
  if (nie || !p?.name) return false; const stara = citaj(KEY);
  try { if (stara && (stara.u !== u || den(stara.t) !== den(t))) localStorage[DNI[1]] = JSON.stringify(stara); localStorage[KEY] = JSON.stringify({ u, t, p, s: s || {} }); return true; } catch { return false; }
};
export const zabudni = (ano = true) => { nie = ano; if (ano) try { for (const k of DNI) delete localStorage[k]; } catch { } };
// pred vstupom do hry: keď databáza o mne nič nevie a zariadenie áno, pošli jej kópiu
export const obnov = net => new Promise(ok => {
  let off, hotovo = false, pisem = false; const von = v => { if (hotovo) return; hotovo = true; clearTimeout(cas); queueMicrotask(() => off?.()); ok(v); }, cas = setTimeout(von, 8000, false), k = DNI.map(citaj).find(z => z?.u === net.uid && z.p?.name);
  if (!k) return von(false); off = net.on('u/' + net.uid, async v => { if (hotovo || pisem) return; if (v?.p?.name) return von(false); pisem = true; const { p, s } = k; try { await (net.write || net.set)('u/' + net.uid, { p: { ...p, ...v?.p }, store: { ...s, ...v?.store } }); von(true); } catch (e) { console.warn('záloha', e.message); try { localStorage[DNI[1]] = JSON.stringify(k); } catch { } von(false); } }, () => von(false));
});
