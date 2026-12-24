# Syaqilla Maulidia

Frontend Developer & Research Enthusiast

## Menjalankan proyek

Gunakan Node.js 24 dan npm. Buka terminal di folder yang berisi package.json.

```bash
npm ci
npm run dev
```

Buka http://localhost:3000. Halaman sementara dapat dijalankan tanpa akun layanan eksternal.

## Struktur

- `src/app/(portfolio)/page.tsx` berisi halaman sementara. Belum ada data proyek atau sertifikat.
- `src/app/layout.tsx` dan `src/app/globals.css` mengatur layout dan Tailwind CSS.
- `src/app/admin`, `src/app/api`, `src/server`, dan `prisma` disiapkan untuk CMS. Login, API, upload, dan database belum diimplementasikan.
- `@/` mengarah ke `src/`.
- `public/` untuk aset statis seperti logo. Semua file di sini dapat diakses publik.

## Gambar

Untuk menggunakan gambar publik dari Cloudinary dengan next/image, salin .env.example ke .env.local, isi CLOUDINARY_CLOUD_NAME dengan nama cloud milikmu, lalu jalankan ulang server. Konfigurasi hanya mengizinkan URL HTTPS res.cloudinary.com dari cloud tersebut pada jalur image/upload tanpa query string. Jangan masukkan API secret ke frontend.

Rencana CMS menggunakan thumbnail untuk daftar proyek dan sertifikat. Simpan public ID, URL, ukuran, serta teks alternatif di database. Tampilkan dokumen lengkap hanya saat diminta.

## Pemeriksaan

```bash
npm run typecheck
npm run lint
npm run build
npm start
```
