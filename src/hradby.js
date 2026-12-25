// Hruhrady: dva hrady, z každého chodia škriatkovia búchať na bránu toho druhého. Hráči strieľajú z luku a z mrkvovej kuše.
// Nikomu sa nič nestane: kto dostane zásah, odletí v bubline domov.
import * as T from 'three'; import { mesh, label, clamp, lerp } from './util.js'; import { ARENA } from './world.js'; import { skriatok } from './skriatok.js'; import { skin } from './body.js'; import { dom } from './models.js';
const X = ARENA, HX = 12.9, GX = 10.7, DRAHY = [-5.6, 0, 5.6], HP = 100, MAXU = 26, R = Math.random, two = f => [...f(1), ...f(-1)];
export const FARBA = ['#ff6b7f', '#5b8def'];
// druhy: 0 obyčajný, 1 obor (za koláč), 2 šprintér; srdcia, rýchlosť, koľko uberie jedno zabúchanie, veľkosť
const DRUH = [[2, 1.6, 2, 1.7], [7, 1, 6, 3], [1, 2.8, 2, 1.35]];
// zbrane: rýchlosť, let v sekundách, zásah škriatka, zásah hradu, prelet cez viacerých
export const ZBRAN = { luk: [23, .7, 1, .16, false], kus: [17, 1, 2, 1.6, true] };
const st = v => +v.toFixed(2), brana = t => X + (t ? GX : -GX);
export const start = (m, uid, i, t) => [X + (t ? 7.6 : -7.6) + (i % 2) * 1.4 - .7, 6 - (i % 5) * 2.8];
export const drzSa = (x, z) => [clamp(x, X - 10.1, X + 10.1), clamp(z, -8.6, 9.4)];
// ---------- pravidlá (počíta telefón zakladateľa) ----------
export function init(M, s, now) { M.U = {}; M.vlna = 0; s.hp = [HP, HP]; s.score = { k0: HP, k1: HP }; s.u = {}; s.sip = {}; s.cd = {}; s.kol = {}; M.dalsi = 0; M.kolac = now + 16000; }
export function adopt(M, s) { for (const k of ['u', 'sip', 'cd', 'kol']) s[k] ??= {}; s.hp ??= [HP, HP]; M.U = {}; for (const k in s.u) { const [t, x, z, h, d, l] = String(s.u[k]).split(',').map(Number); M.U[k] = { t, x: X + x, z, h, d, l, b: 0, kn: 0 }; } M.dalsi = 0; M.kolac = 0; M.vlna = M.vlna || 6; }
const pusti = (M, s, t, d, l) => { if (Object.values(M.U).filter(u => u.t === t).length >= MAXU / 2) return; M.U['u' + s.n++] = { t, d, l, x: brana(t), z: DRAHY[l] * .35 + (R() - .5) * 1.2, h: DRUH[d][0], b: 0, kn: 0, o: (R() - .5) * 1.1 }; };
export function step(M, m, s, pos, ids, dt, now, go, fx) {
  const U = M.U, el = (now - m.start) / 1000, dist = (a, b, c, d) => Math.hypot(a - c, b - d), uber = (t, n) => { s.hp[t] = Math.max(0, s.hp[t] - n); };
  // vlny: obaja dostanú rovnaké dráhy, aby bol začiatok spravodlivý
  if (now > (M.dalsi || 0)) { const v = M.vlna++; M.dalsi = now + (el > 130 ? 4600 : 5600); const n = el > 140 ? 4 : el > 70 ? 3 : 2 + (v % 3 === 2 ? 1 : 0), a = Math.floor(R() * 3); for (let i = 0; i < n; i++) for (const t of [0, 1]) pusti(M, s, t, v % 4 === 3 && i === 0 ? 2 : 0, i === 0 ? a : (a + 1 + Math.floor(R() * 2)) % 3); fx('pop'); }
  // koláč uprostred: kto ho vezme, tomu príde na pomoc obor
  if (now > M.kolac && !Object.keys(s.kol).length) { M.kolac = now + 17000; const i = s.n++; s.kol['p' + i] = { i, x: st(X + (R() - .5) * 5), z: st((R() - .5) * 13), t: now + 900 }; }
  for (const k in s.kol) for (const id of ids) if (now > s.kol[k].t && dist(pos[id][0], pos[id][1], s.kol[k].x, s.kol[k].z) < 1.4) { delete s.kol[k]; const t = m.players[id].team; pusti(M, s, t, 1, 1); s.sprava = s.n++ + ':' + t; M.kolac = now + 14000; fx('win'); break; }
  const zasah = (k, n) => { const u = U[k]; u.h -= n; if (u.h <= 0) delete U[k]; };
  for (const k in U) {
    const u = U[k]; if (!u) continue; const [, v, sila] = DRUH[u.d], cx = brana(1 - u.t), sm = u.t ? -1 : 1; if (u.b > now) continue;
    // stretnutie so škriatkom druhého hradu: vankúšová bitka
    let e = null, ed = 1.35 + (u.d === 1 ? .7 : 0); for (const j in U) { const q = U[j]; if (q.t === u.t) continue; const d = dist(u.x, u.z, q.x, q.z); if (d < ed) { ed = d; e = j; } }
    if (e) { u.b = now + 850; zasah(e, u.d === 1 ? 2 : 1); fx('vankus'); continue; }
    if (Math.abs(u.x - cx) < 1.15) { u.b = now + 1150; uber(1 - u.t, sila); fx('hammer'); if (++u.kn >= 4) delete U[k]; continue; }
    // objatie: hráč na chvíľu sadne na zadok
    let hit = 0; for (const id of ids) if (m.players[id].team !== u.t && (s.frz[id] || 0) < now - 2600 && dist(u.x, u.z, pos[id][0], pos[id][1]) < (u.d === 1 ? 1.35 : .95)) { s.frz[id] = now + 1300; u.b = now + 700; fx('splat'); if (u.d !== 1) zasah(k, 1); hit = 1; break; } if (hit) continue;
    const zc = Math.abs(u.x - cx) < 4.4 ? DRAHY[u.l] * .3 : DRAHY[u.l] + (u.o || 0); u.x += sm * v * dt; u.z += clamp(zc - u.z, -v * .8 * dt, v * .8 * dt);
  }
  const strel = (id, k, x, z, r) => { const cd = k === 'kus' ? 2100 : 380, c = id + k; if ((s.cd[c] || 0) > now || (s.frz[id] || 0) > now) return; s.cd[c] = now + cd; const i = s.n++; s.sip['b' + i] = { i, id, k, x: st(x), z: st(z), r: +r.toFixed(3), t: now }; };
  for (const k in M.shots || {}) { const b = M.shots[k]; if (!ZBRAN[b.k] || M.seen.has(k)) continue; M.seen.add(k); if (m.players[b.id] && !m.players[b.id].ref) strel(b.id, b.k, b.x, b.z, b.r); }
  for (const k in s.sip) {
    const b = s.sip[k], [v, L, n, hr, cez] = ZBRAN[b.k] || ZBRAN.luk, u = (now - b.t) / 1000, t = m.players[b.id]?.team ?? 0; if (u > L) { delete s.sip[k]; (M.pr ??= {})[k] = null; continue; } const W = (M.pr ??= {})[k] ??= { u: 0, z: {} };
    kon: for (let w = W.u; w <= u + .001; w += .035) { const x = b.x + Math.sin(b.r) * v * w, z = b.z + Math.cos(b.r) * v * w; for (const j in U) { const q = U[j]; if (q.t === t || W.z[j] || dist(x, z, q.x, q.z) > (q.d === 1 ? 1.45 : .95)) continue; W.z[j] = 1; zasah(j, n); fx('pop'); if (!cez) { delete s.sip[k]; break kon; } } if (Math.abs(x - X) > GX - .4 && (x > X ? 1 : 0) !== t && Math.abs(z) < 4.6) { uber(1 - t, hr); s.tuk = b.i; delete s.sip[k]; break; } } W.u = u;
  }
  // pomocníci: strážia svoju bránu, a keď je pokoj, strieľajú na druhý hrad
  for (const id in s.bots) {
    if (!pos[id]) continue; const [x, z] = pos[id], t = m.players[id].team, h = id.charCodeAt(3) % 5; let e = null, b = 1e9; for (const j in U) { const q = U[j]; if (q.t === t) continue; const d = dist(x, z, q.x, q.z) + Math.abs(q.x - brana(t)) * .6; if (d < b) { b = d; e = q; } } const pie = h % 2 === 0 && Object.values(s.kol)[0];
    if (pie) go[id] = [pie.x, pie.z]; else if (e) go[id] = [clamp(e.x + (t ? 6 : -6), X - 9.6, X + 9.6), e.z + Math.sin(now / 900 + h) * 1.6]; else go[id] = [X + (t ? 1 : -1) * (h % 2 ? 1 : 5), Math.sin(now / 2500 + h * 2) * 5];
    const c = (M.bc ??= {}); if ((c[id] || 0) > now) continue; c[id] = now + 750 + R() * 800; const cil = e && dist(x, z, e.x, e.z) < 12 ? [e.x, e.z] : dist(x, z, brana(1 - t), 0) < 15 ? [brana(1 - t), 0] : null; if (cil) strel(id, R() < .16 ? 'kus' : 'luk', x, z, Math.atan2(cil[0] - x, cil[1] - z) + (R() - .5) * .2);
  }
  s.u = {}; for (const k in U) { const u = U[k]; s.u[k] = [u.t, st(u.x - X), st(u.z), u.h, u.d, u.l, u.b > now ? 1 : 0].join(); } s.score = { k0: Math.ceil(s.hp[0]), k1: Math.ceil(s.hp[1]) };
  return s.hp[0] <= 0 || s.hp[1] <= 0;
}
// ---------- vzhľad ----------
const SIP = [['c', '#c98f55', 0, 0, 0, .035, .9, .035, Math.PI / 2], ['s', '#ff5f7f', 0, 0, .5, .13, .13, .1], ...two(q => [['b', '#ffffff', 0, .06 * q, -.4, .02, .1, .22]]), ['b', '#ffe066', .06, 0, -.4, .1, .02, .22]], MRK = [['k', '#ff9a3d', 0, 0, .1, .2, .95, .2, Math.PI / 2], ...[0, 1, 2].map(i => ['s', '#5fb85a', (i - 1) * .1, .05, -.5, .07, .07, .22])];
const LUK = [['t', '#a86f42', 0, 0, 0, .34, .34, .34, 0, Math.PI / 2], ['b', '#fff6e0', 0, 0, -.02, .015, .66, .015], ['s', '#ff6b7f', 0, 0, .33, .07]], KOLAC = [['c', '#e8a95a', 0, .25, 0, .62, .3, .62], ['t', '#f6c983', 0, .42, 0, .55, .55, .5, Math.PI / 2], ['s', '#ff5f7f', 0, .46, 0, .44, .2, .44], ['s', '#ffffff', 0, .68, 0, .2, .16, .2], ['s', '#ff3f5f', 0, .84, 0, .1]];
const O = new T.Object3D();
export function open(M, g, m) {
  const V = M.hv = { p: new Map(), let: [], hp: [HP, HP], bub: [], k: 0 }; V.hrad = [0, 1].map(t => { const [o] = dom('zamok'); o.scale.setScalar(.6); o.position.set(t ? HX : -HX, 0, -.2); o.rotation.y = t ? -Math.PI / 2 : Math.PI / 2; g.add(o); return o; });
  g.add(mesh([...[0, 1].flatMap(t => { const s = t ? 1 : -1, c = FARBA[t]; return [['b', c, s * (GX - 1.6), .03, 0, 2.6, .05, 3.4], ...[-7.4, 7.4].flatMap(z => [['c', '#c99a6b', s * 11.4, 1.7, z, .1, 3.4, .1], ['b', c, s * 11.4 - s * .02, 2.7, z + .55, .05, 1.1, 1], ['k', c, s * 11.4, 1.95, z + .55, .3, .5, .3, Math.PI], ['s', '#ffd84a', s * 11.4, 3.45, z, .17]])]; }), ...DRAHY.flatMap(z => Array.from({ length: 9 }, (_, i) => ['c', '#f3e2b0', -8 + i * 2, .025, z + Math.sin(i * 1.7) * .25, .62, .03, .42]))], false));
  V.G = [0, 1].map(t => { const q = new T.InstancedMesh(skriatok(FARBA[t], ['#fff0d8', '#e6f0ff'][t], false, 'hore'), skin, MAXU + 12); q.frustumCulled = false; q.count = 0; g.add(q); return q; });
  V.B = new T.InstancedMesh(new T.SphereGeometry(1, 18, 12), new T.MeshLambertMaterial({ color: '#d9f4ff', transparent: true, opacity: .34, depthWrite: false }), 16); V.B.count = 0; V.B.frustumCulled = false; g.add(V.B);
  V.bar = [0, 1].map(t => { const mk = (c, h) => { const s = new T.Sprite(new T.SpriteMaterial({ color: c, depthTest: false })); s.center.set(0, .5); s.scale.set(4, h, 1); s.position.set((t ? HX - .8 : -HX + .8) - 2, 6.7, 0); s.renderOrder = h < .5 ? 6 : 5; g.add(s); return s; }; const a = mk('#ffffff', .62), b = mk(FARBA[t], .4); b.position.x += .1; a.position.x -= 0; return b; });
}
export function close(M) { const V = M.hv; if (!V) return; for (const q of [...V.G, V.B]) q.dispose(); V.bar.forEach(b => b.material.dispose()); M.hv = null; }
export function draw(M, m, s, dt, ch, now) {
  const V = M.hv; if (!V) return; const t = now / 1000 % 10000, P = V.p, seen = new Set(), n = [0, 0], fx = M.fx, put = (u, x, y, z, r, k, rx = 0, rz = 0) => { const q = V.G[u], i = n[u]; if (i >= q.instanceMatrix.count) return; n[u]++; O.position.set(x, y, z); O.rotation.set(rx, r, rz); O.scale.setScalar(k); O.updateMatrix(); q.setMatrixAt(i, O.matrix); };
  for (const k in s.u || {}) { const [u, x, z, h, d, l, b] = String(s.u[k]).split(',').map(Number), D = DRUH[d]; seen.add(k); let q = P.get(k); if (!q) P.set(k, q = { x, z, u, d, h, f: +k.slice(1) * 1.7, bj: 0 }); const sm = u ? -1 : 1; if (!b) q.x += sm * D[1] * dt; const w = Math.min(1, dt * 6); q.x = lerp(q.x, x + (b ? 0 : sm * D[1] * .1), w); q.z = lerp(q.z, z, w); if (h < q.h) { q.bj = 1; q.h = h; } q.b = b; q.bj = Math.max(0, q.bj - dt * 3.4);
    const hop = Math.abs(Math.sin(t * (b ? 13 : 8.5) + q.f)); put(u, q.x, hop * (b ? .1 : .2), q.z, sm > 0 ? Math.PI / 2 : -Math.PI / 2, D[3] * (1 + q.bj * .22), b ? .3 * hop : .06, Math.sin(t * 8.5 + q.f) * .12); }
  // zasiahnutí odletia v bubline
  for (const [k, q] of P) if (!seen.has(k)) { P.delete(k); if (m.state !== 'end' && V.let.length < 14) { V.let.push({ ...q, t: 0 }); fx?.hearts?.(X + q.x, 1.2, q.z, 2); } }
  let bi = 0; V.let = V.let.filter(q => (q.t += dt) < 1.9); for (const q of V.let) { const y = .3 + q.t * q.t * 2.6 + q.t, k = DRUH[q.d][3] * Math.min(1, 2.1 - q.t); put(q.u, q.x + Math.sin(q.t * 4 + q.f) * .3, y, q.z, q.t * 5, k * .9); if (bi < 16) { O.position.set(q.x + Math.sin(q.t * 4 + q.f) * .3, y + .6 * k, q.z); O.rotation.set(0, 0, 0); O.scale.setScalar(1.02 * k); O.updateMatrix(); V.B.setMatrixAt(bi++, O.matrix); } }
  for (const u of [0, 1]) { V.G[u].count = n[u]; V.G[u].instanceMatrix.needsUpdate = true; } V.B.count = bi; V.B.instanceMatrix.needsUpdate = true;
  // strely
  for (const b of Object.values(s.sip || {})) { const Z = ZBRAN[b.k] || ZBRAN.luk, u = (now - b.t) / 1000; if (u < 0 || u > Z[1]) continue; const o = M.obj('b' + b.i, () => mesh(b.k === 'kus' ? MRK : SIP)), w = u / Z[1]; o.position.set(b.x + Math.sin(b.r) * Z[0] * u, 1.05 + Math.sin(w * Math.PI) * (b.k === 'kus' ? .35 : .9) - w * .25, b.z + Math.cos(b.r) * Z[0] * u); o.rotation.set(-Math.cos(w * Math.PI) * .3, b.r, b.k === 'kus' ? t * 14 : 0, 'YXZ'); }
  for (const p of Object.values(s.kol || {})) { const o = M.obj('k' + p.i, () => mesh(KOLAC)), a = clamp((p.t - now) / 900, 0, 1); o.position.set(p.x, .25 + a * a * 9 + Math.sin(t * 3) * .12, p.z); o.rotation.y = t * 1.3; o.scale.setScalar(1.25); M.obj('kt' + p.i, () => label('Koláč privolá obra!', { size: 40, h: .62 })).position.set(p.x, 2.3 + a * a * 9, p.z); }
  // luk v ruke každého strelca
  for (const id in m.players) { if (m.players[id].ref) continue; const c = ch(id); if (!c) continue; const o = M.obj('z' + id, () => mesh(LUK)), g = c.g, a = g.rotation.y; o.position.set(g.position.x + Math.sin(a) * .62 + Math.cos(a) * .42, g.position.y + .78, g.position.z + Math.cos(a) * .62 - Math.sin(a) * .42); o.rotation.y = a; }
  // hrady: ukazovateľ sily, zatrasenie a konfety pri zásahu
  for (const q of [0, 1]) { const h = s.hp?.[q] ?? HP, V0 = V.hp[q]; if (V0 - h > .9) { V.hrad[q].tr = .4; fx?.dust?.(X + (q ? GX : -GX), 1, (R() - .5) * 3, 8, '#fff2d6', 1.4, 2.4); } V.hp[q] = h; V.bar[q].scale.x = Math.max(.001, 3.8 * h / HP); const o = V.hrad[q]; o.tr = Math.max(0, (o.tr || 0) - dt); o.rotation.z = Math.sin(t * 46) * .02 * (o.tr > 0 ? 1 : 0); if (h <= 0) { o.pad = Math.min(1, (o.pad || 0) + dt * .7); o.scale.set(.6, .6 * (1 - o.pad * .45), .6); if (R() < dt * 9) fx?.confetti?.(X + (q ? HX : -HX) + (R() - .5) * 6, 4 + R() * 2, (R() - .5) * 6, 6); } }
  if (s.sprava && s.sprava !== V.spr) { V.spr = s.sprava; M.hlas?.(+s.sprava.split(':')[1]); }
}
// kam mieriť: najbližší škriatok pred hráčom, inak brána druhého hradu, keď je na dostrel
export function mier(M, m, S, uid) { const V = M.hv, t = m.players[uid]?.team; let r = S.r, b = 1e9; const skus = (x, z, k) => { const dx = X + x - S.x, dz = z - S.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz), u = Math.abs(Math.atan2(Math.sin(a - S.r), Math.cos(a - S.r))); if (d > 15.5 || u > 1.25) return; const w = d + u * 5 + k; if (w < b) { b = w; r = a; } }; for (const q of V?.p.values() || []) if (q.u !== t) { const sm = q.u ? -1 : 1, d = Math.hypot(X + q.x - S.x, q.z - S.z) / 22; skus(q.x + (q.b ? 0 : sm * DRUH[q.d][1] * (d + .16)), q.z, 0); } skus(t ? -GX : GX, clamp(S.z, -2.5, 2.5), 7); return r; }
