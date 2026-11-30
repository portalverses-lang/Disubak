# PRODUCT PROFILE: DISUBAK
**Platform Digital Pemesanan & Manajemen Layanan Sewa Drone Penyemprotan Lahan Pertanian (*Smart Agricultural Drone Spraying Service*)**

---

## 1. Ringkasan Eksekutif (*Executive Summary*)

**Disubak** adalah solusi aplikasi berbasis web (*Full-Stack Web Application*) yang dirancang khusus untuk mendigitalisasi bisnis layanan penyemprotan pupuk cair dan pestisida menggunakan teknologi drone pertanian. Aplikasi ini menjembatani **Petani / Pemilik Lahan** dengan **Tim Operasional Pilot Drone** melalui sistem pemesanan instan berbasis titik koordinat GPS presisi tinggi dan integrasi komunikasi langsung via WhatsApp.

> [!IMPORTANT]
> **Nilai Jual Utama (*Unique Selling Proposition*) bagi Bisnis Anda:**
> - **Kemudahan Pemesanan 1-Klik bagi Petani:** Petani tidak perlu mengetik koordinat rumit; cukup menekan tombol **"Dapatkan Lokasi Saya"** saat berada di lahan untuk mengunci titik GPS secara akurat.
> - **Dukungan Satuan Luas Lahan Lokal & Nasional:** Mendukung perhitungan otomatis satuan tradisional daerah (**Ru**, **Tumbak**) maupun standar nasional (**Meter Persegi**, **Are**, **Hektar**).
> - **Respons Cepat Admin via Integrasi WhatsApp & Google Maps:** Admin operasional cukup melakukan 1 klik pada tabel pesanan untuk membuka ruang obrolan WhatsApp pelanggan (`wa.me`) atau membuka titik pin lokasi sawah/kebun di Google Maps.

---

## 2. Galeri Tampilan Aplikasi (*Application Screenshots*)

Berikut adalah rangkaian antarmuka (*User Interface*) aplikasi **Disubak** pada sisi Pelanggan (*Landing Page*) dan sisi Pengelola (*Admin Control Center*):

````carousel
![Tampilan 1 — Hero Section Landing Page dengan Background Video Drone & Tombol CTA Pesan Sekarang](C:/Users/admin/.gemini/antigravity/brain/a1d5cc38-b435-434c-b1e3-616e11946751/screenshot-1-hero-landing.svg)
<!-- slide -->
![Tampilan 2 — Grid 6 Keunggulan Layanan Drone Pertanian Disubak](C:/Users/admin/.gemini/antigravity/brain/a1d5cc38-b435-434c-b1e3-616e11946751/screenshot-2-features-grid.svg)
<!-- slide -->
![Tampilan 3 — Formulir Pemesanan Online dengan Konversi Satuan Lahan & Tombol GPS Geolocation](C:/Users/admin/.gemini/antigravity/brain/a1d5cc38-b435-434c-b1e3-616e11946751/screenshot-3-booking-form-gps.svg)
<!-- slide -->
![Tampilan 4 — Admin Panel: Dashboard Statistik & Tabel Request Order (Integrasi WhatsApp & Google Maps Pin)](C:/Users/admin/.gemini/antigravity/brain/a1d5cc38-b435-434c-b1e3-616e11946751/screenshot-4-admin-dashboard-orders.svg)
<!-- slide -->
![Tampilan 5 — Admin Panel: Pengaturan Akun & Manajemen Hak Akses Admin (CRUD)](C:/Users/admin/.gemini/antigravity/brain/a1d5cc38-b435-434c-b1e3-616e11946751/screenshot-5-admin-crud-accounts.svg)
````

---

## 3. Spesifikasi Fitur Lengkap

### A. Modul Pelanggan (*Customer Landing Page*)

#### 1. Hero Section Imersif dengan Video Udara (*Aerial Drone Video*)
![Hero Section Disubak](C:/Users/admin/.gemini/antigravity/brain/a1d5cc38-b435-434c-b1e3-616e11946751/screenshot-1-hero-landing.svg)
- **Visual Latar Belakang Video:** Menampilkan pemutaran video drone yang sedang menyemprot lahan pertanian secara *autoplay*, halus, dan responsif di perangkat *mobile* maupun *desktop*.
- **Headline & Call-to-Action (CTA):** Menyampaikan pesan utama revolusi pertanian modern dengan tombol **"Pesan Sekarang"** yang menonjol untuk memicu *Modal Popup* pemesanan.
- **Indikator Kepercayaan (*Trust Badges*):** Menampilkan ringkasan kecepatan layanan (*10–15 Menit/Ha*), program *Bayar Pasca Panen*, dan *100% Presisi GPS*.

#### 2. Seksi 6 Keunggulan Layanan (*Responsive Grid Layout*)
![Grid 6 Keunggulan Layanan](C:/Users/admin/.gemini/antigravity/brain/a1d5cc38-b435-434c-b1e3-616e11946751/screenshot-2-features-grid.svg)
Menyajikan nilai manfaat layanan secara visual dan terstruktur:
1. **Efisiensi Waktu:** Penyemprotan selesai dalam hitungan menit, bukan hari (60x lebih cepat dibandingkan metode manual).
2. **Hemat Biaya:** Biaya operasional lebih rendah dengan hasil semprotan yang jauh lebih merata dan maksimal.
3. **Bayar Setelah Panen:** Skema pembayaran fleksibel pro-petani yang menjaga arus kas hingga masa panen tiba.
4. **Presisi Tinggi & Merata:** Teknologi radar dan GPS drone memastikan setiap sudut lahan menerima takaran pupuk/pestisida yang pas.
5. **Aman bagi Petani:** Menghilangkan risiko paparan bahan kimia secara langsung bagi petani dan pekerja lapangan.
6. **Ramah Lingkungan:** Pemakaian cairan terukur yang menghemat penggunaan air hingga 90% dan menekan residu kimia ke tanah.

#### 3. Formulir Pemesanan Pintar & Deteksi GPS Otomatis (*Smart Booking & Geolocation*)
![Formulir Pemesanan & Geolocation GPS](C:/Users/admin/.gemini/antigravity/brain/a1d5cc38-b435-434c-b1e3-616e11946751/screenshot-3-booking-form-gps.svg)
- **Data Identitas & Lokasi:** Input *Nama Lengkap*, *Nomor WhatsApp Aktif*, dan *Alamat Lengkap Lahan*.
- **Kalkulator Multi-Satuan Lahan Otomatis:** Pelanggan dapat memilih satuan **Meter Persegi ($m^2$)**, **Are**, **Hektar (Ha)**, **Ru (Jawa)**, atau **Tumbak (Sunda)**. Sistem secara otomatis menghitung konversi luas ke satuan standar $m^2$ dan Hektar secara *real-time*.
- **Tombol "Dapatkan Lokasi Saya" (*Browser Geolocation API*):** Mengambil koordinat *Latitude* dan *Longitude* perangkat pengguna dengan akurasi tinggi (`enableHighAccuracy: true`), lengkap dengan tautan pratinjau langsung ke Google Maps.
- **Kode Booking Otomatis:** Setiap pesanan yang terkirim menghasilkan nomor referensi unik (contoh: `DRN-20261109-3390`).

---

### B. Modul Pengelola (*Admin Control Center*)

#### 1. Beranda Statistik & Tabel Request Order Terintegrasi
![Admin Dashboard & Request Order](C:/Users/admin/.gemini/antigravity/brain/a1d5cc38-b435-434c-b1e3-616e11946751/screenshot-4-admin-dashboard-orders.svg)
- **Kartu Ringkasan Eksekutif:** Menampilkan metrik *real-time* meliputi **Total Pesanan**, **Pesanan Selesai**, **Sedang Diproses**, **Menunggu Jadwal**, serta **Total Akumulasi Luas Lahan (Hektar & $m^2$)**.
- **Integrasi Langsung API WhatsApp (`wa.me`):** Klik pada nomor WhatsApp petani di dalam tabel akan langsung membuka aplikasi WhatsApp dengan teks konfirmasi otomatis yang menyertakan nama pelanggan dan kode pesanan.
- **Integrasi Langsung Pin Google Maps:** Klik pada titik koordinat di dalam tabel akan membuka tab baru ke Google Maps tepat pada lokasi sawah/lahan petani untuk memudahkan navigasi tim pilot drone.
- **Manajemen Status Pesanan *Real-Time*:** Admin dapat mengubah status setiap pesanan secara instan antara **"Menunggu"**, **"Diproses"**, dan **"Selesai"** lengkap dengan fitur pencarian dan penyaringan (*filter*).

#### 2. Pengaturan Akun & Manajemen Hak Akses Admin (*CRUD Admin*)
![Pengaturan Akun CRUD Admin](C:/Users/admin/.gemini/antigravity/brain/a1d5cc38-b435-434c-b1e3-616e11946751/screenshot-5-admin-crud-accounts.svg)
- **Role-Based Access Control (RBAC):** Membedakan hak akses antara **Admin Utama (*Super Admin*)** dan **Admin Operasional**.
- **Fitur CRUD Lengkap:** Admin Utama dapat menambah akun admin cabang/operasional baru (*Create*), melihat daftar pengelola (*Read*), memperbarui profil/kata sandi/status aktif (*Update*), serta mencabut akses admin lain (*Delete*) dengan proteksi anti-hapus akun sendiri.

---

## 4. Alur Kerja Sistem (*System Workflow*)

```mermaid
flowchart LR
    A["Petani Buka Website Disubak"] --> B["Isi Form & Klik 'Dapatkan Lokasi Saya'"]
    B --> C["Browser Geolocation API Mengunci Koordinat GPS"]
    C --> D["Data Divalidasi, Disanitasi (Anti-XSS) & Disimpan ke Database"]
    D --> E["Pesanan Muncul di Dashboard Admin ('Menunggu')"]
    E --> F["Admin Klik Nomor WA (wa.me) untuk Konfirmasi Jadwal"]
    F --> G["Tim Drone Navigasi via Klik Pin Google Maps ('Diproses')"]
    G -->H["Penyemprotan Tuntas & Status Diubah ('Selesai')"]
```

---

## 5. Spesifikasi Teknologi & Standar Keamanan

| Komponen | Teknologi & Standar yang Digunakan | Manfaat bagi Klien |
| :--- | :--- | :--- |
| **Frontend UI/UX** | Next.js (React App Router), TypeScript, Tailwind CSS | Performa sangat cepat, SEO-friendly, dan tampilan responsif di semua ukuran layar smartphone maupun desktop. |
| **Backend & API** | Node.js, Express.js, RESTful API, Zod Schema Validation | Arsitektur modular yang siap menangani lonjakan trafik pemesanan. |
| **Database** | PostgreSQL (Skema Normalisasi 3NF + Indexing + Trigger) | Integritas data transaksi, pelanggan, dan log riwayat status pesanan terjaga rapi. |
| **Autentikasi Sesi** | JSON Web Token (JWT) pada `HttpOnly`, `Secure`, `SameSite=Strict` Cookie | Mencegah pencurian sesi login admin oleh skrip berbahaya. |
| **Proteksi Keamanan** | Double-Submit CSRF Token (HMAC-SHA256), Sanitasi Input Anti-XSS, Parameterized SQL Queries, Rate Limiting | Melindungi aplikasi dari serangan siber umum (XSS, CSRF, SQL Injection, dan Brute-Force Login). |
| **Kepatuhan GPS** | Konfigurasi SSL/TLS (HTTPS) & Header `Permissions-Policy: geolocation=(self)` | Memastikan fitur pembacaan titik lokasi GPS berjalan lancar di browser Chrome, Safari (iOS), dan Android. |
