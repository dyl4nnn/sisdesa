const express = require('express');
const cors    = require('cors');
require('dotenv').config();
const path = require('path');

// Pastikan path import database ini benar mengarah ke konfigurasi database Anda
const db = require('./config/db'); 

const authRoute        = require('./routes/auth');
const pendudukRoute    = require('./routes/penduduk');
const beritaRoute      = require('./routes/berita');
const suratRoute       = require('./routes/surat');
const pengaturanRoute  = require('./routes/pengaturan');
const videoRoute = require('./routes/VideoRoute');
const { wisataRouter, konsultasiRouter, anggaranRouter } = require('./routes/others');
const pasarIkanRoute = require('./routes/pasarIkanRoute');

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: ['https://https://sisdesa-de41c.web.app', 'https:firebaseapp.com', 'http://localhost:5173'], credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',        authRoute);
app.use('/api/penduduk',    pendudukRoute);
app.use('/api/berita',      beritaRoute);
app.use('/api/wisata',      wisataRouter);
app.use('/api/konsultasi',  konsultasiRouter);
app.use('/api/anggaran',    anggaranRouter);
app.use('/api/surat',       suratRoute);
app.use('/api/pengaturan',  pengaturanRoute);

// =========================================================================
// 🌟 ENDPOINT UTAMA: KELOLA PROFIL DESA LENGKAP + PETA WILAYAH (ANTI-BENTROK)
// =========================================================================
app.get('/api/profil/video', async (req, res) => {
  try {
    // Mengambil seluruh kolom database (termasuk url_peta)
    const [rows] = await db.query('SELECT * FROM video_profil LIMIT 1');
    res.status(200).json(rows[0] || {});
  } catch (error) {
    console.error("Error mengambil data profil:", error);
    res.status(500).json({ error: 'Gagal mengambil data profil' });
  }
});

app.put('/api/profil/video', async (req, res) => {
  // 🌟 Menerima kiriman data lengkap termasuk url_peta dari frontend
  const { url_embed, sejarah, visi, misi, url_peta } = req.body;
  try {
    const [rows] = await db.query('SELECT id FROM video_profil LIMIT 1');
    
    if (rows.length > 0) {
      // Jika data sudah ada, lakukan UPDATE (Sertakan url_peta)
      await db.query(
        'UPDATE video_profil SET url_embed = ?, sejarah = ?, visi = ?, misi = ?, url_peta = ? WHERE id = ?',
        [url_embed, sejarah, visi, misi, url_peta, rows[0].id]
      );
    } else {
      // Jika tabel kosong, lakukan INSERT (Sertakan url_peta)
      await db.query(
        'INSERT INTO video_profil (url_embed, sejarah, visi, misi, url_peta) VALUES (?, ?, ?, ?, ?)',
        [url_embed, sejarah, visi, misi, url_peta]
      );
    }
    res.status(200).json({ message: '✅ Profil, Video & Peta Desa berhasil diperbarui!' });
  } catch (error) {
    console.error("Error mengubah data profil:", error);
    res.status(500).json({ error: 'Gagal memperbarui data profil' });
  }
});
// =========================================================================

app.use('/api', videoRoute);
app.use('/api/admin/pasar-ikan', pasarIkanRoute);
app.use('/api/public/pasar-ikan', pasarIkanRoute);
app.use('/api/profil', require('./routes/profil'));

app.use((req, res, next) => {
    console.log(`📡 [MASUK] ${req.method} ke alamat: ${req.url}`);
    next();
});

// ENDPOINT STATISTIK
app.get('/api/public/statistik', async (req, res) => {
  try {
    const [penduduk] = await db.query('SELECT COUNT(*) AS total FROM penduduk');
    const [wisata] = await db.query("SELECT COUNT(*) AS total FROM wisata WHERE status = 'aktif'");
    const [berita] = await db.query("SELECT COUNT(*) AS total FROM berita WHERE status = 'published'");
    const [kk_data] = await db.query("SELECT COUNT(*) AS total FROM penduduk WHERE status_perkawinan = 'Kawin'");

    res.json({
      penduduk: penduduk[0].total,
      kk: kk_data[0].total,
      wisata: wisata[0].total,
      berita: berita[0].total,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal mengambil data statistik' });
  }
});
// 📢 RUTE BARU: Mengambil Pengumuman Aktif untuk Halaman Depan
app.get('/api/public/pengumuman', async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM pengumuman WHERE status = 'aktif' ORDER BY tanggal DESC");
    res.status(200).json(rows);
  } catch (error) {
    console.error("Error GET pengumuman:", error);
    res.status(500).json({ error: 'Gagal mengambil pengumuman desa' });
  }
});
// ➕ POST: Admin menambah pengumuman baru
app.post('/api/admin/pengumuman', async (req, res) => {
  const { judul, isi, kategori } = req.body;
  try {
    await db.query(
      'INSERT INTO pengumuman (judul, isi, kategori) VALUES (?, ?, ?)',
      [judul, isi, kategori]
    );
    res.status(200).json({ message: '✅ Pengumuman desa berhasil diterbitkan!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal menambahkan pengumuman' });
  }
});

// ❌ DELETE: Admin menghapus pengumuman berdasarkan ID
app.delete('/api/admin/pengumuman/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM pengumuman WHERE id = ?', [id]);
    res.status(200).json({ message: '✅ Pengumuman berhasil dihapus!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal menghapus pengumuman' });
  }
});

app.get('/api', (req, res) => {
  res.json({ message: '✅ API Sistem Informasi Desa Kalasey Satu berjalan!', version: '1.0.0' });
});

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} tidak ditemukan` });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error', error: err.message });
});

const HOST = process.env.IP || '::';
app.listen(PORT, HOST, () => {
  console.log(`🚀 Server berjalan di ${PORT} pada host ${HOST}`);
});