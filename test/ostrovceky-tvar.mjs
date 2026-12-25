// obrázky deviatich ostrovčekov: node test/ostrovceky-tvar.mjs [ktorý]
import { start } from './lib.mjs'; const { P: [a], run, shot, stop } = await start(['Ema']), only = process.argv[2];
const L = await a.evaluate(() => __g.ostr.O.map(o => [o.id, o.x, o.z, o.r]));
for (const [id, x, z, r] of L) { if (only && !only.split(',').includes(id)) continue; await a.evaluate(([x, z, r]) => { const s = __g.S; s.x = x; s.z = z + r - 4.2; s.y = 3; s.vy = -.01; s.r = s.yaw = Math.PI; s.pitch = .4; }, [x, z, r]); await run(1.2); await a.evaluate(([x, z, r]) => { const c = __g.cam; c.position.set(x + r * .55, 8.5, z + r * 1.55); c.lookAt(x, 1.6, z); document.body.classList.add('foto'); __g.ren.render(__g.scene, c); }, [x, z, r]); await a.screenshot({ path: `test/shots/os-${id}.jpg`, type: 'jpeg', quality: 82 }); }
await stop();
