// Vstup do hry v skúškach: kto tu ešte nemá postavu, vytvorí si ju (vo verejnej hre ju aj potvrdí), ostatní idú rovno dnu.
export const vojdi = async (p, meno, kocka = !meno) => {
  await p.waitForFunction(() => ['create', 'play'].includes(window.__g?.S.mode), null, { polling: 150, timeout: 40000 }); if (await p.evaluate(() => __g.S.mode) === 'play') return p;
  if (kocka) await p.click('#dice'); if (meno) await p.fill('#nm', meno); await p.click('#go'); await p.evaluate(() => document.querySelector('#sheet.open [data-a=ano]')?.click()); await p.waitForFunction(() => __g.S.mode === 'play', null, { polling: 100, timeout: 40000 }); return p;
};
