// hráč obnoví stránku uprostred minihry (aj zakladateľ) a vráti sa do nej; v tvorbe postavičky ho hra nesmie rušiť
import { start } from './lib.mjs'; const { P, run, shot, stop } = await start(['Ema', 'Nina', 'Zuzka']); const S = (p, f, x) => p.evaluate(f, x), [a, b, c] = P; await run(.5);
const st = p => S(p, () => [__g.S.name, __g.S.mode, document.body.className, __g.S.x > 900 ? 'aréna' : 'záhrada', __g.S.match?.state, __g.S.match?.players[__g.S.match.host]?.name, document.querySelector('#inv').style.display, document.querySelector('#sheet').className].join(' | '));
for (const [g, who] of [['varenie', b], ['hviezdy', a], ['gulovacka', c]]) {
  await S(a, g => __g.invite(g), g); await run(.5); for (const p of [b, c]) { await p.click('#inv'); await p.click('[data-a=join]'); await run(.3); } await a.click('[data-a=start]'); await run(8);
  const id = await S(who, () => __g.net.uid), o = await S(who, () => Math.round(Date.now())); P.splice(P.indexOf(who), 1); await who.reload(); await S(who, () => 0); await who.waitForFunction(() => window.__g?.S.mode === 'create'); const now = await S(P[0], () => Date.now()); await S(who, n => __adv(n - Date.now()), now); P.push(who); await run(2); console.log(g, 'v tvorbe ', await st(who));
  const go = who; if (!await S(go, () => document.querySelector('#nm').value)) await go.fill('#nm', who === a ? 'Ema' : who === b ? 'Nina' : 'Zuzka'); await go.click('#go'); await run(3); console.log(g, 'po návrate', await st(who), await S(who, () => document.querySelector('#hud').innerText.replace(/\n/g, ' '))); if (g === 'varenie') await shot(who, 'obnov');
  for (const p of P) await S(p, () => { const m = __g.S.match; if (m) __adv(Math.max(0, m.start + 230000 - Date.now())); }); await run(2); for (const p of [b, c, a]) { console.log('  koniec', await st(p)); await p.click('[data-a=back]').catch(() => console.log('bez výsledku')); } await run(1); console.log(g, 'potom', await st(who)); P.splice(0, 9, a, b, c);
}
await stop();
