// Čo sa dá robiť len na ostrovoch: skákadlá, kĺzanie z kopca, zakopaný poklad, vrak, konfetové delo a zmena veľkosti.
import * as T from 'three';
import { clamp, lerp, hash, geo, mat } from './util.js';
import { ISLES, SPAWN, FARX, height, isleAt, isleById, biome, snowy } from './zem.js';
import { dom } from './domy.js'; import { ITEMS } from './data.js';
const SLOT = 4 * 60000, WRECK = [31, -17, 2.35];
export function createIsles(X) {
  const { S, scene, fx, sfx, toast, world, height: H } = X, W = {}, R = Math.random, PIR = isleById('pir'); let dig = null, vrak = null;
  // ---------------- zakopaný poklad: každý má na Pirátskom ostrove svoj krížik ----------------
  const mark = geo([['b', '#e8413f', 0, .07, 0, 2.1, .12, .42, 0, .78], ['b', '#e8413f', 0, .08, 0, 2.1, .12, .42, 0, -.78], ['c', '#b77b4a', 1.15, .5, -.7, .06, 1.1, .06], ['b', '#fff3d6', 1.15, .98, -.66, .72, .42, .06]]);
  const slot = () => Math.floor(X.net.now() / SLOT), mine = () => S.players[X.net.uid]?.kop;
  const digTick = dt => {
    const near = Math.hypot(S.x - PIR.x, S.z - PIR.z) < 120 && S.x < FARX, s = slot(), done = S.kop === s || mine() === s;
    if (dig && (dig.s !== s && !dig.n || !near)) { scene.remove(dig.g); dig = null; } if (dig?.open) { dig.open += dt; dig.box.position.y = lerp(-1, .1, Math.min(1, dig.open * 2.2)); dig.box.rotation.y += dt * (dig.open < .6 ? 5 : 0); if (dig.open > 5) { scene.remove(dig.g); dig = null; } return; }
    if (!near || dig || done) return; let x, z, i = 0; const sd = s % 9973 + X.net.uid.charCodeAt(2) * 131 + X.net.uid.charCodeAt(5) * 17; do { const a = hash(sd, i * 2 + 1) * 6.283, d = Math.sqrt(hash(sd, i * 2 + 2)) * PIR.r * .74; x = PIR.x + Math.cos(a) * d; z = PIR.z + Math.sin(a) * d; i++; } while (i < 120 && (H(x, z) < .8 || H(x, z) > 6 || Math.abs(H(x + 1, z) - H(x, z)) > .4 || world.around(x, z).some(n => Math.hypot(n.x - x, n.z - z) < 2.4) || X.ruins(x, z, 1.4) || Object.values(S.builds).some(b => Math.hypot(b.x - x, b.z - z) < (X.BUILDS[b.t]?.r || 3) + 2)));
    const g = new T.Group(), m = new T.Mesh(mark, mat); m.castShadow = m.receiveShadow = true; g.add(m); g.position.set(x, H(x, z), z); g.rotation.y = hash(sd, 3) * 6; scene.add(g); dig = { g, m, s, x, z, n: 0 };
  };
  const PACK = [[{ zlatak: 4 }, 'Zlato! Presne ako v príbehoch.'], [{ krystal: 2, zlatak: 2 }, 'Kapitánova vreckovka plná krištáľov.'], [{ musla: 5, kokos: 3 }, 'Pirátska desiata. Trochu stará.'], [{ zlkvadre: 2 }, 'Dve zlaté tehličky. Ťažké!'], [{ svetre: 1, vlna: 2 }, 'Pirátsky sveter. Štípe.']];
  const kop = () => { S.busy = performance.now() + 480; S.r = Math.atan2(dig.x - S.x, dig.z - S.z); dig.n++; sfx.hrab(1.3); const y = dig.g.position.y; fx.chips(dig.x, y + .4, dig.z, 9, ['#f0d79a', '#d9b56c', '#c79a55']); fx.dust(dig.x, y + .2, dig.z, 4, '#eed9a6', .6, 1.2); dig.m.position.y -= .03; if (dig.n < 5) return;
    S.kop = dig.s; X.net.set(`game/players/${X.net.uid}/kop`, dig.s); dig.m.visible = false; dig.box = dom('truhla')[0]; dig.box.position.y = -1; dig.g.add(dig.box); dig.open = .01; sfx.win(); X.burst(dig.x, y + 1.5, dig.z, 34, 7); fx.spark(dig.x, y + 1, dig.z, 14, '#ffd84a', 1); if (R() < .5) { setTimeout(() => X.muzika.skus(.4, '💰 Piráti tu zakopali nástroj!') || X.prize('💰 Pirátsky poklad!'), 900); return; } const [q, t] = PACK[Math.floor(R() * PACK.length)]; for (const k in q) X.net.inc('game/store/' + k, q[k]); X.fly(Object.entries(q).map(([k, n]) => `+${n} ${ITEMS[k][1]}`).join(' ')); toast(`🏝️ ${t} ${Object.entries(q).map(([k, n]) => `${n}× ${ITEMS[k][0]}`).join(', ')}`, 'big'); };
  W.marks = () => dig && !dig.open ? [[dig.x, dig.z, '❌']] : [];
  // ---------------- delo ----------------
  const spots = () => [{ id: 'dom', n: 'Domov, na námestie', i: '🏡', x: SPAWN[0], z: SPAWN[1] + 9 }, ...ISLES.map(I => { const D = X.sea.docks.find(d => d.I === I), dx = I.x - D.x, dz = I.z - D.z, l = Math.hypot(dx, dz); let x = D.x, z = D.z; for (let d = 9; d < 26; d += 1.5) { x = D.x + dx / l * d; z = D.z + dz / l * d; if (H(x, z) > .7 && !world.around(x, z).some(n => Math.hypot(n.x - x, n.z - z) < 1.8)) break; } return { id: I.id, n: I.n, i: I.i, x, z, I }; })];
  W.cannon = (b, info) => X.show(() => { const L = spots().map(q => ({ ...q, known: !q.I || !!S.stats?.[X.sea.stat(q.I)], here: Math.hypot(q.x - b.x, q.z - b.z) < 75 })); X.sheet('🎊 Kam to bude?', `<p class="note">Drž si čiapku! Delo fúka len tam, kde už niekto z vás bol.</p><div class="blds">${L.map((q, i) => `<button class="bld ${q.known && !q.here ? '' : 'dim'}" data-a="fire" data-v="${i}" ${q.known && !q.here ? '' : 'disabled'}><b>${q.i}</b><div><strong>${q.n}</strong><p>${q.here ? 'Tu práve si.' : q.known ? q.I?.d || 'Tam, kde je najlepšie.' : 'Ešte neobjavený. Doplávajte tam loďou ⛵'}</p></div></button>`).join('')}</div><button class="link" data-a="info">O stavbe</button>`, (a, v) => { if (a === 'fire') W.fire(b, L[v]); if (a === 'info') info?.(); }); });
  W.fire = (b, q) => { X.closeSheet(); if (S.fly || S.x > FARX) return; S.ride = null; S.auto = null; const r = b.r ?? 0, x = b.x + Math.sin(r) * 1.4, z = b.z + Math.cos(r) * 1.4, d = Math.hypot(q.x - x, q.z - z); S.r = S.yaw = Math.atan2(q.x - x, q.z - z); S.fly = { t: -.7, T: clamp(d / 105, 1.7, 4), x, z, y: H(b.x, b.z) + 1.9, x1: q.x, z1: q.z, y1: Math.max(0, H(q.x, q.z)), h: clamp(d * .2, 16, 58), q }; S.x = x; S.z = z; sfx.tik?.(); X.say('🥳'); };
  // let vzduchom; vráti true, kým hráč letí
  W.fly = dt => {
    const f = S.fly; if (!f) return false; const was = f.t; f.t += dt; if (f.t < 0) { S.y = f.y; if (R() < .5) fx.spark(f.x, f.y + .6, f.z, 1, '#ffb23d', .3); return true; }
    if (was < 0) { sfx.delo(1.4); fx.dust(f.x, f.y, f.z, 16, '#f0f0f0', 1.6, 3); fx.confetti?.(f.x, f.y + .5, f.z, 60, 9, ['#ff8fb1', '#ffe066', '#8ed8ff', '#b5e8a0']); X.say('Jupííí! 🚀'); }
    const u = Math.min(1, f.t / f.T); S.x = lerp(f.x, f.x1, u); S.z = lerp(f.z, f.z1, u); S.y = lerp(f.y, f.y1, u) + 4 * f.h * u * (1 - u); S.vy = -.01; if (R() < dt * 26) fx.add(S.x, S.y + .5, S.z, { l: 1.1, s: .7, gr: 1.2, sh: 4, c: '#ffffff', a: .7 });
    if (u < 1) return true; S.fly = null; S.y = f.y1; S.vy = 6; sfx.land(1); sfx.boing(1); fx.dust(S.x, S.y, S.z, 14, '#ffffff', .9, 2.6); X.burst(S.x, S.y + 1, S.z, 20, 6); X.say('Ešte raz! 😂'); X.sea.found(); return false;
  };
  // ---------------- čo je pri hráčovi ----------------
  W.target = () => { if (dig && !dig.open && Math.hypot(dig.x - S.x, dig.z - S.z) < 2.3 && !S.ride) return { i: '⛏️', n: 'Kopať', f: kop, rep: 1 }; return null; };
  // skok na želé alebo na klobúku hríba
  W.bounce = () => { if (S.vy > 0 || S.x > FARX || !isleAt(S.x, S.z, 0)) return; for (const j of world.jumpy) { const d = Math.hypot(j.x - S.x, j.z - S.z); if (d < j.r && S.y < j.y + 1.15 && S.y > j.y - .8) { S.vy = (S.ride?.kind === 'medvedik' ? 19 : 15.5) + R(); S.y = Math.max(S.y, j.y + .6); S.pad = S.pt = 0; S.odr = 1; S.pv = null; world.boing(j); sfx.boing(1.1); fx.confetti?.(j.x, j.y + .8, j.z, 8, 3.4, j.k === 'zele' ? ['#ff9ecb', '#a6dcff', '#ffe27a', '#ffffff'] : j.k !== 'klobuk' ? ['#ffffff', '#ffd6e8', '#cfe6ff'] : ['#ffab73', '#fff6ea', '#7ff0e0'], .22); if (S.boinged !== j.k) { S.boinged = j.k; toast(j.k === 'zele' ? '🍮 Želé! Skáč, koľko chceš.' : j.k === 'vankus' ? '🛏️ Vankúš! Tu sa po posteli skákať smie.' : j.k === 'mrak' ? '☁️ Pružný obláčik! Vyskočíš z neho až na vyšší oblak.' : '🍄 Pružný hríb! Skáč, koľko chceš.'); } return; } } };
  // na Ľadovom ostrove sa z kopca šmýka: vráti násobok rýchlosti
  W.slide = (dt, dx, dz, on) => { let k = 0; if (on && snowy(biome(S.x, S.z)) && S.x < FARX && S.vy === 0) { const g = (H(S.x, S.z) - H(S.x + dx * 1.4, S.z + dz * 1.4)) / 1.4; k = clamp((g - .16) * 3.2, 0, 1); } S.sl = lerp(S.sl || 0, k, Math.min(1, dt * (k > (S.sl || 0) ? 3.5 : .9))); if (S.sl > .3 && on) { if (!S.slS || performance.now() > S.slS) { S.slS = performance.now() + 420; sfx.smyk(.5 + S.sl * .6); } if (R() < dt * 40) fx.dust(S.x - dx * .6, S.y, S.z - dz * .6, 1, '#ffffff', .5, 1); } return 1 + S.sl * 1.5; };
  // veľkosť po torte a po elixíre
  W.want = () => { const n = performance.now(); return S.x > FARX ? 1 : n < (S.big || 0) ? 2.1 : n < (S.tiny || 0) ? .42 : 1; };
  W.tick = (dt, t) => {
    digTick(dt); const w = W.want(), old = S.sz || 1; S.sz = Math.abs(old - w) < .005 ? w : lerp(old, w, Math.min(1, dt * 3.5)); X.me.g.scale.setScalar(S.sz);
    if (S.sz > 1.5 && S.sp > 1 && S.vy === 0 && !S.ride && (S.stp = (S.stp || 0) - dt) < 0) { S.stp = .36; sfx.land(.9); fx.dust(S.x, S.y, S.z, 4, '#e8dcc4', .8, 1.8); }
    if (t < (S.frost || 0) && S.sp > 1 && S.x < FARX) { fx.add(S.x + (R() - .5) * .8, Math.max(.05, H(S.x, S.z)) + .1, S.z + (R() - .5) * .8, { l: 2.4, s: .34, sh: 2, c: R() < .5 ? '#d8f4ff' : '#ffffff', a: .9, sp: 2 }); }
    const v = Math.hypot(S.x - PIR.x - WRECK[0], S.z - PIR.z - WRECK[1]) < 150 && S.x < FARX; if (v && !vrak) { vrak = dom('vrak', X.low)[0]; vrak.position.set(PIR.x + WRECK[0], Math.max(-.3, H(PIR.x + WRECK[0], PIR.z + WRECK[1])) - .2, PIR.z + WRECK[1]); vrak.rotation.set(.05, WRECK[2], .16); scene.add(vrak); } if (vrak) vrak.visible = v;
  };
  // vrak je pevný, neprejde sa cezeň
  W.solid = (x, z) => { const a = x - PIR.x - WRECK[0], b = z - PIR.z - WRECK[1]; if (a * a + b * b > 50) return [x, z]; const s = Math.sin(WRECK[2]), c = Math.cos(WRECK[2]), u = a * s + b * c, v = a * c - b * s, d = Math.hypot(u / 4.6, v / 1.9); if (d >= 1 || !d) return [x, z]; const u2 = u / d, v2 = v / d; return [PIR.x + WRECK[0] + u2 * s + v2 * c, PIR.z + WRECK[1] + u2 * c - v2 * s]; };
  return W;
}
