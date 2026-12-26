// kľúče vino, pivo, chmel a koktail ostali zo starších verzií, aby rozohrané záhrady neprišli o zásoby a stavby; dnes je to mušt, kytica, kvety a smoothie
import { prid } from './jazyk.js';
export const ITEMS = {
  drevo: ['Drevo', '🪵'], kamen: ['Kameň', '🪨'], zlatak: ['Zlatý kameň', '✨'], hlina: ['Hlina', '🟤'], slama: ['Slama', '🌾'], voda: ['Voda', '💧'], uhlie: ['Uhlie', '⚫'],
  dosky: ['Dosky', '📐'], tehly: ['Tehly', '🧱'], kvadre: ['Kamenné kvádre', '⬜'], zlkvadre: ['Zlaté kvádre', '🟨'],
  zito: ['Žito', '🌱'], hrozno: ['Hrozno', '🍇'], muka: ['Múka', '🥣'], chlieb: ['Chlieb', '🍞'], vino: ['Hroznový mušt', '🧃'], vajce: ['Vajíčka', '🥚'], kolac: ['Koláč', '🥧'], vlna: ['Vlna', '🧶'], pierko: ['Pávie pierko', '🪶'], svetre: ['Smiešny sveter', '🧥'], ovocie: ['Ovocie', '🍓'], mlieko: ['Mlieko', '🥛'],
  ryba: ['Rybka', '🐟'], pecena: ['Pečená rybka', '🍢'], kokos: ['Kokos', '🥥'], ananas: ['Ananás', '🍍'], musla: ['Mušľa', '🐚'], krystal: ['Krištáľ', '💎'], koktail: ['Kokosové smoothie', '🥤'], chmel: ['Kvety', '🌷'], pivo: ['Kytica', '💐'],
  lad: ['Kus ľadu', '🧊'], cukrik: ['Cukríky', '🍬'], hrib: ['Svietiaci hríbik', '🍄'], banan: ['Banány', '🍌'], zmrzlina: ['Zmrzlina', '🍦'], torta: ['Obria torta', '🎂'], elixir: ['Trpasličia limonáda', '🍋'],
  ponozka: ['Stratená ponožka', '🧦'], caj: ['Ponožkový čaj', '🍵'],
  kukurica: ['Kukurica', '🌽'], popkorn: ['Popkorn', '🍿'], mrkva: ['Mrkva', '🥕'], muffin: ['Mrkvový muffin', '🧁'], plast: ['Medový plást', '🐝'], med: ['Med', '🍯']
};
// obj = koľko ostrovov už musí byť objavených, po = koľko stavieb musí stáť v záhrade; need = čo treba na stavbu, after = ktorá stavba musí stáť predtým, make = premena surovín, field/pen = pole/výbeh, r = polomer
export const BUILDS = {
  pila: { n: 'Píla', i: '🪚', r: 3, d: 'Z dreva reže dosky.', need: { drevo: 6, kamen: 4 }, make: [[{ drevo: 1 }, { dosky: 2 }]] },
  kamenar: { n: 'Kamenárstvo', i: '⛏️', r: 3, after: 'pila', d: 'Z kameňa robí rovné kvádre.', need: { dosky: 6, kamen: 6 }, make: [[{ kamen: 2 }, { kvadre: 1 }], [{ zlatak: 2 }, { zlkvadre: 1 }]] },
  tehelna: { n: 'Tehelňa', i: '🧱', r: 3, after: 'pila', d: 'Z hliny, slamy a uhlia páli tehly.', need: { kamen: 8, hlina: 6, dosky: 4 }, make: [[{ hlina: 2, slama: 1, uhlie: 1 }, { tehly: 3 }]] },
  sklad: { n: 'Sklad', i: '📦', r: 3, after: 'kamenar', d: 'Odložíte si sem suroviny a kedykoľvek ich zase vyberiete.', need: { dosky: 12, kvadre: 6, tehly: 6 }, sklad: 1 },
  zitne: { n: 'Žitné pole', i: '🌾', r: 4, after: 'pila', d: 'Polejte ho a vyrastie žito.', need: { dosky: 4, hlina: 4, voda: 2 }, field: ['zito', 6, 45] },
  vinohrad: { n: 'Vinohrad', i: '🍇', r: 4, after: 'zitne', d: 'Polejte ho a dozrie hrozno.', need: { dosky: 8, hlina: 6, voda: 4 }, field: ['hrozno', 6, 60] },
  mlyn: { n: 'Veterný mlyn', i: '🌬️', r: 3, after: 'zitne', d: 'Zo žita melie múku.', need: { dosky: 10, kvadre: 6, tehly: 4 }, make: [[{ zito: 2 }, { muka: 1 }]] },
  pekaren: { n: 'Pekáreň', i: '🥖', r: 3, after: 'mlyn', d: 'Pečie chlieb a koláče.', need: { tehly: 12, dosky: 6, kvadre: 4 }, make: [[{ muka: 1, voda: 1, uhlie: 1 }, { chlieb: 2 }], [{ muka: 1, vajce: 2, uhlie: 1 }, { kolac: 1 }]] },
  vinaren: { n: 'Muštáreň', i: '🧃', r: 3, after: 'vinohrad', d: 'Z hrozna lisuje sladký mušt. Dodá silu za dvoch.', need: { kvadre: 8, dosky: 10, tehly: 6 }, make: [[{ hrozno: 3 }, { vino: 1 }]] },
  chmelnica: { n: 'Kvetinové pole', i: '🌷', r: 4, after: 'zitne', d: 'Polejte ho a rozkvitne na všetky farby.', need: { dosky: 4, hlina: 6, voda: 4 }, field: ['chmel', 6, 55] },
  pivovar: { n: 'Kvetinárstvo', i: '💐', r: 3, after: 'chmelnica', d: 'Viaže voňavé kytice. Kto si privonia, tomu rastú pod nohami kvietky.', need: { tehly: 8, dosky: 8, kvadre: 4 }, make: [[{ chmel: 3, slama: 1, voda: 1 }, { pivo: 2 }]] },
  kukurica: { n: 'Kukuričné pole', i: '🌽', r: 4, after: 'vinohrad', d: 'Polejte ho a vyrastie kukurica vyššia než ty.', need: { dosky: 6, hlina: 8, voda: 4 }, field: ['kukurica', 6, 50] },
  popkornaren: { n: 'Popkornáreň', i: '🍿', r: 3, after: 'kukurica', d: 'Puká popkorn. Kto si zobne, tomu dajú zvieratá všetkého dvakrát toľko.', need: { tehly: 8, dosky: 8, kvadre: 2 }, make: [[{ kukurica: 2, uhlie: 1 }, { popkorn: 2 }]] },
  mrkvy: { n: 'Mrkvové pole', i: '🥕', r: 4, after: 'kurin', d: 'Polejte ho. Mrkva rastie najrýchlejšie zo všetkých.', need: { dosky: 6, hlina: 8, voda: 6 }, field: ['mrkva', 6, 40] },
  muffinaren: { n: 'Muffináreň', i: '🧁', r: 3, after: 'pekaren', d: 'Pečie mrkvové muffiny. Po nich skáčeš dvakrát za sebou ako zajac.', need: { tehly: 10, dosky: 8, mrkva: 4 }, make: [[{ mrkva: 2, muka: 1, vajce: 1 }, { muffin: 2 }]] },
  vcelin: { n: 'Včelín', i: '🐝', r: 4, after: 'chmelnica', d: 'Včely lietajú po kvetoch a plnia úle. Vyberieš plásty a vytočíš z nich med.', need: { dosky: 10, slama: 6, chmel: 6 }, field: ['plast', 4, 50], daj: { voda: 1, chmel: 1 }, make: [[{ plast: 2 }, { med: 1 }]] },
  kurin: { n: 'Kurín', i: '🐔', r: 4, after: 'zitne', d: 'Kŕmte sliepky a možno príde vzácna.', need: { dosky: 8, slama: 6 }, pen: ['sliepka', { zito: 1 }, { vajce: 1 }] },
  ovcin: { n: 'Ovčinec', i: '🐑', r: 4, after: 'kurin', d: 'Šťastné ovečky dávajú vlnu.', need: { dosky: 10, slama: 6, kvadre: 2 }, pen: ['ovecka', { slama: 1, voda: 1 }, { vlna: 1 }] },
  pavy: { n: 'Pávia záhrada', i: '🦚', r: 4, after: 'kurin', d: 'Ak sa pávy majú dobre, príde farebný.', need: { zlkvadre: 2, dosky: 8, voda: 4 }, pen: ['pav', { zito: 1, voda: 1 }, { pierko: 1 }] },
  poniky: { n: 'Poníkovo', i: '🐴', r: 4, after: 'ovcin', d: 'Vraj sem občas príde jednorožec.', need: { dosky: 14, slama: 8, kvadre: 4 }, pen: ['ponik', { zito: 1, slama: 1 }, { ovocie: 2 }] },
  pagoda: { n: 'Dračia pagoda', i: '🐲', r: 3.5, after: 'molo', plan: 1, d: 'Býva v nej čínsky drak. Odvezie päť kamarátov naraz a poletí, kam len budete chcieť.', need: { tehly: 16, dosky: 16, zlkvadre: 6, krystal: 4, pierko: 3, vlna: 3 } },
  kozy: { n: 'Kozí dvor', i: '🐐', r: 4, after: 'kurin', d: 'Kozy dávajú mlieko a skúšajú zjesť plot.', need: { dosky: 10, slama: 4, kamen: 4 }, pen: ['koza', { slama: 1, voda: 1 }, { mlieko: 1 }] },
  prasata: { n: 'Prasací raj', i: '🐷', r: 4, after: 'ovcin', d: 'Prasatá ryjú a občas vyryjú zlatý kameň.', need: { dosky: 12, hlina: 8, voda: 6 }, pen: ['prasa', { zito: 1, voda: 1 }, { zlatak: 1 }] },
  kravy: { n: 'Kravín', i: '🐮', r: 4, after: 'prasata', d: 'Najrýchlejšia krava široko-ďaleko.', need: { dosky: 16, slama: 10, kvadre: 6 }, pen: ['krava', { slama: 2, voda: 1 }, { mlieko: 2 }] },
  krajcir: { n: 'Pletiareň', i: '🧶', r: 3, after: 'ovcin', d: 'Pletie smiešne svetre.', need: { dosky: 8, tehly: 8 }, make: [[{ vlna: 2 }, { svetre: 1 }]] },
  domcek: { n: 'Domček', i: '🏡', r: 3, after: 'tehelna', d: 'Môže byť tvojím domovom. Dá sa v ňom zdriemnuť a odvšadiaľ sa sem vrátiš cez 🎒.', need: { tehly: 8, dosky: 8, slama: 6 } },
  ohnisko: { n: 'Ohnisko', i: '🔥', r: 2, d: 'Dá sa pri ňom sedieť, opekať marshmallow, počúvať vtipy a piecť rybky.', need: { drevo: 4, kamen: 4 }, make: [[{ ryba: 1, drevo: 1 }, { pecena: 1 }]] },
  stromcek: { n: 'Vianočný strom', i: '🎄', r: 2.5, d: 'Veľký, svietiaci a náš. Občas sa pod ním objavia darčeky.', need: { drevo: 8, slama: 4, zlatak: 2 } },
  fontana: { n: 'Fontána', i: '⛲', r: 2.5, after: 'kamenar', d: 'Zlietajú sa k nej motýle a vtáčiky. Postoj chvíľu ticho. A hoď do nej kamienok na šťastie.', need: { kvadre: 6, voda: 6 } },
  tabula: { n: 'Tabuľa', i: '🪧', r: .8, after: 'pila', d: 'Napíš na ňu, čo len chceš, a postav ju hocikam.', need: { dosky: 2 }, hned: 1 },
  lampas: { n: 'Lampáš', i: '🏮', r: 1, after: 'pila', d: 'Škriatkovia sa boja svetla. Stavby okolo neho nechajú v noci na pokoji.', need: { dosky: 2, uhlie: 1 } },
  lavicka: { n: 'Lavička', i: '🪑', r: 1.4, after: 'pila', d: 'Kto si na nej oddýchne, dlho rýchlo behá. Vo dvojici ešte dlhšie.', need: { dosky: 3 } },
  molo: { n: 'Lodenica', i: '⛵', r: 4, after: 'pila', po: 12, d: 'Postavte ju na brehu mora. Hneď pri nej kotví loď Kačica pre štyroch a s ňou sa dá plávať na všetky ostrovy.', need: { dosky: 36, drevo: 20, kamen: 10, kvadre: 8, tehly: 6 }, sea: 1 },
  // loď sa už nestavia zvlášť, patrí k lodenici; staršie servery ju ešte majú
  lod: { n: 'Loď Kačica', i: '⛵', r: 2.4, after: 'molo', stare: 1, d: 'Postaví sa pri lodenici. Zmestia sa do nej štyria a dopláva až na iný ostrov.', need: { dosky: 20, drevo: 10, vlna: 4, kvadre: 2 }, dock: 1 },
  korab: { n: 'Pirátska loď', i: '🏴‍☠️', r: 6, after: 'molo', d: 'Veľká trojstĺpová nádhera pre siedmich. Ty stojíš pri kormidle, kamaráti sedia na palube aj v koši na stožiari a z boku strieľajú konfety.', need: { dosky: 80, drevo: 60, vlna: 24, kvadre: 24, zlkvadre: 10, krystal: 8 }, dock: 1 },
  koktail: { n: 'Kokosový stánok', i: '🥤', r: 3, after: 'molo', isle: 'ostrov', d: 'Mieša ovocné smoothie, po ktorom za tebou svieti dúha.', need: { drevo: 8, kokos: 4, slama: 6 }, make: [[{ kokos: 1, ananas: 1 }, { koktail: 1 }]] },
  kapybary: { n: 'Kapybarie kúpele', i: '🦫', r: 4, after: 'molo', isle: 'ostrov', d: 'Kapybary sú v pohode. Vždy.', need: { dosky: 10, kamen: 8, voda: 4 }, pen: ['kapybara', { ananas: 1 }, { ovocie: 2 }] },
  korytnacky: { n: 'Korytnačia pláž', i: '🐢', r: 4, after: 'molo', isle: 'ostrov', d: 'Nikam sa neponáhľajú. Nosia mušle a vo vode sú rýchle.', need: { dosky: 8, musla: 4, voda: 4 }, pen: ['korytnacka', { ryba: 1 }, { musla: 1 }] },
  papagaje: { n: 'Papagájovo', i: '🦜', r: 4, after: 'molo', isle: 'ostrov', d: 'Všetko zopakujú. Pozor, čo hovoríš.', need: { drevo: 8, kokos: 3, slama: 4 }, pen: ['papagaj', { kokos: 1 }, { pierko: 1 }] },
  majak: { n: 'Maják', i: '🗼', r: 3, after: 'molo', d: 'V noci svieti na celé more. Zhora uvidíš celý svet a na mape sa ukážu skryté veci.', need: { kvadre: 10, krystal: 4, tehly: 8 } },
  tucniaky: { n: 'Tučniačia škôlka', i: '🐧', r: 4, after: 'molo', isle: 'lad', d: 'Na suchu sa kolíšu, vo vode a na snehu sú rakety.', need: { lad: 6, dosky: 8, ryba: 2 }, pen: ['tucniak', { ryba: 1 }, { lad: 2 }] },
  iglu: { n: 'Zmrzlináreň Iglu', i: '🍦', r: 3, after: 'molo', isle: 'lad', d: 'Zmrzlina, po ktorej letíš ako fujavica a mrzne za tebou cesta.', need: { lad: 10, dosky: 6, kamen: 4 }, make: [[{ lad: 1, mlieko: 1, ovocie: 1 }, { zmrzlina: 2 }]] },
  medvede: { n: 'Medvedíkovo', i: '🧸', r: 4, after: 'molo', isle: 'cuk', d: 'Gumené medvedíky. Pružia a sladko voňajú.', need: { cukrik: 6, dosky: 8, ovocie: 4 }, pen: ['medvedik', { ovocie: 1 }, { cukrik: 2 }] },
  cukraren: { n: 'Cukráreň', i: '🎂', r: 3, after: 'molo', isle: 'cuk', d: 'Kto zje obriu tortu, na minútu z neho bude obor.', need: { cukrik: 10, tehly: 6, dosky: 6 }, make: [[{ cukrik: 2, muka: 1, vajce: 1 }, { torta: 1 }]] },
  draky: { n: 'Dračie hniezdo', i: '🐉', r: 4, after: 'molo', obj: 3, isle: 'hrib', d: 'Kto sa s dráčikmi spriatelí, bude lietať.', need: { hrib: 6, krystal: 4, kamen: 8 }, pen: ['drak', { uhlie: 1 }, { krystal: 1 }] },
  kotol: { n: 'Čarovný kotol', i: '🍋', r: 3, after: 'molo', isle: 'hrib', d: 'Varí limonádu, po ktorej si na minútu malý ako trpaslík a skáčeš ako blcha.', need: { hrib: 8, kvadre: 4, uhlie: 4 }, make: [[{ hrib: 1, ovocie: 1, voda: 1 }, { elixir: 1 }]] },
  opice: { n: 'Opičia posádka', i: '🐒', r: 4, after: 'molo', isle: 'pir', d: 'Kapitánovi zjedli všetky banány. Teraz hľadajú prácu.', need: { banan: 6, drevo: 10, dosky: 6 }, pen: ['opica', { banan: 1 }, { kokos: 2 }] },
  cajnik: { n: 'Čajovňa U krivej ponožky', i: '🫖', r: 3, after: 'molo', isle: 'skr', d: 'Varí ponožkový čaj. Kto ho vypije, na minútu je z neho škriatok.', need: { ponozka: 6, tehly: 4, voda: 4 }, make: [[{ ponozka: 1, voda: 1, ovocie: 1 }, { caj: 1 }]] },
  turbodrom: { n: 'Turbodrom', i: '🐌', r: 4, after: 'molo', isle: 'skr', d: 'Najrýchlejšie slimáky na svete. Kto im namontoval turbo, to nikto nevie.', need: { ponozka: 4, dosky: 8, slama: 6 }, pen: ['turbo', { ovocie: 1 }, { ponozka: 1 }] },
  delo: { n: 'Konfetové delo', i: '🎊', r: 3, after: 'molo', obj: 1, d: 'Fúkne ťa s kopou konfiet na ktorýkoľvek objavený ostrov alebo domov. Pristaneš ako do perín. Opice si za obsluhu pýtajú banány.', need: { kvadre: 6, dosky: 8, vlna: 2, banan: 2 } },
  zamok: { n: 'Náš zámok', i: '🏰', r: 6, after: 'pekaren', d: 'Srdce záhrady. Zvolávajú sa v ňom hostiny, na trón si môže sadnúť kráľ a každý deň je tu nová truhlica.', need: { kvadre: 20, zlkvadre: 6, tehly: 20, dosky: 20, chlieb: 6, vino: 4, kolac: 2, svetre: 2, pierko: 2, mlieko: 4 } },
  // zábavný park: neskoré stavby, hv sú hviezdičky toho, kto ich postaví (park.js)
  hojdy: { n: 'Dúhové hojdačky', i: '🌈', r: 3.8, hv: 10, d: 'Tri hojdačky pod dúhou. Zhúpni sa čo najvyššie a v najlepšom vyskoč.', need: { drevo: 60, dosky: 40, vlna: 10, slama: 30 } },
  smykla: { n: 'Slonia šmykľavka', i: '🐘', r: 3.6, hv: 12, d: 'Vylezieš slonovi na chrbát a po chobote zletíš dolu.', need: { dosky: 50, kamen: 60, kvadre: 20, hlina: 40 } },
  konicky: { n: 'Koníčkový kolotoč', i: '🎠', r: 4.8, hv: 25, d: 'Osem koníkov, každý iný. Hrá hudba a koníky poskakujú hore-dolu.', need: { dosky: 90, drevo: 80, slama: 60, vlna: 20, kvadre: 20, zlkvadre: 6 } },
  retiaz: { n: 'Reťazový kolotoč', i: '🎪', r: 5, hv: 30, d: 'Osem sedačiek na reťaziach. Čím rýchlejšie, tým vyššie letia.', need: { dosky: 80, kvadre: 50, tehly: 40, kamen: 80, uhlie: 40 } },
  kolo: { n: 'Ruské kolo', i: '🎡', r: 5, hv: 40, d: 'Pomaly ťa vynesie nad celú záhradu. V každej kabínke sú dve miesta.', need: { dosky: 120, drevo: 100, kvadre: 60, kamen: 60, uhlie: 60, zlkvadre: 8 } },
  husenka: { n: 'Húseničková dráha', i: '🐛', r: 6.8, hv: 45, d: 'Húsenica uháňa cez kopce okolo obrieho jablka. Vozí piatich naraz.', need: { dosky: 140, drevo: 120, kamen: 100, tehly: 50, uhlie: 60 } },
  aquapark: { n: 'Aquapark', i: '🛝', r: 7.2, hv: 60, d: 'Točený tobogan, dúhová šmykľavka a bazén s nafukovacími kruhmi.', need: { tehly: 90, kvadre: 90, dosky: 100, voda: 120, hlina: 80, kamen: 80 } }
};
// ako sú stavby roztriedené v okne „Čo postavíme?“; stavby z ostrovov sa pridajú samy podľa toho, na ktorý patria
export const CATS = [
  ['teraz', '✨', 'Teraz', 'Čo sa dá postaviť práve teraz'],
  ['dielne', '🪚', 'Dielne', 'Vyrábajú veci z toho, čo nazbierate, a sklad ich stráži', ['pila', 'tehelna', 'kamenar', 'sklad', 'mlyn', 'pekaren', 'vinaren', 'pivovar', 'krajcir', 'popkornaren', 'muffinaren']],
  ['polia', '🌾', 'Polia', 'Polejete, chvíľu počkáte a zožnete', ['zitne', 'vinohrad', 'chmelnica', 'vcelin', 'kukurica', 'mrkvy']],
  ['zver', '🐑', 'Zvieratá', 'Nakŕmite ich a niečo vám dajú. A dá sa na nich jazdiť', ['kurin', 'ovcin', 'kozy', 'pavy', 'poniky', 'prasata', 'kravy', 'pagoda']],
  ['domy', '🏡', 'Ozdoby', 'Aby bola záhrada útulná', ['tabula', 'stromcek', 'ohnisko', 'domcek', 'fontana', 'lampas', 'lavicka', 'zamok']],
  ['more', '⛵', 'More', 'Ryby, plavba a cesta na ostrovy', ['molo', 'lod', 'korab', 'delo', 'majak']],
  ['park', '🎡', 'Lunapark', 'Atrakcie, na ktorých sa dá voziť. Stoja hviezdičky a kopu surovín', ['hojdy', 'smykla', 'konicky', 'retiaz', 'kolo', 'husenka', 'aquapark']],
  ['ostrovy', '🏝️', 'Ostrovy', 'Každý ostrov má svoje zvieratá a stavby. Stavia sa priamo na ňom']
];
export const ORDER = ['pila', 'tehelna', 'kamenar', 'sklad', 'zitne', 'kurin', 'mlyn', 'vinohrad', 'pekaren', 'molo', 'vinaren', 'stromcek', 'chmelnica', 'pivovar', 'vcelin', 'mrkvy', 'kozy', 'ovcin', 'pavy', 'kukurica', 'popkornaren', 'krajcir', 'muffinaren', 'prasata', 'kravy', 'zamok', 'pagoda', 'korab'];
// k čo zviera pri jazde nájde a po koľkých metroch, u ďalšie vlastnosti (sila zbiera za dvoch, cuch ukáže truhlicu, vytrva sa unaví pomalšie, pohoda si sama oddýchne)
// zvieratá: meno, ikona, rod; jazda: v rýchlosť, j výskok, gl po výskoku plachtí, fly koľkokrát vie zamávať vo vzduchu, d čím je zvláštne
export const KIND = {
  sliepka: { n: 'Sliepka', i: '🐔', g: 0, v: 8.5, j: 8.5, gl: 3.4, k: ['vajce', 260], d: 'Plachtí a cestou znáša vajíčka' }, ovecka: { n: 'Ovečka', i: '🐑', g: 0, v: 9.5, j: 9, k: ['vlna', 260], d: 'Cestou sa z nej sype vlna' }, pav: { n: 'Páv', i: '🦚', g: 1, v: 9, j: 9.5, gl: 2.8, k: ['pierko', 320], d: 'Plachtí najďalej a trúsi pierka' }, koza: { n: 'Koza', i: '🐐', g: 0, v: 10, j: 14, k: ['slama', 160], d: 'Vyskočí na strechu a zbiera slamu' },
  prasa: { n: 'Prasa', i: '🐷', g: 2, v: 10.5, j: 8, k: ['zlatak', 420], d: 'Rypákom vyryje zlatý kameň' }, krava: { n: 'Krava', i: '🐮', g: 0, v: 11.5, j: 8, u: 'sila', d: 'Ťahá voz: zbieraš s ňou za dvoch' }, ponik: { n: 'Poník', i: '🐴', g: 1, v: 12.5, j: 10.5, u: 'vytrva', d: 'Rýchly a dlho sa neunaví' }, kapybara: { n: 'Kapybara', i: '🦫', g: 0, v: 11, j: 8, u: 'pohoda', d: 'Keď postojíš, sama si oddýchne' },
  korytnacka: { n: 'Korytnačka', i: '🐢', g: 0, v: 5, j: 6.5, k: ['musla', 220], d: 'Vo vode raketa, cestou nájde mušle' }, papagaj: { n: 'Papagáj', i: '🦜', g: 1, v: 9.5, j: 9, gl: 2.6, fly: 7, d: 'Lieta, keď skáčeš vo vzduchu' }, liska: { n: 'Líška', i: '🦊', g: 0, v: 13, j: 10, u: 'cuch', d: 'Vyňuchá, kde je ukrytá truhlica' },
  tucniak: { n: 'Tučniak', i: '🐧', g: 1, v: 9, j: 8.5, d: 'Raketa vo vode aj na snehu' }, medvedik: { n: 'Medvedík', i: '🧸', g: 1, v: 10.5, j: 15, k: ['cukrik', 260], d: 'Pruží ako želé a sypú sa z neho cukríky' }, drak: { n: 'Dráčik', i: '🐉', g: 1, v: 12, j: 10.5, gl: 2.2, fly: 9, d: 'Vo vzduchu zamáva krídlami deväťkrát' }, opica: { n: 'Opica', i: '🐒', g: 0, v: 12.5, j: 12.5, k: ['banan', 260], d: 'Rýchla, skočná a vždy má banán' },
  turbo: { n: 'Turbo slimák', i: '🐌', g: 1, v: 14.5, j: 9.5, d: 'Najrýchlejší zo všetkých. Naozaj' }
};
const SP = [['Zlatá', 'Zlatý', 'Zlaté'], ['Dúhová', 'Dúhový', 'Dúhové'], ['Hviezdna', 'Hviezdny', 'Hviezdne'], ['Cukríková', 'Cukríkový', 'Cukríkové'], ['Mätová', 'Mätový', 'Mätové'], ['Strieborná', 'Strieborný', 'Strieborné'], ['Chrómová', 'Chrómový', 'Chrómové'], ['Diamantová', 'Diamantový', 'Diamantové']];
export const petName = (k, v = 0) => v ? prid(SP[v - 1][KIND[k].g], KIND[k].n) : KIND[k].n;
const NOVE = ['tucniak', 'medvedik', 'drak', 'opica', 'turbo']; // vlastná predpona, aby na nich nespadla staršia otvorená verzia
export const rideKey = (k, v = 0) => (k === 'liska' ? 'zver' : NOVE.includes(k) ? 'nov' : 'pet') + `:${k}:${v}`;
// čo vie vzácne zviera navyše, keď sa na ňom jazdí
export const PERK = ['', 'cestou nájde zlaté kamene', 'beží rýchlejšie a necháva za sebou dúhu', 'skáče ku hviezdam', 'cestou nájde ovocie', 'nikdy sa neunaví', 'beží rýchlejšie a cestou nájde krištáľ', 'najväčší rýchlik zo všetkých', 'beží, skáče, nikdy sa neunaví a cestou nájde krištáľ aj zlato'];
export const SPECIAL = ['Zlatá', 'Dúhová', 'Hviezdna', 'Cukríková', 'Mätová', 'Strieborná', 'Chrómová', 'Diamantová'];
// to isté v číslach: v rýchlosť, j výskok, u únava, n čo sa cestou nájde
export const VIE = { 1: { n: { zlatak: 2 } }, 2: { v: 1.2 }, 3: { j: 1.35 }, 4: { n: { ovocie: 1 } }, 5: { u: 0 }, 6: { v: 1.12, n: { krystal: 1 } }, 7: { v: 1.35 }, 8: { v: 1.25, j: 1.35, u: 0, n: { krystal: 1, zlatak: 1 } } };
// farebná guľôčka do okien a rebríček vzácnosti od najbežnejšej po najvzácnejšiu: [podoba, koľko zo 100 vzácnych návštev, stupeň 1 až 5]
export const GULA = ['#cbbdb0', 'linear-gradient(160deg,#fff3c4,#ffc53a 38%,#b97a12 56%,#ffe08c)', 'conic-gradient(#ff8a8a,#ffc078,#fff08a,#9be59b,#8ac8ff,#c3a2ff,#ff8a8a)', '#6f80ea', '#ff8fc0', '#6fd6b0', 'linear-gradient(160deg,#fff,#d3dae6 40%,#8f9aae 58%,#eef2f9)', 'linear-gradient(180deg,#5aa2f2,#fff 46%,#2c3450 52%,#c3cbdc)', 'conic-gradient(from 20deg,#fff,#a9e4ff,#e6d8ff,#fff,#b8f3e6,#ffd9f0,#a9d4ff,#fff)'];
export const REBRIK = [[5, 28, 1], [4, 23, 1], [3, 17, 2], [2, 12, 2], [6, 8, 3], [1, 6, 3], [7, 4, 4], [8, 2, 5]], STUPEN = ['', 'Bežnejšia', 'Zriedkavá', 'Vzácna', 'Veľmi vzácna', 'Najvzácnejšia'];
export const poradie = v => REBRIK.findIndex(q => q[0] === v);
// príde vzácne zviera? mam = podoby, ktoré už na farme bývajú, tie sa neopakujú. Čím viac ich je, tým zriedkavejšia je ďalšia návšteva. 0 = nikto
export const vzacna = (mam, sanca, R = Math.random) => { const L = REBRIK.filter(q => !mam.includes(q[0])), w = L.reduce((a, q) => a + q[1], 0); if (!w || R() >= sanca * Math.max(.35, w / 100)) return 0; let r = R() * w; for (const q of L) if ((r -= q[1]) < 0) return q[0]; return L[L.length - 1][0]; };
// vodné zvieratá na plavbu po mori: v rýchlosť, j výskok, t čo vie, ch maškrta (tri razy toľko a je kamarát), kde býva (ostrov a smer od móla v radiánoch)
export const MORSKE = {
  delfin: { n: 'Delfín', i: '🐬', v: 20, j: 11.5, t: ['🐬', 'Zapískať'], ch: ['ryba', 1], at: ['ostrov', .8], d: 'Najrýchlejší v mori a skáče ponad vlny' },
  velryba: { n: 'Veľryba', i: '🐋', v: 13.5, j: 7, t: ['⛲', 'Fontána'], ch: ['ryba', 2], at: ['lad', .85], d: 'Odvezie štyroch naraz a strieka fontánu' },
  kacka: { n: 'Obria gumená kačka', i: '🦆', v: 15, j: 9.5, t: ['🦆', 'Pípnuť'], ch: ['cukrik', 1], at: ['cuk', -.85], d: 'Pípa a odráža sa od vĺn' },
  konik: { n: 'Morský koník', i: '🎠', v: 17, j: 10, t: ['✨', 'Čarovať'], ch: ['hrib', 2], at: ['hrib', .9], d: 'Necháva za sebou trblietavú dúhu' },
  chobotnica: { n: 'Chobotnica', i: '🐙', v: 14.5, j: 8.5, t: ['🫧', 'Bublinky'], ch: ['musla', 2], at: ['pir', -.9], d: 'Osem nôh, osem veslárov' },
  vana: { n: 'Škriatkovská vaňa', i: '🛁', v: 16, j: 7.5, t: ['🚿', 'Sprcha'], ch: ['ponozka', 1], at: ['skr', .7], d: 'Deravá, ale teplá. Diery zapchali ponožky' }
};
// lietavé zvieratá: v rýchlosť, m koľko spolujazdcov, t čo vie, d popis
export const LIETA = {
  cina: { n: 'Čínsky drak', i: '🐲', v: 18, m: 4, t: ['🎆', 'Zarevať'], d: 'Zmestí sa vás naň päť', kde: 'postavte Dračiu pagodu' },
  jadrak: { n: 'Môj drak', i: '🐉', v: 21, m: 2, t: ['🌈', 'Kýchnuť'], d: 'Najrýchlejší na oblohe. Jeho kýchnutie zazelená okolie', kde: 'splň skúšky dračieho ducha na Dračej hore' },
  sob: { n: 'Sob Rudko', i: '🦌', v: 16.5, m: 1, t: ['🔔', 'Zazvoniť'], d: 'Lieta a odvezie aj kamaráta', kde: 'v decembri na námestí, keď splníš jeho úlohu', sez: 12 },
  // taj: dá sa získať len špeciálnym kódom, preto ho album ostatným neukazuje; ps: po zemi beží a na vode pláva
  cmel: { n: 'Čmeliak Bzučo', i: '🐝', v: 17, m: 1, ps: 1, taj: 1, t: ['🍯', 'Medová sprška'], d: 'Skokmi stúpa, potom sa vznáša. Na vode sedí na lekne' },
  jedno: { n: 'Jednorožec Obláčik', i: '🦄', v: 19, m: 1, ps: 1, taj: 1, t: ['🌈', 'Dúhová sprška'], d: 'Cvála, lieta a pláva v nafukovacom kolese' },
  puf: { n: 'Nafukovacia ryba Puf', i: '🐡', v: 17.5, m: 1, ps: 1, taj: 1, t: ['🫧', 'Bublinky'], d: 'Vo vode raketa, na zemi lopta a vo vzduchu balón' },
  prasa: { n: 'Prasiatko Letec', i: '🐷', v: 18, m: 1, ps: 1, taj: 1, t: ['🎊', 'Konfety'], d: 'Prasatá predsa lietajú. Toto má aj vrtuľu a plaváky' },
  gauc: { n: 'Lietajúca pohovka', i: '🛋️', v: 16.5, m: 2, ps: 1, taj: 1, t: ['🪩', 'Diskotéka'], d: 'Pohodlie pre troch na zemi, na vode aj v oblakoch' }
};
// nové druhy majú vlastnú predponu: staršia otvorená verzia ich len preskočí
export const letKey = k => (LIETA[k]?.ps ? 'lnv:' : 'let:') + k;
export const moreKey = k => 'more:' + k; // vlastná predpona: staršia otvorená verzia ju len preskočí
