# Disubak — Aplikasi Web Pemesanan Sewa Drone Penyemprotan Lahan Pertanian

**Live Production:** [https://disubak.portaluniverses.com](https://disubak.portaluniverses.com) | **Organization:** [PortalVerses](https://portaluniverses.com) | **License:** [MIT](LICENSE)

Aplikasi web full-stack modern (Frontend Next.js + Tailwind CSS & Backend Node.js/Express + PostgreSQL) untuk layanan pemesanan penyemprotan lahan pertanian menggunakan drone presisi tinggi (*Agricultural Drone Spraying Service*).

---

## 1. Struktur Folder Proyek

```text
Disubak/
├── database/
│   └── schema.sql                       # Skema Database PostgreSQL (3NF), ENUM, Index, Trigger & Seed Data
├── deploy/
│   └── nginx-https.conf                 # Konfigurasi Nginx HTTPS (SSL/TLS) + Permissions-Policy Geolocation
├── backend/                             # Dedicated Backend REST API (Node.js + Express + PostgreSQL)
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── config/
│       │   └── db.js                    # Pool Koneksi PostgreSQL (Parameterized Queries Anti-SQLi)
│       ├── middleware/
│       │   ├── auth.js                  # Autentikasi JWT (HttpOnly Cookie) & RBAC Super Admin
│       │   ├── csrf.js                  # Proteksi CSRF (Double-Submit Cookie HMAC-SHA256)
│       │   └── sanitize.js              # Sanitasi Input Rekursif (Anti-XSS) & Normalisasi Nomor WA
│       ├── controllers/
│       │   ├── authController.js        # Login, Logout, Verifikasi Sesi Admin
│       │   ├── orderController.js       # Pemesanan, Kalkulasi Luas m², Statistik, Update Status
│       │   └── adminController.js       # CRUD Manajemen Pengguna Admin
│       ├── routes/
│       │   └── api.js                   # Routing API + Rate Limiter (Anti Brute-Force & Spam)
│       └── server.js                    # Entrypoint Server Express + Helmet Security Headers
└── frontend/                            # Aplikasi Next.js (App Router) + React + Tailwind CSS
    ├── package.json
    ├── next.config.mjs                  # Konfigurasi HSTS & Permissions-Policy: geolocation=(self)
    ├── tailwind.config.ts
    └── src/
        ├── types/
        │   └── index.ts                 # Definisi Tipe Data TypeScript
        ├── hooks/
        │   └── useGeolocation.ts        # Custom Hook Browser Geolocation API (High Accuracy & HTTPS Check)
        ├── utils/
        │   ├── landUnits.ts             # Konversi Satuan (Meter Persegi, Are, Hektar, Ru, Tumbak -> m²)
        │   └── security.ts              # Helper CSRF Fetch, Sanitasi Klien, URL wa.me & Google Maps
        ├── components/
        │   ├── landing/
        │   │   ├── Navbar.tsx           # Navigasi Modern Glassmorphism
        │   │   ├── HeroSection.tsx      # Hero Background Video Drone Menyemprot + CTA "Pesan Sekarang"
        │   │   ├── FeaturesGrid.tsx     # Grid 6 Keunggulan Layanan (Efisiensi, Bayar Setelah Panen, dll)
        │   │   ├── BookingForm.tsx      # Formulir Pemesanan + Tombol GPS "Dapatkan Lokasi Saya"
        │   │   ├── BookingModal.tsx     # Modal Popup "Pesan Sekarang"
        │   │   └── Footer.tsx           # Footer Layanan
        │   └── admin/
        │       ├── AdminSidebar.tsx     # Sidebar Navigasi Admin Panel
        │       ├── DashboardHome.tsx    # Beranda: Ringkasan Statistik Pesanan & Akumulasi Hektar
        │       ├── OrdersTable.tsx      # Request Order (Link wa.me & Google Maps) & Ubah Status
        │       └── AdminManagement.tsx  # Pengaturan Akun: CRUD Pengguna Admin
        ├── lib/
        │   └── serverStore.ts           # Penyimpanan Persisten Lokal & Security Engine
        └── app/
            ├── page.tsx                 # Halaman Utama Landing Page Pelanggan
            ├── admin/
            │   ├── login/page.tsx       # Halaman Login Admin
            │   └── page.tsx             # Halaman Dashboard Admin Panel
            └── api/                     # Built-in API Routes
```

---

## 2. Cara Menjalankan Aplikasi

### A. Menjalankan Aplikasi Web (Frontend + Built-in Fullstack API)
```bash
cd frontend
npm install
npm run dev
```
- **Landing Page Pelanggan**: `http://localhost:3000`
- **Halaman Login Admin**: `http://localhost:3000/admin/login` (gunakan akun resmi Super Admin atau Admin Operasional)

### B. Menjalankan Dedicated Backend (Node.js + Express + PostgreSQL)
1. Jalankan skrip SQL di PostgreSQL:
   ```bash
   psql -U postgres -d disubak_db -f database/schema.sql
   ```
2. Salin `.env.example` menjadi `.env` di folder `backend/` lalu jalankan:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

---

## 3. Catatan Penting: Konfigurasi HTTPS untuk Fitur Geolocation (GPS)

Browser modern (**Google Chrome, Apple Safari, Mozilla Firefox, Microsoft Edge**) menerapkan kebijakan keamanan W3C **Secure Contexts**. API `navigator.geolocation.getCurrentPosition()` **hanya diizinkan berjalan pada**:
1. Lingkungan pengembangan lokal (`http://localhost` atau `http://127.0.0.1`).
2. Domain produksi yang menggunakan protokol **HTTPS (`https://`)** dengan sertifikat SSL/TLS yang valid.

Jika di-hosting menggunakan `http://` biasa, browser secara otomatis akan memblokir permintaan lokasi dengan kode error `PERMISSION_DENIED`. Gunakan konfigurasi Nginx pada [`deploy/nginx-https.conf`](deploy/nginx-https.conf) bersama sertifikat **Let's Encrypt (Certbot)** atau **Cloudflare SSL (Full Strict)** saat mempublikasikan aplikasi ke server produksi.

---

## 4. Lisensi

Proyek ini dirilis di bawah lisensi [MIT License](LICENSE).

