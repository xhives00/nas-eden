import * as T from 'three';
import { mesh, geo, mat, label } from './util.js';
import { dom } from './domy.js';
const K = '#3a3040', RB = ['#ff8a8a', '#ffc078', '#fff08a', '#9be59b', '#8ac8ff', '#c3a2ff'];
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i * Math.PI * 2 / n, i)).flat();
const LIGHT = { lampas: [0, 2.55, 0, .3, '#ffe9a0'], ohnisko: [0, .7, 0, .5, '#ff9a3d'], stromcek: [0, 5.95, 0, .42, '#ffe066'] };
const PUFF = new T.SphereGeometry(1, 10, 8), PUFFM = new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .75, emissive: '#8a93a8', emissiveIntensity: .35 }); PUFF.userData.keep = true;
export function buildModel(type) {
  const g = new T.Group(), [body, smoke] = dom(type, buildModel.low); g.add(body); if (type === 'lod') body.scale.setScalar(1.25);
  if (smoke) { const p = [0, 1, 2, 3].map(() => { const m = new T.Mesh(PUFF, PUFFM); g.add(m); return m; }); g.userData.smoke = t => p.forEach((m, i) => { const u = (t * .28 + i / 4) % 1; m.position.set(smoke[0] + Math.sin(u * 5 + i) * .22 + u * .5, smoke[1] + u * 2.2, smoke[2]); m.scale.setScalar((.12 + u * .42) * Math.min(1, (1 - u) * 4)); }); }
  if (type === 'mlyn') { const s = new T.Group(); s.position.set(0, 3.6, 1.55); s.add(mesh([['s', '#8a5a3c', 0, 0, 0, .28], ...[0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2; return [['b', '#fff', Math.sin(a) * 1.4, Math.cos(a) * 1.4, .05, .65, 2.1, .08, 0, 0, -a], ['b', '#c98d5a', Math.sin(a) * 1.3, Math.cos(a) * 1.3, .1, .1, 2.6, .1, 0, 0, -a]]; })])); g.add(s); g.userData.spin = s; }
  if (LIGHT[type]) { const [x, y, z, r, c] = LIGHT[type], m = new T.Mesh(new T.SphereGeometry(r, 14, 10), new T.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); const h = new T.Mesh(new T.SphereGeometry(r * 3, 14, 10), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .18, depthWrite: false })); m.add(h); g.add(m); g.userData.light = m; }
  if (type === 'zitne' || type === 'vinohrad' || type === 'chmelnica') {
    const q = []; if (type === 'chmelnica') { const F = ['#ff6f91', '#ffd23f', '#ffffff', '#ff9b5c', '#b58cff']; for (let i = 0; i < 5; i++) for (let k = 0; k < 8; k++) { const x = (i - 2) * 1.25 + Math.sin(k * 5 + i) * .12, z = (k - 3.5) * .6 + Math.sin(k * 3 + i * 2) * .06, h = [.72, 1.05, .62, .76, .7][i] + Math.sin(k * 4 + i) * .07, c = F[i]; q.push(['c', '#5fae55', x, h / 2, z, .035, h, .035], ['l', '#74c263', x + .11, h * .32, z, .15, .05, .07, 0, 0, .6], ['l', '#74c263', x - .11, h * .42, z, .15, .05, .07, 0, 0, -.6]);
      if (i === 1) q.push(['s', c, x, h + .08, z + .03, .29, .29, .06, -.25], ['m', '#8a5a3c', x, h + .09, z + .08, .15, .15, .06, -.25]); // slnečnice
      else if (i === 2) q.push(['m', c, x, h + .04, z, .24, .06, .24, .3], ['l', '#ffcf4d', x, h + .08, z + .02, .1, .07, .1]); // margarétky
      else if (i === 4) for (let n = 0; n < 4; n++) q.push(['l', n % 2 ? c : '#cdb0ff', x, h - .14 + n * .12, z, .12 - n * .018, .09, .12 - n * .018]); // levanduľa
      else q.push(['m', c, x, h + .08, z, .15, .19, .15], ...[0, 1, 2].map(n => ['l', i ? '#ffb884' : '#ff9ab3', x + Math.cos(n * 2.1) * .08, h + .17, z + Math.sin(n * 2.1) * .08, .075, .13, .075])); // tulipány
    } } else if (type === 'zitne') for (let i = 0; i < 5; i++) for (let k = 0; k < 9; k++) { const x = (i - 2) * 1.25 + Math.sin(k * 7) * .12, z = (k - 4) * .56; q.push(['c', '#d8bf5c', x, .45, z, .035, .9, .035], ['l', '#f2d16b', x, .98, z, .1, .24, .1], ['c', '#d8bf5c', x + .18, .4, z + .15, .035, .8, .035], ['l', '#f2d16b', x + .18, .88, z + .15, .1, .22, .1]); }
    else for (const i of [-2, 0, 2]) for (let k = 0; k < 5; k++) { const z = (k - 2) * 1.05; q.push(['s', '#7fc96b', i, 1.35, z, .42, .32, .5]); for (let n = 0; n < 5; n++) q.push(['l', '#9159c9', i + .3 + (n % 2) * .1, .95 - Math.floor(n / 2) * .16, z + (n % 2 - .5) * .2, .13]); }
    const m = mesh(q); m.position.y = .15; g.add(m); g.userData.crop = m;
  }
  if (type === 'majak') { const m = new T.Mesh(new T.ConeGeometry(2.6, 20, 20, 1, true).translate(0, -10, 0).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { a: { value: .5 } }, vertexShader: 'varying float d;void main(){d=position.z/20.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float a;varying float d;void main(){gl_FragColor=vec4(1.,.93,.65,a*pow(1.-clamp(abs(d),0.,1.),1.6));}' })); m.position.y = 7.95; const q = m.clone(); q.rotation.y = Math.PI; const b = new T.Group(); b.add(m, q); q.position.y = 7.95; g.add(b); g.userData.beam = b; g.userData.beamU = m.material.uniforms.a; }
  if (type === 'fontana') { const q = ring(10, a => [['l', '#bfeeff', Math.cos(a) * .95, 1.2, Math.sin(a) * .95, .1, .5, .1]]); const m = mesh(q, false); g.add(m); g.userData.jet = m; }
  return g;
}
export const site = r => { const q = [['c', '#e2c08c', 0, .04, 0, r, .1, r], ...ring(Math.round(r * 5), a => [['s', '#fff2d2', Math.cos(a) * r, .12, Math.sin(a) * r, .17]])]; const m = mesh(q, false); m.receiveShadow = true; return m; };
export { petModel } from './critters.js';
export { dom } from './domy.js';
// v0–v4 vozidlá do pretekov, p0–p4 prevleky do schovávačky
export const veh = a => dom('v' + a % 5)[0], prop = a => dom('p' + a % 5)[0];
export { label, geo, mat };
