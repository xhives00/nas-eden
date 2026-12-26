// Čo zaznie, keď niekto niečo povie alebo ukáže smajlíka. Vety sa len mrmlú (hlasy.js), trúbenie a smajlíci majú vlastný zvuk.
import { sfx, hlas } from './zvuky.js';
const EMO = {
  '❤️': (k, v) => { sfx.srdce(v); return hlas.vzdych(k, 'mua', v); }, '😂': (k, v) => hlas.smiech(k, v), '👋': (k, v) => hlas.vzdych(k, 'ahoj', v), '🎉': (k, v) => { sfx.frkacka(v); }, '😱': (k, v) => hlas.vzdych(k, 'zdes', v), '🤔': (k, v) => hlas.vzdych(k, 'hmm', v), '💤': (k, v) => { sfx.chrap(v); }, '🥳': (k, v) => { sfx.frkacka(v * .6); return hlas.vzdych(k, 'juchu', v); },
  '🙈': (k, v) => hlas.vzdych(k, 'oj', v), '😝': (k, v) => hlas.vzdych(k, 'ble', v), '😌': (k, v) => hlas.vzdych(k, 'ach', v), '🤩': (k, v) => hlas.vzdych(k, 'ooo', v), '🫶': (k, v) => hlas.vzdych(k, 'mua', v), '💫': (k, v) => { sfx.vtaciky(v); return hlas.vzdych(k, 'oj', v * .8); }, '🍓': (k, v) => { sfx.mnam(v); }, '👑': (k, v) => { sfx.fanfara(v); }, '👏': (k, v) => { sfx.potlesk(v); }, '📯': (k, v) => { sfx.lastura(v); }
};
// t: slovenský text z databázy, veta: ako ju vidí tento hráč, kto: zvieratko, v: hlasitosť podľa diaľky, jazda: na čom sa vezie (kvôli klaksónu). Vráti dĺžku hlasu, kým sa hýbu ústa.
export function ozvi(t, veta, kto, v = 1, jazda = '') {
  if (typeof t !== 'string' || v < .03) return 0; if (EMO[t]) return EMO[t](kto, v) || 0; if (/^Túúút/.test(t)) { sfx.klakson(v, /^komb/.test(jazda) ? 'komb' : /^lodp/.test(jazda) ? 'lodp' : 'lod'); return 0; }
  if (/^Jup/.test(t)) return hlas.jupi(kto, v, .7, 0); if (/^Juch/.test(t)) return hlas.jupi(kto, v, .8, 1); if (/^Hij/.test(t)) return hlas.vzdych(kto, 'hijo', v); if (/^Haha/.test(t)) return hlas.smiech(kto, v); if (/^Mňam/.test(t)) { sfx.mnam(v); return 0; } if (/^🤧/u.test(t)) return 0; if (/^Ahoj/.test(t)) return hlas.vzdych(kto, 'ahoj', v);
  return /\p{L}/u.test(t) ? hlas.mrmli(kto, veta || t, v) : 0;
}
