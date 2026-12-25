// Boop! Cvrnknutie do ňufáka: komu ho dáš, tomu to pípne, zasmeje sa a niekedy si aj kýchne.
export const BOOP = '👉 Boop!'; const R = Math.random, any = a => a[Math.floor(R() * a.length)];
const NA = ['Hihi! 🐽', 'Hapčí! 🤧', 'Ejha! 😳', 'Boop naspäť! 👈', 'To šteklí! 😆', 'Píp! 📯', 'Môj ňufák! 🙈'];
export function createBoop(X) {
  const { S, fx, sfx } = X, W = {}; let t0 = 0, nap = 0;
  const nos = o => { const r = o.g.rotation.y, p = o.g.position; return [p.x + Math.sin(r) * .7, p.y + 1.5 * (o.g.scale.y || 1), p.z + Math.cos(r) * .7]; };
  const pip = (o, v) => { const [x, y, z] = nos(o); sfx.pip(v); fx.hearts(x, y, z, 3); fx.spark(x, y, z, 8, '#ffb3d0', .8); };
  W.hit = o => ({ i: '👉', n: 'Boop!', f: () => { const n = performance.now(); if (n < t0) return; t0 = n + 900; S.r = Math.atan2(o.g.position.x - S.x, o.g.position.z - S.z); S.busy = n + 260; X.say(BOOP); pip(o, 1.1); X.pocet?.('boop'); } });
  // niekto boopol: ak som mu stál pred ňufákom, bol to ten môj
  W.saw = (o, txt) => { if (txt !== BOOP || S.mode !== 'play') return; const p = o.g.position, d = Math.hypot(p.x - S.x, p.z - S.z), me = d < 3.4 && Math.cos(Math.atan2(S.x - p.x, S.z - p.z) - o.g.rotation.y) > .2; if (!me) { if (d < 25) sfx.pip(Math.max(0, .6 - d / 40)); return; } pip(X.me, 1.3); X.me.happy = 1; X.buzz(30); const n = performance.now(); setTimeout(() => X.me.happy = 0, 1500); if (n > nap) { nap = n + 2500; setTimeout(() => X.say(any(NA)), 350); if (!S.ride && S.vy === 0) S.vy = 3.2; } };
  return W;
}
