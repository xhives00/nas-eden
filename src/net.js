// Jedno rozhranie, dve verzie: Firebase (naostro) a lokálna skúšobná (karty v jednom prehliadači).
const copy = v => v == null ? null : structuredClone(v), get = (o, p) => p.split('/').reduce((a, k) => a?.[k], o);
export async function localNet() {
  const KEY = 'eden-demo', ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
  let uid; try { uid = sessionStorage.uid ||= 'u' + Math.random().toString(36).slice(2, 9); } catch { uid = 'u' + Math.random().toString(36).slice(2, 9); }
  let D = {}; try { D = JSON.parse(ls.get(KEY)) || {}; } catch { } const subs = []; let ch, timer;
  try { ch = new BroadcastChannel(KEY); } catch { }
  const put = (p, v) => { const k = p.split('/'), l = k.pop(); let o = D; for (const q of k) { if (typeof o[q] !== 'object' || !o[q]) { if (v == null) return; o[q] = {}; } o = o[q]; } if (v == null) delete o[l]; else o[l] = typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v; };
  const fire = p => subs.forEach(s => (p === s.p || p.startsWith(s.p + '/') || s.p.startsWith(p + '/')) && s.f(copy(get(D, s.p))));
  const write = (p, v) => { put(p, v); fire(p); ch?.postMessage([p, v ?? null, uid]); save(); }, save = () => { clearTimeout(timer); timer = setTimeout(() => { const { pos, match, ...r } = D.game || {}; for (const s of ['s2', 's3']) if (r[s]) { const { pos, match, ...q } = r[s]; r[s] = q; } const o = { ...D, game: r }; if (D.srv) { o.srv = {}; for (const s in D.srv) { const { pos, match, ...q } = D.srv[s]; o.srv[s] = q; } } ls.set(KEY, JSON.stringify(o)); }, 300); };
  for (const g of [D.game, D.game?.s2, D.game?.s3]) if (g) delete g.pos, delete g.match;
  if (ch) ch.onmessage = e => { const [p, v, from, many] = e.data; if (p === '?') { for (const G of ['game/', 'game/s2/', 'game/s3/']) { const m = get(D, G + 'pos/' + uid); if (m) ch.postMessage([G + 'pos/' + uid, m, uid]); const q = get(D, G + 'players/' + uid); if (q?.name) ch.postMessage([G + 'players/' + uid, q, uid]); const x = get(D, G + 'match'); if (x && (x.host === uid || x.host === from)) ch.postMessage([G + 'match', x, uid]); } for (const s in D.srv || {}) for (const k of ['pos', 'pub']) { const q = `srv/${s}/${k}/${uid}`, m = get(D, q); if (m) ch.postMessage([q, m, uid]); } return; } if (many) for (const k in v) put(p + '/' + k, v[k]); else put(p, v); fire(p); };
  ch?.postMessage(['?', 0, uid]);
  const gone = []; addEventListener('pagehide', () => gone.forEach(p => write(p, null)));
  const n = {
    demo: true, uid, email: '', now: () => Date.now(), on: (p, f) => { const s = { p, f }; subs.push(s); f(copy(get(D, p))); return () => subs.splice(subs.indexOf(s), 1); },
    set: async (p, v) => write(p, v), update: async (p, o) => { for (const k in o) put(p + '/' + k, o[k]); fire(p); ch?.postMessage([p, copy(o), uid, 1]); save(); }, inc: async (p, by) => write(p, (get(D, p) || 0) + by), multi: async o => { for (const k in o) write(k, o[k]); },
    tx: async (p, f) => { const v = f(JSON.parse(JSON.stringify(get(D, p) ?? null))); if (v === undefined) return false; write(p, v); return true; }, id: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6), gone: p => gone.push(p), forget: p => { const i = gone.indexOf(p); if (i >= 0) gone.splice(i, 1); }
  }; return n;
}
import { prihlas, ucty } from './prihlas.js'; import { JAZYK } from './jazyk.js';
export async function fireNet(cfg, needLogin, bezUctu) {
  const [{ initializeApp }, A, D] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/database')]);
  const app = initializeApp(cfg), auth = A.getAuth(app), db = D.getDatabase(app); auth.languageCode = JAZYK; if (cfg.emu) { A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); D.connectDatabaseEmulator(db, '127.0.0.1', 9000); }
  const uctom = bezUctu && cfg.ucet && { auth, A, D, db, cfg, app2: () => { const a = A.getAuth(initializeApp(cfg, 'over' + Date.now())); if (cfg.emu) A.connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true }); return a; } };
  const user = uctom ? (await auth.authStateReady(), await prihlas(uctom)) : await new Promise(ok => { A.onAuthStateChanged(auth, u => { if (u) ok(u); else if (bezUctu) A.signInAnonymously(auth).catch(e => needLogin(() => A.signInAnonymously(auth), e)); else needLogin(async () => { if (cfg.emu) return A.signInWithCredential(auth, A.GoogleAuthProvider.credential(JSON.stringify({ sub: cfg.emu, email: cfg.emu, email_verified: true }))); const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await A.signInWithPopup(auth, p); }); }); });
  const r = p => D.ref(db, p); let off = 0; D.onValue(r('.info/serverTimeOffset'), s => off = s.val() || 0);
  if (!bezUctu) try { await D.get(r('game/hello')); } catch (e) { if (!/permission/i.test(e.message)) throw e; const x = new Error('denied'); x.email = user.email; x.out = () => A.signOut(auth).then(() => location.reload()); throw x; }
  const goneSet = new Map();
  D.onValue(r('.info/connected'), s => { if (s.val()) for (const [p, back] of goneSet) { D.onDisconnect(r(p)).remove(); back?.(); } });
  const clean = v => v == null ? null : JSON.parse(JSON.stringify(v)), quiet = q => q.catch(e => console.warn(e.message));
  return {
    demo: false, uid: user.uid, email: user.email, now: () => Date.now() + off, on: (p, f, no) => D.onValue(r(p), s => f(s.val()), e => no ? no() : console.warn(p, e.message)), write: (p, v) => D.set(r(p), clean(v)), set: (p, v) => quiet(D.set(r(p), clean(v))), update: (p, o) => quiet(D.update(r(p), clean(o))), inc: (p, by) => quiet(D.set(r(p), D.increment(by))),
    // viac miest naraz (buď všetko, alebo nič); spi: v schovanej karte sa spojenie pustí, aby neuberalo miesto ostatným
    multi: o => D.update(D.ref(db), clean(o)), spi: a => a ? D.goOffline(db) : D.goOnline(db),
    tx: async (p, f) => { try { return (await D.runTransaction(r(p), f, { applyLocally: false })).committed; } catch (e) { console.warn(e.message); return false; } },
    id: () => D.push(r('game/x')).key, gone: (p, back) => { goneSet.set(p, back); D.onDisconnect(r(p)).remove(); }, forget: p => { goneSet.delete(p); D.onDisconnect(r(p)).cancel(); }, out: () => A.signOut(auth).then(() => location.reload()),
    // verejná verzia: prenos postavičky cez Google a zmazanie všetkého, čo o hráčovi vieme
    google: () => auth.currentUser.providerData.some(q => q.providerId === 'google.com'), pripoj: cfg.google !== false && (async () => { const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); try { await A.linkWithPopup(auth.currentUser, p); return null; } catch (e) { const c = e.code === 'auth/credential-already-in-use' && A.GoogleAuthProvider.credentialFromError(e); if (!c) throw e; return async () => { await D.remove(r('u/' + auth.currentUser.uid)); await A.deleteUser(auth.currentUser).catch(() => { }); await A.signInWithCredential(auth, c); location.reload(); }; } }),
    zmaz: async () => { const u = auth.currentUser; await D.remove(r('u/' + u.uid)); try { await A.deleteUser(u); } catch (e) { if (e.code !== 'auth/requires-recent-login') throw e; if (u.isAnonymous) { /* prázdne číslo bez údajov už nikto nepoužije */ await A.signOut(auth); return location.reload(); } await A.reauthenticateWithPopup(u, new A.GoogleAuthProvider()); await A.deleteUser(u); } location.reload(); },
    ...(uctom && ucty(uctom))
  };
}
