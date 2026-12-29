// Škriatok a dav škriatkov: jeden tvar v troch farbách, kreslený naraz, takže aj štyridsať škriatkov sú len tri kreslenia.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { geo } from './util.js';
import { blob, E, C } from './blob.js';
import { skin } from './body.js';
const two = f => [...f(1), ...f(-1)];
export const FARBY = [['#e8413f', '#5aa84f'], ['#3f8fe0', '#c98f3d'], ['#8a5bd6', '#4fa38a']];
// ruky: 'nic' ich nemá (kreslí ich zbor.js, aby sa hýbali), 'lampa' drží palicu s lampášom, 'hore' má obe vo vzduchu, 'dolu' ich má pri tele
const ARMS = { nic: () => [], lampa: c => [C(-.16, .42, .02, .055, -.27, .27, .1, .05, { c, k: .04 }), C(.16, .44, .02, .055, .33, .62, .12, .05, { c, k: .04 })], hore: c => two(s => [C(.16 * s, .45, .02, .055, .38 * s, .7, .06, .055, { c, k: .04 }), E(.4 * s, .75, .06, .062, .062, .062, { c: '#cfe6a2', k: .02 })]), dolu: c => two(s => [C(.16 * s, .43, .02, .055, .29 * s, .24, .08, .055, { c, k: .04 }), E(.3 * s, .2, .1, .06, .06, .06, { c: '#cfe6a2', k: .02 })]) };
const cache = new Map();
export function skriatok(hat, c, low, arms = 'dolu') {
  const key = hat + c + arms + !!low; let g = cache.get(key); if (g) return g;
  const b = blob([E(0, .36, 0, .19, .21, .16, { c }), E(0, .68, .02, .2, .175, .175, { c: '#cfe6a2', k: .05 }), E(0, .64, .2, .06, .055, .06, { c: '#b9d488', k: .03 }), ...two(s => [C(.15 * s, .68, 0, .06, .42 * s, .8, -.05, .012, { c: '#c3dd94', k: .04, fl: .6 }), C(.09 * s, .2, 0, .07, .1 * s, .07, .01, .065, { c: '#7a5236', k: .03 }), E(.1 * s, .05, .06, .075, .05, .12, { c: '#5a3b28', k: .02 })]), ...ARMS[arms](c), C(0, .8, 0, .185, .03, 1.02, -.04, .1, { c: hat, k: .04 }), C(.03, 1.02, -.04, .1, .16, 1.22, -.12, .03, { c: hat, k: .06 })], { cell: low ? .075 : .055 }).geo; b.deleteAttribute('fur');
  g = mergeGeometries([b, geo([...two(s => [['l', '#3a3040', .08 * s, .72, .185, .034, .044, .02], ['z', '#ffffff', .07 * s, .735, .205, .012]]), ['l', '#ffffff', .17, 1.24, -.13, .06], ['l', '#ffcf4d', 0, .33, .16, .035], ...(arms === 'lampa' ? [['c', '#8a5a3c', .36, .78, .14, .015, .3, .015, 0, 0, -.3]] : [['l', '#8a4a4a', 0, .585, .185, .05, .022, .02]])])]); g.userData.keep = true; cache.set(key, g); return g;
}
const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), K = new T.Vector3(), eu = new T.Euler();
export class Dav {
  constructor(to, n, low, arms) { this.n = n; this.G = FARBY.map(([h, c], i) => { const m = new T.InstancedMesh(skriatok(h, c, low, arms), skin, Math.ceil((n - i) / 3)); m.frustumCulled = false; m.visible = false; m.castShadow = !low && n < 12; to.add(m); return m; }); for (let i = 0; i < n; i++) this.set(i, 0, -50, 0, 0, .001); this.end(); }
  set(i, x, y, z, r, k = 1, rx = 0, rz = 0) { M.compose(V.set(x, y, z), Q.setFromEuler(eu.set(rx, r, rz, 'YXZ')), K.setScalar(Math.max(.001, k))); this.G[i % 3].setMatrixAt(Math.floor(i / 3), M); }
  end() { for (const m of this.G) m.instanceMatrix.needsUpdate = true; } show(v) { for (const m of this.G) m.visible = v; }
  dispose() { for (const m of this.G) { m.parent?.remove(m); m.dispose(); } }
}
