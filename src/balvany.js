// Čo sa dá ťažiť, má hrany: kameň, zlatý kameň a uhlie sú hranaté balvany, z ktorých trčí to, čo sa z nich vyťaží. Všetko, čo je len na ozdobu, je mäkké, z lístia alebo z machu (viď DECO v priroda.js).
import * as T from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { hash, clamp, smooth } from './util.js';
const col = new T.Color(), sne = new T.Color('#ffffff'), v = new T.Vector3(), n = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
// jeden kus: guľa, ktorej náhodné roviny odsekli boky. [x, y, z, rx, ry, rz, farba, číslo, jemnosť]
const kus = ([x, y, z, rx, ry, rz, c, s, det = 1], sneh) => {
  const g = new T.IcosahedronGeometry(1, det); g.deleteAttribute('uv'); const p = g.attributes.position, N = g.attributes.normal, C = new Float32Array(p.count * 3), R = Array.from({ length: det ? 9 : 3 }, (_, i) => { const u = hash(s, i) * 2 - 1, t = hash(s, i + 20) * 6.283, q = Math.sqrt(1 - u * u); return [Math.cos(t) * q, u * .8, Math.sin(t) * q, .68 + hash(s, i + 40) * .16]; });
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); n.copy(v); for (const [A, B, D, d] of R) { const q = v.x * A + v.y * B + v.z * D - d; if (q > 0) { v.x -= A * q; v.y -= B * q; v.z -= D * q; } } N.setXYZ(i, n.x / rx, n.y / ry, n.z / rz); p.setXYZ(i, x + v.x * rx, y + v.y * ry, z + v.z * rz); }
  for (let i = 0; i < p.count; i += 3) { // každá plôška má svoj odtieň a takmer ploché svetlo, dole je tma od zeme
    v.fromBufferAttribute(p, i); a.fromBufferAttribute(p, i + 1).sub(v); b.fromBufferAttribute(p, i + 2).sub(v); n.crossVectors(a, b).normalize(); col.set(c); const q = .9 + hash(s, i + 60) * .2 + n.y * .06; col.multiplyScalar(q);
    for (let k = 0; k < 3; k++) { const h = p.getY(i + k); if (sneh && n.y > .42 && h > sneh) { col.copy(sne); } v.fromBufferAttribute(N, i + k).normalize().multiplyScalar(.25).addScaledVector(n, .75).normalize(); N.setXYZ(i + k, v.x, v.y, v.z); const o = .62 + .38 * smooth(-.05, .5, h); C.set([col.r * o, col.g * o, col.b * o], (i + k) * 3); }
  }
  g.setAttribute('color', new T.BufferAttribute(C, 3)); return g;
};
const KAM = [[0, .42, 0, .98, .74, .84, '#aab1c6', 3], [.68, .3, .34, .55, .5, .5, '#8c94ab', 8], [-.62, .26, .42, .5, .42, .44, '#c4cadb', 5], [-.12, .92, -.1, .55, .42, .48, '#bfc6d8', 11]], ULOM = (c, d) => [[1.12, .08, -.2, .2, .17, .18, c, 21, 0], [-.98, .07, -.28, .23, .17, .2, d, 22, 0], [.2, .07, 1.02, .18, .15, .17, d, 23, 0]];
const S = {
  kamen: [...KAM, ...ULOM('#b7bdcf', '#9aa2b8')],
  zlatak: [[0, .4, 0, .96, .72, .82, '#cbb993', 13], [.62, .28, .3, .5, .46, .46, '#b8a47c', 8], [-.58, .26, .34, .44, .4, .4, '#dccdab', 5], [-.3, .92, .24, .34, .3, .31, '#ffc52e', 31], [.42, .78, .42, .27, .26, .26, '#ffd95c', 32, 0], [-.62, .52, .6, .24, .22, .22, '#ffc52e', 33, 0], [.14, 1.08, -.2, .27, .25, .26, '#ffe27d', 34, 0], [.82, .58, -.12, .22, .21, .21, '#ffd95c', 35, 0], [1.08, .08, -.3, .19, .16, .17, '#ffc52e', 24, 0], [-1, .07, -.22, .22, .16, .19, '#cbb993', 25, 0]],
  uhlie: [[0, .38, 0, .98, .7, .84, '#7f8398', 17], [.62, .27, .28, .46, .42, .42, '#6b6f84', 8], [.4, .74, .36, .38, .34, .35, '#2d2a3a', 41], [-.42, .8, .28, .33, .3, .31, '#383446', 42, 0], [.02, .34, .8, .38, .32, .32, '#2d2a3a', 43], [.08, 1.04, -.14, .31, .27, .29, '#383446', 44, 0], [-.8, .32, -.26, .29, .27, .28, '#2d2a3a', 45, 0], [1.06, .08, -.3, .21, .16, .18, '#383446', 26, 0], [-.88, .07, .5, .2, .15, .18, '#2d2a3a', 27, 0]]
};
const RUDA = new Set(['#ffc52e', '#ffd95c', '#ffe27d', '#2d2a3a', '#383446']); // na zlato a uhlie sneh nesadá, nech ich vidno aj v zime
export const BALVANY = {}; for (const k in S) { BALVANY[k] = () => mergeGeometries(S[k].map(q => kus(q))); BALVANY[k + 'Z'] = () => mergeGeometries(S[k].map(q => kus(q, RUDA.has(q[6]) ? 0 : .62))); }
