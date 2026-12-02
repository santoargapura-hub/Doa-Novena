# Novena & Rosario (PWA + Pengingat Push)

Struktur: `index.html` (aplikasi), `config.js` (kunci), `sw.js` (Service Worker), `manifest.webmanifest`, `icons/`, `supabase/schema.sql`, `supabase/functions/send-reminders/index.ts`.

## 1. Siapkan Supabase
1. Buat proyek di supabase.com. Di Authentication → Providers aktifkan **Anonymous Sign-Ins**.
2. Buka SQL Editor, jalankan `supabase/schema.sql`. Ganti dulu `PROJECT_REF` dan `SERVICE_ROLE_KEY` di bagian jadwal (cron) dengan milik proyek Anda.
3. Buat kunci VAPID di komputer: `npx web-push generate-vapid-keys`
4. Pasang rahasia dan deploy fungsi (Supabase CLI):
   ```
   supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:emailanda@contoh.com
   supabase functions deploy send-reminders
   ```

## 2. Isi `config.js`
`SUPABASE_URL` dan `SUPABASE_ANON_KEY` (Project Settings → API), serta `VAPID_PUBLIC_KEY` (kunci publik dari langkah 3). Jangan pernah menaruh kunci privat atau service role di file ini.

## 3. Hosting (wajib HTTPS)
Unggah semua file ke GitHub, lalu aktifkan GitHub Pages (Settings → Pages), atau gunakan Netlify/Vercel.

## 4. Instal di ponsel
- Android (Chrome): buka alamat webnya → menu ⋮ → **Instal aplikasi**.
- iPhone (Safari, iOS 16.4+): tombol Bagikan → **Tambah ke Layar Utama**, lalu buka dari ikon itu. Notifikasi di iPhone hanya jalan setelah aplikasi dipasang seperti ini.

## 5. Pakai pengingat
Buka novena → atur jam → **Aktifkan** → izinkan notifikasi. Notifikasi muncul 5, 3, dan 1 menit sebelum jam doa, berisi hari ke berapa yang harus didoakan (hari berikutnya otomatis maju setelah satu hari selesai).

Tanpa isi `config.js`, aplikasi tetap jalan dan pengingat hanya berbunyi saat aplikasi terbuka.
