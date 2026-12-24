import * as T from 'three';
import { mesh, geo, mat, label, free, hi, clamp as clamp_ } from './util.js';
import { petModel, VEH, PROP } from './models.js';
import { wing, buddyMesh, hatMesh, HATN } from './critters.js';
import { ANIMALS, WEARS, body, rig, skin, furMat, furGeo, mix } from './body.js';
export { ANIMALS, WEARS };
const K = '#3a3040';
export const COLORS = ['#fff6ec', '#f7c9a0', '#e8975a', '#b98560', '#7d6157', '#c9ccd8', '#6f7488', '#ffb3c7', '#cdb4ff', '#a8d8ff', '#a9e2b0', '#ffe08a', '#ff8f86', '#7fd6cf'];
const Y = 1.86; // temeno hlavy
const flower = (x, y, z, c, r = .11) => [['s', c, x, y, z, r], ['l', '#ffe58a', x * 1.13, y + .04, z * 1.13, r * .55]];
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i * Math.PI * 2 / n, i)).flat();
const H = {
  nic: ['Nič', '🚫', []],
  klobuk: ['Klobúk', '👒', [['c', '#f3d48b', 0, Y - .06, 0, .72, .06, .72], ['h', '#f3d48b', 0, Y - .04, 0, .42, .42, .42], ['c', '#ff7f9f', 0, Y + .04, 0, .43, .12, .43]]],
  kuzel: ['Dopravný kužeľ', '🚧', [['b', '#ff7a2f', 0, Y - .04, 0, .85, .1, .85], ['k', '#ff7a2f', 0, Y + .45, 0, .34, .95, .34], ['d', '#fff', 0, Y + .38, 0, .26, .18, .26]]],
  vrtulka: ['Šiltovka s vrtuľkou', '🧢', [['h', '#5aa9ff', 0, Y - .15, 0, .54, .46, .54], ['s', '#ff6b6b', 0, Y - .12, .55, .36, .05, .3], ['c', '#ffd23f', 0, Y + .38, 0, .03, .2, .03]], 'spin'],
  skriatok: ['Škriatkovská čiapka', '🧝', [['d', '#4fbf6b', 0, Y, 0, .5, .3, .5], ['k', '#4fbf6b', 0, Y + .5, -.06, .4, .85, .4, -.15], ['t', '#ff5f5f', 0, Y - .1, 0, .46, .46, .4, Math.PI / 2], ['s', '#ffd23f', 0, Y + .95, -.13, .12]]],
  santa: ['Santova čiapka', '🎅', [['t', '#fff', 0, Y - .1, 0, .47, .47, .55, Math.PI / 2], ['h', '#e8413f', 0, Y - .08, 0, .5, .5, .5], ['k', '#e8413f', .2, Y + .42, 0, .3, .6, .3, 0, 0, -.7], ['s', '#fff', .52, Y + .5, 0, .16]]],
  cylinder: ['Cylinder', '🎩', [['c', K, 0, Y - .05, 0, .66, .06, .66], ['c', K, 0, Y + .3, 0, .4, .7, .4], ['c', '#e85d75', 0, Y + .07, 0, .415, .14, .415]]],
  koruna: ['Korunka', '👑', [['c', '#ffcf4d', 0, Y + .02, 0, .42, .2, .42], ...ring(6, (a, i) => [['k', '#ffcf4d', Math.cos(a) * .36, Y + .22, Math.sin(a) * .36, .12, .3, .12], ['s', ['#ff6b8b', '#6bc5ff'][i % 2], Math.cos(a) * .36, Y + .4, Math.sin(a) * .36, .07]])]],
  kuchar: ['Kuchárska čiapka', '👨‍🍳', [['c', '#fff', 0, Y + .08, 0, .4, .34, .4], ...ring(6, a => [['s', '#fff', Math.cos(a) * .26, Y + .4, Math.sin(a) * .26, .27]]), ['s', '#fff', 0, Y + .5, 0, .32]]],
  veniec: ['Kvetinový venček', '🌸', [['t', '#6fb868', 0, Y - .08, 0, .46, .46, .22, Math.PI / 2], ...ring(8, (a, i) => flower(Math.cos(a) * .48, Y - .03, Math.sin(a) * .48, ['#ff8fb1', '#fff', '#b79cff', '#ff9e6b'][i % 4]))]],
  pirat: ['Pirát', '🏴‍☠️', [['s', K, 0, Y + .08, 0, .72, .32, .3], ['h', K, 0, Y - .06, 0, .48, .4, .46], ['s', '#fff', 0, Y + .16, .29, .12, .11, .05], ['s', '#ffcf4d', 0, Y - .06, 0, .62, .05, .42]]],
  kovboj: ['Kovboj', '🤠', [['s', '#b77b4a', 0, Y - .04, 0, .88, .08, .6], ['s', '#b77b4a', .78, Y + .08, 0, .14, .1, .4], ['s', '#b77b4a', -.78, Y + .08, 0, .14, .1, .4], ['d', '#c98d5a', 0, Y + .22, 0, .42, .5, .4], ['c', '#5a3b28', 0, Y + .05, 0, .43, .08, .41]]],
  hrniec: ['Hrniec', '🍲', [['c', '#9aa3b5', 0, Y + .12, 0, .5, .5, .5], ['t', '#7d8699', 0, Y - .1, 0, .46, .46, .3, Math.PI / 2], ['c', '#5b5566', .72, Y + .1, 0, .07, .5, .07, 0, 0, Math.PI / 2]]],
  oslava: ['Oslavenecká čiapka', '🥳', [['k', '#ff7fae', 0, Y + .36, 0, .36, .85, .36], ['s', '#ffe066', 0, Y + .8, 0, .14], ...ring(6, (a, i) => [['l', ['#fff', '#7fe0d0', '#ffe066'][i % 3], Math.cos(a) * .24, Y + .12 + i % 2 * .22, Math.sin(a) * (i % 2 ? .16 : .26), .06]])]],
  parohy: ['Sobie parohy', '🦌', [...[1, -1].flatMap(s => [['c', '#a9784f', .3 * s, Y + .22, 0, .06, .65, .06, 0, 0, -.4 * s], ['c', '#a9784f', .5 * s, Y + .35, 0, .05, .35, .05, 0, 0, -1.2 * s], ['c', '#a9784f', .36 * s, Y + .58, 0, .045, .3, .045, 0, 0, .35 * s]]), ['s', '#ff3b3b', 0, 1.4, .72, .13]]],
  vajicko: ['Volské oko', '🍳', [['s', '#fff', 0, Y - .02, 0, .56, .09, .5], ['s', '#fff', .35, Y - .06, .2, .3, .08, .28], ['s', '#ffc02e', 0, Y + .06, .02, .22, .15, .22]]],
  viking: ['Viking', '🪖', [['h', '#b9c0cf', 0, Y - .14, 0, .54, .52, .54], ['c', '#d5a24a', 0, Y - .12, 0, .55, .1, .55], ...[1, -1].map(s => ['k', '#fff3d9', .62 * s, Y + .2, 0, .13, .6, .13, 0, 0, -.35 * s])]],
  carodej: ['Čarodejník', '🧙', [['c', '#6b56c9', 0, Y - .06, 0, .74, .06, .74], ['k', '#6b56c9', 0, Y + .5, 0, .44, 1.15, .44, -.1], ['o', '#ffe066', .12, Y + .3, .3, .12], ['o', '#ffe066', -.14, Y + .6, .14, .08]]],
  melon: ['Melón', '🍉', [['h', '#4fae5b', 0, Y - .16, 0, .6, .55, .6], ...ring(6, a => [['s', '#2f7f43', Math.cos(a) * .36, Y + .14, Math.sin(a) * .36, .07, .25, .07]]), ['c', '#ff6f7d', 0, Y - .15, 0, .57, .05, .57], ['c', '#6f5a3a', 0, Y + .45, 0, .03, .16, .03]]],
  kacka: ['Kačička na hlave', '🦆', [['s', '#ffd84a', 0, Y + .12, 0, .32, .24, .38], ['s', '#ffd84a', 0, Y + .44, .2, .22], ['s', '#ff9b3d', 0, Y + .41, .43, .12, .05, .12], ['l', K, .11, Y + .5, .37, .04], ['l', K, -.11, Y + .5, .37, .04], ['k', '#ffd84a', 0, Y + .22, -.38, .1, .25, .1, -1]]],
  masla: ['Veľká mašľa', '🎀', [['s', '#ff6fa3', .34, Y + .12, 0, .33, .24, .14, 0, 0, .3], ['s', '#ff6fa3', -.34, Y + .12, 0, .33, .24, .14, 0, 0, -.3], ['s', '#ff4f8b', 0, Y + .08, .03, .14]]],
  sluchadla: ['Slúchadlá', '🎧', [['r', '#5b5fc7', 0, 1.62, 0, .66, .52, .9], ...[1, -1].map(s => ['c', '#ff7fae', .66 * s, 1.52, 0, .22, .16, .22, 0, 0, Math.PI / 2])]],
  huba: ['Muchotrávka', '🍄', [['h', '#ee4f4b', 0, Y - .1, 0, .78, .6, .78], ['c', '#fff1de', 0, Y - .11, 0, .74, .06, .74], ...ring(6, (a, i) => [['s', '#fff', Math.cos(a) * .52, Y + .24 - i % 2 * .1, Math.sin(a) * .52, .1]]), ['s', '#fff', 0, Y + .48, 0, .13, .07, .13]]],
  donut: ['Donut', '🍩', [['t', '#e0a25f', 0, Y + .06, 0, .4, .4, .6, Math.PI / 2], ['t', '#ff9ecb', 0, Y + .12, 0, .39, .39, .55, Math.PI / 2], ...ring(9, (a, i) => [['l', ['#fff', '#7fe0d0', '#ffe066'][i % 3], Math.cos(a) * .4, Y + .29, Math.sin(a) * .4, .05, .03, .03, 0, a]])]],
  ufo: ['Ufo', '🛸', [['s', '#9ea9c9', 0, Y + .3, 0, .72, .14, .72], ['h', '#9ff0e6', 0, Y + .36, 0, .34, .32, .34], ...ring(8, (a, i) => [['l', i % 2 ? '#ffe066' : '#ff7fae', Math.cos(a) * .6, Y + .27, Math.sin(a) * .6, .07]])], 'hover'],
  stromcek: ['Vianočný stromček', '🎄', [['k', '#3f9d63', 0, Y + .24, 0, .5, .6, .5], ['k', '#4bb073', 0, Y + .55, 0, .38, .5, .38], ['k', '#5bc284', 0, Y + .82, 0, .25, .42, .25], ['o', '#ffd84a', 0, Y + 1.08, 0, .13], ...ring(7, (a, i) => [['l', ['#ff5f5f', '#ffd84a', '#6bc5ff'][i % 3], Math.cos(a) * (.4 - i % 3 * .1), Y + .1 + i % 3 * .3, Math.sin(a) * (.4 - i % 3 * .1), .07]])]]
};
for (const k in HATN) H[k] = [...HATN[k], [1]];
const HX = { // iba z truhlíc
  torta: ['Torta', '🎂', [['c', '#ffd3e6', 0, Y + .12, 0, .55, .4, .55], ['c', '#fff', 0, Y + .42, 0, .4, .3, .4], ...ring(5, a => [['c', '#8ed8ff', Math.cos(a) * .25, Y + .68, Math.sin(a) * .25, .035, .25, .035], ['l', '#ffcf4d', Math.cos(a) * .25, Y + .85, Math.sin(a) * .25, .05, .09, .05]])]],
  kaktus: ['Kaktus', '🌵', [['c', '#d9805d', 0, Y + .08, 0, .35, .36, .35], ['s', '#5fb56b', 0, Y + .6, 0, .25, .45, .25], ['s', '#5fb56b', .32, Y + .65, 0, .12, .25, .12], ['s', '#5fb56b', -.3, Y + .5, 0, .12, .22, .12], ['s', '#ff8fb1', 0, Y + 1.05, 0, .13]]],
  zlkuzel: ['Zlatý kužeľ', '🏆', [['b', '#ffc93c', 0, Y - .04, 0, .85, .1, .85], ['k', '#ffc93c', 0, Y + .45, 0, .34, .95, .34], ['d', '#fff', 0, Y + .38, 0, .26, .18, .26], ['o', '#fff6c9', 0, Y + 1, 0, .16]], 'hover'],
  chobotnica: ['Chobotnica', '🐙', [['s', '#b48cff', 0, Y + .3, 0, .45, .42, .45], ...ring(8, a => [['s', '#b48cff', Math.cos(a) * .5, Y - .05, Math.sin(a) * .5, .11, .24, .11]]), ['l', '#fff', .17, Y + .38, .38, .1], ['l', '#fff', -.17, Y + .38, .38, .1], ['l', K, .17, Y + .38, .47, .05], ['l', K, -.17, Y + .38, .47, .05]]],
  duha: ['Dúha', '🌈', ['#ff8a8a', '#ffd84a', '#9be59b', '#8ac8ff', '#c3a2ff'].map((c, i) => ['r', c, 0, Y, 0, .8 - i * .1, .8 - i * .1, .9])],
  planeta: ['Planéta', '🪐', [['s', '#ffb86b', 0, Y + .55, 0, .38], ['r', '#ff8fb1', 0, Y + .55, 0, .62, .62, .8, 1.3], ['l', '#fff', .5, Y + .95, 0, .06]], 'hover'],
  gulas: ['Kotlík guláša', '🥘', [['h', '#5b5566', 0, Y + .3, 0, .5, .55, .5, Math.PI], ['c', '#d9542f', 0, Y + .3, 0, .48, .06, .48], ['s', '#ffcf6b', .15, Y + .35, .1, .12], ['s', '#ff8a4a', -.18, Y + .35, -.1, .11]]]
};
const list = o => Object.entries(o).map(([id, a]) => ({ id, name: a[0], icon: a[1] }));
export const HATS = list(H), HATSX = list(HX); Object.assign(H, HX);
const eyes = (z, y = 0, x = .1) => [['l', K, x, y, z, .05], ['l', K, -x, y, z, .05]];
const four = (c, d) => [['s', c, 0, .32, -.05, .22, .2, .32], ['s', c, 0, .58, .28, .23], ...[[.12, .1], [-.12, .1], [.12, -.22], [-.12, -.22]].map(([x, z]) => ['s', d, x, .1, z, .07, .11, .07])];
// spôsob pohybu: walk = cupká, fly = lieta, tie = drží sa na šnúrke
const B_ = {
  nic: ['Nikto', '🚫', 'walk', () => []],
  vcela: ['Veľká včela', '🐝', 'fly', () => [['s', '#ffd23f', 0, 0, 0, .42, .38, .52], ['s', K, 0, 0, .1, .425, .39, .1], ['s', K, 0, 0, -.2, .39, .36, .1], ...eyes(.47, .1, .16), ['k', K, 0, 0, -.58, .06, .2, .06, -Math.PI / 2], ['l', K, .15, .45, .35, .05], ['l', K, -.15, .45, .35, .05]], ['#ffffff', .42, .3]],
  sarkan: ['Šarkan na šnúrke', '🪁', 'tie', () => [['o', '#ff6b8b', 0, 0, 0, .62, .8, .07], ['o', '#ffd84a', 0, .06, .04, .34, .45, .07], ...eyes(.1, .12, .12), ['s', K, 0, -.08, .1, .1, .03, .03], ...[0, 1, 2, 3].map(i => ['o', ['#7fd6ff', '#ffd84a', '#9be59b', '#ff9ecb'][i], Math.sin(i) * .1, -1 - i * .3, 0, .16, .09, .05])]],
  havko: ['Malý havko', '🐶', 'walk', () => [...four('#c98d5a', '#a86f42'), ['s', '#8a5a36', .23, .6, .26, .07, .19, .12], ['s', '#8a5a36', -.23, .6, .26, .07, .19, .12], ['s', '#fff', 0, .52, .47, .11, .09, .1], ['l', K, 0, .57, .57, .05], ...eyes(.48, .67), ['s', '#c98d5a', 0, .5, -.38, .05, .16, .05, -.5]]],
  balon: ['Srdiečkový balónik', '🎈', 'tie', () => [['s', '#ff5f7f', .18, .1, 0, .32, .34, .24, 0, 0, -.4], ['s', '#ff5f7f', -.18, .1, 0, .32, .34, .24, 0, 0, .4], ['k', '#ff5f7f', 0, -.3, 0, .33, .5, .2, Math.PI], ['s', '#fff', -.24, .25, .2, .07]]],
  macatko: ['Mačiatko', '🐈', 'walk', () => [...four('#c3c6d6', '#a5a9bd'), ['k', '#c3c6d6', .13, .82, .26, .08, .18, .06], ['k', '#c3c6d6', -.13, .82, .26, .08, .18, .06], ['l', '#ff9eb5', 0, .56, .5, .035], ...eyes(.48, .63), ['s', '#a5a9bd', 0, .6, -.4, .05, .26, .05, -.2]]],
  drak: ['Dráčik', '🐲', 'fly', () => [['s', '#7fd694', 0, 0, 0, .28, .34, .28], ['s', '#d8f5c0', 0, -.04, .12, .19, .25, .19], ['s', '#7fd694', 0, .42, .1, .27], ['s', '#a4e6b2', 0, .36, .33, .15, .11, .12], ...eyes(.33, .5, .12), ['k', '#ffd84a', .12, .7, .05, .06, .18, .06], ['k', '#ffd84a', -.12, .7, .05, .06, .18, .06], ['k', '#7fd694', 0, -.12, -.4, .13, .5, .13, -1.9]], ['#ffb86b', .4, .3]],
  kaciatko: ['Káčatko', '🐥', 'walk', () => [['s', '#ffe066', 0, .28, 0, .24, .22, .28], ['s', '#ffe066', 0, .6, .14, .19], ['s', '#ff9b3d', 0, .57, .34, .1, .04, .1], ...eyes(.31, .66, .09), ['s', '#ff9b3d', .1, .05, .05, .08, .04, .12], ['s', '#ff9b3d', -.1, .05, .05, .08, .04, .12]]],
  oblacik: ['Usmiaty obláčik', '☁️', 'fly', () => [['s', '#fff', 0, 0, 0, .42, .32, .3], ['s', '#fff', .34, -.06, 0, .26, .22, .24], ['s', '#fff', -.34, -.06, 0, .28, .22, .24], ...eyes(.3, .04, .13), ['s', '#ff9eb5', .24, -.06, .26, .07, .04, .03], ['s', '#ff9eb5', -.24, -.06, .26, .07, .04, .03], ['s', K, 0, -.06, .3, .06, .02, .02]]],
  duch: ['Duch Bublino', '👻', 'fly', () => [['s', '#f4f0ff', 0, .1, 0, .34, .4, .34], ['c', '#f4f0ff', 0, -.15, 0, .34, .4, .34], ...ring(6, a => [['s', '#f4f0ff', Math.cos(a) * .24, -.36, Math.sin(a) * .24, .12]]), ...eyes(.32, .14, .12), ['s', K, 0, -.02, .33, .06, .08, .03]]],
  motyl: ['Obrí motýľ', '🦋', 'fly', () => [['s', '#5b4a86', 0, 0, 0, .1, .1, .42], ['s', '#5b4a86', 0, .04, .42, .14], ['l', '#ffd84a', .1, .28, .5, .05], ['l', '#ffd84a', -.1, .28, .5, .05]], ['#b48cff', .55, .5]],
  robot: ['Robotík Pípo', '🤖', 'walk', () => [['b', '#a9d3e8', 0, .35, 0, .42, .4, .36], ['b', '#c9e6f3', 0, .76, 0, .46, .34, .38], ['l', '#ffe066', .11, .78, .2, .07], ['l', '#ffe066', -.11, .78, .2, .07], ['c', '#8a97a8', 0, 1, 0, .02, .2, .02], ['l', '#ff6b6b', 0, 1.12, 0, .07], ['s', '#66707f', .15, .08, 0, .1, .09, .18], ['s', '#66707f', -.15, .08, 0, .1, .09, .18]]],
  slimak: ['Slimák Turbo', '🐌', 'walk', () => [['s', '#ffd9a8', 0, .1, .05, .16, .1, .5], ['s', '#ffd9a8', 0, .3, .42, .13, .22, .13], ['t', '#c77fd0', 0, .38, -.08, .24, .24, .5, 0, Math.PI / 2], ['s', '#e4a4ea', 0, .38, -.08, .17], ['l', K, .09, .6, .46, .05], ['l', K, -.09, .6, .46, .05]]],
  rybka: ['Lietajúca rybka', '🐠', 'fly', () => [['s', '#ff9f43', 0, 0, 0, .2, .28, .4], ['s', '#fff', 0, 0, .06, .205, .285, .07], ['s', '#fff', 0, 0, -.18, .185, .255, .06], ['k', '#ff9f43', 0, 0, -.5, .24, .34, .07, Math.PI / 2], ['l', '#fff', .15, .08, .26, .08], ['l', '#fff', -.15, .08, .26, .08], ['l', K, .19, .08, .3, .045], ['l', K, -.19, .08, .3, .045]], ['#ffc078', .18, .12]],
  hviezda: ['Padnutá hviezdička', '⭐', 'fly', () => [...ring(5, a => [['k', '#ffe066', Math.sin(a) * .3, Math.cos(a) * .3, 0, .2, .4, .13, 0, 0, -a]]), ['s', '#ffe066', 0, 0, 0, .28, .28, .16], ...eyes(.16, .04, .09), ['s', '#ff9eb5', .17, -.06, .13, .05, .03, .02], ['s', '#ff9eb5', -.17, -.06, .13, .05, .03, .02]]]
};
const BX = {
  jednorozec: ['Mini jednorožec', '🦄', 'walk', () => [...four('#fff', '#ffd3e6'), ['k', '#ffcf4d', 0, .95, .34, .05, .35, .05, .3], ['s', '#ff9ecb', 0, .75, .1, .08, .2, .12], ['s', '#b79cff', 0, .5, -.38, .08, .22, .08, -.4], ...eyes(.48, .64)]],
  zlvcela: ['Zlatá kráľovná včela', '👸', 'fly', () => [['s', '#ffc21f', 0, 0, 0, .5, .45, .6], ['s', '#fff', 0, 0, .1, .505, .46, .1], ['s', '#fff', 0, 0, -.22, .46, .42, .1], ...eyes(.54, .1, .18), ['k', '#ffe99a', 0, .6, .3, .2, .3, .2], ['l', '#ff5f7f', 0, .78, .3, .08]], ['#fff', .5, .35]],
  mrkva: ['Lietajúca mrkva', '🥕', 'fly', () => [['k', '#ff8a3d', 0, -.1, 0, .25, .9, .25, Math.PI], ['s', '#6fbb60', 0, .45, 0, .1, .25, .1], ['s', '#6fbb60', .12, .4, 0, .08, .2, .08, 0, 0, -.5], ['s', '#6fbb60', -.12, .4, 0, .08, .2, .08, 0, 0, .5], ...eyes(.2, .12, .09)], ['#fff', .35, .2]],
  velryba: ['Balónová veľryba', '🐳', 'tie', () => [['s', '#7cc4ff', 0, 0, 0, .55, .45, .75], ['s', '#fff', 0, -.12, .08, .48, .36, .66], ['s', '#7cc4ff', .25, .2, -.8, .28, .06, .18, 0, .5], ['s', '#7cc4ff', -.25, .2, -.8, .28, .06, .18, 0, -.5], ['l', K, .42, .05, .45, .06], ['l', K, -.42, .05, .45, .06]]],
  ponozka: ['Stratená ponožka', '🧦', 'walk', () => [['c', '#ff7fae', 0, .5, 0, .18, .7, .18], ['s', '#ff7fae', 0, .16, .14, .19, .16, .34], ['c', '#fff', 0, .8, 0, .2, .12, .2], ['c', '#fff', 0, .55, 0, .19, .08, .19], ...eyes(.18, .68, .07)]]
};
export const BUDDIES = list(B_), BUDDIESX = list(BX); Object.assign(B_, BX);
export const EMOTES = ['❤️', '😂', '👋', '🎉', '😱', '🤔', '💤', '🥳'];

export class Char {
  constructor(look, name = '', fine = false) {
    this.fine = fine;
    this.g = new T.Group(); this.b = new T.Group(); this.g.add(this.b); this.t = Math.random() * 9; this.r = 0; this.speed = 0; this.set(look); if (name) this.setName(name);
    this.shadow = new T.Mesh(blob, blobM); this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = .05; this.g.add(this.shadow);
  }
  setName(n, bg) { if (this.nm) { this.g.remove(this.nm); free(this.nm); } this.nm = label(n, bg ? { bg, fg: '#fff' } : {}); this.nm.position.y = 3.1; this.g.add(this.nm); }
  set(k) {
    const key = JSON.stringify([k.animal, k.color, k.hat, k.buddy, k.wear]); if (key === this.key) return; this.key = key;
    free(this.b); this.sk?.dispose(); this.b.clear(); if (this.bud) { this.g.remove(this.bud); free(this.bud); } if (this.string) { this.g.remove(this.string); this.string.geometry.dispose(); this.string = null; } this.spin = this.hover = null;
    const c = COLORS.includes(k.color) ? k.color : COLORS[0], q = this.q = body(k.animal, c, k.wear, this.fine), { B, top } = rig(q); this.B = B; [, this.h, this.e1, this.e2, this.a1, this.a2, this.f1, this.f2, this.tail] = B; this.torso = B[0];
    this.b.scale.set(1, 1, 1); this.b.rotation.set(0, 0, 0); for (const t of top) this.b.add(t); this.g.updateWorldMatrix(true, true); const sk = this.sk = new T.Skeleton(B);
    const add = (g, m, sh) => { const s = new T.SkinnedMesh(g, m); s.castShadow = sh; s.boundingSphere = g.boundingSphere; this.b.add(s); s.updateMatrixWorld(true); s.bind(sk); return s; }; this.skinM = add(q.g, skin, true); this.fur = null; this.addFur = () => { if (!this.fur && q.hair > 0) { const m = new T.SkinnedMesh(furGeo(q), furMat); m.boundingSphere = q.g.boundingSphere; this.b.add(m); m.bind(sk, this.skinM.bindMatrix); this.fur = m; } }; if (this.fine) this.addFur();
    const H0 = [0, 1.02, 0]; this.face = new T.Group(); this.face.position.set(-H0[0], -H0[1], -H0[2]); this.h.add(this.face); this.eyes = new T.Mesh(q.eyes, mat); this.eyes.position.y = 0; this.face.add(this.eyes); this.mouth = null; if (q.open) { this.mouth = new T.Mesh(q.open, mat); this.mouth.visible = false; this.face.add(this.mouth); }
    this.ham = mesh([['c', '#b98560', 0, 0, .3, .05, .8, .05, Math.PI / 2], ['b', '#8d93a8', 0, 0, .72, .22, .44, .24]]); this.ham.position.set(.22, -.34, .1); this.ham.visible = false; this.a1.add(this.ham);
    this.ringO = mesh([['t', '#ffd84a', 0, .72, 0, .72, .72, .8, Math.PI / 2], ['s', '#ffd84a', 0, 1.1, .85, .2], ['s', '#ff9b3d', 0, 1.06, 1.06, .1, .05, .12]]); this.ringO.visible = false; this.b.add(this.ringO);
    this.snowO = this.snowO || (() => { const m = mesh([['S', '#fff', 0, .75, 0, .95], ['S', '#f4f9ff', 0, 1.75, 0, .75], ['k', '#ff9b3d', 0, 1.75, .85, .1, .4, .1, Math.PI / 2]]); m.visible = false; this.g.add(m); return m; })();
    const h = H[k.hat] || H.nic; if (h[2].length) { const hg = new T.Group(); hg.scale.setScalar(q.hatS); hg.position.y = q.hatY - .02 - Y * q.hatS; hg.position.z = q.hatZ; this.face.add(hg); const m = hatMesh(k.hat) || mesh(hi(h[2])); hg.add(m); if (h[3] === 'spin') { this.spin = mesh([['s', '#ff6b6b', .3, 0, 0, .3, .03, .1], ['s', '#ffd23f', -.3, 0, 0, .3, .03, .1]]); this.spin.position.y = Y + .5; hg.add(this.spin); } if (h[3] === 'hover') this.hover = m; }
    const u = B_[k.buddy] || B_.nic; this.bm = u[2]; this.bud = null; const bp = u[3](); if (bp.length) {
      this.bud = new T.Group(); this.bud.add(buddyMesh(k.buddy) || mesh(hi(bp))); if (u[4]) { const [wc, ws, wd] = u[4]; for (const s of [1, -1]) { const w = new T.Group(); const wm = wing(k.buddy, s); if (wm) wm.scale.y = .28; w.add(wm || mesh([['S', wc, ws * s, 0, 0, ws, .03, wd]])); w.position.y = .15; this.bud.add(w); this.bud[s > 0 ? 'w1' : 'w2'] = w; } } this.g.add(this.bud);
      if (u[2] === 'tie') { this.string = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(), new T.Vector3()]), new T.LineBasicMaterial({ color: '#ffffff' })); this.string.frustumCulled = false; this.g.add(this.string); }
    }
    this.es = this.ev = 0; this.py = 0;
  }
  // k: 'pet:ovca:0' = jazda, 'veh:2' = vozidlo, 'prop:1' = prevlek
  ride(k, own) { k ||= ''; if (k === this.rk) return; this.rk = k; if (this.rm) { this.g.remove(this.rm); free(this.rm); this.rm = null; } const [t, a, v] = k.split(':'); this.lift = 0; if (t === 'pet') { this.rm = petModel(a, +v, 0); this.rm.scale.multiplyScalar(1.55); this.lift = { ovecka: 1.05, prasa: 1.15, krava: 1.55, ponik: 1.45 }[a] || 1; } if (t === 'veh') { this.rm = mesh(VEH[a % VEH.length]); this.rm.scale.setScalar(1.15); this.lift = .45; } if (t === 'prop') this.rm = mesh(PROP[a % PROP.length]); this.prop = t === 'prop'; if (this.rm) this.g.add(this.rm); if (this.nm) this.nm.visible = own || !this.prop; if (this.bud) this.bud.visible = !this.prop; if (this.string) this.string.visible = !this.prop; }
  bubble(txt) { if (EMOTES.includes(txt)) this.emo = { k: txt, t: 3 }; if (this.bb) { this.g.remove(this.bb); free(this.bb); } this.bb = label(txt, { size: 60, h: txt.length < 4 ? 1.1 : .8 }); this.bb.position.y = 3.9; this.g.add(this.bb); this.bt = Math.max(3, txt.length * .12); }
  // s: rýchlosť, st: '' | 'ham' | 'swim' | 'jump' | 'frz' | 'pick'
  update(dt, s = 0, st = '') {
    this.t += dt * (1 + Math.min(s, 9) * .1); const t = this.t, w = Math.min(1, s / 4), q = Math.sin(t * 9), b = this.b, still = 1 - w, A = this.a1.rotation, Z = this.a2.rotation;
    b.position.y = Math.abs(q) * .17 * w + (st === 'swim' ? -.35 + Math.sin(t * 2) * .06 : 0); const sq = Math.abs(q) * .07 * w - Math.max(0, .05 - Math.abs(q)) * 1.2 * w; b.scale.set(1 - sq * .5, 1 + sq, 1 - sq * .5); b.rotation.z = q * .06 * w + (this.wob ? Math.sin(t * 2.2) * .28 : 0); b.rotation.x = st === 'slip' ? -1.45 : .1 * w; b.rotation.y = 0;
    if (this.lift) { b.position.y = this.lift + Math.abs(Math.sin(t * 7)) * .22 * w; b.rotation.x = 0; this.rm.position.y = Math.abs(Math.sin(t * 7)) * .22 * w; this.rm.rotation.x = Math.sin(t * 7) * .07 * w; } if (this.nm) this.nm.position.y = 3.15 + (this.lift || 0);
    // dýchanie, obzeranie sa a prenášanie váhy
    const br = Math.sin(t * 2.3) * still; this.torso.scale.set(1 + br * .018, 1 + br * .012, 1 + br * .022); this.torso.rotation.z = Math.sin(t * .8) * .035 * still - q * .05 * w; const look = Math.sin(t * .43) + Math.sin(t * 1.07) * .6; this.h.rotation.set(-.06 * w + br * .02 + Math.max(0, Math.sin(t * .31) - .8) * .9 * still, look * .16 * still, Math.sin(t * .57) * .07 * still + q * .04 * w); this.h.position.y = .57 + br * .012 + Math.abs(q) * .03 * w;
    // uši a chvost doznievajú za pohybom
    const vy = clamp_((b.position.y + (this.g.position.y - (this.gy ?? this.g.position.y)) * 3 - this.py) / Math.max(dt, .001), -6, 6); this.gy = this.g.position.y; this.py = b.position.y; this.ev += (-this.es * 190 - this.ev * 11 - vy * 7) * Math.min(dt, .033); this.es = clamp_(this.es + this.ev * Math.min(dt, .033), -.7, .7); const tw = Math.max(0, Math.sin(t * .9 + 1) - .93) * Math.sin(t * 38) * 2.4; this.e1.rotation.set(this.es * .5 - .16 * w, 0, -this.es * .55 + tw); this.e2.rotation.set(this.es * .5 - .16 * w, 0, this.es * .55 - tw * .3); this.tail.rotation.set(this.es * .4, Math.sin(t * (2.2 + 7 * w)) * (.16 + .16 * w), Math.sin(t * 1.7) * .06);
    this.f1.rotation.x = -q * .85 * w; this.f2.rotation.x = q * .85 * w; this.f1.position.y = .34 + Math.max(0, q) * .09 * w; this.f2.position.y = .34 + Math.max(0, -q) * .09 * w; const am = this.q.wing ? .3 : .75; A.set(q * am * w, 0, .04 * br - .42 + .2 * w); Z.set(-q * am * w, 0, .42 - .04 * br - .2 * w);
    const ham = st === 'ham' || st === 'pick'; this.ham.visible = ham; if (ham) { A.x = -1.5 + Math.sin(t * 15) * 1; b.rotation.y = Math.sin(t * 3) * .25; this.h.rotation.x += .12; } const air = st === 'jump'; if (air) { A.z = 1.05 + Math.sin(t * 20) * .12; Z.z = -1.05 - Math.sin(t * 20) * .12; this.f1.rotation.x = -.5; this.f2.rotation.x = .4; } if (st === 'swim') { A.set(-1.2 + Math.sin(t * 6) * .5, 0, .5); Z.set(-1.2 - Math.sin(t * 6) * .5, 0, -.5); } if (this.lift) { A.x = Z.x = -.9; this.f1.rotation.set(-1.1, 0, .5); this.f2.rotation.set(-1.1, 0, -.5); } else this.f1.rotation.z = this.f2.rotation.z = 0;
    const E = this.emo; if (E) { if ((E.t -= dt) < 0) this.emo = null; else if (E.k === '👋') { A.set(0, 0, 1.15 + Math.sin(t * 13) * .35); this.h.rotation.z = -.14; } else if (E.k === '🎉' || E.k === '🥳') { A.z = 1.1 + Math.sin(t * 16) * .25; Z.z = -1.1 - Math.sin(t * 16) * .25; b.position.y += Math.abs(Math.sin(t * 8)) * .4; b.rotation.y = Math.sin(t * 4) * .4; } else if (E.k === '❤️') { A.set(-.5, -.9, -.1); Z.set(-.5, .9, .1); this.h.rotation.z = Math.sin(t * 3) * .16; } else if (E.k === '😂') { this.torso.rotation.x = .12 + Math.sin(t * 24) * .05; this.h.rotation.x = -.25; } else if (E.k === '😱') { A.z = 1.15; Z.z = -1.15; b.position.x = Math.sin(t * 50) * .02; } else if (E.k === '🤔') { A.set(-.6, -1, .5); this.h.rotation.z = .18; } else if (E.k === '💤') { this.h.rotation.x = .3 + Math.sin(t * 1.5) * .08; } } if (!this.emo && E) { b.position.x = 0; this.torso.rotation.x = 0; }
    const sleep = this.emo?.k === '💤'; this.bl = (this.bl ?? 2) - dt; if (this.bl < -.13) this.bl = Math.random() < .2 ? .12 : 1.5 + Math.random() * 3.5; const bk = sleep ? .08 : this.bl < 0 ? .08 : 1, wide = this.emo?.k === '😱' ? 1.15 : 1; this.eyes.scale.y = bk * wide; this.eyes.position.y = this.q.eyeY * (1 - bk * wide); if (this.mouth) this.mouth.visible = !sleep && (air || !!this.emo && this.emo.k !== '🤔' || !!this.happy || st === 'slip');
    this.ringO.visible = st === 'swim'; this.snowO.visible = st === 'frz'; b.visible = st !== 'frz' && !this.prop; if (this.spin) this.spin.rotation.y = t * (4 + s * 3); if (this.hover) { this.hover.position.y = Math.sin(t * 3) * .07; this.hover.rotation.y = t; }
    if (this.bb && (this.bt -= dt) < 0) { this.g.remove(this.bb); free(this.bb); this.bb = null; }
    const u = this.bud; if (u) {
      if (this.bm === 'walk') { u.position.set(1.15, Math.abs(Math.sin(t * 8)) * .18 * w, -.55); u.rotation.z = q * .1 * w; }
      else if (this.bm === 'fly') { u.position.set(1.05 + Math.sin(t * .9) * .2, 1.9 + Math.sin(t * 2.1) * .18, -.35 + Math.cos(t * 1.1) * .25); u.rotation.z = Math.sin(t * 1.4) * .12; if (u.w1) { const f = Math.sin(t * 22) * .6; u.w1.rotation.z = f + .2; u.w2.rotation.z = -f - .2; } }
      else { u.position.set(.9 + Math.sin(t * .8) * .4, 4 + Math.sin(t * 1.3) * .25, -1.3 - w * .6); u.rotation.set(-.15, Math.sin(t) * .25, Math.sin(t * 1.2) * .2); const p = this.string.geometry.attributes.position; p.setXYZ(0, .62, .85, .15); p.setXYZ(1, .75, 2.1, -.5); p.setXYZ(2, u.position.x, u.position.y - .5, u.position.z); p.needsUpdate = true; }
    }
  }
  dispose() { free(this.g); this.sk?.dispose(); this.g.parent?.remove(this.g); }
}
const blob = new T.CircleGeometry(.62, 20); blob.userData.keep = true; const blobM = new T.MeshBasicMaterial({ color: '#31503a', transparent: true, opacity: .16, depthWrite: false });
