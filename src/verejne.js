// Verejná verzia hry: hrá sa bez účtu, svet je spoločný, suroviny a poklady má každý vlastné.
// V databáze: u/<hráč>/{p, store} vidí len hráč sám, srv/<1..3>/… je spoločný svet, stat/ sú súčty bez údajov o ľuďoch, cfg/ je vypínač.
import { meno, veta, zobraz, kanon } from './mena.js'; import { JAZYK, poJaz, poSk } from './jazyk.js'; import { zalohuj, zabudni, obnov } from './zaloha.js'; import { CONFIG } from './config.js';
import * as K from './kody.js';
export const VEREJNA = typeof __VEREJNA__ !== 'undefined' && __VEREJNA__, MIEST = 10, STAVIEB = 30, SPOLU = 140, KAMOSI = 60;
const KODY = CONFIG?.kody !== false, HOD = 36e5, KEY = 'bupici-server', VIDNO = ['name', 'animal', 'color', 'hat', 'buddy', 'wear', 'sobt'], ZLE = /[<>&"'`\\]/;
export const SRVV = { 1: ['🌷', 'Tulipán'], 2: ['🌻', 'Slnečnica'], 3: ['🍀', 'Štvorlístok'] };
// všetko, čo prišlo od cudzích hráčov, prejde sitom: mená, vety a nápisy len zo zoznamov, žiadne značky a cudzie kľúče
export const sito = (v, napisy, k = '') => { if (typeof v === 'string') return k === 'name' || k === 'by' ? zobraz(meno(v)) : k === 'txt' ? napisy.includes(poJaz(v)) ? poJaz(v) : '🌷' : k === 'e' ? poJaz(veta(v)) : ZLE.test(v) || v.length > 60 ? '' : v; if (Array.isArray(v)) return v.map(q => sito(q, napisy, k)); if (v && typeof v === 'object') { const o = {}; for (const q in v) if (!ZLE.test(q) && q !== '__proto__') o[q] = sito(v[q], napisy, q); return o; } return v; };
// opačný smer: do databázy idú mená, vety a nápisy vždy po slovensky
const naspat = (v, k = '') => typeof v === 'string' ? k === 'name' || k === 'by' ? kanon(v) : k === 'txt' || k === 'e' ? poSk(v) : v : Array.isArray(v) ? v.map(q => naspat(q, k)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([q, w]) => [q, naspat(w, q)])) : v;
export function verejne(net, z, napisy, { stop, full, von, info }) {
  const uid = net.uid, sukr = !!info, MOJICH = sukr ? KAMOSI : STAVIEB, W = 'srv/' + z + '/', P = 'game/players/' + uid, map = p => p === 'game/store' || p.startsWith('game/store/') ? `u/${uid}${p.slice(4)}` : p === P || p.startsWith(P + '/') ? `u/${uid}/p${p.slice(P.length)}` : p.replace(/^game\//, W), q = { ...net, raw: net, verejna: true }; let slot = -1, moje = null, pub = null, vid = '', tep = 0, hrame = false, ziva = true;
  for (const k of ['set', 'write', 'update', 'inc', 'tx', 'forget']) if (net[k]) q[k] = (p, ...a) => { const c = map(p); if (JAZYK !== 'sk' && a.length) a[0] = typeof a[0] === 'function' ? (f => v => naspat(f(v)))(a[0]) : naspat(a[0], p.slice(p.lastIndexOf('/') + 1)); return !ziva && c.startsWith(W + 'pos/') ? Promise.resolve() : net[k](c, ...a); }; q.gone = (p, back) => net.gone(map(p), back);
  // z cudzieho záznamu vidno len meno a vzhľad, z môjho všetko
  const ukaz = () => { if (slot < 0 || !hrame || !moje?.name) return; const o = {}; for (const k of VIDNO) if (moje[k] !== undefined) o[k] = moje[k]; const j = JSON.stringify(o); if (j === vid) return; vid = j; net.set(W + 'pub/' + uid, o); };
  q.on = (p, f, no) => { if (p !== 'game/players') return net.on(map(p), v => f(p === 'game/store' ? v : sito(v, napisy)), no); let a = 0, b = 0; const von = () => a && b && f({ ...pub, ...(moje ? { [uid]: { ...moje, name: zobraz(moje.name) } } : {}) }); net.on(`u/${uid}/p`, v => { moje = v; a = 1; ukaz(); von(); }); net.on(W + 'pub', v => { pub = sito(v || {}, napisy); delete pub[uid]; b = 1; von(); }); };
  // kópia postavičky v zariadení: raz za minútu a pri odchode
  let sklad = null, zal = 0; net.on(`u/${uid}/store`, v => sklad = v); q.zabudni = zabudni; const odloz = () => zalohuj(uid, moje, sklad, net.now()); addEventListener('pagehide', odloz);
  // miesto na serveri: je ich desať, bez miesta pravidlá databázy nepustia žiadny zápis do sveta
  const vezmi = async n => { let ok = false; const t = net.now(); return await net.tx(`${W}slot/${n}`, s => { ok = !s || s.u === uid || s.t < t - 9e4; return ok ? { u: uid, t } : undefined; }) && ok; };
  q.sadni = async () => { for (let i = 0; i < MIEST; i++) { const n = slot >= 0 ? (slot + i) % MIEST : i; if (await vezmi(n)) { slot = n; await net.set(W + 'in/' + uid, String(n)); return true; } } slot = -1; return false; };
  // po výpadku internetu: miesto zaber znova (moje mohol medzitým dostať niekto iný), dovtedy sa poloha neposiela
  const drz = () => net.gone(`${W}slot/${slot}`, znova), znova = async () => { if (!hrame) return; ziva = false; const st = slot; if (!await q.sadni()) return full(); if (st !== slot) net.forget(`${W}slot/${st}`); drz(); ziva = true; vid = ''; ukaz(); q.spat?.(); }, zije = async () => { if (slot >= 0 && ziva && !await vezmi(slot).catch(() => true)) znova(); };
  net.on('.info/connected', v => { if (v === false && hrame) ziva = false; });
  q.hraj = async () => { if (!await q.sadni()) return false; hrame = true; if (sukr) strez(); ziva = true; drz(); net.gone(W + 'in/' + uid); net.gone(W + 'pub/' + uid); clearInterval(tep); tep = setInterval(zije, 3e4); clearInterval(zal); zal = setInterval(odloz, 6e4); ukaz(); return true; };
  addEventListener('visibilitychange', () => { if (document.hidden) odloz(); else if (hrame) zije(); });
  // vlastný server: kto ho založil, smie zbúrať hocičo, poslať niekoho preč a celý server zrušiť. Kým sa na ňom hrá, jeho miesto neprepadne.
  q.kod = sukr ? z : ''; q.majitel = sukr && info.u === uid; q.smie = id => q.majitel || q.moja(id); let N = {};
  const konci = t => { hrame = ziva = false; clearInterval(tep); von(t); }, strez = () => { K.pamataj(z); net.on('kod/' + z, k => { if (!k) { K.pamataj(z, 1); konci('Tento server už majiteľ zrušil. Vyber si iný 🙂'); } }); if (!q.majitel) net.on(`srv/${z}/von/${uid}`, v => v && konci('Majiteľ tu teraz hrá bez teba. Vyber si iný server 🙂')); net.on(W + 'slot', v => N = v || {}); K.raz(net, `mie/${info.m}/p`).then(p => { if (p && p < net.now() - 12 * HOD) net.set(`mie/${info.m}/p`, Math.round(net.now())); }); };
  q.vyhod = u => { const o = { ['von/' + u]: true }; for (const n in N) if (N[n]?.u === u) o['slot/' + n] = null; net.update('srv/' + z, o); }; q.zrus = () => K.zrus(net, { k: z, ...info });
  if (net.zmaz && KODY) q.zmaz = async () => { for (const s of await K.moje(net)) await K.zrus(net, s).catch(() => { }); return net.zmaz(); };
  // schovaná karta po piatich minútach pustí spojenie, naraz ich môže byť len sto
  let spanok = 0; addEventListener('visibilitychange', () => { clearTimeout(spanok); if (document.hidden) spanok = setTimeout(() => net.spi?.(true), 3e5); else net.spi?.(false); });
  // stavby: každý hráč má najviac 30 čísel (na vlastnom serveri 60), takže nikto nezastavia celú záhradu
  q.moja = id => id.startsWith(uid + '_'); q.bid = B => { if (Object.keys(B).length >= SPOLU) return ['Záhrada je plná stavieb. Skús iný server 🌻']; for (let i = 0; i < MOJICH; i++) if (!B[uid + '_' + i]) return [null, uid + '_' + i]; return [`Máš už ${MOJICH} stavieb. Najprv nejakú svoju zbúraj 🙂`]; };
  // opustené stavby po troch dňoch zmiznú (keď je plno, skôr); moje sa pri každej návšteve obnovia
  q.uprac = B => { if (sukr) return; const t = net.now(), L = Object.entries(B), stare = L.filter(([id, b]) => !q.moja(id) && (b.u || 0) < t - 72 * HOD); for (const [id, b] of L) if (q.moja(id) && (b.u || 0) < t - 6 * HOD) net.set(`${W}builds/${id}/u`, t); let n = L.length - stare.length - 110; const viac = n > 0 ? L.filter(([id, b]) => !q.moja(id) && b.u > t - 72 * HOD && b.u < t - 12 * HOD).sort((a, b) => a[1].u - b[1].u).slice(0, n) : []; for (const [id] of [...stare, ...viac].slice(0, 40)) net.set(`${W}builds/${id}`, null); };
  q.dotkni = (id, b) => { const t = net.now(); if ((b.u || 0) < t - 6 * HOD) net.set(`${W}builds/${id}/u`, t); };
  // súčty za deň, bez toho, kto to bol
  const den = () => new Date(net.now()).toISOString().slice(0, 10).replaceAll('-', ''); q.plus = k => net.inc(`stat/d/${den()}/${k}`, 1);
  q.meraj = nov => { q.plus('n'); q.plus('h' + new Date(net.now()).getUTCHours()); q.plus(matchMedia('(pointer:coarse)').matches ? 'mob' : 'pc'); if (nov) q.plus('u'); setInterval(() => { if (!document.hidden) q.plus('t'); }, 3e5); };
  net.on('cfg', c => { if (c?.on === false) stop(typeof c.msg === 'string' && !ZLE.test(c.msg) ? c.msg.slice(0, 160) : ''); }); return q;
}
// úvod: posledný server, kód od kamaráta, založiť vlastný (kým ich nie je plný počet) a pod tým ostatné moje. Tri spoločné servery vidí už len ten, kto na nich hral.
export function vyber(net, { box, pic, esc, tap, start, toast }) {
  let s; try { s = sessionStorage[KEY]; delete sessionStorage[KEY]; } catch { } const url = location.search.match(/[?&]z=([123])/)?.[1], uk = KODY && K.kod(location.search.match(/[?&]k=([^&]+)/)?.[1]); let last; try { last = localStorage[KEY]; } catch { } const spol = K.spolocne(last);
  return new Promise(ok => {
    const $ = q => box.querySelector(q), kopia = obnov(net), N = {}, S = {}, off = []; let ja = null, zam = 0, pan = '', pis = '', nove = Math.random() * K.MENA.length | 0, bolo = '', bolo2 = '', lim = 2, spr = '', sprT = 0; const pocet = z => N[z] ? Object.values(N[z]).filter(q => q?.t > net.now() - 9e4).length : -1;
    $('.two').insertAdjacentHTML('afterend', '<div class="moje"></div><div class="pan"></div>');
    const draw = () => {
      const kto = k => k >= MIEST ? '🔒 <b>Plno, skús neskôr</b>' : k > 0 ? `🟢 <b>${k === 1 ? 'hrá 1 hráč' : k < 5 ? `hrajú ${k} hráči` : `hrá ${k} hráčov`}</b>` : `<b>${KODY ? 'Hrať' : 'Buď tu prvý!'}</b>`; let h = '', m = '';
      if (!KODY) h = Object.entries(SRVV).filter(([z]) => z.length === 1).map(([z, [i, n]]) => { const k = pocet(z); return `<button data-z="${z}" class="${last === z ? 'on' : ''}" ${k >= MIEST ? 'disabled' : ''}><strong>${i} ${n}</strong><span class="me">${kto(k)}</span><small>najviac ${MIEST} hráčov</small></button>`; }).join('');
      else {
        const L = [...Object.values(S), ...spol.map(k => ({ k, info: 1, sp: SRVV[k] }))].sort((a, b) => (b.k === last) - (a.k === last) || !!b.moj - !!a.moj), [q, ...z] = L, m0 = q => q.info ? (q.sp || K.meno(q.n)).join(' ') : '…', mam = Object.values(S).filter(q => q.moj).length, d = q => (q.dni ? ` · ⏳ ${q.dni} d` : '');
        if (q) h = `<button data-z="${q.k}" class="hl on" ${pocet(q.k) >= MIEST ? 'disabled' : ''}><small>${q.k === last || q.sp ? '▶️ Posledný server' : q.moj ? '👑 Tvoj server' : '🔑 Server od kamaráta'}</small><strong>${m0(q)}</strong><span class="me">${kto(pocet(q.k))}</span><small>${q.sp ? 'spoločný' : `🔑 ${q.k}${d(q)}`}</small></button>`;
        h += `<button data-p="kod" class="akc"><strong>🔑 Zadať kód</strong><span class="me"><b>Od kamaráta</b></span><small>štyri znaky</small></button>` + (mam < lim ? `<button data-p="novy" class="akc"><strong>➕ Založiť server</strong><span class="me"><b>${mam ? 'Ešte jeden' : 'Len pre kamarátov'}</b></span><small>${mam ? `máš ${mam} z ${lim}` : 'dostaneš svoj kód'}</small></button>` : `<button data-p="limit" class="akc plny"><strong>👑 Tvoje servery</strong><span class="me"><b>${mam} z ${lim}</b></span><small>viac sa už nedá</small></button>`);
        m = z.slice(0, 5).map(q => { const k = pocet(q.k); return `<button data-z="${q.k}" ${k >= MIEST ? 'disabled' : ''}><strong>${m0(q)}</strong><small>${q.moj ? '👑 ' : ''}${q.sp ? 'spoločný' : q.k}${k > 0 ? ` · 🟢 ${k}` : d(q)}</small></button>`; }).join('');
      }
      if (h !== bolo) $('.two').innerHTML = bolo = h; if (m !== bolo2) $('.moje').innerHTML = bolo2 = m;
      if (spr && Date.now() < sprT) $('#ja').textContent = spr; else $('#ja').innerHTML = ja?.name ? `${pic('a', ja.animal, '🐾')} <b>${esc(zobraz(ja.name))}</b>` : '';
    };
    const oznam = t => { spr = t; sprT = Date.now() + (t[0] === '⏳' ? 6e5 : 9000); $('#ja').textContent = t; }, ukaz = (p, x = '') => {
      pan = p; box.classList.toggle('vpan', !!p); const P = $('.pan'), spat = '<button class="btn soft" data-p="">Späť</button>'; if (!p) { P.innerHTML = ''; return draw(); }
      if (p === 'kod') { pis = ''; P.innerHTML = `<p class="pt">${x || 'Zadaj kód od kamaráta'}</p>${K.klavesy()}${spat}`; }
      if (p === 'novy') { const [i, n] = K.meno(nove); P.innerHTML = `<p class="pt">Hrať sa tu bude len ten, komu dáš kód.</p><div class="mm"><b>${i} ${n}</b><button class="btn soft" data-p="ine" aria-label="Iné meno">🎲</button></div>${x ? `<p class="pt">${x}</p>` : ''}<div class="row"><button class="btn" data-p="zaloz">➕ Založiť</button>${spat}</div>`; }
      if (p === 'limit') P.innerHTML = `<p class="pt">Vlastných serverov máš už ${x} a viac sa zatiaľ nedá. Ak niektorý nechceš, vojdi naň a v ⚙️ nastaveniach ho zruš.</p><div class="row">${CONFIG?.mail ? `<a class="btn" href="mailto:${CONFIG?.mail}?subject=${encodeURIComponent('Bupíci: prosím o viac serverov')}&body=${encodeURIComponent(`Prosím o povolenie na viac serverov.\nMoje číslo hráča: ${net.uid}\nNa čo ich potrebujem: `)}">✉️ Požiadať o viac</a>` : ''}${spat}</div>`;
      if (p === 'hotovo') { const [i, n] = K.meno(nove); P.innerHTML = `<p class="pt">Hotovo! Povedz kamarátom kód servera ${i} ${n}:</p><div class="kody vel">${[...x].map(c => `<b>${c}</b>`).join('')}</div><div class="row"><button class="btn" data-z="${x}">▶️ Hrať</button><button class="btn soft" data-p="posli" data-k="${x}">💌 Poslať kamarátom</button></div>`; }
    };
    const pridaj = (k, moj) => { if (S[k]) return void (S[k].moj ||= moj); const q = S[k] = { k, moj, n: 0 }; const prec = () => { if (S[k] === q) { delete S[k]; K.pamataj(k, 1); if (!zam) draw(); } }; off.push(net.on('kod/' + k, v => { if (!v) return prec(); q.n = v.n; if (!q.info) K.raz(net, `mie/${v.m}/p`).then(p => { q.dni = K.dniDoKonca(p, net.now()); if (q.dni) oznam(`⏳ ${K.meno(q.n).join(' ')} (${k}) sa zmaže o ${q.dni === 1 ? '1 deň' : q.dni < 5 ? q.dni + ' dni' : q.dni + ' dní'}. Zachrániš ho tým, že naň vojdeš.`); if (!zam && !pan) draw(); }); q.info = v; if (!zam && !pan) draw(); }, prec), net.on(`srv/${k}/slot`, v => { N[k] = v || {}; if (!zam && !pan) draw(); }, prec)); };
    const chod = async z => {
      if (zam) return; zam = 1; tap?.(); await kopia; let info = null; const spat = t => { zam = 0; if (pan === 'kod') ukaz('kod', t); else { ukaz(''); oznam(t); } };
      if (z.length === 4) { info = await K.raz(net, 'kod/' + z); const mm = info && await K.raz(net, 'mie/' + info.m); if (mm?.t !== info?.t || !mm || mm.p < net.now() - K.KONIEC * 864e5) { K.pamataj(z, 1); return spat('Tento kód nepoznám. Skontroluj ho ešte raz 🙂'); } if (await K.raz(net, `srv/${z}/von/${net.uid}`)) return spat('Majiteľ tu teraz hrá bez teba 🙂'); SRVV[z] = K.meno(info.n); }
      const n = start(z, info); if (!await n.hraj()) return spat('Tento server je práve plný, skús iný 🙂'); off.forEach(f => f?.()); clearInterval(iv); clearTimeout(tma); removeEventListener('keydown', pismeno); if (z.length === 1) K.spolocne(z); try { localStorage[KEY] = z; } catch { } box.onclick = null; box.style.display = 'none'; ok([z, n]);
    };
    const znak = c => { if (zam) return; if (c === '<') pis = pis.slice(0, -1); else if (pis.length < 4) pis += c; [...box.querySelectorAll('.kody b')].forEach((b, i) => { b.textContent = pis[i] || ''; b.className = i === pis.length ? 'tu' : ''; }); if (pis.length === 4) chod(pis); }, pismeno = e => { if (pan !== 'kod' || e.ctrlKey || e.metaKey) return; const c = e.key.toUpperCase(); if (e.key === 'Backspace') znak('<'); else if (c.length === 1 && K.ZN.includes(c)) znak(c); };
    const klik = async (p, b) => {
      if (zam) return; if (p === 'ine') { nove = (nove + 1 + Math.random() * (K.MENA.length - 1) | 0) % K.MENA.length; return ukaz('novy'); } if (p === 'posli') return K.posli(b.dataset.k, toast); if (p === 'novy') nove = Math.random() * K.MENA.length | 0; if (p !== 'zaloz') return ukaz(p, p === 'limit' ? lim : '');
      zam = 1; b.disabled = true; b.textContent = 'Staviam…'; await kopia; const v = await K.zaloz(net, nove); zam = 0; if (v.chyba) return v.chyba === 'limit' ? ukaz('limit', v.lim) : ukaz('novy', K.PLNO[v.chyba]); net.inc(`stat/d/${new Date(net.now()).toISOString().slice(0, 10).replaceAll('-', '')}/z`, 1); pridaj(v.k, true); K.pamataj(v.k); ukaz('hotovo', v.k);
    };
    for (const z of KODY ? spol : ['1', '2', '3']) off.push(net.on(`srv/${z}/slot`, v => { N[z] = v || {}; if (!zam && !pan) draw(); })); off.push(net.on(`u/${net.uid}/p`, v => { ja = v; if (!zam && !pan) draw(); })); const iv = setInterval(() => zam || pan || draw(), 5000);
    // databáza pustí naraz len sto ľudí
    let ide = 0; if (!net.demo) off.push(net.on('.info/connected', v => { if (v) ide = 1; })); const tma = setTimeout(() => { if (!ide && !net.demo) oznam('Hrá sa práve priveľa detí naraz, alebo nejde internet. Skús to o chvíľu 🙂'); }, 12000);
    addEventListener('keydown', pismeno); box.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.z) chod(b.dataset.z); else if (b.dataset.c) znak(b.dataset.c); else if (b.dataset.p !== undefined) klik(b.dataset.p, b); };
    if (url || uk || SRVV[s] || K.jeKod(s)) { const c = K.jeKod(uk) ? uk : url || s; draw(); chod(c || '1').then(() => { if (box.onclick) box.style.display = 'flex'; }); } else { draw(); box.style.display = 'flex'; }
    if (KODY) for (const k of K.bol()) pridaj(k, false); if (KODY) K.kolko(net).then(n => { lim = n; if (!zam && !pan) draw(); }); if (KODY) K.moje(net).then(L => { if (!box.onclick) return; for (const q of L) pridaj(q.k, true); if (!zam && !pan) draw(); });
  });
}
export const ostan = z => { try { sessionStorage[KEY] = z; } catch { } };
