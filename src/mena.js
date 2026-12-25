// Mená a vety pre verejnú verziu. Meno je zo zoznamu alebo vlastné, ktoré prejde filtrom (slova.js); vety sú len zo zoznamu. Čo neprejde, sa u ostatných nikdy nezobrazí.
import { JAZYK, __L } from './jazyk.js'; import { vhodne } from './slova.js';
export const BOT = ['Knedlík', 'Pišta', 'Žuvačka', 'Gombík', 'Bublina'];
const M = 'Veselý Rýchly Smelý Huňatý Ospalý Hladný Bystrý Tichý Šikovný Usmiaty Snehový Mlsný Ušatý Strapatý Žiarivý Dúhový Hravý Statočný Pružný Zvedavý Kockatý Mäkký Malý Veľký Letný Zimný Sladký Divoký Zlatý Čudný'.split(' '), F = M.map(m => m.replace(/ý$/, 'á').replace(/y$/, 'a'));
const CH = 'Bupík Zajko Macko Ježko Kocúrik Psík Mráčik Koláčik Škriatok Dráčik Tučniak Bobor Krtko Vrabček Motýľ Slimáčik Hríbik Kamienok Gombík Perníček Banánik Orieštek Havko Šušeň Chrobáčik Krokodíl Lenivec Kaktus Rohlíček Balónik'.split(' '), DI = 'Líška Sovička Včielka Lienka Žabka Jahôdka Hviezda Vločka Kvapka Perinka Čučka Veverička Ovečka Kačička Rybka Žirafa Koza Mrkva Tekvička Palacinka Ponožka Čerešňa Myška Lama'.split(' ');
const any = a => a[Math.floor(Math.random() * a.length)], SM = new Set(M), SF = new Set(F), SCH = new Set(CH), SDI = new Set(DI);
// v inom jazyku sa meno ukáže preložené, v databáze ostáva slovenské
const slova = L => __L(L.join(' ')).split(' '), CUDZIE = () => { const p = slova(M), ch = slova(CH), di = slova(DI), k = (a, r) => JAZYK === 'de' ? a.replace(/e$/, '') + r : a, V = new Map(BOT.map(b => ['🤖 ' + b, '🤖 ' + __L(b)])); M.forEach((m, i) => { CH.forEach((c, j) => V.set(m + ' ' + c, k(p[i], 'er') + ' ' + ch[j])); DI.forEach((d, j) => V.set(F[i] + ' ' + d, k(p[i], 'e') + ' ' + di[j])); }); return V; };
let TAM = null, SPAT = null; export const zobraz = n => JAZYK === 'sk' ? n : (TAM ||= CUDZIE()).get(n) ?? n, kanon = n => JAZYK === 'sk' ? n : (SPAT ||= new Map([...(TAM ||= CUDZIE())].map(([a, b]) => [b, a]))).get(n) ?? n;
export const noveMeno = () => zobraz(Math.random() < .55 ? any(M) + ' ' + any(CH) : any(F) + ' ' + any(DI));
export const dobre = q => { const n = kanon(q); const [a, b, c] = typeof n === 'string' ? n.split(' ') : []; return c === undefined && (SM.has(a) && SCH.has(b) || SF.has(a) && SDI.has(b)); };
const BOTI = new Set(BOT.map(n => '🤖 ' + n));
export const meno = n => dobre(n) || BOTI.has(n) || vhodne(n) ? n : 'Bupík';
export const FRAZY = ['Ahoj! 👋', 'Poď so mnou!', 'Pomôžeš mi?', 'Ideme stavať! 🔨', 'Hráme spolu? 🎲', 'Ďakujem! 💛', 'Super! 🎉', 'Počkaj ma!', 'Kde si?', 'Poďme do oblakov! ☁️', 'Pozor, škriatok! 🧝', 'Ideme na more! ⛵', 'Haha! 😄', 'Prepáč! 🙈', 'Áno!', 'Nie!', 'Som hladný 🍰', 'Dobrú noc! 🌙'];
const SFR = new Set(FRAZY); export const veta = t => typeof t !== 'string' ? '' : SFR.has(t) ? t : (t.match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu) || []).slice(0, 4).join('');
