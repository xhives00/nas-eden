// Šípka pre úplného nováčika: skáče nad vecou, ku ktorej má ísť, a od hráča k nej vedie po zemi pár šípok. Kam ukazuje, povie prvá úloha (ulohy.js, W.kam); po druhej odmene už nie je.
import * as T from 'three'; import { free } from './util.js'; import { FARX, naObl } from './zem.js';
export function createSipka(X) {
  const { S, scene } = X, W = {}, N = 5; let G = null, k = null, kT = 0;
  const postav = () => {
    const m = new T.MeshBasicMaterial({ color: '#ff5f9a', fog: false, depthTest: false, transparent: true }), o = new T.MeshBasicMaterial({ color: '#ffffff', fog: false, depthTest: false, transparent: true }), g = G = new T.Group(); g.h = new T.Group(); g.z = [];
    const kus = (a, y) => { const p = new T.Mesh(a, m), q = new T.Mesh(a, o); p.position.y = q.position.y = y; q.scale.set(1.3, 1.16, 1.3); q.renderOrder = 8; p.renderOrder = 9; g.h.add(p, q); };
    kus(new T.ConeGeometry(.55, .8, 20).rotateX(Math.PI), .4); kus(new T.CylinderGeometry(.24, .24, .7, 16), 1.1); g.add(g.h);
    // šípka na zemi: ploché strieška s bielym okrajom
    const V = s => { const t = new T.Shape(), a = .44 * s; t.moveTo(0, a); t.lineTo(a, -a * .55); t.quadraticCurveTo(0, -a * .1, -a, -a * .55); t.closePath(); return new T.ShapeGeometry(t).rotateX(-Math.PI / 2).rotateY(Math.PI); };
    const A = V(1.35), B = V(1.95); for (let i = 0; i < N; i++) { const q = new T.Group(), a = new T.Mesh(A, new T.MeshBasicMaterial({ color: '#ff5f9a', fog: false, transparent: true, depthWrite: false })), b = new T.Mesh(B, new T.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, depthWrite: false })); a.position.y = .02; b.position.z = -.05; a.renderOrder = 3; b.renderOrder = 2; q.add(b, a); q.a = a.material; q.b = b.material; g.z.push(q); g.add(q); }
    scene.add(g);
  };
  W.kam = () => k;
  W.tick = (dt, t) => {
    if ((kT -= dt) < 0) { kT = .3; k = S.mode === 'play' && S.x < FARX && !naObl(S.x) && !S.ride?.boat ? X.ulohy.kam() : null; }
    if (!k) { if (G) { scene.remove(G); free(G); G = null; } return; }
    if (!G) postav(); const dx = k[0] - S.x, dz = k[1] - S.z, d = Math.hypot(dx, dz), r = Math.atan2(dx, dz), vid = !document.querySelector('#sheet').classList.contains('open') && !document.body.classList.contains('placing');
    G.visible = vid; G.h.position.set(k[0], X.height(k[0], k[1]) + (k[2] || 3) + Math.abs(Math.sin(t / 330)) * .7, k[1]); G.h.rotation.y = t / 700; G.h.scale.setScalar(1 + Math.max(0, Math.min(1.2, (d - 14) / 40)));
    G.z.forEach((q, i) => { const u = (i + t / 520 % 1) / N, l = 1.5 + u * 6.5; q.visible = d > l + 1.4; const x = S.x + dx / d * l, z = S.z + dz / d * l; q.position.set(x, Math.max(X.height(x, z), X.floor?.(x, z, S.y) ?? -9, .02) + .12, z); q.rotation.y = r; q.a.opacity = q.b.opacity = Math.sin(u * Math.PI) * .95; });
  };
  return W;
}
