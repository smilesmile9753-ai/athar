// «أثر» — المزامنة بين الأجهزة عبر Firebase.
// تُحمَّل فقط عندما تكون إعدادات Firebase موجودة في config.js.
import { initializeApp } from './fb-app.js';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, sendPasswordResetEmail
} from './fb-auth.js';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, setDoc, onSnapshot
} from './fb-firestore.js';

const COLS = ['sources', 'sessions'];

export function createSync(cfg, api) {
  const app = initializeApp(cfg);
  const auth = getAuth(app);
  let db;
  try {
    db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  } catch (e) {
    db = initializeFirestore(app, {});
  }

  let uid = null;
  let unsubs = [];

  const clean = (obj) => JSON.parse(JSON.stringify(obj));

  function write(col, obj) {
    if (!uid) return;
    const ref = doc(db, 'users', uid, col, obj.id);
    setDoc(ref, clean(obj))
      .then(() => api.markPushed(col + '/' + obj.id, obj.updatedAt))
      .catch((e) => api.onError(e));
  }

  onAuthStateChanged(auth, (user) => {
    unsubs.forEach((u) => u());
    unsubs = [];
    uid = user ? user.uid : null;
    api.onUser(user ? { email: user.email } : null);
    if (!user) return;
    COLS.forEach((col) => {
      const unsub = onSnapshot(
        collection(db, 'users', uid, col),
        (snap) => {
          const items = [];
          snap.docChanges().forEach((ch) => { if (ch.type !== 'removed') items.push(ch.doc.data()); });
          if (items.length) api.onRemote(col, items);
          api.onStatus(snap.metadata.fromCache ? 'cache' : 'live');
        },
        (err) => api.onError(err)
      );
      unsubs.push(unsub);
    });
    api.unpushed().forEach(([col, obj]) => write(col, obj));
  });

  return {
    push(changes) { changes.forEach(([col, obj]) => write(col, obj)); },
    signIn: (email, pass) => signInWithEmailAndPassword(auth, email, pass),
    signUp: (email, pass) => createUserWithEmailAndPassword(auth, email, pass),
    reset: (email) => sendPasswordResetEmail(auth, email),
    signOut: () => signOut(auth),
    get signedIn() { return !!uid; }
  };
}
