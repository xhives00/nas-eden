// zblízka: vlna zo strany brehu a lodenica od mora
import { start } from './lib.mjs'; const { P, run, shot, stop } = await start(['Adam']), a = P[0], ev = (f, q) => a.evaluate(f, q);
await run(1); await a.addStyleTag({ content: 'body>*:not(canvas){display:none!important}' }); const kam = (x, y, z, X, Y, Z) => ev(q => { const [x, y, z, X, Y, Z] = q; __g.cam.position.set(x, y, z); __g.cam.lookAt(X, Y, Z); __g.cam.updateMatrixWorld(); __g.world.update(0, performance.now(), __g.S.x, __g.S.y, __g.S.z, __g.cam); }, [x, y, z, X, Y, Z]);
await ev(() => { __g.S.cheat = false; __g.S.free = 0; __g.net.set('game/builds', null); let z = -175; while (__g.height(0, z) < .02) z += .5; const S = __g.S; S.x = 0; S.z = z - 11; S.y = 0; S.vy = 0; S.r = Math.PI; }); 
for (let i = 0; i < 6; i++) { await run(.3); const q = await ev(() => [__g.S.x, __g.S.y, __g.S.z]); await kam(q[0] + 3, 3.4, q[2] + 10, q[0], 1.4, q[2] - 1); await shot(a, 'vl-' + i); }
await run(2); await ev(() => { __g.net.set('game/builds', { m: { t: 'molo', x: -20.28, z: 145.58, r: -.138, p: 100 } }); const S = __g.S; S.x = -20; S.z = 150; S.y = .8; S.vy = 0; S.r = 2; }); await run(4);
await kam(-34, 7, 164, -20, 1.6, 146); await shot(a, 'lf-1'); await kam(-6, 5, 158, -17, 1.6, 146); await shot(a, 'lf-2'); await kam(-23, 6, 134, -18, 1.6, 147); await shot(a, 'lf-3'); await stop(); process.exit(0);
