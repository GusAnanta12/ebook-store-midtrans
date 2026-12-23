# 📚 E-Book Store with Midtrans Payment Gateway

Platform penjualan produk digital (e-book) *end-to-end* yang mengintegrasikan **pembayaran real-time** menggunakan **Midtrans (Snap)**, pengiriman link unduhan otomatis, serta dashboard admin untuk manajemen katalog dan rekap laporan penjualan.

Dibangun dengan **Next.js (App Router)**, **Supabase (PostgreSQL & Private Storage)**, **Prisma ORM**, dan **Resend**.

---

## ✨ Fitur Utama

### Sisi Client (Pembeli)
- **Katalog & Preview Produk:** Menampilkan daftar e-book lengkap dengan cover, deskripsi, harga, dan halaman pratinjau (*preview*).
- **Guest Checkout Cepat:** Pembelian praktis tanpa wajib membuat akun, cukup masukkan **Nama** dan **Email aktif**.
- **Pembayaran Real-Time (Midtrans Snap):** Mendukung QRIS, Virtual Account, dan E-Wallet dengan batas waktu pembayaran (*expiry*).
- **Pengiriman Otomatis:** Setelah pembayaran terkonfirmasi (`PAID`), pembeli langsung mendapatkan akses unduh di halaman sukses **dan** menerima email berisi tautan unduhan aman serta invoice.

### Sisi Admin
- **Autentikasi Terproteksi:** Akses dashboard khusus admin.
- **Manajemen E-Book (CRUD):** Tambah/edit katalog, upload cover, dan unggah file PDF utama ke *private storage*.
- **Manajemen Transaksi:** Pantau semua pesanan masuk berdasarkan status (`PENDING`, `PAID`, `EXPIRED`, `FAILED`) serta fitur kirim ulang link download.
- **KPI & Rekap Laporan:** Ringkasan pendapatan kotor, jumlah e-book terjual, tingkat konversi, filter dinamis (tanggal/status/metode bayar), dan **Export CSV/Excel** untuk pembukuan.

---

## 🛡️ Business Logic & Keamanan

- **Server-Side Price Validation:** Frontend hanya mengirimkan `ebook_id` dan data pembeli. Backend mengambil harga asli langsung dari database sebelum meminta *Snap Token* ke Midtrans untuk mencegah manipulasi harga.
- **Private Storage & Signed URL:** File PDF asli tidak disimpan di folder `public`. Tautan unduhan menggunakan **token unik** dengan batas waktu kedaluwarsa (*expiry*) dan kuota unduh (misal: maks. 3x klik per transaksi), yang kemudian diterjemahkan menjadi *Signed URL* dari Supabase Storage.
- **Verifikasi Signature Key Webhook:** Setiap notifikasi dari Midtrans diverifikasi keasliannya menggunakan `signature_key` sebelum status transaksi diubah.
- **Idempotency:** Mencegah pengiriman email atau pembuatan token ganda jika Midtrans mengirim ulang notifikasi webhook untuk pesanan yang sudah berstatus `PAID`.

---

## 🛠️ Tech Stack

| Kategori | Teknologi |
| :--- | :--- |
| **Framework** | [Next.js](https://nextjs.org/) (App Router, TypeScript) |
| **Database & ORM** | PostgreSQL ([Supabase](https://supabase.com/)) + [Prisma](https://www.prisma.io/) |
| **File Storage** | Supabase Private Storage (Signed URL) |
| **Payment Gateway** | [Midtrans](https://midtrans.com/) (Snap API) |
| **Email Service** | [Resend](https://resend.com/) |
| **Styling & UI** | Tailwind CSS + [shadcn/ui](https://ui.shadcn.com/) |
| **Deployment** | [Vercel](https://vercel.com/) |

---

## 🗄️ Skema Database Inti

- **`users`**: Akun admin (`id`, `name`, `email`, `password_hash`, `role`).
- **`ebooks`**: Katalog produk dan *path* privat file PDF (`id`, `title`, `slug`, `description`, `price`, `cover_url`, `file_path`, `preview_path`, `author`, `page_count`, `language`, `category`, `highlights`, `is_active`).
- **`orders`**: Riwayat transaksi dan status pembayaran (`id`, `invoice_number`, `ebook_id`, `buyer_name`, `buyer_email`, `amount`, `payment_method`, `status`, `snap_token`, `paid_at`, `created_at`).
- **`download_tokens`**: Kontrol akses unduh aman (`id`, `order_id`, `token`, `download_count`, `max_downloads`, `expires_at`).

---

## 📁 Struktur Folder Project

```text
ebook-store-midtrans/
├── prisma/
│   └── schema.prisma                      # Definisi tabel database
├── src/
│   ├── app/
│   │   ├── (store)/                       # Halaman Client (Pembeli)
│   │   │   ├── page.tsx                   # Katalog e-book
│   │   │   ├── ebooks/[slug]/             # Detail e-book & checkout
│   │   │   └── checkout/success/          # Halaman sukses & tombol download
│   │   ├── admin/                         # Dashboard Admin
│   │   │   ├── page.tsx                   # KPI Cards & ringkasan
│   │   │   ├── ebooks/                    # CRUD e-book & upload PDF
│   │   │   └── orders/                    # Tabel transaksi, filter & export CSV
│   │   └── api/                           # Backend REST API
│   │       ├── checkout/route.ts          # Buat order & request Snap Token
│   │       ├── webhooks/midtrans/route.ts # Handler notifikasi Midtrans
│   │       └── download/[token]/route.ts  # Validasi token & redirect Signed URL
│   ├── lib/
│   │   ├── prisma.ts                      # Koneksi Prisma client
│   │   ├── midtrans.ts                    # Konfigurasi Midtrans Snap
│   │   └── supabase.ts                    # Helper Private Storage & Signed URL
│   └── components/                        # Komponen UI (shadcn/ui)
└── .env.local                             # Environment variables (jangan di-commit!)
```

---

## 🔌 Endpoint API Utama

| Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/checkout` | Client | Validasi harga di server, buat order `PENDING`, dan ambil `snapToken` Midtrans. |
| `POST` | `/api/webhooks/midtrans` | Midtrans | Verifikasi signature, cek idempotency, update status `PAID`, buat token download & kirim email. |
| `GET` | `/api/download/[token]` | Client | Validasi masa berlaku & kuota token, lalu redirect ke Signed URL PDF Supabase. |

---

## 🚀 Memulai (Local Development)

### 1. Clone Repository

```bash
git clone https://github.com/GusAnanta12/ebook-store-midtrans.git
cd ebook-store-midtrans
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Konfigurasi Environment Variables

Buat file `.env.local` di root project dan isi dengan kredensial masing-masing layanan (gunakan mode **Sandbox** selama pengembangan):

```env
# Database (Supabase PostgreSQL)
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

# Supabase Storage
NEXT_PUBLIC_SUPABASE_URL="https://xxxx.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# Midtrans (Sandbox)
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="SB-Mid-client-xxxx"
MIDTRANS_SERVER_KEY="SB-Mid-server-xxxx"
MIDTRANS_IS_PRODUCTION="false"

# Resend (Email)
RESEND_API_KEY="re_xxxx"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 4. Sinkronisasi Database & Jalankan Server

Prisma CLI tidak otomatis membaca `.env.local`, jadi muat file tersebut dengan `dotenv-cli`:

```bash
npx dotenv-cli -e .env.local -- npx prisma db push
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`.

### 5. Testing Webhook Secara Lokal

Midtrans tidak bisa mengirim webhook ke `localhost`, jadi gunakan **ngrok** atau **Cloudflare Tunnel**:

```bash
ngrok http 3000
```

Salin URL HTTPS yang dihasilkan, tambahkan path `/api/webhooks/midtrans` (contoh: `https://xxxx.ngrok-free.app/api/webhooks/midtrans`), lalu masukkan ke **Dashboard Midtrans Sandbox → Settings → Configuration → Payment Notification URL**.

---

## 📌 Roadmap Pengembangan

- [x] Perancangan sistem, business logic, & skema database
- [ ] Inisialisasi project Next.js, Tailwind CSS, & Prisma
- [ ] Integrasi Supabase (Database & Private Storage)
- [ ] Implementasi katalog client & checkout Midtrans Sandbox
- [ ] Implementasi webhook, verifikasi signature, & Signed URL download
- [ ] Integrasi pengiriman email otomatis (Resend)
- [ ] Dashboard Admin (CRUD e-book, manajemen transaksi, export CSV)
- [ ] Deployment ke Vercel & uji coba mode Production

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan eksplorasi, pembelajaran, dan portofolio.