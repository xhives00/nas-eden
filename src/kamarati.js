// Priateľstvo so škriatkami: DJ-ovi Ponožkovi vypadlo z diskogule päť zrkadielok a rozkotúľali sa po Ostrove škriatkov. Kto mu ich vráti, pred tým škriatkovia neutekajú ani na diskotéke v lese.
// Každý hráč hľadá sám za seba: players/<uid>/zrk/z<i> je nájdené zrkadielko, players/<uid>/skam je true, keď je guľa opravená.
import * as T from 'three'; import { isleById, OBEC, FARX } from './zem.js'; import { zrkadielko, zrkM, cas, CLR } from './disko.js';
const N = 5, TON = [523, 659, 784, 1047, 1319], R = Math.random;
// pri ktorej veci v dedinke leží a čo pri tom hra povie
const KDE = [['domcek', 1.2, 5, 'Vykuklo z komína. Komín je dole, pamätáš?'], ['skrbota', -4.4, -1.2, 'Bolo v topánke. Škriatok z bytu 43 si v ňom česal uši.'], ['skrsnura', .4, 3.4, 'Sušilo sa na šnúre medzi ponožkami.'], ['skrlyz', 2.6, 2.4, 'Niekto ním miešal limonádu.'], ['pole', 0, 0, 'Ležalo tam, kde vraj nič nie je. Klamári!']];
export function createKamarati(X) {
  const { S, scene, fx, sfx, toast, height } = X, W = {}, I = isleById('skr'), ja = () => S.players?.[X.net?.uid] || {}, teraz = new Set(), play = () => S.mode === 'play' && S.x < FARX; let hotovo = 0, oprava = 0, m = null, L = null, uvod = 0, caka = 0, vie = 0;
  W.som = (id = X.net?.uid) => !!S.players?.[id]?.skam || id === X.net?.uid && !!hotovo; const mam = i => !!ja().zrk?.['z' + i] || teraz.has(i); W.pocet = () => { let n = 0; for (let i = 0; i < N; i++) if (mam(i)) n++; return n; };
  // miesta: pri danej veci, posunuté tam, kde nestojí strom, tabuľka ani dom
  const miesta = () => { const q = X.naop.state(); return KDE.map(([k, a, b]) => { const o = q.at[k], [x0, z0] = o ? [o.x + a * o.c + b * o.s, o.z - a * o.s + b * o.c] : [q.dig[0] + 1.5, q.dig[1] + 3.5]; for (let i = 0; i < 90; i++) { const u = i * 2.4, d = Math.sqrt(i) * .6, x = x0 + Math.cos(u) * d, z = z0 + Math.sin(u) * d; if (height(x, z) > .7 && !X.world.around(x, z).some(n => Math.hypot(n.x - x, n.z - z) < 1.7) && !q.hard.some(h => Math.hypot(h[0] - x, h[1] - z) < h[2] + 1) && !q.tabs.some(t => Math.hypot(t.x - x, t.z - z) < 1.6) && !X.world.jumpy.some(j => Math.hypot(j.x - x, j.z - z) < j.r + .8) && !X.ruins(x, z, 1)) return [x, z]; } return [x0, z0]; }); };
  W.miesta = () => L ||= miesta();
  const vezmi = i => {
    if (mam(i)) return; const n = W.pocet() + 1, [x, z] = L[i], y = height(x, z) + 1; teraz.add(i); X.net.set(`game/players/${X.net.uid}/zrk/z${i}`, true); for (let k = 0; k < n; k++) setTimeout(() => sfx.cink(1.1, TON[k]), k * 110); X.burst(x, y, z, 22, 5); fx.spark(x, y, z, 12, '#ffffff', 1.4); X.buzz(30); X.fly(`💠 ${n}/${N}`);
    toast(`💠 ${KDE[i][3]}`, 'big', [x, y + 1.3, z]); setTimeout(() => toast(n === N ? '🪩 Máš všetkých päť zrkadielok! Zanes ich DJ-ovi na parket.' : n === 1 && !vie ? '💠 Je to zrkadielko z diskogule. DJ Ponožka ho určite hľadá, a nie je jediné.' : `💠 Do diskogule chýba ešte ${N - n} ${N - n === 1 ? 'zrkadielko' : 'zrkadielka'}.`, n === N ? 'big' : ''), 2800);
  };
  const zadane = () => !!(vie || ja().zrk?.v || W.pocet()); const okno = () => { if (!zadane()) X.net.set(`game/players/${X.net.uid}/zrk/v`, true); vie = 1; const n = W.pocet(); X.sheet('🎧 DJ Ponožka', `<p>„Kýchol som do mikrofónu a z diskogule vypadlo päť zrkadielok! Teraz sa točí celá deravá a mne sa chce plakať do rytmu. Blýskajú sa niekde po ostrove. Pomôžeš mi?“</p><div class="chips big">${Array.from({ length: N }, (_, i) => `<span class="chip ${i < n ? 'ok' : ''}">${i < n ? '💠 ✓' : '💠'}</span>`).join('')}</div><p class="note">Na mape ich ukazuje 📌. Kto škriatkom pomôže, pred tým už neutečú ani na diskotéke v lese a môže s nimi tancovať.</p><div class="row"><button class="btn" data-a="ok">🔎 Idem hľadať</button><button class="btn soft" data-a="tance">🕺 Tanečná škola</button></div>`, a => { X.closeSheet(); if (a === 'tance') setTimeout(() => X.show(X.tance.obchod), 60); }); };
  // zrkadielka vyletia z ruky ku guli a zacvaknú sa do nej
  const oprav = () => {
    if (oprava) return; const g = X.djGula(); if (!g) return; oprava = 1; S.busy = performance.now() + 1500; X.fly(`-${N} 💠`);
    for (let i = 0; i < N; i++) setTimeout(() => { sfx.cink(1.2, TON[i]); for (let k = 0; k <= 7; k++) setTimeout(() => { const u = k / 7; fx.spark(S.x + (g[0] - S.x) * u, S.y + 1.4 + (g[1] - S.y - 1.4) * u + Math.sin(u * 3.1) * .9, S.z + (g[2] - S.z) * u, k === 7 ? 10 : 3, ['#ff8fc4', '#ffe066', '#8ed8ff', '#b5e8a0', '#c9a6ff'][i], k === 7 ? 1.3 : .8); if (k === 7) sfx.pop(); }, k * 55); }, i * 240);
    setTimeout(() => { hotovo = 1; oprava = 0; X.net.set(`game/players/${X.net.uid}/skam`, true); X.net.inc('game/store/ponozka', 6); X.djRadost(); sfx.win(); X.buzz(60); for (let i = 0; i < 4; i++) setTimeout(() => { X.burst(...g, 26, 7); sfx.chichot(1.3); }, i * 260); X.say('🪩'); X.fly('+6 🧦'); toast('🪩 Guľa zase svieti! Odteraz patríš k škriatkom. Keď budú mať v noci diskotéku v lese, neutečú pred tebou a zatancuješ si s nimi.', 'big', [g[0], g[1] - 1.6, g[2]]); }, 1900);
  };
  W.near = () => { if (!play() || S.ride || W.som()) return null; const D = X.djKde(); if (!D || Math.hypot(S.x - I.x, S.z - I.z) > 120 || Math.hypot(S.x - D[0], S.z - D[1]) > 4.3) return null; return W.pocet() >= N ? { i: '🪩', n: 'Opraviť guľu', f: oprav } : { i: '🎧', n: 'DJ Ponožka', f: () => { sfx.hm(1.2); X.show(okno); } }; };
  const tu = () => S.x < FARX && Math.hypot(S.x - I.x, S.z - I.z) < I.r + 6;
  W.hint = () => { const n = W.pocet(); return !tu() || W.som() || !zadane() ? null : n === N ? '🪩 Zanes zrkadielka DJ-ovi na parket' : `💠 Zrkadielka z diskogule: ${n}/${N}`; };
  // kým sa hráč nespýta, značka je pri DJ-ovi, potom pri každom zrkadielku a nakoniec zase pri ňom
  W.marks = () => { if (!tu() || W.som() || !L) return []; const D = X.djKde(), n = W.pocet(); return zadane() && n < N ? L.filter((_, i) => !mam(i)).map(([x, z]) => [x, z, '📌']) : D ? [[D[0], D[1], '📌']] : []; };
  W.ulohy = () => { if (W.som() || !zadane()) return []; const n = W.pocet(), D = X.djKde(); return [{ i: '🪩', n: 'Zrkadielka z diskogule', t: n < N ? 'Rozkotúľali sa po Ostrove škriatkov. Blýskajú sa a DJ Ponožka ich hľadá.' : 'Zanes ich DJ-ovi Ponožkovi na parket.', p: [n, N], k: D || [I.x, I.z] }]; };
  const V = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), k3 = new T.Vector3(); let sp = 0;
  W.tick = (dt, now, t) => {
    const d = S.x < FARX && S.mode !== 'boot' ? Math.hypot(S.x - I.x, S.z - I.z) : 1e4; if (W.som() && m) m.visible = false; if (d > 95 || !X.naop.state().g || !S.players?.[X.net?.uid]) { if (m) m.visible = false; return; }
    if (!ja().bskr && play() && d < I.r) X.net.set(`game/players/${X.net.uid}/bskr`, true); // odteraz má v batohu priečinok s tancami
    if (W.som()) return;
    if (!m) { W.miesta(); m = new T.InstancedMesh(zrkadielko(), zrkM(), N); m.frustumCulled = false; scene.add(m); } m.visible = true; cas.value = t / 1000 % 1000;
    L.forEach(([x, z], i) => { const ma = mam(i), y = height(x, z) + .95 + Math.sin(t / 500 + i * 2) * .12; V.compose(p.set(x, y, z), q.setFromEuler(e.set(-.25, t / 900 + i, Math.sin(t / 800 + i) * .2)), k3.setScalar(ma ? .001 : 1)); m.setMatrixAt(i, V); if (!ma && play() && !X.flying() && Math.hypot(S.x - x, S.z - z) < 1.5 && Math.abs(S.y - y + .9) < 2.4) vezmi(i); }); m.instanceMatrix.needsUpdate = true;
    if ((sp -= dt) < 0) { sp = .22; const i = Math.floor(R() * N); if (!mam(i)) { const [x, z] = L[i]; fx.add(x + (R() - .5) * 1.1, height(x, z) + .6 + R() * .9, z + (R() - .5) * 1.1, { vy: .9, l: .9, s: .2, c: '#' + CLR[i].getHexString(), w: .8, sp: 1 }); } }
    if (!uvod && play() && d < I.r - 4 && !W.pocet() && (caka += dt) > 14) { uvod = 1; X.ukaz('🎧', { x: X.gobl.dj()?.[0] ?? I.x, z: X.gobl.dj()?.[1] ?? I.z }); }
  };
  return W;
}
