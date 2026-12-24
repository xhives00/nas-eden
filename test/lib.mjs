import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs';
export async function start(names) {
  const srv = http.createServer((q, r) => { const s = 'static' + q.url.split('?')[0]; if (s.length > 7 && fs.existsSync(s)) return r.end(fs.readFileSync(s)); r.setHeader('content-type', 'text/html'); r.end(fs.readFileSync('dist-demo.html')); }).listen(0), U = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const cx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true }), P = [];
  if (!process.env.TIPS) await cx.addInitScript(() => { try { localStorage['eden-rady'] = 1; } catch { } });
  await cx.addInitScript(() => { window.requestAnimationFrame = () => 0; let o = 0; const d = Date.now.bind(Date), base = 1798200000000 - d(), q = performance.now.bind(performance); Date.now = () => d() + base + o; performance.now = () => q() + o; window.__adv = ms => o += ms; });
  for (const n of names) { const p = await cx.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => console.log('ERR', n, e.stack.slice(0, 500))); p.on('console', m => m.type() === 'error' && console.log(n, m.text().slice(0, 300))); await p.goto(U + (process.env.Q || "?q=3")); await p.waitForFunction(() => window.__g?.S.mode === 'create'); await p.fill('#nm', n); await p.click('#dice'); await p.click('#go'); await p.evaluate(() => __g.world.force = 'slnko'); P.push(p); }
  const run = async (sec, hook) => { for (let t = 0; t < sec; t += .25) { await Promise.all(P.map(p => p.evaluate(h => { for (let i = 0; i < 5; i++) { __adv(50); __g.S.ai?.(); __g.tick(.05, performance.now()); } }))); if (hook && await hook()) break; } };
  const shot = async (p, f) => { await p.evaluate(() => __g.ren.render(__g.scene, __g.cam)); await p.screenshot({ path: `test/shots/${f}.jpg`, type: 'jpeg', quality: 80 }); };
  return { P, run, shot, stop: async () => { await b.close(); srv.close(); } };
}
