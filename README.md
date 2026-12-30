# BALIS — Baca Tulis

**Belajar membaca dan menulis lewat petualangan yang menyenangkan.**

BALIS adalah aplikasi belajar literasi Bahasa Indonesia untuk anak. Dua kemampuan intinya adalah **BACA** dan **TULIS**. Permainan, cerita, audio, ilustrasi, dan hadiah menjadi cara anak berlatih dan menguatkan kedua kemampuan tersebut, bukan pilar belajar yang berdiri sendiri.

## Pengalaman inti

- Dua mode: anak belajar mandiri dengan panduan suara Piko, atau belajar bersama orang tua.
- BACA: pengenalan bunyi dan huruf A–Z, suku kata terbuka, kata sehari-hari, latihan kalimat, dan cerita pendek.
- TULIS: latihan gerak jari, menelusuri huruf, menulis huruf, suku kata, kata, dan persiapan menulis kalimat.
- Studio Menulis dengan kanvas sentuh/stylus, tahapan Lihat, Dengarkan, Ikuti, dan Mandiri, warna pena, undo, bersihkan, dan penilaian cakupan jalur.
- 12 permainan penguatan yang terhubung ke BACA atau TULIS.
- Progress BACA, TULIS, dan latihan permainan disimpan terpisah.
- Dashboard orang tua, profil anak, dan CMS dasar untuk mengelola materi.
- Hono API pada Cloudflare Workers, skema Cloudflare D1, password hashing, session opaque, dan pemeriksaan kepemilikan data anak.
- PWA shell, progres tamu lokal, serta antrean sinkronisasi progres saat koneksi kembali.

Penilaian Studio Menulis mengukur kecocokan jalur/jejak, bukan pengenalan tulisan tangan cerdas. Saat ini jalur goresan visual tersedia untuk A, B, C, M, dan S.

## Teknologi

- React 19 + TypeScript + Vite
- Tailwind CSS 4
- Hono pada Cloudflare Workers
- Cloudflare D1
- Cloudflare Workers Static Assets melalui Cloudflare Vite plugin
- HTML Canvas dan Pointer Events untuk Studio Menulis

## Menjalankan lokal

Persyaratan: Node.js 22+, npm, dan akun Cloudflare untuk database live.

```bash
npm install
npx wrangler d1 create balis-db
```

Salin UUID D1 yang dikembalikan ke `wrangler.jsonc` pada `d1_databases[0].database_id`, kemudian:

```bash
npm run db:local
npm run dev
```

Buka URL lokal Vite yang ditampilkan di terminal. Migrasi D1 lokal tidak mengubah database remote/produksi.

## Verifikasi

```bash
npm run typecheck
npm test
npm run build
```

GitHub Actions menjalankan tiga pemeriksaan yang sama setiap push dan pull request ke `main`.

## Konfigurasi deployment Cloudflare

1. Buat database D1 bernama `balis-db` dan isi UUID-nya ke `wrangler.jsonc`.
2. Terapkan schema ke environment yang dimaksud: `npm run db:remote`.
3. Atur variable/secret Worker di Cloudflare, kemudian jalankan `npm run deploy` setelah CI dan environment lolos pemeriksaan.

`APP_ENV=production` telah dikonfigurasi di `wrangler.jsonc`. `SESSION_TTL_DAYS` opsional dan default-nya 30 hari. Tidak ada kredensial payment gateway pada frontend atau `.env.example`.

### Menjadikan akun pertama sebagai admin

Pendaftaran publik selalu menghasilkan role `parent`. Setelah pemilik memverifikasi akun, naikkan role secara manual melalui operasi D1 yang terlindungi:

```sql
UPDATE users SET role = 'admin' WHERE email = 'verified-admin@example.com';
```

Jangan membuka pendaftaran admin publik.

## Konten dan audio

Migrasi awal menyiapkan alfabet, suku kata, kosakata, kalimat, cerita, pertanyaan cerita, permainan, reward, level, kategori, dan pengaturan. CMS awal saat ini hanya membuat serta menampilkan record materi pelajaran.

Audio memakai URL rekaman yang didaftarkan di `media_assets` jika tersedia. Sebelum rekaman suara Bahasa Indonesia diunggah dan didaftarkan, browser speech synthesis hanya menjadi fallback. Workflow unggah/binding Cloudflare R2 belum dipasang.

## Mode offline

PWA menyimpan app shell dan aset same-origin yang berhasil dimuat. Progres tamu tersimpan secara lokal; progres akun dapat masuk antrean sinkronisasi saat online kembali. Ini adalah fondasi offline, belum berupa paket kurikulum lengkap yang dapat diunduh atau jaminan seluruh cerita/audio tersedia offline. Aplikasi memerlukan satu kunjungan online agar cache shell terisi.

## Batas MVP sebelum peluncuran publik untuk anak

- QRIS checkout, verifikasi callback bertanda tangan, idempotency pembayaran, dan aktivasi paket otomatis **belum diterapkan**. Entitas database baru disiapkan sebagai fondasi.
- Verifikasi email, reset password, UI penghapusan akun/data, versioning persetujuan/privacy policy, serta tinjauan legal belum diterapkan.
- Belum ada anti-cheat/session challenge di server untuk skor pembelajaran; progres dari client divalidasi kepemilikan dan rentangnya, tetapi bukan asesmen yang otoritatif.
- CMS admin belum mengedit langkah pelajaran, media audio/gambar, template jalur goresan, cerita, atau logika permainan.
- Data jalur goresan visual belum lengkap untuk seluruh alfabet.
- Kualitas speech synthesis browser berbeda antarperangkat dan voice Bahasa Indonesia yang terpasang. Rekaman audio kurasi diperlukan untuk instruksi yang konsisten.
- Cache offline belum menjadi paket kurikulum terkelola dengan sinkronisasi konflik per peristiwa.
- UI belum diuji kegunaan formal bersama anak, belum diaudit aksesibilitas, dan belum melalui audit keamanan independen.

## Catatan keamanan data

- Password tidak pernah disimpan dalam plaintext; PBKDF2-SHA-256 memakai salt acak.
- Browser hanya menyimpan cookie sesi opaque (`HttpOnly`, `SameSite=Lax`, `Secure` di luar development); hash token sesi disimpan di D1.
- Record anak, progres, dan percobaan menulis dibatasi ke akun orang tua pemiliknya pada query API.
- Ini adalah development MVP, bukan pernyataan kepatuhan atau kesiapan produksi untuk data pribadi anak.
