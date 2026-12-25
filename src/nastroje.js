// Hudobné nástroje: skrývajú sa v truhliciach a darčekoch, hráč ich zbiera a kedykoľvek na nich zahrá krátku pesničku. Kto hrá blízko iného, pridá sa k nemu do rytmu.
import { NASTROJE, PIESNE, nastroj } from './nastroje-tvary.js'; import { free } from './util.js'; import { nota, bordun, stis } from './zvuky.js'; import { FARX } from './zem.js'; import { BUILDS } from './data.js';
const D = 280, L = 16 * D, IDS = Object.keys(NASTROJE), ST = [0, 2, 4, 5, 7, 9, 11], TAU = Math.PI * 2, R = Math.random;
const stupen = d => ST[(d % 7 + 7) % 7] + 12 * Math.floor(d / 7);
// zoznam tónov pesničky pre daný nástroj: [doba, midi, dĺžka v dobách, sila, druh úderu]
export function noty(id, k, kapela) {
  const N = NASTROJE[id], P = PIESNE[k], o = [], chord = u => P.a[Math.min(7, Math.floor(u / 2))], c = N.c; let h = N.h; if (h === 'bas' && !kapela) h = 'mel';
  if (h === 'mel') { for (const [u, d, l] of P.m) { o.push([u, c + stupen(d), l, 1]); if (id === 'piano' && u % 4 === 0) o.push([u, c - 12 + stupen(chord(u)), 2, .6], [u + 2, c - 12 + stupen(chord(u) + 4), 2, .5]); if (id === 'harmonika' && u % 2 === 0) o.push([u, c - 12 + stupen(chord(u)), .8, .6], [u, c - 12 + stupen(chord(u) + 2), .8, .5]); } }
  if (h === 'bas') for (let u = 0; u < 16; u += 2) o.push([u, c + stupen(chord(u) > 3 ? chord(u) - 7 : chord(u)) + (chord(u) > 3 ? 12 : 0), 1, 1], [u + 1, c + stupen(chord(u)) + (u % 4 ? 12 : 7), .7, .7]);
  if (h === 'aku') for (let u = 0; u < 16; u++) { const a = chord(u), dn = u % 2 === 0, v = dn ? .8 : .5; [0, 2, 4, 7].forEach((q, i) => o.push([u + (dn ? i : 3 - i) * .07, c + stupen(a + q) + (a > 3 ? -12 : 0), 1, v])); if (!kapela && P.m.some(m => m[0] === u)) o.push([u, c + 12 + stupen(P.m.find(m => m[0] === u)[1]), 1.4, 1.2]); }
  if (h === 'arp') { for (let i = 0; i < 9; i++) o.push([i * .11, c - 12 + stupen(i * 2), 2, .4]); for (let u = 1; u < 16; u++) o.push([u, c + stupen(chord(u) + [0, 2, 4, 7, 9, 7, 4, 2][u % 8]), 2, .6]); if (!kapela) for (const [u, d, l] of P.m) o.push([u, c + 12 + stupen(d), l, .9]); }
  if (id === 'bubon') for (let u = 0; u < 16; u += .5) { const w = u % 4; if (w === 0 || w === 2.5) o.push([u, 0, 1, 1, 0]); if (w === 2) o.push([u, 0, 1, 1, 1]); if (u % 1 === 0) o.push([u, 0, 1, .7, 2]); if (u >= 14.5) o.push([u, 0, 1, .8, 1], [u + .25, 0, 1, .6, 1]); }
  if (id === 'triangel') for (const [u, l] of [[0, 1], [2, 0], [3, 0], [4, 1], [6, 0], [7, 0], [8, 1], [10, 0], [11, 0], [12, 1], [14, 0], [14.5, 0], [15, 0], [15.5, 1]]) o.push([u, 0, 1, l ? 1 : .7, l]);
  if (id === 'gong') o.push([0, 0, 8, 1], [8, 0, 8, .8], [14, 0, 2, .5]); return o;
}
export function createMusic(X) {
  const { S, fx, sfx, toast } = X, W = {}, ja = () => S.players[X.net?.uid]?.hud || {}, mam = id => !!ja()[id], pocet = () => IDS.filter(mam).length, t0 = () => X.net.now(); W.mam = mam; W.pocet = pocet;
  const hra = new Map(); let cis = Date.now() % 1e5, dalsia = 0, znova = null, kapT = 0, kapela = null; // hra: id hráča → {id nástroja, pesnička, začiatok, objekt v rukách}
  const char = u => u === X.net.uid ? X.me : X.others.get(u), kde_ = u => { const c = char(u); return c && c.g.position; }, dalej = p => p ? Math.hypot(p.x - S.x, p.z - S.z) : 999;
  // tóny sa pridávajú priebežne podľa vzdialenosti, takže kto príde bližšie počas pesničky, začne ju počuť; na námestí ju počujú všetci
  const POCUT = 80, sila = u => { if (u === X.net.uid) return .85; if (S.x > FARX) return 0; const d = dalej(kde_(u)); return d < 14 ? .9 : .9 * Math.max(0, 1 - (d - 14) / (POCUT - 14)) ** 1.35; };
  const znie = (u, h) => { const n = t0() - (h.o || 0), v = sila(u), r = (h.t + L - n) / 1000; if (!h.n || r < 0) return; while (h.i < h.n.length && h.n[h.i][0] * D + h.t < n + 420) { const [q, m, l, w, b] = h.n[h.i++], t = (h.t + q * D - n) / 1000; if (t > -.12 && w * v > .02) h.z = (h.z || 0) + 1, h.v = v, nota(h.id, m, Math.max(0, t), l * D / 1000, w * v, b); } if (v > .06 && r > .5 && n > h.t - 400) { if (!h.b) { h.b = 1; bordun(h.id, Math.max(0, (h.t - n) / 1000), r, v); } if (v > .2 && !h.s) { h.s = 1; stis(u === X.net.uid ? .25 : .25 + .6 * (1 - v), r); } } };
  // kto práve hrá blízko mňa (okrem mňa)
  const blizko = () => [...hra].filter(([u, h]) => u !== X.net.uid && t0() < h.t + L && dalej(kde_(u)) < 17);
  W.kap = () => blizko().length > 0;
  const start = (u, id, k, T0, kap) => { const h = hra.get(u); if (h?.g && h.id !== id) zober(h); const o = h && h.id === id ? h : { id }; o.k = k; o.t = T0; o.n = noty(id, k, kap).sort((a, b) => a[0] - b[0]); o.i = o.b = o.s = o.z = 0; o.o = kap || u === X.net.uid ? 0 : Math.min(900, Math.max(0, t0() - T0 + 60)); /* sólo sa u poslucháča posunie o meškanie siete, aby nechýbali prvé tóny */ hra.set(u, o); znie(u, o); };
  const zober = h => { if (!h.g) return; h.g.parent?.remove(h.g); free(h.g); h.g = null; };
  W.hraj = id => {
    id = id || S.nas; if (!NASTROJE[id] || !mam(id) || S.mode !== 'play') return; S.nas = id; try { localStorage['bupici-nastroj'] = id; } catch { } if (S.x > FARX) return toast('V minihre sa nemuzicíruje 🙂'); if (S.act === 'swim') return toast('Vo vode by sa nástroj namočil 🌊'); const n = t0(), m = hra.get(X.net.uid); S.auto = null;
    if (m && n < m.t + L - 250) { if (m.id === id) { znova = id; X.fly('🎵 ešte raz'); return; } zober(m); hra.delete(X.net.uid); }
    const B = blizko()[0], h = B?.[1], zv = h ? h.t + L - n : 0; let k, T0; if (h && zv > D * 5) { k = h.k; T0 = h.t; } else if (h) { k = (h.k + 1) % PIESNE.length; T0 = h.t + L; } else { k = dalsia++ % PIESNE.length; T0 = n + 90; } vysli(id, k, T0, !!h);
  };
  const vysli = (id, k, T0, kap) => { start(X.net.uid, id, k, T0, kap); S.hud = [++cis, id, k, Math.round(T0)]; X.push(true); hudba(kap); };
  // účinok hudby: zvieratá vo výbehu sú spokojnejšie, kapela povzbudí všetkých
  let ucT = 0; const hudba = kap => { const n = performance.now(); if (n > ucT) { ucT = n + 20000; const p = Object.entries(S.builds).find(([, b]) => BUILDS[b.t]?.pen && b.p >= 100 && Math.hypot(b.x - S.x, b.z - S.z) < BUILDS[b.t].r + 7); if (p && X.potes(p[0], 12)) setTimeout(() => toast('🎶 Zvieratká milujú hudbu, sú spokojnejšie!'), 900); } if (kap && n > kapT) { kapT = n + 60000; S.boost = Math.max(S.boost || 0, n + 45000); setTimeout(() => { toast('🎶 Kapela! Hráte spolu a nohy vám samy behajú rýchlejšie.', 'big'); sfx.magic(); X.burst(S.x, S.y + 2, S.z, 24, 6); }, 700); } };
  // iný hráč začal hrať
  W.saw = (u, h) => { const [c, id, k, T0] = h; if (!NASTROJE[id] || !PIESNE[k]) return; const q = hra.get(u); if (q?.c === c) return; if (t0() > T0 + L) { hra.set(u, { id, k, t: T0, c }); return; } start(u, id, k, T0, blizko().length > 0 || (hra.get(X.net.uid)?.t || 0) + L > t0()); hra.get(u).c = c; if (t0() - (hra.get(X.net.uid)?.t || 0) < L) hudba(true); };
  // ---------- odkiaľ sa berú: z truhlíc, darčekov a pokladov ----------
  const daj = (id, od = '🎵 Nový nástroj!') => { if (mam(id)) return false; X.net.set(`game/players/${X.net.uid}/hud/${id}`, true); S.nas = id; try { localStorage['bupici-nastroj'] = id; } catch { } sfx.win(); X.burst(S.x, S.y + 2, S.z, 34, 7); const N = NASTROJE[id], n = pocet() + (mam(id) ? 0 : 1); setTimeout(() => { if (S.mode === 'play' && S.x < FARX) vysli(id, IDS.indexOf(id) % PIESNE.length, t0() + 60, false); }, 900);
    X.show(() => X.sheet(od, `<div class="prize r2"><b>${X.pic('n', id, N.i)}</b><strong>${N.n}</strong><em>${n} z ${IDS.length} nástrojov</em></div><p class="note" style="text-align:center">${N.d} Zahráš na ňom ťuknutím v batohu 🎒, potom sa sám schová.</p><div class="row"><button class="btn" data-a="ok">Super</button><button class="btn soft" data-a="hud">🎵 Všetky nástroje</button></div>`, a => { if (a === 'hud') return X.album.otvor('hud'); X.closeSheet(); }, 'hold')); return true; }; W.daj = daj;
  // náhodný nástroj, ktorý hráčovi ešte chýba; gong, harfa a ninera majú vlastnú cestu
  const HLADANE = IDS.filter(id => !['muz', 'drak', 'oblak'].includes(NASTROJE[id].b)); W.najdi = od => { const L = HLADANE.filter(id => !mam(id)); return !!L.length && daj(L[Math.floor(R() * L.length)], od); };
  // prvá truhlica dá nástroj vždy, potom sa strieda s pokladmi
  W.skus = (p, od) => R() < (pocet() ? p : 1) && W.najdi(od);
  try { S.nas = localStorage['bupici-nastroj'] || null; } catch { }
  W.tick = (dt, t) => {
    if (!X.net || S.mode === 'login') return; const n = t0();
    if (!mam('ninera') && pocet() >= 8 && S.mode === 'play' && S.x < FARX && !document.querySelector('#sheet').classList.contains('open') && !X.flying() && (W.nT = (W.nT || 0) + dt) > 3) { W.nT = -30; daj('ninera', '🎡 Potulný muzikant ti za osem nástrojov daroval nineru!'); }
    for (const [u, h] of hra) {
      const c = char(u), on = n < h.t + L + 500 + (h.o || 0) && c && (u !== X.net.uid || S.x < FARX); if (u === X.net.uid && n > h.t + L - 260 && znova) { const id = znova; znova = null; if (!S.ride && S.act !== 'swim') { const b = blizko()[0]?.[1]; vysli(id, ((b && b.t > h.t + D ? b.k : h.k) + (b && b.t > h.t + D ? 0 : 1)) % PIESNE.length, b && b.t > h.t + D ? b.t : h.t + L, !!b); } continue; }
      if (!on) { zober(h); if (u === X.net.uid) { hra.delete(u); S.hud = null; } else if (!c) hra.delete(u); if (c) c.hud = null; continue; }
      znie(u, h); if (!h.g) { h.g = nastroj(h.id); } const N = NASTROJE[h.id]; if (h.g.parent !== c.g) c.g.add(h.g); const be = Math.max(0, n - h.t) / D * Math.PI; c.hud = N.drz; c.hudb = be; h.g.position.set(N.p[0], N.p[1] + (c.lift || 0) + (N.drz === 'stoj' || N.p[1] < .2 ? 0 : Math.abs(Math.sin(be / 2)) * .06), N.p[2]); h.g.rotation.set(N.drz === 'fuk' && N.p[1] > .9 ? -.12 + Math.sin(be / 2) * .1 : 0, 0, N.drz === 'sla' ? .24 + Math.sin(be / 2) * .05 : 0); h.g.scale.setScalar(N.s * (h.id === 'harmonika' ? 1 : 1)); if (h.id === 'harmonika') h.g.scale.x = 1 + Math.sin(be / 2) * .22; if (h.id === 'gong') h.g.rotation.x = Math.sin(be * 3) * .04;
      if (dalej(c.g.position) < 40 && (h.q = (h.q || 0) - dt) < 0) { h.q = .3; const p = c.g.position; fx.add(p.x + (R() - .5) * 1.4, p.y + 1.9 + R() * .5, p.z + (R() - .5) * 1.4, { vx: (R() - .5) * .8, vy: 1 + R() * .5, l: 1.7, s: .38 + R() * .14, sh: 8, c: fx.pick(['#6b7cf0', '#ff6fa3', '#3cbf8f', '#ff9b3d', '#b06bff']), w: 1 }); }
    }
    W.hram = hra.has(X.net.uid) && n < hra.get(X.net.uid).t + L;
  };
  W.stoj = () => { if (hra.has(X.net.uid)) { znova = null; } };
  // ---------- okno ----------
  let det = null; const kde = id => { const b = NASTROJE[id].b; return b === 'muz' ? `Dostaneš ju od potulného muzikanta za osem nástrojov (máš ${Math.min(8, pocet())}).` : b === 'drak' ? 'Stráži ho Dračia hora.' : b === 'oblak' ? 'Má ju harfista Tónko v Oblačnom meste. Hore ťa vyvezie dúha na námestí.' : 'Skrýva sa v truhlici, v darčeku pod stromčekom alebo v pirátskom poklade.'; };
  const karta = id => `<button class="pok ${mam(id) ? '' : 'no'} ${S.nas === id && mam(id) ? 'on' : ''} ${det === id ? 'det' : ''}" data-a="nas" data-v="${id}">${X.pic('n', id, NASTROJE[id].i)}<span>${NASTROJE[id].n}</span></button>`;
  X.albumy.push({ id: 'hud', i: '🎵', n: 'Nástroje', c: () => `${pocet()}/${IDS.length}`, html: () => `<div class="stp">${det ? `<div class="deta"><div class="${mam(det) ? '' : 'no'}">${X.pic('n', det, NASTROJE[det].i)}</div><div><strong>${NASTROJE[det].n}</strong><p>${NASTROJE[det].d}</p>${mam(det) ? '' : `<p class="note">${kde(det)}</p>`}</div>${mam(det) ? '<button class="btn" data-a="hraj">Zahrať</button>' : ''}</div>` : '<p class="note">Nástroje sa skrývajú v truhliciach, v darčekoch a v pirátskych pokladoch. Keď hrá niekto blízko teba, pridaj sa a ste kapela!</p>'}</div><div class="pok-g">${IDS.map(karta).join('')}</div>`, act: (a, v) => { if (a === 'nas') { det = v; return true; } if (a === 'hraj') { X.closeSheet(); W.hraj(det); return false; } } });
  // priečinok v batohu: ťuknutie hneď hrá
  W.bag = () => { const M = IDS.filter(mam); return `${M.length ? `<p class="note">Ťukni na nástroj, zahrá krátku pesničku a sám sa schová. Keď hráte viacerí, hudba sa zladí.</p><div class="pok-g">${M.map(karta).join('')}</div>` : '<p class="note">Zatiaľ nemáš žiadny nástroj. Skrývajú sa v truhliciach 🗝️, v darčekoch pod stromčekom 🎁 a v pirátskych pokladoch.</p>'}<div class="row"><button class="btn soft" data-a="hud">🎵 Všetkých ${IDS.length} nástrojov</button></div>`; };
  W.act = (a, v) => { if (a === 'nas') { X.closeSheet(); W.hraj(v); return true; } if (a === 'hud') { X.album.otvor('hud'); return true; } return false; };
  W.IDS = IDS; W.L = L; W.hra = hra; return W;
}
