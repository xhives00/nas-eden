// Tri neznáme lode: samy križujú more, nikto ich neriadi a na žiadnu sa nedá naskočiť. Plávajú podľa spoločného času, takže ich všetci vidia na tom istom mieste.
import * as T from 'three'; import { geo, clamp, smooth } from './util.js'; import { trup, plachta, lano, lodka, spoj } from './korab.js'; import { trasa } from './plavidla.js'; import { FARX, height } from './zem.js';
const PI = Math.PI, TAU = PI * 2, R = Math.random, two = f => [...f(1), ...f(-1)], rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
const hv = (x, y, z, s, c = '#fff2b0', rx = 0) => [['s', c, x, y, z, .16 * s, .6 * s, .1 * s, rx], ['s', c, x, y, z, .6 * s, .16 * s, .1 * s, rx], ['s', c, x, y, z, .34 * s, .34 * s, .12 * s, rx]]; // hviezdička
const ZIAR = new T.MeshBasicMaterial({ vertexColors: true }), cache = new Map();
const TVARY = {
  // nočná loď: tmavomodrá, na plachtách mesiac, lampáše svietia aj cez deň
  noc() {
    const F = ['#2b2f63', '#343a75', '#2b2f63', '#3d4486', '#c9b8ff', '#343a75', '#2b2f63', '#4a529c'], S = u => 2.2 + 1.7 * smooth(-.4, -1, u) + 1.9 * smooth(.3, 1, u), D = u => 1.5 + .7 * smooth(-.45, -.55, u);
    const st = [[-3, 6.6], [.6, 8], [3.9, 6]], v = [...st.flatMap(([z, h]) => [['c', '#5b5f9e', 0, 1.5 + h / 2, z, .13, h, .13], ['s', '#fff2b0', 0, 1.6 + h, z, .2], ['c', '#5b5f9e', 0, .6 + h, z, .06, h * .5, .06, 0, 0, PI / 2], ['c', '#5b5f9e', 0, 3.6, z, .06, h * .56, .06, 0, 0, PI / 2]]),
      lano([0, 9.5, .6], [0, 5.1, 8.3], .03, '#8a8fd0'), lano([0, 9.5, .6], [0, 4, -7], .03, '#8a8fd0'), ...two(s => rep(3, i => [lano([s * 2, 2.3, .2 + i * .5], [0, 8.8, .6], .025, '#8a8fd0')])), ...rep(11, i => two(s => hv(s * (2.36 - Math.abs(i - 5) ** 2 * .03), 1.35 + i % 3 * .25, -5 + i * .92, .3 + i % 2 * .12))),
      ['c', '#5b5f9e', 0, 2.9, -4.4, .1, .8, .1], ['t', '#c9b8ff', 0, 3.3, -4.3, .42, .42, .5], ...hv(0, 3.3, -4.25, .5)];
    const z = [...rep(9, i => { const a = -1.05 + i * .2625; return [['s', '#fff2b0', 0, 4.35 + Math.sin(a) * 1.25 - .1, 7.35 + Math.cos(a) * 1.05, .3 * Math.cos(a * 1.25) + .05, .3, .34 * Math.cos(a * 1.25) + .05]]; }), ...two(s => [['s', '#ffd76a', s * 1.6, 4.3, -6.7, .24, .3, .24], ['s', '#ffd76a', s * 2.2, 2.9, 1.8, .16, .2, .16], ['s', '#ffd76a', s * 2.2, 2.9, -1.4, .16, .2, .16]]), ...hv(0, 7, 1.92, 1.1), ...rep(6, i => hv(Math.sin(i * 2.4) * 1.3, 5 + i * .55, 1.75 + Math.sin(i * 7) * .05, .34)), ...rep(9, i => { const a = -1.1 + i * .275; return [['s', '#fff2b0', .25 - Math.cos(a) * .75, 5.1 + Math.sin(a) * .8, 5.0, .2 * Math.cos(a * 1.2) + .03, .2, .06]]; })];
    const f = (i, j) => (i + j) % 7 === 0 ? '#e9ddff' : '#cfc0f7'; return [spoj([trup({ L: 7, W: 2.3, k: 1.2, S, D, st: .75, ra: 1.5, N: 22, F: j => F[j], P: ['#6c6fae', '#6367a4'], lem: '#fff2b0' }), geo(v)]), spoj([plachta(0, 3.75, -2.85, 3.5, 2.6, 3.2, .9, f, 8, 5), plachta(0, 3.75, .8, 4.3, 3.1, 4.3, 1.1, f, 9, 6), plachta(0, 3.75, 4.1, 3.2, 2.3, 2.7, .85, f, 8, 5)]), geo(z)];
  },
  // parník bez kapitána: kormidlo sa točí samo, z komínov idú obláčiky
  para() {
    const F = ['#2f6f78', '#357b85', '#2f6f78', '#e2574c', '#fffaf2', '#f2ece0', '#fffaf2', '#f2ece0'], S = u => 2 + .9 * smooth(.2, 1, u) + .4 * smooth(-.5, -1, u), okno = (x, y, z, r = 0) => [['s', '#ffe9a0', x, y, z, .06, .2, .2, 0, r], ['t', '#d8a93a', x, y, z, .21, .21, .16, 0, PI / 2 + r]];
    const v = [['b', '#fffaf2', 0, 2.3, -.6, 2.9, 1.6, 6.4], ['b', '#e2574c', 0, 3.14, -.6, 3.3, .16, 6.9], ['b', '#fffaf2', 0, 3.85, .5, 2.2, 1.35, 2.5], ['b', '#e2574c', 0, 4.6, .5, 2.6, .16, 2.9], ['b', '#8fe0ff', 0, 3.95, 1.76, 1.7, .7, .08], ...rep(6, i => two(s => okno(s * 1.46, 2.4, -3.2 + i * 1.05))), ...rep(7, i => two(s => okno(s * (2.28 - Math.max(0, i - 4) ** 2 * .14 - Math.max(0, 1 - i) * .1), 1.2, -4.2 + i * 1.45))),
      ...[-.95, -2.7].flatMap(z => [['C', '#e2574c', 0, 4.6, z, .5, 2.8, .5, -.08], ['C', '#fffaf2', 0, 4.9, z - .02, .52, .5, .52, -.08], ['C', '#3a3a4c', 0, 5.95, z - .1, .53, .3, .53, -.08]]), ['c', '#c98f5c', 0, 4.4, 5, .09, 5, .09, -.05], ['c', '#c98f5c', 0, 4.4, -5, .08, 4.4, .08, -.05], lano([0, 6.8, 4.9], [0, 6.5, -5.1], .025), lano([0, 6.8, 4.9], [0, 3, 7.3], .025), ...rep(9, i => [['k', ['#ff7a7f', '#ffd84a', '#7fe39a', '#8fd0ff', '#c3a2ff'][i % 5], 0, 6.45 - Math.sin(i / 8 * PI) * .12, 3.9 - i * .98, .22, .4, .04, PI]]),
      ...two(s => [['C', '#e2574c', s * 2.55, 1.5, -.6, 1.75, .7, 1.75, 0, 0, PI / 2], ['C', '#fffaf2', s * 2.75, 1.5, -.6, 1.45, .45, 1.45, 0, 0, PI / 2], ...rep(8, i => { const a = i * TAU / 8; return [['b', i % 2 ? '#ffd84a' : '#e2574c', s * 2.99, 1.5 + Math.cos(a) * .8, -.6 + Math.sin(a) * .8, .08, .95, .2, a]]; }), ['s', '#ffd84a', s * 3, 1.5, -.6, .14, .3, .3], ['t', '#fffaf2', s * 1.9, 2.55, 3.4, .1, .36, .36], ['t', '#ff8f5c', s * 1.62, 3.75, -.35, .42, .42, .5, 0, PI / 2]])];
    return [spoj([trup({ L: 7.2, W: 2.35, k: 1.1, S, D: () => 1.5, st: .55, ra: .8, N: 22, F: j => F[j], P: ['#d9a573', '#cf9862'], lem: '#2f6f78' }), geo(v)]), null, geo([['s', '#fff6c8', 0, 6.95, 4.9, .18], ...two(s => [['s', '#ff8f8f', s * 1.35, 4.8, .5, .14]])])];
  },
  // dračia dlhá loď: hlava draka na prove, farebné štíty, veslá veslujú samy
  drak() {
    const F = ['#8a4f2c', '#99592f', '#8a4f2c', '#a8683a', '#99592f', '#c98a4c', '#8a4f2c', '#b8733a'], S = u => 1.7 + 2.3 * smooth(.62, 1, Math.abs(u)), K = '#2f2a38', kr = (n, f) => rep(n, i => f(i / (n - 1), i));
    const G = ['#3fae7a', '#54c48f'], hl = kr(9, (u, i) => [['s', G[i % 2], 0, 3.6 + u * 2.5, 8.1 + Math.sin(u * PI) * .75 - u * .1, .52 - u * .1, .46, .5 - u * .06]]);
    const v = [...hl, ['S', G[0], 0, 6.4, 8.6, .62, .55, .85], ['S', G[1], 0, 6.2, 9.4, .46, .34, .55], ['s', '#ffe08a', 0, 5.98, 9.2, .4, .16, .6], ...two(s => [['s', '#fff', s * .36, 6.72, 8.95, .2], ['l', K, s * .4, 6.76, 9.12, .11], ['s', K, s * .16, 6.32, 9.88, .07, .05, .05], ['k', '#ffcf4d', s * .3, 7.1, 8.25, .13, .7, .13, -.5, 0, -s * .3], ['s', '#ff8f5c', s * .62, 6.35, 8.4, .08, .3, .4, 0, 0, s * .4], ['s', '#ff9ecb', s * .42, 6.3, 9.25, .1, .1, .12]]), ...kr(7, u => [['k', '#ff8f5c', 0, 4 + u * 2.5, 7.65 + Math.sin(u * PI) * .7 - u * .3, .1, .42, .26, -1.1]]),
      ...kr(8, (u, i) => [['s', G[i % 2], 0, 3.6 + u * 2.2, -7.9 - Math.sin(u * 2.6) * .8 + u * .5, .42 - u * .26, .42, .42 - u * .22]]), ['k', '#ff8f5c', 0, 6.25, -7.55, .3, .8, .14, .5],
      ['c', '#a87448', 0, 4.8, .3, .16, 7, .16], ['s', '#ffcf4d', 0, 8.4, .3, .26], ['c', '#8f5f38', 0, 7.6, .45, .08, 5.4, .08, 0, 0, PI / 2], ['k', '#ff7a7f', .42, 8.75, .3, .16, .9, .05, 0, 0, -PI / 2], lano([0, 8.2, .3], [0, 3.6, 7.2], .03), lano([0, 8.2, .3], [0, 3.6, -7.2], .03), ...two(s => [lano([s * 1.75, 1.8, -.9], [0, 8, .3], .03), lano([s * 1.75, 1.8, 1.4], [0, 8, .3], .03)]),
      ...rep(8, i => two(s => { const z = -4.2 + i * 1.2, x = s * (1.98 - Math.max(0, Math.abs(z) - 2) ** 2 * .055), c = ['#ff7a7f', '#ffd84a', '#5aa8ff', '#7fe39a', '#c3a2ff'][(i + (s > 0 ? 0 : 2)) % 5]; return [['C', c, x, 1.55, z, .52, .12, .52, 0, 0, PI / 2], ['Q', '#fff6ea', x + s * .03, 1.55, z, .5, .5, .2, 0, PI / 2], ['s', '#ffcf4d', x + s * .08, 1.55, z, .08, .16, .16]]; })), ...rep(5, i => [['b', '#c98f5c', 0, 1.2, -3.4 + i * 1.6, 3.1, .14, .4]])];
    const ob = (i, j) => (i + (j >> 1)) % 2 ? '#fff6ea' : '#4fae8a'; return [spoj([trup({ L: 7.6, W: 1.95, k: .95, S, D: () => .85, st: 0, ra: .5, N: 26, F: j => F[j], lem: '#ffcf4d' }), geo(v)]), spoj([plachta(0, 3.6, .6, 5, 5.1, 3.95, 1.2, ob, 10, 8)]), geo([...two(s => [['s', '#ffd76a', s * 1.2, 2.5, -5.4, .16, .2, .16]])])];
  }
};
export const taj = (id, low) => { let q = cache.get(id); if (!q) { q = TVARY[id](); for (const g of q) if (g) g.userData.keep = true; cache.set(id, q); } const g = lodka(q[0], q[1]); if (q[2]) g.add(new T.Mesh(q[2], ZIAR)); return g; };

// Trasy vypočítala skúška (/test/trasy.mjs): všade aspoň 23 m od brehov a všetky tri majú rovnakú periódu, takže sa nikdy nestretnú bližšie ako na 120 m.
const D = 480, BODY = {
  noc: [[-344,30],[-351,-37],[-305,-88],[-238,-105],[-173,-129],[-124,-179],[-81,-234],[-26,-277],[42,-294],[112,-295],[182,-292],[249,-275],[304,-233],[326,-167],[306,-101],[269,-41],[251,25],[279,88],[336,128],[390,172],[413,237],[390,302],[334,343],[266,359],[197,365],[127,372],[57,374],[-12,360],[-71,323],[-112,267],[-139,202],[-170,140],[-223,95],[-289,72]],
  para: [[-179,34],[-176,98],[-168,161],[-147,221],[-114,275],[-70,322],[-18,358],[42,376],[104,365],[149,321],[171,262],[192,202],[234,154],[292,129],[351,106],[394,60],[400,-2],[365,-53],[308,-80],[246,-94],[187,-119],[142,-164],[106,-216],[63,-263],[6,-290],[-57,-295],[-121,-293],[-184,-286],[-245,-269],[-295,-230],[-305,-170],[-270,-118],[-219,-81],[-184,-29]],
  drak: [[-183,-9],[-213,-76],[-275,-122],[-306,-189],[-270,-254],[-200,-283],[-124,-293],[-47,-295],[30,-295],[106,-295],[183,-294],[258,-278],[312,-226],[322,-151],[292,-81],[257,-13],[260,62],[313,116],[376,161],[411,227],[390,299],[328,341],[252,337],[186,299],[125,252],[55,225],[-21,233],[-93,260],[-167,280],[-243,274],[-305,231],[-325,159],[-284,97],[-219,57]]
};
export const TAJ = { noc: { o: 0, l: 7.4, w: 2.4, v: 11, t: 'Nočná loď svieti a nikto na nej nie je. Kam asi pláva?' }, para: { o: 0, l: 7.6, w: 3.1, v: 8, t: 'Parník sa riadi sám. Kapitána nikto nikdy nevidel.' }, drak: { o: 19 / 24, l: 8, w: 2.3, v: 9, t: 'Dračia loď! Priplávala z príbehu, ktorý ešte nikto nenapísal.' } };
for (const k in TAJ) TAJ[k].T = trasa(BODY[k], 1);
export function createTaj(X) {
  const { S, scene, fx, sfx, toast, low } = X, L = new Map(), W = { L }, videl = {}; let hud = 0;
  W.poz = (k, now) => { const Q = TAJ[k]; return Q.T.at((now / 1000 / D + Q.o) % 1 * Q.T.L); };
  W.marks = () => [...L].filter(([, o]) => o.d < 130).map(([, o]) => [o.p[0], o.p[1], '❔']);
  W.tick = (dt, now, t) => {
    const mimo = S.x > FARX || S.x < -600 || S.mode === 'boot'; let made = 0; for (const k in TAJ) {
      const Q = TAJ[k], p = W.poz(k, now), d = Math.hypot(p[0] - S.x, p[1] - S.z); let o = L.get(k); if (mimo || d > 240) { if (o) { o.g.visible = false; o.d = d; } continue; } if (!o) { if (made++ || X.zaneprazdnena?.()) continue; o = { g: taj(k, low) }; scene.add(o.g); L.set(k, o); } o.d = d; o.p = p; o.g.visible = true;
      const s = Math.sin(p[2]), c = Math.cos(p[2]); o.g.position.set(p[0], Math.sin(t / 900 + Q.o * 9) * .1, p[1]); o.g.rotation.set(Math.sin(t / 1300 + Q.o * 5) * .022, p[2], Math.sin(t / 1050 + Q.o * 3) * .03);
      if (d < 90 && !X.low) { if (R() < dt * 5) { const q = R() < .5 ? 1 : -1; fx.ripple(p[0] + s * 5 + c * 2.4 * q, p[1] + c * 5 - s * 2.4 * q, .9); } if (k === 'para' && R() < dt * 5) { const f = R() < .5 ? -1.05 : -2.85; fx.add(p[0] + s * f, 6.4, p[1] + c * f, { vy: 1.5, vx: -s * 1.2, vz: -c * 1.2, l: 2.4, s: .5, gr: 1.4, sh: 4, c: '#ffffff', a: .8 }); } if (k === 'noc' && R() < dt * 6) fx.add(p[0] + (R() - .5) * 9, 2 + R() * 7, p[1] + (R() - .5) * 9, { vy: -.3, l: 1.8, s: .22, sh: 2, c: '#fff2b0', sp: 2, a: .9 }); }
      if (d < 44 && !videl[k] && S.mode === 'play') { videl[k] = 1; toast('❔ ' + Q.t); sfx.zvoncek?.(.35); }
      // nikto sa na ňu nedostane: vlna každého jemne odnesie nabok
      if (d < 13 && S.y < Q.v && S.mode === 'play') { const a = S.x - p[0], b = S.z - p[1], u = a * s + b * c, v = a * c - b * s, m = S.ride?.k === 'lodp' ? 4.2 : 1.9; if (Math.abs(u) < Q.l + m && Math.abs(v) < Q.w + m) { const q = v < 0 ? -1 : 1, e = (Q.w + m + .05 - Math.abs(v)) * (S.ride?.boat ? Math.min(1, dt * 11) : 1), x = S.x + c * e * q, z = S.z - s * e * q; if (height(x, z) < -.4) { S.x = x; S.z = z; } if (S.y > .6 && !S.ride?.boat) { S.vy = Math.max(S.vy, 5); } if (t > hud) { hud = t + 6000; sfx.splash(.6); fx.splash(S.x, S.z, 10, 3); X.fly('❔ Táto loď nikoho nevezie'); } } }
    }
  };
  return W;
}
