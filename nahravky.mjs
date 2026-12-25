// Zloží nahrávky nástrojov do static/zvuky/*.mp3 a tabuľku src/nahravky.json. Spúšťa sa len pri zmene nástrojov: node nahravky.mjs (treba ffmpeg a internet)
// Zdroj: FluidR3 GM (Frank Wen), licencia CC BY 3.0, jednotlivé tóny z github.com/gleitz/midi-js-soundfonts, bicie z github.com/paulrosen/midi-js-soundfonts
import fs from 'fs'; import crypto from 'crypto'; import { execFileSync as ex } from 'child_process';
const N = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'], meno = m => N[m % 12] + (Math.floor(m / 12) - 1), SR = 44100, KAM = process.env.TONY || '/tmp/tony';
const G = 'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/', B = 'https://raw.githubusercontent.com/paulrosen/midi-js-soundfonts/gh-pages/FluidR3_GM/';
// nástroj: [názov v banke, tóny, dĺžka v s, drží tón?]
const CO = {
  husle: ['violin', [59, 63, 67, 71, 75, 79, 83, 87, 91], 1.5, 1], gajdy: ['bagpipe', [50, 57, 62, 67, 74, 78, 82, 86], 2.1, 1], flauta: ['flute', [68, 72, 76, 80, 84, 88, 92], 1.5, 1], fujara: ['shakuhachi', [55, 60, 65, 70, 74, 79], 1.9, 1], trubka: ['trumpet', [57, 60, 64, 69, 73, 77, 81], 1.4, 1],
  saxofon: ['alto_sax', [57, 60, 64, 68, 72, 76, 81], 1.7, 1], ninera: ['viola', [48, 57, 62, 67, 72, 77, 81], 2, 1], tuba: ['tuba', [36, 41, 46, 51, 56], 1.2, 1], harmonika: ['accordion', [50, 55, 60, 65, 70, 75, 80], 1.5, 1],
  gitara: ['acoustic_guitar_nylon', [40, 45, 50, 55, 59, 64, 69, 74, 79, 84], 2], kontrabas: ['acoustic_bass', [35, 40, 45, 50, 55, 59], 1.2], harfa: ['orchestral_harp', [30, 38, 45, 52, 59, 66, 73, 80, 87, 94], 1.9], piano: ['acoustic_grand_piano', [40, 45, 52, 57, 62, 67, 72, 77, 82], 1.7],
  xylofon: ['xylophone', [67, 72, 79, 84, 89, 94], .5], zvonky: ['glockenspiel', [79, 83, 88, 93, 98, 103], 1.7],
  bicie: ['percussion', [35, 38, 40, 49, 52, 80, 81], 1.9]
}, TAIKO = [36, 40, 48];
// fujara hrá sólo skutočnú nahrávku: „fujara.wav“, hrá František Krstenik, nahral ondrosik, CC0, freesound.org/people/ondrosik/sounds/372568. Rozdelená je podľa nádychov [začiatok, koniec], kód je 1000 a viac, štvrté číslo je čas v pesničke
const FUJ = 'https://cdn.freesound.org/previews/372/372568_2140699-hq.mp3', FRAZY = [[0, 4.55], [4.75, 7], [7.15, 10.85], [11, 13.6], [13.75, 17.6]], LADENIE = 1.0113;
fs.mkdirSync(KAM, { recursive: true }); fs.mkdirSync('static/zvuky', { recursive: true });
const cti = async (z, nas, m) => { const f = `${KAM}/${nas}_${m}.mp3`; if (!fs.existsSync(f)) { const r = await fetch(`${z}${nas}-mp3/${meno(m)}.mp3`); if (!r.ok) throw new Error(`${nas} ${m}: ${r.status}`); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); } const b = ex('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', SR + '', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const fujara = async () => { const f = `${KAM}/fujara-krstenik.mp3`; if (!fs.existsSync(f)) { const r = await fetch(FUJ); if (!r.ok) throw new Error('fujara: ' + r.status); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); }
  const b = ex('ffmpeg', ['-v', 'error', '-i', f, '-t', '18', '-ac', '1', '-af', `asetrate=${SR * LADENIE},aresample=${SR},highpass=f=170,highpass=f=170,acompressor=threshold=.12:ratio=2.2:attack=25:release=300`, '-ar', SR + '', '-f', 'f32le', '-'], { maxBuffer: 1 << 26 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const T = {}, hash = crypto.createHash('sha1');
for (const [id, [nas, L, dl, drz]] of Object.entries(CO)) {
  const J = [...L.map(m => [m, B === G || nas === 'percussion' ? B : G, nas, m]), ...(id === 'bicie' ? TAIKO.map(m => [m + 100, G, 'taiko_drum', m]) : [])], von = [new Float32Array(SR * .05)]; let n = von[0].length; T[id] = [];
  for (const [kod, z, q, m] of J) {
    const x = await cti(z, q, m); let mx = 0; for (const v of x) mx = Math.max(mx, Math.abs(v)); let i = 0; while (Math.abs(x[i]) < mx * .04) i++; let e = Math.min(x.length, i + Math.floor((q === 'taiko_drum' ? 1 : kod < 50 && id === 'bicie' && kod !== 49 ? .4 : dl) * SR));
    // hlasitosť: držané tóny podľa najhlasnejšej pätiny sekundy, úder a drnknutie podľa špičky
    let s = .8 / mx; if (drz) { let r = 0; const w = SR * .2 | 0; for (let a = i; a + w < e; a += w / 2 | 0) { let u = 0; for (let k = a; k < a + w; k++) u += x[k] * x[k]; r = Math.max(r, Math.sqrt(u / w)); } s = Math.min(.92 / mx, .2 / r); }
    if (!drz) while (e > i + SR * .1 && Math.abs(x[e - 1]) * s < .0012) e--; const o = new Float32Array(e - i + SR * .05), f = SR * .03; for (let k = 0; k < e - i; k++) o[k] = x[i + k] * s * Math.min(1, (e - i - k) / f); T[id].push([kod, +(n / SR).toFixed(4), +((e - i) / SR).toFixed(3)]); von.push(o); n += o.length;
  }
  if (id === 'fujara') { const x = await fujara(), C = FRAZY.map(z => z.map(t => t / LADENIE)); C.forEach(([a, b], i) => { const A = Math.round(a * SR), l = Math.min(x.length, Math.round(b * SR)) - A, o = new Float32Array(l + SR * .05), f = SR * .02, w = SR * .2 | 0; let r = 0; for (let a = A; a + w < A + l; a += w / 2 | 0) { let u = 0; for (let k = a; k < a + w; k++) u += x[k] * x[k]; r = Math.max(r, Math.sqrt(u / w)); } /* tichšie frázy trochu pridať, ale nie úplne */ const s = 1.9 * (.16 / r) ** .6; for (let k = 0; k < l; k++) o[k] = x[A + k] * s * Math.min(1, k / f, (l - k) / f / 4); T[id].push([1000 + i, +(n / SR).toFixed(4), +(l / SR).toFixed(3), +a.toFixed(3)]); von.push(o); n += o.length; }); }
  const D = new Float32Array(n); let a = 0; for (const o of von) { D.set(o, a); a += o.length; } const c = `static/zvuky/${id}.mp3`; ex('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', SR + '', '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '72k', '-map_metadata', '-1', c], { input: Buffer.from(D.buffer) }); const b = fs.readFileSync(c); hash.update(b); console.log(id.padEnd(10), (n / SR).toFixed(1) + ' s', Math.round(b.length / 1024) + ' kB');
}
T.v = hash.digest('hex').slice(0, 8); fs.writeFileSync('src/nahravky.json', JSON.stringify(T));
