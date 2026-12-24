// spoločná fotka na zdieľanie odkazu a ikona
import { start } from './lib.mjs'; process.env.Q = '?q=3'; const LK = [['macka', 'sal', 'santa'], ['zajko', 'vianocny', 'skriatok'], ['macko', 'plast', 'cylinder'], ['liska', 'sveter', 'vrtulka'], ['panda', 'sal', 'kuzel']];
const { P, run, stop } = await start(['a', 'b', 'c', 'd', 'e']); const [a] = P, S = (p, f, x) => p.evaluate(f, x); await a.setViewportSize({ width: 1200, height: 630 });
console.log(await S(a, () => Object.keys(__g).join()));
await S(a, () => __g.net.set('game/builds', { x1: { t: 'zamok', x: -7, z: -19, r: .35, p: 100 }, x2: { t: 'stromcek', x: 6.5, z: -11, r: 0, p: 100 }, x3: { t: 'domcek', x: 14, z: -17, r: -.4, p: 100 } }));
for (const [i, p] of P.entries()) await S(p, ([i]) => { const S = __g.S; S.x = (i - 2) * 2.05; S.z = 2 + Math.abs(i - 2) * -.5; S.r = (i - 2) * -.12; S.say = ''; }, [i]); await run(3);
console.log(JSON.stringify(await S(a, () => [__g.others.size, Object.values(__g.S.players).map(p => p.animal)])));
await a.addStyleTag({ content: 'body>*:not(canvas):not(#c):not(#ogt){visibility:hidden!important}' });
await S(a, L => { const c = __g.cam; c.aspect = 1200 / 630; c.fov = 34; c.updateProjectionMatrix(); __g.ren.setSize(1200, 630); c.position.set(0, 2.6, 13.5); c.lookAt(0, 2.15, 0); [__g.me, ...__g.others.values()].sort((p, q) => p.g.position.x - q.g.position.x).forEach((o, i) => { const [animal, wear, hat] = L[i]; o.set({ animal, wear, hat, buddy: 'nic', color: ['#f7c9a0', '#ffb3c7', '#b98560', '#e8975a', '#fff6ec'][i] }); o.bl = 9; o.g.traverse(q => { if (q.isSprite) q.visible = false; }); }); __g.furs(); __g.ren.render(__g.scene, c); }, LK);
await a.setViewportSize({ width: 1600, height: 760 }); await S(a, () => { const c = __g.cam; c.aspect = 1600 / 760; c.updateProjectionMatrix(); __g.ren.setSize(1600, 760); c.position.set(0, 3, 13.1); c.lookAt(0, 2.15, 0); __g.ren.render(__g.scene, c); }); await a.screenshot({ path: 'test/shots/uvod.jpg', type: 'jpeg', quality: 90 });
if (process.argv[2]) { await stop(); process.exit(); }
await S(a, () => { const d = document.createElement('div'); d.id = 'ogt'; d.style.cssText = "position:fixed;left:0;right:0;bottom:44px;text-align:center;font:900 118px/1 'Baloo 2','Fredoka','Nunito',system-ui;color:#fff;letter-spacing:1px;-webkit-text-stroke:18px #ff6f91;paint-order:stroke fill;z-index:99;filter:drop-shadow(0 5px 0 #c94a6b)"; d.textContent = 'Náš Eden'; document.body.append(d); });
await a.screenshot({ path: 'test/shots/og.jpg', type: 'jpeg', quality: 86 }); await stop();
