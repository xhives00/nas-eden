// Fotky diskotéky na Ostrove škriatkov (vo dne aj v noci) a v lese; node test/disko-foto.mjs [skam]
import { start } from './lib.mjs'; const { P: [a], run, shot, stop } = await start(['Ema']); const ev = (f, x) => a.evaluate(f, x); await run(.5); a.on('pageerror', e => console.log('CHYBA', e.message)); a.on('console', m => m.type() === 'error' && console.log('KONZOLA', m.text().slice(0, 300)));
const [x, z, r] = await ev(() => { const I = __g.world.isles.find(q => q.id === 'skr') || { x: 325, z: 30 }; return [I.x + 15, I.z - 2, -1.57]; }); if (process.argv[2]) await ev(() => __g.net.set(`game/players/${__g.net.uid}/skam`, true));
await ev(([x, z]) => { const s = __g.S; s.x = x - 14; s.z = z + 14; s.y = 8; s.vy = -.01; __g.world.force = null; __g.world.clock = .4; }, [x, z]); await run(4);
await ev(() => { for (const e of document.body.children) if (e.tagName !== 'CANVAS') e.style.visibility = 'hidden'; });
const y = await ev(([x, z]) => __g.X.floor(x, z, 99), [x, z]), view = (k, h, q, f, o = 2) => ev(([x, y, z, r, k, h, q, o]) => { const c = __g.cam; c.position.set(x + Math.sin(r + q) * k, y + h, z + Math.cos(r + q) * k); c.lookAt(x, y + o, z); c.updateMatrixWorld(); }, [x, y, z, r, k, h, q, o]).then(() => shot(a, f));
const T = await ev(() => { const g = __g.gobl; const t = performance.now(); return 0; });
await view(12, 5, .5, 'dk-den1', 2.4); await view(9, 2.4, 0, 'dk-den2', 2.6); await view(7, 4, 2.6, 'dk-den3', 2); await view(4.4, 2.2, .25, 'dk-pult', 1.5);
await ev(() => { __g.world.clock = .9; }); await run(1.5); await view(12, 4.6, -.5, 'dk-noc1', 2.4); await view(8.4, 2.2, 0, 'dk-noc2', 2.6); await view(6, 5, .4, 'dk-gula', 4.2);
await stop();
