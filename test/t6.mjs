import { start } from './lib.mjs'; const { P: [a, b], run, stop } = await start(['Ema', 'Nina']);
await a.evaluate(() => { __g.net.set('game/builds/o1', { t: 'ovcin', x: 10, z: 8, r: 0, p: 100, fed: __g.net.now(), hap: 90, pets: { a: { v: 0, s: 1 } }, lost: { k: 'b', v: 2, s: 6, x: -8, z: 12 } }); __g.S.x = -7; __g.S.z = 12; });
await run(1); const bx = await a.locator('#act').boundingBox(); console.log('tlačidlo', await a.locator('#act').innerText());
await a.mouse.move(bx.x + 40, bx.y + 40); await a.mouse.down(); await run(1); await a.mouse.up(); await run(.5);
console.log(await b.evaluate(() => { const o = __g.S.builds.o1; return JSON.stringify({ lost: o.lost || null, pets: Object.keys(o.pets) }); })); await stop();
