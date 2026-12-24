import * as T from 'three';
import { clamp, smooth, geo } from './util.js';
// Hladké telá: guľôčky a valčeky sa "zlejú" do jednej mäkkej plochy, ktorá sa potom ohýba podľa kostí.
// E = elipsoid, C = zaoblený valček z bodu do bodu, P = farebný fľak na povrchu.
export const E = (x, y, z, rx, ry = rx, rz = rx, o = {}) => ({ e: 1, x, y, z, rx, ry, rz, ...o });
export const C = (x, y, z, r, x2, y2, z2, r2, o = {}) => ({ e: 0, x, y, z, r, dx: x2 - x, dy: y2 - y, dz: z2 - z, r2, ...o });
export const P = (x, y, z, rx, ry, rz, o = {}) => ({ e: 1, x, y, z, rx, ry, rz, ed: .035, ...o });
// B = kváder so zaoblenými hranami (polovičné rozmery), Y = zaoblený stĺp, hore môže byť užší
export const B = (x, y, z, hx, hy, hz, o = {}) => ({ e: 2, x, y, z, hx, hy, hz, r: Math.min(.18, hx, hy, hz), ...o });
export const Y = (x, y, z, R, h, o = {}) => ({ e: 3, x, y, z, rd: R, h, R2: R, r: Math.min(.14, h, R), ...o });
const col = new T.Color(), eu = new T.Euler(), m3 = new T.Matrix4();
const prep = p => { const q = { k: .08, f: 1, b: 0, ...p }; if (q.c) col.set(q.c); q.R = col.r; q.G = col.g; q.B = col.b; if (q.rot) q.m = m3.makeRotationFromEuler(eu.set(...q.rot)).transpose().elements.slice(); if (q.e === 3) { const k = (q.R2 - q.rd) / (2 * q.h); q.st = 1 / Math.sqrt(1 + k * k); } if (!q.e) { q.L = q.dx * q.dx + q.dy * q.dy + q.dz * q.dz || 1e-9; if (q.fl) q.fi = 1 / q.fl - 1; } return q; };
function dist(p, X, Y, Z) {
  let x = X - p.x, y = Y - p.y, z = Z - p.z;
  if (p.e) {
    if (p.m) { const m = p.m, a = m[0] * x + m[4] * y + m[8] * z, b = m[1] * x + m[5] * y + m[9] * z; z = m[2] * x + m[6] * y + m[10] * z; x = a; y = b; }
    if (p.e > 1) {
      const r = p.r, qy = Math.abs(y) - (p.e === 3 ? p.h : p.hy) + r; if (p.e === 2) { const a = Math.abs(x) - p.hx + r, c = Math.abs(z) - p.hz + r, u = a > 0 ? a : 0, v = qy > 0 ? qy : 0, w = c > 0 ? c : 0; return Math.sqrt(u * u + v * v + w * w) + Math.min(0, Math.max(a, qy, c)) - r; }
      const t = Math.min(1, Math.max(0, (y / p.h + 1) / 2)), a = Math.sqrt(x * x + z * z) - (p.rd + (p.R2 - p.rd) * t) + r, u = a > 0 ? a : 0, v = qy > 0 ? qy : 0; return (Math.sqrt(u * u + v * v) + Math.min(0, Math.max(a, qy)) - r) * p.st;
    }
    const a = x / p.rx, b = y / p.ry, c = z / p.rz, k0 = Math.sqrt(a * a + b * b + c * c), u = a / p.rx, v = b / p.ry, w = c / p.rz, k1 = Math.sqrt(u * u + v * v + w * w);
    return k1 < 1e-6 ? -Math.min(p.rx, p.ry, p.rz) : k0 * (k0 - 1) / k1;
  }
  let t = (x * p.dx + y * p.dy + z * p.dz) / p.L; t = t < 0 ? 0 : t > 1 ? 1 : t; x -= p.dx * t; y -= p.dy * t; z -= p.dz * t; if (p.fi) z += z * p.fi;
  const d = Math.sqrt(x * x + y * y + z * z) - (p.r + (p.r2 - p.r) * t); return p.fi ? d * .7 : d;
}
export function blob(list, { cell = .05, bones = 0, ao = 1 } = {}) {
  const all = list.map(prep), S = all.filter(p => p.ed === undefined), A = all.filter(p => p.ed !== undefined), n = S.length;
  let act = S; const field = (x, y, z) => { let d = 9; for (let i = 0; i < act.length; i++) { const p = act[i], q = dist(p, x, y, z), k = p.k; if (p.sub) { const g = .5 - .5 * (d + q) / k; if (g <= 0) continue; const h = g > 1 ? 1 : g; d = d + (-q - d) * h + k * h * (1 - h); } else { const g = .5 + .5 * (d - q) / k; if (g <= 0) continue; const h = g > 1 ? 1 : g; d = d + (q - d) * h - k * h * (1 - h); } } return d; };
  const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const p of S) { if (p.sub) continue; const X = p.e === 2 ? [p.hx, p.hy, p.hz] : p.e === 3 ? [Math.max(p.rd, p.R2), p.h, Math.max(p.rd, p.R2)] : [p.rx, p.ry, p.rz], r = p.e ? p.e > 1 ? Math.hypot(...X) : Math.max(...X) : 0; const pts = p.e ? [[p.x, p.y, p.z, p.rot ? r : X[0], p.rot ? r : X[1], p.rot ? r : X[2]]] : [[p.x, p.y, p.z, p.r, p.r, p.r], [p.x + p.dx, p.y + p.dy, p.z + p.dz, p.r2, p.r2, p.r2]]; for (const q of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q[i] - q[i + 3]); hi[i] = Math.max(hi[i], q[i] + q[i + 3]); } }
  const B = 4, N = lo.map((v, i) => Math.ceil((hi[i] - v + cell * 4) / cell / B) * B), o = lo.map(v => v - cell * 2), W = N[0] + 1, H = N[1] + 1, F = new Float32Array(W * H * (N[2] + 1)).fill(NaN), I = new Int32Array(F.length).fill(-1), at = (i, j, k) => i + W * (j + H * k);
  const val = (i, j, k) => { const a = at(i, j, k); return F[a] === F[a] ? F[a] : F[a] = field(o[0] + i * cell, o[1] + j * cell, o[2] + k * cell); };
  const pos = [], cells = [], near = [], wide = [], full = (x, y, z) => { act = S; return field(x, y, z); }, lim = B * cell * .87 * 1.35 + .03;
  for (let K = 0; K < N[2]; K += B) for (let J = 0; J < N[1]; J += B) for (let Q = 0; Q < N[0]; Q += B) {
    const cx = o[0] + (Q + B / 2) * cell, cy = o[1] + (J + B / 2) * cell, cz = o[2] + (K + B / 2) * cell; if (Math.abs(full(cx, cy, cz)) > lim) continue;
    act = S.filter(p => dist(p, cx, cy, cz) < lim + p.k + .1); const mine = act, more = S.filter(p => dist(p, cx, cy, cz) < lim + p.k + .4);
    for (let k = K; k < K + B; k++) for (let j = J; j < J + B; j++) for (let i = Q; i < Q + B; i++) {
      let m = 0, c = 0, x = 0, y = 0, z = 0; const v = [val(i, j, k), val(i + 1, j, k), val(i, j + 1, k), val(i + 1, j + 1, k), val(i, j, k + 1), val(i + 1, j, k + 1), val(i, j + 1, k + 1), val(i + 1, j + 1, k + 1)]; for (let q = 0; q < 8; q++) if (v[q] < 0) m |= 1 << q; if (!m || m === 255) continue;
      for (let a = 0; a < 8; a++) for (const s of [1, 2, 4]) { if (a & s) continue; const b = a | s; if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); x += (a & 1) + (s === 1 ? t : 0); y += (a >> 1 & 1) + (s === 2 ? t : 0); z += (a >> 2 & 1) + (s === 4 ? t : 0); c++; }
      I[at(i, j, k)] = pos.length / 3; cells.push(i, j, k); near.push(mine); wide.push(more); pos.push(o[0] + (i + x / c) * cell, o[1] + (j + y / c) * cell, o[2] + (k + z / c) * cell);
    }
  }
  act = S; const idx = [], quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let q = 0; q < cells.length; q += 3) { const i = cells[q], j = cells[q + 1], k = cells[q + 2], s = val(i, j, k) < 0, g = (a, b, c) => I[at(a, b, c)]; if (j && k && s !== val(i + 1, j, k) < 0) quad(g(i, j, k), g(i, j - 1, k), g(i, j - 1, k - 1), g(i, j, k - 1), !s); if (i && k && s !== val(i, j + 1, k) < 0) quad(g(i, j, k), g(i, j, k - 1), g(i - 1, j, k - 1), g(i - 1, j, k), !s); if (i && j && s !== val(i, j, k + 1) < 0) quad(g(i, j, k), g(i - 1, j, k), g(i - 1, j - 1, k), g(i, j - 1, k), !s); }
  const V = pos.length / 3, nor = new Float32Array(V * 3), cs = new Float32Array(V * 3), fur = new Float32Array(V), si = bones && new Uint8Array(V * 4), sw = bones && new Float32Array(V * 4), w = new Float32Array(Math.max(1, bones)), e = .012;
  const grad = (x, y, z) => { const a = field(x + e, y, z) - field(x - e, y, z), b = field(x, y + e, z) - field(x, y - e, z), c = field(x, y, z + e) - field(x, y, z - e), l = Math.sqrt(a * a + b * b + c * c) || 1; return [a / l, b / l, c / l, l / (2 * e)]; };
  for (let i = 0; i < V; i++) { let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let L = near[i].filter(p => dist(p, x, y, z) < p.k + Math.max(.07, cell * .7)); if (!L.length) L = near[i]; act = L; const n = L.length; // na povrchu sa ozýva len pár najbližších tvarov
    let g = grad(x, y, z); const d = clamp(field(x, y, z) / Math.max(.4, g[3]), -cell, cell); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; if (Math.abs(d) > cell * .3) g = grad(x, y, z); nor.set([g[0], g[1], g[2]], i * 3);
    let dd = 9, r = 0, gg = 0, b = 0, f = 0, cl = 0; w.fill(0);
    for (let q = 0; q < n; q++) { const p = L[q], D1 = dist(p, x, y, z); if (p.sub) { const h = clamp(.5 - .5 * (dd + D1) / p.k, 0, 1); dd = dd + (-D1 - dd) * h; if (p.c) { const u = smooth(.35, .75, h); r += (p.R - r) * u; gg += (p.G - gg) * u; b += (p.B - b) * u; } continue; } const h = clamp(.5 + .5 * (dd - D1) / p.k, 0, 1), u = smooth(.3, .7, h); dd = dd + (D1 - dd) * h - p.k * h * (1 - h); r += (p.R - r) * u; gg += (p.G - gg) * u; b += (p.B - b) * u; f += (p.f - f) * h; cl += ((p.cl ? 1 : 0) - cl) * u; if (bones) { const v = smooth(.15, .85, h); for (let t = 0; t < bones; t++) w[t] *= 1 - v; w[p.b] += v; } }
    for (const p of A) { let u = 1 - smooth(-p.ed, p.ed, dist(p, x, y, z)); if (u <= 0) continue; if (!p.cl) u *= 1 - cl; if (p.on !== undefined) u *= smooth(.3, .7, w[p.on]); if (p.c) { r += (p.R - r) * u; gg += (p.G - gg) * u; b += (p.B - b) * u; } if (p.ff !== undefined) f += (p.ff - f) * u; }
    act = wide[i]; const a1 = clamp(field(x + g[0] * .12, y + g[1] * .12, z + g[2] * .12) / .12, 0, 1), a2 = clamp(field(x + g[0] * .3, y + g[1] * .3, z + g[2] * .3) / .3, 0, 1), oc = 1 - ao * (.3 * (1 - a1) + .32 * (1 - a2)), lt = oc * (.93 + .09 * g[1]);
    cs[i * 3] = r * (lt * .85 + .15); cs[i * 3 + 1] = gg * lt; cs[i * 3 + 2] = b * (lt * .96 + .04); fur[i] = f * clamp(a1 * 1.3 - .3, 0, 1);
    if (bones) { const o4 = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4), s = o4.reduce((a, t) => a + w[t], 0) || 1; o4.forEach((t, m) => { si[i * 4 + m] = t; sw[i * 4 + m] = w[t] / s; }); }
  }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('color', new T.BufferAttribute(cs, 3)); G.setAttribute('fur', new T.BufferAttribute(fur, 1)); if (bones) { G.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); G.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); } G.setIndex(idx);
  // bod na povrchu pri pohľade spredu; hodí sa na oči, nos a ústa
  const surf = (x, y, from = 1.6) => { act = S; let z = from; for (let i = 0; i < 60; i++) { const d = field(x, y, z); if (d < .002) break; z -= Math.max(.004, d * .8); if (z < -1) { z = 0; break; } } const g = grad(x, y, z); return [x, y, z, g[0], g[1], g[2]]; };
  return { geo: G, surf, field };
}
export const face = (nx, ny, nz) => [Math.atan2(-ny, nz), Math.asin(clamp(nx, -1, 1)), 0];
// čiarka vedená po povrchu (ústa, fúzy, obočie)
export function line(surf, pts, r, c, lift = .004) { const q = new T.CatmullRomCurve3(pts.map(([x, y]) => { const s = surf(x, y); return new T.Vector3(s[0] + s[3] * lift, s[1] + s[4] * lift, s[2] + s[5] * lift); })), g = new T.TubeGeometry(q, 14, r, 6); g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); col.set(c); for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return [g, geo([[0, 'l'], [1, 'l']].map(([t]) => { const p = q.getPoint(t); return ['l', c, p.x, p.y, p.z, r]; }))]; }
// plôška prilepená na povrchu: f(u) dá dolný a horný okraj pre u od -1 do 1
export function patch(surf, cx, cy, w, f, c, lift = .008, nx = 12, ny = 6) { const V = [], N = [], K = [], ix = []; col.set(c); for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, [a, b] = f(u); for (let j = 0; j <= ny; j++) { const s = surf(cx + u * w, cy + a + (b - a) * j / ny); V.push(s[0] + s[3] * lift, s[1] + s[4] * lift, s[2] + s[5] * lift); N.push(s[3], s[4], s[5]); K.push(col.r, col.g, col.b); if (i && j) { const q = i * (ny + 1) + j, p = q - ny - 1; ix.push(p - 1, q - 1, q, p - 1, q, p); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(ix); return g; }
// mäkké svetlo po obryse; k = sila
export const rim = (m, k = .42) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{vec3 V=normalize(vViewPosition);float R=pow(1.-clamp(dot(normal,V),0.,1.),2.6);outgoingLight+=(diffuseColor.rgb*.75+.12)*R*${k.toFixed(2)}*(.35+.65*dot(outgoingLight,vec3(.33))/(dot(diffuseColor.rgb,vec3(.33))+.05));}\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'rim' + k; return m; };
