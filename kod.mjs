// Odtlačok špeciálneho kódu do src/sety.js: node kod.mjs "NOVÝ KÓD". Samotný kód do repozitára nepatrí.
import { build } from 'esbuild'; const js = (await build({ stdin: { contents: "export { odtlacok, cisty } from './src/sety.js'", resolveDir: '.' }, bundle: true, format: 'esm', write: false, platform: 'node', loader: { '.webp': 'dataurl' } })).outputFiles[0].text, m = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
for (const k of process.argv.slice(2)) console.log(m.cisty(k), await m.odtlacok(k));
