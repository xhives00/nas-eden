// Sánkovanie: z každého zasneženého kopca sa dá spustiť na sánkach. Na Ľadovom ostrove vedie z najvyššieho kopca dráha s vlajočkami, mostíkom a dojazdom na zamrznuté jazero.
// Ostatní vidia sánkujúceho cez polohu (a 'san'), sklon svahu si každý prehliadač počíta sám.
import * as T from 'three';
import { clamp, lerp, angLerp, geo, mat } from './util.js'; import { DRAHA, FARX, biome, height, isleById, naDrahe, onIce, snowy, usek } from './zem.js';
const R = Math.random, TAU = Math.PI * 2, rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
const I = isleById('lad'), OD = [DRAHA.x, DRAHA.z], SM = DRAHA.a, SX = Math.sin(SM), SZ = Math.cos(SM), MOST = DRAHA.most, DLZ = DRAHA.dl, SIR = DRAHA.w;
// bod dráhy: d metrov od vrcholu, s metrov do strany
const bod = (d, s = 0) => [OD[0] + SX * d + SZ * s, OD[1] + SZ * d - SX * s];
const sklon = (x, z) => [(height(x + .8, z) - height(x - .8, z)) / 1.6, (height(x, z + .8) - height(x, z - .8)) / 1.6];
export function createSanky(X) {
  const { S, scene, fx, sfx, others } = X, W = {}, up = () => performance.now(), sneh = (x, z) => x < FARX && snowy(biome(x, z)) && height(x, z) > .04, tu = () => S.x < FARX && Math.abs(S.x - I.x) < 90 && Math.abs(S.z - I.z) < 90;
  let J = null, poT = 0, autoT = 0, G = null, K = null;
  // ---------------- dráha ----------------
  const postav = () => {
    const P = [], vl = (d, s, c) => { const [x, z] = bod(d, s), y = height(x, z); P.push(['c', '#fff6e8', x, y + .55, z, .045, 1.3, .045], ['b', c, x + SZ * .3 * Math.sign(s), y + 1.02, z - SX * .3 * Math.sign(s), .54, .34, .05, 0, SM + Math.PI]); };
    for (let i = 0; i < 6; i++) { vl(2.5 + i * 4.1, SIR, i % 2 ? '#ff6f91' : '#ffd23f'); vl(2.5 + i * 4.1, -SIR, i % 2 ? '#4fb0f0' : '#8fe06a'); }
    { /* štart: brána so sánkami na štíte */ const [ax, az] = bod(-.6, SIR), [bx, bz] = bod(-.6, -SIR), [cx, cz] = bod(-.6), y = Math.min(height(ax, az), height(bx, bz)); for (const [x, z] of [[ax, az], [bx, bz]]) P.push(['c', '#b98a5e', x, y + 1.9, z, .15, 4, .15], ['s', '#ffffff', x, y + 4, z, .27, .2, .27]); P.push(['b', '#4fb0f0', cx, y + 3.45, cz, SIR * 2 + .5, .85, .16, 0, SM + Math.PI], ['b', '#ffffff', cx, y + 3.98, cz, SIR * 2 + .7, .2, .34, 0, SM + Math.PI]); for (let i = 0; i < 7; i++) { const [x, z] = bod(-.7, (i - 3) * .78); P.push(['s', i % 2 ? '#ffd23f' : '#ffffff', x, y + 3.45, z, .24, .24, .1, 0, SM]); const [u, v] = bod(-.5, (i - 3) * .78); P.push(['s', i % 2 ? '#ffd23f' : '#ffffff', u, y + 3.45, v, .24, .24, .1, 0, SM]); } }
    // mostík z ušliapaného snehu
    { const [x, z] = bod(MOST - .7), y = height(x, z), [gx, gz] = sklon(x, z), g = -(gx * SX + gz * SZ); P.push(['b', '#ffffff', x, y + .12, z, SIR * 1.5, .5, 3, -.2 + Math.atan(g) * .5, SM], ['b', '#bfe4ff', x + SX * 1.3, y + .1, z + SZ * 1.3, SIR * 1.5 + .1, .62, .34, 0, SM]); for (const s of [1, -1]) { const [a, b] = bod(MOST + .6, s * 2.3); P.push(['c', '#ff6f91', a, height(a, b) + .8, b, .07, 1.7, .07], ['s', '#ffd23f', a, height(a, b) + 1.72, b, .2]); } }
    const m = new T.Mesh(geo(P), mat); m.castShadow = !X.low; m.receiveShadow = true; scene.add(m); G = m;
  };
  W.cover = () => { if (!K) { K = []; for (let d = -2; d < DLZ + 2; d += 2) { const [x, z] = bod(d); for (const n of X.world.around(x, z)) if (naDrahe(n.x, n.z) && !K.includes(n)) K.push(n); } } return K; };
  W.block = (x, z, r = 0) => { if (Math.abs(x - I.x) > 60 || Math.abs(z - I.z) > 60) return false; const [d, s] = usek(x, z); return d > -3 - r && d < DLZ + 14 + r && Math.abs(s) < SIR + r; }; W.clear = () => tu() ? [0, 4, 8, 12, 16, 20].map(d => [...bod(d), 2.6]) : [];
  // ---------------- jazda ----------------
  W.ide = () => !!J; W.start = (v = 0) => { if (J || S.ride || S.x > FARX) return; if (S.fish) return; J = S.san = { v, r: S.r, t: 0, vz: 0, y: S.y, sn: 0, st: 0, ju: 0 }; S.auto = null; S.sed = null; S.tan = null; if (!v) J.v = 2.4; sfx.smyk(.6); fx.dust(S.x, S.y, S.z, 6, '#ffffff', .7, 1.8); };
  W.stop = () => { if (!J) return; J = S.san = null; poT = up() + 3500; S.sl = 0; };
  W.hop = () => { if (!J) return false; if (S.vy === 0) { S.vy = 7.4; J.hp = 1; sfx.boing(.5); } return true; };
  const vyskok = (vy, h) => { S.vy = vy; J.hp = 1; if (h && up() > J.ju) { J.ju = up() + 1500; X.jupi(h, true); } };
  // dx, dz: kam hráč ťahá (vo svete), l: ako silno; vráti rýchlosť
  W.jazda = (dt, dx, dz, l) => {
    const zem = S.vy === 0, lad = onIce(S.x, S.z); J.t += dt; let v = J.v, r = J.r, mier = 0; if (l > .15) { mier = angDiff(r, Math.atan2(dx, dz)); }
    if (zem) {
      const [gx, gz] = sklon(S.x, S.z), g = Math.hypot(gx, gz), po = -(gx * Math.sin(r) + gz * Math.cos(r)), na = snowy(biome(S.x, S.z)) && height(S.x, S.z) > .04;
      if (l > .15 && Math.abs(mier) > 2.1) v -= 11 * dt; else if (l > .15) r += clamp(mier, -1, 1) * dt * (lad ? 1.7 : 2.7); if (g > .05) r = angLerp(r, Math.atan2(-gx, -gz), Math.min(1, dt * g * (l > .15 ? .7 : 2.4)));
      v += (po * 17 / Math.sqrt(1 + po * po) - (na ? (lad ? 1.4 + v * v * .012 : .5 + v * v * .024) : 14)) * dt; if (l > .3 && v < 3.4 && g > .08 && Math.abs(mier) < 1.3) v += 6 * dt; v = clamp(v, 0, 17.5);
      if (v < .35 && J.t > .5 || J.t > 1.5 && v < 1.3 && g < .1) { W.stop(); return 0; }
    } else if (l > .15) r += clamp(mier, -1, 1) * dt * .9;
    const x0 = S.x, z0 = S.z, nx = x0 + Math.sin(r) * v * dt, nz = z0 + Math.cos(r) * v * dt; let [x, z] = X.prejdi(nx, nz); const od = Math.hypot(x - nx, z - nz);
    if (od > .012 + v * dt * .25) { /* buch do stromu: sneh sa rozprskne a ide sa ďalej popri ňom */ if (v > 6 && up() > (J.bu || 0)) { J.bu = up() + 700; sfx.land(.9); fx.dust(x, S.y + .6, z, 16, '#ffffff', .9, 3); fx.leaves(x + Math.sin(r), S.y + 2.6, z + Math.cos(r), 6, ['#ffffff', '#dceeff'], .9); X.bub('🙈'); X.buzz(25); } v *= .45; r = angLerp(r, Math.atan2(x - nx, z - nz), .35); }
    S.x = x; S.z = z; J.v = v; J.r = r; S.r = angLerp(S.r, r, Math.min(1, dt * 14)); const h = X.floor(x, z, S.y);
    if (h < -.18 && S.y < 1 && zem) { sfx.splash(.9); fx.splash(x, z, 14, 3.6); W.stop(); return v; }
    if (zem) { const vz = (h - S.y) / Math.max(dt, .001), [d, s] = usek(x, z), d0 = usek(x0, z0)[0]; if (v > 5 && d0 < MOST && d >= MOST && Math.abs(s) < 2.3) vyskok(3.6 + v * .4, .9); else if (v > 8.5 && J.vz - vz > 6.5) S.vy = clamp(J.vz, -9, 5) || -.01; else S.y = h; J.vz = lerp(J.vz, clamp(vz, -14, 9), Math.min(1, dt * 16)); if (J.hp) { J.hp = 0; J.vz = 0; fx.dust(x, h, z, 12, '#ffffff', .9, 2.6); } } else { J.vz = 0; J.hp = 1; }
    if (v > 10 && !J.ju) { J.ju = up() + 4000; X.jupi(.6, true); } if (zem && v > 2 && up() > J.sn) { J.sn = up() + 380; sfx.smyk(.28 + v * .035); }
    return v; };
  const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  // ---------------- tlačidlo ----------------
  W.target = () => ({ i: '🧍', n: 'Vstať zo sánok', f: () => { W.stop(); sfx.pop(); } });
  W.near = () => { if (J || S.ride || S.vy !== 0 || S.fish || !sneh(S.x, S.z) || onIce(S.x, S.z)) return null; const [gx, gz] = sklon(S.x, S.z), g = Math.hypot(gx, gz), [d, s] = usek(S.x, S.z), st = d > -5 && d < 3 && Math.abs(s) < 4; if (g < .2 && !st) return null; if (tu() && !S.sanT) { S.sanT = 1; X.tip('🛷 Z kopcov sa tu sánkuje. Skús aj mostík na dráhe s vlajočkami!'); }
    return { i: '🛷', n: 'Sánkovať sa', f: () => { S.r = st ? SM : Math.atan2(-gx, -gz); W.start(st ? 4 : 0); } }; };
  // sánky, sklon a sneh spod nich pri mne aj pri ostatných
  const pri = (o, x, y, z, v, ja, dt) => { const r = o.g.rotation.y, a = o.g.rotation, vz = y > height(x, z) + .35; a.order = 'YXZ'; const e = .8, k = vz ? clamp(ja ? -S.vy * .05 : .1, -.4, .5) : Math.atan((height(x - Math.sin(r) * e, z - Math.cos(r) * e) - height(x + Math.sin(r) * e, z + Math.cos(r) * e)) / (2 * e)); a.x = lerp(a.x, k, Math.min(1, dt * 12)); const zt = clamp(-angDiff(o.sr ?? r, r) / Math.max(dt, .001) * .13, -.35, .35); a.z = lerp(a.z, vz ? 0 : zt, Math.min(1, dt * 6)); o.sr = r; o.san = 1; if (vz || v < 2) return;
    if (R() < dt * (6 + v * 2.4)) fx.dust(x - Math.sin(r) * .9 + (R() - .5) * .7, y, z - Math.cos(r) * .9 + (R() - .5) * .7, 1, '#ffffff', .4 + v * .03, 1.1 + v * .05); o.sd = Math.min(4, (o.sd || 0) + v * dt); while (o.sd > .8) { o.sd -= .8; const u = x - Math.sin(r) * o.sd, w = z - Math.cos(r) * o.sd; if (!onIce(u, w)) for (const s of [.3, -.3]) fx.step(u + Math.cos(r) * s, w - Math.sin(r) * s, r, '#6f9ccc', 11); } };
  W.tick = dt => {
    if (tu()) { if (!G) postav(); G.visible = true; } else if (G) G.visible = false;
    if (J && (S.ride || S.x > FARX || S.uns || S.mode !== 'play' || S.fly || S.zos || S.pad)) W.stop();
    // kto sa rozbehne dolu kopcom na Ľadovom ostrove, tomu sa sánky podsunú samy
    if (!J && !S.ride && S.vy === 0 && (S.sl || 0) > .45 && S.sp > 7 && tu() && up() > poT) { if ((autoT += dt) > .22) { autoT = 0; J || (S.sanT = 1, W.start(8)); } } else autoT = 0;
    const L = [[X.me, S.act === 'san' && !!J, J?.v || 0, true]]; for (const [id, o] of others) L.push([o, S.pos[id]?.a === 'san', S.pos[id]?.s || 0, false]);
    for (const [o, na, v, ja] of L) { if (!o) continue; if (na) pri(o, o.g.position.x, o.g.position.y, o.g.position.z, v, ja, dt); else if (o.san) { o.g.rotation.x = lerp(o.g.rotation.x, 0, Math.min(1, dt * 10)); o.g.rotation.z = lerp(o.g.rotation.z, 0, Math.min(1, dt * 10)); if (Math.abs(o.g.rotation.x) + Math.abs(o.g.rotation.z) < .01) { o.g.rotation.x = o.g.rotation.z = 0; o.san = 0; } } }
  };
  W.stav = () => J && { v: J.v, r: J.r, t: J.t }; W.trat = () => ({ od: OD, sm: SM, most: bod(MOST), dlz: DLZ, bod });
  return W;
}
