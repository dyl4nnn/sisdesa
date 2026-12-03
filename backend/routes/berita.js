const express = require('express');
const router  = express.Router();
const db      = require('../config/db');
const auth    = require('../middleware/auth');
const multer  = require('multer');
const path    = require('path');

// Konfigurasi Multer untuk upload file (ke folder 'uploads')
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, 'berita-' + Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// GET /api/berita
router.get('/', async (req, res) => {
  const { search = '', kategori = '', status = 'published', page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  let where = 'WHERE 1=1';
  const params = [];

  if (status === 'all') {
    // Admin lihat semua
  } else {
    where += ' AND status = ?'; params.push(status);
  }
  if (search)   { where += ' AND (judul LIKE ? OR isi LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  if (kategori) { where += ' AND kategori = ?'; params.push(kategori); }

  try {
    const [rows] = await db.query(
      `SELECT id, judul, kategori, penulis, tanggal, status, thumbnail FROM berita ${where} ORDER BY tanggal DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [[{ total }]] = await db.query(`SELECT COUNT(*) as total FROM berita ${where}`, params);
    res.json({ data: rows, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/berita/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM berita WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Berita tidak ditemukan' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/berita (Menambah berita + thumbnail)
router.post('/', auth, upload.single('thumbnail'), async (req, res) => {
  const { judul, isi, kategori, status = 'draft' } = req.body;
  const thumbnail = req.file ? req.file.filename : null; 
  
  try {
    const [result] = await db.query(
      'INSERT INTO berita (judul, isi, kategori, thumbnail, penulis, status, tanggal) VALUES (?,?,?,?,?,?,NOW())',
      [judul, isi, kategori, thumbnail, req.user.nama, status]
    );
    res.status(201).json({ message: 'Berita berhasil disimpan', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/berita/:id (Update berita + opsi ganti thumbnail)
router.put('/:id', auth, upload.single('thumbnail'), async (req, res) => {
  const { judul, isi, kategori, status } = req.body;
  
  try {
    if (req.file) {
      // Jika Admin upload gambar baru, update kolom thumbnail
      await db.query(
        'UPDATE berita SET judul=?, isi=?, kategori=?, thumbnail=?, status=? WHERE id=?',
        [judul, isi, kategori, req.file.filename, status, req.params.id]
      );
    } else {
      // Jika tidak upload gambar baru, biarkan kolom thumbnail seperti aslinya
      await db.query(
        'UPDATE berita SET judul=?, isi=?, kategori=?, status=? WHERE id=?',
        [judul, isi, kategori, status, req.params.id]
      );
    }
    res.json({ message: 'Berita berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/berita/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM berita WHERE id = ?', [req.params.id]);
    res.json({ message: 'Berita berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;