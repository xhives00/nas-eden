// Paluba pirátskej lode: dá sa na ňu naskočiť, chodiť po nej, chytiť kormidlo a kedykoľvek vyskočiť do mora, aj počas plavby.
// Loď je buď pri móle (d), zakotvená na mori (b), alebo ju niekto kormidluje (o, ja). Kto na nej stojí, posiela ostatným polohu voči lodi.
import { KP } from './korab.js'; import { height, FARX, SIZE, ISLES, isleAt, ostrovcek } from './zem.js'; import { clamp, lerp } from './util.js';
const TAU = Math.PI * 2, KZ = -KP.kor, uhol = a => a - Math.round(a / TAU) * TAU;
// šírka trupu v mieste z a miesto, po ktoré sa dá chodiť
const sir = z => { const u = z / KP.L; return u > 1 || u < -1 ? 0 : KP.W * (u > .05 ? Math.max(.02, 1 - ((u - .05) / .95) ** 2.3) ** .62 : u < -.2 ? 1 - .2 * ((-.2 - u) / .8) ** 2 : 1); }, vnut = z => z > 6 || z < -6.15 ? 0 : sir(z) * .97 - .36, vTrupe = (x, z, m = 0) => z > -KP.L - m && z < KP.L + .3 + m && Math.abs(x) < sir(clamp(z, -KP.L, KP.L * .97)) + m;
const hrana = z => { const u = z / KP.L, k = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }; return 2.31 + 1.45 * k(-.35, -.62, u) + .9 * k(.35, 1, u) + .12 * u * u; };
const KOS = [0, 8.45, .6], VECI = [[-1.55, 2.6, .4, 2.26], [-1.15, 3.15, .4, 2.26], [1.75, -1.9, .4, 2.26], [1.35, 2.75, .52, 2.25], [0, -3.7, .36, 4], [0, .6, .3, 8.4], [0, 4.1, .27, 7]];
// výška podlahy na mieste x, z (voči lodi) pre toho, kto má nohy vo výške y
const vyska = (x, z, y) => {
  if (y > 7.6 && Math.hypot(x - KOS[0], z - KOS[2]) < .75) return KOS[1]; let h = null; const a = Math.abs(x); if (a < sir(z) - .14 && z > -6.4 && z < 6.5) h = z < -3.05 ? KP.zad : z > 3.7 ? KP.pred : a > 1.1 && a < 2.15 && z < -2.1 ? lerp(KP.pal, KP.zad, (-2.1 - z) / .95) : KP.pal;
  if (h === null) return null; if (Math.abs(a - 1.35) < .32 && Math.abs(z + .6) < .95) h = 1.86; for (const [vx, vz, r, v] of VECI) if (v < 3 && Math.hypot(x - vx, z - vz) < r && y > v - .3) h = Math.max(h, v); return y > h - .75 ? h : null;
};
export function createPaluba(X) {
  const { S, fx, sfx, toast, others } = X, W = { na: null, vo: 0, L: [] }; let T = null, duch = 0, hod = null, rad = 0;
  const lok = (p, x, z) => { const s = Math.sin(p.r), c = Math.cos(p.r), a = x - p.x, b = z - p.z; return [a * c - b * s, a * s + b * c]; }, svet = (p, x, z) => { const s = Math.sin(p.r), c = Math.cos(p.r); return [p.x + c * x + s * z, p.z - s * x + c * z]; };
  // o koľko je paluba v danom mieste vyššie, keď sa loď kolíše
  const kol = (p, x, z) => p.m ? p.m.position.y - z * Math.sin(p.m.rotation.x) + x * Math.sin(p.m.rotation.z) : 0;
  const lode = () => { const L = [], pr = (k, x, z, r, m) => L.push({ k, x, z, r, m }); if (S.ride?.k === 'lodp') pr('ja', S.x + Math.sin(S.r) * KZ, S.z + Math.cos(S.r) * KZ, S.r, X.me?.rm); for (const [id, o] of others) if (o.pk === 'lodp') { const p = o.g.position, r = o.g.rotation.y; pr('o' + id, p.x + Math.sin(r) * KZ, p.z + Math.cos(r) * KZ, r, o.rm); } for (const id in S.boats) if (S.boats[id].p) { const b = S.boats[id]; pr('b' + id, b.x, b.z, b.r, X.sea.lodka(id)); } for (const [id, b] of X.sea.korabe()) pr('d' + id, b.x, b.z, b.r, X.bobj.get(id)?.m); return L; };
  const najdi = k => W.L.find(p => p.k === k), blizka = (x, z, m) => { let q = null; for (const p of W.L) { const d = Math.hypot(p.x - x, p.z - z); if (d < m) { m = d; q = p; } } return q; };
  // kto ešte stojí na lodi p (ostatní hráči)
  const posadka = p => [...others].filter(([, o]) => o.pl?.p?.k === p.k).map(([id]) => id); W.posadka = posadka;
  W.deck = (x, z, y) => { let h = null; for (const p of W.L) { if (Math.abs(x - p.x) + Math.abs(z - p.z) > 11) continue; const [a, b] = lok(p, x, z), k = kol(p, a, b), v = vyska(a, b, y - k); if (v !== null && (h === null || v + k > h)) h = v + k; } return h; };
  W.vTrupe = (x, z, m) => W.L.some(p => Math.abs(x - p.x) + Math.abs(z - p.z) < 14 && vTrupe(...lok(p, x, z), m));
  W.volny = (x, z) => !!W.na || W.vo > 0 || W.L.some(p => Math.hypot(x - p.x, z - p.z) < 16);
  W.lode = lode; W.kde = () => { if (!W.na || !T) return null; const [a, b] = lok(T, S.x, S.z); return ['lodp', +a.toFixed(2), +(S.y - kol(T, a, b)).toFixed(2), +b.toFixed(2)]; };
  // loď vezie toho, kto na nej stojí: volá sa pred jeho vlastným pohybom
  W.vez = dt => {
    W.L = lode(); if (!W.na) { von(dt); return; } if (S.x > FARX || S.ride && !S.ride.kind || S.fly || S.mode !== 'play') { W.na = T = null; return; }
    let p = najdi(W.na); if (!p) { /* loď práve mení kormidelníka: chvíľu drží na mieste, potom sa nájde pod iným menom */ p = blizka(T.x, T.z, 9); if (p) { W.na = p.k; duch = 0; } else { duch += dt; const id = X.net.uid; if (duch > .5 && !(S.pal0 > performance.now() - 4000) && ![...others].some(([k, o]) => o.pl && Math.hypot(o.g.position.x - S.x, o.g.position.z - S.z) < 15 && k < id)) { S.pal0 = performance.now(); X.sea.zakotvi(T, T.b); } if (duch < 4) { W.L.push(T); return; } W.na = T = null; return; } }
    duch = 0; const dr = uhol(p.r - T.r); { const [a, b] = lok(T, S.x, S.z), [x, z] = svet(p, a, b); W.v = Math.hypot(p.x - T.x, p.z - T.z) / Math.max(dt, .001); S.x = x; S.z = z; S.r += dr; S.yaw += dr; if (S.fish) S.fish.r += dr; } T = { ...p, b: idLode(p) }; const [a, b] = lok(T, S.x, S.z); if (!vTrupe(a, b, .9)) { W.na = T = null; W.v = 0; }
  };
  const idLode = p => p.k[0] === 'd' ? p.k.slice(1) : p.k === 'ja' ? S.ride?.b : p.k[0] === 'o' ? others.get(p.k.slice(1))?.kb : S.boats?.[p.k.slice(1)]?.b;
  // trup je zvonka pevný: kto pláva vedľa alebo doň narazí, toho odsunie nabok
  const von = dt => { if (S.sark || S.fly || hod || S.ride && !S.ride.kind || S.x > FARX) return; for (const p of W.L) { if (Math.abs(S.x - p.x) + Math.abs(S.z - p.z) > 13) continue; const [a, b] = lok(p, S.x, S.z); if (!vTrupe(a, b, .3) || S.y - kol(p, a, b) > (vTrupe(a, b, -.2) ? (vyska(a, b, 9) ?? 2) - .8 : hrana(b) - .4)) continue; const q = a < 0 ? -1 : 1, k = Math.min(dt * 9, sir(clamp(b, -6.5, 6.3)) + .32 - Math.abs(a)); if (k > 0) [S.x, S.z] = svet(p, a + q * k, b); } };
  // chôdza: zábradlie, stožiare a sudy nepustia ďalej, zábradlie sa dá preskočiť
  W.solid = (x, z) => {
    if (!W.na || !T) { for (const p of W.L) { if (Math.abs(x - p.x) + Math.abs(z - p.z) > 13) continue; const [a, b] = lok(p, x, z), k = kol(p, a, b); if (vTrupe(a, b, .3) && S.y - k < hrana(b) - .35 && vyska(a, b, S.y - k) === null) { const [a0, b0] = lok(p, S.x, S.z); if (!vTrupe(a0, b0, .28)) return Math.abs(a0) > sir(clamp(b0, -6.5, 6.3)) ? svet(p, a0, b) : [S.x, S.z]; } } return [x, z]; }
    let [a, b] = lok(T, x, z); const [a0, b0] = lok(T, S.x, S.z), y = S.y - kol(T, a0, b0); if (y > 7.6) { const d = Math.hypot(a - KOS[0], b - KOS[2]); if (S.vy === 0 && d > .42) { a = KOS[0] + (a - KOS[0]) * .42 / d; b = KOS[2] + (b - KOS[2]) * .42 / d; } return svet(T, a, b); }
    for (const [vx, vz, r, v] of VECI) { const d = Math.hypot(a - vx, b - vz), R = r + (v > 3 ? .28 : .12); if (d < R && y < v - .3 && d > .01) { a = vx + (a - vx) * R / d; b = vz + (b - vz) * R / d; } }
    // schod vyšší ako po kolená je stena
    if (vyska(a, b, y) === null && vTrupe(a, b, -.15)) { if (vyska(a0, b, y) !== null) a = a0; else if (vyska(a, b0, y) !== null) b = b0; else { a = a0; b = b0; } }
    if (y < hrana(b) - .1) { b = clamp(b, -6.1, 5.95); const m = Math.max(.12, vnut(b)); if (Math.abs(a) > m) a = clamp(a, -m, m); } return svet(T, a, b);
  };
  // po pohybe: stojí na palube, alebo z nej práve vyskočil?
  W.stoj = swim => { if (S.x > FARX || hod) return; if (W.na && S.vy === 0) { const [a, b] = lok(T, S.x, S.z); if (vyska(a, b, S.y - kol(T, a, b) + .35) === null) { W.na = T = null; W.v = 0; W.bol = true; } } if (S.vy === 0 && !W.na && !(S.ride && !S.ride.kind)) { for (const p of W.L) { if (Math.abs(S.x - p.x) + Math.abs(S.z - p.z) > 11) continue; const [a, b] = lok(p, S.x, S.z), k = kol(p, a, b), v = vyska(a, b, S.y - k + .1); if (v !== null && Math.abs(v + k - S.y) < .5) { W.na = p.k; T = { ...p, b: idLode(p) }; uvitaj(); break; } } } if (W.na) W.vo = 0; else if (swim) { if (W.bol) W.vo = .01; } else if (S.vy === 0 && S.act !== 'swim') W.vo = 0; W.bol = !!W.na || W.bol && !(S.vy === 0 && !swim); if (S.ride && !S.ride.kind) { W.vo = 0; W.bol = false; } };
  const uvitaj = () => { sfx.land(.5); if (rad++) return; toast('🏴‍☠️ Vitaj na palube! Pri kormidle sa dá kormidlovať, cez zábradlie vyskočíš do mora.', 'big'); };
  // skok oblúkom: na palubu, do koša, do mora alebo na breh; c = [x, z] vo svete, alebo miesto na lodi
  const let_ = q => { hod = { t: 0, a: S.x, b: S.z, y0: S.y, d: .6, v: 2.4, ...q }; S.vy = -.01; S.auto = null; sfx.jump(); if (S.ride?.kind) X.getOff(); if (S.fish) X.lov.stop(); X.push(true); };
  W.hop = dt => { if (!hod) return false; const h = hod; if (S.mode !== 'play' || S.x > FARX || S.ride) { hod = null; return false; } h.t = Math.min(1, h.t + dt / h.d); let c = h.c, y1 = h.y1 ?? 0; if (h.k) { const p = najdi(h.k) || blizka(S.x, S.z, 40); if (!p) { hod = null; return false; } h.k = p.k; const k = kol(p, h.l[0], h.l[1]); c = svet(p, ...h.l); y1 = (vyska(h.l[0], h.l[1], h.l[2] ?? 3) ?? KP.pal) + k; if (h.od) { const [a, b] = svet(p, ...h.od); h.a = a; h.b = b; } S.r += clamp(uhol(Math.atan2(c[0] - S.x, c[1] - S.z) - S.r), -9 * dt, 9 * dt); } S.x = lerp(h.a, c[0], h.t); S.z = lerp(h.b, c[1], h.t); S.y = lerp(h.y0, y1, h.t) + Math.sin(h.t * Math.PI) * h.v; S.vy = -.01; S.pt = S.pad = S.padZ = 0; if (h.t >= 1) { hod = null; if (h.k) { S.vy = 0; S.y = y1; const p = najdi(h.k); W.na = h.k; T = { ...p, b: idLode(p) }; W.vo = 0; uvitaj(); } h.f?.(); X.push(true); } else if (W.na) { W.na = T = null; W.bol = true; } return true; };
  W.leti = () => !!hod;
  // naskočiť: z móla, z vody, z loďky aj z chrbta delfína
  const naskoc = p => { const r = S.ride, [a, b] = lok(p, S.x, S.z); if (r?.boat && !r.sea) X.net.set('game/boats/' + X.net.uid, { x: +S.x.toFixed(1), z: +S.z.toFixed(1), r: +(S.r % 6.283).toFixed(2) }); if (r?.kind) X.getOff(); if (r) { S.ride = null; if (r.sea) { sfx.splash(.6); X.fly('👋'); } } if (S.y < .3) fx.splash(S.x, S.z, 10, 3); let_({ k: p.k, l: [clamp(a, -.9, .9), clamp(b, -1.7, 2.2)], d: .62, v: 1.9 }); };
  W.naskoc = () => { if (W.na || hod) return null; const plytko = height(S.x, S.z) < 1.1; for (const p of W.L) { if (p.k === 'ja') continue; const d = X.sea.odTrupu(p, S.x, S.z), ide = p.k[0] === 'o' && (others.get(p.k.slice(1))?.ps || 0) > 2; if (S.y < 4 && d < (ide ? 9 : p.k[0] === 'd' ? 4 : plytko ? 9.5 : 5)) return { i: '🏴‍☠️', n: 'Naskočiť', f: () => { const q = najdi(p.k) || blizka(p.x, p.z, 30); if (q) naskoc(q); } }; } return null; };
  // čo sa dá robiť na palube
  W.target = () => {
    if (hod) return null; if (!W.na || !T) return null; const [a, b] = lok(T, S.x, S.z), y = S.y - kol(T, a, b), t = performance.now();
    if (y > 7.6) return { i: '🌊', n: 'Skok do mora!', f: () => { const q = Math.cos(S.r - T.r) * .4 + 1, e = uhol(S.r - T.r) >= 0 ? 1 : -1; let_({ c: svet(T, e * (6.2 + q), .6 + Math.cos(S.r - T.r) * 3), y1: -.2, d: 1.35, v: 3.2, f: () => { sfx.splash(1.5); fx.splash(S.x, S.z, 34, 6.5); X.buzz(40); X.say('🤩'); W.vo = .01; } }); } };
    if (T.k[0] !== 'o' && b < -3.1 && Math.hypot(a, b + 4.2) < 1.75) return { i: '🧭', n: 'Kormidlovať', f: () => kormidlo() };
    if (Math.hypot(a, b - .6) < 1.05 && y < 3) return { i: '🔭', n: 'Do koša', f: () => let_({ k: T.k, l: [KOS[0], KOS[2] - .25, 8.4], od: [a, b], d: .95, v: .9 }) };
    const v = W.v || 0; if (v < 1.5) { const q = X.sea.breh(S.x, S.z); if (q && (Math.abs(a) > .7 || !posadka(T).length)) return { i: '🏖️', n: 'Vystúpiť', f: () => let_({ c: q, y1: Math.max(.3, height(...q), X.sea.onPier(...q) ?? 0), d: .7, v: 2.2, f: () => { S.vy = 0; X.sea.found(); } }) }; }
    if (Math.abs(a) > vnut(b) - .75 && b < 5 && (a > 0 ? 1 : -1) * Math.sin(S.r - T.r) > .35) return { i: '🌊', n: 'Do mora!', f: () => { const e = a > 0 ? 1 : -1; let_({ c: svet(T, e * (sir(b) + 1.9), b), y1: -.2, d: .62, v: 1.9, f: () => { sfx.splash(1); fx.splash(S.x, S.z, 18, 4.4); W.vo = .01; } }); } };
    return t < (W.pt || 0) ? null : { i: '🏴‍☠️', n: 'Ahoj, piráti!', f: () => { W.pt = t + 5000; X.say(X.any(['Ahoj! 🏴‍☠️', 'Jo-ho-hó! 🦜', 'Zem na obzore! 🔭', 'Plnou parou! 🌊'])); sfx.chichot(.8); } };
  };
  const kormidlo = async () => { const p = T && najdi(W.na); if (!p || p.k[0] === 'o') return; const id = p.k.slice(1); if (p.k[0] === 'd' && S.builds[id]?.bad) { sfx.no(); return toast('🔧 Loď treba najprv opraviť.'); } if (p.k[0] === 'b') { let ok = false, b0; await X.net.tx('game/boats/' + id, v => { ok = !!v; b0 = v || b0; return ok ? null : undefined; }); if (!ok) return; W.na = T = null; X.sea.boardK({ x: p.x, z: p.z, r: p.r }, b0?.b); } else { W.na = T = null; X.sea.boardK({ x: p.x, z: p.z, r: p.r }, id); } };
  // pustiť kormidlo: loď zostane stáť a kto bol pri kormidle, stojí na palube
  W.pusti = () => { const p = { x: S.x + Math.sin(S.r) * KZ, z: S.z + Math.cos(S.r) * KZ, r: S.r }, b = S.ride.b, k = X.sea.zakotvi(p, b); S.ride = null; S.bv = 0; S.vy = 0; W.L = lode(); const q = najdi(k) || blizka(p.x, p.z, 9); if (q) { T = { ...q, b }; W.na = q.k; [S.x, S.z] = svet(q, 0, -4.55); S.y = KP.zad + kol(q, 0, -4.55); rad++; } sfx.zvoncek(.6); toast('⚓ Loď stojí. Kto chce, môže sa chopiť kormidla.'); X.push(true); return true; };
  // ostatní hráči na palube: ich miesto sa počíta voči lodi, takže sa hýbu spolu s ňou bez trhania
  W.ostatni = dt => {
    if (S.ride?.k === 'lodp') { const p = najdi('ja'); if (p) { p.x = S.x + Math.sin(S.r) * KZ; p.z = S.z + Math.cos(S.r) * KZ; p.r = S.r; } }
    for (const [id, o] of others) { const q = S.pos[id], v = q?.v; if (!v || v[0] !== 'lodp' || q.x > FARX) { if (o.pl) o.pl = null; continue; } let p = o.pl && najdi(o.pl.p.k); if (p && o.pl.n !== v) { const c = svet(p, v[1], v[3]); if (Math.hypot(c[0] - q.x, c[1] - q.z) > 24) p = null; } if (!p) { let m = 30; for (const L of W.L) { const c = svet(L, v[1], v[3]), d = Math.hypot(c[0] - q.x, c[1] - q.z); if (d < m) { m = d; p = L; } } } if (!p) { if (o.pl && (o.pl.d = (o.pl.d || 0) + dt) < 4) p = o.pl.p; else { o.pl = null; continue; } } const n = !o.pl, l = (o.pl ||= { a: v[1], y: v[2], b: v[3] }), k = n ? 1 : Math.min(1, dt * 9); l.p = p; l.n = v; l.a = lerp(l.a, v[1], k); l.y = lerp(l.y, v[2], k); l.b = lerp(l.b, v[3], k); const [x, z] = svet(p, l.a, l.b); o.g.position.set(x, l.y + kol(p, l.a, l.b), z); }
  };
  // kto vyskočil ďaleko od brehu, môže plávať, ako chce, a naskočiť späť. Delfín (src/plavidla.js) ho na palubu vyhodí, až keď je vo vode veľmi dlho.
  W.vyhod = p => let_({ k: p.k, l: [0, 1.7], d: 1.9, v: 9 });
  // opustená loď sa po čase vráti k svojmu mólu
  let ct = 20; W.tick = dt => { if ((ct -= dt) > 0) return; ct = 20; const now = X.net.now(); for (const id in S.boats) { const b = S.boats[id]; if (!b.p || !b.t || now - b.t < 15 * 6e4 || !S.builds[b.b]) continue; if (Object.values(S.pos).some(p => Math.hypot(p.x - b.x, p.z - b.z) < 90) || Math.hypot(S.x - b.x, S.z - b.z) < 90) continue; X.net.tx('game/boats/' + id, v => v && v.t === b.t ? null : undefined); } };
  Object.defineProperty(W, 'T', { get: () => T }); W.lok = lok; W.svet = svet; W.najdi = najdi; W.vyska = vyska; return W;
}
