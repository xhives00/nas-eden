// Angličtina a nemčina: prejde okná hry a hľadá texty, ktoré ostali po slovensky; JAZ=en|de|sk; snímky jazyky-<jazyk>-*.jpg
import { start } from './lib.mjs'; const J = process.env.JAZ || 'de'; const { P, run, shot, stop } = await start(['Ema']), [a] = P; const S = (f, x) => a.evaluate(f, x); let zle = 0; const ok = (n, v, x = '') => { console.log(v ? 'ok ' : 'ZLE', n, x); if (!v) zle++; };
const SK = /[čďĺľňŕšťúýžáéíóô]/i, POVOL = /Slovenčina|Bupíci|Bupík|Tónko|Krstenik|Krstenik|Krstenik|Krstenik|František/g, naj = new Set();
const texty = () => S(() => { const L = []; const w = document.createTreeWalker(document.body, 5); let n; while (n = w.nextNode()) { if (n.nodeType === 3) { if (!/SCRIPT|STYLE/.test(n.parentNode.nodeName) && n.nodeValue.trim()) L.push(n.nodeValue.trim()); } else for (const k of ['aria-label', 'placeholder']) if (n.hasAttribute(k)) L.push(n.getAttribute(k)); } return L; });
const pozri = async kde => { const Z = (await texty()).filter(t => SK.test(t.replace(POVOL, '')) && !naj.has(t)); Z.forEach(t => naj.add(t)); if (J !== 'sk') ok(kde, !Z.length, Z.slice(0, 8).join(' ¦ ')); };
await run(1); await shot(a, `jazyky-${J}-hra`); await pozri('hra');
const okno = async (n, f, x) => { await S(f, x); await run(.3); await pozri(n); await shot(a, `jazyky-${J}-${n}`); await S(() => __g.X.closeSheet()); };
for (const b of ['bC', 'bB', 'bG', 'bT', 'bS']) await okno(b, b => document.getElementById(b).click(), b);
for (const t of ['zas', 'dob', 'jaz', 'vec', 'dzd', 'nas', 'kni']) await okno('batoh-' + t, t => __g.batoh.otvor(t), t);
for (const t of ['hat', 'buddy', 'wear', 'zver', 'vzac', 'strom', 'more']) await okno('album-' + t, t => __g.album.otvor(t), t);
for (const [n, f] of [['mapa', () => __g.X.show(__g.map.sheet)], ['ryby', () => { const F = __g.X.FISH, o = {}; for (const k in F) o[k] = [2, 44]; __g.net.set(`game/players/${__g.net.uid}/ryby`, o); __g.X.show(__g.lov.diary); }], ['ruiny', () => __g.X.show(__g.ruiny.diary)], ['rudko', () => __g.X.show(__g.rudko.sheet)], ['hora', () => __g.X.show(__g.hora.sheet)], ['spravca', () => __g.X.show(__g.cheat.sheet)], ['tvorba', () => __g.X.creator()]]) await okno(n, f).catch(e => ok(n, false, e.message.slice(0, 160)));
ok('jazyk sa dá prepnúť v nastaveniach', await S(() => { document.getElementById('bC').click(); const b = document.querySelectorAll('.jaz [data-a=jaz]'); return b.length >= 3 && document.querySelector('#body .jaz .on').dataset.v === document.documentElement.lang; }));
// každá stavba a okno zvieraťa
const T = await S(() => Object.keys(__g.BUILDS || {})); for (const t of T) { await S(t => { __g.net.set('game/builds/q', null); }, t); await run(.1); await S(t => { __g.S.x = 0; __g.net.set('game/builds/q', { t, x: 20, z: 20, r: 0, p: 100, by: 'Ema' }); }, t); await run(.15); await S(() => __g.X.info('q')); await run(.15); await pozri('stavba ' + t); await S(() => __g.X.closeSheet()); }
console.log(zle ? 'ZLE ' + zle : 'VŠETKO OK'); await stop(); process.exit(0);
