// Dúhová tyč: teleskopická tyč do Oblačného mesta sa rozsypala na sedem dielov a každý odfúklo na iný veľký ostrov. Hľadajú sa, až keď stojí lodenica a hráč si úlohu vezme z tabule (src/ulohy.js).
// Každý hráč zbiera sám za seba, v players/<uid>/duha/<ostrov> je 1, st je počet dielov, ktoré už na námestí vyrástli.
import * as T from 'three'; import { mesh, label, free, clamp, smooth } from './util.js'; import { VYTAH } from './oblaky.js'; import { ISLES, FARX, height, chodnik, isleAt, naObl } from './zem.js';
export const DUHA = ['#ff6b7f', '#ff9f43', '#ffd84a', '#6fcf6b', '#4fb8f0', '#6f86f0', '#b98cff'];
const TON = [523, 587, 659, 698, 784, 880, 988], PI = Math.PI, two = f => [...f(1), ...f(-1)];
// ostrov: [kde od stredu], čo hra povie, a ozdoba, podľa ktorej je diel spoznať
const DIELY = {
  ostrov: { p: [26, -24], n: 'Červený', t: 'Papagáje na ňom sedávali a hádali sa, kto je na rade.', d: () => two(s => [['s', '#5bd0a0', .5 * s, .28, 0, .09, .3, .05, 0, 0, -.5 * s], ['s', '#ffd84a', .32 * s, .3, 0, .07, .26, .05, 0, 0, -.25 * s], ['s', '#4fb0f0', .66 * s, .22, 0, .08, .26, .05, 0, 0, -.8 * s]]) },
  hrib: { p: [18, -14], n: 'Oranžový', t: 'Dráčik si na ňom piekol hríbiky. Ešte je teplý!', d: () => [-.5, .1, .55].flatMap((x, i) => [['c', '#fff3dc', x, .24, 0, .07, .24, .07], ['H', ['#ff6f7f', '#7ff0e0', '#ffcf4d'][i], x, .32, 0, .2, .2, .2], ['l', '#ffffff', x + .06, .42, .1, .045]]) },
  cuk: { p: [19, 18], n: 'Žltý', t: 'Je z lízanky. Medvedíky ho skoro celý zjedli.', d: () => two(s => [['c', '#ffffff', .45 * s, .3, 0, .035, .5, .035], ['C', '#ff8fc0', .45 * s, .62, 0, .24, .1, .24, PI / 2], ['C', '#ffffff', .45 * s, .62, .03, .15, .1, .15, PI / 2], ['C', '#ff5f9f', .45 * s, .62, .06, .07, .1, .07, PI / 2]]) },
  drh: { s: .85, n: 'Zelený', t: 'Dračí duch na ňom cvičil stojku. Aj s fúzmi.', d: () => [-.55, -.28, 0, .28, .55].flatMap((x, i) => [['k', i % 2 ? '#2f9f86' : '#ffcf4d', x, .3, 0, .13, .34, .1]]) },
  lad: { p: [15, -24], n: 'Modrý', t: 'Tučniaky sa na ňom vozili z kopca. Brrr, studí!', d: () => [-.6, -.35, -.1, .2, .5].flatMap((x, i) => [['k', '#d8f4ff', x, -.32 - (i % 2) * .06, 0, .09, .36 + (i % 2) * .12, .09, PI], ['s', '#ffffff', x, .16, 0, .2, .09, .15]]) },
  pir: { p: [11, 11], n: 'Tmavomodrý', t: 'Opice na ňom hrali hojdačku. Kapitán hral rozhodcu.', d: () => [['t', '#e0b584', 0, 0, 0, .17, .17, .5, 0, PI / 2], ['t', '#e0b584', .16, 0, 0, .17, .17, .5, 0, PI / 2], ['c', '#8a5a3c', -.4, .4, 0, .03, .6, .03], ['b', '#ff5f6f', -.2, .55, 0, .36, .24, .03], ['s', '#ffffff', -.2, .55, .02, .07]] },
  skr: { p: [20, 14], n: 'Fialový', t: 'Škriatkovia ho schovali do ponožky. Vonia… zaujímavo.', d: () => two(s => [['b', '#ffd84a', .42 * s, -.3, 0, .22, .46, .13], ['s', '#ff6f91', .46 * s, -.54, 0, .2, .12, .12], ['b', '#ff6f91', .42 * s, -.1, 0, .25, .12, .16]]) }
};
export const PORADIE = Object.keys(DIELY);
// diel tyče: tri rúrky zasunuté do seba, medzi nimi zlaté objímky
const diel = id => { const c = DUHA[PORADIE.indexOf(id)], K = DIELY[id], l = '#' + new T.Color(c).lerp(new T.Color('#ffffff'), .38).getHexString(), H = PI / 2; return mesh([['C', c, -.52, 0, 0, .21, .74, .21, 0, 0, H], ['C', l, .1, 0, 0, .165, .6, .165, 0, 0, H], ['C', c, .62, 0, 0, .12, .56, .12, 0, 0, H], ['C', '#ffcf4d', -.88, 0, 0, .25, .12, .25, 0, 0, H], ['C', '#ffcf4d', -.17, 0, 0, .25, .14, .25, 0, 0, H], ['C', '#ffcf4d', .37, 0, 0, .2, .12, .2, 0, 0, H], ['s', '#ffcf4d', .92, 0, 0, .17], ...K.d()], false); };
// ---------- tyč na námestí: sedem rúrok v jednom kreslení, vysúvajú sa jedna z druhej ----------
const DL = [3.2, 3.9, 4.8, 6, 7.6, 9.6, 11.9], KRUT = Math.PI * 2 / 9.2, POL = 1.2; // dĺžky rúrok (dolu krátke, aby bolo zo zeme vidno viac farieb; spolu 47), o koľko sa na metri otočí dúhová stuha, ako ďaleko od tyče sa letí
const rura = () => {
  const P = [], N = [], C = [], SE = [], c = new T.Color(), m = 12, w = new T.Color('#ffffff');
  const pas = (s, r0, r1, y0, y1, a0, a1, f, w0 = 0) => { const b = [[a0, y0, r0, w0], [a1, y0, r0, w0], [a1, y1, r1, 0], [a0, y1, r1, 0]], z = [a0 + (y1 - y0) * f, 0]; b[2][0] = a1 + z[0] - a0; b[3][0] = z[0]; for (const i of [0, 2, 1, 0, 3, 2]) { const [a, y, r] = b[i]; P.push(Math.cos(a) * r, y, Math.sin(a) * r); N.push(Math.cos(a), 0, Math.sin(a)); C.push(c.r, c.g, c.b); SE.push(s); } };
  for (let s = 0; s < 7; s++) {
    const r = .42 - s * .037, f = .5, D = DL[s], n = 6 + s;  for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) { const y0 = -.3 + (D + .3) * j / n, y1 = -.3 + (D + .3) * (j + 1) / n, a = k / m * PI * 2 + y0 * f; c.set(DUHA[s]); if (k % 4 === 3) c.lerp(w, .5); else if (k % 4 === 1) c.offsetHSL(0, .06, -.05); pas(s, r, r, y0, y1, a, a + PI * 2 / m, f); }
    // objímka na konci rúrky, na poslednej je guľa
    const G = s < 6 ? [[r, r + .1, 0], [r + .1, r + .1, .34], [r + .1, r - .03, .04]] : [[r, .34, .1], [.34, .4, .18], [.4, .34, .18], [.34, 0, .14]]; let y = D - .4; c.set('#ffcf4d'); for (const [a, b, h] of G) { for (let k = 0; k < m; k++) pas(s, a, b, y, y + h, k / m * PI * 2, (k + 1) / m * PI * 2, 0); y += h; }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.sek = SE; g.zak = new Float32Array(P); return g;
};
// dúhová stuha okolo tyče: po nej sa hráč zvezie hore
const stuha = () => { const P = [], C = [], I = [], c = new T.Color(), n = 170, H = 45; for (let k = 0; k < 7; k++) { c.set(DUHA[6 - k]); for (let i = 0; i <= n; i++) { const y = H * i / n, a = y * KRUT, u = Math.min(1, i / 8); for (const e of [k, k + 1]) { P.push(Math.cos(a) * (POL - .12), y + (e / 7 - .5) * 1.05 * u + .35, Math.sin(a) * (POL - .12)); C.push(c.r, c.g, c.b); } } } for (let i = 0; i < n; i++) for (let k = 0; k < 7; k++) { const b = k * (n + 1) * 2 + i * 2; I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.n = n; g.h = H; return g; };
export function createDuha(X) {
  const { S, scene, fx, sfx, toast, world } = X, W = {}, R = Math.random, ja = () => S.players[X.net?.uid] || {}, teraz = new Set(), mam = W.mam = id => !!ja().duha?.[id] || teraz.has(id);
  W.pocet = () => PORADIE.filter(mam).length; W.hotovo = () => W.pocet() === PORADIE.length;
  // kto už nejaký diel má, ten hľadá ďalej aj bez tabule
  W.prijate = () => !!ja().ul?.duha || W.pocet() > 0; const hlada = () => W.prijate() && !W.hotovo();
  // miesto dielu; keby tam niekto niečo postavil, posunie sa kúsok vedľa
  const kde = id => { const I = ISLES.find(q => q.id === id), K = DIELY[id]; if (K.s) { const [x, z] = chodnik(K.s); return [x, z]; } const [a, b] = [I.x + K.p[0], I.z + K.p[1]], zle = (x, z) => height(x, z) < .6 || Object.values(S.builds).some(q => Math.hypot(q.x - x, q.z - z) < (X.BUILDS[q.t]?.r || 1) + 2.2) || X.ruins(x, z) || (world.around(x, z) || []).some(o => Math.hypot(o.x - x, o.z - z) < 1.5); for (let d = 0; d < 16; d += 1.2) for (let i = 0; i < (d ? 10 : 1); i++) { const x = a + Math.cos(i * .628) * d, z = b + Math.sin(i * .628) * d; if (!zle(x, z)) return [x, z]; } return [a, b]; };
  W.kde = kde; const M = new Map(); let blizko = null, qT = 0, iT = 0, cT = 0;
  const luc = c => { const g = new T.CylinderGeometry(.3, .62, 34, 14, 1, true).translate(0, 17, 0), v = document.createElement('canvas'), x = v.getContext('2d'); v.width = 4; v.height = 64; const q = x.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#fff0'); q.addColorStop(1, '#ffff'); x.fillStyle = q; x.fillRect(0, 0, 4, 64); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, map: new T.CanvasTexture(v), transparent: true, opacity: .32, depthWrite: false, side: T.DoubleSide, fog: false })); m.renderOrder = 3; return m; };
  const postav = id => { const g = new T.Group(), p = diel(id), i = PORADIE.indexOf(id), l = label('🌈 Diel dúhovej tyče', { h: .5 }); p.scale.setScalar(1.25); l.position.y = 2.75; g.add(p, luc(DUHA[i]), l); g.p = p; g.l = l; scene.add(g); return g; };
  const vezmi = id => {
    if (mam(id)) return; const g = M.get(id), n = W.pocet() + 1, i = PORADIE.indexOf(id), K = DIELY[id], [x, z] = [g.position.x, g.position.z], y = g.position.y; teraz.add(id); X.net.set(`game/players/${X.net.uid}/duha/${id}`, 1); g.visible = false; blizko = null;
    for (let k = 0; k < n; k++) setTimeout(() => sfx.cink(1.2, TON[k]), k * 140); X.burst(x, y + 1.4, z, 26, 7); fx.confetti(x, y + 2, z, 30, 6, [DUHA[i], '#ffffff', '#ffe48a'], .3); X.buzz(40); X.fly('+1 🌈'); X.say('🌈');
    toast(`🌈 ${K.n} diel! ${K.t}`, 'big'); if (n === 7) { setTimeout(() => { sfx.win(); toast('🌈 Máš všetkých sedem dielov! Na námestí sa vysunie tyč až do oblakov.', 'big'); for (let k = 0; k < 7; k++) setTimeout(() => fx.confetti(S.x + (R() - .5) * 6, S.y + 4, S.z + (R() - .5) * 6, 18, 6, [DUHA[k]], .3), k * 200); }, 2600); } else setTimeout(() => toast(`Do dúhovej tyče chýba ešte ${7 - n} ${7 - n === 1 ? 'diel' : 7 - n < 5 ? 'diely' : 'dielov'}.`), 2600);
  };
  W.near = () => blizko && !S.ride?.boat && !S.ride?.d ? { i: '🌈', n: 'Vziať diel', f: () => blizko && vezmi(blizko) } : null;
  // na mape je každý diel obláčik s dúhou; na okraj malej mapky sa pripnú len dva najbližšie
  W.marks = () => { if (naObl(S.x) || !hlada()) return []; const L = ISLES.filter(I => DIELY[I.id] && !mam(I.id)).map(I => { const g = M.get(I.id), K = DIELY[I.id]; if (g) return [g.position.x, g.position.z, 'duhak']; const [x, z] = K.s ? chodnik(K.s) : [I.x + K.p[0], I.z + K.p[1]]; return [x, z, 'duhak']; }); const d = m => Math.hypot(m[0] - S.x, m[1] - S.z); L.sort((a, b) => d(a) - d(b)).forEach((m, i) => m[3] = i > 1); return L; };
  W.hint = () => { if (S.x > FARX || naObl(S.x) || !W.prijate()) return null; if (W.hotovo()) return ja().duha?.stoji || isleAt(S.x, S.z) ? null : '🌈 Dúhová tyč čaká na námestí'; const I = isleAt(S.x, S.z); if (I) return DIELY[I.id] && !mam(I.id) ? '🌈 Niekde tu je diel dúhovej tyče' : null; return S.ride?.boat && !S.ride.sea ? `🌈 Dúhová tyč: ${W.pocet()} zo 7, plávaj k obláčikom na mape` : null; };
  // čo ešte chýba, pre okno úlohy na tabuli
  W.zoznam = () => `<div class="chips big">${ISLES.filter(I => DIELY[I.id]).map(I => { const ok = mam(I.id); return `<span class="chip ${ok ? 'ok' : ''}">${ok ? '✓ ' : ''}${I.i} ${I.n}</span>`; }).join('')}</div>`;
  // ---------- tyč ----------
  let tyc = null, st1 = null, st2 = null, pod = null, lb = null, lk = '', hrej = 4, vid = -1, sk = -1, jas = 0, pohyb = ''; const [VX, VZ] = VYTAH, VY = height(...VYTAH), mat2 = o => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, fog: false });
  const postavTyc = () => {
    tyc = new T.Mesh(rura(), new T.MeshPhongMaterial({ vertexColors: true, specular: '#a8a8a8', shininess: 38, emissive: '#ffffff', emissiveIntensity: .05, fog: false })); tyc.frustumCulled = false; pod = mesh([['C', '#ffcf4d', 0, .3, 0, .62, .5, .62], ['C', '#ffffff', 0, .56, 0, .54, .08, .54]], false); const g = stuha(), h = new T.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(g.index); h.n = g.n; h.h = g.h; st1 = new T.Mesh(g, mat2(.3)); st2 = new T.Mesh(h, mat2(.95)); for (const m of [st1, st2]) { m.renderOrder = 3; m.frustumCulled = false; m.visible = false; }
    for (const m of [tyc, pod, st1, st2]) { m.position.set(VX, VY, VZ); scene.add(m); }
  };
  // vysunie rúrky: q je koľko ich už stojí, F ktoré farby to sú
  const vysun = (q, F) => { const k = q.toFixed(3) + F; if (k === pohyb) return; pohyb = k; const a = tyc.geometry.attributes.position, z = tyc.geometry.zak, SE = tyc.geometry.sek, Y = Array(7).fill(null); let y = .15 - DL[F[0]]; F.forEach((s, j) => { const e = smooth(0, 1, q - j); y += j ? DL[F[j - 1]] - DL[s] * (1 - e) : DL[s] * e; if (q - j > -.99) Y[s] = y; }); for (let i = 0; i < SE.length; i++) { const o = Y[SE[i]]; if (o === null) a.setXYZ(i, 0, 0, 0); else a.setY(i, Math.max(.02, z[i * 3 + 1] + o)), a.setX(i, z[i * 3]), a.setZ(i, z[i * 3 + 2]); } a.needsUpdate = true; };
  W.rast = () => W.hotovo() && vid >= 7 ? 1 : Math.max(0, vid) / 7.01;
  // kde na stuhe je ten, kto stúpa: [x, z, otočenie]; výška stačí, takže rovnako ho vidia aj ostatní
  const toc = t => -t / 1500; W.miesto = y => { const a = (y - VY) * KRUT + toc(performance.now()); return [VX + Math.cos(a) * POL, VZ + Math.sin(a) * POL, -a]; }; let sucet = 0; const OBJ = DL.map(d => sucet += d); W.farba = y => Math.min(6, OBJ.findIndex(h => y - VY < h)); // pri ktorej rúrke práve je
  W.svit = y => { jas = 1; const n = Math.max(0, Math.min(170, Math.round((y - VY + .4) / 45 * 170))); st2.geometry.setDrawRange(0, n * 42); };
  W.tick = (dt, t) => {
    const on = S.mode === 'play' && S.x < FARX && !naObl(S.x), F = PORADIE.map((id, i) => mam(id) ? i : -1).filter(i => i >= 0), n = F.length, dV = Math.hypot(S.x - VX, S.z - VZ); let host = false; if (n < 7) for (const o of X.others.values()) if (o.act0 === 'tyc') host = true; // kto celú tyč nemá, uvidí ju, keď po nej stúpa niekto iný
    if (on && (W.prijate() || host)) {
      if (!tyc) postavTyc(); if (n === 7 && ja().duha?.stoji) vid = 7; if (vid < 0 || vid > n) vid = Math.min(n, ja().duha?.st || 0);
      // nový diel sa vysunie, až keď je hráč pri tom
      if (vid < n && dV < 24 && !host) { if (vid === Math.floor(vid)) { sfx.magic(.7); if (!vid) toast('🌈 Dúhová tyč sa skladá!', 'big'); } const p = Math.floor(vid); vid = Math.min(n, vid + dt * 1.6); if (Math.floor(vid) > p) { const h = Math.min(8, vid * 3.6); sfx.cink(1.2, TON[Math.min(6, Math.floor(vid) - 1)]); sfx.boing?.(.35); X.burst(VX, VY + h, VZ, 10, 5); fx.confetti(VX, VY + h + 1, VZ, 14, 5, [DUHA[F[Math.floor(vid) - 1]]], .3); vid = Math.floor(vid); X.net.set(`game/players/${X.net.uid}/duha/st`, vid); if (vid === 7) { sfx.win(); X.net.set(`game/players/${X.net.uid}/duha/stoji`, 1); X.say('Páni! 🌈'); } } }
      if (host) vysun(7, [0, 1, 2, 3, 4, 5, 6]); else vysun(vid, F); tyc.visible = pod.visible = true; const cele = host || W.rast() === 1; st1.visible = cele || hrej > 0; st1.geometry.setDrawRange(0, cele ? Infinity : 0); /* hrej: prvé snímky sa stuhy kreslia prázdne, aby sa shader pripravil hneď pri vzatí úlohy a nie až pri vysunutí */ st1.rotation.y = st2.rotation.y = -toc(performance.now()); st1.material.opacity = (.2 + Math.sin(t / 700) * .04 + (world.night || 0) * .12) * (1 - jas * .7);
      if (jas > 0) { jas = Math.max(0, jas - dt * (S.fly?.vyt ? 0 : 1.2)); st2.material.opacity = .92 * jas; } else st2.geometry.setDrawRange(0, 0); st2.visible = jas > .01 || hrej-- > 0;
      const k = n < 7 ? `🌈 Dúhová tyč ${n}/7` : ''; if (k !== lk) { lk = k; if (lb) { scene.remove(lb); free(lb); lb = null; } if (k) { lb = label(k, { h: .5 }); scene.add(lb); } } if (lb) { lb.visible = dV < 26; lb.position.set(VX, VY + 2.9 + (n ? .3 : 0), VZ); }
    } else if (tyc) { tyc.visible = pod.visible = st1.visible = st2.visible = false; if (lb) lb.visible = false; }
    const I = on && hlada() ? isleAt(S.x, S.z, 60) : null; if ((qT -= dt) < 0) { qT = .5; for (const [id, g] of M) if (!I || I.id !== id || mam(id)) g.visible = false; if (I && DIELY[I.id] && !mam(I.id)) { let g = M.get(I.id); if (!g) M.set(I.id, g = postav(I.id)); const [x, z] = kde(I.id); g.visible = true; g.position.set(x, height(x, z), z); } }
    blizko = null; if (!I || !DIELY[I.id]) return; const g = M.get(I.id); if (!g?.visible) return; const x = g.position.x, z = g.position.z, y = g.position.y, d = Math.hypot(x - S.x, z - S.z), k = PORADIE.indexOf(I.id); g.p.position.y = 1.55 + Math.sin(t / 520) * .14; g.p.rotation.set(Math.sin(t / 900) * .12, t / 1300, Math.sin(t / 700) * .1); g.l.visible = d < 26; if (d < 2.6 && Math.abs(S.y - y) < 3.4) blizko = I.id;
    if (d < 60 && (iT -= dt) < 0) { iT = .16; fx.add(x + (R() - .5) * 1.8, y + .5 + R() * 1.8, z + (R() - .5) * 1.2, { vy: .7, l: 1.5, s: .3, sh: 2, c: R() < .65 ? DUHA[k] : '#ffffff', sp: 3 }); }
    // zblízka ticho cinká, čím bližšie, tým častejšie
    if (d < 34 && (cT -= dt) < 0) { cT = .7 + d / 14; sfx.cink(clamp(.75 - d / 50, .08, .6), TON[k]); }
  };
  return W;
}
