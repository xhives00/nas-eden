// Verejná verzia hry: hrá sa bez účtu, svet je spoločný, suroviny a poklady má každý vlastné.
// V databáze: u/<hráč>/{p, store} vidí len hráč sám, srv/<1..3>/… je spoločný svet, stat/ sú súčty bez údajov o ľuďoch, cfg/ je vypínač.
import { meno, veta } from './mena.js'; import { zalohuj, zabudni, obnov } from './zaloha.js';
export const VEREJNA = typeof __VEREJNA__ !== 'undefined' && __VEREJNA__, MIEST = 10, STAVIEB = 30, SPOLU = 140;
const HOD = 36e5, KEY = 'bupici-server', VIDNO = ['name', 'animal', 'color', 'hat', 'buddy', 'wear', 'sobt'], ZLE = /[<>&"'`\\]/;
export const SRVV = { 1: ['🌷', 'Tulipán'], 2: ['🌻', 'Slnečnica'], 3: ['🍀', 'Štvorlístok'] };
// všetko, čo prišlo od cudzích hráčov, prejde sitom: mená, vety a nápisy len zo zoznamov, žiadne značky a cudzie kľúče
export const sito = (v, napisy, k = '') => { if (typeof v === 'string') return k === 'name' || k === 'by' ? meno(v) : k === 'txt' ? napisy.includes(v) ? v : '🌷' : k === 'e' ? veta(v) : ZLE.test(v) || v.length > 60 ? '' : v; if (Array.isArray(v)) return v.map(q => sito(q, napisy, k)); if (v && typeof v === 'object') { const o = {}; for (const q in v) if (!ZLE.test(q) && q !== '__proto__') o[q] = sito(v[q], napisy, q); return o; } return v; };
export function verejne(net, z, napisy, { stop, full }) {
  const uid = net.uid, W = 'srv/' + z + '/', P = 'game/players/' + uid, map = p => p === 'game/store' || p.startsWith('game/store/') ? `u/${uid}${p.slice(4)}` : p === P || p.startsWith(P + '/') ? `u/${uid}/p${p.slice(P.length)}` : p.replace(/^game\//, W), q = { ...net, raw: net, verejna: true }; let slot = -1, moje = null, pub = null, vid = '', tep = 0, hrame = false, ziva = true;
  for (const k of ['set', 'write', 'update', 'inc', 'tx', 'forget']) if (net[k]) q[k] = (p, ...a) => { const c = map(p); return !ziva && c.startsWith(W + 'pos/') ? Promise.resolve() : net[k](c, ...a); }; q.gone = (p, back) => net.gone(map(p), back);
  // z cudzieho záznamu vidno len meno a vzhľad, z môjho všetko
  const ukaz = () => { if (slot < 0 || !hrame || !moje?.name) return; const o = {}; for (const k of VIDNO) if (moje[k] !== undefined) o[k] = moje[k]; const j = JSON.stringify(o); if (j === vid) return; vid = j; net.set(W + 'pub/' + uid, o); };
  q.on = (p, f, no) => { if (p !== 'game/players') return net.on(map(p), v => f(p === 'game/store' ? v : sito(v, napisy)), no); let a = 0, b = 0; const von = () => a && b && f({ ...pub, ...(moje ? { [uid]: moje } : {}) }); net.on(`u/${uid}/p`, v => { moje = v; a = 1; ukaz(); von(); }); net.on(W + 'pub', v => { pub = sito(v || {}, napisy); delete pub[uid]; b = 1; von(); }); };
  // kópia postavičky v zariadení: raz za minútu a pri odchode
  let sklad = null, zal = 0; net.on(`u/${uid}/store`, v => sklad = v); q.zabudni = zabudni; const odloz = () => zalohuj(uid, moje, sklad, net.now()); addEventListener('pagehide', odloz);
  // miesto na serveri: je ich desať, bez miesta pravidlá databázy nepustia žiadny zápis do sveta
  const vezmi = async n => { let ok = false; const t = net.now(); return await net.tx(`${W}slot/${n}`, s => { ok = !s || s.u === uid || s.t < t - 9e4; return ok ? { u: uid, t } : undefined; }) && ok; };
  q.sadni = async () => { for (let i = 0; i < MIEST; i++) { const n = slot >= 0 ? (slot + i) % MIEST : i; if (await vezmi(n)) { slot = n; await net.set(W + 'in/' + uid, String(n)); return true; } } slot = -1; return false; };
  // po výpadku internetu: miesto zaber znova (moje mohol medzitým dostať niekto iný), dovtedy sa poloha neposiela
  const drz = () => net.gone(`${W}slot/${slot}`, znova), znova = async () => { if (!hrame) return; ziva = false; const st = slot; if (!await q.sadni()) return full(); if (st !== slot) net.forget(`${W}slot/${st}`); drz(); ziva = true; vid = ''; ukaz(); q.spat?.(); }, zije = async () => { if (slot >= 0 && ziva && !await vezmi(slot).catch(() => true)) znova(); };
  net.on('.info/connected', v => { if (v === false && hrame) ziva = false; });
  q.hraj = async () => { if (!await q.sadni()) return false; hrame = true; ziva = true; drz(); net.gone(W + 'in/' + uid); net.gone(W + 'pub/' + uid); clearInterval(tep); tep = setInterval(zije, 3e4); clearInterval(zal); zal = setInterval(odloz, 6e4); ukaz(); return true; };
  addEventListener('visibilitychange', () => { if (document.hidden) odloz(); else if (hrame) zije(); });
  // stavby: každý hráč má najviac 30 čísel, takže nikto nezastavia celú záhradu
  q.moja = id => id.startsWith(uid + '_'); q.bid = B => { if (Object.keys(B).length >= SPOLU) return ['Záhrada je plná stavieb. Skús iný server 🌻']; for (let i = 0; i < STAVIEB; i++) if (!B[uid + '_' + i]) return [null, uid + '_' + i]; return [`Máš už ${STAVIEB} stavieb. Najprv nejakú svoju zbúraj 🙂`]; };
  // opustené stavby po troch dňoch zmiznú (keď je plno, skôr); moje sa pri každej návšteve obnovia
  q.uprac = B => { const t = net.now(), L = Object.entries(B), stare = L.filter(([id, b]) => !q.moja(id) && (b.u || 0) < t - 72 * HOD); for (const [id, b] of L) if (q.moja(id) && (b.u || 0) < t - 6 * HOD) net.set(`${W}builds/${id}/u`, t); let n = L.length - stare.length - 110; const viac = n > 0 ? L.filter(([id, b]) => !q.moja(id) && b.u > t - 72 * HOD && b.u < t - 12 * HOD).sort((a, b) => a[1].u - b[1].u).slice(0, n) : []; for (const [id] of [...stare, ...viac].slice(0, 40)) net.set(`${W}builds/${id}`, null); };
  q.dotkni = (id, b) => { const t = net.now(); if ((b.u || 0) < t - 6 * HOD) net.set(`${W}builds/${id}/u`, t); };
  // súčty za deň, bez toho, kto to bol
  const den = () => new Date(net.now()).toISOString().slice(0, 10).replaceAll('-', ''); q.plus = k => net.inc(`stat/d/${den()}/${k}`, 1);
  q.meraj = nov => { q.plus('n'); q.plus('h' + new Date(net.now()).getUTCHours()); q.plus(matchMedia('(pointer:coarse)').matches ? 'mob' : 'pc'); if (nov) q.plus('u'); setInterval(() => { if (!document.hidden) q.plus('t'); }, 3e5); };
  net.on('cfg', c => { if (c?.on === false) stop(typeof c.msg === 'string' && !ZLE.test(c.msg) ? c.msg.slice(0, 160) : ''); }); return q;
}
// výber servera: vidno len to, koľko je kde hráčov
export function vyber(net, { box, pic, esc, tap, start }) {
  let s; try { s = sessionStorage[KEY]; delete sessionStorage[KEY]; } catch { } const url = location.search.match(/[?&]z=([123])/)?.[1]; let last; try { last = localStorage[KEY]; } catch { }
  return new Promise(ok => {
    const kopia = obnov(net), N = {}, off = []; let ja = null, zam = 0; const pocet = z => N[z] ? Object.values(N[z]).filter(q => q?.t > net.now() - 9e4).length : -1;
    let bolo = ''; const draw = () => { const h = Object.entries(SRVV).map(([z, [i, n]]) => { const k = pocet(z); return `<button data-z="${z}" class="${last === z ? 'on' : ''}" ${k >= MIEST ? 'disabled' : ''}><strong>${i} ${n}</strong><span class="me">${k >= MIEST ? '🔒 <b>Plno, skús iný</b>' : k > 0 ? `🟢 <b>${k === 1 ? 'hrá 1 hráč' : k < 5 ? `hrajú ${k} hráči` : `hrá ${k} hráčov`}</b>` : '<b>Buď tu prvý!</b>'}</span><small>najviac ${MIEST} hráčov</small></button>`; }).join(''); if (h !== bolo) box.querySelector('.two').innerHTML = bolo = h; box.querySelector('#ja').innerHTML = ja?.name ? `${pic('a', ja.animal, '🐾')} <b>${esc(ja.name)}</b>` : ''; };
    const chod = async z => { if (zam) return; zam = 1; tap?.(); await kopia; const n = start(z); if (!await n.hraj()) { zam = 0; const m = box.querySelector('#ja'); m.textContent = 'Tento server je práve plný, skús iný 🙂'; return; } off.forEach(f => f?.()); clearInterval(iv); try { localStorage[KEY] = z; } catch { } box.onclick = null; box.style.display = 'none'; ok([z, n]); };
    for (const z in SRVV) off.push(net.on(`srv/${z}/slot`, v => { N[z] = v || {}; if (!zam) draw(); })); off.push(net.on(`u/${net.uid}/p`, v => { ja = v; if (!zam) draw(); })); const iv = setInterval(() => zam || draw(), 5000); if (url || SRVV[s]) return void chod(url || s); draw(); box.style.display = 'flex'; box.onclick = e => { const z = e.target.closest('[data-z]'); if (z && !z.disabled) chod(z.dataset.z); };
  });
}
export const ostan = z => { try { sessionStorage[KEY] = z; } catch { } };
