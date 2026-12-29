// Klávesnica: hra pozná, či sa ovláda prstom alebo klávesmi, a na počítači píše klávesu ku každému tlačidlu. Vľavo dole ukáže, čo sa dá práve robiť.
const $ = s => document.querySelector(s), KEY = 'bupici-klavesy', M = 'medzerník';
const TL = { '#bB': 'B', '#bS': 'I', '#bU': 'U', '#bG': 'H', '#bT': 'T', '#bC': 'N', '#bA': 'P', '#mw': 'M', '#jump': M, '#act': 'E', '#off': 'X', '#feed': 'K', '#fish': 'F', '#fot': 'C', '#hl button': 'X', '#x': 'Esc', '#pok': 'Enter', '#prot': 'R', '#pno': 'Esc', '#lov button': 'X' };
const SIP = '<span class="wasd"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span>', r = (k, t) => `<p>${k === 'w' ? SIP : k.split(' ').map(q => `<kbd>${q === '_' ? M : q}</kbd>`).join('')}<span>${t}</span></p>`, OKO = '<p><b>🖱️</b><span>ťahaj a rozhliadaj sa, kolieskom priblížiš</span></p>';
// čo ktorá klávesa práve robí
const MODY = {
  chodza: () => r('w', 'chôdza') + r('_', 'skok') + r('E', 'podrž: zbieraj, stavaj, otvor') + OKO,
  let: () => r('w', 'smer letu') + r('_', '<b>drž: hore ⬆️</b>') + r('X', '<b>drž: dole ⬇️</b>, na zemi zosadneš') + r('R', 'zoskočíš na dáždniku') + r('E', 'kúsok parády'),
  skoky: () => r('w', 'smer') + r('_', '<b>skok za skokom letíš vyššie</b>') + r('X', 'klesáš rýchlejšie, na zemi zosadneš') + r('R', 'zoskočíš na dáždniku') + r('E', 'kúsok parády'),
  pas: () => r('X', 'vystúpiš') + r('E', 'zakričíš juchú') + OKO,
  zviera: K => r('w', 'jazda') + r('_', K.fly ? 'skok, vo vzduchu mávaš krídlami' : 'skok') + r('K', 'nakŕmiš ovocím') + r('X', 'zosadneš'),
  fotak: () => r('E', 'cvakneš fotku') + r('X', 'zavrieš foťák'),
  lod: () => r('w', 'plavba') + r('F', 'loviť ryby') + r('X', 'vystúpiš'),
  korab: () => r('w', 'plavba') + r('E', 'konfetová salva') + r('X', '<b>pustíš kormidlo</b>, loď zostane stáť'),
  paluba: () => r('w', 'chôdza po palube') + r('_', '<b>skok, aj cez zábradlie do mora</b>') + r('E', 'kormidlo, kôš na stožiari') + r('F', 'loviť ryby') + OKO,
  more: () => r('w', 'plavba') + r('_', 'vyskočíš z vody') + r('X', 'zosadneš'),
  kombajn: () => r('w', 'jazda, žne samo') + r('_', 'vyletí, dá sa stále dokola') + r('X', 'zosadneš') + OKO,
  mier: () => r('w', 'natáčaš delo a meníš silu') + r('E', '<b>páliš</b>') + r('Esc', 'vylezieš'),
  sarkan: () => r('_', 'pustíš sa a zletíš na dáždniku') + OKO,
  dazdnik: (z, m) => r('w', 'smer') + (m && !z ? r('E', '<b>drž: motor ťa zdvíha</b>') : '') + r('_', z ? 'otvoríš dáždnik' : 'zavrieš dáždnik a padáš prudko dolu') + OKO,
  kridla: v => r('w', 'smer') + r('_', v === 2 ? '<b>zamávaš krídlami</b>' : v ? 'zložíš krídla a padáš rovno dolu' : '<b>rozprestrieš krídla</b>') + OKO,
  lov: () => r('_', 'ťukaj a drž, podľa rybky') + r('X', 'koniec lovenia'),
  stavba: () => r('w', 'choď tam, kde má stáť') + r('R', 'otočiť') + r('Enter', 'postaviť') + r('Esc', 'zrušiť'),
  hra: () => r('w', 'pohyb') + r('_', 'skok') + r('E', 'akcia, dá sa aj podržať'),
  hradby: () => r('w', 'pohyb') + r('E', 'čaruješ') + r('_', 'dúhové kúzlo'),
  rozhodca: () => r('w', 'pohyb') + r('_', 'spustíš dážď') + r('E', 'žartíky')
};
export const ZOZNAM = () => MODY.chodza() + r('B', 'stavby') + r('I', 'batoh') + r('U', 'úlohy') + r('H', 'spoločné hry') + r('T', 'povedať niečo') + r('G', 'zatancovať') + r('M', 'mapa') + r('N', 'nastavenia') + r('R', 'zavolať posledné zvieratko') + r('F', 'loviť ryby') + r('Esc', 'zavrieť okno');
export function createKeys({ S, onPet, leta, sea, pal, arena, ref, ghost, sfx, motor }) {
  const W = {}, H = document.documentElement; let kb = !matchMedia('(pointer:coarse)').matches, was = '', skryte = false; try { skryte = !!localStorage[KEY]; } catch { }
  const box = $('#kl'), set = on => { if (on === kb && H.classList.contains('kb') === on) return; kb = on; H.classList.toggle('kb', on); };
  for (const q in TL) $(q).dataset.k = TL[q]; set(kb); W.dotyk = () => !kb;
  // rozhoduje to, čo má hráč naozaj v ruke: prst schová klávesy, myš alebo klávesa ich vráti
  addEventListener('pointerdown', e => set(e.pointerType === 'mouse'), true); addEventListener('keydown', e => { if (e.code && e.code !== 'Unidentified' && !/INPUT|TEXTAREA/.test(e.target.tagName)) set(true); }, true);
  const mod = () => { if (ghost()) return 'stavba'; if (S.fly?.mier) return 'mier'; if (S.hlad) return 'fotak'; if (S.fish) return 'lov'; if (arena()) return ref() ? 'rozhodca' : S.match?.game === 'hradby' ? 'hradby' : 'hra'; const l = leta.on(); if (l) return l === 'ja' ? leta.skokmi() ? 'skoky' : 'let' : 'pas'; if (S.sark) return 'sarkan'; if (S.ride?.komb) return 'kombajn'; if (sea.sailing()) return S.ride.sea ? 'more' : S.ride.d ? 'pas' : S.ride.pir ? 'korab' : 'lod'; if (pal.na) return 'paluba'; if (onPet()) return 'zviera'; return S.vy !== 0 && (S.pad || S.padZ) ? S.vzn === undefined ? 'dazdnik' : 'kridla' : S.vy !== 0 && S.vzn !== undefined ? 'kridla' : 'chodza'; };
  $('#kl button').onclick = () => { sfx.tap(); skryte = !skryte; try { if (skryte) localStorage[KEY] = 1; else delete localStorage[KEY]; } catch { } was = ''; W.tick(); };
  W.tick = () => { if (!kb || S.mode !== 'play') return; const m = mod(), K = onPet(), k = skryte ? '-' : m + (K?.fly ? 1 : 0) + (m === 'dazdnik' ? (S.padZ ? 'z' : motor() ? 'm' : '') : m === 'kridla' ? S.vzn : ''); if (k === was) return; was = k; box.classList.toggle('mini', skryte); $('#kl div').innerHTML = skryte ? '' : MODY[m](m === 'dazdnik' ? S.padZ : m === 'kridla' ? S.vzn : K || {}, motor()); if (!skryte && m !== 'chodza') { box.classList.remove('nove'); void box.offsetWidth; box.classList.add('nove'); } };
  return W;
}
