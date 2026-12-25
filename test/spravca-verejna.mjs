// Verejná hra v skúšobnej verzii: vlastné mená s filtrom, počasie od správcu a tlačidlá na novinky; HRA=verejna node test/spravca-verejna.mjs
process.env.HRA = 'verejna'; process.env.Q ||= '?q=3'; const { start } = await import('./lib.mjs'); const { P: [a, b], run, shot, stop } = await start(['x', 'y']); let zle = 0; const ok = (n, v, x = '') => { console.log(v ? 'ok ' : 'ZLE', n, v ? '' : x); if (!v) zle++; }, S = (f, x) => a.evaluate(f, x);
await run(.5);
// ---- meno postavičky ----
await S(() => __g.X.creator()); ok('meno sa dá písať', await S(() => !document.querySelector('#nm').readOnly && document.querySelector('#nm').maxLength >= 18));
const skus = async t => { await a.fill('#nm', t); await a.click('#go'); await S(() => document.querySelector('#sheet.open [data-a=ano]')?.click()); return S(() => [__g.S.mode, __g.S.name]); };
ok('nadávka neprejde', (await skus('K0k0t'))[0] === 'create'); ok('nadávka s medzerami neprejde', (await skus('k u r v a'))[0] === 'create'); ok('správca neprejde', (await skus('Admin'))[0] === 'create'); ok('cudzie písmo neprejde', (await skus('Привет'))[0] === 'create'); ok('prázdne neprejde', (await skus('  '))[0] === 'create');
{ const [m, n] = await skus('Žofka <7>!'); ok('vlastné meno prejde', m === 'play' && n === 'Žofka 7', m + n); } await run(1);
ok('druhý hráč ho vidí', await b.evaluate(() => [...__g.others.values()].some(o => o.nn === 'Žofka 7')));
await S(() => { __g.net.raw.set(`srv/${__g.S.srv}/pub/${__g.net.uid}/name`, 'Debilko'); }); await run(.5); ok('podvrhnutú nadávku druhý nevidí', await b.evaluate(() => [...__g.others.values()].every(o => o.nn === 'Bupík')));
// ---- počasie ----
await S(() => { __g.world.force = null; __g.S.admin = true; __g.net.spr = true; __g.cheat.apply(); }); await b.evaluate(() => { __g.world.force = null; });
const klik = (k, v = '') => S(([k, v]) => { __g.show(__g.cheat.sheet); [...document.querySelectorAll('#body [data-a]')].find(b => b.dataset.a === k && (b.dataset.v || '') === v)?.click(); }, [k, v]), wx = p => p.evaluate(() => __g.world.weather(__g.net.now()).k);
for (const w of ['dážď', 'sneh', 'hmla', 'dúha', 'mraky', 'slnko']) { await klik('wx', w); await run(3); ok('počasie len pre mňa drží: ' + w, await wx(a) === w, await wx(a)); }
for (const [n, x, z] of [['ľad', -96, -96], ['púšť', 92, 66], ['oblaky', -760, 9]]) { await S(([x, z]) => __g.cheat.go(x, z), [x, z]); await klik('wx', 'dážď'); await run(1.5); ok('dážď platí aj tu: ' + n, await wx(a) === 'dážď' && await S(() => __g.world.prsi > .5), await S(() => __g.world.prsi)); }
await S(() => __g.cheat.go(0, 8)); await klik('wx', ''); await klik('kto', '1'); await klik('wx', 'sneh'); await klik('tm', 'noc'); await run(3); ok('sneh vidia všetci', await wx(a) === 'sneh' && await wx(b) === 'sneh'); ok('noc vidia všetci', await b.evaluate(() => __g.world.clock === .91)); await run(3); await shot(b, 'spravca-sneh');
await klik('kto', ''); await run(1); ok('späť na „len ja“: druhý to už nemá', await b.evaluate(() => !__g.world.adm && __g.world.clock === undefined) && await wx(a) === 'sneh'); await klik('wx', ''); await klik('tm', '');
// ---- novinky ----
for (const k of ['hvi', 'skm', 'reb', 'dzd', 'ski', 'jad', 'obj', 'fot']) { await klik(k); await run(.4); } const p = await S(() => { const p = __g.S.players[__g.net.uid]; return { h: p.obl?.h, m: p.skok?.m, reb: __g.duha.hotovo(), dzd: Object.keys(p.dzd || {}).length, ski: Object.keys(p.skin || {}).length, jad: p.inv?.l_jadrak, obj: Object.keys(p.obj || {}).length, fot: Object.keys(p.foto || {}).length }; });
ok('novinky sa odomkli', p.h >= 20 && p.m === 1 && p.reb && p.dzd >= 6 && p.ski >= 14 && p.jad && p.obj === 9 && p.fot >= 5, JSON.stringify(p));
await klik('pmp'); await run(.5); ok('mapa k pokladu', await S(() => __g.X.pirat.kriziky().length === 1)); await klik('kriz'); await run(2); ok('prenos ku krížiku', await S(() => { const m = __g.X.pirat.kriziky()[0]; return Math.hypot(m.x - __g.S.x, m.z - __g.S.z) < 4; }));
for (let i = 0; i < 9; i++) { await klik('ostr'); await run(2.5); ok('ostrovček ' + i, await S(() => __g.S.y > .2 && __g.S.y < 14), JSON.stringify(await S(() => [__g.S.x, __g.S.y, __g.S.z]))); }
// ---- hráči ----
{ const u = await b.evaluate(() => __g.net.uid); await klik('kemu', u); await run(1.5); ok('prenos k hráčovi', await S(u => { const o = __g.others.get(u).g.position; return Math.hypot(o.x - __g.S.x, o.z - __g.S.z) < 5; }, u)); await S(() => __g.show(__g.cheat.sheet)); await S(() => document.querySelector('#body .mail')?.scrollIntoView()); await shot(a, 'spravca-hraci');
  await S(() => __g.net.set('game/builds/cudzia_1', { t: 'domcek', x: 20, z: 40, r: 0, p: 100, u: Date.now() })); await S(() => { __g.show(__g.cheat.sheet); const q = () => document.querySelector('#body [data-a=reset]'); q().click(); q().click(); }); await run(1); ok('nový začiatok', await S(() => !Object.keys(__g.S.builds).length)); ok('postavička ostala', await S(() => __g.S.players[__g.net.uid]?.name === 'Žofka 7'));
  await S(u => { __g.show(__g.cheat.sheet); const q = () => document.querySelector(`#body [data-a=prec][data-v="${u}"]`); q().click(); q().click(); }, u); await run(1); ok('poslaný preč', await b.evaluate(() => /nemôžeš|bez teba/.test(document.body.textContent))); }
console.log(zle ? `ZLE ${zle}` : 'VŠETKO OK'); await stop(); process.exit(zle ? 1 : 0);
