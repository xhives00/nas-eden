// vypíše všetky texty, ktoré vyzerajú ako reč pre hráča: node preklad/najdi.mjs
import fs from 'fs'; import { preloz } from './kod.mjs';
const K = new Map(); for (const f of fs.readdirSync('src').filter(f => f.endsWith('.js'))) preloz(fs.readFileSync('src/' + f, 'utf8'), k => { if (!K.has(k)) K.set(k, f); return false; });
export const vsetky = K; if (process.argv[1].endsWith('najdi.mjs')) for (const [k, f] of K) console.log(f + '\t' + JSON.stringify(k));
