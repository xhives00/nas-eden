// lodenica: odomkne sa po ôsmich stavbách, má svoju loďku; bez nej vlna vracia z mora na breh
import { start } from './lib.mjs'; const { P, run, shot, stop } = await start(['Adam']), a = P[0], ev = (f, q) => a.evaluate(f, q); let zle = 0; const ok = (n, v, ...x) => { if (!v) zle++; console.log(v ? 'OK ' : 'ZLE', n, ...x); };
await run(1); await ev(() => { __g.S.cheat = false; __g.S.free = 0; __g.net.set('game/builds', null); }); await run(.6);
const T = ['pila', 'tehelna', 'kamenar', 'zitne', 'kurin', 'mlyn', 'vinohrad', 'pekaren'], stav = n => ev(([T, n]) => { const o = {}; T.slice(0, n).forEach((t, i) => o['b' + i] = { t, x: -40 + i * 11, z: -60, r: 0, p: 100 }); __g.net.set('game/builds', o); }, [T, n]);
const okno = async () => { await ev(() => { __g.S.cat = 'more'; document.querySelector('#bB').click(); }); await run(.4); const t = await ev(() => document.querySelector('.pane')?.innerText || ''); return t; };
await stav(5); await run(.8); let t = await okno(); ok('zamknutá, chýbajú 3 stavby', /Lodenica[\s\S]*ešte 3 stavby/.test(t), JSON.stringify(t.slice(0, 160))); ok('samostatná loď sa už neponúka', !/Loď Kačica/.test(t)); await shot(a, 'lod-okno'); await ev(() => document.querySelector('#x').click());
// vlna
const more = () => ev(() => { const S = __g.S; S.x = 0; let z = -175; while (__g.height(0, z) < .02) z += .5; S.z = z - 1; S.y = 0; S.vy = 0; S.r = Math.PI; S.yaw = Math.PI; return z; });
const z0 = await more(); let kde = null; for (let i = 0; i < 40 && !kde; i++) { await ev(() => { __g.S.z -= .5; }); await run(.12); if (await ev(() => __g.priboj.nesie())) kde = await ev(() => __g.S.z); } ok('vlna prišla na mori', kde != null, z0, kde); await run(.55); await shot(a, 'lod-vlna1'); await run(.5); await shot(a, 'lod-vlna2'); await run(3); const p1 = await ev(() => [__g.S.x, __g.S.z, __g.height(__g.S.x, __g.S.z), __g.priboj.nesie(), document.querySelector('#toast, .toast')?.innerText]); ok('stojí na suchu', p1[2] > .2 && !p1[3], JSON.stringify(p1)); await shot(a, 'lod-vlna3');
// jazero a rieka sú voľné
let v = 0; for (const [x, z] of [[-98, 34], [76, -68], [-34, 104], [-30, 26]]) { await ev(([x, z]) => { const S = __g.S; S.x = x; S.z = z; S.y = 0; S.vy = 0; }, [x, z]); await run(1); if (await ev(() => __g.priboj.nesie())) v++; } ok('na jazerách je pokoj', !v);
// vodné zviera na mori
await more(); await ev(() => { const S = __g.S; S.z -= 9; S.ride = { k: 'more:kruh', boat: 1, sea: Object.keys(__g.MORSKE || { labut: 1 })[0], st: 100 }; S.bv = 0; }); await run(.2); ok('vlna zoberie aj vodné zviera', await ev(() => __g.priboj.nesie())); await run(4); ok('a hráč je na suchu', await ev(() => !__g.S.ride && __g.height(__g.S.x, __g.S.z) > .2));
// v lodi z ostrova sa plávať dá
await ev(() => { const S = __g.S; S.x = 0; S.z = -175; S.y = 0; S.ride = { k: 'lod', boat: 1, st: 100 }; S.bv = 0; S.vy = 0; }); await run(1); ok('loď vlna nechá', await ev(() => !__g.priboj.nesie() && !!__g.S.ride)); await ev(() => { __g.S.ride = null; __g.S.x = 0; __g.S.z = 0; });
// odomknutie a stavba
await stav(8); await run(.8); t = await okno(); ok('po ôsmich je odomknutá', /Lodenica/.test(t) && !/Lodenica\s*🔒/.test(t), JSON.stringify(t.slice(0, 120))); await ev(() => document.querySelector('#x').click());
await ev(() => { const S = __g.S; S.free = 1; S.x = -19; S.z = 137; S.y = 1; S.r = 0; S.yaw = 0; __g.startPlace('molo'); }); await run(.6); await shot(a, 'lod-tien'); ok('dá sa položiť', await ev(() => !document.querySelector('#place').classList.contains('bad')), await ev(() => document.querySelector('#pw').innerText)); await ev(() => document.querySelector('#pok').click()); await run(2.5);
const B = await ev(() => { const S = __g.S, k = Object.keys(S.builds).find(k => S.builds[k].t === 'molo'); S.free = 0; return { k, ...S.builds[k] }; }); ok('stojí', B.p === 100, JSON.stringify(B)); await run(4); await shot(a, 'lod-hotova');
await ev(B => { const S = __g.S, s = Math.sin(B.r), c = Math.cos(B.r); S.x = B.x + s * 13 - c * 9; S.z = B.z + c * 13 + s * 9; S.y = 0; S.yaw = B.r + 2.4; S.r = S.yaw; }, B); await run(1); await shot(a, 'lod-zboku');
// domček je pevný
const dn = await ev(B => { const s = Math.sin(B.r), c = Math.cos(B.r), q = __g.solid(B.x + c * 3.5, B.z - s * 3.5); return Math.hypot(q[0] - B.x - c * 3.5, q[1] - B.z + s * 3.5); }, B); ok('do domčeka sa nevojde', dn > 1, dn.toFixed(2));
// nastúpiť do loďky
await ev(B => { const S = __g.S, s = Math.sin(B.r), c = Math.cos(B.r); S.x = B.x + s * 5 - c * .9; S.z = B.z + c * 5 + s * .9; S.y = .8; S.vy = 0; S.yaw = B.r; S.r = B.r; }, B); await run(.6); const tg = await ev(() => __g.target()?.n); ok('ponúkne Nastúpiť', tg === 'Nastúpiť', tg); await ev(() => __g.target().f()); await run(.5); ok('sedí v lodi', await ev(() => !!__g.S.ride?.boat)); await ev(() => { __g.S.bv = 5; }); await run(2); await shot(a, 'lod-plavba'); ok('na mori vlna nie je', await ev(() => !__g.priboj.nesie()));
await ev(() => { __g.S.ride = null; const S = __g.S; S.x = 0; S.z = -160; S.y = 0; S.vy = 0; }); await run(1); ok('s lodenicou sa dá aj plávať', await ev(() => !__g.priboj.nesie()));
await stop(); console.log(zle ? `ZLE: ${zle}` : 'VŠETKO OK'); process.exit(zle ? 1 : 0);
