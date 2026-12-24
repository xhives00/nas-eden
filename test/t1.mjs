import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs';
const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(fs.readFileSync('dist-demo.html')); }).listen(0); const U = `http://localhost:${srv.address().port}/`;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const cx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true });
const p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 400))); p.on('console', m => /error|warn/.test(m.type()) && console.log(m.type(), m.text().slice(0, 300)));
await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
await p.goto(U); await p.waitForFunction(() => window.__g?.S.mode === 'create');
const run = (n, dt = .05) => p.evaluate(([n, dt]) => { const t0 = performance.now(); for (let i = 0; i < n; i++) __g.tick(dt, performance.now()); }, [n, dt]);
const shot = async f => { await p.evaluate(() => __g.ren.render(__g.scene, __g.cam)); await p.screenshot({ path: `test/shots/${f}.jpg`, type: 'jpeg', quality: 80 }); };
await p.evaluate(() => __g.world.force = 'slnko'); await run(3); await shot('1create');
await p.click('[data-t=hat]'); await p.fill('#nm', 'Ema'); await run(2); await shot('2hats');
await p.click('#go'); await run(40); await shot('3garden');
await p.evaluate(() => { __g.S.pitch = .9; __g.S.dist = 60; }); await run(60); await shot('4over');
const cfg = [['5sneh', 'sneh', 11, 25, 3.2, .3], ['6les', 'dúha', -20, -14, 3.6, .25], ['7jazero', 'dážď', -14, 14, 5.4, .3]];
for (const [f, w, x, z, y, pi] of cfg) { await p.evaluate(([w, x, z, y, pi]) => { const S = __g.S; __g.world.force = w; S.x = x; S.z = z; S.yaw = y; S.pitch = pi; S.dist = 10; }, [w, x, z, y, pi]); await run(150); await shot(f); }
console.log(JSON.stringify(await p.evaluate(() => { const c = {}; for (const n of __g.world.nodes) c[n.type] = (c[n.type] || 0) + 1; return [c, __g.ren.info.render, document.body.dataset]; })));
await b.close(); srv.close();
