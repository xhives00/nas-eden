// Príboj: kým v záhrade nestojí lodenica, usmiata vlna každého, kto zapláva na more, odnesie späť na breh. Rieky a jazerá sú voľné.
import * as T from 'three'; import { lerp, clamp, smooth, angLerp, free } from './util.js'; import { SIZE, FARX, height, shore, naObl, suchoBlizko } from './zem.js';
const N = 360, MA = 5, VETY = ['🌊 Hop! Vlna ťa vrátila na breh. Na more treba lodenicu ⛵', '🌊 A späť! Rieky a jazerá sú tvoje, more počká na lodenicu.', '🌊 Vlna hovorí: najprv postavte lodenicu! ⛵', '🌊 Hijá! Ešte raz? Loď sa stavia v lodenici.'];
// kde sa v ktorom smere končí pevnina; ústia riek sa počítajú podľa brehu vedľa nich
const BREH = (() => { const a = Array.from({ length: N }, (_, i) => { const s = Math.sin(i / N * Math.PI * 2), c = Math.cos(i / N * Math.PI * 2); let r = SIZE + 8; for (; r > 90 && height(c * r, s * r) < .02; r -= .5); return r; }); return a.map((_, i) => { let m = 0; for (let j = -5; j <= 5; j++) m = Math.max(m, a[(i + j + N) % N]); return m; }); })();
export const naMori = (x, z, m = MA) => { const i = (Math.round(Math.atan2(z, x) / Math.PI / 2 * N) + N) % N; return Math.hypot(x, z) > BREH[i] + m && !suchoBlizko(x, z, m); };
// vlna: prehnutý hrebeň s penou a tvárou, čelo je +z, šírka po x
const tvar = () => {
  const U = 26, V = 12, P = [], C = [], I = [], a = new T.Color('#3fa3e0'), b = new T.Color('#8fdcf5'), w = new T.Color('#ffffff'), q = new T.Color();
  for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) { const u = i / U * 2 - 1, v = j / V, k = Math.pow(Math.max(0, 1 - u * u), .55), t = v * 3.5; P.push(u * 4.6, (v < .62 ? smooth(0, .62, v) * 2.5 : 2.5 + Math.sin((v - .62) / .38 * 2.6) * .42) * k - .25, (v < .62 ? -1.5 + v * 1.5 : -.57 + (v - .62) / .38 * 1.5) * (.55 + k * .45) + Math.sin(u * 5) * .06); q.copy(a).lerp(b, clamp(v * 1.25 + Math.sin(u * 9 + t) * .07, 0, 1)); if (v > .8) q.lerp(w, smooth(.8, .92, v)); C.push(q.r, q.g, q.b); }
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const n = i * (V + 1) + j; I.push(n, n + 1, n + V + 1, n + 1, n + V + 2, n + V + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};
export function createPriboj(X) {
  const { S, scene, fx, sfx } = X, W = {}; let ma = false, mt = 0, h = null, n = 0, vt = 0, G = null;
  const vlna = () => {
    const g = new T.Group(), m = new T.Mesh(tvar(), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#2f86c0', emissiveIntensity: .35 })), biela = new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .25 }), tma = new T.MeshBasicMaterial({ color: '#2f2a38' }), ruz = new T.MeshBasicMaterial({ color: '#ff9ecb' }), s = new T.SphereGeometry(1, 14, 10), d = (M, x, y, z, a, b = a, c = a) => { const o = new T.Mesh(s, M); o.position.set(x, y, z); o.scale.set(a, b, c); g.add(o); return o; };
    g.add(m); for (let i = 0; i < 17; i++) { const u = i / 8 - 1, k = Math.pow(Math.max(0, 1 - u * u), .55); d(biela, u * 4.4, 2.55 * k - .1, .55 * (.55 + k * .45) - .1 + Math.sin(i * 2) * .12, .34 + (i % 3) * .08); }
    for (const q of [1, -1]) { d(biela, q * .62, 1.55, -.3, .36, .44, .22); d(tma, q * .58, 1.5, -.1, .17, .23, .08); d(biela, q * .52, 1.6, -.03, .06); d(ruz, q * 1.25, 1.12, -.42, .28, .17, .1); }
    const u = new T.Mesh(new T.TorusGeometry(.34, .07, 8, 18, Math.PI), tma); u.position.set(0, 1.12, -.34); u.rotation.z = Math.PI; g.add(u); g.visible = false; scene.add(g); return g;
  };
  // bez lodenice smie na more len ten, kto sedí v lodi, letí alebo stojí na niečom, čo pláva
  const plava = () => S.mode === 'play' && !S.cheat && S.x < FARX && !naObl(S.x) && !S.fly && !S.zos && !S.sark && !X.pal.na && !X.plav.vo && !X.plav.on && (S.ride?.sea || (!S.ride || S.ride.kind) && S.y < .4 && S.vy <= 0 && height(S.x, S.z) < -.45 && X.onPier(S.x, S.z, S.y) == null);
  W.zakaz = () => !ma;
  W.hop = (dt, t) => {
    if (h) {
      if (S.mode !== 'play' || S.x > FARX) { h = null; if (G) G.visible = false; return false; }
      h.t += dt; const { a, b, c, D, d } = h, z = clamp(h.t / .95, 0, 1), k = clamp((h.t - .8) / d, 0, 1), e = k * k * (3 - 2 * k), up = Math.sin(Math.min(1, k * 1.25) * Math.PI) * .5 + smooth(0, .18, k) * 1.15 * (1 - smooth(.8, 1, k)), sx = (c[0] - a) / D, sz = (c[1] - b) / D, r = Math.atan2(sx, sz);
      S.x = lerp(a, c[0], e); S.z = lerp(b, c[1], e); S.y = Math.max(height(S.x, S.z), 0) + up; S.vy = -.01; S.pt = S.pad = S.padZ = 0; S.r = angLerp(S.r, r + Math.sin(h.t * 7) * .5, Math.min(1, dt * 7));
      const o = lerp(6.5, .75, smooth(0, 1, z)), y = smooth(0, .8, z) * (1 - smooth(.82, 1, k)); G.visible = y > .02; G.position.set(S.x - sx * o, 0, S.z - sz * o); G.rotation.y = r; G.scale.set(.7 + y * .3, Math.max(.02, y) * (1 + Math.sin(h.t * 9) * .04), 1);
      if ((h.q -= dt) < 0) { h.q = .07; const u = (Math.random() - .5) * 7; fx.splash(G.position.x + sz * u + sx, G.position.z - sx * u + sz, 2, 2.2); }
      if (!h.z && h.t > .75) { h.z = 1; sfx.boing(.7); }
      if (k >= 1) { h = null; S.vy = 0; S.y = Math.max(.1, height(S.x, S.z)); G.visible = false; sfx.splash(1); fx.splash(S.x - sx * 1.5, S.z - sz * 1.5, 22, 4); if (t > vt) { vt = t + 7000; X.toast(VETY[n++ % VETY.length], 'big'); } X.push(true); }
      return true;
    }
    if ((mt -= dt) < 0) { mt = .4; ma = S.bezvlny || Object.values(S.builds).some(b => b.t === 'molo' && b.p >= 100); }
    if (ma || !plava() || !naMori(S.x, S.z)) return false;
    let c = shore(S.x, S.z, 22) || X.plav.breh(S.x, S.z); const D = Math.max(1, Math.hypot(c[0] - S.x, c[1] - S.z)); c = [c[0] + (c[0] - S.x) / D * 1.6, c[1] + (c[1] - S.z) / D * 1.6];
    G ||= vlna(); if (S.ride?.sea) { S.ride = null; S.bv = 0; } S.auto = null; if (S.fish) X.lov.stop(); h = { t: 0, a: S.x, b: S.z, c, D: Math.max(1, Math.hypot(c[0] - S.x, c[1] - S.z)), d: clamp(D / 8, 1.3, 3.6), q: 0 }; sfx.splash(.8); return true;
  };
  W.nesie = () => !!h;
  return W;
}
