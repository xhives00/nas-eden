// Dva servery s rovnakou mapou: každý má vlastné stavby, zásoby aj postavičky. Druhý žije v databáze pod game/s2.
export const SRV = { 1: ['🌷', 'Server 1'], 2: ['🌻', 'Server 2'] };
const KEY = 'eden-server', at = (z, p) => z === '2' ? p.replace(/^game(?=\/|$)/, 'game/s2') : p;
export const onServer = (net, z) => { if (z !== '2') return net; const q = { ...net }; for (const k of ['on', 'set', 'write', 'update', 'inc', 'tx', 'gone', 'forget']) if (net[k]) q[k] = (p, ...a) => net[k](at(z, p), ...a); return q; };
// po „Nová verzia“ sa hráč vráti rovno na svoj server; ?z=1 alebo ?z=2 výber preskočí
export const stay = z => { try { sessionStorage[KEY] = z; } catch { } };
const auto = () => { const q = location.search.match(/[?&]z=([12])/)?.[1]; let s; try { s = sessionStorage[KEY]; delete sessionStorage[KEY]; } catch { } return q || (SRV[s] ? s : null); };
export function pickServer(net, { box, pic, esc, tap }) {
  const a = auto(); if (a) return Promise.resolve([a, null]); let last; try { last = localStorage[KEY]; } catch { }
  return new Promise(ok => {
    const D = { 1: {}, 2: {} }, off = []; let raf = 0;
    const draw = () => { raf = 0; box.querySelector('.two').innerHTML = Object.entries(SRV).map(([z, [i, n]]) => { const { players: P = {}, pos = {}, builds: B } = D[z], me = P?.[net.uid], on = Object.keys(pos || {}).filter(k => k !== net.uid && P?.[k]?.name).map(k => P[k].name), k = Object.keys(B || {}).length; return `<button data-z="${z}" class="${last === z ? 'on' : ''}"><strong>${i} ${n}</strong><span class="me">${me?.animal ? `${pic('a', me.animal, '🐾')}${me.hat && me.hat !== 'nic' ? pic('h', me.hat) : ''}<b>${esc(me.name || '')}</b>` : '<b>➕ Nová postavička</b>'}</span><small>${B === undefined ? '…' : on.length ? '🟢 Hrá tu: ' + on.map(esc).join(', ') : 'Teraz tu nikto nie je'}${k ? ` · stavby: ${k}` : ''}</small></button>`; }).join(''); };
    for (const z in SRV) for (const k of ['players', 'pos', 'builds']) off.push(net.on(at(z, 'game/' + k), v => { D[z][k] = v || {}; raf ||= setTimeout(draw, 40); }));
    draw(); box.style.display = 'flex';
    box.onclick = e => { const z = e.target.closest('[data-z]')?.dataset.z; if (!z) return; tap?.(); box.onclick = null; clearTimeout(raf); raf = 1; off.forEach(f => f?.()); try { localStorage[KEY] = z; } catch { } box.style.display = 'none'; ok([z, D[z === '1' ? '2' : '1'].players?.[net.uid] || null]); };
  });
}
