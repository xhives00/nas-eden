// Úvodná scéna: kým sa hráč prihlasuje a vyberá server, päť zvieratiek na lúke tancuje, máva a občas im niekto prebehne popred nohy. Ťuknutie ich rozosmeje.
import { sfx, free, clamp } from './util.js'; import { Char, COLORS } from './chars.js'; import { Zver } from './jazda.js'; import { buildModel } from './models.js'; import { height } from './world.js';
const $ = s => document.querySelector(s), R = Math.random, any = a => a[Math.floor(R() * a.length)];
export const PARTIA = [['macka', '#f7c9a0', 'sal', 'santa'], ['zajko', '#ffb3c7', 'vianocny', 'skriatok'], ['macko', '#b98560', 'plast', 'cylinder'], ['liska', '#e8975a', 'sveter', 'vrtulka'], ['panda', '#fff6ec', 'sal', 'kuzel']].map(([animal, color, wear, hat]) => ({ animal, color, wear, hat, buddy: 'nic' }));
const KULISY = [['zamok', -7, -19, .35], ['stromcek', 6.5, -11, 0], ['domcek', 14, -17, -.4]], BEZCI = [['ovecka', 5.4], ['sliepka', 4.6], ['prasa', 5], ['kapybara', 3.4], ['koza', 5.8]], DOBA = 60000 / 122, FARBY = ['#ff8fb1', '#ffe066', '#8ed8ff', '#b5e8a0', '#c3a2ff'], Z0 = 6.9;
export function createIntro({ scene, cam, world, fx, low, track, wake }) {
  const W = { on: true }, L = [], K = [], Q = [], V = world.around(0, 13).concat(world.around(0, 5)).filter(n => Math.abs(n.x) < 7 && n.z > 4.5 && n.z < 20); for (const n of V) world.hide(n, true); let zver = null, dalsi = 5, kolo = 0, t0 = 0, hud = false, miesto = null, mT = 0, sy = 0, sd = 0; const gy = height(0, Z0);
  setTimeout(() => document.body.classList.add('hotovo'), 9000); // poistka, keby sa kreslenie nerozbehlo
  // postavičky a kulisy pribúdajú po jednej za snímku, aby sa úvodná animácia nezasekla
  PARTIA.forEach((k, i) => Q.push(() => { const c = new Char(k, '', !low); c.g.position.set((i - 2) * 1.9, height((i - 2) * 1.9, Z0), Z0); c.z = 0; scene.add(c.g); L.push(c); })); KULISY.forEach(([b, x, z, r]) => Q.push(() => { try { const m = buildModel(b), g = m.isObject3D ? m : m.g; g.position.set(x, height(x, z), z); g.rotation.y = r; scene.add(g); K.push(g); } catch { } }));
  // čo sa práve predvádza: spoločný tanec, vlna, radosť, mávanie
  const CISLA = [(c, i, f) => { c.emo = null; return 'tanec'; }, (c, i, f) => { const u = f * 3 - i * .28; c.sk0 = u > 0 && u < .55 ? Math.sin(u / .55 * Math.PI) : 0; return c.sk0 ? 'jump' : ''; }, (c, i) => { if (!c.emo) c.emo = { k: i % 2 ? '🎉' : '🥳', t: 1 }; return ''; }, () => 'tanec', (c, i) => { if (!c.emo) c.emo = { k: i % 3 === 1 ? '❤️' : '👋', t: 1.2 }; return ''; }];
  const tuk = c => { c.z = 1; c.bubble(any(['❤️', '😂', '🥳', '🎉', '👋'])); c.emo.t = 1.6; sfx.boing?.(.8); sfx.pop(); fx.hearts?.(c.g.position.x, 2.6, Z0, 5); fx.confetti(c.g.position.x, 2, Z0 + .6, 16, 5, FARBY, .3); };
  const klik = e => { if (e.target !== e.currentTarget && !e.target.matches('h1,h2,h1 *')) return; wake(); if (!hud) { hud = true; track('disko'); } let b = null, bd = 1e9; for (const c of L) { const p = c.g.position.clone(); p.y += 1.4; p.project(cam); const d = Math.hypot((p.x + 1) / 2 * innerWidth - e.clientX, (1 - p.y) / 2 * innerHeight - e.clientY); if (d < bd) { bd = d; b = c; } } if (b && bd < Math.max(90, innerHeight * .3)) tuk(b); };
  for (const q of ['#login', '#srv']) $(q).addEventListener('pointerdown', klik);
  // zvieratká sa zmestia do voľného miesta nad kartami a tlačidlom
  const volne = () => { let h = innerHeight; for (const q of ['#srv h2', '#login h1']) { const r = $(q).getBoundingClientRect(); if (r.height) h = Math.min(h, r.top); } return h; };
  W.tick = (dt, t) => {
    fx.tick(dt, 1); world.force = 'slnko'; world.update(dt, Date.now(), 0, 1, Z0, cam); Char.beat = t / DOBA;
    if (Q.length) { Q.shift()(); if (!Q.length) { t0 = t; document.body.classList.add('hotovo'); } }
    if (t0) { const T = (t - t0) / 1000, n = Math.floor(T / 5.2), f = T / 5.2 % 1, C = CISLA[n % CISLA.length]; if (n !== kolo) { kolo = n; for (const c of L) c.sk0 = 0; if (n % CISLA.length === 2) for (const c of L) fx.confetti(c.g.position.x, 3.2, Z0, low ? 8 : 16, 5.5, FARBY, .3); }
      L.forEach((c, i) => { const s = C(c, i, f); c.happy = 1; c.z = Math.max(0, c.z - dt * 1.5); const y = Math.max(c.sk0 || 0, Math.sin(Math.min(1, c.z) * Math.PI)); c.g.position.y = height(c.g.position.x, Z0) + y * 1.15; c.g.rotation.y = (i - 2) * -.12; c.update(dt, 0, c.z > 0 ? 'jump' : s); });
      // každú chvíľu niekto prebehne okolo
      if (!zver && (dalsi -= dt) < 0) { const [k, v] = BEZCI[kolo % BEZCI.length], s = R() < .5 ? 1 : -1; try { const z = new Zver(k, 0, 0, !low); z.g.position.set(-s * 13, 0, Z0 + 2.3); z.g.rotation.y = s * Math.PI / 2; scene.add(z.g); zver = { z, v, s, h: 0 }; } catch { } dalsi = 6; }
      if (zver) { const { z, v, s } = zver, p = z.g.position; p.x += s * v * dt; p.z = Z0 + 2.3 + Math.sin(p.x * .5) * .35; p.y = Math.max(0, height(p.x, p.z)); z.update(dt, v, {}); if ((zver.h -= dt) < 0) { zver.h = .3; fx.dust(p.x - s * .8, p.y + .1, p.z, 2, '#e8dcc4', .5, .8); } if (Math.abs(p.x) > 13.5) { scene.remove(z.g); z.dispose(); zver = null; } }
    }
    if ((mT -= dt) < 0) { mT = .4; miesto = volne(); }
    const tg = Math.tan(cam.fov * Math.PI / 360), H = innerHeight, vh = clamp(miesto * .93, H * .3, H), d = Math.max(5.3 / tg * H / vh / 2 * .98, 11.6 / 2 / tg / cam.aspect), px = H / (2 * d * tg), want = H / 2 - Math.min(miesto - 6, H * .72) + px * .1; if (!sd) { sd = d; sy = want; } sd += (d - sd) * Math.min(1, dt * 3); sy += (want - sy) * Math.min(1, dt * 3);
    const a = Math.sin(t / 5200) * .13; cam.position.set(Math.sin(a) * sd, gy + 2.4 + Math.sin(t / 3900) * .25, Z0 + Math.cos(a) * sd); cam.lookAt(0, gy, Z0); cam.setViewOffset(innerWidth, H, 0, sy, innerWidth, H);
  };
  W.stop = () => { if (!W.on) return; W.on = false; cam.clearViewOffset(); world.force = undefined; document.body.classList.add('hotovo'); for (const c of L) { scene.remove(c.g); c.dispose(); } for (const g of K) { scene.remove(g); free(g); } for (const n of V) world.hide(n, false); if (zver) { scene.remove(zver.z.g); zver.z.dispose(); } L.length = K.length = Q.length = 0; for (const q of ['#login', '#srv']) $(q).removeEventListener('pointerdown', klik); setTimeout(() => $('#start')?.remove(), 700); };
  W.partia = L; return W;
}
