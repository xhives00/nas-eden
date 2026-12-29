import { vojdi } from './vstup.mjs'; import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs';
export async function start(names) {
  const srv = http.createServer((q, r) => { const s = 'static' + q.url.split('?')[0]; if (s.length > 7 && fs.existsSync(s)) return r.end(fs.readFileSync(s)); r.setHeader('content-type', 'text/html'); r.end(fs.readFileSync(process.env.HRA === 'verejna' ? 'dist-verejna.html' : 'dist-demo.html')); }).listen(0), U = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const cx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, deviceScaleFactor: +process.env.DPR || 1 }), P = [];
  if (process.env.JAZ) await cx.addInitScript(j => { try { localStorage['bupici-jazyk'] = j; } catch { } }, process.env.JAZ);
  if (!process.env.TIPS) await cx.addInitScript(() => { try { localStorage['eden-rady'] = 1; } catch { } });
  await cx.addInitScript(T0 => { window.requestAnimationFrame = () => 0; let o = 0; const d = Date.now.bind(Date), base = 1798200000000 - T0, q = performance.now.bind(performance); Date.now = () => d() + base + o; performance.now = () => q() + o; window.__adv = ms => o += ms; }, Date.now());
  for (const n of names) { const p = await cx.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => console.log('ERR', n, e.stack.slice(0, 500))); p.on('console', m => m.type() === 'error' && console.log(n, m.text().slice(0, 300))); await p.goto(U + ((process.env.Q || "?q=3") + (process.env.Z ?? "&z=1")), { timeout: 40000 }); await vojdi(p, process.env.HRA !== 'verejna' ? n : '', true); await p.evaluate(() => __g.world.force = "slnko"); if (!process.env.VIRT) await p.evaluate(() => __g.virt?.vypni()); /* robotíci v záhrade by sa ostatným skúškam plietli */ if (!process.env.PRVY) await p.evaluate(() => __g.net.set(`game/players/${__g.net.uid}/dzd/duha`, true)); /* dáždnik je v hre až z Oblačného mesta, skúšky ho majú hneď */ P.push(p); }
  const J = +process.env.JEMNE || 5; /* koľko krokov po 50 ms naraz; menej = menšie oneskorenie medzi hráčmi */ const run = async (sec, hook) => { for (let t = 0; t < sec; t += .05 * J) { await Promise.all(P.map(p => p.evaluate(J => { for (let i = 0; i < J; i++) { __adv(50); __g.S.ai?.(); __g.tick(.05, performance.now()); } }, J))); if (hook && await hook()) break; } };
  const shot = async (p, f) => { await p.evaluate(() => __g.ren.render(__g.scene, __g.cam)); await p.screenshot({ path: `test/shots/${f}.jpg`, type: 'jpeg', quality: 80, timeout: 30000 }); };
  return { P, run, shot, stop: async () => { await b.close(); srv.close(); } };
}
// celá dúha, aby sa dalo ísť do oblakov; a hotová lodenica, aby vlna z mora nevracala
export const rebrik = p => p.evaluate(() => __g.net.set(`game/players/${__g.net.uid}/duha`, { lad: 1, cuk: 1, hrib: 1, stoji: 1 }));
export const lodenica = p => p.evaluate(() => __g.net.set('game/builds/lodenica', { t: 'molo', x: -20.28, z: 145.58, r: -.138, p: 100 }));
