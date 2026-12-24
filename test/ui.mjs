import { start } from './lib.mjs'; const { P: [a], run, shot, stop } = await start(['Ema']);
const S = (f, x) => a.evaluate(f, x);
if (process.argv[2] !== 'play') { await S(() => { document.querySelector('#bC').click(); [...document.querySelectorAll('[data-a=look]')][0].click(); }); await run(.6); await shot(a, 'u1'); for (const t of ['hat', 'wear', 'buddy']) { await a.click(`[data-t=${t}]`); await run(.3); await shot(a, 'u-' + t); } await a.click('#go'); }
await S(() => { __g.me.set({ animal: 'liska', color: '#e8975a', hat: 'santa', wear: 'sal', buddy: 'drak' }); __g.furs(); }); await run(1.5); await shot(a, 'u2'); console.log(await S(() => JSON.stringify(__g.ren.info.render))); await S(() => { document.querySelector('#bB').click(); }); await run(.2); await shot(a, 'u3'); await stop();
