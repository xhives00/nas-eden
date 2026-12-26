// Hudobné nástroje: skrývajú sa v truhliciach a darčekoch, hráč ich zbiera a kedykoľvek na nich zahrá krátku pesničku. Kto hrá blízko iného, pridá sa k nemu do rytmu.
import { NASTROJE } from './nastroje-tvary.js'; import { hranie, rozdel, HR } from './hranie.js'; import { KUSY, kedy, akord } from './kusy.js'; import { SPOLU } from './spolocna.js'; import { angLerp } from './util.js'; import { nota, bordun, stis, nahravka, pripravNastroj } from './zvuky.js'; import { FARX } from './zem.js'; import { BUILDS } from './data.js';
const IDS = Object.keys(NASTROJE), TAU = Math.PI * 2, R = Math.random, KU = [...IDS.map(id => KUSY[id]), SPOLU], SPOL = IDS.length, dl = k => KU[k].L, tep = h => KU[h.k].p;
// tóny kusu k na danom nástroji: [kedy v ms, midi, dĺžka v ms, sila, druh úderu]. Sám hrá každý svoj kus, v kapele sa ostatní pridajú sprievodom podľa toho, čo vedia
export function noty(id, k, kapela, vedie) {
  const N = NASTROJE[id], P = KU[k], h = N.h, o = [], von = L => L.map(([u, m, l, v, q]) => { const a = kedy(P, Math.max(0, u)); return [a, m, kedy(P, Math.max(0, u) + l) - a, v, q]; }), svoj = KUSY[id] === P;
  if (P.hlasy) return von(P.hlasy(id, N, !!kapela, NASTROJE[vedie]?.h === 'bic'));
  if (svoj) { let L = P.sam ? P.sam(P.n0) : P.n0; if (P.basy || P.brnk) { L = [...L]; for (let u = P.brnk ? 2 : 0; u < P.b - 6; u += P.t) { const [r, q] = akord(ak(P, u)), d = (u / P.t) % 2 < 1; if (P.basy) L.push(...(d ? [[u, r + 36 + (r < 5 ? 12 : 0), P.t * .8, .6]] : q.map(x => [u, r + 48 + x, P.t * .5, .4]))); else if (u % 4 === 2) q.forEach((x, i) => L.push([u + 1 + i * .12, r + 60 + x, 3, .4])); } } return von(L); }
  const T = P.t, takt = P.tk || (T === 3 ? 2 : 4), c = N.c; for (let u = P.od || 0, i = 0; u < P.b - T * 1.5; u += T, i++) {
    const [r, q] = akord(ak(P, u)), prva = i % takt === 0, zem = x => { let m = c + (x % 12); while (m < c) m += 12; return m; };
    if (h === 'bas') o.push([u, zem(r + (i % 2 ? 7 : 0)), T * .9, prva ? 1 : .75]);
    if (h === 'aku') q.concat(12).forEach((x, j) => o.push([u + j * .05 * T, zem(r) + x, T, prva ? .7 : .5]));
    if (h === 'arp') q.concat(12).forEach((x, j) => o.push([u + j * T / 4, zem(r) + x, T * 2, .5]));
    if (h === 'bic') { if (id === 'bubon') { if (i % 2 === 0) o.push([u, 0, T * 2, prva ? .9 : .7, 1]); } else if (id === 'bubienok') o.push([u, 0, 1, prva ? .8 : .55, 0], [u + T / 2, 0, 1, .35, 0], ...(i % 2 ? [[u + T * .75, 0, 1, .4, 0]] : [])); else if (id === 'triangel') o.push([u, 0, 1, prva ? .8 : .45, prva ? 1 : 0]); else if (prva && i % (takt * 4) === 0) o.push([u, 0, 16, .6, 0]); }
    if (h === 'mel' && (P.r || !P.n0.length)) o.push([u, zem(r) + q[i % 3], T * .8, .6]);
  }
  // melodické nástroje hrajú tú istú melódiu vo svojej výške
  if (h === 'mel' && !P.r && P.n0.length) { const st = P.n0.reduce((a, q) => a + q[1], 0) / P.n0.length, pos = Math.round((c + 9 - st) / 12) * 12; for (const [u, m, l, v] of P.n0) o.push([u, m + pos, l, v * .75]); } return von(o);
}
const ak = (P, u) => { let a = P.A[0][1]; for (const [q, n] of P.A) if (q <= u) a = n; return a; };
export function createMusic(X) {
  const { S, fx, sfx, toast } = X, W = {}, ja = () => S.players[X.net?.uid]?.hud || {}, mam = id => !!ja()[id], pocet = () => IDS.filter(mam).length, t0 = () => X.net.now(); W.mam = mam; W.pocet = pocet;
  const hra = new Map(); let cis = Date.now() % 1e5, znova = null, kapT = 0, kapela = null; // hra: id hráča → {id nástroja, pesnička, začiatok, objekt v rukách}
  const char = u => u === X.net.uid ? X.me : X.others.get(u), kde_ = u => { const c = char(u); return c && c.g.position; }, dalej = p => p ? Math.hypot(p.x - S.x, p.z - S.z) : 999;
  // tóny sa pridávajú priebežne podľa vzdialenosti, takže kto príde bližšie počas pesničky, začne ju počuť; na námestí ju počujú všetci
  const POCUT = 80, sila = u => { if (u === X.net.uid) return .85; if (S.x > FARX) return 0; const d = dalej(kde_(u)); return d < 14 ? .9 : .9 * Math.max(0, 1 - (d - 14) / (POCUT - 14)) ** 1.35; };
  const znie = (u, h) => { const n = t0() - (h.o || 0), v = sila(u), r = (h.t + dl(h.k) - n) / 1000; if (!h.n || r < 0 || nahravka(h.id) === 1 && n < h.t + 700) return; while (h.i < h.n.length && h.n[h.i][0] + h.t < n + 420) { const [q, m, l, w, b] = h.n[h.i++], t = (h.t + q - n) / 1000; /* dlhá fráza sa dá začať aj od stredu */ const fr = m >= 1000; if (t > (fr ? .4 - l / 1000 : -.12) && w * v > .02) h.z = (h.z || 0) + 1, h.v = v, nota(h.id, m, fr ? t : Math.max(0, t), l / 1000, w * v, b); } if (v > .06 && r > .5 && n > h.t - 400) { if (!h.b) { h.b = 1; bordun(h.id, Math.max(0, (h.t - n) / 1000), r, v, akord(KU[h.k].A[0][1])[0]); } if (v > .2 && !h.s) { h.s = 1; stis(u === X.net.uid ? .25 : .25 + .6 * (1 - v), r); } } };
  // kto práve hrá blízko mňa (okrem mňa)
  const blizko = () => [...hra].filter(([u, h]) => u !== X.net.uid && t0() < h.t + dl(h.k) && dalej(kde_(u)) < 17);
  W.kap = () => blizko().length > 0;
  const start = (u, id, k, T0, kap) => { const h = hra.get(u); if (h?.g && h.id !== id) zober(h); const o = h && h.id === id ? h : { id }; o.k = k; o.t = T0; o.n = noty(id, k, kap).sort((a, b) => a[0] - b[0]); o.i = o.b = o.s = o.z = 0; o.S = rozdel(id, o.n, tep(o), dl(k)); if (o.w) o.w.S = o.S; const spolu = [...hra].find(([w, q]) => w !== u && q.k === k && q.t === T0); o.o = spolu ? spolu[1].o || 0 : kap || u === X.net.uid ? 0 : Math.min(900, Math.max(0, t0() - T0 + 60)); /* sólo sa u poslucháča posunie o meškanie siete, aby nechýbali prvé tóny; kto sa pridá, ide s ním */ pripravNastroj(id); o.R = id === 'bubon' ? o.n.filter(q => q[3] > .6 && q[4] === 0 || kap && q[3] > .6).map((q, i, L) => [q[0], Math.min(1.2, q[3]), Math.min(SKOK, (L[i + 1]?.[0] ?? 1e9) - q[0] - 30)]) : null; o.ri = 0; hra.set(u, o); znie(u, o); };
  const zober = h => { if (!h.g) return; h.w.von(); h.g = h.w = null; };
  W.hraj = id => {
    id = id || S.nas; if (!NASTROJE[id] || !mam(id) || S.mode !== 'play') return; S.nas = id; try { localStorage['bupici-nastroj'] = id; } catch { } if (S.x > FARX) return toast('V minihre sa nemuzicíruje 🙂'); if (S.act === 'swim') return toast('Vo vode by sa nástroj namočil 🌊'); const n = t0(), m = hra.get(X.net.uid); S.auto = null;
    if (m && n < m.t + dl(m.k) - 250) { if (m.id === id) { znova = id; X.fly('🎵 ešte raz'); return; } zober(m); hra.delete(X.net.uid); }
    const B = blizko()[0], h = B?.[1], zv = h ? h.t + dl(h.k) - n : 0; if (h && zv > 1400) return vysli(id, h.k, h.t, true); if (h) return vysli(id, IDS.indexOf(id), h.t + dl(h.k), true);
    // sólo začne, až keď sú nahrávky pripravené; dlhšie ako chvíľku sa nečaká
    let ide = 0; const hop = () => { if (!ide++ && S.mode === 'play') vysli(id, X.kapela?.spolu() ? SPOL : IDS.indexOf(id), t0() + 90, false); }; if (nahravka(id) === 2) hop(); else { pripravNastroj(id).then(hop, hop); setTimeout(hop, 700); }
  };
  // rad: koľký raz za sebou hrám, kratšia prestávka ako minúta nevadí; od tretieho razu sa pridáva kapela škriatkov (kapela.js)
  let rad = 0, radT = 0, tvar = null; const vysli = (id, k, T0, kap) => { rad = T0 - radT < 60000 ? rad + 1 : 1; radT = T0 + dl(k); start(X.net.uid, id, k, T0, kap); hra.get(X.net.uid).p = rad; S.hud = [++cis, id, k, Math.round(T0), rad]; if (rad === 1 || !tvar) tvar = { t: .9, x: S.x, z: S.z, o: HR[id].k === 'g' ? .85 : .5 }; X.push(true); hudba(kap); X.cirk.hudba(); };
  // celá kapela pohromade: hneď po dohratom kuse zahrajú všetci spoločnú pesničku
  W.SPOL = SPOL; W.spolu = T0 => { const m = hra.get(X.net.uid); if (!m || S.mode !== 'play') return false; znova = null; vysli(m.id, SPOL, Math.max(t0() + 60, T0), false); return true; };
  // účinok hudby: zvieratá vo výbehu sú spokojnejšie, kapela povzbudí všetkých
  let ucT = 0; const hudba = kap => { const n = performance.now(); if (n > ucT) { ucT = n + 20000; const p = Object.entries(S.builds).find(([, b]) => BUILDS[b.t]?.pen && b.p >= 100 && Math.hypot(b.x - S.x, b.z - S.z) < BUILDS[b.t].r + 7); if (p && X.potes(p[0], 12)) setTimeout(() => toast('🎶 Zvieratká milujú hudbu, sú spokojnejšie!'), 900); } if (kap && n > kapT) { kapT = n + 60000; S.boost = Math.max(S.boost || 0, n + 45000); setTimeout(() => { toast('🎶 Kapela! Hráte spolu a nohy vám samy behajú rýchlejšie.', 'big'); sfx.magic(); X.burst(S.x, S.y + 2, S.z, 24, 6); }, 700); } };
  // iný hráč začal hrať
  W.saw = (u, h) => { const [c, id, k, T0, p] = h; if (!NASTROJE[id] || !KU[k]) return; const q = hra.get(u); if (q?.c === c) return; if (t0() > T0 + dl(k)) { hra.set(u, { id, k, t: T0, c }); return; } start(u, id, k, T0, [...hra].some(([w, q]) => w !== u && q.k === k && q.t === T0 && t0() < T0 + dl(k))); hra.get(u).c = c; hra.get(u).p = p || 1; const m = hra.get(X.net.uid); if (m && t0() - m.t < dl(m.k)) hudba(true); };
  // ---------- odkiaľ sa berú: z truhlíc, darčekov a pokladov ----------
  const daj = (id, od = '🎵 Nový nástroj!') => { if (mam(id)) return false; X.net.set(`game/players/${X.net.uid}/hud/${id}`, true); S.nas = id; try { localStorage['bupici-nastroj'] = id; } catch { } sfx.win(); X.burst(S.x, S.y + 2, S.z, 34, 7); const N = NASTROJE[id], n = pocet() + (mam(id) ? 0 : 1); setTimeout(() => { if (S.mode === 'play' && S.x < FARX) W.hraj(id); }, 900);
    X.show(() => X.sheet(od, `<div class="prize r2"><b>${X.pic('m', id, N.i)}</b><strong>${N.n}</strong><em>${n} z ${IDS.length} nástrojov</em></div><p class="note" style="text-align:center">${N.d} Zahráš na ňom ťuknutím v batohu 🎒, potom sa sám schová.</p><div class="row"><button class="btn" data-a="ok">Super</button><button class="btn soft" data-a="hud">🎵 Všetky nástroje</button></div>`, a => { if (a === 'hud') return X.album.otvor('hud'); X.closeSheet(); }, 'hold')); return true; }; W.daj = daj;
  // náhodný nástroj, ktorý hráčovi ešte chýba; gong, harfa a ninera majú vlastnú cestu
  const HLADANE = IDS.filter(id => !['muz', 'drak', 'oblak'].includes(NASTROJE[id].b)); W.najdi = od => { const L = HLADANE.filter(id => !mam(id)); return !!L.length && daj(L[Math.floor(R() * L.length)], od); };
  // tri nástroje na výber za úlohu z tabule: najprv tie najjednoduchšie
  W.ponuka = () => [...new Set(['xylofon', 'flauta', 'gitara', 'bubienok', 'husle', 'ukulele', ...HLADANE])].filter(id => !mam(id)).slice(0, 3);
  W.skus = (p, od) => R() < (pocet() ? p : 1) && W.najdi(od);
  try { S.nas = localStorage['bupici-nastroj'] || null; } catch { }
  W.tick = (dt, t) => {
    if (!X.net || S.mode === 'login') return; const n = t0();
    if (!mam('ninera') && pocet() >= 8 && S.mode === 'play' && S.x < FARX && !document.querySelector('#sheet').classList.contains('open') && !X.flying() && (W.nT = (W.nT || 0) + dt) > 3) { W.nT = -30; daj('ninera', '🎡 Potulný muzikant ti za osem nástrojov daroval nineru!'); }
    for (const c of [X.me, ...X.others.values()]) if (c) c.hop = 0;
    // kto začne hrať a stojí, otočí sa ku kamere, aby bolo vidno, ako hrá; keď sa pohne, už sa neotáča
    if (tvar) { if (!hra.has(X.net.uid)) tvar = null; else if (tvar.t > 0) { if (S.ride || S.atr || S.sed || Math.hypot(S.x - tvar.x, S.z - tvar.z) > .05) tvar.t = 0; else { tvar.t -= dt; S.r = angLerp(S.r, S.yaw + Math.PI + tvar.o, Math.min(1, dt * 7)); } } }
    for (const [u, h] of hra) {
      const c = char(u), on = n < h.t + dl(h.k) + 500 + (h.o || 0) && c && (u !== X.net.uid || S.x < FARX); if (u === X.net.uid && n > h.t + dl(h.k) - 260 && znova) { const id = znova; znova = null; if (!S.ride && S.act !== 'swim') { const b = blizko()[0]?.[1]; vysli(id, b && b.t > h.t + 300 ? b.k : h.k, b && b.t > h.t + 300 ? b.t : h.t + dl(h.k), !!b); } continue; }
      if (!on) { zober(h); if (u === X.net.uid) { hra.delete(u); S.hud = null; } else if (!c) hra.delete(u); if (c) c.hud = null; continue; }
      znie(u, h); if (!h.g) { h.w = hranie(h.id, h.S ||= rozdel(h.id, [], tep(h), dl(h.k))); h.g = h.w.g; } /* ruky idú s tónmi, ktoré práve znejú; ako sa čo drží, je v hranie.js */ const w = c.hud = h.w; w.ms = Math.max(0, n - (h.o || 0) - h.t); w.be = w.ms / tep(h) * Math.PI;
      if (h.R && dalej(c.g.position) < 45) while (h.ri < h.R.length && h.R[h.ri][0] < n - (h.o || 0) - h.t) { const p = c.g.position, v = h.R[h.ri++][1]; if (v > .8) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; fx.add(p.x + Math.sin(a) * .9, p.y + .15, p.z + Math.cos(a) * .9, { vx: Math.sin(a) * 7, vy: .5, vz: Math.cos(a) * 7, l: .5, s: .34, sh: 0, c: '#fff0d0', w: .7 }); } }
      if (dalej(c.g.position) < 40 && (h.q = (h.q || 0) - dt) < 0) { h.q = .3; const p = c.g.position; fx.add(p.x + (R() - .5) * 1.4, p.y + 1.9 + R() * .5, p.z + (R() - .5) * 1.4, { vx: (R() - .5) * .8, vy: 1 + R() * .5, l: 1.7, s: .38 + R() * .14, sh: 8, c: fx.pick(['#6b7cf0', '#ff6fa3', '#3cbf8f', '#ff9b3d', '#b06bff']), w: 1 }); }
    }
    if (S.x < FARX && [...hra.values()].some(h => h.R)) for (const c of [X.me, ...X.others.values()]) if (c) c.hop = X.hop(c.g.position.x, c.g.position.z);
    W.hram = hra.has(X.net.uid) && (q => n < q.t + dl(q.k))(hra.get(X.net.uid));
  };
  // veľký bubon nadhadzuje všetko naokolo: rany sa šíria od bubna ako vlna; výsledok je výška skoku na mieste x, z
  const DOSAH = 19, SKOK = 330; X.hop = (x, z) => { let y = 0; for (const [u, h] of hra) if (h.id === 'bubon' && h.R) { const p = kde_(u); if (!p) continue; const d = Math.hypot(p.x - x, p.z - z); if (d > DOSAH) continue; const q = t0() - (h.o || 0) - h.t - d * 9; for (const [a, v, l] of h.R) { if (a > q) break; if (q - a < l) y = Math.max(y, Math.sin((q - a) / l * Math.PI) * l / SKOK * .62 * v * (1 - d / DOSAH * .45)); } } return y; };
  W.stoj = () => { if (hra.has(X.net.uid)) { znova = null; } };
  // ---------- okno ----------
  let det = null; const kde = id => { const b = NASTROJE[id].b; return b === 'muz' ? `Dostaneš ju od potulného muzikanta za osem nástrojov (máš ${Math.min(8, pocet())}).` : b === 'drak' ? 'Stráži ho Dračia hora.' : b === 'oblak' ? 'Má ju harfista Tónko v Oblačnom meste. Hore ťa vyvezie dúha na námestí.' : 'Skrýva sa v truhlici, v darčeku pod stromčekom alebo v pirátskom poklade.'; };
  const karta = id => `<button class="pok ${mam(id) ? '' : 'no'} ${S.nas === id && mam(id) ? 'on' : ''} ${det === id ? 'det' : ''}" data-a="nas" data-v="${id}">${X.pic('n', id, NASTROJE[id].i)}<span>${NASTROJE[id].n}</span></button>`;
  X.albumy.push({ id: 'hud', vid: () => pocet() > 0, i: '🎵', n: 'Nástroje', c: () => `${pocet()}/${IDS.length}`, html: () => `<div class="stp">${det ? `<div class="deta"><div class="${mam(det) ? '' : 'no'}">${X.pic(mam(det) ? 'm' : 'n', det, NASTROJE[det].i)}</div><div><strong>${NASTROJE[det].n}</strong><p>${NASTROJE[det].d}</p>${mam(det) ? '' : `<p class="note">${kde(det)}</p>`}</div>${mam(det) ? '<button class="btn" data-a="hraj">Zahrať</button>' : ''}</div>` : '<p class="note">Nástroje sa skrývajú v truhliciach, v darčekoch a v pirátskych pokladoch. Keď hrá niekto blízko teba, pridaj sa a ste kapela!</p>'}</div><div class="pok-g">${IDS.map(karta).join('')}</div>`, act: (a, v) => { if (a === 'nas') { det = v; return true; } if (a === 'hraj') { X.closeSheet(); W.hraj(det); return false; } } });
  // priečinok v batohu: ťuknutie hneď hrá
  W.bag = () => { const M = IDS.filter(mam); return `${M.length ? `<p class="note">Ťukni na nástroj, zahrá krátku pesničku a sám sa schová. Keď hráte viacerí, hudba sa zladí. A kto hrá dlhšie za sebou, k tomu sa vraj niekto pridá…</p><div class="pok-g">${M.map(karta).join('')}</div>` : '<p class="note">Zatiaľ nemáš žiadny nástroj. Skrývajú sa v truhliciach 🗝️, v darčekoch pod stromčekom 🎁 a v pirátskych pokladoch.</p>'}<div class="row"><button class="btn soft" data-a="hud">🎵 Všetkých ${IDS.length} nástrojov</button></div>`; };
  W.act = (a, v) => { if (a === 'nas') { X.closeSheet(); W.hraj(v); return true; } if (a === 'hud') { X.album.otvor('hud'); return true; } return false; };
  W.IDS = IDS; W.nahr = nahravka; W.dl = dl; W.tep = tep; W.sila = sila; W.KU = KU; W.hra = hra; return W;
}
