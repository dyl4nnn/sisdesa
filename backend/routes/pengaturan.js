const express = require('express');
const router  = express.Router();
const db      = require('../config/db');
const auth    = require('../middleware/auth');

// GET /api/pengaturan
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM pengaturan LIMIT 1');
    res.json(rows[0] || {});
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/pengaturan
router.put('/', auth, async (req, res) => {
  const {
    nama_desa, kecamatan, kabupaten, provinsi, kode_pos, telepon, email,
    nama_kepala, nik_kepala, periode_jabatan, telepon_kepala, email_kepala
  } = req.body;
  try {
    const [rows] = await db.query('SELECT id FROM pengaturan LIMIT 1');
    if (rows.length === 0) {
      await db.query(
        `INSERT INTO pengaturan (nama_desa, kecamatan, kabupaten, provinsi, kode_pos, telepon, email, nama_kepala, nik_kepala, periode_jabatan)
         VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [nama_desa, kecamatan, kabupaten, provinsi, kode_pos, telepon, email, nama_kepala, nik_kepala, periode_jabatan]
      );
    } else {
      await db.query(
        `UPDATE pengaturan SET nama_desa=?, kecamatan=?, kabupaten=?, provinsi=?, kode_pos=?, telepon=?, email=?,
         nama_kepala=?, nik_kepala=?, periode_jabatan=? WHERE id=?`,
        [nama_desa, kecamatan, kabupaten, provinsi, kode_pos, telepon, email, nama_kepala, nik_kepala, periode_jabatan, rows[0].id]
      );
    }
    res.json({ message: 'Pengaturan berhasil disimpan' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
