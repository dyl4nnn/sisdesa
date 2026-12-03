# 🏡 Sistem Informasi Desa Kalasey Satu

Stack: **React + Vite** | **Express.js** | **MySQL (XAMPP)** | **Tailwind CSS**

---

## ⚡ CARA MENJALANKAN (Pertama Kali)

### 1. Siapkan Database MySQL
1. Buka **XAMPP** → Start **Apache** dan **MySQL**
2. Buka browser → `http://localhost/phpmyadmin`
3. Klik **Import** → pilih file `database.sql` → klik **Go**
4. Database `sisdesa_kalasey` otomatis terbuat ✅

### 2. Setup Backend
```bash
cd backend
npm install
npm run dev
```
Backend berjalan di → **http://localhost:5000**

### 3. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend berjalan di → **http://localhost:5173**

---

## 🔑 Akun Login Admin (Default)
| Field    | Value              |
|----------|--------------------|
| Email    | admin@kalasey.id   |
| Password | admin123           |

---

## 📁 Struktur Folder
```
sisdesa/
├── backend/
│   ├── config/
│   │   └── db.js              ← Koneksi MySQL
│   ├── middleware/
│   │   └── auth.js            ← JWT middleware
│   ├── routes/
│   │   ├── auth.js            ← POST /api/auth/login
│   │   ├── penduduk.js        ← CRUD /api/penduduk
│   │   ├── berita.js          ← CRUD /api/berita
│   │   └── others.js          ← wisata, konsultasi, anggaran
│   ├── .env                   ← Konfigurasi DB & JWT
│   └── index.js               ← Entry point Express
│
├── frontend/
│   └── src/
│       ├── context/
│       │   └── AuthContext.jsx  ← State login global
│       ├── layouts/
│       │   └── AdminLayout.jsx  ← Sidebar + layout admin
│       ├── lib/
│       │   └── api.js           ← Axios instance + interceptor
│       ├── pages/
│       │   ├── admin/
│       │   │   ├── LoginPage.jsx
│       │   │   └── DashboardPage.jsx
│       │   └── public/
│       │       └── BerandaPage.jsx
│       └── App.jsx              ← Router utama
│
└── database.sql               ← Schema + data awal MySQL
```

---

## 🌐 API Endpoints
| Method | Endpoint                    | Auth  | Keterangan              |
|--------|-----------------------------|-------|-------------------------|
| POST   | /api/auth/login             | ❌    | Login admin             |
| GET    | /api/penduduk               | ❌    | List penduduk           |
| POST   | /api/penduduk               | ✅    | Tambah penduduk         |
| PUT    | /api/penduduk/:id           | ✅    | Edit penduduk           |
| DELETE | /api/penduduk/:id           | ✅    | Hapus penduduk          |
| GET    | /api/berita                 | ❌    | List berita (published) |
| POST   | /api/berita                 | ✅    | Tambah berita           |
| GET    | /api/wisata                 | ❌    | List wisata aktif       |
| POST   | /api/konsultasi             | ❌    | Kirim konsultasi        |
| GET    | /api/konsultasi             | ✅    | List konsultasi (admin) |
| PUT    | /api/konsultasi/:id/balas   | ✅    | Balas konsultasi        |
| GET    | /api/anggaran               | ❌    | Data anggaran publik    |

---

## 🗺 Halaman yang Sudah Ada
- ✅ `/`              → Beranda publik
- ✅ `/login`         → Login admin
- ✅ `/admin/dashboard` → Dashboard admin
- 🚧 Halaman lain → tinggal dibuat satu per satu
