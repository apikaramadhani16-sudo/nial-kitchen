# 🥧 NIAL KITCHEN — E-Commerce Website (Pie Buah Segar & Renyah)

Website e-commerce modern, elegan, dan minimalis khusus untuk bisnis makanan rumahan **NIAL KITCHEN**, berfokus pada penjualan produk utama **Pie Buah Renyah & Segar** dengan pilihan topping buah asli berkualitas tinggi.

Website ini memisahkan arsitektur **Frontend** (React + Vite + Tailwind CSS) dan **Backend** (Laravel REST API + Sanctum + MySQL) secara terstruktur, independen, dan aman.

---

## 🌟 Fitur Utama

### 🛍️ Area Customer (Pelanggan)
1. **Landing Page Modern & Elegan:**
   - Hero Section dengan foto pie buah besar menggugah selera dan copywriting persuasif.
   - 3 Nilai Keunggulan Produk (Kulit Pie Gurih & Renyah, Vla Lembut & Lumer, Buah Segar Pilihan).
   - 4 Card Topping Interaktif (Potongan Buah Anggur, Kiwi, Nanas, dan Strawberry).
   - Card Pemesanan Interaktif dengan perhitungan harga otomatis real-time (Rp3.000 / pcs).
   - **Validasi Ketat 3 Topping:** Pelanggan wajib memilih tepat 3 topping (tidak boleh kurang dari 3, tidak boleh 4 sekaligus).
2. **Sistem Keranjang Belanja Persisten:**
   - Tersimpan langsung di database MySQL dan terikat ke akun pelanggan.
   - Keranjang tidak hilang saat browser ditutup atau logout.
   - Mendukung penambahan kombinasi topping berbeda sebagai item keranjang terpisah.
3. **Halaman Checkout Lengkap:**
   - **Lead Time Minimal H-1 (WIB / Asia/Jakarta):** Pemesanan untuk hari yang sama otomatis diblokir baik di frontend (min date picker) maupun validasi server-side Laravel.
   - **Metode Pengambilan:**
     - **Ambil Sendiri:** Menampilkan alamat toko *Jalan Kresno RT 07 RW 01, Kelurahan Polehan, Kecamatan Blimbing, Kota Malang, Jawa Timur*.
     - **Diantar ke Rumah:** Form alamat lengkap (Provinsi, Kota/Kabupaten, Kecamatan, Kelurahan, Jalan, No Rumah, RT/RW, Kode Pos, Patokan, Catatan).
   - **Metode Pembayaran:**
     - **Tunai (COD / Bayar di Toko)**: Status awal *Belum Dibayar / Bayar Saat Diterima*.
     - **Transfer BCA**: Rekening BCA *3310782920* a/n *NIAL KITCHEN*. Dilengkapi fitur salin nomor rekening, upload bukti transfer (JPG/PNG) dengan preview interaktif.
4. **Lacak Status Pesanan & Notifikasi:**
   - Nomor pesanan unik standar: `NK-YYYYMMDD-XXXX`.
   - Timeline interaktif status pesanan: *Menunggu Konfirmasi ➔ Dikonfirmasi ➔ Sedang Diproses (Dipanggang) ➔ Siap Diambil / Diantar ➔ Selesai*.
   - Notifikasi pesanan dan verifikasi pembayaran real-time di lonceng navbar.

### 🛡️ Area Admin (Dashboard Manajemen)
1. **Dashboard Statistik:**
   - Ringkasan total pendapatan, total pesanan, pesanan pending, verifikasi pembayaran tertunda, dan total pelanggan.
   - Grafik penjualan dan statistik kapasitas harian.
2. **Kelola Pesanan (Order Management):**
   - Filter pesanan berdasarkan status, metode pengantaran, metode pembayaran, tanggal, dan pencarian nomor pesanan / nama.
   - Modal detail pesanan lengkap beserta riwayat timeline perubahan status.
   - Update status pesanan bertahap dengan pencatatan riwayat otomatis.
3. **Verifikasi Pembayaran Transfer BCA:**
   - Tab khusus verifikasi pembayaran dengan preview gambar bukti transfer yang dapat di-zoom.
   - Tombol *Verifikasi & Setujui (Lunas)*.
   - Tombol *Tolak Pembayaran* dengan isian alasan penolakan yang otomatis mengirim notifikasi ke pelanggan.
4. **Pengaturan Produk & Harga Dinamis:**
   - Ubah harga satuan pie buah dan kapasitas kuota produksi harian tanpa merusak data pesanan historis.
5. **Manajemen Pelanggan & Laporan Penjualan:**
   - Daftar pelanggan terdaftar beserta riwayat total transaksi dan nilai belanja.
   - Laporan penjualan terperinci dengan filter tanggal dan fitur **Export CSV** siap pakai untuk Excel.
6. **Pengaturan Toko:**
   - Konfigurasi nama toko, alamat operasional, nomor WhatsApp, nomor rekening BCA, nama pemilik rekening, dan biaya pengantaran.

---

## 🎨 Palet Warna & Identitas Visual
- **Cream:** `#FFF8EE` (Background utama lembut)
- **Peach:** `#F6C99E` (Aksen hangat)
- **Sage Green:** `#A8B99A` (Badge status & kesegaran buah)
- **Dark Brown:** `#56351F` (Teks elegan & kontras mewah)
- **White:** `#FFFFFF` (Card surfaces)

---

## 📂 Struktur Direktori Proyek

```text
C:\piebuah1\
├── backend\                        # Laravel 12 REST API
│   ├── app\
│   │   ├── Http\
│   │   │   ├── Controllers\Api\   # Auth, Cart, Order, Payment, Product, Notif
│   │   │   │   └── Admin\         # Dashboard, Order, Payment, Customer, Report, Setting
│   │   │   ├── Middleware\        # EnsureUserIsAdmin
│   │   │   └── Requests\          # Form Requests Validasi Ketat
│   │   ├── Models\                # 13 Eloquent Models
│   │   └── Notifications\         # Database Notifications
│   ├── config\                    # Konfigurasi Sanctum, CORS, Database
│   ├── database\
│   │   ├── migrations\            # 12 Migrasi Database Terstruktur
│   │   └── seeders\               # Database Seeder (Admin, Customer, Produk, Toppings, Settings)
│   ├── public\storage\            # Symlink file upload bukti transfer
│   ├── routes\api.php             # 41 Endpoints RESTful API
│   └── .env                       # Environment Config (MySQL, Sanctum, Asia/Jakarta)
│
├── frontend\                       # React + Vite + Tailwind CSS
│   ├── public\images\             # Aset Gambar SVG Pie Buah & Topping
│   ├── src\
│   │   ├── assets\
│   │   ├── components\            # Navbar, Footer, Notifications, Customer & Admin Section Components
│   │   ├── context\               # AuthContext, CartContext, NotificationContext
│   │   ├── layouts\               # CustomerLayout, AdminLayout
│   │   ├── pages\
│   │   │   ├── customer\          # Home, Cart, Checkout, Success, Track, History, Profile
│   │   │   └── admin\             # Dashboard, Orders, Payments, Product, Customers, Reports, Settings
│   │   ├── routes\                # ProtectedRoute, AdminRoute, Router
│   │   ├── services\              # Axios API Client (Target http://127.0.0.1:8001/api)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

---

## 🚀 Panduan Menjalankan Sistem

### 1. Prasyarat Sistem
- **PHP:** >= 8.2 (dengan ekstensi `pdo_mysql`, `mbstring`, `fileinfo`, `openssl`).
- **MySQL / MariaDB:** Aktif pada port 3306 (misal melalui XAMPP).
- **Node.js:** >= 18.x dan npm.
- **Composer:** PHP Dependency Manager.

### 2. Konfigurasi Backend (Laravel)
Pastikan MySQL service aktif dan database `nial_kitchen` telah dibuat:
```bash
cd C:\piebuah1\backend

# Salin file environment jika belum ada
cp .env.example .env

# Jalankan migrasi dan data awal (seeder)
php artisan migrate --seed

# Buat symbolic link untuk folder storage bukti pembayaran
php artisan storage:link

# Jalankan server API backend pada port 8001
php artisan serve --host=127.0.0.1 --port=8001
```
*API Backend aktif di `http://127.0.0.1:8001`.*

### 3. Konfigurasi Frontend (React + Vite)
```bash
cd C:\piebuah1\frontend

# Install dependensi (jika belum)
npm install

# Jalankan development server frontend
npm run dev -- --host 127.0.0.1 --port 5173
```
*Frontend aktif di `http://127.0.0.1:5173`.*

---

## 🔑 Akun Demo Default (Pre-Seeded)

| Role | Email | Password | Akses Halaman |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@nialkitchen.com` | `admin12345` | `http://127.0.0.1:5173/admin/login` |
| **Customer** | `customer@example.com` | `password123` | `http://127.0.0.1:5173/login` |

*Customer baru juga dapat langsung mendaftar melalui halaman Registrasi `http://127.0.0.1:5173/register`.*

---

## 🛡️ Aturan Bisnis & Validasi Teruji
1. **Harga Satuan Terpusat:** Harga awal Rp3.000 / pcs disimpan dan dihitung ulang di database backend Laravel; frontend hanya menampilkan representasi dinamis.
2. **Kombinasi Topping:** Wajib memilih **3 topping** dari 4 opsi (Anggur, Kiwi, Nanas, Strawberry). Pilihan ke-4 otomatis dinonaktifkan ketika 3 pilihan telah dipilih.
3. **Pemesanan Minimal H-1:** Pemesanan untuk hari ini dan tanggal lampau ditolak secara otomatis oleh sistem (mengikuti zona waktu Indonesia Barat `Asia/Jakarta`).
4. **Verifikasi Transfer:** Bukti transfer disimpan di disk privat/publik Laravel Storage dengan validasi tipe file (JPG, JPEG, PNG) dan verifikasi manual oleh Admin.

---

## 📞 Alamat & Kontak Toko
- **Toko:** NIAL KITCHEN
- **Alamat Pengambilan:** Jalan Kresno RT 07 RW 01, Kelurahan Polehan, Kecamatan Blimbing, Kota Malang, Jawa Timur.
- **Rekening Pembayaran:** BCA `3310782920` a/n `NIAL KITCHEN`.
