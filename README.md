# Náš Eden

3D hra do prehliadača. Zdroj je v `src/`, `npm run build` vytvorí hotovú stránku v `docs/`.

- `src/config.js`: verejné údaje Firebase projektu. S hodnotou `null` beží skúšobná verzia bez prihlásenia.
- `database.rules.json`: pravidlá databázy. Správca je účet zapísaný v databáze pod `admin`, s čiarkami namiesto bodiek, napríklad `meno@gmail,com: true`. Ostatných hráčov pridáva správca priamo v hre cez Nastavenia. Zoznam nepatrí do repozitára.
- Novú minihru pridáš v `src/mini.js`.
