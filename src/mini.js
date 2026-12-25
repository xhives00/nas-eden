import * as T from 'three';
import { mesh, label, free, rng, clamp, sfx } from './util.js';
import { ARENA } from './world.js';
import { arena } from './arena.js';
import { Char, ANIMALS, COLORS, HATS } from './chars.js';
import { body } from './body.js';
import { itemMesh } from './critters.js';
import { petModel, prop, dom } from './models.js';
import * as hradby from './hradby.js';
const X = ARENA, W = 15, D = 11; // polovica šírky a hĺbky arény
// Nová hra = záznam tu, jej pravidlá v step(), vzhľad v open() a draw().
const RING = new T.RingGeometry(.72, 1.02, 28).rotateX(-Math.PI / 2), RINGM = new T.MeshBasicMaterial({ color: '#ffc400', transparent: true, opacity: .85, depthWrite: false }); RING.userData.keep = true;
// dĺžku kola si vyberá zakladateľ (1 až 5 minút, bez voľby 2); secs v zozname platí len pre hry založené staršou otvorenou stránkou
export const MINUTY = [1, 2, 3, 4, 5], dlzka = m => Math.min(300, Math.max(30, +m.secs || GAMES[m.game]?.secs || 120)), kol = m => Math.max(4, Math.round(dlzka(m) / 11));
export const GAMES = {
  hradby: { n: 'Hruhrady', i: '🏰', team: true, secs: 210, d: 'Z tvojho hradu chodia škriatkovia búchať na bránu druhého tímu a z ich hradu na tvoju. Čaruj prútikom na škriatkov, na hrad aj na súperov: trafený súper sa na pár sekúnd omráči. Uhýbaj! Koláč uprostred privolá obra.' },
  varenie: { n: 'Kuchynský cirkus', i: '🍕', team: true, secs: 200, d: 'Nos suroviny do svojej pece v správnom poradí a hotové jedlo dones zákazníkovi. Vyhráva tím, ktorý nakŕmi viac hladošov.' },
  gulovacka: { n: 'Guľa do čiapky', i: '⛄', team: true, secs: 180, d: 'Hádž snehové gule na druhý tím. Trafený sa na chvíľu zmení na snehuliaka.' },
  darceky: { n: 'Santov splašený sane-expres', i: '🎁', team: true, secs: 200, d: 'Zo saní padajú darčeky. Dones do každého domčeka presne to, čo si želá v bublinke.' },
  snehuliak: { n: 'Snehuliak na pretek', i: '☃️', team: true, secs: 200, d: 'Nos na svoje miesto časti v správnom poradí: tri gule, mrkvu, klobúk a šál. Za hotového sú 3 body navyše.' },
  sliepky: { n: 'Kto pustil sliepky?!', i: '🐔', team: true, secs: 180, d: 'Sliepky pred tebou utekajú. Zažeň ich do ohrádky svojho tímu. Zlatá je za tri body.' },
  preteky: { n: 'Vaňa Grand Prix', i: '🛁', team: false, secs: 220, d: 'Preteky okolo jazierka na smiešnych vozidlách. Čím dlhšie kolo, tým viac okruhov. Raketa zrýchli, banán potkne.' },
  schovka: { n: 'Kde je ker?', i: '🙈', team: false, secs: 200, d: 'Keď stojíš, zmeníš sa na ker, sud či darček. Hľadač musí uhádnuť, čo dýcha. Nájdení mu pomáhajú. Keď sú nájdení všetci, hľadá niekto ďalší.' },
  hviezdy: { n: 'Hopsa hviezdička', i: '🌟', team: false, secs: 180, d: 'Z neba padajú hviezdy. Nazbieraj ich najviac. Dúhová je za tri a bodliak jednu zoberie.' },
  zemiak: { n: 'Horúci zemiak', i: '🥔', team: false, secs: 200, d: 'Kto má na hlave horúci zemiak, musí sa rýchlo niekoho dotknúť. Keď spraví puk, držiteľ stráca bod.' }
};
export const TEAM = [['Jahôdky', '#ff6b7f'], ['Čučoriedky', '#5b8def']];
const FOOD = ['🍅', '🧀', '🥬', '🍞', '🥚', '🍓'], DISH = [['🍕', '🍞', '🍅', '🧀'], ['🍔', '🍞', '🧀', '🥬'], ['🥗', '🥬', '🍅', '🥚'], ['🍰', '🥚', '🍞', '🍓'], ['🥪', '🍞', '🥚', '🥬'], ['🍝', '🥚', '🍅', '🧀']];
const GIFT = ['🧸', '🚂', '🪀', '🎨'], SNOW = ['❄️', '❄️', '❄️', '🥕', '🎩', '🧣'], HX = i => X - 12 + i * 4.8, LAPS = 20;
const OV = t => [X + (t ? 9 : -9), 0], ST = t => [X + (t ? 9 : -9), -7.2];
export const startPos = (m, uid) => { if (m.players[uid]?.ref) return [X, 7]; const ids = Object.keys(m.players).sort(), i = ids.indexOf(uid), t = m.players[uid]?.team; if (m.game === 'hradby') return hradby.start(m, uid, i, t); if (m.game === 'preteky') return [X + (i % 2) * 1.6 - 9.6 + Math.floor(i / 2) * .1, 2 - Math.floor(i / 2) * 1.2 + 1]; if (GAMES[m.game].team) return [X + (t ? 8 : -8) + (i % 2) * 1.8 - .9, 5 - (i % 3) * 1.4]; const a = i * 6.283 / ids.length; return [X + Math.cos(a) * 6, Math.sin(a) * 5]; };
export const inside = (x, z, g) => { if (g === 'hradby') return hradby.drzSa(x, z); if (g === 'preteky') { const dx = (x - X) / 6.6, dz = z / 3.6, d = Math.hypot(dx, dz); if (d < 1) { const k = 1 / (d || 1); x = X + (dx || .01) * k * 6.6; z = dz * k * 3.6; } } return [clamp(x, X - W + 1, X + W - 1), clamp(z, -D + 1.6, D - 1)]; };

export class Mini {
  constructor(scene, net, me) { this.scene = scene; this.net = net; this.me = me; this.g = null; this.bots = {}; this.objs = new Map(); this.seen = new Set(); }
  // ---------- scéna (každý hráč) ----------
  open(m) {
    this.close(); this.id = m.id; const snow = ['gulovacka', 'darceky', 'snehuliak'].includes(m.game), g = this.g = new T.Group(); g.position.x = X; this.scene.add(g);
    const ar = this.ar = arena(m.game, this.world); g.add(ar); const b = [];
    if (m.game === 'gulovacka') for (const [x, z] of [[-4, -4], [4, 4], [-4, 4], [4, -4], [0, 0]]) b.push(['S', '#ffffff', x, .35, z, 1.25, .95, .75], ['S', '#f1f7ff', x + .8, .25, z + .2, .8, .7, .65], ['S', '#e9f2fd', x - .8, .2, z - .1, .75, .6, .6]);
    if (b.length) g.add(mesh(b));
    const put = (k, x, z, sc = 1, y = 0) => { const [o, smoke] = dom(k); o.position.set(x, y, z); o.scale.setScalar(sc); g.add(o); return o; };
    if (m.game === 'varenie') for (const t of [0, 1]) { put('pec' + t, t ? 9 : -9, 0, 1.05); put('stan' + t, t ? 9 : -9, -7.8); }
    if (m.game === 'snehuliak') for (const t of [0, 1]) { const ox = t ? 9 : -9; g.add(mesh([['c', TEAM[t][1], ox, .03, 0, 2.3, .08, 2.3], ['c', '#fff', ox, .05, 0, 1.9, .09, 1.9]], false)); }
    if (m.game === 'sliepky') for (const t of [0, 1]) { const s = t ? 1 : -1, q = [['b', TEAM[t][1], s * 12.4, .02, 0, 3.6, .1, 8]]; for (let z = -4; z <= 4; z += 1) q.push(['c', '#e3bd8b', s * 14, .5, z, .1, 1, .1]); for (const z of [-4, 4]) for (let x = 10.6; x < 14.2; x += .9) q.push(['c', '#e3bd8b', s * x, .5, z, .1, 1, .1]); g.add(mesh(q, false)); }
    if (m.game === 'darceky') { for (let i = 0; i < 6; i++) put('maly' + i % 3, HX(i) - X, -9.6, 1.05); this.sleigh = put('sane', 0, 0); }
    if (m.game === 'preteky') { const q = [['c', '#a5dd82', 0, .06, 0, 6.2, .14, 3.2], ['c', '#7fd3ec', 0, .1, 0, 4.6, .14, 2.1]]; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283; q.push(['s', i % 2 ? '#fff' : '#ff6b7f', Math.cos(a) * 6.2, .2, Math.sin(a) * 3.2, .36, .32, .36]); } for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) q.push(['b', (i + k) % 2 ? '#fff' : '#3a3040', -13.6 + i * .9, .02, .4 + k * .8, .9, .08, .8]); g.add(mesh(q)); put('v3', 0, 0, 1.15, -.15); }
    if (m.game === 'schovka') { const R = rng(Math.floor(m.start / 1000)); for (let i = 0; i < 34; i++) { const o = prop(i); o.position.set((R() - .5) * 26, 0, (R() - .5) * 17); o.rotation.y = R() * 6; g.add(o); } }
    if (m.game === 'hradby') hradby.open(this, g, m);
    this.line = []; this.warm = m.game === 'varenie' ? ANIMALS.filter((a, i) => i % 2 === 0) : [];
  }
  mier(m, S) { return hradby.mier(this, m, S, this.me); }
  close() { hradby.close(this); this.lu = this.hb = this.w = this.wait = this.sleigh = null; if (this.g) { if (this.ar) { const f = this.ar.userData.floor.material; f.map.dispose(); f.dispose(); this.ar = null; } free(this.g); this.scene.remove(this.g); this.g = null; } for (const [, o] of this.objs) { free(o); this.scene.remove(o); } this.objs.clear(); for (const k in this.bots) this.bots[k].dispose(); this.bots = {}; for (const c of this.line || []) c?.c.dispose(); this.line = []; this.seen.clear(); this.id = null; }
  obj(k, make) { let o = this.objs.get(k); if (!o) { o = make(); this.objs.set(k, o); this.scene.add(o); } o.keep = true; return o; }
  // čo má hráč práve hľadať (want) a kam to odniesť (to); používa to šípka v aréne
  goal(m, id) {
    const s = m.sim || {}, p = m.players[id], t = p?.team, c = s.carry?.[id]; if (!p || p.ref) return {};
    if (m.game === 'varenie') { const k = s.kit?.[t]; if (!k) return {}; const d = DISH[k.q[0]], need = k.bake || k.out || k.go ? null : d[1 + (k.in || 0)]; return c ? DISH.some(q => q[0] === c) ? { to: [ST(t)] } : c === need ? { to: [OV(t)] } : { bad: 1 } : k.out ? { to: [OV(t)] } : { want: need }; }
    if (m.game === 'snehuliak') { const need = SNOW[Math.floor(s.kit?.[t]?.in || 0)]; return c ? c === need ? { to: [OV(t)] } : { bad: 1 } : { want: need }; }
    if (m.game === 'darceky') return c ? { to: (s.hs || []).flatMap((q, i) => GIFT[q] === c ? [[HX(i), -8]] : []) } : {};
    if (m.game === 'sliepky') return { to: [[X + (t ? 12.4 : -12.4), 0]] };
    return {};
  }
  // vykreslenie stavu; pos(uid) vracia Char hráča
  draw(m, dt, charOf) {
    if (this.warm?.length && m.start > this.net.now()) { const a = this.warm.pop(); body(a.id, COLORS[a.nat], 'nic'); } // zákazníkov priprav už počas odpočítavania
    const s = m.sim || {}, now = this.net.now(), t = now / 1000 % 10000; this.ar?.userData.anim(t); for (const o of this.objs.values()) o.keep = false; for (const id in this.bots) if (!m.players[id]) { this.bots[id].dispose(); delete this.bots[id]; }
    for (const id in s.bots || {}) { const b = s.bots[id], p = m.players[id]; if (!p) continue; let c = this.bots[id]; if (!c) { c = this.bots[id] = new Char(p.look); c.setName(p.name, GAMES[m.game].team ? TEAM[p.team][1] : null); c.g.position.set(b.x, 0, b.z); this.scene.add(c.g); } c.ride(m.game === 'preteky' ? 'veh:' + Object.keys(m.players).sort().indexOf(id) % 5 : m.game === 'schovka' && !s.seek?.[id] ? 'prop:' + (+id.slice(3) + 1) : ''); const o = c.g.position, dx = b.x - o.x, dz = b.z - o.z, d = Math.hypot(dx, dz); o.x += dx * Math.min(1, dt * 7); o.z += dz * Math.min(1, dt * 7); if (d > .08) c.g.rotation.y = Math.atan2(dx, dz); c.update(dt, d > .08 ? 5 : 0, (s.frz?.[id] || 0) > now ? (m.game === 'gulovacka' ? 'frz' : m.game === 'hradby' ? 'omr' : 'slip') : ''); }
    const ch = id => this.bots[id] || charOf(id), emo = (e, h = 1.1) => () => { const o = itemMesh(e); if (!o) return label(e, { bg: null, size: 90, h, pad: 10 }); o.scale.setScalar(h * 1.05); return o; }; const spin = (o, k = 1) => { if (o.isMesh) o.rotation.y = Math.sin(t * 1.4 + o.id) * .6 * k; return o; };
    const gl = this.goal(m, this.me), ring = () => { const o = new T.Mesh(RING, RINGM); return o; }; for (const [i, [x, z]] of (gl.to || []).entries()) this.obj('to' + i, () => { const o = mesh([['k', '#ffd02e', 0, 0, 0, .55, .8, .55, Math.PI], ['c', '#ffd02e', 0, .75, 0, .22, .8, .22]]); return o; }).position.set(x, 3.4 + Math.abs(Math.sin(t * 4)) * .7 + (m.game === 'darceky' ? 1.9 : m.game === 'varenie' ? 1.4 : 0), z); if (gl.want) for (const f of Object.values(s.food || {})) if (f.e === gl.want && now > (f.t || 0)) { const o = this.obj('q' + f.i, ring); o.position.set(f.x, .06, f.z); o.scale.setScalar(1 + Math.sin(t * 5) * .12); }
    if (m.game === 'varenie') {
      for (const f of Object.values(s.food || {})) { const o = spin(this.obj('f' + f.i, emo(f.e, 1.3))); o.position.set(f.x, .8 + Math.sin(t * 3 + f.x) * .12, f.z); }
      for (const T0 of [0, 1]) {
        const k = s.kit?.[T0]; if (!k) continue; const [ox, oz] = OV(T0), dish = DISH[k.q[0]], n = k.in || 0;
        const txt = k.out ? 'Hotovo! ' + dish[0] : k.bake ? 'Pečie sa ' + Math.max(0, Math.ceil((k.bake - now) / 1000)) : dish.slice(1).map((e, i) => i < n ? '✅' : i === n ? '👉' + e : e).join(' '); this.obj('o' + T0 + txt, () => label(txt, { size: 54, h: 1.15 })).position.set(ox, 3.7, oz);
        for (let i = 0; i < 3; i++) { const key = k.n + i, kk = T0 * 3 + i; let c = this.line[kk]; if (!c || c.key !== key) { c?.c.dispose(); const R = rng(key * 31 + T0 * 7 + 5), pick = a => a[Math.floor(R() * a.length)]; const an = ANIMALS[(key + T0 * 3) % 7 * 2], h = new Char({ animal: an.id, color: COLORS[an.nat], hat: pick(HATS).id, buddy: 'nic', wear: 'nic' }); h.happy = 1; this.scene.add(h.g); h.g.position.set(ox + (T0 ? 1 : -1) * (i * 2.2 + 1.4), 0, -9.3); c = this.line[kk] = { c: h, key }; } const tx = ox + (T0 ? 1 : -1) * i * 2; c.c.g.position.x += (tx - c.c.g.position.x) * Math.min(1, dt * 4); c.c.update(dt, 0); this.obj('b' + T0 + i + DISH[k.q[i]][0], () => label(DISH[k.q[i]][0], { size: 70, h: i ? 1 : 1.6 })).position.set(c.c.g.position.x, i ? 3 : 3.5, -9.2); }
      }
    }
    for (const id in s.carry || {}) { const c = ch(id); if (c) this.obj('c' + id + s.carry[id], emo(s.carry[id], 1.4)).position.set(c.g.position.x, 3.9, c.g.position.z); }
    if (m.game !== 'varenie') for (const f of Object.values(s.food || {})) { const o = spin(this.obj('f' + f.i, emo(f.e, 1.4))), a = clamp(((f.t || 0) - now) / 900, 0, 1); o.position.set(f.x, .8 + a * a * 6 + Math.sin(t * 3 + f.x) * .1, f.z); }
    if (m.game === 'darceky') { if (this.sleigh) { const u = (now - m.start) / 9000 % 2, d = u < 1; this.sleigh.position.set((d ? u : 2 - u) * 34 - 17, 7 + Math.sin(t * 2) * .4, -1); this.sleigh.scale.x = d ? 1 : -1; } for (let i = 0; i < 6; i++) if (s.hs) this.obj('h' + i + s.hs[i], () => label(GIFT[s.hs[i]], { size: 70, h: 1.7 })).position.set(HX(i), 4.3, -8.8); }
    if (m.game === 'snehuliak') for (const q of [0, 1]) { const n = Math.ceil(s.kit?.[q]?.in || 0), [ox] = OV(q); if (n) this.obj('w' + q + n, () => dom('sn' + n)[0]).position.set(ox, 0, 0); const txt = SNOW.map((e, i) => i < n ? '✅' : i === n ? '👉' + e : e).join(''); this.obj('o' + q + n, () => label(txt, { size: 50, h: 1 })).position.set(ox, 5.6, -.5); }
    if (m.game === 'sliepky') for (const h of Object.values(s.hens || {})) { const o = this.obj('n' + h.i, () => { const p = petModel('sliepka', h.v, h.i); p.position.set(h.x, 0, h.z); return p; }), dx = h.x - o.position.x, dz = h.z - o.position.z, d = Math.hypot(dx, dz), k = Math.min(1, dt * 7); o.position.x += dx * k; o.position.z += dz * k; o.position.y = d > .1 ? Math.abs(Math.sin(t * 16 + h.i)) * .25 : 0; if (d > .06) o.rotation.y = Math.atan2(dx, dz); }
    if (m.game === 'preteky') for (const b of Object.values(s.rok || {})) this.obj('r' + b.i, emo('🚀', 1.3)).position.set(b.x, .9 + Math.sin(t * 4) * .15, b.z);
    for (const b of Object.values(s.ban || {})) this.obj('j' + b.i, emo('🍌', 1.2)).position.set(b.x, .5, b.z);
    if (m.game === 'hviezdy') for (const f of Object.values(s.stars || {})) { const o = spin(this.obj('s' + f.i, emo({ 1: '⭐', 3: '🌈', '-1': '🌵' }[f.v], 1.6))), a = clamp((f.t - now) / 1200, 0, 1); o.position.set(f.x, .9 + a * 13 + Math.sin(t * 4 + f.x) * .1, f.z); }
    if (m.game === 'zemiak' && s.pot) { const c = ch(s.pot); if (c) { const u = clamp((s.boom - now) / 1000, 0, 9), o = this.obj('p', emo('🥔💨', 1.3)); const k = 1 + Math.sin(t * (u < 4 ? 28 : 10)) * .12; o.scale.setScalar(1.4 * k); o.position.set(c.g.position.x, 3.6, c.g.position.z); } }
    if (m.game === 'hradby') hradby.draw(this, m, s, dt, ch, now);
    if (m.game === 'gulovacka') for (const b of Object.values(s.balls || {})) { const u = (now - b.t) / 1000; if (u < 0 || u > 1) continue; const o = this.obj('g' + b.i, () => mesh([['s', '#fff', 0, 0, 0, .28]])); o.position.set(b.x + Math.sin(b.r) * 15 * u, 1.2 + Math.sin(u * Math.PI) * .9 - u * .7, b.z + Math.cos(b.r) * 15 * u); }
    for (const [k, o] of this.objs) if (!o.keep) { free(o); this.scene.remove(o); this.objs.delete(k); }
    if (s.fx && s.fx !== this.fx) { this.fx = s.fx; const e = s.fx.split(':')[1]; (sfx[e] || sfx.pop)(); }
  }
  // ---------- pravidlá (počíta len zakladateľ hry) ----------
  init(m) {
    const s = { score: {}, bots: {}, n: 1, fx: '' }, now = this.net.now(); const keys = GAMES[m.game].team ? [0, 1] : Object.keys(m.players).filter(k => !m.players[k].ref); s.frz = {}; s.ban = {}; keys.forEach(k => s.score['k' + k] = m.game === 'zemiak' ? 5 : 0);
    for (const id in m.players) if (m.players[id].bot) { const [x, z] = startPos(m, id); s.bots[id] = { x, z }; }
    if (m.game === 'varenie') { s.food = {}; s.carry = {}; s.kit = {}; for (const t of [0, 1]) s.kit[t] = { q: [0, 1, 2].map(() => Math.floor(Math.random() * DISH.length)), n: 1, in: 0 }; }
    if (m.game === 'hviezdy') s.stars = {}; if (m.game === 'gulovacka') { s.balls = {}; s.cd = {}; } if (m.game === 'zemiak') { const ids = keys; s.pot = ids[Math.floor(Math.random() * ids.length)]; s.boom = now + 3500 + 12000 + Math.random() * 8000; s.imm = now + 4500; }
    if (m.game === 'darceky') { s.food = {}; s.carry = {}; s.hs = [0, 1, 2, 3, 4, 5].map(() => Math.floor(Math.random() * 4)); } if (m.game === 'snehuliak') { s.food = {}; s.carry = {}; s.kit = { 0: { in: 0 }, 1: { in: 0 } }; }
    if (m.game === 'sliepky') { s.hens = {}; const n = Math.max(7, keys.length * 0 + Object.keys(m.players).length + 3); for (let i = 0; i < n; i++) this.hen(s); } if (m.game === 'preteky') { s.rok = {}; s.bst = {}; } if (m.game === 'schovka') { const h = keys.filter(k => !m.players[k].bot); s.seek = { [h[Math.floor(Math.random() * h.length)]]: true }; s.eye = m.start + 12000; s.done = { ...s.seek }; s.rd = 1; }
    if (m.game === 'hradby') hradby.init(this, s, m.start); this.next = 0; this.ang = {}; this.pt = now; return s;
  }
  // prevzatie rozohranej hry od iného telefónu (databáza prázdne zoznamy neukladá, preto sa dopĺňajú)
  adopt(m) {
    const s = structuredClone(m.sim || {}); for (const k of ['score', 'bots', 'frz', 'ban', 'food', 'carry', 'stars', 'balls', 'cd', 'hens', 'rok', 'bst', 'seek']) s[k] ??= {}; s.n = (s.n || 1) + 50; if (s.kit) for (const t of [0, 1]) s.kit[t].in ??= 0;
    for (const k in this.shots || {}) this.seen.add(k); this.next = 0; this.ang = {}; this.wait = { 0: 0, 1: 0 }; this.lu = this.w = this.hb = null; if (m.game === 'hradby') hradby.adopt(this, s); return s;
  }
  hen(s) { const i = s.n++, h = { i, v: Math.random() < .14 ? 1 : 0, x: +(X + (Math.random() - .5) * 10).toFixed(1), z: +((Math.random() - .5) * 14).toFixed(1) }; s.hens['h' + i] = h; }
  // P: {uid:[x,z]} polohy živých hráčov. Vracia víťaza, keď je koniec.
  step(m, s, P, dt) {
    const now = this.net.now(), pos = { ...P }; if (now < m.start) return null; for (const id in s.bots) if (!m.players[id]) delete s.bots[id]; for (const id in s.bots) pos[id] = [s.bots[id].x, s.bots[id].z];
    const ids = Object.keys(m.players).filter(i => pos[i] && !m.players[i].ref).map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), fx = e => s.fx = (s.n++) + ':' + e, rx = () => X + (Math.random() - .5) * 26, rz = (a = -5.5, b = 9.5) => a + Math.random() * (b - a), go = {}, slip = id => (s.frz[id] || 0) > now, near = (p, L) => L.reduce((b, f) => { const d = dist(p, [f.x, f.z]); return !b || d < b[0] ? [d, f] : b; }, null)?.[1];
    if (!GAMES[m.game].team) for (const id of ids) s.score['k' + id] ??= m.game === 'zemiak' ? 3 : 0; for (const id in s.carry || {}) if (!ids.includes(id)) delete s.carry[id];
    for (const k in this.shots || {}) { const b = this.shots[k]; if (b.k === 'rain' && !this.seen.has(k)) { this.seen.add(k); if (m.players[b.id]?.ref) { s.rain = now + 6000; fx('splat'); } } if (b.k === 'drop' && !this.seen.has(k)) { this.seen.add(k); if (s.carry?.[b.id]) { const i = s.n++; s.food['f' + i] = { i, e: s.carry[b.id], x: b.x, z: b.z, t: now + 1400 }; if (DISH.some(q => q[0] === s.carry[b.id])) delete s.food['f' + i]; delete s.carry[b.id]; fx('pop'); } } if (b.k !== 'ban' || this.seen.has(k)) continue; this.seen.add(k); if (m.players[b.id]?.ref) { const i = s.n++; s.ban['j' + i] = { i, x: b.x, z: b.z, t: now + 500 }; fx('pop'); const L = Object.keys(s.ban); if (L.length > 6) delete s.ban[L[0]]; } }
    for (const k in s.ban) for (const id of ids) if (now > s.ban[k].t && !slip(id) && dist(pos[id], [s.ban[k].x, s.ban[k].z]) < 1) { s.frz[id] = now + 1500; delete s.ban[k]; fx('splat'); break; }
    if (m.game === 'varenie') {
      const need = t => { const k = s.kit[t]; return k.bake || k.out ? null : DISH[k.q[0]][1 + k.in]; };
      if (now > this.next && Object.keys(s.food).length < 13) { this.next = now + 2600 / Math.max(4, ids.length); const L = Object.values(s.food).map(f => f.e), want = [need(0), need(1)].filter(e => e && L.filter(q => q === e).length < 2), e = want.length ? want[Math.floor(Math.random() * want.length)] : FOOD[Math.floor(Math.random() * 6)], i = s.n++; let x = rx(), z = rz(-5, 9); if (Math.abs(Math.abs(x - X) - 9) < 2.4 && Math.abs(z) < 2.6) z = 5; s.food['f' + i] = { i, e, x: +x.toFixed(1), z: +z.toFixed(1) }; }
      for (const id in s.carry) if (!ids.includes(id)) delete s.carry[id];
      for (const t of [0, 1]) { const k = s.kit[t]; if (k.go && !ids.some(i => m.players[i].team === t && s.carry[i] === DISH[k.q[0]][0])) { k.go = false; k.out = true; } if (k.bake && now > k.bake) { delete k.bake; k.out = true; fx('win'); } }
      for (const id of ids) {
        const p = pos[id], t = m.players[id].team, k = s.kit[t], c = s.carry[id], dish = DISH[k.q[0]];
        if (!c) { if (k.out && dist(p, OV(t)) < 2.6) { s.carry[id] = dish[0]; k.out = false; k.go = true; fx('pop'); } else for (const f in s.food) if (now > (s.food[f].t || 0) && dist(p, [s.food[f].x, s.food[f].z]) < 1.2) { s.carry[id] = s.food[f].e; delete s.food[f]; fx('pop'); break; } }
        else if (DISH.some(q => q[0] === c)) { if (dist(p, ST(t)) < 2.4) { delete s.carry[id]; s.score['k' + t]++; k.q = [k.q[1], k.q[2], Math.floor(Math.random() * DISH.length)]; k.n++; k.in = 0; delete k.go; fx('magic'); } }
        else if (k.out && dist(p, OV(t)) < 2.6) { s.carry[id] = dish[0]; k.out = false; k.go = true; fx('pop'); }
        else if (!k.go && dist(p, OV(t)) < 2.6) { if (c === need(t)) { delete s.carry[id]; k.in++; fx('hammer'); if (k.in === 3) k.bake = now + 4000; } else if (!k.bake && !k.out) { delete s.carry[id]; fx('no'); } }
        if (s.bots[id]) { const n = need(t); const cc = s.carry[id]; go[id] = cc ? DISH.some(q => q[0] === cc) ? ST(t) : cc === n || k.go ? OV(t) : OV(t) : k.out ? OV(t) : (f => f ? [f.x, f.z] : [X + (t ? 6 : -6), 4])(near(p, Object.values(s.food).filter(f => f.e === n))); }
      }
    }
    if (m.game === 'darceky' || m.game === 'snehuliak') { // nosenie vecí na správne miesto
      const gift = m.game === 'darceky', need = t => SNOW[s.kit[t].in], wants = gift ? s.hs.map(q => GIFT[q]) : [need(0), need(1)].filter(Boolean), FL = Object.values(s.food);
      if (now > this.next && FL.length < 9 + ids.length) { this.next = now + 2800 / Math.max(4, ids.length); const L = FL.map(f => f.e), w = wants.filter(e => L.filter(q => q === e).length < 2), all = gift ? GIFT : SNOW, e = w.length && Math.random() < .75 ? w[Math.floor(Math.random() * w.length)] : all[Math.floor(Math.random() * all.length)], i = s.n++; const u = (now - m.start) / 9000 % 2; let x = gift ? X + clamp((u < 1 ? u : 2 - u) * 34 - 17, -13, 13) : rx(), z = gift ? rz(-4.5, 9) : rz(-8, 9); if (!gift && Math.abs(Math.abs(x - X) - 9) < 3 && Math.abs(z) < 3) z = 6; s.food['f' + i] = { i, e, x: +x.toFixed(1), z: +z.toFixed(1), t: now + 900 }; }
      for (const id of ids) { if (slip(id)) continue; const p = pos[id], t = m.players[id].team, c = s.carry[id]; if (!c) { for (const f in s.food) if (now > s.food[f].t && dist(p, [s.food[f].x, s.food[f].z]) < 1.2) { s.carry[id] = s.food[f].e; delete s.food[f]; fx('pop'); break; } }
        else if (gift) { for (let i = 0; i < 6; i++) if (GIFT[s.hs[i]] === c && dist(p, [HX(i), -7.8]) < 2) { delete s.carry[id]; s.score['k' + t]++; s.hs[i] = (s.hs[i] + 1 + Math.floor(Math.random() * 3)) % 4; fx('magic'); break; } }
        else if (dist(p, OV(t)) < 2.6) { const k = s.kit[t]; if (this.wait?.[t] > now) continue; delete s.carry[id]; if (c === need(t)) { k.in++; s.score['k' + t]++; fx('hammer'); if (k.in >= 6) { s.score['k' + t] += 3; fx('win'); k.in = 5.99; (this.wait ??= {})[t] = now + 2500; } } else fx('no'); }
        if (s.bots[id]) { const cc = s.carry[id]; if (cc) { if (gift) { const i = s.hs.findIndex(q => GIFT[q] === cc); go[id] = i < 0 ? [HX(2), -7.8] : [HX(i), -7.8]; } else go[id] = OV(t); } else { const f = near(p, Object.values(s.food).filter(f => gift ? wants.includes(f.e) : f.e === need(t))); if (f) go[id] = [f.x, f.z]; } } }
      if (!gift) for (const t of [0, 1]) if (s.kit[t].in === 5.99 && now > this.wait[t]) s.kit[t].in = 0;
    }
    if (m.game === 'sliepky') {
      const pen = t => [X + (t ? 12.4 : -12.4), 0];
      for (const k in s.hens) { const h = s.hens[k], q = near([h.x, h.z], ids.map(i => ({ x: pos[i][0], z: pos[i][1] }))), d = q ? dist([h.x, h.z], [q.x, q.z]) : 99, W0 = this.w ??= {}; let a, v; if (d < 3.6) { a = Math.atan2(h.x - q.x, h.z - q.z) + Math.sin(now / 300 + h.i) * .35; v = 4.6; } else { const w = W0[k] ??= { a: Math.random() * 6 }; if (Math.random() < dt * .6) w.a = Math.random() * 6.28; a = w.a; v = Math.sin(now / 900 + h.i) > .2 ? 1 : 0; }
        let x = h.x + Math.sin(a) * v * dt, z = h.z + Math.cos(a) * v * dt; if (Math.abs(x - X) > 13.4 || Math.abs(z) > 9) { x = clamp(x, X - 13.4, X + 13.4); z = clamp(z, -9, 9); if (d < 3) { x += (X - x) * dt * 1.6; z -= z * dt * 1.6; } } h.x = +x.toFixed(3); h.z = +z.toFixed(3); if (Math.abs(h.x - X) > 11 && Math.abs(h.z) < 3.7) { s.score['k' + (h.x > X ? 1 : 0)] += h.v ? 3 : 1; fx(h.v ? 'magic' : 'pop'); delete s.hens[k]; this.hen(s); } }
      for (const id in s.bots) { const p = pos[id], e = pen(m.players[id].team), f = near(p, Object.values(s.hens)); if (f) { const dx = f.x - e[0], dz = f.z - e[1], d = Math.hypot(dx, dz) || 1, beh = [f.x + dx / d * 1.8, f.z + dz / d * 1.8]; go[id] = dist(p, beh) < 1 ? [f.x, f.z] : beh; } }
    }
    if (m.game === 'preteky') {
      if (now > this.next) { this.next = now + 2600; const a = Math.random() * 6.28, k = 1.18 + Math.random() * .5, i = s.n++, o = { i, x: +(X + Math.cos(a) * 7.6 * k).toFixed(1), z: +(Math.sin(a) * 4.6 * k).toFixed(1), t: now + 400 }; if (Math.random() < .5) { s.rok['r' + i] = o; const L = Object.keys(s.rok); if (L.length > 4) delete s.rok[L[0]]; } else { s.ban['j' + i] = o; const L = Object.keys(s.ban); if (L.length > 6) delete s.ban[L[0]]; } }
      for (const id of ids) { const p = pos[id], a = Math.atan2(p[1] / 5.5, (p[0] - X) / 9), g = this.ang[id] ??= { a, s: (s.score['k' + id] || 0) * 6.2832 }; let d = a - g.a; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; g.a = a; g.s += d; const l = Math.max(0, Math.floor(g.s / 6.2832)); if (l > s.score['k' + id]) { s.score['k' + id] = l; fx('pop'); if (l >= kol(m)) return this.win(m, s); } for (const k in s.rok) if (now > s.rok[k].t && dist(p, [s.rok[k].x, s.rok[k].z]) < 1.5) { s.bst[id] = now + 2200; delete s.rok[k]; fx('jump'); }
        if (s.bots[id]) { const r = a + .5, k = 1.25 + (+id.slice(3) % 3) * .15; go[id] = [X + Math.cos(r) * 8 * k, Math.sin(r) * 5 * k]; } }
    }
    if (m.game === 'schovka') {
      let hid = ids.filter(i => !s.seek[i]); if (hid.length > 1 && !ids.some(i => s.seek[i])) { const L = hid.filter(i => !s.bots[i]); s.seek[(L.length ? L : hid)[0]] = true; hid = ids.filter(i => !s.seek[i]); } if (now > s.eye) { for (const k in this.shots || {}) { const b = this.shots[k]; if (b.k !== 'cat' || this.seen.has(k)) continue; this.seen.add(k); if (!s.seek[b.id]) continue; const f = hid.find(i => dist(pos[i], [b.x, b.z]) < 1.9); if (f) { s.seek[f] = true; s.score['k' + b.id] += 5; fx('magic'); } else fx('no'); } if (now > this.next) { this.next = now + 4000; hid.forEach(i => s.score['k' + i]++); } if (!hid.length) { if (m.start + dlzka(m) * 1000 - now < 40000) return this.win(m, s); const H = ids.filter(i => !s.bots[i]); let L = H.filter(i => !s.done?.[i]); if (!L.length) { s.done = {}; L = H; } const q = L[Math.floor(Math.random() * L.length)]; if (!q) return this.win(m, s); (s.done ??= {})[q] = true; s.seek = { [q]: true }; s.eye = now + 10000; s.rd = (s.rd || 1) + 1; this.hb = null; fx('win'); } }
      else for (const id in s.bots) go[id] = this.hb?.[id] ?? ((this.hb ??= {})[id] = [rx(), rz(-7, 8)]);
    }
    if (m.game === 'hviezdy') {
      if (now > this.next) { this.next = now + 520; const i = s.n++, q = Math.random(); s.stars['s' + i] = { i, v: q < .1 ? 3 : q < .27 ? -1 : 1, x: +rx().toFixed(1), z: +rz(-8, 9).toFixed(1), t: now + 1200 }; }
      for (const f in s.stars) { const o = s.stars[f]; if (now < o.t) continue; if (now > o.t + 7000) { delete s.stars[f]; continue; } const id = ids.reduce((b, i) => dist(pos[i], [o.x, o.z]) < (b ? dist(pos[b], [o.x, o.z]) : 1.3) ? i : b, null); if (id) { s.score['k' + id] = Math.max(0, s.score['k' + id] + o.v); fx(o.v < 0 ? 'no' : o.v > 1 ? 'magic' : 'pop'); delete s.stars[f]; } }
      for (const id in s.bots) { const f = near(pos[id], Object.values(s.stars).filter(o => o.v > 0)); if (f) go[id] = [f.x, f.z]; }
    }
    if (m.game === 'zemiak') {
      if (!pos[s.pot]) s.pot = ids[0]; if (now > s.imm) for (const id of ids) if (id !== s.pot && dist(pos[id], pos[s.pot]) < 1.7) { s.pot = id; s.imm = now + 1300; fx('hammer'); break; }
      if (now > s.boom) { s.score['k' + s.pot]--; fx('splat'); s.last = s.pot; s.boom = now + 10000 + Math.random() * 9000; const o = ids.filter(i => i !== s.pot); s.pot = o[Math.floor(Math.random() * o.length)] || s.pot; s.imm = now + 1500; if (Object.values(s.score).some(v => v <= 0)) return this.win(m, s); }
      for (const id in s.bots) { const p = pos[id]; if (id === s.pot) { const o = near(p, ids.filter(i => i !== id).map(i => ({ x: pos[i][0], z: pos[i][1] }))); if (o) go[id] = [o.x, o.z]; } else { const q = pos[s.pot]; if (dist(p, q) < 7) { const a = Math.atan2(p[1] - q[1], p[0] - q[0]) + .5; go[id] = [p[0] + Math.cos(a) * 4 - (p[0] - X) * .25, p[1] + Math.sin(a) * 4 - p[1] * .3]; } } }
    }
    if (m.game === 'gulovacka') {
      const shoot = (id, x, z, r, t) => { if ((s.cd[id] || 0) > now || (s.frz[id] || 0) > now) return; s.cd[id] = now + 550; const i = s.n++; s.balls['b' + i] = { i, id, x: +x.toFixed(2), z: +z.toFixed(2), r: +r.toFixed(3), t }; };
      for (const k in this.shots || {}) { const b = this.shots[k]; if (b.k !== 'ban' && !this.seen.has(k)) { this.seen.add(k); if (m.players[b.id] && !m.players[b.id].ref) shoot(b.id, b.x, b.z, b.r, now); } }
      for (const id in s.bots) { const p = pos[id], e = near(p, ids.filter(i => m.players[i].team !== m.players[id].team && (s.frz[i] || 0) < now - 1500).map(i => ({ x: pos[i][0], z: pos[i][1] }))); if ((s.frz[id] || 0) > now) continue; if (e) { const d = dist(p, [e.x, e.z]); go[id] = d > 7 ? [e.x, e.z] : [p[0] + Math.sin(now / 900 + id.length + id.charCodeAt(3)) * 3, p[1] + Math.cos(now / 700 + id.charCodeAt(3)) * 3]; if (d < 11 && Math.random() < dt * .8) shoot(id, p[0], p[1], Math.atan2(e.x - p[0], e.z - p[1]) + (Math.random() - .5) * .35, now); } }
      for (const k in s.balls) { const b = s.balls[k], u = (now - b.t) / 1000; if (u > 1) { delete s.balls[k]; continue; } const from = this.lu?.[k] ?? 0; (this.lu ??= {})[k] = u; hit: for (let w = from; w <= u + .001; w += .05) { const q = [b.x + Math.sin(b.r) * 15 * w, b.z + Math.cos(b.r) * 15 * w]; for (const id of ids) if (m.players[id].team !== m.players[b.id].team && (s.frz[id] || 0) < now - 2200 && dist(q, pos[id]) < 1.15) { s.frz[id] = now + 1400; s.score['k' + m.players[b.id].team]++; delete s.balls[k]; fx('splat'); break hit; } } }
    }
    if (m.game === 'hradby' && hradby.step(this, m, s, pos, ids, dt, now, go, fx)) return this.win(m, s);
    for (const id in go) { if ((s.frz?.[id] || 0) > now) continue; const b = s.bots[id], dx = go[id][0] - b.x, dz = go[id][1] - b.z, d = Math.hypot(dx, dz), v = { darceky: 3.6, snehuliak: 3.4, sliepky: 3.8, preteky: 7.6, schovka: 5, varenie: 3.4, gulovacka: 3.8, hradby: 3.6, hviezdy: 4, zemiak: 4.6 }[m.game]; if (d > .3) { const [x, z] = inside(b.x + dx / d * Math.min(d, v * dt), b.z + dz / d * Math.min(d, v * dt), m.game); b.x = +x.toFixed(2); b.z = +z.toFixed(2); } }
    if (now > m.start + dlzka(m) * 1000) return this.win(m, s); return null;
  }
  win(m, s) { if (!GAMES[m.game].team) for (const k in s.score) if (!m.players[k.slice(1)]) delete s.score[k]; const b = Math.max(...Object.values(s.score)); return Object.keys(s.score).filter(k => s.score[k] === b).map(k => k.slice(1)); }
}
