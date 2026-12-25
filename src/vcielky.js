// Po mede: včielky krúžia okolo hráča a samy zbierajú drobné veci navôkol.
import * as T from 'three'; import { mat, geo, clamp, lerp } from './util.js'; import { vcielka } from './vybehy.js'; import { NODE, TALL, FARX, height } from './zem.js';
export function createVcielky(X) {
  const { S, scene, world, sfx, fx } = X, N = 7, G = geo(vcielka(0, 0, 0, 1.5)), RO = new Map(), W = {}, d0 = new T.Object3D(); let zT = 0, bz = 0;
  // roj jedného hráča: B je zoznam včiel, každá buď krúži, alebo letí po nájdenú vec
  const roj = id => { let r = RO.get(id); if (!r) { const m = new T.InstancedMesh(G, mat, N); m.frustumCulled = false; scene.add(m); r = { m, k: 0, B: Array.from({ length: N }, (_, i) => ({ a: i * .9, x: 0, y: 0, z: 0, n: null, i })) }; RO.set(id, r); } return r; };
  const kresli = (r, dt, t, x, y, z, on) => {
    r.k = clamp(r.k + (on ? dt : -dt) * 1.6, 0, 1); r.m.visible = r.k > 0; if (!r.k) { r.nove = 1; return; } for (const b of r.B) {
      const a = t / 1000 * (1.7 + b.i * .13) * (b.i % 2 ? 1 : -1) + b.a, R = 1.25 + Math.sin(t / 900 + b.i * 2) * .35; let X1 = x + Math.cos(a) * R, Y1 = y + 1.5 + Math.sin(t / 400 + b.i * 1.7) * .5, Z1 = z + Math.sin(a) * R; if (b.n) { X1 = b.n.x; Y1 = b.n.y + .7; Z1 = b.n.z; }
      if (r.nove) { b.x = X1; b.y = Y1; b.z = Z1; } const dx = X1 - b.x, dy = Y1 - b.y, dz = Z1 - b.z, d = Math.hypot(dx, dy, dz), k = b.n ? Math.min(1, dt * 11 / Math.max(.01, d)) : Math.min(1, dt * 6); b.x += dx * k; b.y += dy * k; b.z += dz * k; if (b.n && d < .5) { b.hot = 1; b.x += Math.sin(t / 60 + b.i) * .05; }
      d0.position.set(b.x, b.y, b.z); d0.rotation.set(0, Math.atan2(dx, dz || .001), Math.sin(t / 90 + b.i) * .25); d0.scale.setScalar(r.k); d0.updateMatrix(); r.m.setMatrixAt(b.i, d0.matrix);
    } r.nove = 0; r.m.instanceMatrix.needsUpdate = true;
  };
  W.tick = (dt, t) => {
    const on = t < (S.medy || 0) && S.x < FARX && S.mode === 'play'; if (on || RO.has('ja')) { const r = roj('ja'); kresli(r, dt, t, S.x, S.y, S.z, on);
      if (on) { if ((bz -= dt) < 0) { bz = 1.6 + Math.random(); sfx.vcela?.(.35); } // hotové sa odnesú, voľné dvojice letia za najbližšou vecou
        const H = new Set(); for (const b of r.B) if (b.n && (b.hot || !X.zrele(b.n))) { if (b.hot && X.zrele(b.n)) H.add(b.n); b.n = null; b.hot = 0; } if (H.size) { X.zober([...H]); for (const n of H) fx.spark(n.x, n.y + .8, n.z, 7, '#ffd84a', .8); }
        if ((zT -= dt) < 0) { zT = .55; const vo = r.B.filter(b => !b.n), ma = new Set(r.B.map(b => b.n)); if (vo.length > 2) { let best = null, m = 9.5; for (const o of world.around(S.x, S.z)) { if (TALL[o.type] || (NODE[o.type].hits || 1) > 3 || ma.has(o) || !X.zrele(o)) continue; const d = Math.hypot(o.x - S.x, o.z - S.z); if (d < m) { m = d; best = o; } } if (best) for (const b of vo.slice(0, 2)) { b.n = best; b.hot = 0; } } } } else for (const b of r.B) b.n = null; }
    for (const [id, o] of X.others) { const v = o.tr === 19 && o.g.position.x < FARX && Math.hypot(o.g.position.x - S.x, o.g.position.z - S.z) < 60; if (v || RO.has(id)) kresli(roj(id), dt, t, o.g.position.x, o.g.position.y, o.g.position.z, v); }
    for (const [id, r] of RO) if (id !== 'ja' && !X.others.has(id)) { scene.remove(r.m); r.m.dispose(); RO.delete(id); }
  }; W.RO = RO;
  return W;
}
