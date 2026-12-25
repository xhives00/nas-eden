// Nahrávky skutočných nástrojov (zvuková banka FluidR3, Frank Wen, licencia CC BY 3.0; sólo na fujare hrá František Krstenik, nahral ondrosik, CC0, freesound.org/s/372568). Každý nástroj má jeden súbor s viacerými tónmi za sebou; stiahne sa, až keď naň niekto hrá.
// Tabuľku Z vyrába nahravky.mjs: [výška tónu, začiatok v s, dĺžka v s]; výška od 1000 je celá zahraná fráza a štvrté číslo jej čas v pesničke
import Z from './nahravky.json' with { type: 'json' };
// f súbor, g sila, a nábeh, r dozvuk po pustení, sk koľko z pomalého nábehu nahrávky preskočí krátky tón, e ozvena, u koľko najviac znie (drnkacie doznievajú samy), w šírka vibrata pri dlhom tóne
export const HL = {
  husle: { g: 1.15, a: .012, r: .07, sk: .11, e: .5, w: .004 }, gajdy: { g: 1.2, a: .006, r: .03 }, flauta: { g: 1.25, a: .02, r: .12, sk: .03, e: .5 }, fujara: { g: 1.45, a: .03, r: .3, e: .8 },
  trubka: { g: 1.15, a: .006, r: .06, e: .35 }, saxofon: { g: 1.2, a: .01, r: .1, e: .3 }, ninera: { g: 1.25, a: .015, r: .06, sk: .08 }, tuba: { g: 3, a: .01, r: .08 }, harmonika: { g: .85, a: .015, r: .07, sk: .03 },
  gitara: { g: .9, a: .003, r: .35, d: 1, e: .35 }, ukulele: { f: 'gitara', g: .8, a: .002, r: .12, d: 1, u: .7 }, kontrabas: { g: 1.5, a: .003, r: .12, d: 1 }, harfa: { g: 1.15, a: .003, r: .9, d: 1, e: .5 }, piano: { g: 1.15, a: .002, r: .28, d: 1, e: .2 },
  xylofon: { g: 1.05, a: .001, r: .4, d: 1, e: .2 }, zvonky: { g: .75, a: .001, r: .9, d: 1, e: .5 }, bicie: {}, triangel: { f: 'bicie' }, bubienok: { f: 'bicie' }, gong: { f: 'bicie' }, bubon: { f: 'bicie' }
};
let ac, bus, ech, sat; const B = {}, poradie = []; export const pripoj = (c, b, e) => { if (ac !== c) { for (const k in B) delete B[k]; poradie.length = 0; } ac = c; bus = b; ech = e;
  // presýtenie pre veľký bubon: pridá vyššie tóny, aby ho bolo počuť aj z malého reproduktora
  const K = new Float32Array(1025), g = c.createGain(); for (let i = 0; i < 1025; i++) K[i] = Math.tanh((i / 512 - 1) * 3.4) * .95 + (i / 512 - 1) ** 2 * .12; sat = c.createWaveShaper(); sat.curve = K; g.gain.value = 1.5; const f = c.createBiquadFilter(), p = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 85; p.type = 'peaking'; p.frequency.value = 420; p.Q.value = .5; p.gain.value = 11; sat.connect(f); f.connect(p); p.connect(g); g.connect(b); };
const sub = id => HL[id] && (HL[id].f || id);
// 0 nič, 1 sťahuje sa, 2 pripravené, 3 nedá sa (hrá sa náhradným zvukom)
export const nahravka = id => { const f = sub(id); return !f || !ac ? 3 : B[f]?.s || 0; };
const dekod = d => new Promise((a, b) => { const p = ac.decodeAudioData(d, a, b); p?.catch?.(b); });
export const pripravNastroj = id => {
  const f = sub(id); if (!f || !ac) return Promise.resolve(); if (B[f]) { const i = poradie.indexOf(f); if (i >= 0) poradie.push(poradie.splice(i, 1)[0]); return B[f].p; }
  const q = B[f] = { s: 1 }; q.p = fetch(`zvuky/${f}.mp3?${Z.v}`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(dekod).then(b => {
    // prehliadače dávajú pred mp3 rôzne dlhé ticho: skutočný začiatok je prvý počuteľný kúsok
    const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .02) i++; q.o = i / b.sampleRate - Z[f][0][1]; q.b = b; q.s = 2; poradie.push(f); while (poradie.length > 12) delete B[poradie.shift()];
  }).catch(() => { q.s = 3; setTimeout(() => { if (B[f] === q) delete B[f]; }, 20000); }); return q.p;
};
// jeden kúsok nahrávky: i ktorý tón, sp rýchlosť, t začiatok (záporný = už mal znieť, hrá sa od toho miesta), dl dĺžka, v sila
const kus = (f, i, sp, t, dl, v, h = {}) => {
  const q = B[f], z = Z[f][i], s = ac.createBufferSource(), g = ac.createGain(), T = ac.currentTime + Math.max(0, t) + .004, sk = t < 0 ? -t * sp : h.sk && dl < .35 ? h.sk : 0, naj = (z[2] - sk) / sp, r = h.r || .05, L = Math.min(dl + Math.min(0, t) + r, naj); s.buffer = q.b; s.playbackRate.value = sp;
  if (h.w && dl > .3) { const o = ac.createOscillator(), w = ac.createGain(); o.frequency.value = 5.8; w.gain.setValueAtTime(0, T); w.gain.linearRampToValueAtTime(h.w * sp, T + .3); o.connect(w); w.connect(s.playbackRate); o.start(T); o.stop(T + L); }
  const a = h.a || .002; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + a); const k = Math.max(a, L - r); g.gain.setValueAtTime(v, T + k); g.gain.setTargetAtTime(0, T + k, r / 3.5); s.connect(g); g.connect(h.bus || bus); if (h.e && ech) { const w = ac.createGain(); w.gain.value = h.e; g.connect(w); w.connect(ech); } s.start(T, Math.max(0, z[1] + q.o + sk), L * sp + .05); s.onended = () => g.disconnect();
};
const naj = (f, m) => { let b = 0; Z[f].forEach((z, i) => { if (Math.abs(z[0] - m) < Math.abs(Z[f][b][0] - m)) b = i; }); return b; }, bic = m => Z.bicie.findIndex(z => z[0] === m), R = Math.random;
const UDER = {
  // veľký bubon: blana, hlboké telo a krátke plesnutie, aby ho bolo počuť aj z telefónu
  bubon: (t, v, k) => { const h = { bus: sat, r: .12 }; if (k === 0) { kus('bicie', bic(136), .85, t, 1.1, .75 * v, h); kus('bicie', bic(148), 1, t, .5, .55 * v, h); kus('bicie', bic(38), .45, t, .34, .6 * v, h); kus('bicie', bic(148), 2.4, t, .14, 2 * v); } else { kus('bicie', bic(140), 1.1, t, .5, .55 * v, h); kus('bicie', bic(148), 1.35, t, .25, .45 * v, h); kus('bicie', bic(38), .62, t, .15, .3 * v, h); kus('bicie', bic(148), 3, t, .1, .8 * v); } },
  bubienok: (t, v) => { kus('bicie', bic(R() < .5 ? 38 : 40), .98 + R() * .05, t, .24, 2.6 * v ** 1.2); }, triangel: (t, v, k) => kus('bicie', bic(k ? 81 : 80), 1, t, k ? 1.8 : .3, 3 * v),
  gong: (t, v, k) => { kus('bicie', bic(49), .3, t, 5, 1.5 * v, { r: 1.4 }); kus('bicie', bic(136), .5, t, 1.6, .9 * v); if (k !== 3) kus('bicie', bic(52), .22, t + .05, 4, .8 * v, { r: 1.2 }); }
};
const FRAZA = { g: 1.1, a: .02, r: .12, e: .6 };
// zahrá tón nahrávkou; false = nahrávka ešte nie je, treba náhradný zvuk
export const zahraj = (id, m, t, d, v, k) => { const f = sub(id); if (!f || B[f]?.s !== 2) return false; if (UDER[id]) { UDER[id](t, v, k); return true; } const h = m >= 1000 ? FRAZA : HL[id], i = naj(f, m), sp = 2 ** ((m - Z[f][i][0]) / 12); kus(f, i, sp, t, h.d ? Math.min(h.u || 9, Math.max(d, .12)) : d, v * h.g, h); return true; };
// bručiaci spodný tón gájd a ninery: dlhé kúsky sa prelínajú
export const drz = (id, M, t, d, v) => { if (B[sub(id)]?.s !== 2) return false; const f = sub(id); for (const m of M) { const i = naj(f, m), sp = 2 ** ((m - Z[f][i][0]) / 12), c = Z[f][i][2] / sp - .3; for (let u = 0; u < d; u += c) kus(f, i, sp, t + u, Math.min(c + .02, d - u), v, { a: u ? .28 : id === 'gajdy' ? .06 : .2, r: .28 }); } return true; };
