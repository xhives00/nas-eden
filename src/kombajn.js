// Kombajn pre správcu: žatevná lišta spracuje všetko, čo stojí v ceste, tromi skokmi sa dá vyletieť až k oblakom a v zásobníku sa vezú ďalší traja.
import * as T from 'three'; import { geo, mat, lerp, clamp } from './util.js'; import { NODE, FARX } from './zem.js'; import { BUILDS } from './data.js';
const PI = Math.PI, TAU = PI * 2, R = Math.random, RB = ['#ff7a7f', '#ffb35c', '#ffe066', '#7fe39a', '#6bb8ff', '#c39bff'], two = f => [...f(1), ...f(-1)], rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
export const SEATKO = [[-.72, -1.75, 2.42], [.72, -1.75, 2.42], [0, -2.95, 2.5]], ZABER = 3.1; // miesta v zásobníku [do strany, dopredu, hore] a polovica šírky lišty
const G = {}, drz = (k, f) => G[k] ||= (() => { const g = geo(f()); g.userData.keep = true; return g; })();
const koleso = (r, w) => [['C', '#4a4458', 0, 0, 0, r, w, r, 0, 0, PI / 2], ['C', '#ffd84a', 0, 0, 0, r * .56, w * 1.12, r * .56, 0, 0, PI / 2], ['C', '#fff6ea', 0, 0, 0, r * .2, w * 1.3, r * .2, 0, 0, PI / 2], ...rep(10, i => { const a = i * TAU / 10; return [['b', '#5b5470', 0, Math.cos(a) * r * .97, Math.sin(a) * r * .97, w * 1.04, r * .2, r * .24, a]]; })];
export function kombajn(low) {
  const g = new T.Group(), m = (k, f, x = 0, y = 0, z = 0) => { const q = new T.Mesh(drz(k, f), mat); q.position.set(x, y, z); q.castShadow = true; g.add(q); return q; };
  m('telo', () => [
    ['b', '#ff6f61', 0, 1.75, -1.9, 2.7, 1.55, 4.2], ['b', '#ff8a7c', 0, 2.52, -2.2, 2.86, .3, 3.5], ['b', '#ffd84a', 0, 1.25, -1.9, 2.78, .3, 4.24], ['b', '#ff6f61', 0, 1.5, .25, 2.3, .95, 1.5], ['b', '#ffd84a', 0, 2.02, .1, 2.5, .16, 1.9],
    // tvár
    ...two(s => [['S', '#ffffff', s * .55, 1.72, 1.02, .36, .4, .2], ['s', '#3a3040', s * .5, 1.7, 1.18, .19, .22, .1], ['l', '#fff', s * .43, 1.8, 1.27, .07], ['s', '#ffb3c4', s * .95, 1.35, .98, .18, .12, .08]]), ...rep(7, i => { const a = PI * (1.18 + i * .107); return [['s', '#a83a3a', Math.cos(a) * .3, 1.42 + Math.sin(a) * .18, 1.03, .06, .05, .05]]; }),
    // búdka so strieškou, volant a sedadlo
    ...two(s => [['c', '#fff6ea', s * 1.05, 3.35, .85, .07, 2.6, .07], ['c', '#fff6ea', s * 1.05, 3.35, -.75, .07, 2.6, .07]]), ['b', '#ffd84a', 0, 4.68, .05, 2.6, .22, 2.2], ['b', '#ff6f61', 0, 4.82, .05, 2.1, .14, 1.7], ['b', '#6bb8ff', 0, 2.3, -.42, 1.0, .36, .8], ['b', '#6bb8ff', 0, 2.75, -.8, 1.0, 1.0, .24], ['c', '#5b5470', 0, 2.45, .72, .06, .8, .06, .5], ['t', '#5b5470', 0, 2.86, .55, .3, .3, .4, -.95],
    // zásobník plný ovocia, na ktorom sa sedí
    ...two(s => [['b', '#ffd84a', s * 1.42, 3.0, -2.35, .16, .9, 2.9]]), ['b', '#ffd84a', 0, 3.0, -3.84, 3.0, .9, .16], ['b', '#ffd84a', 0, 2.9, -.98, 3.0, .6, .14], ...rep(26, i => [['s', ['#ff6f91', '#ffd84a', '#8fd16a', '#ff9f4d', '#ffffff'][i % 5], -1.1 + (i * .618 % 1) * 2.2, 2.72 + i % 3 * .05, -1.3 - (i * .382 % 1) * 2.35, .26, .22, .26]]),
    // výsypka s dúhou, komín, svetlá
    ['c', '#fff6ea', -1.6, 3.5, -2.9, .17, 1.9, .17], ['s', '#fff6ea', -1.6, 4.45, -2.9, .24], ['c', '#fff6ea', -2.3, 4.6, -2.9, .16, 1.5, .16, 0, 0, PI / 2 - .2], ...RB.map((c, i) => ['C', c, -2.95 - i * .07, 4.4 - i * .05, -2.9, .22 + i * .012, .09, .22 + i * .012, 0, 0, PI / 2 - .2]), ['c', '#5b5470', 1.15, 3.6, -3.4, .12, 1.4, .12], ['C', '#ffd84a', 1.15, 4.3, -3.4, .17, .12, .17], ...two(s => [['S', '#fff6c8', s * .95, 4.62, 1.12, .2, .2, .12], ['s', '#ff8f8f', s * 1.1, 1.9, -4.0, .16, .16, .08]]),
    // krk a lišta
    ['b', '#ff8a7c', 0, .95, 1.7, 1.3, .6, 1.7, .32], ['b', '#ff6f61', 0, .62, 2.55, 6.0, .85, .5], ['b', '#ffd84a', 0, 1.1, 2.55, 6.1, .16, .56], ['b', '#c9ccd8', 0, .2, 3.1, 5.9, .1, 1.1], ...rep(15, i => [['k', '#eef0f6', -2.8 + i * .4, .2, 3.82, .11, .5, .06, PI / 2]]), ...two(s => [['b', '#ffd84a', s * 3.05, .72, 3.0, .18, 1.1, 1.4], ['k', '#ff6f61', s * 3.05, .42, 4.1, .24, 1.2, .24, PI / 2], ['c', '#5b5470', s * 2.98, 1.3, 2.95, .07, 1.0, .07, .9]])
  ]);
  const V = [[1.62, 1.05, .15, 1], [-1.62, 1.05, .15, 1]].map(([x, y, z]) => m('kol1', () => koleso(1.05, .62), x, y, z)), Z = [1.3, -1.3].map(x => m('kol2', () => koleso(.68, .42), x, .68, -3.2));
  const M = m('motovidlo', () => rep(6, i => { const a = i * TAU / 6, y = Math.cos(a) * .72, z = Math.sin(a) * .72; return [['c', RB[i], 0, y, z, .07, 5.7, .07, 0, 0, PI / 2], ...two(s => [['b', '#fff6ea', s * 2.8, y / 2, z / 2, .06, .72, .07, a], ['b', '#fff6ea', 0, y / 2, z / 2, .06, .72, .07, a]]), ...rep(8, k => [['b', '#fff6ea', -2.5 + k * .715, y * 1.16, z * 1.16, .05, .3, .05, a]])]; }), 0, 1.2, 3.2);
  // páví chvost a krídelká sa rozprestrú, len keď letí
  const ch = m('chvost', () => rep(9, i => { const a = (i - 4) * .3, s = Math.sin(a), c = Math.cos(a); return [['s', i % 2 ? '#3fae8f' : '#4f9fe0', s * 1.5, c * 1.5, -.04 * i % .1, .2, 1.45, .07, 0, 0, -a], ['s', '#ffd84a', s * 2.55, c * 2.55, .05, .34, .4, .08, 0, 0, -a], ['s', '#5a5fd0', s * 2.55, c * 2.55, .1, .19, .23, .09, 0, 0, -a]]; }), 0, 2.4, -4.0), K = [1, -1].map(s => { const q = m('kridlo', () => rep(5, i => [['s', ['#4f9fe0', '#6bb8ff', '#3fae8f', '#7fe39a', '#ffd84a'][i], 1.35 - i * .1, 0, -i * .4, 1.3 - i * .14, .09, .34, 0, -i * .1]]), s * 1.4, 2.1, -1.4); q.scale.x = s; return q; });
  let u = 0, f = 0, mf = 0; g.userData.hyb = (dt, s, vzd, t) => { f += s * dt; u += ((vzd ? 1 : 0) - u) * Math.min(1, dt * 7); mf += dt * (s > .5 || vzd ? 7 : 1.6); for (const q of V) q.rotation.x = f / 1.05; for (const q of Z) q.rotation.x = f / .68; M.rotation.x = mf; ch.visible = K[0].visible = K[1].visible = u > .03; ch.scale.set(u, .4 + .6 * u, u); ch.rotation.x = -.5 + Math.sin(t * 5) * .06; K.forEach((q, i) => { q.scale.set((i ? -1 : 1) * u, u, u); q.rotation.z = (i ? -1 : 1) * Math.sin(t * 13) * .42; }); }; g.userData.hyb(0, 0, 0, 0); return g;
}
export function createKombajn(X) {
  const { S, fx, sfx, toast, world } = X, W = {}; let tT = 0, zT = 0; W.on = () => !!S.ride?.komb;
  W.start = () => { if (S.x > FARX) return toast('V minihre sa nežne 🙂'); X.closeSheet(); X.getOff(); S.ride = { k: 'komb', komb: 1, v: 14, st: 100 }; S.auto = S.sed = null; S.pad = 0; S.vy = 5; S.y += .1; sfx.lod(.8); X.burst(S.x, S.y + 2, S.z, 26, 6); X.say('Žneme! 🚜'); toast(`🚜 Kombajn! Zožne všetko, čo stojí v ceste. ⬆️ vyletí, a dá sa skákať stále vyššie. Zmestia sa k tebe traja.`, 'big'); X.push(true); };
  const obloha = [['#f0dc8e', '#d3bb60', '#fff0b0'], ['#ffffff', '#ffd84a', '#ff8fb1']];
  W.tick = (dt, now, t) => {
    // zvuk a obláčiky každého kombajnu naokolo
    if ((tT -= dt) < 0) { tT = .24; const L = W.on() ? [[S.x, S.z, S.y, S.r, S.sp, 1]] : []; for (const o of X.others.values()) if (o.pk === 'komb') { const p = o.g.position; L.push([p.x, p.z, p.y, o.g.rotation.y, o.ps || 0, clamp(1 - Math.hypot(p.x - S.x, p.z - S.z) / 45, 0, 1)]); } for (const [x, z, y, r, v, h] of L) if (h) { sfx.kombajn(h * (v > 1 ? .9 : .5)); const s = Math.sin(r), c = Math.cos(r); fx.add(x - s * 3.4 + c * 1.15, y + 4.5, z - c * 3.4 - s * 1.15, { vy: 1.6, l: 1.3, s: .3, gr: 1.2, sh: 4, c: '#ffffff', a: .75 }); } }
    if (!W.on() || S.mode !== 'play') return; const s = Math.sin(S.r), c = Math.cos(S.r); if (S.sp < 1 || (zT -= dt) > 0) return; zT = .1; const L = [];
    if (S.y - Math.max(0, X.height(S.x, S.z)) > 3.4) return; // vo vzduchu sa nežne
    for (const o of world.around(S.x + s * 3, S.z + c * 3)) { if (!X.zrele(o)) continue; const a = o.x - S.x, b = o.z - S.z, u = a * s + b * c, v = a * c - b * s, q = (NODE[o.type].rad || 0) * o.s * .5; if (u > -1 && u < 4.8 + q && Math.abs(v) < ZABER + q) L.push(o); }
    if (L.length) { X.zober(L, 1); sfx.rustle?.(.8); for (const o of L.slice(0, 4)) { fx.chips(o.x, o.y + .8, o.z, X.low ? 5 : 10, X.triesky(o.type)); } for (let i = 0; i < (X.low ? 4 : 12); i++) fx.add(S.x - s * 4.2, S.y + 1.8, S.z - c * 4.2, { vx: -s * (3 + R() * 4) + (R() - .5) * 3, vz: -c * (3 + R() * 4) + (R() - .5) * 3, vy: 2 + R() * 3, g: 8, l: 1.3, s: .16 + R() * .12, sh: i % 2, c: obloha[i % 2][i % 3], sp: 5 }); }
    for (const id in S.builds) { const b = S.builds[id], B = BUILDS[b.t]; if (B?.field && b.p >= 100 && b.w && now - b.w >= B.field[2] * 1000 && Math.hypot(b.x - S.x - s * 2, b.z - S.z - c * 2) < B.r + 2.4 && (b.zt || 0) < t) { b.zt = t + 4000; X.bAct(id, 'cut'); } }
  };
  return W;
}
