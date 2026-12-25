// Veľký šarkan: občas preletí ponad celý svet. Koniec jeho šnúrky ide tak vysoko, že ho dočiahne len ten, kto práve stojí na vrchole kopca.
import * as T from 'three'; import { geo, mat, clamp, lerp, smooth, angLerp } from './util.js'; import { height, FARX, HORA, ISLES } from './zem.js'; import { spoj, lano } from './korab.js';
const PI = Math.PI, TAU = PI * 2, R = Math.random, two = f => [...f(1), ...f(-1)], rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat(), RB = ['#ff7a7f', '#ffb35c', '#ffe066', '#7fe39a', '#6bb8ff', '#c39bff'];
const O = id => ISLES.find(I => I.id === id), kop = (id, i) => { const I = O(id); return [I.x + I.H[i][0], I.z + I.H[i][1]]; };
// zastávky: vrcholy kopcov v záhrade a na ostrovoch. Medzi nimi letí vysoko, nad vrcholom na chvíľu zastane
const Z = [[-102, -84], kop('lad', 0), [HORA.x + 4, HORA.z + 4], kop('cuk', 0), [-104, 86], kop('pir', 0), kop('ostrov', 0), kop('skr', 0), [112, 22], kop('hrib', 0), [66, -108], [-102, -84]];
const STOJ = 6.5, RYCH = 12.5, PAUZA = 100, NAD = 2.55, VYS = 27; // sekundy nad kopcom, priemerná rýchlosť, prestávka medzi letmi, výška šnúrky nad vrcholom, výška šarkana nad šnúrkou
const PLAN = (() => { let t = 8; return Z.map((p, i) => { const q = Z[i + 1], a = t; t += STOJ; const D = q ? Math.hypot(q[0] - p[0], q[1] - p[1]) / RYCH : 14, o = { p, q, a, b: t, c: t + D, r: q ? Math.atan2(q[0] - p[0], q[1] - p[1]) : 0 }; t += D; return o; }); })(), DLH = PLAN.at(-1).c, CYK = DLH + PAUZA;
let vrch = null; const VR = i => (vrch ||= Z.map(p => Math.max(...[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => height(p[0] + a, p[1] + b))) + NAD))[i];
// kde je koniec šnúrky v čase now: x, y, z, smer, w (1 letí, menej = prilieta alebo odlieta do oblakov), nad ktorým kopcom stojí
export const kdeSarkan = now => {
  const s = now / 1000 % CYK; if (s >= DLH) return null; const i = Math.max(0, PLAN.findLastIndex(q => s >= q.a)), q = PLAN[i], pr = PLAN[i - 1]; if (s < q.a) { const u = 1 - s / q.a; return { x: q.p[0], y: VR(0) + u * u * 90, z: q.p[1], r: q.r, w: 1 - u, st: -1 }; }
  if (s < q.b) return { x: q.p[0], y: VR(i) + Math.sin(s * 1.6) * .12, z: q.p[1], r: angLerp(pr ? pr.r : q.r, q.q ? q.r : pr.r, smooth(0, 1, (s - q.a) / STOJ)), w: 1, st: i, za: q.b - s };
  const u = (s - q.b) / (q.c - q.b); if (!q.q) return { x: q.p[0] + Math.sin(pr.r) * u * u * 60, y: VR(i) + u * u * 100, z: q.p[1] + Math.cos(pr.r) * u * u * 60, r: pr.r, w: 1 - u, st: -1 };
  const k = smooth(0, 1, u); return { x: lerp(q.p[0], q.q[0], k), y: lerp(VR(i), VR(i + 1), k) + 60 * k * (1 - k), z: lerp(q.p[1], q.q[1], k), r: q.r, w: 1, st: -1, do: i + 1 };
};
const LAT = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }), PEV = new T.MeshLambertMaterial({ vertexColors: true, fog: false });
function tvar() {
  // plátno: štyri polia s dúhovými pásmi, mierne prehnuté
  const P = [], C = [], c = new T.Color(), H = [0, 6.4], D = [0, -7], S_ = 4.9, Y = 1.7, bod = (s, v, u) => { const y = v > 0 ? lerp(Y, H[1], v) : lerp(Y, D[1], -v), w = S_ * (1 - Math.abs(v)); return [s * u * w, y, -Math.abs(u) * w * .16 + Math.abs(v) * .5]; }, tri = (a, b, d, f) => { P.push(...a, ...b, ...d); c.set(f); for (let i = 0; i < 3; i++) C.push(c.r, c.g, c.b); };
  for (const s of [1, -1]) for (const h of [1, -1]) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const v0 = h * i / 6, v1 = h * (i + 1) / 6, u0 = j / 4, u1 = (j + 1) / 4, f = RB[((h > 0 ? i : i + 3) + (s > 0 ? 0 : 0)) % 6], q = [bod(s, v0, u0), bod(s, v0, u1), bod(s, v1, u1), bod(s, v1, u0)]; tri(q[0], q[1], q[2], f); tri(q[0], q[2], q[3], f); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); g.setIndex(P.map((_, i) => i).slice(0, P.length / 3));
  const tv = geo([lano([0, -7, .55], [0, 6.4, .55], .13, '#a87448'), lano([-4.9, 1.7, -.75], [0, 1.7, .12], .11, '#a87448'), lano([4.9, 1.7, -.75], [0, 1.7, .12], .11, '#a87448'), ...[[0, 6.4, .5], [4.9, 1.7, -.8], [-4.9, 1.7, -.8], [0, -7, .5]].map(p => ['S', '#ffd84a', ...p, .34]),
    ...two(s => [['S', '#ffffff', s * 1.15, 2.2, .3, .82, .95, .28], ['s', '#3a3040', s * 1.02, 2.1, .55, .42, .52, .16], ['l', '#fff', s * .88, 2.35, .7, .16], ['s', '#ff9ecb', s * 2.2, 1, .12, .5, .32, .14], ['s', RB[s > 0 ? 0 : 4], s * 5.2, .9, -.8, .16, .8, .16], ['s', RB[s > 0 ? 2 : 5], s * 5.35, .2, -.8, .14, .6, .14]]), ...rep(11, i => { const a = PI * (1.12 + i * .076); return [['s', '#d9485f', Math.cos(a) * 1.35, .75 + Math.sin(a) * .95, .42, .2, .17, .14]]; })]);
  return [g, tv];
}
const masla = i => geo([['s', '#fff6ea', 0, 0, 0, .2], ...two(s => [['s', RB[i % 6], s * .52, .08, 0, .55, .34, .12, 0, 0, s * .35], ['s', RB[(i + 2) % 6], s * .3, -.32, 0, .16, .34, .08, 0, 0, s * .5]])]);
export function createSarkan(X) {
  const { S, scene, sfx, fx, toast, others } = X, W = {}; let g = null, chv = [], uhol = 0, tT = 0, ja = 0, zak = 0;
  const postav = () => { g = new T.Group(); const [a, b] = tvar(), k = new T.Group(), p = new T.Mesh(a, LAT), q = new T.Mesh(b, PEV); k.add(p, q); k.scale.setScalar(1.35); k.position.set(0, VYS, 5); k.rotation.set(.5, PI, 0, 'YXZ'); g.add(k);
    // šnúrka je prehnutá, na konci má kruh na držanie a po celej dĺžke mašličky
    const B = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [0, u * VYS, Math.sin(u * PI / 2) ** 1.6 * 4.9]; }); g.add(new T.Mesh(geo([...B.slice(1).map((e, i) => lano(B[i], e, .055, '#fff6ea')), ['R', '#ff7a7f', 0, -.1, 0, .95, .95, .95, PI / 2], ['c', '#a87448', 0, -.1, 0, .07, 1.9, .07, 0, 0, PI / 2], ['c', '#a87448', 0, -.1, 0, .07, 1.9, .07, PI / 2], ['s', '#ffd84a', 0, .05, 0, .2], ...B.slice(1, -1).flatMap(([x, y, z], i) => two(s => [['s', RB[i % 6], x + s * .3, y, z, .32, .18, .08, 0, 0, s * .4]]))]), PEV));
    chv = Array.from({ length: 11 }, (_, i) => { const m = new T.Mesh(masla(i), PEV); m.scale.setScalar(1.5); k.add(m); return m; }); scene.add(g); };
  const visia = () => { const L = []; for (const [id] of others) if (S.pos[id]?.a === 'sark') L.push(id); if (S.sark) L.push(X.net.uid); return L.sort(); };
  // miesto na kruhu: každý visí na svojom, aby sa nestrkali
  W.miesto = (id, now) => { const p = W.p; if (!p) return null; const L = visia(), i = Math.max(0, L.indexOf(id)), n = Math.max(1, L.length), a = i / n * TAU + p.r, d = n > 1 ? .95 : 0; return [p.x + Math.sin(a) * d, p.y - 1.95, p.z + Math.cos(a) * d, p.r]; };
  W.dosah = () => { const p = W.p; return !!p && p.w === 1 && !S.sark && !S.ride && S.x < FARX && S.mode === 'play' && Math.hypot(p.x - S.x, p.z - S.z) < 3.6 && p.y - S.y > .4 && p.y - S.y < 4.6; };
  W.near = () => W.dosah() ? { i: '🪁', n: 'Chytiť sa', f: W.chyt } : null;
  W.chyt = () => { if (!W.dosah()) return; S.sark = 1; W.vt = 0; S.pad = S.vy = 0; S.auto = S.sed = null; zak = 0; sfx.jump(); sfx.kridla(1); X.say('Juchúúú! 🪁'); X.burst(S.x, S.y + 2, S.z, 22, 6); if (!W.tip) { W.tip = 1; const n = Z.length, q = W.p.st >= 0 ? W.p.st + 1 : W.p.do; toast('🪁 Letíme! Pustíš sa skokom, dole ťa znesie dáždnik.', 'big'); } X.push(true); };
  W.pusti = ticho => { if (!S.sark) return; S.sark = 0; S.sp = 0; X.leta.breh?.(); const y = X.floor(S.x, S.z, S.y); S.pad = S.y - y > 1.6 ? 1 : 0; S.vy = S.pad ? 2 : 3; if (!ticho) { sfx.pop(); if (S.pad) X.say('☂️'); } X.sea.found(); X.push(true); };
  // hráč visí na šnúrke
  W.vez = dt => { const od = W.vt; W.vt = performance.now(); const q = W.miesto(X.net.uid); if (!q || S.ride || Math.hypot(q[0] - S.x, q[2] - S.z) > 14 + Math.min(12, (W.vt - (od || W.vt)) / 1000) * 24) { if (!q || W.p?.w < .9) W.pusti(); else S.sark = 0; return 0; } if (W.p.w < .82) { W.pusti(); toast('🪁 Šarkan letí spať do oblakov. Zlietame na dáždniku!'); return 0; } zak = Math.min(1, zak + dt * 3); const v = Math.hypot(q[0] - S.x, q[2] - S.z) / Math.max(dt, .001); S.x = lerp(S.x, q[0], zak); S.z = lerp(S.z, q[2], zak); S.y = lerp(S.y, q[1], zak); S.vy = 0; S.r = angLerp(S.r, q[3], Math.min(1, dt * 3)); if (R() < dt * 10) fx.add(S.x + (R() - .5) * 2, S.y + 2 + R() * 2, S.z + (R() - .5) * 2, { l: 1.2, s: .2, sh: 2, c: RB[R() * 6 | 0], sp: 2 }); return Math.min(9, v); };
  W.marks = () => W.p && W.p.w > .5 && (S.sark || Math.hypot(W.p.x - S.x, W.p.z - S.z) < 70) ? [[W.p.x, W.p.z, '🪁']] : [];
  // poloha sa počíta pred pohybom hráča, aby sa šnúrka a ruky nikdy nerozišli
  W.pred = now => { W.p = S.x < FARX && S.x > -600 || S.sark ? kdeSarkan(now) : null; };
  W.tick = (dt, t) => {
    const p = W.p; if (!p || S.mode === 'boot' || Math.hypot(p.x - S.x, p.z - S.z) > 330) { if (g) g.visible = false; return; } if (!g) postav(); g.visible = true; g.position.set(p.x, p.y, p.z); uhol = angLerp(uhol, p.r, Math.min(1, dt * 2)); const v = p.st >= 0 ? 0 : 1; W.nak = lerp(W.nak || 0, v, Math.min(1, dt * .9)); g.rotation.set(W.nak * .2 + Math.sin(t / 1700) * .03, uhol, Math.sin(t / 1300) * .05, 'YXZ'); g.children[0].rotation.z = Math.sin(t / 900) * .12; g.scale.setScalar(.3 + .7 * smooth(0, .4, p.w));
    chv.forEach((m, i) => { const a = t / 420 - i * .55, s = (i + 1) * .12; m.position.set(Math.sin(a) * s * 2.4, -7.6 - i * 1.25, .5 - i * .28 + Math.cos(a * .8) * s); m.rotation.z = Math.cos(a) * .4; });
    const d = Math.hypot(p.x - S.x, p.z - S.z); if (d < 60 && (tT -= dt) < 0) { tT = 2.2 + R() * 1.6; sfx.kridla?.(clamp(1 - d / 60, 0, 1) * .7); }
  };
  W.PLAN = PLAN; W.CYK = CYK; W.p = null; W.kde = kdeSarkan; return W;
}
