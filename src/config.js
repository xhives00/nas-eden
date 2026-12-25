// Verejné údaje webovej aplikácie Firebase. Nie sú tajné: prístup stráži prihlásenie a database.rules.json.
const DOMA = {
  apiKey: 'AIzaSyASSx1NcXKbxuY-7iCluA8qBvlaMWaaVbg',
  authDomain: 'nas-eden.firebaseapp.com',
  databaseURL: 'https://nas-eden-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'nas-eden',
  appId: '1:27691622835:web:cc4afb3ee5ea4a32c82bc6',
};
// verejná hra má vlastný projekt, aby sa rodinnej záhrady nedotkla
export const VEREJNE = {
  apiKey: 'AIzaSyC-l1gCJBJ0Mp54r4bm7awt8Ts5u1DHeWs',
  authDomain: 'bupici-hra.firebaseapp.com',
  databaseURL: 'https://bupici-hra-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'bupici-hra',
  appId: '1:824595980070:web:2c1811e3c660ff0a606be7',
  kody: true, // vlastné servery s kódom; false ich vypne a výber je ako predtým (tri spoločné)
  ucet: false, // povinný účet cez mail alebo Google (src/prihlas.js); najprv zapnúť oba spôsoby v konzole Firebase, potom tu dať true a google tiež na true
  google: false, // prenos postavičky cez Google: najprv ho treba zapnúť v konzole Firebase, potom tu dať true
};
export const CONFIG = typeof __VEREJNA__ !== 'undefined' && __VEREJNA__ ? VEREJNE : DOMA;
