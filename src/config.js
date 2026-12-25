// Verejné údaje webovej aplikácie Firebase. Nie sú tajné: prístup stráži prihlásenie a database.rules.json.
const DOMA = {
  apiKey: 'AIzaSyASSx1NcXKbxuY-7iCluA8qBvlaMWaaVbg',
  authDomain: 'nas-eden.firebaseapp.com',
  databaseURL: 'https://nas-eden-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'nas-eden',
  appId: '1:27691622835:web:cc4afb3ee5ea4a32c82bc6',
};
// verejná hra má vlastný projekt, aby sa rodinnej záhrady nedotkla
const VEREJNE = null;
export const CONFIG = typeof __VEREJNA__ !== 'undefined' && __VEREJNA__ ? VEREJNE : DOMA;
