import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const angLerp = (a, b, t) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; };
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Všetky modely sú zoznam jednoduchých oblých tvarov, spojených do jednej siete s farbami vo vrcholoch.
const G = {
  z: new T.SphereGeometry(1, 6, 4),
  C: new T.CylinderGeometry(1, 1, 1, 32), H: new T.SphereGeometry(1, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2), O: new T.ConeGeometry(1, 1, 28, 6), Q: new T.TorusGeometry(1, .28, 14, 36), R: new T.TorusGeometry(1, .1, 10, 44), D: new T.CylinderGeometry(.72, 1, 1, 30),
  q: new T.ConeGeometry(1, 1, 6),
  S: new T.SphereGeometry(1, 24, 18),
  s: new T.SphereGeometry(1, 16, 12), m: new T.SphereGeometry(1, 11, 8), l: new T.SphereGeometry(1, 8, 6), c: new T.CylinderGeometry(1, 1, 1, 14), k: new T.ConeGeometry(1, 1, 14),
  t: new T.TorusGeometry(1, .28, 8, 18), b: roundBox(), e: roundBox(2), h: new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), r: new T.TorusGeometry(1, .1, 6, 24),
  d: new T.CylinderGeometry(.72, 1, 1, 14), o: new T.OctahedronGeometry(1)
};
function roundBox(n = 4) { // kocka so zaoblenými hranami
  const g = new T.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, N = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3(), R = .12;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); q.set(clamp(v.x, -.5 + R, .5 - R), clamp(v.y, -.5 + R, .5 - R), clamp(v.z, -.5 + R, .5 - R));
    v.sub(q); if (v.lengthSq() > 1e-9) v.normalize(); N.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(R).add(q); p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
G.o.setIndex(Array.from({ length: G.o.attributes.position.count }, (_, i) => i)); // všetko má index: spoločné vrcholy sa počítajú raz
const col = new T.Color(), m4 = new T.Matrix4(), qu = new T.Quaternion(), eu = new T.Euler();
// diel: [tvar, farba, x,y,z, sx,sy,sz, rx,ry,rz]
export function geo(parts, simple) {
  if (simple) parts = parts.map(p => p[0] === 's' ? ['m', ...p.slice(1)] : p[0] === 'l' ? ['o', ...p.slice(1)] : p);
  return mergeGeometries(parts.map(([s, c, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0]) => {
    const g = G[s].clone(); g.deleteAttribute('uv');
    g.applyMatrix4(m4.compose(new T.Vector3(x, y, z), qu.setFromEuler(eu.set(rx, ry, rz)), new T.Vector3(sx, sy, sz)));
    col.set(c); const a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = col.r; a[i + 1] = col.g; a[i + 2] = col.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
  }));
}
export const mat = new T.MeshLambertMaterial({ vertexColors: true });
const HI = { s: 'S', c: 'C', h: 'H', k: 'O', t: 'Q', r: 'R', d: 'D' }; export const hi = parts => parts.map(p => HI[p[0]] ? [HI[p[0]], ...p.slice(1)] : p);
export const mesh = (parts, shadow = true) => { const m = new T.Mesh(geo(parts), mat); m.castShadow = shadow; m.receiveShadow = false; return m; };
export const free = o => o.traverse(c => { if (c.geometry && !c.geometry.userData.keep) c.geometry.dispose(); if (c.isSprite) { c.material.map?.dispose(); c.material.dispose(); } });

export function label(text, { size = 44, bg = 'rgba(255,255,255,.88)', fg = '#4a3b52', h = .55, pad = 18 } = {}) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = `700 ${size}px "Baloo 2",ui-rounded,Nunito,system-ui,sans-serif`;
  x.font = f; const w = Math.ceil(x.measureText(text).width) + pad * 2; c.width = w; c.height = size + pad * 1.4; x.font = f;
  if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, c.width, c.height, c.height / 2); x.fill(); }
  x.fillStyle = fg; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText(text, w / 2, c.height / 2 + 2);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(h * w / c.height, h, 1); s.renderOrder = 5; return s;
}

let ac, master; export const sound = { on: true };
export function wakeAudio() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); master ??= (() => { const g = ac.createGain(); g.gain.value = .16; g.connect(ac.destination); return g; })(); if (ac.state !== 'running') ac.resume(); } catch { } }
function tone(f, t = 0, d = .12, type = 'sine', v = 1, to = f) { if (!ac || !sound.on) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g).connect(master); o.start(s); o.stop(s + d + .02); }
// jemná hudba: pomalé náhodné tóny z jednej milej stupnice
export const music = { on: true }; const SC = [262, 294, 330, 392, 440, 523, 587, 659], BASS = [131, 110, 175, 196]; let mt = 0, mb = 0;
setInterval(() => { if (!ac || !music.on || !sound.on || ac.state !== 'running' || document.hidden) return; const b = mt++ % 8; if (!b) { const f = BASS[mb++ % 4]; tone(f, 0, 3.2, 'sine', .32); tone(f * 1.5, .05, 3, 'sine', .14); } if (Math.random() < (b % 2 ? .3 : .65)) tone(SC[Math.floor(Math.random() * 8)], 0, 1.1, 'sine', .2); }, 430);
export const sfx = {
  pop: () => tone(420, 0, .1, 'sine', 1, 780), hammer: () => { tone(190, 0, .07, 'triangle', 1, 110); tone(900, 0, .03, 'square', .15); }, tap: () => tone(620, 0, .05, 'sine', .5),
  jump: () => tone(300, 0, .18, 'sine', .7, 620), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .22, 'triangle')), no: () => tone(240, 0, .18, 'triangle', .7, 170),
  magic: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, i * .07, .3, 'sine', .7)), splat: () => tone(500, 0, .16, 'triangle', .9, 90), chirp: () => { const f = 1800 + Math.random() * 900; for (let i = 0; i < 3; i++) tone(f, i * .11, .07, 'sine', .12, f * 1.25); }
};
