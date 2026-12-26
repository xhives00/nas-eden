// Fotky cirkusu: stan, štyri čísla a maringotka na Ostrove škriatkov; node test/cirkus-foto.mjs [stan|ostrov]
import { start } from './lib.mjs'; const { P: [a], run, shot, stop } = await start(['Ema']); const ev = (f, x) => a.evaluate(f, x), co = process.argv[2] || 'stan';
const view = async (p, c, f) => { await ev(([p, c]) => { document.querySelectorAll('body > *').forEach(e => { if (e.tagName !== 'CANVAS') e.style.visibility = 'hidden'; }); __g.cam.position.set(...p); __g.cam.lookAt(...c); __g.cam.updateMatrixWorld(); }, [p, c]); await shot(a, f); };
await ev(() => { __g.world.force = null; __g.world.clock = .4; });
if (co === 'stan') {
  const kedy = s => ev(s => { const n = __g.net.now(); __g.net.set('game/udal', { k: 'cirkus', t: Math.round(n - s * 1000) }); }, s);
  await kedy(3); await run(1); const M = await ev(() => { const { c } = __g.cirk.state(), S = __g.S; if (!c) return null; const [x, z] = __g.cirk.state().svet(0, 12); S.x = x; S.z = z; S.y = c.y; S.r = c.r + Math.PI; S.yaw = c.r + Math.PI; return { x: c.x, z: c.z, y: c.y, r: c.r }; }); console.log(JSON.stringify(M)); if (!M) { await stop(); process.exit(1); }
  const T = (x, y, z) => { const s = Math.sin(M.r), k = Math.cos(M.r); return [M.x + x * k + z * s, M.y + y, M.z - x * s + z * k]; };
  await run(1.2); await shot(a, 'cir-hrac'); await view(T(9, 6, 17), T(0, 3.6, 0), 'cir-stan'); await view(T(-1, 3, 11), T(0, 2, 0), 'cir-vnutri'); await view(T(-14, 9, -12), T(0, 3, 0), 'cir-zad'); console.log(JSON.stringify(await ev(() => __g.ren.info.render)));
  for (const [n, L] of (process.argv[3] || '0:9,14.4 1:9 2:5.6,8.4 3:10,15').split(' ').map(q => q.split(':')).map(([n, l]) => [+n, l.split(',').map(Number)])) for (const t of L) { await ev(([n, t]) => { const q = __g.cirk.state(), g = q; g.c.t0 = __g.net.now() - (7 + n * 21 + t - 1.2) * 1000; }, [n, t]); await run(1.2); await view(T(-1.4, 3.1, 10.4), T(0, 1.9, 0), `cir-${n}-${t}`); }
} else {
  await ev(() => { const S = __g.S, I = __g.X; const L = __g.naop.state(); S.x = L.dig[0]; S.z = L.dig[1]; S.y = 4; }); await run(2); const M = await ev(() => { const { V } = __g.cirk.state(); return V && { m: V.m, ot: V.ot, y: V.y, P: V.P, pr: V.pr, dom: V.dom, h: V.P.map(p => __g.height(...p)) }; }); console.log(JSON.stringify(M));
  const okolo = (p, d, v, u) => [p[0] + Math.sin(u) * d, v, p[1] + Math.cos(u) * d]; const ku = (p, d) => ev(([x, z]) => { const S = __g.S; S.x = x; S.z = z; S.y = Math.max(0, __g.height(x, z)); }, [p[0] + d, p[1] + d]);
  await ku(M.pr, 2.5); await run(1); await view(okolo(M.m, 13, M.y + 5, M.ot + .35), [M.m[0], M.y + 1.6, M.m[1]], 'cir-voz'); await view(okolo(M.pr, 4, M.y + 2.4, M.ot + .5), [M.pr[0], M.y + 1, M.pr[1]], 'cir-gombik'); await view(okolo(M.m, 50, 34, M.ot + .3), [M.m[0], 0, M.m[1]], 'cir-ostrov');
  for (let i = 0; i < 4; i++) { await ku(M.P[i], 2); await run(.6); await view(okolo(M.P[i], i ? 4.6 : 8, M.h[i] + (i ? 2.6 : 3.6), M.ot + .4), [M.P[i][0], M.h[i] + (i ? .8 : 2.2), M.P[i][1]], 'cir-u' + i); }
}
await stop();
