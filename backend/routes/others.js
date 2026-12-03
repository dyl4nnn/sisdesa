const express = require('express');
const router  = express.Router();
const db      = require('../config/db');
const auth    = require('../middleware/auth');

// ═══ WISATA ═══════════════════════════════════════════════════════════════════
const wisataRouter = express.Router();

wisataRouter.get('/', async (req, res) => {
  const { kategori = '', status = 'aktif' } = req.query;
  let where = 'WHERE 1=1';
  const params = [];
  if (status !== 'all') { where += ' AND status = ?'; params.push(status); }
  if (kategori)         { where += ' AND kategori = ?'; params.push(kategori); }
  try {
    const [rows] = await db.query(`SELECT * FROM wisata ${where} ORDER BY nama ASC`, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

wisataRouter.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM wisata WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Wisata tidak ditemukan' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

wisataRouter.post('/', auth, async (req, res) => {
  const { nama, deskripsi, kategori, jam_buka, harga_tiket, fasilitas, foto, latitude, longitude, status } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO wisata (nama, deskripsi, kategori, jam_buka, harga_tiket, fasilitas, foto, latitude, longitude, status) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [nama, deskripsi, kategori, jam_buka, harga_tiket, JSON.stringify(fasilitas), foto, latitude, longitude, status || 'aktif']
    );
    res.status(201).json({ message: 'Wisata berhasil ditambahkan', id: result.insertId });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

wisataRouter.put('/:id', auth, async (req, res) => {
  const { nama, deskripsi, kategori, jam_buka, harga_tiket, fasilitas, foto, latitude, longitude, status } = req.body;
  try {
    await db.query(
      'UPDATE wisata SET nama=?, deskripsi=?, kategori=?, jam_buka=?, harga_tiket=?, fasilitas=?, foto=?, latitude=?, longitude=?, status=? WHERE id=?',
      [nama, deskripsi, kategori, jam_buka, harga_tiket, JSON.stringify(fasilitas), foto, latitude, longitude, status, req.params.id]
    );
    res.json({ message: 'Wisata berhasil diupdate' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

wisataRouter.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM wisata WHERE id = ?', [req.params.id]);
    res.json({ message: 'Wisata berhasil dihapus' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ═══ KONSULTASI ═══════════════════════════════════════════════════════════════
const konsultasiRouter = express.Router();

// Publik: kirim pesan
konsultasiRouter.post('/', async (req, res) => {
  const { nama, telepon, email, kategori, rt_rw, pesan } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO konsultasi (nama, telepon, email, kategori, rt_rw, pesan, status, tanggal) VALUES (?,?,?,?,?,?,?,NOW())',
      [nama, telepon, email, kategori, rt_rw, pesan, 'pending']
    );
    res.status(201).json({ message: 'Konsultasi berhasil dikirim', id: result.insertId });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Publik: cek status pesan berdasarkan telepon atau email
konsultasiRouter.get('/cek', async (req, res) => {
  const { telepon, email } = req.query;
  if (!telepon && !email) {
    return res.status(400).json({ message: 'Masukkan nomor telepon atau email' });
  }
  try {
    let where = 'WHERE 1=1';
    const params = [];
    if (telepon) { where += ' AND telepon = ?'; params.push(telepon); }
    if (email)   { where += ' AND email = ?';   params.push(email); }
    const [rows] = await db.query(
      `SELECT id, nama, kategori, pesan, balasan, status, tanggal, tanggal_balas FROM konsultasi ${where} ORDER BY tanggal DESC`,
      params
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Admin: lihat semua pesan
konsultasiRouter.get('/', auth, async (req, res) => {
  const { status = '' } = req.query;
  let where = 'WHERE 1=1';
  const params = [];
  if (status) { where += ' AND status = ?'; params.push(status); }
  try {
    const [rows] = await db.query(`SELECT * FROM konsultasi ${where} ORDER BY tanggal DESC`, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Admin: balas pesan
konsultasiRouter.put('/:id/balas', auth, async (req, res) => {
  const { balasan } = req.body;
  try {
    await db.query(
      'UPDATE konsultasi SET balasan=?, status=?, tanggal_balas=NOW() WHERE id=?',
      [balasan, 'selesai', req.params.id]
    );
    res.json({ message: 'Balasan berhasil dikirim' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});
// ==========================================
// TAMBAHAN: FITUR CHAT KONSULTASI MULTI-REPLY
// ==========================================

// 1. Mengambil riwayat chat berdasarkan ID
konsultasiRouter.get('/:id/chat', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM chat_konsultasi WHERE konsultasi_id = ? ORDER BY created_at ASC',
      [req.params.id]
    );
    res.json(rows);
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  }
});

// 2. Mengirim pesan chat baru (Dengan Fitur Auto-Status & Notifikasi)
konsultasiRouter.post('/:id/chat', async (req, res) => {
  const { pengirim, isi_pesan } = req.body;
  
  if (!isi_pesan || isi_pesan.trim() === '') {
    return res.status(400).json({ message: 'Pesan tidak boleh kosong' });
  }

  try {
    // 1. Simpan pesan baru ke tabel chat_konsultasi
    const [result] = await db.query(
      'INSERT INTO chat_konsultasi (konsultasi_id, pengirim, isi_pesan) VALUES (?, ?, ?)',
      [req.params.id, pengirim, isi_pesan]
    );
    
    // 2. Logika Pembaruan Status Otomatis
    if (pengirim === 'admin') {
      // Jika ADMIN yang balas, status diubah menjadi 'selesai' dan catat tanggal balasnya
      await db.query(
        'UPDATE konsultasi SET status = ?, tanggal_balas = NOW() WHERE id = ?', 
        ['selesai', req.params.id]
      );
    } else {
      // Jika WARGA yang membalas, status KEMBALI menjadi 'pending'
      // Kolom 'tanggal' di-update ke NOW() supaya pesan ini otomatis naik ke urutan paling atas di halaman admin
      await db.query(
        'UPDATE konsultasi SET status = ?, tanggal = NOW() WHERE id = ?', 
        ['pending', req.params.id]
      );
    }

    res.status(201).json({ message: 'Pesan terkirim', id_pesan: result.insertId });
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  }
});
// ═══ ANGGARAN ═════════════════════════════════════════════════════════════════
const anggaranRouter = express.Router();

anggaranRouter.get('/', async (req, res) => {
  const { tahun = new Date().getFullYear() } = req.query;
  try {
    const [rows] = await db.query('SELECT * FROM anggaran WHERE tahun = ? ORDER BY bidang ASC', [tahun]);
    const [[{ total_pagu }]] = await db.query('SELECT COALESCE(SUM(pagu),0) as total_pagu FROM anggaran WHERE tahun=?', [tahun]);
    const [[{ total_realisasi }]] = await db.query('SELECT COALESCE(SUM(realisasi),0) as total_realisasi FROM anggaran WHERE tahun=?', [tahun]);
    res.json({ data: rows, total_pagu, total_realisasi, tahun: Number(tahun) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

anggaranRouter.post('/', auth, async (req, res) => {
  const { bidang, pagu, realisasi, tahun } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO anggaran (bidang, pagu, realisasi, tahun) VALUES (?,?,?,?)',
      [bidang, pagu, realisasi || 0, tahun]
    );
    res.status(201).json({ message: 'Anggaran berhasil ditambahkan', id: result.insertId });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

anggaranRouter.put('/:id', auth, async (req, res) => {
  const { bidang, pagu, realisasi, tahun } = req.body;
  try {
    await db.query('UPDATE anggaran SET bidang=?, pagu=?, realisasi=?, tahun=? WHERE id=?',
      [bidang, pagu, realisasi, tahun, req.params.id]);
    res.json({ message: 'Anggaran berhasil diupdate' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

anggaranRouter.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM anggaran WHERE id = ?', [req.params.id]);
    res.json({ message: 'Anggaran berhasil dihapus' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = { wisataRouter, konsultasiRouter, anggaranRouter };
