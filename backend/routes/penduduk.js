const express = require('express');
const router  = express.Router();
const db      = require('../config/db');
const auth    = require('../middleware/auth');
const multer = require('multer');
const fs = require('fs');
const csv = require('csv-parser');
const upload = multer({ dest: 'uploads/' });

// GET /api/penduduk — semua data (dengan search & filter)
router.get('/', async (req, res) => {
  const { search = '', rt_rw = '', gender = '', page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  let where = 'WHERE 1=1';
  const params = [];

  if (search) {
    where += ' AND (nama LIKE ? OR nik LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  if (rt_rw) { where += ' AND rt_rw = ?'; params.push(rt_rw); }
  if (gender) { where += ' AND gender = ?'; params.push(gender); }

  try {
    const [rows]  = await db.query(`SELECT * FROM penduduk ${where} LIMIT ? OFFSET ?`, [...params, Number(limit), Number(offset)]);
    const [[{ total }]] = await db.query(`SELECT COUNT(*) as total FROM penduduk ${where}`, params);
    res.json({ data: rows, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/penduduk/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM penduduk WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Data tidak ditemukan' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.post('/import', upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ message: "Tidak ada file yang diunggah" });

    const results = [];
    const filePath = req.file.path;

    fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => {
            // Memasukkan baris data ke array results
            results.push([
                data.NIK, 
                data.Nama, 
                data.TempatLahir, 
                data.TanggalLahir, 
                data.Gender, 
                data.Agama, 
                data.Pekerjaan, 
                data.Jaga, 
                data.Alamat, 
                data.StatusPerkawinan
            ]);
        })
        .on('end', async () => {
            // Hapus file sementara setelah dibaca
            fs.unlinkSync(filePath);

            try {
                // Pastikan urutan kolom di SQL sesuai dengan array results di atas
                const sql = "INSERT INTO penduduk (nik, nama, tempat_lahir, tanggal_lahir, gender, agama, pekerjaan, rt_rw, alamat, status_perkawinan) VALUES ?";
                
                await db.query(sql, [results]);
                res.status(200).json({ message: "Import berhasil!", total: results.length });
            } catch (err) {
                console.error("Database Error:", err); // Lihat error ini di terminal server
                res.status(500).json({ message: "Gagal menyimpan ke database", error: err.message });
            }
        });
});

module.exports = router;
// POST /api/penduduk (butuh login)
router.post('/', auth, async (req, res) => {
  const { nik, nama, tempat_lahir, tanggal_lahir, gender, agama, pekerjaan, rt_rw, alamat, status_perkawinan } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO penduduk (nik, nama, tempat_lahir, tanggal_lahir, gender, agama, pekerjaan, rt_rw, alamat, status_perkawinan) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [nik, nama, tempat_lahir, tanggal_lahir, gender, agama, pekerjaan, rt_rw, alamat, status_perkawinan]
    );
    res.status(201).json({ message: 'Data berhasil ditambahkan', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/penduduk/:id (butuh login)
router.put('/:id', auth, async (req, res) => {
  const { nik, nama, tempat_lahir, tanggal_lahir, gender, agama, pekerjaan, rt_rw, alamat, status_perkawinan } = req.body;
  try {
    await db.query(
      'UPDATE penduduk SET nik=?, nama=?, tempat_lahir=?, tanggal_lahir=?, gender=?, agama=?, pekerjaan=?, rt_rw=?, alamat=?, status_perkawinan=? WHERE id=?',
      [nik, nama, tempat_lahir, tanggal_lahir, gender, agama, pekerjaan, rt_rw, alamat, status_perkawinan, req.params.id]
    );
    res.json({ message: 'Data berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/penduduk/:id (butuh login)
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM penduduk WHERE id = ?', [req.params.id]);
    res.json({ message: 'Data berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
