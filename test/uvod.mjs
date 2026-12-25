// úvodná animácia a živá scéna pri výbere servera
import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs';
const srv = http.createServer((q, r) => { const s = 'static' + q.url.split('?')[0]; if (s.length > 7 && fs.existsSync(s)) return r.end(fs.readFileSync(s)); r.setHeader('content-type', 'text/html'); r.end(fs.readFileSync('dist-demo.html')); }).listen(0), U = `http://localhost:${srv.address().port}/`;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
// 1. samotná úvodná animácia bez hry
{ const p = await b.newPage({ viewport: { width: 844, height: 390 } }); await p.route(U, r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync('page.html', 'utf8') })); await p.goto(U); await p.waitForTimeout(900); for (let i = 0; i < 3; i++) { await p.screenshot({ path: `test/shots/uv_start${i}.jpg`, type: 'jpeg', quality: 80 }); await p.waitForTimeout(330); } await p.setViewportSize({ width: 390, height: 844 }); await p.screenshot({ path: 'test/shots/uv_start_v.jpg', type: 'jpeg', quality: 80 }); await p.close(); }
// 2. živá scéna
for (const [n, w, h, touch] of [['m', 844, 390, 1], ['pc', 1440, 800, 0], ['v', 390, 844, 1]]) {
  const cx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch }), p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', n, e.stack.slice(0, 500))); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await p.goto(U + '?q=2'); await p.waitForFunction(() => window.__g?.uvod, null, { polling: 200, timeout: 60000 }); await p.waitForTimeout(500);
  const krok = async s => p.evaluate(s => { const g = __g; g.T0 = g.T0 || 1000; let i = 0; for (; i < s / .04; i++) { g.T0 += 40; g.uvod.tick(.04, g.T0); } g.ren.render(g.scene, g.cam); return document.body.className; }, s);
  console.log(n, 'telo:', await krok(1.2), await p.evaluate(() => [__g.uvod.partia.length, getComputedStyle(document.querySelector('#srv')).display])); await p.waitForTimeout(600);
  await p.screenshot({ path: `test/shots/uv_${n}0.jpg`, type: 'jpeg', quality: 80 }); await krok(6.6); await p.screenshot({ path: `test/shots/uv_${n}1.jpg`, type: 'jpeg', quality: 80 });
  if (n === 'm') { await p.mouse.click(w / 2, 90); await krok(.5); await p.screenshot({ path: 'test/shots/uv_tuk.jpg', type: 'jpeg', quality: 80 }); console.log('ťuk:', await p.evaluate(() => __g.uvod.partia.map(c => +c.z.toFixed(2)).join())); await krok(6); await p.screenshot({ path: 'test/shots/uv_m2.jpg', type: 'jpeg', quality: 80 }); }
  await p.click('#srv [data-z="1"]'); await p.waitForFunction(() => __g.S.mode === 'create', null, { polling: 200, timeout: 20000 }); await p.waitForTimeout(900); console.log(n, 'po výbere:', await p.evaluate(() => [__g.uvod.on, !!document.querySelector('#start'), __g.cam.view?.enabled, __g.world.force, __g.S.mode].join())); await cx.close();
}
await b.close(); srv.close();
