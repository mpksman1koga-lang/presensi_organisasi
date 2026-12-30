# Absen Intra & Ekstrakurikuler
GitHub (kode) -> Vercel (hosting + API) -> Supabase (database).

## 1. GitHub
Buat repository baru (disarankan Private), lalu unggah SEMUA isi folder ini ke tingkat paling atas:
`index.html`, `package.json`, folder `api/`, `.gitignore`, `.env.example`, `README.md`.

    git init && git add . && git commit -m "Absen ekskul"
    git branch -M main
    git remote add origin https://github.com/USERNAME/NAMA-REPO.git
    git push -u origin main

Jika sudah punya repo lama, cukup timpa file-filenya lalu commit.

## 2. Vercel
Add New > Project > Import repo. Framework Preset: Other, Root Directory: kosong.
Setelah terhubung, setiap push ke GitHub otomatis di-deploy.

## 3. Supabase
1. Di proyek Vercel: Storage (Marketplace) > Supabase > buat/hubungkan database, prefix kosong. Region terdekat: Singapore.
   Cara manual: di supabase.com buat proyek, tombol Connect > Transaction pooler, salin URL-nya ke
   Vercel > Settings > Environment Variables dengan nama `SUPABASE_DB_URL`.
2. Jika dulu memakai Neon, putuskan Neon dari proyek agar variabelnya tidak bentrok.
3. Tambahkan variabel `ADMIN_PASSWORD`, lalu Redeploy.
4. Buka `/api/ping`; harus tertulis "terhubung".

Tabel dibuat otomatis (RLS aktif) saat aplikasi pertama dibuka. Data lama di Neon TIDAK ikut pindah.
Login admin: `admin` + nilai `ADMIN_PASSWORD` (jika kosong: `admin123`, segera ganti).

## Lokasi absen
Admin > Pengaturan: klik peta, geser pin, cari alamat, tempel koordinat/tautan Google Maps,
atau pakai lokasi saat ini. Atur radius, lalu Simpan.
