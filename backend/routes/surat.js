const express = require('express');
const router  = express.Router();
const db      = require('../config/db');
const auth    = require('../middleware/auth');
const multer  = require('multer'); // TAMBAHAN BARU
const path    = require('path');   // TAMBAHAN BARU

// ── TAMBAHAN BARU: Konfigurasi Multer untuk Upload KTP ─────────────────────
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // KTP akan disimpan di folder backend/uploads/ktp/
    cb(null, 'uploads/ktp/'); 
  },
  filename: function (req, file, cb) {
    // Format nama file: KTP-16892301923.jpg
    cb(null, 'KTP-' + Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // Batas ukuran 2MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "image/png" || file.mimetype === "image/jpeg") {
      cb(null, true);
    } else {
      cb(new Error("Hanya format JPG dan PNG yang diizinkan!"), false);
    }
  }
});
// ───────────────────────────────────────────────────────────────────────────

// GET /api/surat/cek — Publik: cek status berdasarkan NIK atau telepon
router.get('/cek', async (req, res) => {
  const { nik, telepon } = req.query;
  if (!nik && !telepon) {
    return res.status(400).json({ message: 'Masukkan NIK atau nomor telepon' });
  }
  try {
    let where = 'WHERE 1=1';
    const params = [];
    if (nik)     { where += ' AND nik = ?';     params.push(nik); }
    if (telepon) { where += ' AND telepon = ?';  params.push(telepon); }
    const [rows] = await db.query(
      `SELECT id, nama, jenis_surat, keperluan, status, catatan_admin, tanggal, tanggal_selesai
       FROM surat ${where} ORDER BY tanggal DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/surat — Admin: list semua permohonan
router.get('/', auth, async (req, res) => {
  const { status = '', search = '', page = 1, limit = 10 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  let where = 'WHERE 1=1';
  const params = [];

  if (status) {
    where += ' AND status = ?';
    params.push(status);
  }
  if (search) {
    where += ' AND (nama LIKE ? OR nik LIKE ? OR jenis_surat LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  try {
    const [rows] = await db.query(
      `SELECT * FROM surat ${where} ORDER BY tanggal DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM surat ${where}`,
      params
    );
    res.json({ data: rows, total });
  } catch (err) {
    console.error('GET /surat error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// GET /api/surat/:id — Admin: detail satu permohonan
router.get('/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM surat WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Data tidak ditemukan' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/surat — Publik: ajukan permohonan surat
// MODIFIKASI: Menambahkan middleware upload.single('fileKtp')
router.post('/', upload.single('fileKtp'), async (req, res) => {
  const { nama, nik, telepon, rt_rw, alamat, jenis_surat, keperluan } = req.body;

  if (!nama || !jenis_surat) {
    return res.status(400).json({ message: 'Nama dan jenis surat wajib diisi' });
  }

  // Cek apakah file KTP berhasil diunggah
  if (!req.file) {
    return res.status(400).json({ message: 'Foto KTP wajib diunggah untuk verifikasi admin!' });
  }

  // Normalisasi path file agar terbaca dengan baik di frontend
  const ktpPath = req.file.path.replace(/\\/g, '/');

  try {
    // MODIFIKASI: Menambahkan file_ktp ke dalam query database
    const [result] = await db.query(
      `INSERT INTO surat (nama, nik, telepon, rt_rw, alamat, jenis_surat, keperluan, file_ktp, status, tanggal)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'menunggu', NOW())`,
      [nama, nik || null, telepon || null, rt_rw || null, alamat || null, jenis_surat, keperluan || null, ktpPath]
    );
    res.status(201).json({ message: 'Permohonan berhasil dikirim', id: result.insertId });
  } catch (err) {
    console.error('POST /surat error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/surat/:id/status — Admin: update status + catatan
router.put('/:id/status', auth, async (req, res) => {
  const { status, catatan_admin } = req.body;
  const validStatus = ['menunggu', 'diproses', 'selesai', 'ditolak'];

  if (!validStatus.includes(status)) {
    return res.status(400).json({ message: 'Status tidak valid' });
  }

  const tanggal_selesai = status === 'selesai' ? new Date() : null;

  try {
    await db.query(
      'UPDATE surat SET status = ?, catatan_admin = ?, tanggal_selesai = ? WHERE id = ?',
      [status, catatan_admin || null, tanggal_selesai, req.params.id]
    );
    res.json({ message: 'Status berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/surat/:id — Admin: hapus permohonan
router.delete('/:id', auth, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM surat WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Data tidak ditemukan' });
    }
    res.json({ message: 'Data berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  } 
});

module.exports = router;