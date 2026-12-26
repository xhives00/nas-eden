// Ako Bupíci hrajú na nástrojoch: ruky sa nástroja naozaj dotýkajú a trafia sa do tónov, ktoré práve znejú.
// Každý nástroj má v HR miesto (k: 'g' stojí na zemi, 'b' drží ho telo, 'f' ide s hlavou), vlastné časti v rukách a funkciu f, ktorá povie, kde sú ruky.
import * as T from 'three'; import { mesh, clamp, lerp, smooth } from './util.js'; import { telesa } from './nastroje-tvary.js';
const P2 = Math.PI / 2, PI = Math.PI, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), vL = V(), vR = V(), vT = V(), vU = V(), vS = V(), vH = V(), qA = new T.Quaternion(), qB = new T.Quaternion(), M = new T.Matrix4(), M2 = new T.Matrix4(), Z1 = V(0, 0, 1), kl = x => Math.exp(-Math.max(0, x)), sv = '#e8b277', kd = '#8f5230', bi = '#fff8ec', zl = '#ffc93c';

// ---------------- kedy ktorá ruka udrie ----------------
// jedna ruka: L je zoznam [čas v ms, výška 0 až 1, sila]; R.h je zdvih (0 práve udrela, 1 hore), R.p kam mieri, R.i koľký úder, R.f koľko prešlo do ďalšieho, R.r doznievanie úderu
const ruka = () => ({ L: [], j: 0, h: 1, p: .5, v: .6, i: -1, f: 0, r: 0 });
const krok = (R, ms, hore = 150, dole = 110) => { if (R.j && R.L[R.j - 1][0] > ms) R.j = 0; while (R.j < R.L.length && R.L[R.j][0] <= ms) R.j++; const a = R.L[R.j - 1], b = R.L[R.j], dp = a ? ms - a[0] : 9999, dn = b ? b[0] - ms : 9999, m = a && b ? b[0] - a[0] : 900; R.h = smooth(0, 1, Math.min(1, dp / hore)) * smooth(0, 1, Math.min(1, dn / dole)); R.p = lerp(a ? a[1] : b ? b[1] : .5, b ? b[1] : a ? a[1] : .5, b ? smooth(0, 1, clamp(1 - (dn - 30) / Math.min(360, Math.max(60, m * .8)), 0, 1)) : 0); R.v = a ? a[2] : .6; R.i = R.j - 1; R.f = a && b ? clamp(dp / m, 0, 1) : a ? Math.min(1, dp / 700) : 0; R.r = kl(dp / 130); R.dp = dp; return R; };
// noty [ms, midi, dĺžka, sila, druh] rozdelí medzi ruky: u všetky údery, l a r ľavá a pravá
const VZOR = [.2, .5, .8, .5, .35, .65, .95, .6];
export function rozdel(id, n, tep, dlz) {
  let U = []; if (n.length && !n.some(q => q[1] >= 1000)) for (const q of n) { const p = U[U.length - 1]; if (p && q[0] - p[0] < 35) { p[1] = Math.max(p[1], q[1]); p[2] = Math.max(p[2], q[3]); } else U.push([q[0], q[1], q[3], q[4]]); } else for (let i = 0; i * tep / 2 < dlz; i++) U.push([i * tep / 2, VZOR[(i * 3 + (i >> 3)) % 8], .7]); // celá nahraná fráza nemá jednotlivé tóny, ruky idú podľa taktu
  const a = Math.min(...U.map(q => q[1])), b = Math.max(...U.map(q => q[1])); for (const q of U) q[1] = b > a ? (q[1] - a) / (b - a) : .5; const S = { u: ruka(), l: ruka(), r: ruka() }; S.u.L = U; let na = 0;
  U.forEach((q, i) => { if (id === 'bubon' && q[2] > .84) { S.l.L.push(q); S.r.L.push(q); return; } const vys = ['xylofon', 'zvonky', 'piano', 'harfa'].includes(id); na = vys && q[1] < .3 ? 0 : vys && q[1] > .7 ? 1 : 1 - na; (na ? S.r : S.l).L.push(q); }); return S;
}

// ---------------- čo drží v rukách a kam siaha ----------------
const palka = (d, r, c = '#ff5f7f', s = sv) => [['c', s, 0, 0, d / 2, .024, d, .024, P2], ['s', c, 0, 0, d, r]], obe = (x, f) => { f(1, vL, x.l); f(-1, vR, x.r); };
// miesto na nástroji v súradniciach tela
const na = (x, o, a, b, c) => { o.set(a, b, c).applyMatrix4(x.M); return o; };
// palička v ruke: od ruky k špičke
const mier = (m, h, t) => { m.position.copy(h); m.quaternion.setFromUnitVectors(Z1, vU.copy(t).sub(h).normalize()); };
// f dostane x: { c postava, g nástroj, l r u ruky v čase, ms, t, M matica nástroja, kus časti v rukách }; do vL a vR zapíše, kam siahajú ruky
const dych = (x, a, b, c, d) => { const k = x.u.i % 2 ? .035 : -.035, w = x.u.r; na(x, vL, a[0], a[1] + (b ? k * w : 0), a[2]); na(x, vR, c[0], c[1] - (d ? k * w : 0), c[2]); };
export const HR = {
  // bubon je veľký ako Bupík, stojí na kolieskach a búcha sa doň mäkkými palicami z oboch strán
  bubon: { k: 'g', p: [0, 0, 1.2], kus: { l: palka(.62, .15, '#fff3dc'), r: palka(.62, .15, '#fff3dc') }, f: x => { let w = 0; obe(x, (s, o, R) => { const h = R.h, m = s > 0 ? x.kus.l : x.kus.r; w = Math.max(w, R.r * R.v); o.set(s * lerp(.7, .98, h), lerp(.82, 1.14, h), lerp(.56, .42, h)); na(x, vT, s * lerp(.42, 1.12, h), lerp(.8, 1.3, h), lerp(-.12, -.22, h)); mier(m, o, vT); }); x.g.scale.set(1 - w * .07, 1 + w * .05, 1 + w * .05); }, t: x => { x.c.h.rotation.x += .05; x.b.rotation.y += (x.l.r - x.r.r) * .1; } },
  bubienok: { k: 'b', p: [0, .5, .68], q: [.12, 0, 0], kus: { l: palka(.44, .035, kd, kd), r: palka(.44, .035, kd, kd) }, f: x => { obe(x, (s, o, R) => { o.set(s * lerp(.3, .36, R.h), lerp(.93, 1.08, R.h), .5); na(x, vT, s * .07, lerp(.31, .62, R.h), lerp(.06, .02, R.h)); mier(s > 0 ? x.kus.l : x.kus.r, o, vT); }); x.g.position.y -= Math.max(x.l.r, x.r.r) * .02; x.c.h.rotation.x += .14; } },
  triangel: { k: 'b', p: [.26, .76, .74], kus: { r: [['c', '#c3cede', 0, 0, .2, .022, .42, .022, P2], ['s', '#ff7fa8', 0, 0, -.02, .05]] }, f: x => { const R = x.u, w = kl(R.dp / 700); x.g.rotation.y = Math.sin(x.ms / 85) * .5 * w; x.g.rotation.z = Math.sin(x.ms / 130) * .08 * w; x.mat(); na(x, vL, 0, .4, 0); vR.set(lerp(-.2, -.42, R.h), lerp(.6, .82, R.h), .6); na(x, vT, lerp(-.1, -.42, R.h), lerp(-.3, -.12, R.h), 0); mier(x.kus.r, vR, vT); x.c.h.rotation.y -= .12; } },
  xylofon: { k: 'g', p: [0, .02, .98], q: [0, PI, 0], kus: { l: palka(.5, .06, '#ff5f7f'), r: palka(.5, .06, '#5ab8ff') }, f: x => { obe(x, (s, o, R) => { const X = lerp(-.52, .52, R.p); o.set(clamp(-X * .7 + s * .12, s > 0 ? -.05 : -.55, s > 0 ? .55 : .05), lerp(.82, 1, R.h), .5); na(x, vT, X, lerp(.6, .95, R.h), .08); mier(s > 0 ? x.kus.l : x.kus.r, o, vT); }); x.c.h.rotation.x += .16; x.c.h.rotation.y += lerp(.18, -.18, x.u.p); } },
  zvonky: { k: 'g', p: [0, .06, 1.02], q: [0, PI, 0], kus: { l: palka(.42, .06, '#ffffff'), r: palka(.42, .06, '#ffffff') }, f: x => { x.g.rotation.x = Math.sin(x.ms / 200) * .03; x.mat(); obe(x, (s, o, R) => { const X = lerp(-.42, .42, R.p); o.set(clamp(-X * .7 + s * .12, s > 0 ? -.05 : -.5, s > 0 ? .5 : .05), lerp(.9, 1, R.h), lerp(.56, .44, R.h)); na(x, vT, X, lerp(.66, .8, R.h), lerp(.07, .32, R.h)); mier(s > 0 ? x.kus.l : x.kus.r, o, vT); }); x.c.h.rotation.x += .08; x.c.h.rotation.y += lerp(.16, -.16, x.u.p); } },
  piano: { k: 'g', p: [0, 0, 1.02], f: x => { obe(x, (s, o, R) => na(x, o, clamp(lerp(.44, -.44, R.p), s > 0 ? -.06 : -.46, s > 0 ? .46 : .06), lerp(.66, .8, R.h), -.25)); }, t: x => { x.b.rotation.x += .05; x.b.rotation.z += Math.sin(x.be / 4) * .05; x.c.h.rotation.x += .12; x.c.h.rotation.y += lerp(.2, -.2, x.u.p); } },
  gong: { k: 'g', p: [0, 0, 1.16], pom: 1, kus: { r: palka(.66, .13, '#c0392f', kd) }, f: x => { const R = x.u, h = R.h; x.g.rotation.x = Math.sin(x.ms / 70) * .13 * kl(R.dp / 900); vR.set(lerp(-.12, -.62, h), lerp(.95, 1.02, h), lerp(.56, .3, h)); na(x, vT, lerp(0, -1.05, h), lerp(.8, 1.35, h), lerp(-.2, -.72, h)); mier(x.kus.r, vR, vT); vL.copy(vT).sub(vR).multiplyScalar(.16).add(vR); vL.x += .05; }, t: x => { const h = x.u.h; x.b.rotation.y += lerp(.12, -.55, h); x.c.h.rotation.y += lerp(-.1, .5, h); } },
  gitara: { k: 'b', p: [.02, .66, .5], q: [-.08, 0, .26], f: x => { const y = Math.cos(PI * (x.u.i + x.u.f + .5)); na(x, vR, -.04, y * .15, .15); na(x, vL, lerp(.78, .42, x.u.p), -.05, .07); x.b.rotation.z += Math.sin(x.be / 2) * .05; x.c.h.rotation.y += .14; } },
  ukulele: { k: 'b', p: [.0, .78, .5], q: [-.08, 0, .32], f: x => { const y = Math.cos(PI * (x.u.i + x.u.f + .5)); na(x, vR, .0, y * .12, .14); na(x, vL, lerp(.52, .3, x.u.p), -.05, .06); x.b.rotation.z += Math.sin(x.be / 2) * .08; } },
  // husle pod bradou, sláčik ide každým tónom na druhú stranu
  husle: { k: 'b', p: [.22, .97, .8], bas: [[.45, .02, .89], [-.1, .98, .05]], s: .82, kus: { r: [['c', sv, 0, 0, .36, .018, .84, .018, P2], ['c', bi, 0, -.035, .36, .012, .76, .012, P2], ['b', kd, 0, -.02, 0, .05, .06, .09]] }, f: x => { const s = x.u.i % 2 ? 1 - x.u.f : x.u.f; na(x, vL, lerp(.5, .36, x.u.p), .02, -.13); na(x, vT, .1, 0, .17); vR.set(lerp(-.1, -.46, s), vT.y - .02, vT.z + lerp(.04, .0, s)); mier(x.kus.r, vR, vT); x.c.h.rotation.z -= .2; x.c.h.rotation.y += .16; x.b.rotation.z += Math.sin(x.be / 4) * .06; } },
  gajdy: { k: 'b', p: [.1, .7, .5], f: x => { const d = Math.sin(x.be / 4); x.m.scale.set(1 + d * .05, 1 - d * .04, 1 + d * .05); dych(x, [-.02, -.14, .24], 1, [-.18, -.26, .28], 1); x.b.rotation.z += Math.sin(x.be / 2) * .06; } },
  fujara: { k: 'b', p: [.06, .04, .67], s: .76, q: [-.03, 0, .03], f: x => { dych(x, [.06, 1.08, .02], 1, [-.06, .74, .03], 1); x.b.rotation.z += Math.sin(x.be / 4) * .07; } },
  // priečna flauta ide od úst doprava
  flauta: { k: 'f', u: [0, .02, -.08], q: [0, -1.4, .1], f: x => { dych(x, [-.02, -.06, .14], 1, [.02, -.05, .46], 1); }, t: x => { x.c.h.rotation.z += .06; x.b.rotation.z += Math.sin(x.be / 4) * .06; } },
  trubka: { k: 'f', u: [0, 0, -.17], q: [-.12, 0, 0], s: .85, f: x => { dych(x, [.08, -.14, .06], 0, [-.08, .07, .06], 1); x.b.rotation.x -= .05 + x.u.r * .05; } },
  ponozkofon: { k: 'f', u: [0, 0, -.13], q: [.32, 0, 0], f: x => { const w = x.u.r; x.m.scale.set(1 + w * .14, 1 + w * .14, 1 - w * .08); dych(x, [.13, -.08, .08], 1, [-.13, -.08, .14], 1); } },
  saxofon: { k: 'f', u: [0, .62, -.2], q: [.26, .1, .08], f: x => { dych(x, [.08, .4, .04], 1, [-.08, .16, .08], 1); x.b.rotation.z += Math.sin(x.be / 4) * .08; x.b.rotation.x -= .04; } },
  tuba: { k: 'f', u: [-.14, .56, -.22], q: [.04, .62, -.04], s: 1.12, f: x => { const w = x.u.r * .05; x.m.scale.set(1 + w, 1 + w * .5, 1 + w); dych(x, [.3, .22, -.02], 0, [-.26, .26, 0], 1); x.b.rotation.x -= .04; } },
  // mech harmoniky sa rozťahuje aj s rukami
  harmonika: { k: 'b', p: [0, .72, .6], f: x => { const o = .5 + .5 * Math.sin(x.be / 4); x.m.scale.x = .72 + .55 * o; x.g.rotation.z = Math.sin(x.be / 8) * .08; x.mat(); na(x, vL, .42 * x.m.scale.x, .04 + (x.u.i % 2) * .04, -.04); na(x, vR, -.42 * x.m.scale.x, .04 - (x.u.i % 2) * .04, -.04); } },
  // ninera: pravá ruka točí kľukou, ľavá stláča klávesy
  ninera: { k: 'b', p: [.04, .64, .6], q: [-.05, 0, .1], kus: { x: [['c', '#dfe6f2', -.62, 0, 0, .025, .16, .025, 0, 0, P2], ['b', '#dfe6f2', -.7, -.08, 0, .03, .2, .04], ['s', '#ff6b7f', -.75, -.17, 0, .06]] }, f: x => { const a = x.ms / 1000 * 5.2, k = x.kus.x; k.rotation.x = a; na(x, vR, -.72, -Math.cos(a) * .16, -Math.sin(a) * .16); na(x, vL, lerp(.3, -.08, x.u.p), lerp(.05, .13, x.u.h), .23); x.c.h.rotation.x += .08; } },
  kontrabas: { k: 'g', p: [.4, 0, .68], q: [0, -.2, -.17], pom: 1, f: x => { const w = x.u.r; x.m.scale.x = 1 + Math.sin(x.ms / 28) * .012 * w; na(x, vL, -.02, lerp(1.72, 1.24, x.u.p), .16); na(x, vR, lerp(-.02, -.18, smooth(0, 1, Math.min(1, x.u.dp / 160)) * x.u.h), .92, .22); }, t: x => { x.b.rotation.y += .22; x.b.rotation.z += Math.sin(x.be / 2) * .05; x.c.h.rotation.y -= .1; } },
  // harfa stojí medzi labkami, struny sa brnkajú z oboch strán
  harfa: { k: 'g', p: [.04, 0, 1.14], q: [0, 1.22, 0], f: x => { obe(x, (s, o, R) => na(x, o, lerp(.4, -.02, R.p), .92 + R.p * .16, s * lerp(.05, .2, R.h))); }, t: x => { x.b.rotation.z += Math.sin(x.be / 4) * .06; x.c.h.rotation.z += .08; x.c.h.rotation.y += Math.sin(x.be / 8) * .1; } }
};
// nástroj aj s tým, čo patrí do rúk; m je telo nástroja
export function hranie(id, S) {
  const D = HR[id], g = new T.Group(), m = mesh(telesa(id)), kus = {}; g.add(m); g.scale.setScalar(D.s || 1); const w = { id, D, g, m, kus, S, ms: 0, be: 0 }; for (const k in D.kus || {}) { kus[k] = mesh(D.kus[k]); if (k === 'x') g.add(kus[k]); }
  w.von = () => { g.removeFromParent(); m.geometry.dispose(); for (const k in kus) { kus[k].removeFromParent(); kus[k].geometry.dispose(); } }; return w;
}
// kde má postavička ústa: najďalej vysunutý bod tváre
const usta = q => { if (q.uz) return q.uz; const p = q.soft?.attributes.position; let z = .58; if (p) for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < .11 && p.getY(i) > 1.06 && p.getY(i) < 1.24) z = Math.max(z, p.getZ(i)); return q.uz = Math.min(z, .9); };
// ruka od pleca k cieľu: rameno sa natiahne a plece sa kúsok posunie, aby labka na nástroj naozaj dosiahla
const siahni = (c, b, s, o, w) => { const W = c.q.wing; vS.set(.4 * s, .47, .03); vU.copy(o).sub(vS); const d = vU.length() || 1, e = clamp(d - .5, 0, .24); vS.addScaledVector(vU, e / d * w); vU.copy(o).sub(vS); const hx = W ? .44 : .36, hy = W ? -.25 : -.18, hz = W ? 0 : .06, L = vU.length(), k = clamp(Math.sqrt(Math.max(.01, L * L - hy * hy - hz * hz)) / hx, .6, 2.3); qA.copy(b.quaternion); qB.setFromUnitVectors(vH.set(hx * k * s, hy, hz).normalize(), vU.normalize()); b.quaternion.copy(qA.slerp(qB, w)); b.scale.x = lerp(1, k, w); b.position.copy(vS); };
// volá postavička na konci svojho pohybu
export function hraj(c, w, dt) {
  const D = w.D, x = w.x ||= { c, b: c.b, g: w.g, m: w.m, kus: w.kus, M: new T.Matrix4(), mat: null }, b = c.b, hl = c.h, S = w.S, ms = x.ms = w.ms, be = x.be = w.be; c.hw = Math.min(1, (c.hw || 0) + dt * 5); const [ho, dl] = w.id === 'gong' ? [620, 420] : w.id === 'bubon' ? [190, 150] : [150, 110]; x.u = krok(S.u, ms, ho, dl); x.l = krok(S.l, ms, ho, dl); x.r = krok(S.r, ms, ho, dl);
  // telo sa pohupuje do rytmu a jedna labka podupkáva, k veciam na zemi stojí pevnejšie
  const zem = D.k === 'g', k = Math.sin(be / 2); b.position.y += Math.abs(k) * (zem ? .035 : .07); c.torso.rotation.z = 0; hl.rotation.z = zem || D.k === 'b' ? Math.sin(be / 4) * .07 : 0; hl.rotation.y *= .3; hl.rotation.x *= .4; if (!c.zv && !c.lift && c.hudS) { c.f1.rotation.x = -Math.max(0, Math.sin(be)) * .32; }
  const P = zem ? c.g : D.k === 'f' ? c.face : b, g = w.g; if (g.parent !== P) P.add(g); for (const q in w.kus) if (q !== 'x' && w.kus[q].parent !== b) b.add(w.kus[q]);
  if (D.bas) { const X = vU.set(...D.bas[0]).normalize(), Zz = vT.set(...D.bas[1]).normalize(), Y = vH.copy(Zz).cross(X).normalize(); M.makeBasis(X, Y, Zz.copy(X).cross(Y)); g.quaternion.setFromRotationMatrix(M); } else g.rotation.set(...(D.q || [0, 0, 0])); const s = D.s || 1; g.scale.setScalar(s);
  if (D.k === 'f') { const u = vU.set(...D.u).multiplyScalar(s).applyQuaternion(g.quaternion); g.position.set(-u.x, 1.13 - u.y, usta(c.q) - .02 - u.z); } else g.position.set(D.p[0], D.p[1] + (zem ? c.lift || 0 : 0), D.p[2]);
  D.t?.(x); // telo a hlava sa pohnú prv, než sa spočíta, kde je nástroj
  x.mat ||= () => { g.updateMatrix(); if (D.k === 'f') { hl.updateMatrix(); c.face.updateMatrix(); c.torso.updateMatrix(); x.M.multiplyMatrices(c.torso.matrix, hl.matrix).multiply(c.face.matrix).multiply(g.matrix); } else if (zem) { b.updateMatrix(); x.M.copy(b.matrix).invert().multiply(g.matrix); } else x.M.copy(g.matrix); }; x.mat(); D.f(x);
  // ruky visia na trupe, ktorý dýcha
  c.torso.updateMatrix(); M2.copy(c.torso.matrix).invert(); siahni(c, c.a1, 1, vL.applyMatrix4(M2), c.hw); siahni(c, c.a2, -1, vR.applyMatrix4(M2), c.hw); c.hrl = 1;
}
export const dohraj = c => { c.hrl = c.hw = 0; c.a1.position.set(.4, .47, .03); c.a2.position.set(-.4, .47, .03); c.a1.scale.x = c.a2.scale.x = 1; };
// vymyslený rytmus pre tých, čo si len tak brnkajú (domáci na ostrove)
export const brnkaj = (id, tep = 420, takt = 16) => hranie(id, rozdel(id, [], tep, tep * takt));
