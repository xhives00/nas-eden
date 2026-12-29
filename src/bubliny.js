// Bubliny: čo niekto hovorí alebo čo sa na nejakom mieste stalo, stojí vo svete nad ním a nie na obrazovke.
// Kto podíde bližšie, má text veľký; koho nezaujíma, beží ďalej a nechá ho za sebou. Čo hráč nemá ako vidieť, to sa ukáže hore ako bežný oznam.
import * as T from 'three'; import { citaj, clamp } from './util.js';
const F = 44, RD = 50, PX = 26, PY = 15, CHV = 18, MAX = 3; // písmo, riadok, okraje a chvostík v bodoch obrázka
const ZIVE = new Set(); // reč postáv, ktorú si drží postava sama
// text sa zalomí do vyrovnaných riadkov, aby bublina bola skôr okrúhla než dlhá
const lam = (x, t) => { const W = x.measureText(t).width, n = W < 620 ? 1 : W < 1250 ? 2 : W < 2100 ? 3 : Math.ceil(W / 700), max = n === 1 ? 1e9 : W / n * 1.13, L = ['']; for (const s of t.split(/\s+/)) { const q = L.at(-1), r = q ? q + ' ' + s : s; if (q && L.length <= n && x.measureText(r).width > max) L.push(s); else L[L.length - 1] = r; } return L; };
const kresli = (t, big) => {
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = `700 ${F}px "Baloo 2",ui-rounded,Nunito,system-ui,sans-serif`; x.font = f; const L = lam(x, t), w = Math.ceil(Math.max(...L.map(q => x.measureText(q).width))) + PX * 2, h = L.length * RD + PY * 2; c.width = w + 8; c.height = h + CHV + 8; x.font = f; x.translate(4, 4);
  x.beginPath(); x.roundRect(0, 0, w, h, Math.min(34, h / 2)); x.moveTo(w / 2 - 17, h - 2); x.lineTo(w / 2 + 2, h + CHV); x.lineTo(w / 2 + 19, h - 2); x.closePath(); x.strokeStyle = '#4a3b5230'; x.lineWidth = 6; x.stroke(); x.fillStyle = big ? '#fff1b8' : '#fffdf8'; x.fill(); x.fillStyle = '#4a3b52'; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((q, i) => x.fillText(q, w / 2, PY + RD * (i + .5) + 3));
  const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: m, transparent: true, depthWrite: false, depthTest: false, fog: false })); s.center.set(.5, 0); s.renderOrder = 7; s.userData = { w: c.width, h: c.height, m: .0068 }; s.scale.set(c.width * .0068, c.height * .0068, 1); return s;
};
// bublina, ktorú si postava pripne sama (h = výška jedného riadka v metroch); uvoľňuje sa ako každý iný popis
export const bublina = (t, { h = .44 } = {}) => { const s = kresli(t); s.userData.m = h / 68; ZIVE.add(s); return s; };
// iný popis vo svete, ktorý má byť zblízka čitateľný, ale nesmie zakryť výhľad (d = najviac aká časť šírky obrazovky)
export const strazit = (s, d = .4) => { s.userData = { w: s.scale.x, h: s.scale.y, m: 1, d }; ZIVE.add(s); return s; };
export function createBubliny(X) {
  const { S, scene, cam } = X, W = { L: [] }, V = new T.Vector3(), H = new T.Vector3(), U = new T.Vector3(), SM = new T.Vector3(), okno = document.querySelector('#sheet'), oznamy = document.querySelector('#toasts'), rohy = ['#bar', '#map'].map(q => document.querySelector(q)); let hranica = .95, roh = [], hT = 0, prekryv = false;
  const prec = b => { scene.remove(b.s); b.s.material.map.dispose(); b.s.material.dispose(); W.L = W.L.filter(q => q !== b); };
  // veľkosť sa mení s diaľkou ako všetko vo svete, len zblízka nikdy nezaberie viac než polovicu šírky obrazovky
  const velkost = (s, d, tg, zv = 1) => { const { w, h, m, d: c } = s.userData, na = 2 * d * tg / innerHeight / zv, k = Math.min(m * (!c && innerHeight < 500 ? 1.26 : 1), innerWidth * (c || .5) * na / w, innerHeight * .34 * na / h); s.scale.set(w * k, h * k, 1); return h * k; };
  // kde: [x, y, z] nad hlavou, alebo funkcia, ktorá ho vráti (kto sa hýbe). Na jednom mieste je vždy len jedna bublina.
  W.daj = (t, k, kde) => { const p = typeof kde === 'function' ? kde() : kde; if (!p || !p.every(Number.isFinite) || S.mode !== 'play') return false; for (const b of [...W.L]) if (Math.hypot(b.p[0] - p[0], b.p[2] - p[2]) < 3.2) prec(b); while (W.L.length >= MAX) prec(W.L[0]); const s = kresli(t, k === 'big'); s.material.opacity = 0; s.visible = false; scene.add(s); W.L.push({ t, k, kde, p, s, z: citaj(t, 3.5) * 1.35, n: 0, o: 0, vid: 0 }); return true; };
  W.tick = dt => {
    const tg = Math.tan(cam.fov * Math.PI / 360); if (ZIVE.size) cam.getWorldDirection(SM); if (ZIVE.size) for (const s of ZIVE) { if (!s.parent) { ZIVE.delete(s); continue; } s.getWorldPosition(U); velkost(s, Math.max(.2, H.copy(U).sub(cam.position).dot(SM)), tg, s.parent.getWorldScale(H).y); /* hĺbka, nie vzdialenosť, a väčšia postava má väčšiu aj bublinu */ if (!s.userData.d) s.visible = !S.photo && !W.L.some(b => Math.hypot(b.p[0] - U.x, b.p[2] - U.z) < 4.5); }
    if (!W.L.length) { if (prekryv) document.body.classList.toggle('recie', prekryv = false); return; } const cakaj = okno.classList.contains('open') || S.photo || document.hidden; let pr = false; if ((hT -= dt) < 0) { hT = .2; const v = oznamy.offsetHeight; hranica = v ? .94 - 2 * (v + 14) / innerHeight : .95; roh = rohy.map(e => e.getBoundingClientRect()).filter(r => r.height && r.height < innerHeight * .4).map(r => [r.left / innerWidth * 2 - 1, r.right / innerWidth * 2 - 1, 1 - (r.bottom + 8) / innerHeight * 2]); } // pod oznamom, tlačidlami a mapkou
    for (const b of [...W.L]) {
      const q = typeof b.kde === 'function' ? b.kde() : b.kde; if (q) b.p = q; V.set(...b.p); const d = V.distanceTo(cam.position); H.copy(V).project(cam); const vid = H.z < 1 && Math.abs(H.x) < .96 && H.y > -.95 && H.y < 1.5 && d < 30;
      if (!cakaj) { if (vid) { b.vid += dt; b.z -= dt; b.n = 0; } else b.n += dt; }
      if (b.vid < .5 && b.n > 1.1) { prec(b); X.toast(b.t, b.k); continue; } if (b.n > 9) { prec(b); continue; }
      const kon = b.z <= 0; b.o = clamp(b.o + (kon ? -3.5 : 5) * dt, 0, 1); if (kon && !b.o) { prec(b); continue; }
      b.s.visible = vid && !S.photo; b.s.material.opacity = b.o * clamp((30 - d) / 6, 0, 1) * .97; b.s.position.copy(V); const hy = velkost(b.s, d, tg) / (d * tg), sx = b.s.scale.x / (d * tg * cam.aspect) / 2, pre = H.y + hy - Math.min(hranica, ...roh.map(([l, r, y]) => H.x + sx > l && H.x - sx < r ? y : 1)); if (vid && Math.abs(H.x) < .8 && H.y + hy > .72) pr = true; if (pre > 0) b.s.position.addScaledVector(H.set(0, 1, 0).applyQuaternion(cam.quaternion), -Math.min(pre, .5) * d * tg); // zblízka by bola nad okrajom obrazovky, preto sa posunie nižšie
    }
    if (pr !== prekryv) document.body.classList.toggle('recie', prekryv = pr); // nápoveda hore uvoľní miesto bubline
  };
  return W;
}
