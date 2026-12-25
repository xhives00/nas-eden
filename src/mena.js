// Mená a vety pre verejnú verziu: vyberajú sa, nepíšu. Cudzie meno alebo veta mimo zoznamu sa u ostatných nikdy nezobrazí.
const M = 'Veselý Rýchly Smelý Huňatý Ospalý Hladný Bystrý Tichý Šikovný Usmiaty Snehový Mlsný Ušatý Strapatý Žiarivý Dúhový Hravý Statočný Pružný Zvedavý Kockatý Mäkký Malý Veľký Letný Zimný Sladký Divoký Zlatý Čudný'.split(' '), F = M.map(m => m.replace(/ý$/, 'á').replace(/y$/, 'a'));
const CH = 'Bupík Zajko Macko Ježko Kocúrik Psík Mráčik Koláčik Škriatok Dráčik Tučniak Bobor Krtko Vrabček Motýľ Slimáčik Hríbik Kamienok Gombík Perníček Banánik Orieštek Havko Šušeň Chrobáčik Krokodíl Lenivec Kaktus Rohlíček Balónik'.split(' '), DI = 'Líška Sovička Včielka Lienka Žabka Jahôdka Hviezda Vločka Kvapka Perinka Čučka Veverička Ovečka Kačička Rybka Žirafa Koza Mrkva Tekvička Palacinka Ponožka Čerešňa Myška Lama'.split(' ');
const any = a => a[Math.floor(Math.random() * a.length)], SM = new Set(M), SF = new Set(F), SCH = new Set(CH), SDI = new Set(DI);
export const noveMeno = () => Math.random() < .55 ? any(M) + ' ' + any(CH) : any(F) + ' ' + any(DI);
export const dobre = n => { const [a, b, c] = typeof n === 'string' ? n.split(' ') : []; return c === undefined && (SM.has(a) && SCH.has(b) || SF.has(a) && SDI.has(b)); };
const BOTI = new Set(['Knedlík', 'Pišta', 'Žuvačka', 'Gombík', 'Bublina'].map(n => '🤖 ' + n));
export const meno = n => dobre(n) || BOTI.has(n) ? n : 'Bupík';
export const FRAZY = ['Ahoj! 👋', 'Poď so mnou!', 'Pomôžeš mi?', 'Ideme stavať! 🔨', 'Hráme spolu? 🎲', 'Ďakujem! 💛', 'Super! 🎉', 'Počkaj ma!', 'Kde si?', 'Poďme do oblakov! ☁️', 'Pozor, škriatok! 🧝', 'Ideme na more! ⛵', 'Haha! 😄', 'Prepáč! 🙈', 'Áno!', 'Nie!', 'Som hladný 🍰', 'Dobrú noc! 🌙'];
const SFR = new Set(FRAZY); export const veta = t => typeof t !== 'string' ? '' : SFR.has(t) ? t : (t.match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu) || []).slice(0, 4).join('');
