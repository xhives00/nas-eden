// Krabík Klepetko, spoločník: beží bokom a pozerá sa pri tom na hráča. Keď hráč zastane, pricupitá vedľa neho, otočí sa dopredu, vzpriami sa a zdvihne klepetá.
import * as T from 'three'; import { mesh, hi, lerp } from './util.js';
const C = '#ff6b5f', S = '#ff8272', D = '#e8584c', two = f => [1, -1].flatMap(f);
const TELO = [['s', C, 0, 0, 0, .4, .25, .3], ['s', '#ffd9c4', 0, -.06, .1, .3, .17, .23], ['s', '#ff9184', 0, .17, -.05, .22, .1, .16], ...two(s => [['c', C, .14 * s, .24, .13, .035, .22, .035], ['s', '#fff', .14 * s, .38, .14, .098], ['l', '#3a3040', .14 * s, .385, .215, .058], ['s', '#ffb3a8', .27 * s, .01, .2, .07, .045, .04]]), ['s', '#7a3b44', 0, -.02, .325, .07, .035, .02]];
const KLEP = s => [['c', S, .1 * s, .05, .02, .05, .24, .05, 0, 0, -1.1 * s], ['s', S, .24 * s, .13, .05, .16, .14, .11], ['k', S, .32 * s, .29, .07, .085, .22, .07, 0, 0, -.35 * s], ['k', S, .17 * s, .28, .08, .06, .17, .055, 0, 0, .22 * s]];
// nohy sú dve striedajúce sa trojice; každá noha ide od tela hore a potom dolu na zem
const NOHY = p => two(s => [-.15, .02, .18].flatMap((z, i) => (i + (s > 0 ? 0 : 1)) % 2 === p ? [['c', D, .4 * s, .27, z, .035, .24, .035, 0, 0, -1.05 * s], ['c', D, .53 * s, .15, z, .03, .32, .03, 0, 0, .28 * s], ['s', D, .5 * s, .31, z, .042]] : []));
export function krabik() {
  const g = new T.Group(), m = L => mesh(hi(L)), telo = new T.Group(), k = [1, -1].map(s => { const q = new T.Group(); q.position.set(.3 * s, .02, .14); q.add(m(KLEP(s))); telo.add(q); return q; }), n = [0, 1].map(p => { const q = m(NOHY(p)); g.add(q); return q; }); telo.add(m(TELO)); g.add(telo);
  let st = 1, vs = 0, f = 0, mav = 3;
  // w = ako rýchlo hráč ide (0 stojí, 1 beží); vráti sa miesto vedľa hráča
  g.anim = (dt, t, w) => {
    const stoj = w < .12 ? 1 : 0, h = Math.min(dt, .033); vs += ((stoj - st) * 90 - vs * 11) * h; st += vs * h; const u = Math.max(0, Math.min(1, st)), b = 1 - u; f += dt * (7 + w * 16) * Math.min(1, w * 3 + b * .4);
    g.position.set(lerp(1.3, 1.22, u), 0, lerp(-.35, .12, u)); g.rotation.set(0, lerp(-1.5708, 0, u), 0);
    // nohy: pri behu sa trojice striedajú do strany, pri státí sa vystrú
    n.forEach((q, i) => { const a = f + i * Math.PI; q.position.set(Math.cos(a) * .11 * b * Math.min(1, w * 2 + .2), Math.max(0, Math.sin(a)) * .12 * b, 0); q.scale.set(1 - .16 * u, 1 + 1.05 * st, 1); });
    telo.position.set(0, .34 + st * .34 + Math.abs(Math.sin(f)) * .05 * b + Math.sin(t * 2.2) * .012 * u, 0); telo.rotation.set(-.38 * st, 0, Math.sin(f) * .09 * b); telo.scale.set(1 - .05 * u, 1 + .1 * st, 1);
    // klepetá: pri behu ich nesie pred sebou, pri státí ich zdvihne a občas zamáva
    if (u > .9 && (mav -= dt) < -1.6) mav = 4 + Math.random() * 5; if (b > .5) mav = Math.max(mav, 1.2); const z = mav < 0 && u > .9 ? 1 : 0; k.forEach((q, i) => { const s = i ? -1 : 1; q.rotation.set(-.15 * b, 0, s * (.5 * st + .1 * Math.sin(f + i * 3) * b + (z && !i ? .35 * Math.sin(t * 13) + .3 : .05 * Math.sin(t * 2.2 + i)))); q.position.y = .02 + .06 * st; });
  };
  return g;
}
