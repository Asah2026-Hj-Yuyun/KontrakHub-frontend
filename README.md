# KontrakHub Frontend

**Frontend** untuk aplikasi manajemen kontrakan *KontrakHub* (Kontrakan Hj. Yuyun) yang dibangun menggunakan **React 18**, **Vite**, **Tailwind CSS v4**, **shadcn/ui**, dan **Lucide Icons**. Aplikasi ini terhubung ke **KontrakHub-backend** dan menyediakan 7 menu utama: **Dashboard Monitoring**, **Manajemen Unit**, **Kondisi Unit**, **Data Penyewa**, **Masa Sewa**, **Pembayaran**, serta **Reminder & WhatsApp**.

## Fitur Utama

- **Dashboard Monitoring:** Ringkasan jumlah unit, hunian, kondisi unit, masa sewa mendekati akhir, total tagihan, pembayaran lunas/belum lunas/terlambat, serta filter periode bulan.
- **Manajemen Unit, Penyewa & Masa Sewa:** Tambah, ubah, dan hapus data (sesuai hak akses `pemilik` / `pendamping`).
- **Kondisi Unit:** Pencatatan pemeriksaan lapangan dan status konfirmasi unit.
- **Pembayaran & Reminder WhatsApp:** Pembuatan tagihan bulanan, pencatatan pelunasan, serta pratinjau pesan pengingat WhatsApp (H-7 hingga lewat jatuh tempo).

## Teknologi yang Digunakan

- **React 18** – library UI berbasis komponen.
- **Vite** – bundler & development server cepat.
- **Tailwind CSS v4 (`@tailwindcss/vite`, `src/index.css`) & shadcn/ui (`src/components/ui/*`)** – styling antarmuka modern dan responsif.
- **Lucide Icons (`lucide-react`)** – ikon vektor modern.
- **Fetch API** – komunikasi HTTP ke backend (`src/services/api.js`).

## Cara Menjalankan

1. **Clone repository**:
   ```bash
   git clone https://github.com/Asah2026-Hj-Yuyun/KontrakHub-frontend.git
   cd KontrakHub-frontend
   ```
2. **Instal dependensi**:
   ```bash
   npm install
   ```
3. **Jalankan server development**:
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan di `http://localhost:5173` (pastikan `KontrakHub-backend` sudah berjalan di `http://localhost:4000`).

> **Akun Login (sesuai seed backend):**  
> - **Pemilik:** `pemilik123@gmail.com` / `pemilik123`  
> - **Pendamping:** `pendamping123@gmail.com` / `pendamping123`

## Skrip NPM

| Skrip | Keterangan |
| :--- | :--- |
| `npm run dev` | Menjalankan Vite dev server dengan hot-reload. |
| `npm run build` | Membuat bundle produksi ke folder `dist/`. |
| `npm run preview` | Menjalankan preview server untuk hasil build. |

## Integrasi API Backend

Frontend terhubung ke **KontrakHub-backend** pada `http://127.0.0.1:4000/api/v1` (atau `VITE_API_BASE_URL` di `.env`):

- `POST /auth/login` & `GET /auth/me` – autentikasi JWT dan profil pengguna (`pemilik` / `pendamping`).
- `GET /dashboard?periode=YYYY-MM` – ringkasan dashboard monitoring dan kondisi unit.
- `GET /unit`, `POST /unit`, `PUT /unit/:id`, `DELETE /unit/:id` – manajemen unit.
- `GET /penyewa`, `POST /penyewa`, `PUT /penyewa/:id`, `DELETE /penyewa/:id` – manajemen data penyewa.
- `GET /masa-sewa`, `POST /masa-sewa`, `PUT /masa-sewa/:id`, `DELETE /masa-sewa/:id` – manajemen masa sewa.
- `POST /kondisi-unit/:id` – pencatatan pemeriksaan kondisi unit.
- `GET /pembayaran`, `POST /pembayaran`, `PUT /pembayaran/:id/lunas` – manajemen tagihan dan pelunasan.
- `GET /whatsapp/:jenis/:id` – pratinjau pesan pengingat WhatsApp.

## Struktur Direktori

```text
KontrakHub-frontend/
├─ src/
│  ├─ components/
│  │  ├─ layout/
│  │  │  ├─ PageHeader.jsx     # Header halaman
│  │  │  └─ Sidebar.jsx        # Sidebar navigasi responsif
│  │  └─ ui/                   # Komponen UI (button, card, table, badge, input, select, label)
│  ├─ data/
│  │  └─ mockData.js           # Data fixture referensi
│  ├─ hooks/
│  │  └─ useAuth.js            # Hook manajemen autentikasi
│  ├─ pages/
│  │  ├─ LoginPage.jsx         # Halaman login JWT
│  │  └─ pemilik/              # Halaman Dashboard, Unit, Kondisi, Penyewa, Masa Sewa, Pembayaran, Reminder
│  ├─ services/
│  │  └─ api.js                # Integrasi REST API ke backend
│  ├─ utils/
│  │  └─ format.js             # Helper format rupiah & tanggal
│  ├─ App.jsx                  # Root komponen & routing menu
│  ├─ index.css                # Konfigurasi Tailwind CSS v4 & tema shadcn/ui
│  └─ main.jsx                 # Entry point React
├─ .gitignore
├─ components.json
├─ index.html
├─ package.json
├─ vite.config.js
└─ README.md
```
