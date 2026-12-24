// obloha na ostrovoch vo dne a v noci: node test/neb.mjs
import { start } from './lib.mjs'; const { P: [a], run, shot, stop } = await start(['Ema']); const S = (f, x) => a.evaluate(f, x); await run(.3); await S(() => { __g.S.cheats = {}; });
const at = (id, dx, dz, yaw, p = .02) => S(([id, dx, dz, yaw, p]) => { const g = __g, I = g.world.isles.find(i => i.id === id); g.S.x = I.x + dx; g.S.z = I.z + dz; g.S.y = Math.max(0, g.height(g.S.x, g.S.z)); g.S.yaw = g.S.r = yaw; g.S.pitch = p; }, [id, dx, dz, yaw, p]);
for (const [n, t] of [['d', 0], ['n', 1]]) { if (t) await S(() => { __g.world.clock = .9; }); for (const [id, x, z, y] of [['lad', 6, 30, 3.1], ['cuk', 6, 14, 3.3], ['hrib', 6, 14, 3.4], ['pir', 0, 20, 3]]) { await at(id, x, z, y, id === 'lad' ? -.1 : .12); await run(4); await shot(a, 'neb-' + id + n); } console.log(n, await S(() => __g.world.night)); }
await stop();
