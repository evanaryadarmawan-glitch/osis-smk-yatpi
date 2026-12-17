# Setup Keamanan OSIS Admin (Firebase Auth + Role)

Versi ini mengganti password hardcode (`yatpi2026`) dengan **Firebase Authentication** dan dua level akun:

| Role | Akses |
|------|--------|
| **Super Admin** | Semua menu: Pembina, Visi & Misi, Pengurus, Agenda, Pengumuman, Galeri, Aspirasi, **Kelola Admin** |
| **Admin biasa** | Agenda, Pengumuman, Galeri, Kotak Aspirasi saja |

---

## 1. Aktifkan Authentication

1. Buka [Firebase Console](https://console.firebase.google.com/) → project `osis-smk-yatpi-6fa18`
2. **Build → Authentication → Get started**
3. Tab **Sign-in method** → aktifkan **Email/Password** → Save

## 2. Buat Super Admin pertama

Karena belum ada yang login, buat user manual:

1. Authentication → **Users** → **Add user**
   - Email: misalnya `superadmin@yatpi.sch.id`
   - Password: pilih password kuat (min. 6 karakter)
2. Salin **User UID** yang muncul
3. **Firestore Database** → mulai koleksi baru:
   - Collection ID: `admins`
   - Document ID: **tempel UID** dari langkah 2
   - Fields:
     - `email` (string) → email yang sama
     - `name` (string) → misalnya `Super Admin OSIS`
     - `role` (string) → `superadmin`
4. Publish / simpan

Setelah itu, buka `admin.html` dan login dengan email + password tersebut.

## 3. Publish Firestore Rules

1. Firestore → tab **Rules**
2. Ganti seluruh isi dengan file `firestore.rules` di folder ini
3. Klik **Publish**

Tanpa rules ini, siapa pun masih bisa menulis data.

### Ringkasan rules

- Baca konten website: **publik** (index.html tetap jalan)
- Tulis pembina / visi-misi / pengurus: **superadmin saja**
- Tulis agenda / pengumuman / galeri: **admin & superadmin**
- Kirim aspirasi: **siapa saja**; hapus: **admin**
- Koleksi `admins`: hanya **superadmin** yang boleh kelola

## 4. Supabase Storage (foto)

Bucket `osis-media` tetap **Public** agar foto tampil di website.

Untuk memperketat upload (opsional, butuh service role / Edge Function):

- Saat ini upload masih memakai **anon key** (sama seperti sebelumnya).
- Untuk produksi ketat: buat upload lewat backend/Cloud Function dengan service role, atau policy Supabase yang cek JWT Firebase (lebih kompleks).

Untuk sekolah internal, public bucket + rules Firestore sudah menutup celah utama (orang luar tidak bisa ubah data teks).

## 5. Menambah Admin biasa / Super Admin lain

Setelah Super Admin login:

1. Menu **Kelola Admin** → **Tambah Admin**
2. Isi nama, email, password, pilih role
3. Konfirmasi dengan password Super Admin Anda
4. Admin baru bisa langsung login di `admin.html`

**Mencabut akses:** hapus dari daftar di Kelola Admin (dokumen `admins/{uid}` dihapus). Akun Auth tetap ada di Console; hapus manual di Authentication jika perlu.

## 6. Checklist sebelum publikasi luas

- [ ] Email/Password Auth aktif
- [ ] Dokumen `admins/{uid}` Super Admin ada, `role: superadmin`
- [ ] Rules Firestore sudah di-Publish (bukan `allow read, write: if true`)
- [ ] Password hardcode `yatpi2026` sudah tidak dipakai
- [ ] Bucket `osis-media` Public (agar foto tampil)
- [ ] Uji login Super Admin & Admin biasa
- [ ] Uji bahwa website publik masih menampilkan data

## Catatan teknis

- Membuat admin baru dari browser memakai `createUserWithEmailAndPassword`, yang sementara men-sign-in sebagai user baru lalu mengembalikan sesi Super Admin. Untuk skala besar, gunakan **Firebase Admin SDK** (Cloud Functions).
- Session admin memakai Firebase Auth (bukan `sessionStorage` password).
- File konfigurasi (`firebase-config.js`, `supabase-config.js`) tidak perlu diganti.
