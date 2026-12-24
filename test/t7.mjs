// výpadok zakladateľa počas hry, jeho návrat, odchod zakladateľa a neskoré pridanie
import { start } from './lib.mjs'; const list = process.argv[2].split(','); const { P, run, shot, stop } = await start(['Ema', 'Nina', 'Zuzka', 'Lea']); const [a, b, c, d] = P, S = (p, f, x) => p.evaluate(f, x); await run(.5);
const st = p => S(p, () => { const m = __g.S.match; return m ? [m.state, m.players[m.host]?.name, Object.values(m.players).map(p => p.name + (p.team ?? '')).join('|'), JSON.stringify(m.sim?.score), 'n' + m.sim?.n].join(' ') : 'žiadna'; });
for (const g of list) {
  P.splice(0, 9, a, b, c, d); await S(a, g => __g.invite(g), g); await run(.4); for (const p of [b, c]) { await p.click('#inv'); await p.click('[data-a=join]'); await run(.3); } await a.click('[data-a=start]'); await run(9); console.log(g, '1 beží    ', await st(b));
  P.splice(0, 1); let T = 0; await run(12, async () => { T += .25; return (await S(b, () => __g.S.match.players[__g.S.match.host].name)) !== 'Ema'; }); console.log(g, '2 prevzala po', T, 's', await st(b)); await run(4); console.log(g, '  hrá ďalej ', await st(c));
  await S(a, ms => __adv(ms), T * 1000 + 4000); P.unshift(a); await run(2); console.log(g, '3 Ema späť  ', await st(a), '| rovnaké', await st(a) === await st(c));
  const h = await S(b, () => __g.S.match.players[__g.S.match.host].name), H = h === 'Nina' ? b : c; await H.click('#quit'); await run(2); console.log(g, '4 odišla', h, await st(a));
  if (g === list[0]) await shot(d, 'm7late'); await d.click('#inv'); await run(3); console.log(g, '5 Lea prišla', await st(d), await S(d, () => __g.S.x > 200)); if (g === list[0]) await shot(d, 'm7lea');
  for (const p of P) await S(p, () => { const m = __g.S.match; if (m) __adv(Math.max(0, m.start + 230000 - Date.now())); }); await run(1.5); console.log(g, '6 koniec', await st(a)); for (const p of [a, d, H === b ? c : b]) { await p.click('[data-a=back]', { timeout: 3000 }).catch(() => console.log('bez výsledku')); await run(.4); } console.log(g, '7', await st(b), await S(d, () => __g.S.x < 200));
}
await stop();
