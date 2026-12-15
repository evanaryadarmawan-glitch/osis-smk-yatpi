// Konfigurasi Firebase SDK v9 Compat — Cloud Firestore + Authentication
const firebaseConfig = {
  apiKey: "AIzaSyB78x1-kamlwnsjmVHNJQYW5ADV2assCDA",
  authDomain: "osis-smk-yatpi-6fa18.firebaseapp.com",
  projectId: "osis-smk-yatpi-6fa18",
  storageBucket: "osis-smk-yatpi-6fa18.firebasestorage.app",
  messagingSenderId: "681704259092",
  appId: "1:681704259092:web:4094b521015055008eb101",
  measurementId: "G-PPKLKF4YSW"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

/* Struktur Firestore:
 *  settings/pembina   (dokumen: p1, p2)
 *  settings/visimisi  (dokumen: visi, misi)
 *  pengurus, agendas, announcements, gallery, suggestions  (koleksi)
 *  admins/{uid}       (role: 'superadmin' | 'admin', email, name)
 */

function serverTime() {
  return firebase.firestore.FieldValue.serverTimestamp();
}

function reportFirestoreError(err) {
  console.error('[Firestore]', err);
  if (document.getElementById('firestore-error-banner')) return;
  const bar = document.createElement('div');
  bar.id = 'firestore-error-banner';
  bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#e11d48;color:#fff;font:600 12px sans-serif;padding:10px 14px;text-align:center';
  bar.textContent = 'Gagal terhubung ke Firestore (' + (err.code || err.message) + '). Pastikan Firestore Database sudah dibuat & Rules sudah di-Publish.';
  document.body.appendChild(bar);
}

function createdMs(t) {
  return t && typeof t.toMillis === 'function' ? t.toMillis() : Number.MAX_SAFE_INTEGER;
}

/** Pantau satu koleksi realtime. cb(obj | null) — obj = { id: data } urut terlama -> terbaru */
function watchCollection(name, cb) {
  return db.collection(name).onSnapshot(snap => {
    if (snap.empty) return cb(null);
    const items = snap.docs.map(d => ({ id: d.id, data: d.data() }));
    items.sort((a, b) => createdMs(a.data.createdAt) - createdMs(b.data.createdAt));
    const obj = {};
    items.forEach(i => { obj[i.id] = i.data; });
    cb(obj);
  }, reportFirestoreError);
}

/** Pantau satu dokumen realtime. cb(data | null) */
function watchDoc(col, id, cb) {
  return db.collection(col).doc(id).onSnapshot(doc => {
    cb(doc.exists ? doc.data() : null);
  }, reportFirestoreError);
}
