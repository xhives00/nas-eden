// Spoločná fotka: kto stojí nablízku, je na nej. Fotoaparát sa dá okolo skupinky otáčať, nakloniť aj zhora a priblížiť, až potom sa odfotí.
import { clamp, lerp, angLerp } from './util.js'; import { FARX, height } from './zem.js'; import { JAZYK } from './jazyk.js';
export function createFotka(X) {
  document.querySelector('#fotka p').textContent = matchMedia('(pointer:coarse)').matches ? 'Potiahni prstom a natoč foťák. Dvoma prstami ho priblížiš.' : 'Ťahaj myšou a natoč foťák. Kolieskom ho priblížiš.';
  const { S, sfx, cam, ren, scene, others } = X, W = {}, q = s => document.querySelector(s), box = q('#fotka'), rada = q('#fotka p'), snap = q('#snap'), cv = ren.domElement, P = new Map(); let pinch = 0, posl = null;
  // kto je na fotke: ja a všetci do deviatich metrov; jazdec na veľkom zvierati potrebuje viac miesta
  const kto = () => [X.me, ...[...others.values()].filter(o => o.g.position.x < FARX && Math.hypot(o.g.position.x - S.x, o.g.position.z - S.z) < 9)], vyska = o => (o.lift || 0) + (o.hop || 0), velky = o => /^(drk|let:cina|lodp|komb)/.test((o === X.me ? S.k : o.pk) || '') ? 2.6 : 0;
  const ram = f => { const L = f.L, x = L.map(o => o.g.position.x), z = L.map(o => o.g.position.z), y = L.map(o => o.g.position.y + vyska(o) * .8), mid = Q => (Math.min(...Q) + Math.max(...Q)) / 2, r = Math.hypot(Math.max(...x) - Math.min(...x), Math.max(...z) - Math.min(...z)) / 2, v = Math.max(...L.map(vyska)); return { x: mid(x), y: mid(y) + 1.55, z: mid(z), r: r + 1.9 + v * 1.1 + Math.max(...L.map(velky)), h: (Math.max(...y) - Math.min(...y)) / 2 + 1.5 + v * .7 + Math.max(...L.map(velky)) * .55 }; };
  const vzdialenost = q => { const t = Math.tan(cam.fov * Math.PI / 360); return clamp(Math.max(5.8, q.r / (t * cam.aspect) + 1, q.h / t + 1), 4, 24); };
  // rýchle pohľady: spredu, zhora, zboku
  const POHLAD = { s: f => [f.r + (f.jazda ? .5 : 0), f.jazda ? .5 : .1], h: f => [f.r + .35, f.jazda ? .95 : .8], b: f => [f.r + 1.45, .24] };
  W.otvor = (znova = 0) => {
    X.closeSheet(); if (S.x > FARX || S.photo || S.mode !== 'play' || S.fly) return; const L = kto(), f = S.photo = { L, r: S.r, jazda: vyska(X.me) > .5, t: 0, tT: 0 }; S.auto = null; const m = ram(f); [f.a, f.p] = POHLAD.s(f); f.d = vzdialenost(m); if (znova && posl) { f.a = f.r + posl.a; f.p = posl.p; f.d = posl.d; } Object.assign(f, { ca: f.a, cp: f.p, cd: f.d * 1.12, m }); P.clear(); pinch = 0; box.className = ''; rada.style.opacity = ''; document.body.classList.add('foto'); sfx.pop();
  };
  const koniec = W.zrus = () => { const f = S.photo; if (!f) return; S.photo = null; document.body.classList.remove('foto'); snap.textContent = ''; for (const o of f.L) o.happy = 0; };
  const pohni = (a, p) => { const f = S.photo; if (!f) return; f.a += a; f.p = clamp(f.p + p, -.1, 1.5); rada.style.opacity = 0; }, zoom = k => { const f = S.photo; if (f) f.d = clamp(f.d * k, 2.6, 26); };
  W.cvak = () => { const f = S.photo; if (!f || f.t) return; f.t = 3.4; f.n = 0; box.className = 'cvak'; X.say('📸 Úsmev!'); };
  box.addEventListener('pointerdown', e => { if (e.target !== box) return; try { box.setPointerCapture(e.pointerId); } catch { } P.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; });
  const roz = () => { const [a, b] = [...P.values()]; return Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])); };
  box.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; o[0] = e.clientX; o[1] = e.clientY; if (P.size === 1) return pohni(-dx * .0075, dy * .006); if (P.size === 2) { const d = roz(); if (pinch) zoom(pinch / d); pinch = d; } });
  for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, e => { P.delete(e.pointerId); pinch = 0; }); box.addEventListener('wheel', e => zoom(1 + clamp(e.deltaY, -100, 100) * .0012), { passive: true });
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !S.photo) return; const k = b.dataset.f; if (k === 'x') { sfx.tap(); koniec(); } if (k === 'cvak') W.cvak(); if (k === '+') { sfx.tap(); zoom(.8); } if (k === '-') { sfx.tap(); zoom(1.25); } if (POHLAD[k]) { sfx.tap(); const f = S.photo; [f.a, f.p] = POHLAD[k](f); f.d = vzdialenost(f.m) * (k === 'h' ? 1.1 : 1); } });
  // počítač: šípky a WASD otáčajú, medzerník alebo Enter odfotí, Esc odíde
  W.klaves = e => { const K = { ArrowLeft: [.12, 0], KeyA: [.12, 0], ArrowRight: [-.12, 0], KeyD: [-.12, 0], ArrowUp: [0, .08], KeyW: [0, .08], ArrowDown: [0, -.08], KeyS: [0, -.08] }[e.code]; if (K) pohni(...K); else if (e.code === 'Escape' || e.code === 'KeyX') koniec(); else if (/^(Space|Enter|KeyE)$/.test(e.code)) { if (!e.repeat) W.cvak(); } else if (/Add|Equal/.test(e.code)) zoom(.85); else if (/Subtract|Minus/.test(e.code)) zoom(1.18); e.preventDefault(); };
  W.tick = dt => {
    const f = S.photo; if (!f) return; if (S.mode !== 'play' || S.x > FARX || S.fly) return koniec(); if ((f.tT -= dt) < 0) { f.tT = .5; f.L = kto(); }
    const m = ram(f), k = Math.min(1, dt * 9), M = f.m; M.x = lerp(M.x, m.x, k); M.y = lerp(M.y, m.y, k); M.z = lerp(M.z, m.z, k); M.r = m.r; M.h = m.h; f.ca = angLerp(f.ca, f.a, k); f.cp = lerp(f.cp, f.p, k); f.cd = lerp(f.cd, f.d, k);
    const c = Math.cos(f.cp) * f.cd, x = M.x + Math.sin(f.ca) * c, z = M.z + Math.cos(f.ca) * c; cam.position.set(x, Math.max(M.y + Math.sin(f.cp) * f.cd, Math.max(0, height(x, z)) + .6), z); cam.lookAt(M.x, M.y, M.z);
    // kto stojí na nohách, díva sa do fotoaparátu; jazdec ostane, ako je, aby sa dal odfotiť z každej strany
    for (const o of f.L) { o.happy = 1; o.bl = 2; if (vyska(o) < .5) o.g.rotation.y = Math.atan2(x - o.g.position.x, z - o.g.position.z); }
    if (!f.t) return; const n = Math.ceil((f.t -= dt) - .3); if (n !== f.n) { f.n = n; snap.textContent = n > 0 ? n : '📸'; if (n > 0) sfx.tap(); } if (f.t <= 0) { posl = { a: f.a - f.r, p: f.p, d: f.d }; koniec(); odfot(); }
  };
  const odfot = () => {
    sfx.magic(); const old = ren.getPixelRatio(); ren.setPixelRatio(Math.min(2.5, Math.max(old, 1500 / innerWidth))); cam.updateMatrixWorld(); ren.render(scene, cam);
    const w = 1500, H = Math.round(w * innerHeight / innerWidth), c = document.createElement('canvas'), x = c.getContext('2d'), y = new Date(); c.width = w + 80; c.height = H + 170; x.fillStyle = '#fffaf3'; x.fillRect(0, 0, c.width, c.height); x.drawImage(cv, 40, 40, w, H); ren.setPixelRatio(old); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ff5f87'; x.font = '800 66px "Baloo 2",system-ui,sans-serif'; x.fillText('Bupíci · ' + (y.getMonth() === 11 ? 'Vianoce ' + y.getFullYear() : y.toLocaleDateString(JAZYK === 'en' ? 'en-GB' : JAZYK)), c.width / 2, H + 112);
    c.toBlob(b => { if (!b) return; const file = new File([b], 'bupici.jpg', { type: 'image/jpeg' }), u = URL.createObjectURL(b), sh = navigator.canShare?.({ files: [file] }); X.show(() => X.sheet('📸 Fotka', `<img class="foto" src="${u}" alt="Spoločná fotka"><div class="row"><button class="btn" data-a="s">${sh ? '💌 Poslať alebo uložiť' : '💾 Uložiť'}</button><button class="btn soft" data-a="z">📸 Ešte raz</button><button class="btn soft" data-a="x">Zavrieť</button></div>`, a => { if (a === 'x') return X.closeSheet(); if (a === 'z') return W.otvor(1); if (sh) navigator.share({ files: [file] }).catch(() => { }); else { const l = document.createElement('a'); l.href = u; l.download = file.name; l.click(); } }, 'hold')); }, 'image/jpeg', .9);
  };
  return W;
}
