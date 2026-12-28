// Dúha do Oblačného mesta: vietor ju rozfúkal na tri kúsky a každý odniesol na iný tichý ostrov, kde nie je žiadna iná úloha. Hľadajú sa, až keď stojí lodenica a hráč si úlohu vezme z tabule (src/ulohy.js).
// Každý hráč zbiera sám za seba: v players/<uid>/duha/<ostrov> je 1, stoji znamená, že dúha na námestí už svieti. Kto má kúsky z čias, keď ich bolo sedem, tomu sa rátajú tiež.
import * as T from 'three'; import { label, free, smooth } from './util.js'; import { obluk } from './nebesa.js'; import { VYTAH } from './oblaky.js'; import { ISLES, FARX, height, isleAt, naObl } from './zem.js';
export const DUHA = ['#ff6b7f', '#ff9f43', '#ffd84a', '#6fcf6b', '#4fb8f0', '#6f86f0', '#b98cff'];
const TON = [523, 587, 659, 698, 784, 880, 988], VYS = 50;
// ostrov: kde od stredu, ktoré farby, čo hra povie a čo sa na kúsok nalepilo
const KUSKY = {
  hrib: { p: [18, -14], f: [0, 1], n: 'Červený a oranžový', t: 'Dráčik si pod ním piekol hríbiky. Ešte je teplý!', d: [['c', '#fff3dc', -1.2, .34, .1, .06, .2, .06], ['H', '#ff6f7f', -1.2, .42, .1, .19, .19, .19], ['c', '#fff3dc', -1.42, .28, .12, .045, .16, .045], ['H', '#7ff0e0', -1.42, .34, .12, .13, .13, .13], ['l', '#ffffff', -1.13, .54, .2, .035], ['l', '#ffffff', -1.27, .52, .22, .028]] },
  cuk: { p: [19, 18], f: [2, 3], n: 'Žltý a zelený', t: 'Medvedíky si mysleli, že je to lízanka. Skoro ho celý zjedli.', d: [['c', '#ffffff', 1.02, .46, .1, .03, .42, .03], ['C', '#ff8fc0', 1.02, .74, .1, .21, .09, .21, Math.PI / 2], ['C', '#ffffff', 1.02, .74, .125, .13, .09, .13, Math.PI / 2], ['C', '#ff5f9f', 1.02, .74, .15, .06, .09, .06, Math.PI / 2]] },
  ostrov: { p: [26, -24], f: [4, 5, 6], n: 'Modrý a fialový', t: 'Papagáje na ňom sedávali a hádali sa, kto je na rade.', d: [-1, 1].flatMap(s => [['s', '#5bd0a0', 1.02 * s, .34, .1, .09, .3, .05, 0, 0, -.5 * s], ['s', '#ffd84a', .84 * s, .4, .12, .07, .26, .05, 0, 0, -.25 * s], ['s', '#4fb0f0', 1.18 * s, .28, .1, .08, .26, .05, 0, 0, -.8 * s]]) }
};
export const PORADIE = Object.keys(KUSKY), CIEL = PORADIE.length; const STARE = ['lad', 'drh', 'pir', 'skr'], kuskov = n => n === 1 ? 'kúsok' : n < 5 ? 'kúsky' : 'kúskov';
export function createDuha(X) {
  const { S, scene, fx, sfx, toast, world } = X, W = {}, R = Math.random, ja = () => S.players[X.net?.uid] || {}, teraz = new Set(), mam = W.mam = id => !!ja().duha?.[id] || teraz.has(id);
  W.pocet = () => Math.min(CIEL, [...PORADIE, ...STARE].filter(mam).length); W.hotovo = () => !!ja().duha?.stoji || W.pocet() === CIEL; const chyba = id => !mam(id) && !W.hotovo();
  // kto už nejaký kúsok má, ten hľadá ďalej aj bez tabule
  W.prijate = () => !!ja().ul?.duha || W.pocet() > 0; const hlada = () => W.prijate() && !W.hotovo();
  // ktoré farby už na námestí svietia: za kúsky zo starých ostrovov tie, ktoré ešte chýbajú
  const farby = () => { let n = W.pocet() - PORADIE.filter(mam).length; return PORADIE.map(id => mam(id) || n-- > 0); };
  // miesto kúska; keby tam niekto niečo postavil, posunie sa vedľa
  const kde = id => { const I = ISLES.find(q => q.id === id), K = KUSKY[id], [a, b] = [I.x + K.p[0], I.z + K.p[1]], zle = (x, z) => height(x, z) < .6 || Object.values(S.builds).some(q => Math.hypot(q.x - x, q.z - z) < (X.BUILDS[q.t]?.r || 1) + 2.2) || X.ruins(x, z) || (world.around(x, z) || []).some(o => Math.hypot(o.x - x, o.z - z) < 1.5); for (let d = 0; d < 16; d += 1.2) for (let i = 0; i < (d ? 10 : 1); i++) { const x = a + Math.cos(i * .628) * d, z = b + Math.sin(i * .628) * d; if (!zle(x, z)) return [x, z]; } return [a, b]; };
  W.kde = kde; const M = new Map(); let blizko = null, qT = 0, iT = 0, cT = 0;
  const luc = c => { const g = new T.CylinderGeometry(.5, 1, 34, 14, 1, true).translate(0, 17, 0), v = document.createElement('canvas'), x = v.getContext('2d'); v.width = 4; v.height = 64; const q = x.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#fff0'); q.addColorStop(1, '#ffff'); x.fillStyle = q; x.fillRect(0, 0, 4, 64); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, map: new T.CanvasTexture(v), transparent: true, opacity: .3, depthWrite: false, side: T.DoubleSide, fog: false })); m.renderOrder = 3; return m; };
  const postav = id => { const g = new T.Group(), K = KUSKY[id], p = obluk(K.f.map(i => DUHA[i]), K.f[0], K.d), l = label('🌈 Kúsok dúhy', { h: .5 }); p.scale.setScalar(1.35); l.position.y = 3.6; g.add(p, luc(DUHA[K.f[0]]), l); g.p = p; g.l = l; scene.add(g); return g; };
  const vezmi = id => {
    if (mam(id)) return; const g = M.get(id), n = Math.min(CIEL, W.pocet() + 1), K = KUSKY[id], [x, z] = [g.position.x, g.position.z], y = g.position.y; teraz.add(id); X.net.set(`game/players/${X.net.uid}/duha/${id}`, 1); g.visible = false; blizko = null;
    for (let k = 0; k < n * 2 + 1; k++) setTimeout(() => sfx.cink(1.2, TON[k]), k * 130); X.burst(x, y + 1.6, z, 26, 7); fx.confetti(x, y + 2, z, 34, 6, [...K.f.map(i => DUHA[i]), '#ffffff'], .3); X.buzz(40); X.fly('+1 🌈'); X.say('🌈');
    toast(`🌈 ${K.n} kúsok dúhy! ${K.t}`, 'big'); setTimeout(() => { if (n < CIEL) return toast(`Do celej dúhy chýba ešte ${CIEL - n} ${kuskov(CIEL - n)}.`); sfx.win(); toast('🌈 Dúha je celá! Na námestí sa rozsvieti až do oblakov.', 'big'); for (let k = 0; k < 7; k++) setTimeout(() => fx.confetti(S.x + (R() - .5) * 6, S.y + 4, S.z + (R() - .5) * 6, 18, 6, [DUHA[k]], .3), k * 200); }, 2600);
  };
  W.near = () => blizko && !S.ride?.boat && !S.ride?.d ? { i: '🌈', n: 'Vziať kúsok', f: () => blizko && vezmi(blizko) } : null;
  // na mape má každý kúsok značku úlohy; na okraj malej mapky sa pripne len najbližší
  W.marks = () => { if (naObl(S.x) || !hlada()) return []; const L = PORADIE.filter(chyba).map(id => { const g = M.get(id), I = ISLES.find(q => q.id === id), K = KUSKY[id]; return g ? [g.position.x, g.position.z, '📌'] : [I.x + K.p[0], I.z + K.p[1], '📌']; }), d = m => Math.hypot(m[0] - S.x, m[1] - S.z); L.sort((a, b) => d(a) - d(b)).forEach((m, i) => m[3] = i > 0); return L; };
  W.hint = () => { if (S.x > FARX || naObl(S.x) || !W.prijate()) return null; if (W.hotovo()) return ja().duha?.stoji || isleAt(S.x, S.z) ? null : '🌈 Na námestí ťa čaká celá dúha'; const I = isleAt(S.x, S.z); if (I) return KUSKY[I.id] && chyba(I.id) ? '🌈 Niekde tu je kúsok dúhy' : null; return S.ride?.boat && !S.ride.sea ? `🌈 Kúsky dúhy: ${W.pocet()} z ${CIEL}, plávaj za značkou 📌 na mape` : null; };
  // čo ešte chýba, pre okno úlohy na tabuli
  W.zoznam = () => `<div class="chips big">${ISLES.filter(I => KUSKY[I.id]).map(I => { const ok = !chyba(I.id); return `<span class="chip ${ok ? 'ok' : ''}">${ok ? '✓ ' : ''}${I.i} ${I.n}</span>`; }).join('')}</div>`;
  // ---------- dúha na námestí: najprv oblúk z nájdených kúskov, potom pásikavý stĺp až do oblakov ----------
  const [VX, VZ] = VYTAH, VY = height(...VYTAH); let zost = null, stlp = null, lb = null, lk = '', rast = -1, jas = 0;
  const postavStlp = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 224; c.height = 128; for (let i = 0; i < 14; i++) { x.fillStyle = DUHA[i % 7]; x.fillRect(i * 16, 0, 16, 128); } const v = x.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, '#0000'); v.addColorStop(.75, '#000a'); v.addColorStop(1, '#000'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = v; x.fillRect(0, 0, 224, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; stlp = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, VYS, 20, 1, true).translate(0, VYS / 2, 0), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, fog: false })); stlp.renderOrder = 3; stlp.position.set(VX, VY, VZ); stlp.scale.y = .001; scene.add(stlp); };
  const postavZost = () => { zost = new T.Group(); zost.K = PORADIE.map(id => { const K = KUSKY[id], a = obluk(K.f.map(i => DUHA[i]), K.f[0]), b = obluk(K.f.map(() => '#ffffff'), K.f[0], null, true); zost.add(a, b); return [a, b]; }); zost.position.set(VX, VY + .5, VZ); scene.add(zost); };
  W.rast = () => rast >= 1 ? 1 : Math.max(0, rast) * .99; W.svit = () => { jas = 1; };
  // kde je ten, kto práve stúpa: v strede stĺpa sa točí dokola; farba je pásik, okolo ktorého práve letí
  W.miesto = () => [VX, VZ, performance.now() / 160]; W.farba = y => Math.max(0, Math.min(6, Math.floor((y - VY) / 43 * 7)));
  W.tick = (dt, t) => {
    const on = S.mode === 'play' && S.x < FARX && !naObl(S.x), dV = Math.hypot(S.x - VX, S.z - VZ), hot = W.hotovo(); let host = false; if (!hot) for (const o of X.others.values()) if (o.act0 === 'tyc') host = true; // kto ešte dúhu nemá, uvidí ju, keď sa po nej vezie niekto iný
    if (on && (W.prijate() || hot || host)) {
      if (!stlp) postavStlp(); if (hot && ja().duha?.stoji) rast = Math.max(rast, 1); else if (!hot) rast = -1; else if (rast < 0) rast = 0;
      // celá dúha sa rozsvieti, až keď je hráč pri tom: oblúk sa roztočí a vystrelí do oblakov
      if (hot && rast < 1 && dV < 26) { if (!rast) { sfx.magic(1); toast('🌈 Dúha sa skladá!', 'big'); } const p = Math.floor(rast * 7); rast = Math.min(1, rast + dt / 2.6); if (Math.floor(rast * 7) > p) { sfx.cink(1.2, TON[p]); fx.confetti(VX, VY + 2 + p * .9, VZ, 14, 6, [DUHA[p]], .3); } if (rast >= 1) { sfx.win(); X.burst(VX, VY + 3, VZ, 40, 10); X.net.set(`game/players/${X.net.uid}/duha/stoji`, 1); X.say('Páni! 🌈'); } }
      const q = host ? 1 : hot ? rast : 0; stlp.visible = q > .3; stlp.scale.y = Math.max(.001, smooth(.3, 1, q)); jas = Math.max(0, jas - dt * (S.fly?.vyt ? 0 : 1.2)); if (stlp.visible) { stlp.material.map.offset.x = t / 9000; stlp.material.opacity = Math.min(.8, .34 + Math.sin(t / 700) * .06 + (world.night || 0) * .15 + jas * .2); }
      const obl = q < 1; if (obl && !zost) postavZost(); if (zost) { zost.visible = obl; if (obl) { const F = hot ? [1, 1, 1] : farby(); zost.K.forEach(([a, b], i) => { a.visible = !!F[i]; b.visible = !F[i]; if (!F[i]) b.material.opacity = .3 + Math.sin(t / 500 + i) * .08; }); const e = hot ? rast : 0; zost.rotation.y = .5 + Math.sin(t / 2400) * .12 + e * e * 26; zost.scale.setScalar(2 * (1 - smooth(.55, 1, e) * .75)); zost.scale.y *= 1 + smooth(.3, 1, e) * 2.5; } }
      const k = q < 1 && !hot ? `🌈 Dúha ${W.pocet()}/${CIEL}` : ''; if (k !== lk) { lk = k; if (lb) { scene.remove(lb); free(lb); lb = null; } if (k) { lb = label(k, { h: .5 }); scene.add(lb); lb.position.set(VX, VY + 3.9, VZ); } } if (lb) lb.visible = dV < 26;
    } else { if (stlp) stlp.visible = false; if (zost) zost.visible = false; if (lb) lb.visible = false; }
    const I = on && hlada() ? isleAt(S.x, S.z, 60) : null; if ((qT -= dt) < 0) { qT = .5; for (const [id, g] of M) if (!I || I.id !== id || !chyba(id)) g.visible = false; if (I && KUSKY[I.id] && chyba(I.id)) { let g = M.get(I.id); if (!g) M.set(I.id, g = postav(I.id)); const [x, z] = kde(I.id); g.visible = true; g.position.set(x, height(x, z), z); } }
    blizko = null; if (!I || !KUSKY[I.id]) return; const g = M.get(I.id); if (!g?.visible) return; const x = g.position.x, z = g.position.z, y = g.position.y, d = Math.hypot(x - S.x, z - S.z), F = KUSKY[I.id].f; g.p.position.y = 1.35 + Math.sin(t / 520) * .14; g.p.rotation.set(Math.sin(t / 900) * .06, t / 1700, Math.sin(t / 700) * .06); g.l.visible = d < 26; if (d < 2.8 && Math.abs(S.y - y) < 3.4) blizko = I.id;
    if (d < 60 && (iT -= dt) < 0) { iT = .16; const a = R() * Math.PI, r = 1.7 + R() * .3; fx.add(x + Math.cos(a) * r, g.position.y + 1.4 + Math.sin(a) * r, z + (R() - .5) * .8, { vy: .5, l: 1.5, s: .3, sh: 2, c: R() < .7 ? X.any(F.map(i => DUHA[i])) : '#ffffff', sp: 3 }); }
    // zblízka ticho cinká, čím bližšie, tým častejšie
    if (d < 34 && (cT -= dt) < 0) { cT = .7 + d / 14; sfx.cink(clampV(.75 - d / 50), TON[F[0]]); }
  };
  return W;
}
const clampV = v => Math.min(.6, Math.max(.08, v));
