// Verejná hra: povinný účet cez e-mail s heslom alebo Google. Zapína sa v config.js (ucet: true).
// Kto už hral bez účtu, nič nestratí: účet sa pripojí k jeho doterajšiemu číslu hráča a môže to aj odložiť.
import { JAZYK } from './jazyk.js';
const STYL = '#login.uc h1,#login.uc #gl,#login.uc #lm{display:none}#login.uc{justify-content:center;padding:10px max(14px,env(safe-area-inset-right)) var(--b) max(14px,env(safe-area-inset-left));overflow:auto}#login.uc>div{max-width:none;width:100%;margin:auto}#ucet{background:var(--card);color:var(--ink);border-radius:26px;padding:16px 20px;width:min(640px,100%);margin:0 auto;box-shadow:0 6px 0 rgba(90,60,40,.2);text-align:center;box-sizing:border-box}#ucet h2{margin:0 0 6px;font-size:25px;line-height:1.15;text-wrap:balance}#ucet p{margin:0 0 10px;font-size:16px;line-height:1.35}#ucet .st{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;align-items:center}#ucet .st>*{min-width:0}#ucet .btn{width:100%;font-size:17px;padding:11px 14px;margin:0}#ucet label{display:block;text-align:left;font-size:15px;margin:0 0 7px}#ucet input:not([type=checkbox]){display:block;width:100%;box-sizing:border-box;font-size:17px;padding:9px 12px;border-radius:14px;background:#fff;border:2px solid #cbb9ab}#ucet .vek{display:flex;gap:10px;align-items:center;background:var(--soft);border-radius:16px;padding:9px 12px;margin:0 0 10px;cursor:pointer}#ucet .vek input{flex:none;width:26px;height:26px;accent-color:#c2335c}#ucet .lk{background:none;border:0;padding:8px 6px;font:inherit;font-size:15px;color:#a8265a;text-decoration:underline;cursor:pointer}#ucet .ch{margin:8px 0 0;font-weight:700;color:#a8265a}#ucet .ch:empty{display:none}#ucet a{color:#a8265a}@media(max-width:560px){#ucet .st{grid-template-columns:1fr}}@media(max-height:420px) and (orientation:landscape){#ucet{padding:10px 16px}#ucet h2{font-size:21px;margin:0 0 3px}#ucet p{font-size:14.5px;margin:0 0 6px}#ucet .vek{padding:5px 10px;margin:0 0 7px}#ucet label{margin:0 0 4px;font-size:14px}#ucet .btn{padding:8px 12px;font-size:16px}#ucet .lk{padding:5px 6px;font-size:14px}}';
export const chyba = c => /email-already-in-use|credential-already/.test(c) ? 'S týmto mailom už účet existuje. Prihlás sa cez „Už mám účet“.' : /invalid-credential|wrong-password|user-not-found|invalid-login/.test(c) ? 'Mail alebo heslo nesedí.' : /weak-password|password-does-not-meet/.test(c) ? 'Heslo je príliš jednoduché, vymysli dlhšie.' : /invalid-email|missing-email/.test(c) ? 'Skontroluj mail, niečo v ňom chýba.' : /too-many|quota/.test(c) ? 'Priveľa pokusov naraz. Skús to o chvíľu.' : /popup-closed|cancelled|user-cancelled/.test(c) ? 'Okno sa zavrelo, nič sa nezmenilo.' : /popup|disallowed|operation-not-supported|web-storage/.test(c) ? 'Okno Googlu sa neotvorilo. Otvor stránku priamo v Safari alebo Chrome, alebo použi mail.' : /requires-recent/.test(c) ? 'Najprv sa prosím znova prihlás.' : /network|timeout/.test(c) ? 'Nepodarilo sa pripojiť. Skontroluj internet.' : 'Nepodarilo sa to. Skús to ešte raz.';
const GOOGLE = (A, cfg) => { if (cfg.emu) return null; const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };
// v emulátore okno Googlu nie je, účet zastúpi window.__google
const emuG = A => A.GoogleAuthProvider.credential(JSON.stringify({ sub: window.__google, email: window.__google, email_verified: true }));
const oGoogle = (A, cfg, auth) => cfg.emu ? A.signInWithCredential(auth, emuG(A)) : A.signInWithPopup(auth, GOOGLE(A, cfg));
// vráti prihláseného hráča; app2() vyrobí druhé, oddelené prihlásenie na overenie hesla skôr, než sa čokoľvek zmaže
export function prihlas({ auth, A, D, db, cfg, app2, rezim = '' }) {
  const $ = s => document.querySelector(s), r = p => D.ref(db, p);
  return new Promise(async hotovo => {
    const ja = auth.currentUser, anon = ja?.isAnonymous ? ja : null; let stary = false; if (ja && !anon) return hotovo(ja);
    if (anon) { try { stary = (await D.get(r(`u/${anon.uid}/p/name`))).exists(); } catch { stary = true; } }
    if (stary && !rezim && Date.now() - (+citaj('bupici-ucet-neskor') || 0) < 2 * 864e5) return hotovo(anon);
    if (!$('#ucet-styl')) document.head.insertAdjacentHTML('beforeend', `<style id="ucet-styl">${STYL}</style>`);
    const L = $('#login'); L.classList.add('uc'); L.style.display = 'flex'; $('#ucet')?.remove(); L.querySelector(':scope>div').insertAdjacentHTML('beforeend', '<form id="ucet" novalidate></form>'); const F = $('#ucet'); let kde = '', bezi = false;
    const koniec = u => { F.remove(); L.classList.remove('uc'); L.style.display = 'none'; hotovo(u); }, pis = t => { const c = F.querySelector('.ch'); if (c) c.textContent = t; };
    const mailom = novy => `<label>Mail<input name="mail" type="email" autocomplete="${novy ? 'email' : 'username'}" inputmode="email" autocapitalize="none" spellcheck="false"></label><label>${novy ? 'Heslo, aspoň 8 znakov' : 'Heslo'}<input name="heslo" type="password" autocomplete="${novy ? 'new-password' : 'current-password'}"></label>`;
    const kresli = (k, t = '') => {
      kde = k; const google = cfg.google !== false, dalej = stary ? `<button type="button" class="lk" data-u="neskor">Teraz nie, hrať ďalej</button>` : '';
      F.innerHTML = k === 'novy' ? `<h2>${stary ? 'Ulož si postavičku k účtu' : 'Vytvor si účet a poď hrať'}</h2><p>${stary ? 'O nič neprídeš a budeš ju mať aj na inom telefóne či počítači.' : 'Účet stačí jeden, pamätá si tvoju postavičku na každom zariadení.'}</p><label class="vek"><input type="checkbox" name="vek"><span>Mám aspoň 16 rokov alebo mi účet vytvára rodič.</span></label><div class="st"><div>${mailom(1)}<button class="btn">Vytvoriť účet</button></div><div>${google ? '<button type="button" class="btn soft" data-u="google">Pokračovať cez Google</button>' : ''}<button type="button" class="lk" data-u="mam">Už mám účet</button>${dalej}<br><a class="lk" href="${JAZYK === 'sk' ? 'rodicia.html' : `rodicia-${JAZYK}.html`}" target="_blank" rel="noopener">Čo si hra pamätá</a></div></div>`
        : k === 'mam' ? `<h2>Vitaj späť!</h2><div class="st"><div>${mailom(0)}<button class="btn">Prihlásiť sa</button></div><div>${google ? '<button type="button" class="btn soft" data-u="google">Prihlásiť sa cez Google</button>' : ''}<button type="button" class="lk" data-u="zabudol">Neviem heslo</button><button type="button" class="lk" data-u="novy">Ešte nemám účet</button>${dalej}</div></div>`
        : `<h2>Tento účet už má postavičku</h2><p>Chceš hrať s ňou? Tá, ktorá je teraz na tomto zariadení, sa zmaže aj s jej surovinami.</p><div class="st"><button type="button" class="btn" data-u="ano">Hrať s uloženou</button><button type="button" class="btn soft" data-u="novy">Nechať túto</button></div>`;
      F.insertAdjacentHTML('beforeend', '<p class="ch" role="alert"></p>'); pis(t);
    };
    // prihlásenie do iného účtu, keď je na zariadení postavička bez účtu: opýtaj sa a až potom ju zmaž
    let zmen = null; const doIneho = (cred, bezPytania) => { zmen = async () => { try { await D.remove(r('u/' + anon.uid)); } catch { } await A.deleteUser(anon).catch(() => { }); koniec((await A.signInWithCredential(auth, cred)).user); }; return bezPytania ? zmen() : kresli('iny'); };
    const vek = () => F.vek?.checked || (pis('Najprv prosím potvrď vek alebo zavolaj rodiča.'), F.vek?.focus(), false);
    const spusti = async f => { if (bezi) return; bezi = true; F.setAttribute('aria-busy', 'true'); pis('Moment…'); try { await f(); } catch (e) { console.warn('účet', e.code || e.message); pis(chyba(e.code || e.message)); } bezi = false; F.isConnected && F.removeAttribute('aria-busy'); };
    const pripojeny = async u => { await u.getIdToken(true); koniec(u); };
    const cezGoogle = async () => {
      if (kde === 'novy' && !vek()) return;
      if (!anon) { const c = await oGoogle(A, cfg, auth); if (kde === 'mam' && A.getAdditionalUserInfo(c)?.isNewUser) { await A.deleteUser(c.user); return kresli('novy', 'Tento účet v hre ešte nie je. Potvrď vek a vytvor ho.'); } return koniec(c.user); }
      if (kde === 'mam') { const a2 = app2(), c = await oGoogle(A, cfg, a2), cred = cfg.emu ? emuG(A) : A.GoogleAuthProvider.credentialFromResult(c); if (A.getAdditionalUserInfo(c)?.isNewUser) { await A.deleteUser(c.user); return kresli('novy', 'Tento účet v hre ešte nie je. Potvrď vek a vytvor ho.'); } await A.signOut(a2); return doIneho(cred, !stary); }
      try { await pripojeny((await (cfg.emu ? A.linkWithCredential(anon, emuG(A)) : A.linkWithPopup(anon, GOOGLE(A, cfg)))).user); } catch (e) { const c = /credential-already-in-use|email-already-in-use/.test(e.code) && (cfg.emu ? emuG(A) : A.GoogleAuthProvider.credentialFromError(e)); if (!c) throw e; await doIneho(c, !stary); }
    };
    const cezMail = async () => {
      const m = F.mail.value.trim(), h = F.heslo.value; if (kde === 'novy' && !vek()) return; if (!/^\S+@\S+\.\S+$/.test(m)) { F.mail.focus(); return pis('Skontroluj mail, niečo v ňom chýba.'); } if (kde === 'novy' && h.length < 8) { F.heslo.focus(); return pis('Heslo musí mať aspoň 8 znakov.'); }
      const cred = A.EmailAuthProvider.credential(m, h);
      if (kde === 'novy') { const u = (anon ? await A.linkWithCredential(anon, cred) : await A.createUserWithEmailAndPassword(auth, m, h)).user; A.sendEmailVerification(u).catch(() => { }); return pripojeny(u); }
      if (!anon) return koniec((await A.signInWithEmailAndPassword(auth, m, h)).user);
      const a2 = app2(); await A.signInWithEmailAndPassword(a2, m, h); await A.signOut(a2); await doIneho(cred, !stary);
    };
    F.onsubmit = e => { e.preventDefault(); if (kde !== 'iny') spusti(cezMail); };
    F.onclick = e => { const k = e.target.closest('[data-u]')?.dataset.u; if (!k || bezi) return; if (k === 'google') spusti(cezGoogle); else if (k === 'mam' || k === 'novy') kresli(k); else if (k === 'ano') spusti(zmen); else if (k === 'neskor') { try { localStorage['bupici-ucet-neskor'] = Date.now(); } catch { } koniec(anon); } else if (k === 'zabudol') { const m = F.mail.value.trim(); if (!/^\S+@\S+\.\S+$/.test(m)) { F.mail.focus(); return pis('Napíš hore svoj mail a ťukni znova.'); } spusti(async () => { try { await A.sendPasswordResetEmail(auth, m); } catch (x) { if (!/user-not-found/.test(x.code)) throw x; } pis('Ak taký účet máme, poslali sme naň mail na nové heslo. Pozri aj spam.'); }); } };
    kresli(rezim || 'novy');
  });
}
const citaj = k => { try { return localStorage[k]; } catch { } };
// čo potrebujú nastavenia hry: vytvoriť účet dodatočne, odhlásiť sa, zmazať všetko
export const ucty = o => {
  const { auth, A, D, db, cfg } = o; return {
    google: () => !auth.currentUser?.isAnonymous, pripoj: false, bezUctu: () => !!auth.currentUser?.isAnonymous,
    ucet: () => { try { delete localStorage['bupici-ucet-neskor']; } catch { } location.reload(); }, odhlas: async () => { await A.signOut(auth); location.reload(); },
    // prihlásenie staršie než päť minút server na zmazanie neuzná, preto sa heslo overí skôr, než sa zmažú údaje
    zmaz: async heslo => { const u = auth.currentUser, dlho = Date.now() - Date.parse(u.metadata.lastSignInTime) > 24e4; if (!u.isAnonymous && dlho) { if (u.providerData.some(q => q.providerId === 'password')) { const h = heslo ?? prompt('Na zmazanie účtu napíš svoje heslo:'); if (!h) throw new Error('bez hesla'); await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, h)); } else await A.reauthenticateWithPopup(u, GOOGLE(A, cfg)); } await D.remove(D.ref(db, 'u/' + u.uid)); try { await A.deleteUser(u); } catch (e) { if (!u.isAnonymous) throw e; await A.signOut(auth); } location.reload(); }
  };
};
