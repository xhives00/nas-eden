// Načítacia obrazovka pri prvom vstupe do sveta. Pod ňou sa postavia všetky domy a postavičky, preložia sa farby a svetlá pre grafickú kartu,
// rozhliadneme sa dookola a až keď hra beží plynulo, obrazovka zmizne. Animácie sú v CSS, takže sa hýbu, aj keď má počítač plné ruky práce.
import * as T from 'three';
const RADY = ['🏰 Keď postavíte zámok, zvolajte v ňom všetkých na hostinu.', '🌈 Na troch tichých ostrovoch ležia kúsky dúhy. Kto ich nájde všetky, vyvezie sa až do oblakov.', '⛵ Po ôsmich stavbách sa odomkne lodenica a s ňou celé more.', '🍓 Unavené jazdné zvieratko nakŕm jahodou, hneď pobeží rýchlejšie.', '🗝️ V truhliciach sa skrývajú čiapky, kamaráti aj hudobné nástroje.', '🔨 Keď stavbu stavia viac kamarátov, je hotová rýchlejšie.', '🗺️ Veľkú mapu si môžeš priblížiť dvoma prstami alebo kolieskom.', '🏰 V Hruhradách sa hýb, trafené zvieratko má chvíľu zakrútenú hlavu.', '🎒 Hudobný nástroj z batoha zahrá pesničku všetkým naokolo.', '🌙 V noci chodia škriatkovia. Čo pokazili, ukáže ráno mapa.'];
const snimka = () => new Promise(ok => requestAnimationFrame(ok)), pockaj = ms => new Promise(ok => setTimeout(ok, ms));
export function nacitaj({ ren, scene, cam, low, S, pic, zvierat, kroky, pohlad, kvalita }) {
  const el = document.querySelector('#nac'), bar = el.querySelector('.np i'), beh = el.querySelector('.nb'), txt = el.querySelector('p'); let r = Math.random() * RADY.length | 0; const rada = () => { txt.textContent = RADY[r++ % RADY.length]; }, T0 = performance.now(), zostava = () => performance.now() - T0 < 14000;
  beh.innerHTML = `<b>${pic('a', zvierat, '🐰')}</b>`; rada(); const iv = setInterval(rada, 3600), na = v => { bar.style.transform = `scaleX(${v})`; beh.style.transform = `translateX(${v * 100}%)`; }; na(.02); el.classList.add('on'); S.nac = true;
  const hotovo = (async () => {
    await snimka(); await snimka(); for (let i = 0; i < kroky.length; i++) { for (let k = 0; k < 400 && zostava(); k++) { let v = true; try { v = kroky[i](k); } catch (e) { console.warn(e); } if (v === true) break; if (typeof v === 'number') na(.02 + (i + v) / kroky.length * .38); await snimka(); } na(.02 + (i + 1) / kroky.length * .38); }
    // programy pre grafickú kartu: prekladajú sa bokom, obrazovka sa zatiaľ hýbe
    await Promise.race([ren.compileAsync(scene, cam).catch(() => { }), pockaj(7000)]); na(.58);
    // tvary a obrázky blízko hráča nahraj po kúskoch
    const G = new Set(), M = new Set(), v = new T.Vector3(), dal = low ? 70 : 120; scene.traverse(o => { if (!o.geometry || o.isSprite) return; v.setFromMatrixPosition(o.matrixWorld); if (Math.hypot(v.x - S.x, v.z - S.z) < dal || o.isInstancedMesh && v.x > -300 && v.x < 300) G.add(o.geometry); for (const m of [].concat(o.material)) if (m?.map) M.add(m.map); });
    const sc = new T.Scene(), ca = new T.Camera(), rt = new T.WebGLRenderTarget(2, 2), mt = new T.MeshBasicMaterial(), L = [...G]; let i = 0; for (const t of M) { try { ren.initTexture(t); } catch { } if (++i % 4 === 0) await snimka(); } const sh = ren.shadowMap.autoUpdate; ren.shadowMap.autoUpdate = false;
    for (let k = 0; k < L.length && zostava(); k += 14) { sc.children.length = 0; for (const g of L.slice(k, k + 14)) { const q = new T.Mesh(g, mt); q.frustumCulled = false; sc.add(q); } ren.setRenderTarget(rt); try { ren.render(sc, ca); } catch { } ren.setRenderTarget(null); na(.58 + .12 * Math.min(1, k / L.length)); await snimka(); } ren.shadowMap.autoUpdate = sh; sc.children.length = 0; rt.dispose(); mt.dispose();
    // rozhliadni sa dookola a počkaj, kým sa snímky ustália; na slabom zariadení radšej hneď uber z krásy
    for (let k = 1; k <= 8 && zostava(); k++) { pohlad(k / 8); na(.7 + k / 8 * .18); await snimka(); await snimka(); }
    for (let pokus = 0; pokus < 3 && zostava(); pokus++) { const D = []; let t = performance.now(); for (let k = 0; k < 90 && zostava(); k++) { await snimka(); const n = performance.now(); D.push(n - t); t = n; const q = D.slice(-14); if (q.length === 14 && Math.max(...q) < 1.7 * [...q].sort((a, b) => a - b)[7] + 9) break; } na(.92 + pokus * .03); const q = D.slice(-14).sort((a, b) => a - b); if (!kvalita(q[q.length >> 1])) break; }
    na(1); await pockaj(Math.max(260, 1300 - (performance.now() - T0)));
  })().catch(e => console.warn(e));
  return hotovo.then(() => { clearInterval(iv); S.nac = false; el.classList.add('pa'); setTimeout(() => el.remove(), 600); });
}
