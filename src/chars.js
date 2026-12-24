import * as T from 'three';
import { mesh, geo, mat, label, free, angLerp } from './util.js';
import { petModel, VEH, PROP } from './models.js';
const K = '#3a3040';
export const COLORS = ['#fff6ec', '#f7c9a0', '#e8975a', '#b98560', '#7d6157', '#c9ccd8', '#6f7488', '#ffb3c7', '#cdb4ff', '#a8d8ff', '#a9e2b0', '#ffe08a', '#ff8f86', '#7fd6cf'];
const mix = (c, w, t) => '#' + new T.Color(c).lerp(new T.Color(w), t).getHexString();
const ear2 = f => [...f(1), ...f(-1)];
// c = srsť, l = svetlé bruško, d = tmavší odtieň
const A = {
  zajko: ['Zajko', '🐰', (c, l) => [...ear2(s => [['s', c, .24 * s, 2.25, 0, .15, .52, .11, 0, 0, -.14 * s], ['s', '#ffc4d2', .25 * s, 2.25, .07, .08, .38, .06, 0, 0, -.14 * s]]), ['s', '#fff', 0, .62, -.62, .2], ['b', '#fff', 0, 1.2, .62, .16, .14, .06]]],
  skrecok: ['Škrečok', '🐹', (c, l) => [...ear2(s => [['s', c, .42 * s, 1.92, 0, .19, .19, .1], ['s', '#ffc4d2', .42 * s, 1.92, .06, .11, .11, .06], ['s', l, .38 * s, 1.3, .4, .3, .25, .24]]), ['b', '#fff', 0, 1.2, .64, .14, .13, .06]]],
  macka: ['Mačka', '🐱', (c, l, d) => [...ear2(s => [['k', c, .36 * s, 2, 0, .22, .4, .15, 0, 0, -.25 * s], ['k', '#ffc4d2', .36 * s, 1.97, .07, .13, .26, .09, 0, 0, -.25 * s], ['c', K, .55 * s, 1.35, .48, .012, .4, .012, 0, 0, 1.45 * s], ['c', K, .55 * s, 1.27, .48, .012, .4, .012, 0, 0, 1.75 * s]]), ['s', c, .12, .75, -.72, .1, .1, .3, -.7], ['s', d, .2, 1.05, -.92, .1, .26, .1]]],
  macko: ['Macko', '🐻', (c, l) => [...ear2(s => [['s', c, .42 * s, 1.95, 0, .22, .22, .13], ['s', l, .42 * s, 1.95, .08, .13, .13, .08]]), ['s', l, 0, 1.32, .5, .26, .2, .16], ['s', c, 0, .6, -.6, .15]]],
  liska: ['Líška', '🦊', (c, l) => [...ear2(s => [['k', c, .36 * s, 2.02, 0, .24, .48, .15, 0, 0, -.2 * s], ['k', K, .39 * s, 2.17, .02, .13, .24, .1, 0, 0, -.2 * s], ['s', '#fff', .28 * s, 1.27, .4, .28, .2, .2]]), ['s', '#fff', 0, 1.28, .56, .16, .13, .2], ['s', c, .1, .72, -.85, .26, .26, .48, -.5], ['s', '#fff', .1, 1.02, -1.17, .18, .18, .24, -.5]]],
  panda: ['Panda', '🐼', (c, l) => [...ear2(s => [['s', K, .44 * s, 1.95, 0, .22, .22, .13], ['s', K, .25 * s, 1.5, .47, .18, .21, .1, 0, 0, .3 * s]]), ['s', '#fff', 0, 1.3, .5, .22, .16, .15]]],
  zabka: ['Žabka', '🐸', (c, l) => [...ear2(s => [['s', c, .32 * s, 1.93, .16, .23], ['s', '#fff', .32 * s, 1.96, .29, .15], ['s', K, .32 * s, 1.97, .4, .08]]), ['s', K, 0, 1.25, .58, .28, .025, .04]], { noEyes: 1 }],
  prasiatko: ['Prasiatko', '🐷', (c, l, d) => [...ear2(s => [['k', c, .36 * s, 1.93, .1, .2, .32, .1, .5, 0, -.4 * s]]), ['c', d, 0, 1.35, .58, .2, .14, .16, Math.PI / 2], ['l', K, .07, 1.35, .67, .035, .05, .02], ['l', K, -.07, 1.35, .67, .035, .05, .02], ['t', d, 0, .8, -.68, .1, .1, .12]], { noNose: 1 }],
  koala: ['Koala', '🐨', (c, l, d) => [...ear2(s => [['s', c, .58 * s, 1.75, 0, .32, .3, .15], ['s', '#ffd6df', .59 * s, 1.74, .1, .2, .19, .09]]), ['s', K, 0, 1.38, .56, .13, .19, .1]], { noNose: 1 }],
  sova: ['Sova', '🦉', (c, l, d) => [...ear2(s => [['k', d, .36 * s, 1.98, .05, .14, .38, .12, 0, 0, -.4 * s], ['s', '#fff', .23 * s, 1.52, .42, .25, .25, .12], ['s', '#ffcf4d', .23 * s, 1.52, .5, .16, .16, .08], ['s', K, .23 * s, 1.52, .56, .09]]), ['k', '#ffa53d', 0, 1.33, .62, .09, .22, .1, Math.PI * .8]], { noEyes: 1, noNose: 1 }],
  tucniak: ['Tučniak', '🐧', (c, l) => [['s', '#fff', 0, 1.42, .2, .46, .4, .4], ['k', '#ffa53d', 0, 1.36, .66, .11, .28, .11, Math.PI / 2], ['s', c, 0, 1.96, 0, .08, .18, .08]], { noNose: 1 }],
  jezko: ['Ježko', '🦔', (c, l, d) => { const q = []; for (let i = 0; i < 34; i++) { const a = -Math.PI / 2 + (i % 7 - 3) * .42, e = -.5 + Math.floor(i / 7) * .42; q.push(['k', i % 2 ? d : mix(d, '#000', .25), Math.cos(a) * Math.cos(e) * .6, 1.25 + Math.sin(e) * .72, Math.sin(a) * Math.cos(e) * .6, .11, .42, .11, Math.sin(a) * Math.cos(e) * 1.35, 0, -Math.cos(a) * Math.cos(e) * 1.35]); } return [...q, ...ear2(s => [['s', c, .42 * s, 1.78, .15, .13, .13, .08]]), ['s', l, 0, 1.36, .58, .15, .13, .2]]; }, { noseZ: .78 }],
  veverica: ['Veverička', '🐿️', (c, l, d) => [...ear2(s => [['k', c, .3 * s, 2.02, 0, .14, .42, .1, 0, 0, -.1 * s], ['k', d, .31 * s, 2.24, 0, .07, .2, .06]]), ['s', c, 0, .95, -.72, .26, .6, .26, -.2], ['s', d, 0, 1.55, -.84, .3, .3, .3], ['b', '#fff', 0, 1.2, .62, .13, .12, .06]]],
  krava: ['Kravička', '🐮', (c, l, d) => [...ear2(s => [['s', c, .58 * s, 1.7, 0, .24, .12, .1, 0, 0, .3 * s], ['k', '#fff1cf', .28 * s, 2.02, 0, .09, .3, .09, 0, 0, -.3 * s]]), ['s', '#ffc4d2', 0, 1.27, .48, .32, .2, .18], ['s', K, .3, .85, .38, .2, .24, .1], ['s', K, -.35, 1.7, .25, .2, .18, .2]]]
};
export const ANIMALS = Object.entries(A).map(([id, a]) => ({ id, name: a[0], icon: a[1] }));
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
const B = {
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
export const BUDDIES = list(B), BUDDIESX = list(BX); Object.assign(B, BX);
export const EMOTES = ['❤️', '😂', '👋', '🎉', '😱', '🤔', '💤', '🥳'];

export class Char {
  constructor(look, name = '') {
    this.g = new T.Group(); this.b = new T.Group(); this.g.add(this.b); this.t = Math.random() * 9; this.r = 0; this.speed = 0; this.set(look); if (name) this.setName(name);
    this.shadow = new T.Mesh(blob, blobM); this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = .05; this.g.add(this.shadow);
  }
  setName(n, bg) { if (this.nm) { this.g.remove(this.nm); free(this.nm); } this.nm = label(n, bg ? { bg, fg: '#fff' } : {}); this.nm.position.y = 3.1; this.g.add(this.nm); }
  set(k) {
    const key = JSON.stringify([k.animal, k.color, k.hat, k.buddy]); if (key === this.key) return; this.key = key;
    free(this.b); this.b.clear(); if (this.bud) { this.g.remove(this.bud); free(this.bud); } if (this.string) { this.g.remove(this.string); this.string.geometry.dispose(); this.string = null; } this.spin = this.hover = null;
    const a = A[k.animal] || A.zajko, c = COLORS.includes(k.color) ? k.color : COLORS[0], l = mix(c, '#ffffff', .62), d = mix(c, '#5a3a3a', .35), o = a[3] || {};
    const p = [['s', c, 0, .72, 0, .62, .6, .56], ['s', l, 0, .7, .2, .43, .45, .42], ['s', c, 0, 1.45, 0, .64, .56, .56], ...a[2](c, l, d)];
    if (!o.noEyes) p.push(...[1, -1].flatMap(s => [['s', K, .25 * s, 1.52, .5, .085, .11, .06], ['l', '#fff', .27 * s, 1.57, .56, .032]])); if (!o.noNose && k.animal !== 'zabka') p.push(['s', '#5a3b45', 0, 1.4, o.noseZ || .62, .075, .055, .05]);
    p.push(['s', '#ff9eb5', .42, 1.34, .4, .1, .065, .05, 0, .7], ['s', '#ff9eb5', -.42, 1.34, .4, .1, .065, .05, 0, -.7]); this.b.add(mesh(p));
    const limb = (x, y, z, q) => { const m = mesh(q); const g = new T.Group(); g.position.set(x, y, z); g.add(m); this.b.add(g); return g; };
    this.a1 = limb(.52, .98, .05, [['s', c, .06, -.2, 0, .15, .28, .15]]); this.a2 = limb(-.52, .98, .05, [['s', c, -.06, -.2, 0, .15, .28, .15]]);
    const foot = k.animal === 'tucniak' || k.animal === 'sova' ? '#ffa53d' : d; this.f1 = limb(.26, .3, 0, [['s', foot, 0, -.17, .08, .19, .15, .26]]); this.f2 = limb(-.26, .3, 0, [['s', foot, 0, -.17, .08, .19, .15, .26]]);
    this.ham = mesh([['c', '#b98560', 0, 0, .3, .05, .8, .05, Math.PI / 2], ['b', '#8d93a8', 0, 0, .72, .22, .44, .24]]); this.ham.position.set(.08, -.42, 0); this.ham.visible = false; this.a1.add(this.ham);
    this.ringO = mesh([['t', '#ffd84a', 0, .72, 0, .72, .72, .8, Math.PI / 2], ['s', '#ffd84a', 0, 1.1, .85, .2], ['s', '#ff9b3d', 0, 1.06, 1.06, .1, .05, .12]]); this.ringO.visible = false; this.b.add(this.ringO);
    this.snowO = mesh([['s', '#fff', 0, .75, 0, .95], ['s', '#f4f9ff', 0, 1.75, 0, .75], ['k', '#ff9b3d', 0, 1.75, .85, .1, .4, .1, Math.PI / 2]]); this.snowO.visible = false; this.g.add(this.snowO);
    const h = H[k.hat] || H.nic; if (h[2].length) { const m = mesh(h[2]); this.b.add(m); if (h[3] === 'spin') { this.spin = mesh([['s', '#ff6b6b', .3, 0, 0, .3, .03, .1], ['s', '#ffd23f', -.3, 0, 0, .3, .03, .1]]); this.spin.position.y = Y + .5; this.b.add(this.spin); } if (h[3] === 'hover') this.hover = m; }
    const u = B[k.buddy] || B.nic; this.bm = u[2]; this.bud = null; const bp = u[3](); if (bp.length) {
      this.bud = new T.Group(); this.bud.add(mesh(bp)); if (u[4]) { const [wc, ws, wd] = u[4]; for (const s of [1, -1]) { const w = new T.Group(); w.add(mesh([['s', wc, ws * s, 0, 0, ws, .03, wd]])); w.position.y = .15; this.bud.add(w); this.bud[s > 0 ? 'w1' : 'w2'] = w; } } this.g.add(this.bud);
      if (u[2] === 'tie') { this.string = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(), new T.Vector3()]), new T.LineBasicMaterial({ color: '#ffffff' })); this.string.frustumCulled = false; this.g.add(this.string); }
    }
    this.br = 0;
  }
  // k: 'pet:ovca:0' = jazda, 'veh:2' = vozidlo, 'prop:1' = prevlek
  ride(k, own) { k ||= ''; if (k === this.rk) return; this.rk = k; if (this.rm) { this.g.remove(this.rm); free(this.rm); this.rm = null; } const [t, a, v] = k.split(':'); this.lift = 0; if (t === 'pet') { this.rm = petModel(a, +v, 0); this.rm.scale.multiplyScalar(1.55); this.lift = { ovecka: 1.05, prasa: 1.15, krava: 1.55, ponik: 1.45 }[a] || 1; } if (t === 'veh') { this.rm = mesh(VEH[a % VEH.length]); this.rm.scale.setScalar(1.15); this.lift = .45; } if (t === 'prop') this.rm = mesh(PROP[a % PROP.length]); this.prop = t === 'prop'; if (this.rm) this.g.add(this.rm); if (this.nm) this.nm.visible = own || !this.prop; if (this.bud) this.bud.visible = !this.prop; if (this.string) this.string.visible = !this.prop; }
  bubble(txt) { if (this.bb) { this.g.remove(this.bb); free(this.bb); } this.bb = label(txt, { size: 60, h: txt.length < 4 ? 1.1 : .8 }); this.bb.position.y = 3.9; this.g.add(this.bb); this.bt = Math.max(3, txt.length * .12); }
  // s: rýchlosť, st: '' | 'ham' | 'swim' | 'jump' | 'frz' | 'pick'
  update(dt, s = 0, st = '') {
    this.t += dt * (1 + Math.min(s, 9) * .1); const t = this.t, w = Math.min(1, s / 4), q = Math.sin(t * 9), b = this.b;
    b.position.y = Math.abs(q) * .16 * w + (1 - w) * Math.sin(t * 2.4) * .02 + (st === 'swim' ? -.35 + Math.sin(t * 2) * .06 : 0); b.scale.set(1 + (1 - w) * Math.sin(t * 2.4) * .012, 1 - Math.abs(q) * .05 * w + (1 - w) * Math.sin(t * 2.4) * .018, 1); b.rotation.z = q * .07 * w + (this.wob ? Math.sin(t * 2.2) * .28 : 0); b.rotation.x = st === 'slip' ? -1.45 : .1 * w;
    if (this.lift) { b.position.y = this.lift + Math.abs(Math.sin(t * 7)) * .22 * w; b.rotation.x = 0; this.rm.position.y = Math.abs(Math.sin(t * 7)) * .22 * w; this.rm.rotation.x = Math.sin(t * 7) * .07 * w; } if (this.nm) this.nm.position.y = 3.1 + (this.lift || 0);
    this.f1.rotation.x = q * .8 * w; this.f2.rotation.x = -q * .8 * w; this.a1.rotation.x = -q * .7 * w; this.a2.rotation.x = q * .7 * w; this.a1.rotation.z = .25; this.a2.rotation.z = -.25;
    const ham = st === 'ham' || st === 'pick'; this.ham.visible = ham; if (ham) { this.a1.rotation.x = -1.4 + Math.sin(t * 15) * 1; b.rotation.y = Math.sin(t * 3) * .25; } else b.rotation.y = 0; if (st === 'jump') { this.a1.rotation.z = 2.3; this.a2.rotation.z = -2.3; }
    this.ringO.visible = st === 'swim'; this.snowO.visible = st === 'frz'; b.visible = st !== 'frz' && !this.prop; if (this.spin) this.spin.rotation.y = t * (4 + s * 3); if (this.hover) { this.hover.position.y = Math.sin(t * 3) * .07; this.hover.rotation.y = t; }
    if (this.bb && (this.bt -= dt) < 0) { this.g.remove(this.bb); free(this.bb); this.bb = null; }
    const u = this.bud; if (u) {
      if (this.bm === 'walk') { u.position.set(1.15, Math.abs(Math.sin(t * 8)) * .18 * w, -.55); u.rotation.z = q * .1 * w; }
      else if (this.bm === 'fly') { u.position.set(1.05 + Math.sin(t * .9) * .2, 1.9 + Math.sin(t * 2.1) * .18, -.35 + Math.cos(t * 1.1) * .25); u.rotation.z = Math.sin(t * 1.4) * .12; if (u.w1) { const f = Math.sin(t * 22) * .6; u.w1.rotation.z = f + .2; u.w2.rotation.z = -f - .2; } }
      else { u.position.set(.9 + Math.sin(t * .8) * .4, 4 + Math.sin(t * 1.3) * .25, -1.3 - w * .6); u.rotation.set(-.15, Math.sin(t) * .25, Math.sin(t * 1.2) * .2); const p = this.string.geometry.attributes.position; p.setXYZ(0, .62, .85, .15); p.setXYZ(1, .75, 2.1, -.5); p.setXYZ(2, u.position.x, u.position.y - .5, u.position.z); p.needsUpdate = true; }
    }
  }
  dispose() { free(this.g); this.g.parent?.remove(this.g); }
}
const blob = new T.CircleGeometry(.62, 20); blob.userData.keep = true; const blobM = new T.MeshBasicMaterial({ color: '#31503a', transparent: true, opacity: .16, depthWrite: false });
