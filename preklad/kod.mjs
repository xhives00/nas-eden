// Preklad textov pri zostavení: v zdrojovom kóde ostáva slovenčina, tu sa texty nájdu a obalia volaním __L / __T (src/jazyk.js).
// Kľúč je slovenský text; ${výraz} v ňom je {0}, {1}…; texty v HTML sa prekladajú po kúskoch medzi značkami.
import { parse } from 'acorn';
const LIST = /\p{L}/u, TAG = /<[^<>]*>/g, ATR = /((?:aria-label|placeholder|title|alt)=")([^"]*)(")/g;
const orez = s => { const a = s.match(/^\s*/)[0], b = s.slice(a.length).match(/\s*$/)[0]; return [a, s.slice(a.length, s.length - b.length), b]; };
// kúsky textu so značkami: [text alebo značka, je to text]
export const kusky = s => { const L = []; let i = 0; for (const m of s.matchAll(TAG)) { if (m.index > i) L.push([s.slice(i, m.index), 1]); L.push([m[0], 0]); i = m.index + m[0].length; } if (i < s.length) L.push([s.slice(i), 1]); return L; };
const cislovany = t => { const V = []; return [t.replace(/\u0001(\d+)\u0002/g, (_, n) => { let k = V.indexOf(+n); if (k < 0) { V.push(+n); k = V.length - 1; } return `{${k}}`; }), V]; };
// prejde kód; na(kľúč, poloha) povie, či sa má text preložiť
export function preloz(kod, na) {
  const ast = parse(kod, { ecmaVersion: 'latest', sourceType: 'module' }), out = [];
  const text = (t, X) => { // jeden kúsok textu → kód do šablóny
    const [a, s, b] = orez(t), [k, V] = cislovany(s); return LIST.test(k.replace(/\{\d+\}/g, '')) && na(k) ? [a, `__T(${[JSON.stringify(k), ...V.map(n => X[n])].join(',')})`, b] : null; };
  const esc = s => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${').replace(/\r/g, '\\r');
  const spat = (s, X) => esc(s).replace(/\u0001(\d+)\u0002/g, (_, n) => '${' + X[n] + '}');
  const cely = (s, X) => { let z = false; const C = kusky(s).map(([p, je]) => { if (je) { const q = text(p, X); if (!q) return spat(p, X); z = true; return `${esc(q[0])}\${${q[1]}}${esc(q[2])}`; } let o = '', i = 0; for (const m of p.matchAll(ATR)) { const q = text(m[2], X); if (!q) continue; z = true; o += spat(p.slice(i, m.index) + m[1], X) + `\${${q[1]}}` + '"'; i = m.index + m[0].length; } return o + spat(p.slice(i), X); }); return z ? C.join('') : null; };
  const rez = (n, L) => { let s = '', i = n.start; for (const [a, b, t] of L.sort((p, q) => p[0] - q[0])) { s += kod.slice(i, a) + t; i = b; } return s + kod.slice(i, n.end); };
  // vráti zoznam náhrad vo vnútri uzla
  const chod = (n, L) => {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'ImportDeclaration' || n.type === 'ExportAllDeclaration' || n.type === 'ImportExpression') return;
    if (n.type === 'Literal') { if (typeof n.value !== 'string') return; const v = n.value; if (!/<[a-z/]/i.test(v)) { const [a, s, b] = orez(v); if (LIST.test(s) && na(s, n)) L.push([n.start, n.end, a || b ? `(${JSON.stringify(a)}+__L(${JSON.stringify(s)})+${JSON.stringify(b)})` : `__L(${JSON.stringify(v)})`]); } else { const c = cely(v, []); if (c !== null) L.push([n.start, n.end, '`' + c + '`']); } return; }
    if (n.type === 'TaggedTemplateExpression') { chod(n.tag, L); return; }
    if (n.type === 'TemplateLiteral') { const X = n.expressions.map(e => { const K = []; chod(e, K); return rez(e, K); }), s = n.quasis.map((q, i) => q.value.cooked + (i < X.length ? `\u0001${i}\u0002` : '')).join(''), c = cely(s, X); L.push([n.start, n.end, '`' + (c ?? n.quasis.map((q, i) => q.value.raw + (i < X.length ? '${' + X[i] + '}' : '')).join('')) + '`']); return; }
    if (n.type === 'Property') { if (n.computed) chod(n.key, L); if (n.shorthand) return; chod(n.value, L); return; }
    if (n.type === 'MemberExpression') { chod(n.object, L); if (n.computed && n.property.type !== 'Literal') chod(n.property, L); return; }
    for (const k in n) { if (k === 'type' || k === 'start' || k === 'end') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(q => chod(q, L)); else if (v && typeof v === 'object') chod(v, L); }
  };
  const L = []; chod(ast, L); return rez({ start: 0, end: kod.length }, L);
}
