import { start } from './lib.mjs'; const { P: [p], run, shot, stop } = await start(['Ema']); await run(1); await shot(p, 'n_start');
const ev = (f, a) => p.evaluate(f, a); console.log(await ev(() => __g.sea.piers.map(q => [q.x, q.z, q.r].map(v => +v.toFixed(1)))));
await ev(() => { const S = __g.S; S.x = -20; S.z = 138; S.r = 0; S.yaw = 0; S.free = 1; __g.startPlace('molo'); }); await run(.6); await shot(p, 'n_molo1'); await p.click('#pok'); await run(2); await shot(p, 'n_molo2');
await ev(() => { __g.startPlace('lod'); }); await run(2.5); const m = await ev(() => { const q = __g.sea.piers[1], S = __g.S; S.x = q.x + q.s * 5; S.z = q.z + q.c * 5; S.y = 2; S.yaw = 1; return [q, Object.values(S.builds).map(b => [b.t, b.p])]; }); console.log(JSON.stringify(m)); await run(1); await shot(p, 'n_molo3'); console.log(await ev(() => [__g.S.y, document.querySelector('#act').innerText, document.querySelector('#fish').style.display]));
await stop();
