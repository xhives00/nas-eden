// dotyky: páčka, otáčanie, priblíženie dvoma prstami a panely na nízkej obrazovke
import { start } from './lib.mjs'; const { P: [a], run, shot, stop } = await start(['Ema']); const S = (f, x) => a.evaluate(f, x), c = await a.context().newCDPSession(a), T = (type, p) => c.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y, id]) => ({ x, y, id })) });
const st = () => S(() => [__g.S.x, __g.S.z, __g.S.yaw, __g.S.dist].map(v => +v.toFixed(2)).join(' ')); await run(1); console.log('začiatok', await st());
await T('touchStart', [[150, 250, 0]]); await T('touchMove', [[150, 180, 0]]); await run(1); console.log('páčka', await st()); await T('touchStart', [[150, 180, 0], [600, 200, 1]]); await T('touchMove', [[150, 180, 0], [660, 200, 1]]); await run(.25); console.log('páčka + pohľad', await st()); await shot(a, 'd1'); await T('touchEnd', []); await run(.5); const z = await st(); await run(.5); console.log('stojí', z === await st());
await T('touchStart', [[500, 200, 0]]); await T('touchStart', [[500, 200, 0], [560, 200, 1]]); await T('touchMove', [[440, 200, 0], [640, 200, 1]]); console.log('priblíženie', await st()); await T('touchEnd', []); await run(.3);
for (const b of ['bB', 'bS', 'bG', 'bT', 'bC']) { await a.click('#' + b); await run(.2); await shot(a, 'd-' + b); await a.click('#x'); }
await stop();
