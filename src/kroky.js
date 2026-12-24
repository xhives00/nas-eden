// Kroky a drobnosti okolo: stopy, prach, lístie, špliechanie a poletovanie podľa miesta.
import { height, biome, onIce, riverX, SIZE, ISLE, LAKES, FARX } from './zem.js';
export const LEAF = [['#ffb7cf', '#ff9fc0', '#ffdbe6', '#a5cf58'], ['#7ac867', '#9be085', '#5fae55'], ['#f39a4b', '#ffb75c', '#e8604a', '#f6c24a'], ['#ffffff', '#eaf4ff', '#dcebfa'], ['#8fbf62', '#b9a55a'], ['#55bd7c', '#6bcd8c', '#ffd45e']];
const SANDC = '#c39a55', SNOWC = '#6f9ccc', WET = '#a98a5c';
export function createSteps(X) {
  const { S, fx, sfx, world } = X, R = Math.random, W = {};
  // povrch pod nohami
  const ground = (x, z, y) => { const p = X.floor(x, z, y); if (p > height(x, z) + .1) return 'drevo'; if (onIce(x, z)) return 'lad'; const h = height(x, z), b = biome(x, z); return h < -.05 ? 'voda' : b === 3 ? 'sneh' : h < .62 || b === 4 ? 'piesok' : 'trava'; };
  const walk = (o, x, z, y, r, s, me, act, ride) => {
    if (s < .5 || y > X.floor(x, z, y) + .4 || ride === 'boat') { o.wd = 0; return; } const px = o.wx ?? x, pz = o.wz ?? z; o.wd = (o.wd || 0) + Math.min(1, Math.hypot(x - px, z - pz)); o.wx = x; o.wz = z; if (o.wd < (ride ? 1.25 : .82)) return; o.wd = 0; o.ft = -(o.ft || 1); const g = ground(x, z, y), sx = Math.cos(r) * .2 * o.ft, sz = -Math.sin(r) * .2 * o.ft;
    if (act === 'swim' || g === 'voda') { fx.ripple(x, z, .55); if (g === 'voda' && act !== 'swim') fx.splash(x + sx, z + sz, 3, 1.7); } else if (g === 'sneh') { fx.step(x + sx, z + sz, r, SNOWC, ride ? 1.35 : 1); if (R() < .6) fx.dust(x + sx, y, z + sz, 1, '#ffffff', .32, .5); } else if (g === 'piesok') { fx.step(x + sx, z + sz, r, height(x, z) < .3 ? WET : SANDC, ride ? 1.35 : 1); fx.dust(x - Math.sin(r) * .3, y, z - Math.cos(r) * .3, s > 8 ? 3 : 2, '#eed9a6', ride ? .75 : .5, .7); } else if (g === 'trava' && (ride || s > 8 || R() < .18)) { const b = biome(x, z); if (b === 1 || b === 2) fx.dust(x, y, z, 1, b === 2 ? '#e0b878' : '#d8e0a8', .42, .5); else fx.leaves(x, y + .2, z, 1, ['#8fd46a', '#b5e88a'], .3); }
    if (me) sfx.step(g === 'trava' && ride ? 1.6 : 1, g);
    // popri strome sa zatrasú lístky alebo spadne sneh
    if (g !== 'drevo') for (const n of world.around(x, z)) { if (n.type !== 'drevo' && n.type !== 'kokos' || (n.f ?? 1) < .6 || n.cov) continue; const d = Math.hypot(n.x - x, n.z - z); if (d < 2.6 && performance.now() > (n.lt || 0)) { n.lt = performance.now() + 900; const b = biome(n.x, n.z); fx.leaves(n.x + (x - n.x) * .4, n.y + 2.7 * n.s, n.z + (z - n.z) * .4, b === 3 ? 7 : 4, LEAF[b], .9); if (me) sfx.rustle(b === 3 ? .3 : .45); break; } }
  };
  W.land = v => { const g = ground(S.x, S.z, S.y); if (g === 'voda') { sfx.splash(.8); fx.splash(S.x, S.z, 12, 3.4); return; } sfx.land(Math.min(1, v / 9)); fx.dust(S.x, S.y, S.z, 6, g === 'sneh' ? '#ffffff' : g === 'piesok' ? '#eed9a6' : g === 'drevo' ? '#d9c4a0' : '#d5e6b0', .6, 1.7); };
  let at = 0, dt2 = 0, idle = 0, was = '';
  W.tick = (dt, now) => {
    if (S.x < FARX) walk(W, S.x, S.z, S.y, S.r, S.sp, true, S.act, S.ride?.boat || S.ride?.d ? 'boat' : S.ride ? 'pet' : ''); for (const [id, o] of X.others) { const p = o.g.position; if (p.x < FARX && Math.hypot(p.x - S.x, p.z - S.z) < 28) walk(o, p.x, p.z, p.y, o.g.rotation.y, o.ps || 0, false, S.pos[id]?.a, X.sea.isBoat(o.pk) || o.pk?.startsWith('pas') ? 'boat' : o.pk ? 'pet' : ''); }
    // poletovanie okolo hráča
    if (S.x < FARX && (at -= dt) < 0) { const b = biome(S.x, S.z), wind = world.wind ?? 1, x = S.x + (R() - .5) * 26, z = S.z + (R() - .5) * 26, h = height(x, z); at = X.low ? .5 : .24; if (h > .3) { if (b === 4) { at *= .35; fx.add(S.x - 14 + R() * 20, h + .3 + R() * 1.6, z, { vx: 5 + R() * 4, vz: 1.2, l: 1.6, s: .55, gr: .8, sh: 4, c: '#f0dcae', a: .34 }); if (R() < .3) fx.add(x, h + .2, z, { vx: 6, vz: 1.4, vy: .3, l: 1.2, s: .09, c: '#d9b56c', a: .8 }); } else if (b === 2) fx.leaves(x, h + 4 + R() * 2, z, 1, LEAF[2], .2); else if (b === 0) fx.add(x, h + 3 + R() * 2, z, { vx: 1.1, vz: .5, vy: -.5, l: 4, s: .2, sh: 1, c: LEAF[0][R() * 3 | 0], sp: 1.5, w: 1.2, fl: 1 }); else if (b === 1) fx.add(x, h + 1 + R() * 2, z, { vx: .9, vz: .4, vy: .12, l: 4, s: .13, c: '#ffffff', a: .85, w: .8 }); else if (b === 5) fx.add(x, h + .8 + R() * 2.4, z, { vx: .7, vz: .5, vy: .1, l: 3, s: .16, sh: 2, c: '#fff3a0', a: .7, w: .7, sp: 1 }); } }
    // zvukové pozadie a hudba
    if ((dt2 -= dt) > 0) { X.direct(dt, W.c); return; } dt2 = .4; const ar = S.x > FARX || S.mode !== 'play', b = ar ? -1 : biome(S.x, S.z), isl = b === 5, edge = isl ? ISLE.r - Math.hypot(S.x - ISLE.x, S.z - ISLE.z) : SIZE - Math.hypot(S.x, S.z), sea = ar ? 0 : Math.max(0, Math.min(1, 1 - (edge - 4) / 46)), wat = ar ? 0 : Math.max(0, 1 - Math.abs(S.x - riverX(S.z)) / 13, ...LAKES.map(L => 1 - (Math.hypot(S.x - L[0], S.z - L[1]) - L[2]) / 9)), night = world.night || 0, w = ar ? '' : world.weather(now).k, sail = X.sea.sailing();
    W.c = { b, noc: night, more: sea, voda: Math.min(1, wat), lod: sail, arena: ar, zver: ar ? [] : [...X.pens(), ...X.sea.nearWild()] }; X.ambient({ more: sea * (sail ? 1 : .9), pena: sea > .55 ? sea : 0, vietor: ar ? 0 : b === 4 ? .9 : b === 3 ? .7 : sail ? .5 : .12, potok: Math.min(1, wat) * (1 - sea), dazd: w === 'dážď' && b !== 3 ? 1 : 0 });
    const home = Math.hypot(S.x + 6, S.z - 2) < 22; X.track(S.mode === 'create' ? 'namestie' : X.parade() ? 'skriatkovia' : S.x > FARX ? 'hry' : sail && edge < 2 ? 'more' : night > .55 && b !== 5 ? 'noc' : isl ? 'ostrov' : edge < 10 && !isl ? 'more' : home ? 'namestie' : ['jar', 'leto', 'jesen', 'zima', 'pust'][b]);
    if (b !== was) { if (was !== '' && b >= 0 && !sail && height(S.x, S.z) > .3 && S.mode === 'play' && !(S.bt > now)) { S.bt = now + 60000; X.hello?.(b); } was = b; }
    // keď sa postavička nudí
    idle = S.sp || S.auto || S.fish || S.ride || ar ? 0 : idle + .4; if (idle > 16) { idle = -8 - R() * 14; const L = b === 3 ? ['brr', 'kychnutie', 'zivk'] : b === 4 ? ['zivk', 'hm', 'piskanie'] : ['chichot', 'hm', 'zivk', 'piskanie', 'kychnutie']; const k = night > .5 ? 'zivk' : L[R() * L.length | 0]; sfx[k](1.2); X.bub({ chichot: '😄', hm: '🤔', zivk: '🥱', piskanie: '🎵', kychnutie: '🤧', brr: '🥶' }[k]); }
  };
  return W;
}
