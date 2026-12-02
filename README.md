# KontrakHub Frontend

**Frontend** untuk aplikasi manajemen kontrakan *KontrakHub* (Kontrakan Hj. Yuyun) yang dibangun menggunakan **React**, **Vite**, **Lucide Icons**, dan **CSS**. UI ini menampilkan **Dashboard Monitoring** (ringkasan jumlah unit, status hunian, kondisi unit, masa sewa, dan status pembayaran) serta **Manajemen Unit** (tambah, edit, hapus, dan filter data unit).

## Teknologi yang Digunakan

- **React 18** – library UI berbasis komponen.
- **Vite** – bundler & development server cepat.
- **CSS (`src/style/style.css`)** – styling antarmuka.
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

   Aplikasi akan berjalan di `http://localhost:5173`.

> **Catatan:** Jika backend belum dijalankan, login dapat menggunakan akun demo default (`test@gmail.com` / `1234`) dan data otomatis menggunakan fixture pada `src/data/mockData.js`.

## Skrip NPM

| Skrip               | Keterangan                                     |
| :------------------ | :--------------------------------------------- |
| `npm run dev`     | Menjalankan Vite dev server dengan hot-reload. |
| `npm run build`   | Membuat bundle produksi ke folder `dist/`.   |
| `npm run preview` | Menjalankan preview server untuk hasil build.  |

## Integrasi API Backend

Frontend terhubung ke **KontrakHub-backend** pada `http://localhost:4000/api/v1`:

- `POST /auth/login` – login dan mendapatkan token JWT.
- `GET /auth/me` – mengambil profil pengguna yang sedang login.
- `GET /unit` – mengambil daftar unit untuk ditampilkan pada Dashboard Monitoring dan Manajemen Unit.
- `GET /unit/:id` – mengambil detail satu unit.
- `POST /unit` – menambahkan unit baru.
- `PUT /unit/:id` – memperbarui data unit.
- `DELETE /unit/:id` – menghapus unit.

> Pada mode demo (backend offline), operasi tambah, edit, dan hapus unit disimpan sementara di `localStorage` (`kontrakhub_mock_units`).

## Struktur Direktori

```text
KontrakHub-frontend/
├─ src/
│  ├─ components/
│  │  ├─ Layout.jsx          # Sidebar navigasi & layout utama
│  │  └─ UnitForm.jsx        # Formulir tambah/edit unit pada modal
│  ├─ data/
│  │  └─ mockData.js         # Data fixture (10 unit) untuk mode demo
│  ├─ pages/
│  │  ├─ LoginPage.jsx       # Halaman login (live & demo)
│  │  ├─ DashboardPage.jsx   # Dashboard monitoring unit, sewa & pembayaran
│  │  └─ UnitsPage.jsx       # Halaman manajemen unit (CRUD & filter)
│  ├─ services/
│  │  └─ api.js              # Integrasi REST API & fallback mode demo
│  ├─ style/
│  │  └─ style.css           # Stylesheet CSS utama
│  ├─ App.jsx                # Root komponen & manajemen sesi login
│  └─ main.jsx               # Entry point React
├─ .gitignore
├─ index.html
├─ package.json
├─ vite.config.js
└─ README.md
```
