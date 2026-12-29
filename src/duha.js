// Dúha do Oblačného mesta: vietor ju rozfúkal na osem kúskov po hlavnom ostrove a rozobrali si ich škriatkovia. Každý dá svoj kúsok tomu, kto sa s ním zahrá (src/kusky.js). Úloha je na tabuli hneď po úvodných úlohách (src/ulohy.js).
// Každý hráč zbiera sám za seba: v players/<uid>/duha/<kúsok> je 1, stoji znamená, že dúha na námestí už svieti. Kúsky boli kedysi len tri na ostrovoch: kto nejaký má, tomu sa ráta za tri nové.
import * as T from 'three'; import { label, free, smooth } from './util.js'; import { PASY as DUHA, zostava } from './nebesa.js'; import { VYTAH } from './oblaky.js'; import { ITEMS } from './data.js'; import { MIESTA, PORADIE, VLASTNA, createKusky } from './kusky.js'; import { FARX, height, isleAt, naObl } from './zem.js';
export { DUHA, PORADIE }; const TON = [523, 587, 659, 698, 784, 880, 988, 1047], VYS = 50, STARE = ['hrib', 'cuk', 'ostrov', 'lad', 'drh', 'pir', 'skr'], ZA_STARE = [[], PORADIE.slice(5), PORADIE.slice(2), PORADIE];
export const CIEL = PORADIE.length; const kuskov = n => n === 1 ? 'kúsok' : n < 5 ? 'kúsky' : 'kúskov';
export function createDuha(X) {
  const { S, scene, fx, sfx, toast, world } = X, W = {}, R = Math.random, ja = () => S.players[X.net?.uid] || {}, teraz = new Set(), stare = () => ZA_STARE[Math.min(3, STARE.filter(id => ja().duha?.[id]).length)], mam = W.mam = id => !!ja().duha?.[id] || teraz.has(id) || stare().includes(id);
  W.PORADIE = PORADIE; W.pocet = () => PORADIE.filter(mam).length; W.hotovo = () => !!ja().duha?.stoji || W.pocet() === CIEL;
  // komu dúha svieti ešte z čias, keď kúsky ležali na ostrovoch, ten si môže hry so škriatkami zahrať dobrovoľne (úloha hry v src/ulohy.js)
  const novy = id => !!ja().duha?.[id] || teraz.has(id), navyse = () => ja().ul?.hry === 1 && W.hotovo(); W.hier = () => PORADIE.filter(novy).length; W.stara = () => !!ja().duha?.stoji && (ja().ul?.hry > 0 || !W.hier());
  const chyba = W.chyba = id => navyse() ? !novy(id) : !mam(id) && !W.hotovo();
  // kto už nejaký kúsok má, ten hľadá ďalej aj bez tabule
  W.prijate = () => !!ja().ul?.duha || W.pocet() > 0; const hlada = W.hlada = () => navyse() ? W.hier() < CIEL : W.prijate() && !W.hotovo();
  const vezmi = (id, x, y, z) => {
    if (!chyba(id)) return; const nav = navyse(), K = MIESTA[id], n = (nav ? W.hier() : W.pocet()) + 1, c = VLASTNA(id); teraz.add(id); X.net.set(`game/players/${X.net.uid}/duha/${id}`, 1); for (const k in K.dar) X.net.inc('game/store/' + k, K.dar[k]);
    for (let k = 0; k < n; k++) setTimeout(() => sfx.cink(1.2, TON[k]), k * 110); X.burst(x, y + 1.6, z, 26, 7); fx.confetti(x, y + 2, z, 34, 6, [c, c, '#ffffff'], .3); X.buzz(40); X.fly('+1 🌈 ' + Object.entries(K.dar).map(([k, n]) => `+${n} ${ITEMS[k][1]}`).join(' ')); X.say('🌈');
    toast(`🌈 ${K.n} kúsok dúhy! ${K.t}`, 'big'); setTimeout(() => { if (nav) { if (n < CIEL) return toast(`🧝 Škriatkovia, s ktorými sa už hra skončila: ${n}/${CIEL}`); sfx.win(); return toast('🧝 Všetci škriatkovia sa vyhrali a idú spať. Možno.', 'big'); } if (n < CIEL) return toast(`Do celej dúhy chýba ešte ${CIEL - n} ${kuskov(CIEL - n)}.`); sfx.win(); toast('🌈 Dúha je celá! Na námestí sa rozsvieti až do oblakov.', 'big'); for (let k = 0; k < 7; k++) setTimeout(() => fx.confetti(S.x + (R() - .5) * 6, S.y + 4, S.z + (R() - .5) * 6, 18, 6, [DUHA[k]], .3), k * 200); }, 2600);
  };
  const kusky = W.kusky = createKusky(X, { chyba, hlada, vezmi }); W.kde = kusky.kde; W.near = kusky.near; W.cover = kusky.cover; W.clear = kusky.clear; W.blok = kusky.blok;
  // na mape má každý kúsok značku úlohy; na okraj malej mapky sa pripne len najbližší
  W.marks = () => { if (naObl(S.x) || !hlada()) return []; const L = PORADIE.filter(chyba).map(id => [...kusky.bod(id), '📌']), d = m => Math.hypot(m[0] - S.x, m[1] - S.z); L.sort((a, b) => d(a) - d(b)).forEach((m, i) => m[3] = i > 0); return L; };
  W.hint = () => { if (S.x > FARX || naObl(S.x) || !W.prijate() && !hlada()) return null; if (hlada()) return kusky.hint(); if (W.hotovo()) return ja().duha?.stoji || isleAt(S.x, S.z) ? null : '🌈 Na námestí ťa čaká celá dúha'; return null; };
  // čo ešte chýba, pre okno úlohy na tabuli
  W.zoznam = () => `<div class="chips big">${PORADIE.map(id => `<span class="chip ${chyba(id) ? '' : 'ok'}">${chyba(id) ? '' : '✓ '}${MIESTA[id].i} ${MIESTA[id].n}</span>`).join('')}</div>`;
  // ---------- nad každým kúskom, ktorý ešte chýba, svieti farebný lúč, aby ho bolo vidno aj bez mapy ----------
  let LU = null, lT = false; const luce = () => { const g = new T.CylinderGeometry(.5, 1, 34, 14, 1, true).translate(0, 17, 0), v = document.createElement('canvas'), x = v.getContext('2d'); v.width = 4; v.height = 64; const q = x.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#fff0'); q.addColorStop(1, '#ffff'); x.fillStyle = q; x.fillRect(0, 0, 4, 64); const map = new T.CanvasTexture(v); return PORADIE.map(id => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: VLASTNA(id), map, transparent: true, opacity: .4, depthWrite: false, side: T.DoubleSide, fog: false })); m.renderOrder = 3; m.id_ = id; scene.add(m); return m; }); };
  const svetla = (on, t) => { if (!on) { if (LU) for (const m of LU) m.visible = false; return; } LU ||= luce(); for (const m of LU) { const id = m.id_, [x, z] = kusky.kde(id), d = Math.hypot(x - S.x, z - S.z); m.visible = chyba(id) && d > 12 && d < 130; if (!m.visible) continue; m.position.set(x, height(x, z), z); m.material.opacity = (.3 + Math.sin(t / 700 + m.position.x) * .06) * smooth(12, 24, d) * (1 - smooth(105, 130, d)); } };
  // ---------- dúha na námestí: najprv oblúk z nájdených kúskov, potom pásikavý stĺp až do oblakov ----------
  const [VX, VZ] = VYTAH, VY = height(...VYTAH); let zost = null, zk = '', stlp = null, lb = null, lk = '', rast = -1, jas = 0;
  const postavStlp = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 224; c.height = 128; for (let i = 0; i < 14; i++) { x.fillStyle = DUHA[i % 7]; x.fillRect(i * 16, 0, 16, 128); } const v = x.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, '#0000'); v.addColorStop(.75, '#000a'); v.addColorStop(1, '#000'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = v; x.fillRect(0, 0, 224, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; stlp = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, VYS, 20, 1, true).translate(0, VYS / 2, 0), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, fog: false })); stlp.renderOrder = 3; stlp.position.set(VX, VY, VZ); stlp.scale.y = .001; scene.add(stlp); };
  // nájdené pásiky sú jedna sieť a chýbajúce druhá, prerobia sa, len keď pribudne kúsok
  const postavZost = F => { const k = F.map(Number).join(''); if (k === zk) return; zk = k; if (zost) { scene.remove(zost); free(zost); } zost = new T.Group(); zost.a = zostava(F); zost.b = zostava(F.map(q => !q), 1); for (const m of [zost.a, zost.b]) if (m) zost.add(m); zost.position.set(VX, VY + .5, VZ); scene.add(zost); };
  W.rast = () => rast >= 1 ? 1 : Math.max(0, rast) * .99; W.svit = () => { jas = 1; };
  // kde je ten, kto práve stúpa: v strede stĺpa sa točí dokola; farba je pásik, okolo ktorého práve letí
  W.miesto = () => [VX, VZ, performance.now() / 160]; W.farba = y => Math.max(0, Math.min(6, Math.floor((y - VY) / 43 * 7)));
  W.tick = (dt, t) => {
    const on = S.mode === 'play' && S.x < FARX && !naObl(S.x), dV = Math.hypot(S.x - VX, S.z - VZ), hot = W.hotovo(); let host = false; if (!hot) for (const o of X.others.values()) if (o.act0 === 'tyc') host = true; // kto ešte dúhu nemá, uvidí ju, keď sa po nej vezie niekto iný
    const hl = hlada(); if (hl !== lT) { lT = hl; X.covers(); if (hl) kusky.warm(); } kusky.tick(dt, t); svetla(on && hl, t);
    if (on && (W.prijate() || hot || host)) {
      if (!stlp) postavStlp(); if (hot && ja().duha?.stoji) rast = Math.max(rast, 1); else if (!hot) rast = -1; else if (rast < 0) rast = 0;
      // celá dúha sa rozsvieti, až keď je hráč pri tom: oblúk sa roztočí a vystrelí do oblakov
      if (hot && rast < 1 && dV < 26) { if (!rast) { sfx.magic(1); toast('🌈 Dúha sa skladá!', 'big'); } const p = Math.floor(rast * 7); rast = Math.min(1, rast + dt / 2.6); if (Math.floor(rast * 7) > p) { sfx.cink(1.2, TON[p]); fx.confetti(VX, VY + 2 + p * .9, VZ, 14, 6, [DUHA[p]], .3); } if (rast >= 1) { sfx.win(); X.burst(VX, VY + 3, VZ, 40, 10); X.net.set(`game/players/${X.net.uid}/duha/stoji`, 1); X.say('Páni! 🌈'); } }
      const q = host ? 1 : hot ? rast : 0; stlp.visible = q > .3; stlp.scale.y = Math.max(.001, smooth(.3, 1, q)); jas = Math.max(0, jas - dt * (S.fly?.vyt ? 0 : 1.2)); if (stlp.visible) { stlp.material.map.offset.x = t / 9000; stlp.material.opacity = Math.min(.8, .34 + Math.sin(t / 700) * .06 + (world.night || 0) * .15 + jas * .2); }
      const obl = q < 1 && dV < 150; if (obl) { postavZost(PORADIE.map(id => hot || mam(id))); if (zost.b) zost.b.material.opacity = .3 + Math.sin(t / 500) * .08; const e = hot ? rast : 0; zost.rotation.y = .5 + Math.sin(t / 2400) * .12 + e * e * 26; zost.scale.setScalar(2 * (1 - smooth(.55, 1, e) * .75)); zost.scale.y *= 1 + smooth(.3, 1, e) * 2.5; } if (zost) zost.visible = obl;
      const k = q < 1 && !hot ? `🌈 Dúha ${W.pocet()}/${CIEL}` : ''; if (k !== lk) { lk = k; if (lb) { scene.remove(lb); free(lb); lb = null; } if (k) { lb = label(k, { h: .5 }); scene.add(lb); lb.position.set(VX, VY + 3.9, VZ); } } if (lb) lb.visible = dV < 26;
    } else { if (stlp) stlp.visible = false; if (zost) zost.visible = false; if (lb) lb.visible = false; }
  };
  return W;
}
