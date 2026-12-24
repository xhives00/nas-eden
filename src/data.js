export const ITEMS = {
  drevo: ['Drevo', '🪵'], kamen: ['Kameň', '🪨'], zlatak: ['Zlatý kameň', '✨'], hlina: ['Hlina', '🟤'], slama: ['Slama', '🌾'], voda: ['Voda', '💧'], uhlie: ['Uhlie', '⚫'],
  dosky: ['Dosky', '📐'], tehly: ['Tehly', '🧱'], kvadre: ['Kamenné kvádre', '⬜'], zlkvadre: ['Zlaté kvádre', '🟨'],
  zito: ['Žito', '🌱'], hrozno: ['Hrozno', '🍇'], muka: ['Múka', '🥣'], chlieb: ['Chlieb', '🍞'], vino: ['Víno', '🍷'], vajce: ['Vajíčka', '🥚'], kolac: ['Koláč', '🥧'], vlna: ['Vlna', '🧶'], pierko: ['Pávie pierko', '🪶'], svetre: ['Smiešny sveter', '🧥'], ovocie: ['Ovocie', '🍓'], mlieko: ['Mlieko', '🥛']
};
// need = čo treba na stavbu, after = ktorá stavba musí stáť predtým, make = premena surovín, field/pen = pole/výbeh, r = polomer
export const BUILDS = {
  pila: { n: 'Píla', i: '🪚', r: 3, d: 'Z dreva reže dosky.', need: { drevo: 6, kamen: 4 }, make: [[{ drevo: 1 }, { dosky: 2 }]] },
  kamenar: { n: 'Kamenárstvo', i: '⛏️', r: 3, after: 'pila', d: 'Z kameňa robí rovné kvádre.', need: { dosky: 6, kamen: 6 }, make: [[{ kamen: 2 }, { kvadre: 1 }], [{ zlatak: 2 }, { zlkvadre: 1 }]] },
  tehelna: { n: 'Tehelňa', i: '🧱', r: 3, after: 'pila', d: 'Z hliny, slamy a uhlia páli tehly.', need: { kamen: 8, hlina: 6, dosky: 4 }, make: [[{ hlina: 2, slama: 1, uhlie: 1 }, { tehly: 3 }]] },
  zitne: { n: 'Žitné pole', i: '🌾', r: 4, after: 'pila', d: 'Polejte ho a vyrastie žito.', need: { dosky: 4, hlina: 4, voda: 2 }, field: ['zito', 6, 45] },
  vinohrad: { n: 'Vinohrad', i: '🍇', r: 4, after: 'zitne', d: 'Polejte ho a dozrie hrozno.', need: { dosky: 8, hlina: 6, voda: 4 }, field: ['hrozno', 6, 60] },
  mlyn: { n: 'Veterný mlyn', i: '🌬️', r: 3, after: 'zitne', d: 'Zo žita melie múku.', need: { dosky: 10, kvadre: 6, tehly: 4 }, make: [[{ zito: 2 }, { muka: 1 }]] },
  pekaren: { n: 'Pekáreň', i: '🥖', r: 3, after: 'mlyn', d: 'Pečie chlieb a koláče.', need: { tehly: 12, dosky: 6, kvadre: 4 }, make: [[{ muka: 1, voda: 1, uhlie: 1 }, { chlieb: 2 }], [{ muka: 1, vajce: 2, uhlie: 1 }, { kolac: 1 }]] },
  vinaren: { n: 'Vináreň', i: '🍷', r: 3, after: 'vinohrad', d: 'Z hrozna robí víno.', need: { kvadre: 8, dosky: 10, tehly: 6 }, make: [[{ hrozno: 3 }, { vino: 1 }]] },
  kurin: { n: 'Kurín', i: '🐔', r: 4, after: 'zitne', d: 'Kŕmte sliepky a možno príde vzácna.', need: { dosky: 8, slama: 6 }, pen: ['sliepka', { zito: 1 }, { vajce: 1 }] },
  ovcin: { n: 'Ovčinec', i: '🐑', r: 4, after: 'kurin', d: 'Šťastné ovečky dávajú vlnu.', need: { dosky: 10, slama: 6, kvadre: 2 }, pen: ['ovecka', { slama: 1, voda: 1 }, { vlna: 1 }], ride: 9.5 },
  pavy: { n: 'Pávia záhrada', i: '🦚', r: 4, after: 'kurin', d: 'Ak sa pávy majú dobre, príde farebný.', need: { zlkvadre: 2, dosky: 8, voda: 4 }, pen: ['pav', { zito: 1, voda: 1 }, { pierko: 1 }] },
  poniky: { n: 'Poníkovo', i: '🐴', r: 4, after: 'ovcin', d: 'Vraj sem občas príde jednorožec.', need: { dosky: 14, slama: 8, kvadre: 4 }, pen: ['ponik', { zito: 1, slama: 1 }, {}], ride: 12.5 },
  kozy: { n: 'Kozí dvor', i: '🐐', r: 4, after: 'kurin', d: 'Kozy dávajú mlieko a skúšajú zjesť plot.', need: { dosky: 10, slama: 4, kamen: 4 }, pen: ['koza', { slama: 1, voda: 1 }, { mlieko: 1 }] },
  prasata: { n: 'Prasací raj', i: '🐷', r: 4, after: 'ovcin', d: 'Jazdenie na prasati! A občas vyryje zlatý kameň.', need: { dosky: 12, hlina: 8, voda: 6 }, pen: ['prasa', { zito: 1, voda: 1 }, { zlatak: 1 }], ride: 10.5 },
  kravy: { n: 'Kravín', i: '🐮', r: 4, after: 'prasata', d: 'Najrýchlejšia krava široko-ďaleko.', need: { dosky: 16, slama: 10, kvadre: 6 }, pen: ['krava', { slama: 2, voda: 1 }, { mlieko: 2 }], ride: 12 },
  krajcir: { n: 'Pletiareň', i: '🧶', r: 3, after: 'ovcin', d: 'Pletie smiešne svetre.', need: { dosky: 8, tehly: 8 }, make: [[{ vlna: 2 }, { svetre: 1 }]] },
  domcek: { n: 'Domček', i: '🏡', r: 3, after: 'tehelna', d: 'Útulný domček na bývanie.', need: { tehly: 8, dosky: 8, slama: 6 } },
  ohnisko: { n: 'Ohnisko', i: '🔥', r: 2, d: 'Miesto na posedenie.', need: { drevo: 4, kamen: 4 } },
  stromcek: { n: 'Vianočný strom', i: '🎄', r: 2.5, d: 'Veľký, svietiaci a náš.', need: { drevo: 8, slama: 4, zlatak: 2 } },
  fontana: { n: 'Fontána', i: '⛲', r: 2.5, after: 'kamenar', d: 'Žblnk, žblnk.', need: { kvadre: 6, voda: 6 } },
  lampas: { n: 'Lampáš', i: '🏮', r: 1, after: 'pila', d: 'V noci krásne svieti.', need: { dosky: 2, uhlie: 1 } },
  lavicka: { n: 'Lavička', i: '🪑', r: 1.4, after: 'pila', d: 'Na oddych a klebety.', need: { dosky: 3 } },
  zamok: { n: 'Náš zámok', i: '🏰', r: 6, after: 'pekaren', d: 'Veľké spoločné dielo s hostinou.', need: { kvadre: 20, zlkvadre: 6, tehly: 20, dosky: 20, chlieb: 6, vino: 4, kolac: 2, svetre: 2, pierko: 2, mlieko: 4 } }
};
export const ORDER = ['pila', 'tehelna', 'kamenar', 'zitne', 'kurin', 'mlyn', 'vinohrad', 'pekaren', 'vinaren', 'kozy', 'ovcin', 'pavy', 'krajcir', 'prasata', 'kravy', 'zamok'];
export const SPECIAL = ['Zlatá', 'Dúhová', 'Hviezdna', 'Cukríková', 'Mätová'];
