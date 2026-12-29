// Virtuálni kamaráti, len vo verejnej hre: kým je na serveri málo ľudí, behajú po záhrade robotíci z minihier (🤖 pri mene), aby tam nikto nebol sám.
// Do databázy nič nezapisujú, suroviny ani stavby nemenia a do počtov hráčov nepatria, každé zariadenie si ich počíta samo.
// Kto hrá sám, tomu sa držia nablízku. Keď sú ľudia dvaja a viac, robotíci chodia okolo námestia podľa spoločného času, takže ich všetci vidia na tých istých miestach. S každým ďalším hráčom jeden odíde.
import { Char } from './chars.js'; import { BRIDGES, SPAWN, LAKES, SIZE, naObl } from './zem.js'; import { angLerp, lerp, clamp, rng, hash } from './util.js'; import { BOT, zobraz } from './mena.js'; import { poSk } from './jazyk.js'; import { ozvi } from './rec.js';
export const SPOLU = 3, USEK = 34e3; // koľko postavičiek má byť v záhrade aspoň (sám má dvoch robotíkov, dvaja jedného, traja žiadneho); ako dlho trvá jedna činnosť, keď je ľudí viac
const K = 2.5, DOM = 190, R = Math.random, any = a => a[Math.floor(R() * a.length)];
// čo hovoria pri činnosti; vety sú bez mužského a ženského rodu, robotík je hocikto
const RECI = { strom: ['Drevo sa vždy zíde! 🌳', 'Hej-rup! 💪'], ryba: ['Pssst, ryby spia! 🎣', 'Dnes to berie! 🐟'], stavba: ['To je ale pekná stavba! 😍', 'Tu by sa mi bývalo! 🏡'], zver: ['Zvieratká sa usmievajú! 🐑', 'Koho mám pohladkať skôr? ❤️'], tanec: ['Toto je moja pesnička! 🎵'], stoj: ['Tu je krásne! 🌷', 'Ideš niečo stavať? 🔨', 'Zahráme sa? Poď ku mne a ťukni na 🎲'] };
// odpoveď na to, čo povie alebo ukáže hráč nablízku: [čo počul, čo odpovie, čo spraví]
const ODP = [[/^Poď so mnou/, 'Idem s tebou! 🐾', 'za'], [/^Pomôžeš/, 'Jasné, idem s tebou! 💪', 'za'], [/^Hráme spolu/, 'Áno! Poď ku mne a ťukni na 🎲', 'cakaj'], [/^Počkaj/, 'Čakám! 😊', 'cakaj'], [/^Kde si/, 'Tu som! 👋', 'cakaj'], [/^Ahoj/, 'Ahoj! 👋'], [/^Ideme stavať/, 'Super! 🎉'], [/^Ideme na more/, 'Zamávam ti z brehu! 👋'], [/^Poďme do oblakov/, 'Odtiaľ musí byť výhľad! ☁️'], [/^Som hladn/, 'Mňam! 🍰'], [/^Dobrú noc/, '💤'], [/^Pozor/, '😱'], [/^Ďakujem|^Prepáč/, '❤️'], [/^Haha|^Nie!/, '😂'], [/^Áno|^Super/, '🥳'], [/^(👋|❤️|😂|😱|🤔|💤|🥳|🎉)$/u, null]];
export function createVirtualni(X, PODOBY) {
  const { S, scene, height } = X, W = { L: [], off: false }, uid = () => X.net.uid, up = () => performance.now(), pocul = new Map(); let ludiaN = 0, ludiaT = 0, dalsi = 0, bol = false, recT = 0, vital = 0;
  const doma = () => S.mode === 'play' && !naObl(S.x) && Math.hypot(S.x, S.z) < DOM, ludia = () => Object.keys(S.pos || {}).filter(k => k === uid() || S.players?.[k]?.name).length || 1, sam = () => ludiaN < 2;
  const kde = id => id === uid() ? S : X.others.get(id)?.g.position, dS = r => Math.hypot(r.x - S.x, r.z - S.z), zem = (x, z, y) => Math.max(0, X.floor(x, z, y));
  // ---------- cesta: riedka mriežka, voda sa obíde a potok sa prejde po mostíku ----------
  const suche = new Map(), sucho = (i, j) => { const k = i * 1000 + j; let v = suche.get(k); if (v === undefined) { v = Math.hypot(i * K, j * K) < SIZE - 9; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (height(i * K + a, j * K + b) < .15) v = false; suche.set(k, v); } return v; };
  const volno = (x0, z0, x1, z1) => { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 1.2); for (let i = 1; i <= n; i++) if (height(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n) < .15) return false; return true; };
  const HRANY = BRIDGES.map(B => [-1, 1].map(s => [B.x + s * B.dx * (B.L + 1), B.z + s * B.dz * (B.L + 1)])), uzol = (x, z) => Math.round(x / K) * 1000 + Math.round(z / K), SKOK = new Map(); for (const [a, b] of HRANY) { SKOK.set(uzol(...a), [a, b]); SKOK.set(uzol(...b), [b, a]); }
  const trasa = (x0, z0, x1, z1) => {
    if (volno(x0, z0, x1, z1)) return [[x1, z1]]; const s = uzol(x0, z0), c = uzol(x1, z1), ex = x1 / K, ez = z1 / K, g = new Map([[s, 0]]), od = new Map(), H = [[0, s]], hot = new Set(); let n = 0, best = [1e9, s];
    const pridaj = (k, v, z) => { if (v >= (g.get(k) ?? 1e9)) return; g.set(k, v); od.set(k, z); const i = Math.round(k / 1000), j = k - i * 1000, f = v + Math.hypot(i - ex, j - ez); let a = H.length; H.push([f, k]); while (a) { const p = a - 1 >> 1; if (H[p][0] <= H[a][0]) break; [H[p], H[a]] = [H[a], H[p]]; a = p; } }, vyber = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; for (let a = 0; ;) { let b = 2 * a + 1; if (b >= H.length) break; if (b + 1 < H.length && H[b + 1][0] < H[b][0]) b++; if (H[b][0] >= H[a][0]) break; [H[a], H[b]] = [H[b], H[a]]; a = b; } } return t[1]; };
    while (H.length && n++ < 1600) { const k = vyber(); if (hot.has(k)) continue; hot.add(k); const i = Math.round(k / 1000), j = k - i * 1000, h = Math.hypot(i - ex, j - ez); if (h < best[0]) best = [h, k]; if (k === c || h < 1) break; const v = g.get(k); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && (sucho(i + a, j + b) || SKOK.has((i + a) * 1000 + j + b))) pridaj((i + a) * 1000 + j + b, v + Math.hypot(a, b), k); const m = SKOK.get(k); if (m) pridaj(uzol(...m[1]), v + 16 / K, k); }
    const C = []; for (let k = best[1]; k !== undefined; k = od.get(k)) C.push(k); C.reverse(); const P = []; let p = [x0, z0]; for (let i = 1; i < C.length; i++) { const m = SKOK.get(C[i - 1]); if (m && uzol(...m[1]) === C[i]) { P.push([...m[0]], [...m[1], 1]); p = m[1]; continue; } const q = C[i], a = Math.round(q / 1000), z = [a * K, (q - a * 1000) * K]; const dal = C[i + 1], md = SKOK.get(q); if (dal !== undefined && !(md && uzol(...md[1]) === dal)) { const b = Math.round(dal / 1000); if (volno(...p, b * K, (dal - b * 1000) * K)) continue; } P.push(z); p = z; }
    if (best[0] < 1.6 && height(x1, z1) > .1) P.push([x1, z1]); return P.length ? P : null;
  };
  // ---------- čo budú robiť ----------
  // breh jazera, na ktorom sa dá stáť s udicou
  const breh = ([x, z, r], u) => { for (let d = r * .7; d < r * 1.5; d += .4) if (height(x + Math.cos(u) * d, z + Math.sin(u) * d) > .3) return [x + Math.cos(u) * (d + .3), z + Math.sin(u) * (d + .3)]; return null; };
  // miesto v okolí (cx, cz); q je generátor náhody, pri viacerých ľuďoch dá všetkým to isté
  const vymysli = (r, cx, cz, a, b, q, vsade) => {
    const oko = (x, z) => { const d = Math.hypot(x - cx, z - cz); return d > a && d < b; }, vyb = L => L[Math.floor(q() * L.length)], u = q(), ST = Object.keys(S.builds || {}).sort().map(k => S.builds[k]).filter(o => o.p >= 100 && X.BUILDS[o.t] && !X.BUILDS[o.t].sea && !X.BUILDS[o.t].dock && oko(o.x, o.z)), pri = (x, z, d) => { const w = vsade ? q() * 6.28 : Math.atan2(r.x - x, r.z - z) + (q() - .5); return [x + Math.sin(w) * d, z + Math.cos(w) * d]; };
    if (u < .32) { const n = vyb(X.world.nodes.filter(n => n.type === 'drevo' && oko(n.x, n.z) && (vsade || n.f !== 0 && !n.cov))); if (n) { const [x, z] = pri(n.x, n.z, 1.5 * n.s); return { k: 'strom', x, z, lx: n.x, lz: n.z, a: 'pick', T: 7 }; } }
    if (u < .5) { const j = vyb(LAKES.filter(l => Math.hypot(l[0] - cx, l[1] - cz) < b + l[2])); const p = j && breh(j, q() * 6.28); if (p && oko(...p)) return { k: 'ryba', x: p[0], z: p[1], lx: j[0], lz: j[1], a: 'lov', T: 16 }; }
    if (u < .72 && ST.length) { const o = vyb(ST), B = X.BUILDS[o.t], [x, z] = pri(o.x, o.z, B.r + 1.2); return { k: B.pen ? 'zver' : 'stavba', x, z, lx: o.x, lz: o.z, a: '', emo: B.pen ? '❤️' : '🎉', T: 6 }; }
    for (let i = 0; i < 12; i++) { const w = q() * 6.28, d = a + q() * (b - a), x = cx + Math.sin(w) * d, z = cz + Math.cos(w) * d; if (sucho(Math.round(x / K), Math.round(z / K))) { const t = q(); return { k: t < .35 ? 'tanec' : 'stoj', x, z, a: t < .35 ? 'tanec' : t < .6 ? 'hop' : '', emo: t > .8 ? '🤔' : '', T: 7 }; } } return { k: 'stoj', x: r.x, z: r.z, a: '', T: 5 };
  };
  const dalej = r => { r.zas = 0; r.emoB = 0; const q = r.sam ? R : rng(hash(r.n, r.i + 40) * 1e9 | 0), pri = r.sam && r.i < 2; r.c = pri ? vymysli(r, S.x, S.z, 7, 24, R) : vymysli(r, SPAWN[0], SPAWN[1], 7, r.sam ? 34 : 40, q, !r.sam); r.P = trasa(r.x, r.z, r.c.x, r.c.z); if (!r.P) { r.c.x = r.x; r.c.z = r.z; r.c.a = r.c.a === 'lov' || r.c.a === 'pick' ? '' : r.c.a; r.P = []; } r.T = r.c.T * (.8 + R() * .6); r.povedal = 0; };
  // ---------- reč ----------
  const hlasno = (r, d = 30) => .8 * clamp(1 - dS(r) / d, 0, 1), povedz = (r, t) => { r.o.bubble(t); r.o.rec = ozvi(poSk(t), t, r.look.animal, hlasno(r)); recT = up() + 14000; }, ukaz = (r, e, zvuk = 1) => { if (zvuk) povedz(r, e); else r.o.emo = { k: e, t: 2.4 }; };
  const pocuvaj = () => {
    for (const id in S.pos) { const e = id === uid() ? S.say : S.pos[id].e, n = e?.[0] ?? 0; if (!pocul.has(id)) { pocul.set(id, id === uid() ? 0 : n); if (id !== uid()) continue; } if (pocul.get(id) === n) continue; pocul.set(id, n); const p = kde(id); if (!p) continue;
      const r = W.L.filter(r => !r.bye && !r.odp).map(r => [Math.hypot(r.x - p.x, r.z - p.z), r]).sort((a, b) => a[0] - b[0])[0], t = poSk(e[1]), o = ODP.find(([x]) => x.test(t)); if (!r || !o || r[0] > (/^Kde|^Poď|^Pomôž/.test(t) ? 26 : 12)) continue; r[1].odp = { t: .75 + R() * .4, text: o[1] ?? (t === '🎉' ? '🥳' : t), co: o[2], id }; }
    for (const id of pocul.keys()) if (!S.pos[id]) pocul.delete(id);
  };
  // ---------- príchod a odchod ----------
  const miesto = (r, x, z) => { r.x = x; r.z = z; r.y = zem(x, z, 99); r.vy = 0; r.s = 0; r.P = null; r.c = null; };
  // suché miesto a až b metrov odo mňa, najradšej tam, kam sa práve pozerám (vpredu = 1) alebo kam nevidím (−1)
  const blizko = (a, b, vpredu) => { for (let i = 0; i < 24; i++) { const u = S.yaw + (vpredu > 0 ? 0 : Math.PI) + (R() - .5) * (.7 + i * .12), d = a + R() * (b - a), x = S.x + Math.sin(u) * d, z = S.z + Math.cos(u) * d; if (sucho(Math.round(x / K), Math.round(z / K)) && (i > 14 || volno(S.x, S.z, x, z))) return X.prejdi(x, z); } return null; };
  const postav = () => { const i = [0, 1, 2, 3].find(i => !W.L.some(r => r.i === i)), look = PODOBY[i], meno = zobraz('🤖 ' + BOT[i]), o = new Char(look, meno), r = { i, look, meno, o, x: 0, z: 0, y: 0, r: R() * 6.28, s: 0, vy: 0, n: -1, sam: sam(), T: 0, zas: 0, videl: -1e9 }; const p = (!i && !vital ? blizko(9, 12, 1) : sam() && i < 2 ? blizko(13, 22, 1) : null) || [SPAWN[0] + Math.sin(i * 1.7 + 1) * 6.4, SPAWN[1] + Math.cos(i * 1.7 + 1) * 6.4]; miesto(r, ...p); if (!i && !vital) { vital = 1; r.vitaj = 1; r.c = { k: 'vitaj' }; } o.g.position.set(r.x, r.y, r.z); scene.add(o.g); W.L.push(r); return r; };
  // miesto kúsok predo mnou a bokom, aby ma na obrazovke nezakryl ani sa za mňa neschoval
  const vedla = () => { const f = Math.sin(S.yaw), g = Math.cos(S.yaw); for (const k of [2.9, -2.9]) { const x = S.x + f * .5 - g * k, z = S.z + g * .5 + f * k; if (volno(S.x, S.z, x, z)) return [x, z]; } return [S.x + f * 3.4, S.z + g * 3.4]; };
  const zmiz = r => { r.o.dispose(); W.L = W.L.filter(q => q !== r); };
  // ---------- jeden krok ----------
  // k bodu: zatočí, zrýchli a obíde, do čoho by narazil; vráti, či už tam je
  const chod = (r, x, z, v, dt, most, kon = .5) => { const dx = x - r.x, dz = z - r.z, d = Math.hypot(dx, dz); if (d < kon) return true; r.r = angLerp(r.r, Math.atan2(dx, dz), Math.min(1, dt * 9)); r.s = lerp(r.s, v, Math.min(1, dt * 6)); const k = Math.min(d, r.s * dt); let a = r.x + dx / d * k, b = r.z + dz / d * k; if (!most && dS(r) < 70) [a, b] = X.prejdi(a, b); if (!most && height(a, b) < -.05 && height(a, b) < height(r.x, r.z)) return true; r.x = a; r.z = b; return false; };
  const zasek = (r, dt) => { if ((r.zT = (r.zT || 0) + dt) < 1.1) return false; const d = Math.hypot(r.x - (r.zx ?? 1e9), r.z - (r.zz ?? 1e9)); r.zT = 0; r.zx = r.x; r.zz = r.z; if (d > .9) return false; r.zas++; return true; };
  const krok = (r, dt, t) => {
    let a = '', v = 0; const o = r.o, j = S.pos, now = X.net.now();
    if (r.bye) { r.bye -= dt; if (r.bye <= 0) { if (dS(r) < 60) X.burst(r.x, r.y + 1, r.z, 14); return zmiz(r); } r.s = 0; }
    else {
      if (r.odp && (r.odp.t -= dt) < 0) { const q = r.odp; r.odp = null; povedz(r, q.text); r.stop = q.co === 'cakaj' ? 7 : 1.6; r.na = q.id; r.za = q.co === 'za' ? { id: q.id, t: 75, ks: 0 } : r.za; }
      if (r.stop > 0) { r.stop -= dt; const p = kde(r.na || uid()); if (p) r.r = angLerp(r.r, Math.atan2(p.x - r.x, p.z - r.z), Math.min(1, dt * 8)); r.s = 0; }
      else if (r.vitaj) { /* prvý robotík pribehne privítať hráča, ktorý práve prišiel */ r.vitaj += dt; const [px, pz] = vedla(); if (Math.hypot(px - r.x, pz - r.z) < .7 || r.vitaj > 7) { r.vitaj = 0; r.c = null; r.na = uid(); r.stop = 3.4; r.videl = t; povedz(r, 'Ahoj! 👋'); r.o.emo = { k: '👋', t: 2.6 }; let nov = 0; try { nov = !localStorage['bupici-robot']; localStorage['bupici-robot'] = 1; } catch { } if (nov) { r.predstav = 3.2; r.rady = [`Som robotík ${r.meno.replace('🤖 ', '')}! 🤖`, 'Povedz mi „Poď so mnou!“ 🐾']; } } else if (chod(r, px, pz, 6.4, dt) || zasek(r, dt) && r.zas > 2) r.vitaj = 8; }
      else if (r.za) { /* ide s hráčom, ktorý ho zavolal */ const q = r.za, p = kde(q.id); q.t -= dt; const voda = !p || height(p.x, p.z) < -.3 || Math.abs(p.y - r.y) > 7, d = p ? Math.hypot(p.x - r.x, p.z - r.z) : 99; q.ks = voda || d > 45 ? q.ks + dt : 0; if (q.t < 0 || q.ks > 6) { r.za = null; r.c = null; if (p && d < 30) { povedz(r, q.ks ? 'Počkám ťa pri domčekoch! 👋' : 'Idem sa pozrieť po záhrade. Zatiaľ! 👋'); r.stop = 1.6; } } else if (!voda && d > 3) { if ((r.pT = (r.pT || 0) - dt) < 0 && !r.P?.[0]?.[2] /* z mostíka sa cesta nehľadá, najprv ho prejde */ || !r.P?.length) { r.pT = .7; r.P = trasa(r.x, r.z, p.x, p.z) || [[p.x, p.z]]; } const c = r.P[0]; if (chod(r, c[0], c[1], clamp(d * 1.5, 4.5, 10.5), dt, c[2], r.P.length > 1 ? .7 : 2.7)) r.P.shift(); if (zasek(r, dt) && r.zas > 1) { r.zas = 0; r.vy = r.vy || 6.5; r.P = null; } } else r.s = 0; }
      else {
        const n = Math.floor((now + r.i * 11e3) / USEK), sm = sam(); if (r.sam !== sm) { r.sam = sm; r.c = null; r.n = -1; } if (!sm && r.n !== n) { r.n = n; r.c = null; }
        if (sm && r.i < 2 && dS(r) > 60) { const p = blizko(20, 28, -1); if (p) miesto(r, ...p); } if (!r.c) dalej(r); const c = r.c;
        if (r.P?.length) { const b = r.P[0]; if (chod(r, b[0], b[1], 5.2 + r.i * .3, dt, b[2], r.P.length > 1 ? .8 : .45)) r.P.shift(); if (zasek(r, dt)) { if (r.zas > 3) { r.P = []; if (c.a === 'lov' || c.a === 'pick') c.a = ''; } else { const u = r.r + (R() < .5 ? 1.5 : -1.5), x = r.x + Math.sin(u) * 2.4, z = r.z + Math.cos(u) * 2.4; if (!b[2] && volno(r.x, r.z, x, z)) r.P.unshift([x, z]); } } }
        else { r.s = 0; if (c.lx !== undefined) r.r = angLerp(r.r, Math.atan2(c.lx - r.x, c.lz - r.z), Math.min(1, dt * 7)); a = c.a === 'hop' ? '' : c.a; if (c.a === 'hop' && !r.vy && R() < dt * 1.3) r.vy = 6; if (a === 'lov') o.lov ||= { d: 4.6, p: 0 }; if (c.emo && !r.emoB) { r.emoB = 1; ukaz(r, c.emo, 0); } if (!r.povedal && t > recT && dS(r) < 13 && R() < dt * .5) { r.povedal = 1; povedz(r, any(RECI[c.k] || RECI.stoj)); } r.T -= dt; if (sm && r.T < 0) r.c = null; }
      }
      // kto prejde blízko, tomu zamáva; kto pri ňom tancuje alebo hrá, k tomu sa pridá
      if (!r.stop || r.stop <= 0) { if (!r.za && dS(r) < 5.5 && t - r.videl > 9e4) { r.videl = t; r.stop = 1.8; r.na = uid(); ukaz(r, '👋', 0); } r.stop = Math.max(0, r.stop || 0); if (r.s < .5) for (const id in j) { const q = id === uid() ? S.act : j[id].a, p = q && /^(tc:|tanec|hud)/.test(q) && kde(id); if (p && Math.hypot(p.x - r.x, p.z - r.z) < 9) { a = q === 'hud' ? 'tanec' : q; r.T = Math.max(r.T, 2); break; } } }
      if (r.predstav && (r.predstav -= dt) <= 0) { const q = r.rady.shift(); r.predstav = r.rady.length ? 3.6 : 0; if (dS(r) < 14) { r.stop = 4; r.na = uid(); povedz(r, q); } }
    }
    const gy = zem(r.x, r.z, r.y + .6); if (r.vy || r.y > gy + .5) { r.vy = Math.max(-18, r.vy - 19 * dt); r.y += r.vy * dt; if (r.y <= gy && r.vy < 0) { r.y = gy; r.vy = 0; } else a = 'jump'; } else r.y = lerp(r.y, gy, Math.min(1, dt * 14)); v = r.s;
    const d = dS(r); o.g.visible = d < 95; o.g.position.set(r.x, r.y, r.z); o.g.rotation.y = r.r; if (d < 75) o.update(dt, v < .3 ? 0 : v, a); r.a = a;
  };
  W.kolko = () => W.off || !X.verejna ? 0 : clamp(SPOLU - ludiaN, 0, 2);
  // prvý raz ešte pod načítacou obrazovkou, aby príchod robotíkov nesekol hru
  W.warm = () => { ludiaN = ludia(); if (doma()) { while (W.L.length < W.kolko()) postav(); bol = true; } };
  W.near = () => { for (const r of W.L) if (!r.bye && r.o.g.visible && dS(r) < 2.4 && Math.abs(r.y - S.y) < 2) return r; return null; };
  W.tick = (dt, t) => {
    const n = ludia(); if (n === ludiaN) ludiaT = 0; else if (!ludiaN || (ludiaT += dt) > (n > ludiaN ? 1.5 : 6)) { ludiaN = n; ludiaT = 0; } // krátky výpadok hráča nič nemení
    if (!doma()) { if (bol) for (const r of W.L) r.o.g.visible = false; bol = false; return; } if (!bol) { bol = true; for (const r of W.L) { const p = sam() && r.i < 2 && blizko(16, 24, 1); if (p && dS(r) > 26) miesto(r, ...p); } }
    const chcem = W.kolko(), su = W.L.filter(r => !r.bye); if (su.length < chcem && !S.nac && (dalsi -= dt) < 0) { dalsi = .6; postav(); } if (su.length > chcem) { const r = su.sort((a, b) => b.i - a.i)[0]; r.bye = 1.9; if (dS(r) < 40) povedz(r, '👋'); }
    pocuvaj(); for (const r of [...W.L]) krok(r, dt, t);
  };
  W.trasa = trasa; W.vypni = v => { W.off = v !== false; if (W.off) for (const r of [...W.L]) zmiz(r); };
  return W;
}
