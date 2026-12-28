# Bupíci

3D hra do prehliadača. Zdroj je v `src/`, `npm run build` vytvorí hotovú stránku v `docs/`.

- `src/config.js`: verejné údaje Firebase projektu. S hodnotou `null` beží skúšobná verzia bez prihlásenia.
- `database.rules.json`: pravidlá databázy. Správca je účet zapísaný v databáze pod `admin`, s čiarkami namiesto bodiek, napríklad `meno@gmail,com: true`. Ostatných hráčov pridáva správca priamo v hre cez Nastavenia. Zoznam nepatrí do repozitára.
- Novú minihru pridáš v `src/mini.js`.
- Rozloženie sveta je v `src/zem.js`. Keď sa zmení, zvýš `SVET` v `src/game.js`: stavby, ktoré by stáli vo vode, sa samy presunú na najbližšie voľné miesto.
- Rybky sú v `src/rybky.js`, lovenie v `src/lov.js`, loď, lodenica (v kóde a v databáze `molo`) a voľné zvieratá v `src/more.js`, poklad, delo a trampolíny v `src/ostrovy.js`, tvar ostrovov v `src/zem.js`, hudba a zvuky v `src/zvuky.js`.
- Režim správcu (🛠️ alebo kláves P) je v `src/cheat.js`. V domácej hre ho má účet z `admin`, vo verejnej ten, koho číslo hráča je v databáze pod `spravca/<číslo> = true` (zapisuje sa len ručne v konzole). Správca verejnej hry smie na každom serveri meniť počasie všetkým (`pocasie`, platí pol hodiny), búrať, premenovať server, poslať hráča preč (`von`) a zakázať mu hru (`ban/<číslo>`). Vlastné počasie správcu je `world.adm`, rozkaz kráľa `world.sky`. Skúšky: `node test/spravca.mjs`, `node test/spravca-verejna.mjs`, v emulátore `node test/spravca-pravidla.mjs` a `node test/emu-spravca.mjs`.
- Vlastné mená postáv a serverov prechádzajú filtrom v `src/slova.js` pri zadaní aj pri zobrazení, vo verejnej hre teda nepomôže ani upravený prehliadač. Nové slovo sa pridáva tam, skúša to `node test/slova.mjs` (zakázané slová sú v `test/slova-zle.txt` zakódované).

## Kópia postavičky vo verejnej hre

`src/zaloha.js` raz za minútu a pri odchode odloží postavičku, suroviny a poklady do prehliadača hráča. Keď sa v databáze stratia, pri ďalšom vstupe sa vrátia samé. Nie sú v nej stavby v spoločnej záhrade. Skúša to `test/zaloha.mjs` v emulátore aj s pravidlami databázy.

## Stráženie verejnej hry

`straz/straz.mjs` beží každú hodinu cez GitHub Actions. Skontroluje, či stránka beží a či je v nej presne nasadený súbor, sčíta hráčov a stavby a upozorní na nezvyčajné skoky. Ukladá len súčty, do vetvy `statistika` (`stav.json`, `hodiny.json`, `dni.json`). Hru vypne hodnota `cfg/on = false` v databáze (voliteľne `cfg/msg` s oznamom), jedného hráča záznam `ban/<uid>`.

Úvod verejnej hry (`vyber` v `src/verejne.js`) dá nováčikovi na výber dve veci: založiť server, alebo zadať kód. Kto už niekde hral, vidí kartičku každého svojho servera s postavou, ktorá tam na neho čaká, a s pozvánkou pre kamarátov (`pozvanka` v `src/kody.js`, odkaz `?k=KÓD`).

Na každom serveri má hráč jednu postavu natrvalo. Je v `u/<uid>/p/post/s<server>` (meno, zvieratko, farba, oblečenie a `t`, čo je vznik servera, aby starý kód neoživil cudziu postavu) a hra ju prekryje cez spoločný záznam `u/<uid>/p`, takže zvyšok kódu o nej nevie. Suroviny, poklady a úlohy sú pre všetky servery spoločné. Zmenu postavičky v hre má len domáca verzia. Skúša to `test/uvod-verejna.mjs`.

Tri spoločné servery sa ukazujú len tomu, kto na nich už hral. `kody: false` v `src/config.js` vráti starý výber.

Vlastné servery (`src/kody.js`): štvormiestny kód bez samohlások a zameniteľných znakov, najviac dva na hráča a 1000 spolu, oboje stráži databáza. Kód sa nedá vypísať, dá sa len opýtať na konkrétny. Názov je v `kod/<kód>/n`: číslo zo zoznamu `MENA`, alebo vlastný ako `číslo obrázka:text`; majiteľ ho zmení cez 🔑. Keď sa na serveri 90 dní nehrá, výber servera začne upozorňovať a po 100 dňoch ho hodinové stráženie zmaže (`straz/uprac.mjs`). Viac serverov povolí jednému hráčovi záznam `lim/<číslo hráča> = "5"` (text, najviac "9"). Skúšky: `node test/kody.mjs` nasucho, v emulátore `node test/kody-pravidla.mjs` (podvody) a `node test/emu-kody.mjs` (päť hráčov a koľko dát hranie prenesie).

Minihry sa nesmú zaseknúť: zakladateľ posiela tep (`hostStep` v `src/game.js`), keď zmĺkne, hru prevezme prihlásený hráč alebo sa do 16 sekúnd zruší. Dĺžku kola (1 až 5 minút, základ 2) si vyberá zakladateľ. Skúša to `node test/cakaren.mjs a` a `b`.

## Hudobné nástroje

Každý nástroj má v `src/kusy.js` vlastnú známu melódiu a povahu. Kto sa pridá k hrajúcemu, dostane sprievod k jeho melódii (`noty` v `src/nastroje.js`). Hrajú skutočné nahrávky zo `static/zvuky/`, ktoré sa sťahujú až pri hraní (`src/nahravky.js`); keď sa nestiahnu, zaznie náhradný zvuk zo `src/zvuky.js`. Súbory vyrába `node nahravky.mjs` zo zvukovej banky FluidR3 GM (Frank Wen, CC BY 3.0). Sólo na fujare je skutočná nahrávka Františka Krstenika (ondrosik, Freesound 372568, CC0), uložená po frázach, aby ju počul aj ten, kto príde bližšie počas hrania. Hlasitosť a ukážky kontroluje `node test/hudba.mjs`.

## Skúšky

`node build.mjs emu` a potom napríklad `Q='?q=1' node test/hraj.mjs 5` (roboti odohrajú celý postup), `test/kolo.mjs varenie,preteky` (celé kolá minihier), `test/n2.mjs` (plavba na ostrov), `test/n9.mjs plavba` (ostrovy; aj `skok`, `poklad`, `delo`, `dobroty`, `stavby`, `zvery`), `test/isl.mjs lad,cuk` (obrázky ostrovov), `test/ruiny.mjs` (pozostatky; aj `naopak`, `tanec`, `caj` pre Ostrov škriatkov), `test/skr.mjs disko` (škriatkovia; aj `prosba`, `lod`), `test/more.mjs` (vodné zvieratá), `test/srv.mjs` (dva servery), `test/n10.mjs` (nič nevhodné pre deti), `test/kat.mjs` (okno stavieb), `test/prenos.mjs` (presun stavieb), `test/profil.mjs` (kde sa míňa čas procesora).

Stavby: `node test/budovy.mjs pila,mlyn` nakreslí ich zblízka do `test/shots/budovy.jpg` (`LOW=1` pre slabšie telefóny), `test/stavby.mjs` vyskúša tabule a oddychové stavby, `Q='?q=1' node test/rych.mjs` zráta trojuholníky v plnej záhrade. Dielne sú v `src/dielne.js`, výbehy, polia a ozdoby v `src/vybehy.js`, tabule v `src/tabule.js`, oddych v `src/oddych.js`.

Lietanie: čínsky drak (`src/cinan.js`, telo na reťazi kostí, päť miest) a sob Rudko pre dvoch. Let, prisadanie a zosadanie je v `src/lietavci.js`, úloha so zvončekmi, kašou a obručami v `src/rudko.js`. Skúšky: `N=5 node test/let.mjs` (päť hráčov na drakovi), `node test/rudko.mjs` (celá úloha), `node test/tvar.mjs cina 5` a `node test/tvar.mjs sob 2` (zblízka), `VYS=1 Q='?q=1' node test/rych.mjs` (záhrada z výšky). Čínsky drak stúpa plynule, všetky ostatné sa dvíhajú skokmi a potom plachtia (`skokmi`, `W.skoc`).

Lietaví kamaráti `src/letuni.js` (čmeliak, jednorožec, ryba, prasiatko, pohovka; v `LIETA` majú `ps`) bežia po zemi, plávajú aj lietajú a vezú spolujazdcov. Jazda sa posiela ako `lnv:<druh>`, zakreslené sú v `node test/letuni-foto.mjs vsetky`, skúša ich `node test/letuni.mjs`. Album ich ukáže len tomu, kto ich má (`taj`).

Špeciálne kódy z nastavení sú v `src/sety.js`: set = zviera, skin, poklady, dáždnik, nástroj, tanec a suroviny, každý hráč ho dostane raz (`players/<uid>/sety/<set>`). V hre je len odtlačok kódu, nový vyrobí `node kod.mjs "NOVÝ KÓD"`; samotné kódy do repozitára nepatria. Skúšky: `KODY=<súbor> node test/sety.mjs`, na emulátore `node test/emu-sety.mjs [doma]`. Obrázky zvierat robí `node thumbs.mjs`.

Sánkovanie je v `src/sanky.js`: kto má sánky, spustí sa z každého svahu, kde je naozaj sneh (`season` nad 0,6, na ostrovčekoch je vždy leto), na Ľadovom ostrove vedie z najvyššieho kopca dráha s mostíkom (`DRAHA`, `naDrahe` v `src/zem.js`). Ostatní vidia sánky cez pohyb `san` a ich druh v poli `d` polohy. Skúša ju `node test/sanky.mjs`.

Sánky dáva a predáva medveď Šmyk pri jazere (`src/smyk.js`): prvé drevené za úlohu s tromi tučniačikmi, šesť ďalších za hviezdičky (spolu 185). Ako vyzerajú a ako jazdia (rýchlosť, trenie, zatáčanie, skok, motor, plávanie), je v `src/sanky-tvary.js`. Hráč ich má v `players/<uid>/san`: `s` stav úlohy, `k` nájdené kúsky, `m` čo má, `on` ktoré sú vybrané. V batohu sa priečinok ukáže až od prvých. Skúša to `node test/smyk.mjs`.

Úlohy majú na minimape, na veľkej mape aj v Oblačnom meste jeden spoločný znak 📌 (`ULOHA` v `src/znak.js`, kreslí ho `daj` v `src/mapa.js`). Zoznam rozrobených úloh pod tlačidlom 📌 v lište (klávesa U) skladá `src/zoznam.js` z toho, čo vráti `W.ulohy()` jednotlivých častí hry: znak, názov, čo treba spraviť, koľko z koľkých a miesto na mape. Nová úloha má vrátiť značku `📌` v `W.marks` a svoj riadok vo `W.ulohy`.

Pád z deviatich metrov a viac bez dáždnika postavičku na dve až tri sekundy omráči (`omrac` v `src/game.js`, hviezdičky `tocky` v `src/chars.js`). Škriatkovia, ktorí sa na svojom ostrove zakrádajú za chrbtom, chodia vo vlnách s dlhšími prestávkami a rybára s rybou na udici nechajú na pokoji (`vlny` v `src/naopak.js`).

Ako Bupíci držia nástroje, je v `src/hranie.js` (`HR`: kde nástroj je, čo je v rukách a kam siahajú labky; `rozdel` priradí tóny ľavej a pravej ruke, takže úder padne presne s tónom). Tvary nástrojov sú v `src/nastroje-tvary.js`. Veľký bubon stojí na zemi a búcha sa doň z oboch strán. Kto začne hrať a stojí, otočí sa tvárou ku kamere. Skúša to `node test/hranie.mjs [id,id]`, obrázky zblízka robí `node test/hranie-foto.mjs "t=bubon,husle&c=0,.5"`.

Lunapark sú stavby za hviezdičky a kopu surovín, na ktorých sa dá voziť. Modely, pohyb a miesta na sedenie sú v `src/park-tvary.js` (`ATR`: každá atrakcia má písmeno `z`, počet miest `m`, `tvar`, `krok` a `miesto`), nasadanie, kamera, hudba kolotočov a platenie v `src/park.js`, cena v hviezdičkách je `hv` v `BUILDS`. V ponuke sa ukážu, keď stojí lodenica alebo má hráč hviezdičky, a stavať sa dajú, keď pozná cestu do Oblačného mesta. Ostatným ide v polohe len `at` + písmeno, miesto, páčka a počítadlo, jazdu si dopočítajú. Platba je zapísaná v `players/<uid>/atr/<server>/<stavba>`; keď atrakcia zo záhrady zmizne, hviezdičky sa vrátia. Vo verejnej verzii majú atrakcie osem miest navyše. Novú atrakciu stačí pridať do `ATR`, `BUILDS`, `CATS` a `TOP` v `src/lietavci.js` a pustiť `node thumbs.mjs`. Skúšky: `node test/park.mjs` (aj `HRA=verejna`), na emulátore `node test/emu-park.mjs [doma]`.

Oblačné mesto je v `src/oblaky.js`, texty úloh, ceny a vtipy v `src/oblaky-ulohy.js`, tvar oblakov v `src/zem.js` (`OBL`). Leží ďaleko na západe (x < -600), ale hráč sa tam vyvezie po dúhe z námestia. Dúha sa ukáže tomu, kto nazbieral jej tri kúsky na tichých ostrovoch, kde nie sú iné úlohy (`src/duha.js`, uložené v `players/<uid>/duha`, skúša `node test/duha.mjs`). Kúsky sú na mape označené obláčikom s dúhou, a to až keď stojí lodenica a hráč si vezme úlohu z tabule. Mesto skúša `node test/oblaky.mjs` (časti 1, 2 a 3 sa dajú pustiť naraz). Tvary vecí z hviezdneho obchodíku sú v `src/nebesa.js`: krídla pri skoku mávnu, vynesú vyššie a pri páde plachtia (`node test/kridla.mjs`). Škriatkovský zbor s dirigentom, harfou a trúbkami je v `src/zbor.js`, spev skladá `zborSpev` v `src/hlasy.js` (`node test/zbor.mjs`).

Trampolínový ostrov (`src/trampoliny.js`, miesto `SKOK` v `src/zem.js`) je posledné miesto v hre a leží za hranicou sveta, takže sa tam nedá doplávať ani doletieť. More vedie len po jeho dohľad (`priSkoku` v `src/zem.js`): loď a jazdné zviera tam otočí vlna, plavca bez zvieraťa odpinkne delfín o pár metrov späť (`src/priboj.js`, `node test/otocka.mjs`). V hviezdnom obchodíku v oblakoch sa za 25 ⭐ (`CENA`) kúpi Skákacia mapa, s ňou sa dá konfetové delo mieriť ručne. Kto trafí krížik, priletí na ostrov a delo si cestu zapamätá, kto nie, čľupne do mora a pláva odtiaľ. Na ostrov, ktorý ešte nikto neobjavil, sa delom dostať nedá: dopadne sa pri ňom a delfín plavca z dela k brehu nepustí. Rekordy a mapa sú v `players/<uid>/skok`. Skúšky: `node test/skok.mjs`, `node test/skok-cpu.mjs`, `JAZ=en node test/skok-jazyk.mjs`. Okolo stredu je šesť dráh s trampolínami rôznych tvarov (`src/drahy.js`): v `DRAHY` má každá trampolína len miesto a čas letu, rýchlosť aj sklon sa dopočítajú, takže novú dráhu stačí dopísať do zoznamu a pridať jej kameru do `KAM`. Hráč letí sám, stlačením skoku presne pri dotyku vyletí vyššie k hviezde. Najlepší výsledok je v `players/<uid>/skok/dr/<dráha>`, ostatní dostanú v polohe len kód skoku (`dr` + dráha, skok, presný odraz) a let si dopočítajú. Skúša ich `node test/drahy.mjs cik,sli` (aj `bil,lop`, `kve`, `okr`), pohľady robí `test/drahy-foto.mjs`. Späť na námestie strieľa hotové delo pri dúhovej bráne (`DELO` v `src/trampoliny.js`), nič na ňom netreba stavať ani mieriť.

Pri mostíku ☂️ na kraji hlavného oblaku sa dá zoskočiť cez bránky (`src/zoskok.js`, tri trate v `TRATE`). Hráč len zatáča, výšku drží hra sama; rekord je v `obl/z/<trať>`, odmena sú hviezdičky. Pri páde z väčšej výšky sa dáždnik otvorí sám (`S.pad` v `src/game.js`). Skúša to `node test/zoskok.mjs` (`pad`, `0`, `1`, `2`, `bez` sa dajú pustiť naraz).

Dáždniky: sedem druhov (prvý, dúhový, dostane hráč pri prvom vstupe do Oblačného mesta) je v `src/dazdniky.js` (`DAZD`: ako pomaly klesá, ako rýchlo letí, či má motor), našetrené sú v `players/<uid>/dzd`, vybraný v `dz`. Predáva ich hviezdny obchodík v oblakoch (`CENY`), od Oblačného mesta bývajú aj v truhliciach a v mapách. Skinov je štrnásť v `src/skiny.js` (`SKINY`, vzory `vzor`, kovové v `kovy`), predáva ich žaba Hopsalka na Trampolínovom ostrove a sú v Špeciálnom pirátskom poklade, našetrené v `players/<uid>/skin`, pôvodná farba v `farba`. Kapitán Makrela na Pirátskom ostrove predáva mapy pokladov (`src/pirat.js`, ceny v `MAPY`), poklad leží na náhodnom mieste ktoréhokoľvek ostrova alebo domácej záhrady (`players/<uid>/pmap`). Skúšky: `node test/dazdniky.mjs`, `node test/pirat.mjs`, `node test/delo.mjs`.

Dážď: čiarky a dopady kvapiek kreslí grafická karta (`src/dazd.js`), zotmenie je v `src/world.js` (premenná `tma`), zvuk je slučka, ktorú zloží `node dazd-zvuk.mjs`. Skúšky: `node test/dazd.mjs`, `node test/dazd-zvuk.mjs`.

Paluba pirátskej lode je v `src/paluba.js`: na loď sa dá naskočiť, chodiť po nej a kormidla sa chopí, kto chce. Kto stojí na palube, posiela v `pos` pole `v: ['lodp', x, výška, z]` voči lodi, kormidelník `v: ['kor', id stavby]`. Zakotvená loď je v `boats` (`p`, `b` = domáca stavba, `t` = kedy zakotvila), po 15 minútach bez ľudí sa vráti k mólu. Skúšky `test/paluba.mjs` a `test/emu-paluba.mjs`.

More: deväť malých ostrovčekov je v `src/ostrovceky.js` (polohy a kopce v `OSTROVCEKY` v `src/zem.js`, každý má vlastnú hádanku), tam sú aj plávajúce sudy, debny a fľaše. Objavené má hráč v `obj/<ostrovček>` (1 objavený, 2 poklad). Dvanásť vzácnych morských tvorov a foťák sú v `src/tvory.js`: poloha sa počíta zo spoločného času, hodnotenie najlepšej fotky je vo `foto/<tvor>` (odmena za fotky nie je, len obrázok v albume), samotné obrázky len v prehliadači hráča. Hlbokomorské ryby majú v `src/rybky.js` vodu `hlbina`. Skúšky: `test/ostrovceky.mjs`, `test/tvory.mjs`, `test/emu-more.mjs` (aj `doma`), obrázky `test/ostrovceky-tvar.mjs` a `test/tvory-tvar.mjs`.

Lode, kombajn a šarkan: pirátska loď je v `src/korab.js` (stavba `korab`, plavba v `src/more.js`), tri neznáme lode s pevnými trasami v `src/tajlode.js` (trasy prepočíta `node test/trasy.mjs`), kombajn správcu v `src/kombajn.js`, včielky po mede v `src/vcielky.js`, veľký šarkan so zastávkami na kopcoch v `src/sarkan.js`, kraby v `src/kraby.js`. Čo je v hre len časť roka, riadi `src/sezony.js` (`?mesiac=4` to na skúšku prestaví). Skúšky: `node test/korab.mjs` (aj `taj`), `node test/kombajn.mjs` (aj `med`), `node test/sarkan.mjs` (aj `kraby`), `node test/rudko.mjs`.

Veľká mapa sa pri približovaní iba zväčšuje z hotovej predlohy a ostrá sa dokreslí v pokoji (`src/mapa.js`), rýchlosť kreslenia meria `node test/mapa.mjs`.

Vzácne farby zvierat: rebríček, šance a schopnosti sú v `src/data.js` (`REBRIK`, `VIE`, `PERK`, `vzacna`), kovový a diamantový odlesk v `src/kov.js`. Podoby 1 až 8 sa zapisujú ako `v` pri zvierati vo výbehu, druhá rovnaká k tomu istému druhu nepríde (`navsteva` v `game.js`). Skúša to `node test/vzacne.mjs` (časti `cisla` a `hra`).

Dračia hora je v `src/drachora.js`, tvar vrchu a chodníka v `src/zem.js` (`HORA`, `hora`, `chodnik`). Postup hráča je v `players/<id>/dho`: `s` skúška 0 až 6, `l` lampáše, `g` kolá na gongoch, `p` perly (bity poľa `PERLY`, všetkých sedem je na hore alebo do 75 m od nej), `h` hniezdo, `c` farba draka, `t` rekord. Vlastný drak je jazda `drk:<farba>` a dostane sa zápisom `inv/l_jadrak`. Skúša ju `node test/drachora.mjs [od] [po]`, celý priechod po skúškach 0 1, 1 2 až 6 7.

Postup v hre: záhrada, po ôsmich stavbách lodenica (`po: 8` v `src/data.js`) aj s loďkou, potom ostrovy a tri kúsky dúhy, Oblačné mesto a nakoniec Trampolínový ostrov. Konfetové delo sa dá postaviť po prvom objavenom ostrove, Dračie hniezdo po troch (`obj` v `src/data.js`). Dračiu pagodu odomkne všetkým na serveri plán od majstra Bambusa na Dračej hore (`src/plan.js`, stav v `players/<uid>/pag`, spoločný záznam `stats/planpag`, skúša `node test/plan.mjs`).

Odmeny podľa postupu: `src/postup.js` povie, kde hráč v hre je (`kde()`: 0 záhrada, 1 more, 2 oblaky, 3 trampolíny), a podľa toho ladí, čo padá z truhlíc, darčekov, želaní a zakopaného pokladu (`BALIK` suroviny, `SANCE` šance). Keď padnú len suroviny viackrát po sebe, ďalší nález je zaručene niečo lepšie (`ist`, počíta sa v `players/<uid>/smola`). Hráč žiadnu úroveň nevidí. Vodné zvieratá sa skamarátia za tri maškrty (`ch` v `MORSKE`). Skúša to `node test/postup.mjs`.

Rajský ostrov: dedinka ostrovanov je v `src/raj.js` (miesto si vyberie z `MIESTA`, aby nestála na stavbách hráčov), skúša ju `node test/raj.mjs`, plynulosť príchodu `node test/raj-cpu.mjs`. Tance sú v `src/tance.js` (`TANCE`, ceny `c`), naučené má hráč v `players/<uid>/tc/<tanec>`, ostatní ich vidia cez `pos.a` = `tc:<tanec>`. Hulu učí náčelníčka, ostatné DJ na Ostrove škriatkov. Hráča postupom vedie osem úloh z tabule na námestí (`src/ulohy.js`): stav je v `players/<uid>/ul/<úloha>` (1 vzatá, 2 splnená, 3 odmena vyzdvihnutá), skúša ich `node test/ulohy.mjs`. Kým lodenica nestojí, z mora každého vráti vlna (`src/priboj.js`), rieky a jazerá sú voľné. Skúša to `node test/lodenica.mjs`.

Priateľstvo so škriatkami: diskotéka je model v `src/disko.js` (tam je aj to, kde sa dá stáť, aby nikto netancoval v pulte), tanečníci a diskotéka v lese v `src/skriatkovia.js`, pomoc DJ-ovi s piatimi zrkadielkami v `src/kamarati.js`. Stav hráča: `zrk/z0..z4`, `skam` (patrí k nim), `bskr` (bol na Ostrove škriatkov). Skúšky: `node test/kamarat.mjs ostrov` a `les`, fotky `node test/disko-foto.mjs`.

Škriatkovský cirkus: stan, náčinie a maringotka sú tvary v `src/cirkus-tvary.js`, predstavenie aj hľadanie artistov na Ostrove škriatkov v `src/cirkus.js`. Stav hráča: `cir/a0..a3` (nájdení artisti), `cirk` (deň, keď sa cirkus poskladal), `cirr` (posledné predstavenie s pukancami). Prichádza cez deň asi každý druhý deň v hre, kým je pri polohe niekoho z hráčov príznak `f` (1 priateľ škriatkov, 2 pozval cirkus, 4 dnes príde istotne). Hneď ho privolá aj tlačidlo v admin móde. Skúšky: `node test/cirkus.mjs ostrov` a `stan`, fotky `node test/cirkus-foto.mjs`, plynulosť `node test/cirkus-cpu.mjs`.

Kapela škriatkov (`src/kapela.js`): koľký raz za sebou kto hrá, sa posiela v `pos.h[4]`, od tretieho razu pribiehajú škriatkovia a sprevádzajú tú istú pesničku, po minúte ticha sa rozutekajú. Skúša to `node test/kapela.mjs`.

Batoh sa plní postupne: priečinky dáždniky, nástroje a tance ukáže `src/batoh.js`, až keď má hráč prvú vec (tance od prvej návštevy Ostrova škriatkov). Prvý dáždnik je darček v Oblačnom meste, prvý nástroj je za úlohu `hudba` z tabule. Kto nemá dáždnik, pri páde sa len odrazí. Skúša to `node test/batoh-postup.mjs`; ostatné skúšky majú dáždnik od začiatku (`PRVY=1` to vypne).

Oznamy a bublinky ostávajú na obrazovke podľa dĺžky textu (`citaj` v `src/util.js`), oznamy navyše čakajú v rade, aby sa nevytláčali (`toast` v `src/game.js`, `node test/napisy.mjs`). Roh na strome skúša `node test/roh.mjs`, uloženie nových vecí vo verejnej verzii `node test/emu-kamarat.mjs`.

## Jazyky

Verejná hra sa pri prvom otvorení rozhodne sama: slovenský alebo český prehliadač, prípadne časové pásmo Bratislavy či Prahy, dostane slovenčinu, ostatní angličtinu (`SAM` v `build.mjs`, skúša `node test/jazyk-sam.mjs`). Voľba hráča platí vždy a kto už hral, tomu sa jazyk nezmení. Domáca hra sa otvára po slovensky.

Zdroj aj databáza sú po slovensky. `build.mjs` obalí texty, ktoré sú v slovníkoch `preklad/en.json` a `preklad/de.json`, a hra ich vymení podľa jazyka zvoleného v nastaveniach (`src/jazyk.js`, voľba je v `localStorage`). Kľúč je slovenský text, `{0}` je premenná časť a `súbor.js|text` platí len v danom súbore. Nový text bez prekladu vypíše zostavenie pod „Bez prekladu“. Skúšky: `JAZ=de node test/jazyky.mjs`, `node test/jazyky-uvod.mjs`, `HRA=verejna node test/jazyky-dvaja.mjs`.

## Účty a prehľad vo verejnej hre

Prihlasovanie (`src/prihlas.js`) zapína `ucet: true` v `src/config.js`. Kto hral pred jeho zavedením bez účtu, môže ho odložiť. Prehľad svetov `prehlad.html` stavia `prehlad/build.mjs`; kódy svetov vidí len zariadenie zapísané v databáze v `spravca/`.

Súhrnné počty (`src/sucty.js`): kam sa noví hráči vo verejnej hre dostanú, kde prestanú, čo vyskúšajú a ako dlho vydržia. Do databázy ide len `stat/d/<deň>/g_0<krok>` + 1, kľúče sa zmestia do dnešných pravidiel. Aby sa hráč nerátal dvakrát, má pri postavičke `u/<uid>/p/kr`. Starí hráči a správca sa nerátajú. Nový krok patrí do `KROKY` v `src/sucty.js` a jeho názov do `prehlad/prehlad.js`, názov novej úlohy z tabule do `ULOHY` tamtiež (stráži to `node test/sucty.mjs` v emulátore). Keď sa začne počítať niečo iné, treba upraviť aj `verejna/rodicia*.html`.

## Hlasy a zvuky

Nič sa nesťahuje okrem nástrojov a dažďa. `src/hlasy.js` skladá hlasy (mrmlanie postáv, jupííí, smiech), `src/rec.js` rozhoduje, čo zaznie pri vete, smajlíku alebo trúbení, a ostatní hráči to počujú podľa vzdialenosti. Skúšky: `node test/hlasy.mjs` (hlasitosť a ukážky), `node test/zvuky-hra.mjs`.

Stromy: listnaté sú zliate guľôčky (`src/priroda.js`), ihličnany majú vlastnú hladkú sieť s poschodiami konárov (`src/ihlicnany.js`), každý v troch podrobnostiach. Kde ktorý rastie, hovorí zoznam `TS`. Obrázky zo všetkých krajov: `node test/les-foto.mjs`. Znak škriatkov je jeden obrázok v `src/znak.js`, na mape sa kreslí priamo a v textoch ho ukáže maličké písmo namiesto smajlíka 🧝.

Hlásenia: čo sa deje na nejakom mieste (líška, truhlica, sob, cirkus, diskotéka), sa ohlási len obrázkom hneď vedľa mapky, ktorý na ňu skočí na správne miesto (`src/znacky.js`, `X.ukaz`). Textové hlásenia sa dajú odsunúť prstom alebo myšou. Skúša to `node test/hlasenia.mjs`.

Sklad (`src/sklad.js`): stavba, do ktorej sa odkladajú suroviny. Obsah je pri stavbe v `builds/<id>/sk/<surovina>`, plný sklad sa nedá zbúrať a upratovanie verejnej hry ho nechá stáť dlhšie. Skúša ho `node test/sklad.mjs` (aj s `HRA=verejna`).

Texty: `toast(text, druh, kde)`. S tretím údajom (bod `[x, y, z]` alebo funkcia, ktorá ho vráti) sa text ukáže v bubline nad tým, kto ho hovorí (`src/bubliny.js`): zblízka je veľká, z diaľky malá, a kto odíde, nechá ju za sebou. Čo hráč nemá ako vidieť, a všetko bez miesta, ide do úzkeho riadku celkom hore, na telefóne po jednom. Reč, ktorú si postava drží sama, robí `bublina(text)`. Odpoveď na ťuknutie v okne sa ukáže nad oknom. Obrázky udalostí (`X.ukaz`) sa ukážu hneď vedľa mapky. Skúšajú to `node test/bubliny.mjs` a `node test/hlasenia.mjs`.

Spoločná fotka je v `src/fotka.js`: foťák sa okolo skupinky otáča ťahaním, nakloní sa aj zhora, priblíži sa dvoma prstami, kolieskom alebo tlačidlami a odfotí sa až spúšťou. Kto stojí na nohách, díva sa do foťáka, jazdec na zvierati ostane, ako je. Skúša ju `node test/fotka.mjs`.

Žarty kráľa na hrade sú v `src/zarty.js` (ovečky, ufóni, únos škriatkami, obrie hlavy, cukríkový dážď), idú cez spoločný záznam `rozkaz`. Každý sa z nich môže hneď vykrútiť. Skúša ich `node test/zarty.mjs`, obrázky robí `node test/zarty-foto.mjs`.

Točiaca sa mačka na diskotéke je v `src/macka.js` (cena `CENA`, tempo a dĺžka tamtiež, záznam `disko/m`), kupuje sa u DJ-a Ponožku. Hudba aj hlas sú vlastné, skladajú sa v prehliadači. Svetlá menia farbu najviac trikrát za sekundu a pri nastavení „menej pohybu“ neblikajú. Skúšajú to `node test/macka.mjs` a `node test/macka-zvuk.mjs`.

Spoločná pesnička: keď sa ku hráčovi pridajú všetci škriatkovia, zahrajú spolu jednu skladbu, každý na svojom nástroji (`src/spolocna.js`, `node test/kapela.mjs`). Milkshakové jazero s penou, ktorá sa pred plavcom rozostupuje, a pohár s vodopádom sú v `src/milkshake.js`. Krabík z pokladu chodí do strany a v pokoji sa vzpriami (`src/krabik.js`).

Simulovaní hráči: `node test/boti.mjs <štýl> [semienko] [minút hry] [sekúnd behu]` pustí do hry hráča, ktorý chodí, zbiera, stavia a ťuká na skutočné tlačidlá (`test/bot.js`), a zapíše, kedy čo splnil a kde uviazol (`test/shots/bot-*.json`). Štýly sú v `test/bot-styly.js`: poslušný nováčik `posluch`, `stavitel`, cesta od lodenice po Trampolínový ostrov `cesta`, malé dieťa `dieta`, `zmatok`, `prieskum`, dvaja naraz `dvaja`, všetky úlohy naraz `vsetko`, príchod na hotový server `hotova`. Či sa úlohy nebijú, stráži `node test/stret.mjs`, všetky značky na mape prejde `node test/miesta.mjs zac` (alebo `vsetko`) a návrat do hry uprostred úlohy `node test/prerusenie.mjs`. Na jednom mieste sa rady rozrobených úloh striedajú (`miestna` v `src/game.js`) a miesta úloh sa nedajú zastavať (`W.blok`).

Prvé minúty: úlohu „Plné vrecká“ dostane nový hráč sám (`src/ulohy.js`, `W.tick`) a ružová šípka ho vedie k stromu, kameňu, tabuli a prvej stavbe (`src/sipka.js`, kam ukazuje, povie `W.kam`). Po druhej odmene zmizne. V zozname úloh sa dá tlačidlom 📍 vybrať, ktorá úloha svieti hore (`src/zoznam.js`). Skúša `node test/novacik.mjs`.
