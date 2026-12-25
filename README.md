# Bupíci

3D hra do prehliadača. Zdroj je v `src/`, `npm run build` vytvorí hotovú stránku v `docs/`.

- `src/config.js`: verejné údaje Firebase projektu. S hodnotou `null` beží skúšobná verzia bez prihlásenia.
- `database.rules.json`: pravidlá databázy. Správca je účet zapísaný v databáze pod `admin`, s čiarkami namiesto bodiek, napríklad `meno@gmail,com: true`. Ostatných hráčov pridáva správca priamo v hre cez Nastavenia. Zoznam nepatrí do repozitára.
- Novú minihru pridáš v `src/mini.js`.
- Rozloženie sveta je v `src/zem.js`. Keď sa zmení, zvýš `SVET` v `src/game.js`: stavby, ktoré by stáli vo vode, sa samy presunú na najbližšie voľné miesto.
- Rybky sú v `src/rybky.js`, lovenie v `src/lov.js`, loď, móla a voľné zvieratá v `src/more.js`, poklad, delo a trampolíny v `src/ostrovy.js`, tvar ostrovov v `src/zem.js`, hudba a zvuky v `src/zvuky.js`.
- Skúšobný režim správcu (🛠️ alebo kláves P) je v `src/cheat.js`.

## Kópia postavičky vo verejnej hre

`src/zaloha.js` raz za minútu a pri odchode odloží postavičku, suroviny a poklady do prehliadača hráča. Keď sa v databáze stratia, pri ďalšom vstupe sa vrátia samé. Nie sú v nej stavby v spoločnej záhrade. Skúša to `test/zaloha.mjs` v emulátore aj s pravidlami databázy.

## Stráženie verejnej hry

`straz/straz.mjs` beží každú hodinu cez GitHub Actions. Skontroluje, či stránka beží a či je v nej presne nasadený súbor, sčíta hráčov a stavby a upozorní na nezvyčajné skoky. Ukladá len súčty, do vetvy `statistika` (`stav.json`, `hodiny.json`, `dni.json`). Hru vypne hodnota `cfg/on = false` v databáze (voliteľne `cfg/msg` s oznamom), jedného hráča záznam `ban/<uid>`.

## Skúšky

`node build.mjs emu` a potom napríklad `Q='?q=1' node test/hraj.mjs 5` (roboti odohrajú celý postup), `test/kolo.mjs varenie,preteky` (celé kolá minihier), `test/n2.mjs` (plavba na ostrov), `test/n9.mjs plavba` (ostrovy; aj `skok`, `poklad`, `delo`, `dobroty`, `stavby`, `zvery`), `test/isl.mjs lad,cuk` (obrázky ostrovov), `test/ruiny.mjs` (pozostatky; aj `naopak`, `tanec`, `caj` pre Ostrov škriatkov), `test/skr.mjs disko` (škriatkovia; aj `prosba`, `lod`), `test/more.mjs` (vodné zvieratá), `test/srv.mjs` (dva servery), `test/n10.mjs` (nič nevhodné pre deti), `test/kat.mjs` (okno stavieb), `test/prenos.mjs` (presun stavieb), `test/profil.mjs` (kde sa míňa čas procesora).

Stavby: `node test/budovy.mjs pila,mlyn` nakreslí ich zblízka do `test/shots/budovy.jpg` (`LOW=1` pre slabšie telefóny), `test/stavby.mjs` vyskúša tabule a oddychové stavby, `Q='?q=1' node test/rych.mjs` zráta trojuholníky v plnej záhrade. Dielne sú v `src/dielne.js`, výbehy, polia a ozdoby v `src/vybehy.js`, tabule v `src/tabule.js`, oddych v `src/oddych.js`.

Lietanie: čínsky drak (`src/cinan.js`, telo na reťazi kostí, päť miest) a sob Rudko pre dvoch. Let, prisadanie a zosadanie je v `src/lietavci.js`, úloha so zvončekmi, kašou a obručami v `src/rudko.js`. Skúšky: `N=5 node test/let.mjs` (päť hráčov na drakovi), `node test/rudko.mjs` (celá úloha), `node test/tvar.mjs cina 5` a `node test/tvar.mjs sob 2` (zblízka), `VYS=1 Q='?q=1' node test/rych.mjs` (záhrada z výšky).

Oblačné mesto je v `src/oblaky.js`, texty úloh, ceny a vtipy v `src/oblaky-ulohy.js`, tvar oblakov v `src/zem.js` (`OBL`). Leží ďaleko na západe (x < -600), ale hráč tam vystúpi dúhou z námestia. Skúša ho `node test/oblaky.mjs` (časti 1, 2 a 3 sa dajú pustiť naraz).

Vzácne farby zvierat: rebríček, šance a schopnosti sú v `src/data.js` (`REBRIK`, `VIE`, `PERK`, `vzacna`), kovový a diamantový odlesk v `src/kov.js`. Podoby 1 až 8 sa zapisujú ako `v` pri zvierati vo výbehu, druhá rovnaká k tomu istému druhu nepríde (`navsteva` v `game.js`). Skúša to `node test/vzacne.mjs` (časti `cisla` a `hra`).

Dračia hora je v `src/drachora.js`, tvar vrchu a chodníka v `src/zem.js` (`HORA`, `hora`, `chodnik`). Postup hráča je v `players/<id>/dho`: `s` skúška 0 až 6, `l` lampáše, `g` kolá na gongoch, `p` perly, `h` hniezdo, `c` farba draka, `t` rekord. Vlastný drak je jazda `drk:<farba>` a dostane sa zápisom `inv/l_jadrak`. Skúša ju `node test/drachora.mjs [od] [po]`, celý priechod po skúškach 0 1, 1 2 až 6 7.
