// ako dlho trvá vyrobiť ostrovčeky a tvory a koľko majú trojuholníkov; node test/ostrovceky-cas.mjs
import { start } from './lib.mjs'; const { P: [a], run, stop } = await start(['Ema']); await run(.6);
console.log(await a.evaluate(() => { const s = __g.S, R = []; const tri = g => { let n = 0, d = 0; g.traverse(o => { if (o.isMesh && o.visible) { d++; n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } }); return `${Math.round(n)} trojuholníkov, ${d} kreslení`; }; s.ride = { k: 'lod', boat: 1, v: 9, st: 100 };
  for (const I of __g.ostr.O) { s.x = I.x; s.z = I.z + 20; const t = performance.now(); __g.ostr.tick(.05, __g.net.now(), performance.now()); R.push(`${I.id} ${(performance.now() - t).toFixed(0)} ms, ${tri(__g.ostr.Q.get(I.id).g)}`); }
  for (const id in __g.tvory.TVORY) { const o = __g.tvory.kde(id, __g.net.now()); s.x = o.x + 20; s.z = o.z; for (let i = 0; i < 4 && !__g.tvory.Z.has(id); i++) { const t = performance.now(); __g.tvory.tick(.05, __g.net.now(), performance.now()); if (__g.tvory.Z.has(id)) R.push(`${id} ${(performance.now() - t).toFixed(0)} ms, ${tri(__g.tvory.Z.get(id).g)}`); } } return R.join('\n'); }));
// koľko stojí jeden krok na mori
console.log(await a.evaluate(() => { const s = __g.S; s.x = 60; s.z = -240; const t = performance.now(); for (let i = 0; i < 2000; i++) { __g.ostr.tick(.016, __g.net.now(), performance.now()); __g.tvory.tick(.016, __g.net.now(), performance.now()); } return ((performance.now() - t) / 2000).toFixed(3) + ' ms na snímku'; }));
await stop();
