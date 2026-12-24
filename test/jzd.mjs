import { build } from 'esbuild'; import { chromium } from 'playwright-core'; import http from 'http';
const js = (await build({ entryPoints: ['test/jazda.entry.js'], bundle: true, format: 'esm', write: false })).outputFiles[0].text;
const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end('<body><script type="module">' + js.replace(/<\/script/g, '<\\/script') + '</script>'); }).listen(0);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] }), p = await b.newPage({ viewport: { width: 1500, height: 900 } });
p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900))); p.on('console', m => ['error', 'warning'].includes(m.type()) && console.log(m.text().slice(0, 900))); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.ok, null, { polling: 100, timeout: 20000 });
for (const [f, code] of JSON.parse(process.argv[2])) { console.log(f, JSON.stringify(await p.evaluate(code))); await p.screenshot({ path: `test/shots/${f}.jpg`, type: 'jpeg', quality: 88 }); } await b.close(); srv.close();
