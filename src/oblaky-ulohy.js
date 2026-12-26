// Oblačné mesto: kto tam býva, čo potrebuje a čo sa dá kúpiť za hviezdičky.
export const ULOHY = [
  { id: 'posta', i: '✉️', n: 'Rozlietaná pošta', kto: 'Poštár Pierko', p: [5, 6.4], txt: 'Kýchol som a päť listov mi dostalo krídla! Jeden je pre babičku a babička nerada čaká. Pochytáš ich?', znova: 'Hapčí! Prepáč. Už zasa lietajú. Pochytáš ich ešte raz?', ako: '✉️ Listy krúžia nad oblakmi. Na malej mape ich vidíš, dobehni k nim.', ok: 'Babička dostala svoj list. Píše, že máš jesť viac koláčov.' },
  { id: 'metla', i: '🧹', n: 'Hviezdy na zemi', kto: 'Upratovačka Iskrička', p: [-6.5, 10], txt: 'V noci padali hviezdy a kto to má pozametať? No predsa my dvaja! Dvanásť kúskov, sú všade.', znova: 'Zasa napadalo. Hviezdy sú horšie ako omrvinky. Pomôžeš?', ako: '⭐ Prejdi cez každú hviezdu a máš ju. Mapa ti ukáže, kde ležia.', ok: 'Čisto ako v nebi! Vlastne… sme v nebi.' },
  { id: 'veternik', i: '💨', n: 'Lenivý veterník', kto: 'Mlynár Fúkač', p: [-9.5, 2.5], txt: 'Veterník zaspal a bez vetra nebude cukrová vata! Obehni ho päťkrát dookola, nech sa zobudí.', znova: 'Zase drichme. Päť koliečok a je hore!', ako: '💨 Behaj okolo veterníka stále tým istým smerom.', ok: 'Fúúú! Vietor je späť a vata sa točí.' },
  { id: 'duha', i: '🎨', n: 'Farby pre dúhu', kto: 'Maliar Kvapka', p: [18, 29.5], txt: 'Mám namaľovať dúhu, ale vedierka mi odplávali. Prines ich v správnom poradí: červená, oranžová, žltá, zelená, modrá, tmavomodrá, fialová.', znova: 'Včerajšia dúha sa vypila. Namaľujeme novú?', ako: '🌈 Najprv červená! Hore na obrazovke vidíš, ktorá farba je na rade.', ok: 'Sedem farieb a ani jedna kvapka vedľa. Skoro.' },
  { id: 'ovecky', i: '🐑', n: 'Oblačné ovečky', kto: 'Pastierka Chumáčka', p: [-28.5, -1.5], txt: 'Moje ovečky si myslia, že sú obláčiky, a rozutekali sa. Postav sa za ne a ony pobežia do ohrádky.', znova: 'Rozutekali sa znova. Tvária sa, že oni nič. Pomôžeš?', ako: '🐑 Ovečky pred tebou utekajú. Zažeň všetkých päť do ohrádky.', ok: 'Všetky doma! Jedna už spí a počíta ľudí.' },
  { id: 'harfa', i: '🎶', n: 'Oblačná melódia', kto: 'Harfista Tónko', p: [35.9, -9.55], txt: 'Zahrám ti melódiu a ty ju zopakuješ. Tri kolá, každé o tón dlhšie. Kto to zvládne, dostane odo mňa harfu!', znova: 'Mám nové melódie. Zahráme si?', ako: '🎶 Počúvaj, ktoré struny svietia, a potom ich zahraj.', ok: 'Krásne! Aj obláčiky stíchli.' },
  { id: 'hromko', i: '⛈️', n: 'Zamračený Hromko', kto: 'Hromko', p: [-23.6, 32.6], v: 4.6, txt: 'Hrrrm. Mám zlú náladu a neviem prečo. Vraj pomáhajú vtipy. Skús ma rozosmiať. Tri vtipy, nie menej.', znova: 'Hi hi, prišli nové vtipy? Sem s nimi!', ako: '', ok: 'Hahaha! Prší mi od smiechu. Pozri, už som celý biely!' },
  { id: 'lampy', i: '🏮', n: 'Hviezdne lampáše', kto: 'Svetluška Lucka', p: [9.5, -5], txt: 'Päť lampášov na piatich miestach a všetky majú svietiť naraz. Svetielko vydrží chvíľku, tak rýchlo, rýchlo!', znova: 'Zotmelo sa im. Rozsvietiš ich ešte raz?', ako: '🏮 Dobehni k všetkým piatim lampášom, kým prvý nezhasne.', ok: 'Mesto svieti! Aj spáči už vidia, kde majú posteľ.' },
  { id: 'skryvacka', i: '🙈', n: 'Schovávačka', kto: 'Smejko', p: [-5, -5.5], txt: 'Mojich päť kamarátov sa schovalo do obláčikov. Nikdy ich nenájdeš! Teda… ak sa zasa nezačnú chichotať.', znova: 'Tentoraz majú lepšie skrýše. Vraj. Ideš hľadať?', ako: '🙈 Choď za chichotom. Schovaní sú za domami a stromami.', ok: 'Všetci nájdení! Nabudúce si zapcháme ústa vatou.' },
  { id: 'obruce', i: '🪽', n: 'Let cez obruče', kto: 'Letec Víchor', p: [5.5, -10.5], txt: 'Pozri na ten nadýchaný obláčik vzadu. Skočíš naň a vymrští ťa! Preleť všetkých deväť obručí, až na najvyšší oblak a späť.', znova: 'Ideš prekonať svoj čas? Vietor je dobrý!', ako: '🪽 Skoč na ružový obláčik ⏫ a mier do zlatej obruče, ktorá pulzuje.', ok: 'To bol let! A to nemáš ani motor.' },
  { id: 'mesiac', i: '🌙', n: 'Nespavý Mesiačik', kto: 'Mesiačik', p: [-.2, -40.6], v: 6.6, txt: 'Nemôžem zaspať, a pritom ráno mám ísť spať! Prinesieš mi teplé mlieko z obchodíka, vankúš od Chumáčky a uspávanku od Tónka?', znova: 'Zasa som hore. Mlieko, vankúš a uspávanka, poznáš to.', ako: '🌙 Mlieko má obchodík, vankúš Chumáčka a uspávanku Tónko.', ok: 'Zíííív. Ďakujem. Chrrr…' }
];
export const OBCHOD = [['mracik', 8], ['kridlik', 12], ['mesiac', 14], ['duhplast', 16], ['vzducholod', 18], ['pegas', 20], ['hviezdar', 22], ['mesbrnenie', 24], ['kometa', 26], ['stuha', 28], ['ziara', 30], ['hvsaty', 32], ['vzdzamok', 36], ['obkridla', 40]];
export const LISTY = [[-14, -2], [33, -9], [10, 15], [-32, -2], [20, 34]];
// otázka, správna odpoveď a dve vedľa
export const VTIPY = [
  ['Prečo oblak nechodí do školy?', 'Lebo sa stále rozplýva!', 'Lebo má autobus.', 'Lebo je streda.'],
  ['Čo povie jedna kvapka druhej?', 'Dve sme už mláka!', 'Koľko je hodín?', 'Kde máš topánky?'],
  ['Čo si dá hrom na raňajky?', 'Bum-bum-kašu!', 'Polievku.', 'Nič, je utorok.'],
  ['Prečo slnko nenosí čiapku?', 'Zhorela by mu!', 'Nemá ju rado.', 'Stratilo ju v lese.'],
  ['Kam chodia ovečky na dovolenku?', 'Na Béééharské ostrovy!', 'K babke.', 'Nikam, majú prácu.'],
  ['Čo robí vietor, keď sa nudí?', 'Pofukuje si!', 'Umýva riad.', 'Číta noviny.'],
  ['Prečo snehuliak nemá rád saunu?', 'Vyšiel by z nej ako čaj!', 'Je tam tma.', 'Nemá uterák.'],
  ['Ako volá mesiac na slnko?', 'Vstávaj, idem spať!', 'Dobrú chuť!', 'Pozor, schod!']
];
