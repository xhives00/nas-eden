// Jazyky na úvode a medzi hráčmi: vlajky na výbere servera, prepnutie sa načíta samo; verejná hra: mená, vety a nápisy sú v databáze po slovensky a každý ich vidí vo svojom jazyku
import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import * as esb from 'esbuild';
const V = process.env.HRA === 'verejna'; let zle = 0; const ok = (n, v, x = '') => { console.log(v ? 'ok ' : 'ZLE', n, x); if (!v) zle++; };
const srv = http.createServer((q, r) => { const s = 'static' + q.url.split('?')[0]; if (s.length > 7 && fs.existsSync(s)) return r.end(fs.readFileSync(s)); r.setHeader('content-type', 'text/html'); r.end(fs.readFileSync(V ? 'dist-verejna.html' : 'dist-demo.html')); }).listen(0), b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
for (const vp of [[844, 390], [390, 780]]) {
  const cx = await b.newContext({ viewport: { width: vp[0], height: vp[1] } }), p = await cx.newPage(); p.setDefaultTimeout(20000); p.on('pageerror', e => ok('chyba v stránke', false, e.message)); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForSelector('#srv .two button', { state: 'visible' }); const T = q => p.evaluate(q => document.querySelector(q).innerText, q);
  await p.screenshot({ path: `test/shots/jazyky-uvod-sk-${vp[0]}.jpg`, type: 'jpeg' }); ok('úvod je po slovensky', /Kde sa dnes/.test(await T('#srv h2')));
  for (const [j, h] of [['de', 'Wo spielen'], ['en', 'Where shall'], ['sk', 'Kde sa dnes']]) { await p.click(`#srv .jaz [data-v=${j}]`); await p.waitForFunction(h => document.querySelector('#srv h2')?.innerText.includes(h) && document.querySelector('#srv .two button'), h); ok('prepnutie na ' + j, true); await p.waitForTimeout(500); await p.screenshot({ path: `test/shots/jazyky-uvod-${j}-${vp[0]}.jpg`, type: 'jpeg' }); }
  await cx.close();
}
await b.close(); srv.close();
// mená a vety tam a späť vo všetkých jazykoch
for (const j of ['en', 'de']) {
  const J = {}; for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(`preklad/${j}.json`)))) J[k.replace(/^(page|[\w-]+\.js)\|/, '')] ??= v; globalThis.__J = J; globalThis.__jazyk = j; const { outputFiles: [o] } = await esb.build({ stdin: { contents: "export * from './src/mena.js';export * from './src/jazyk.js'", resolveDir: '.' }, bundle: true, write: false, format: 'esm' }), M = await import('data:text/javascript;base64,' + Buffer.from(o.text + '//' + j).toString('base64'));
  let z = 0, naj = ''; for (let i = 0; i < 4000; i++) { const n = M.noveMeno(); if (!M.dobre(n) || M.zobraz(M.kanon(n)) !== n) z++; if (n.length > naj.length) naj = n; } ok(j + ': mená tam a späť', !z, naj + ' ¦ ' + [1, 2, 3, 4, 5, 6].map(() => M.noveMeno()).join(', '));
  ok(j + ': vety tam a späť', M.FRAZY.every(f => M.poJaz(f) !== undefined && M.poSk(M.poJaz(f)) === f), M.FRAZY.filter(f => M.poSk(M.poJaz(f)) !== f).join(' ¦ ')); const N = fs.readFileSync('src/tabule.js', 'utf8').match(/NAPADY = (\[.*?\]);/)[1]; ok(j + ': nápisy tam a späť', eval(N).every(f => M.poSk(M.poJaz(f)) === f && M.poJaz(f) !== f));
}
console.log(zle ? 'ZLE ' + zle : 'VŠETKO OK'); process.exit(0);
