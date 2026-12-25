import { build } from 'esbuild'; import fs from 'fs';
fs.mkdirSync('docs', { recursive: true });
const o = { entryPoints: ['src/game.js'], bundle: true, banner: { js: '/*! Bupíci © 2026 autori hry Bupíci. Všetky práva vyhradené. Hraj na https://bupici.github.io/ */' }, minify: !process.env.NEMIN, format: 'esm', target: 'es2021', write: false, loader: { '.webp': 'dataurl' } };
fs.cpSync('static', 'docs', { recursive: true });
const html = fs.readFileSync('page.html', 'utf8');
const main = (await build(o)).outputFiles[0].text; const h = (await import('crypto')).createHash('sha1').update(main).digest('hex').slice(0, 8);
fs.writeFileSync('docs/game.js', main); fs.writeFileSync('docs/index.html', html.replace('<!--JS-->', () => `<script type="module" src="game.js?${h}"></script>`));
// jeden súbor na skúšanie: bez Firebase
const demo = (await build({ ...o, plugins: [{ name: 'demo', setup(b) { b.onLoad({ filter: /src\/config\.js$/ }, () => ({ contents: 'export const CONFIG=null' })); b.onResolve({ filter: /^firebase\// }, a => ({ path: a.path, namespace: 'x' })); b.onLoad({ filter: /.*/, namespace: 'x' }, () => ({ contents: 'export {}' })); } }], logLevel: 'error' })).outputFiles[0].text;
fs.writeFileSync('dist-demo.html', html.replace('</title>', '</title><meta name="claude:search" content="Skúšobná verzia 3D záhrady: oblé zvieratká, stavby, farma, štyri ročné obdobia a deväť minihier. Hrá sa v prehliadači na telefóne naležato alebo na počítači.">').replace('<!--JS-->', () => `<script type="module">${demo.replace(/<\/script/g, '<\\/script')}</script>`)); console.log(main.length, demo.length);
if (process.argv[2] === 'emu') { const e = (await build({ ...o, plugins: [{ name: 'emu', setup(b) { b.onLoad({ filter: /src\/config\.js$/ }, () => ({ contents: "export const CONFIG={apiKey:'x',projectId:'demo-eden',databaseURL:'http://127.0.0.1:9000?ns=demo-eden-default-rtdb',emu:new URLSearchParams(location.search).get('u')}" })); } }] })).outputFiles[0].text; fs.writeFileSync('test/emu.html', html.replace('<!--JS-->', () => `<script type="module">${e.replace(/<\/script/g, '<\\/script')}</script>`)); }
