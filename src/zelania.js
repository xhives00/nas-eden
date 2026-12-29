// Želania na námestí: nad tabuľou sa vznáša zvitok a ceduľka s tým, čo treba priniesť, aby sa dali nájsť už zďaleka.
import * as T from 'three'; import { geo, hi, mat, free, label } from './util.js'; import { strazit } from './bubliny.js'; import { SPAWN, SQUARE, FARX, height } from './zem.js'; import { ITEMS } from './data.js';
export function createWishes(X) {
  const { S, scene, fx } = X, W = {}, B = [SPAWN[0], SPAWN[1] - SQUARE + .5], y0 = height(...SPAWN), dist = () => Math.hypot(S.x - B[0], S.z - B[1]);
  const zvysok = () => { const w = S.wish, o = {}; for (const k in w?.w) { const m = w.w[k] - (w.got?.[k] || 0); if (m > 0) o[k] = m; } return o; }, text = o => Object.entries(o).map(([k, n]) => `${ITEMS[k]?.[1] || '🎁'} ${n}`).join('   ');
  W.zvysok = zvysok; W.stav = () => { if (!S.wish?.w) return ''; const o = zvysok(), L = Object.entries(o); return !L.length ? 'hotovo' : L.every(([k, n]) => (S.store[k] || 0) >= n) ? 'mame' : 'treba'; };
  // na mape ukáže tabuľu, keď sa na ňu dá niečo odovzdať
  W.marks = () => { const u = X.ulohy.marks(); return u.length ? u : ['mame', 'hotovo'].includes(W.stav()) || S.wishOn ? [[B[0], B[1], '📌']] : []; };
  // do zoznamu úloh patrí želanie, na ktoré už niekto niečo priniesol alebo sa dá hneď odovzdať
  W.ulohy = () => { const s = W.stav(); if (!s || s === 'treba' && !Object.values(S.wish.got || {}).some(n => n > 0)) return []; return [{ i: '📜', n: 'Želanie na tabuli', dar: s !== 'treba', t: s === 'treba' ? `Na tabuľu treba ešte doniesť: ${text(zvysok())}` : s === 'mame' ? 'Všetko máš v zásobách, odovzdaj to na tabuli.' : 'Želanie je splnené, vezmi si odmenu na tabuli.', k: B }]; };
  let g = null, zv, lb = null, kl = '', q = 0, dl = null, dk = ''; const postav = () => { g = new T.Group(); g.position.set(B[0], y0, B[1]); zv = new T.Mesh(geo(hi([['c', '#fff3d6', 0, 0, 0, .36, 1, .36, 0, 0, Math.PI / 2], ['c', '#e9c98f', .52, 0, 0, .24, .1, .24, 0, 0, Math.PI / 2], ['c', '#e9c98f', -.52, 0, 0, .24, .1, .24, 0, 0, Math.PI / 2], ['c', '#ff5f7f', 0, 0, 0, .39, .2, .39, 0, 0, Math.PI / 2], ['s', '#ffd84a', 0, 0, .2, .13, .13, .06]])), mat); g.add(zv); scene.add(g); };
  W.tick = (dt, t) => {
    const s = W.stav(), cd = X.ulohy.cedula(), v = !!(s || cd) && S.mode === 'play' && S.x < FARX && dist() < 60; if (!v) { if (g) g.visible = false; return; } if (!g) postav(); g.visible = true; zv.position.y = 4.95 + Math.sin(t / 420) * .13; zv.rotation.y = t / 900; zv.visible = !!s; const k = s === 'treba' ? text(zvysok()) : s;
    { const c = cd; if (c !== dk) { dk = c; if (dl) { g.remove(dl); free(dl); dl = null; } if (c) { dl = strazit(label(c, { h: .66, bg: c.startsWith('🎁') ? '#ffe48a' : '#e9dcff' }), .26); dl.position.y = 5.75; g.add(dl); } } }
    if (k !== kl) { kl = k; if (lb) { g.remove(lb); free(lb); lb = null; } if (s) lb = strazit(label(s === 'hotovo' ? '🎆 Želanie splnené, poď sem!' : s === 'mame' ? '📜 Máte všetko, odovzdaj to tu!' : 'Želanie:  ' + k, { h: .7, bg: s === 'treba' ? 'rgba(255,255,255,.92)' : '#ffe48a' }), .34); if (lb) { lb.position.y = 4.05; g.add(lb); } }
    if ((q -= dt) < 0) { q = s === 'treba' ? .5 : .18; fx.spark(B[0] + (Math.random() - .5) * 1.4, y0 + 4.9, B[1] + .1, 1, '#ffe48a', .5); }
  };
  return W;
}
