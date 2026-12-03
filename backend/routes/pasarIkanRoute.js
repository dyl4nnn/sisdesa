const express = require('express');
const router = express.Router();
const db = require('../config/db'); 
const multer = require('multer');
const path = require('path');
const fs = require('fs'); // 👈 Ditambahkan untuk menghapus file fisik foto

// Konfigurasi penyimpanan foto jualan di folder 'uploads'
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, `pasar-${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage: storage });

// 1. POST: Memposting jualan baru
router.post('/', upload.single('foto'), async (req, res) => {
    const { nama_ikan, kategori, harga, satuan, deskripsi, nama_penjual, no_whatsapp } = req.body;
    const foto = req.file ? req.file.filename : null; 

    try {
        const query = `INSERT INTO pasar_ikan 
            (nama_ikan, kategori, harga, satuan, deskripsi, nama_penjual, no_whatsapp, foto, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'approved')`;
        await db.query(query, [nama_ikan, kategori, harga, satuan, deskripsi, nama_penjual, no_whatsapp, foto]);
        res.json({ message: "Jualan berhasil diposting oleh Admin! ✅" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. GET: Mengambil data jualan (Admin vs Publik)
router.get('/', async (req, res) => {
    const isAdminPath = req.baseUrl.includes('admin');
    try {
        let query = isAdminPath 
            ? "SELECT * FROM pasar_ikan ORDER BY id DESC" 
            : "SELECT * FROM pasar_ikan WHERE status = 'approved' ORDER BY id DESC";

        const [rows] = await db.query(query);
        if (isAdminPath) {
            return res.json({ data: rows, total: rows.length });
        } else {
            return res.json(rows);
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. GET SINGLE: Mengambil 1 data jualan berdasarkan ID (Untuk pre-fill form edit)
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM pasar_ikan WHERE id = ?", [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: "Data tidak ditemukan" });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. PUT: Mengedit / Memperbarui data jualan
router.put('/:id', upload.single('foto'), async (req, res) => {
    const { id } = req.params;
    const { nama_ikan, kategori, harga, satuan, deskripsi, nama_penjual, no_whatsapp } = req.body;

    try {
        // Ambil data lama untuk mengecek keberadaan foto lama
        const [oldRows] = await db.query("SELECT foto FROM pasar_ikan WHERE id = ?", [id]);
        let foto = oldRows.length > 0 ? oldRows[0].foto : null;

        // Jika admin mengunggah foto baru
        if (req.file) {
            foto = req.file.filename;
            // Hapus foto fisik lama dari folder uploads agar tidak menumpuk
            if (oldRows.length > 0 && oldRows[0].foto) {
                const oldFilePath = path.join(__dirname, '../uploads', oldRows[0].foto);
                if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);
            }
        }

        const query = `UPDATE pasar_ikan SET 
            nama_ikan = ?, kategori = ?, harga = ?, satuan = ?, 
            deskripsi = ?, nama_penjual = ?, no_whatsapp = ?, foto = ? 
            WHERE id = ?`;
        
        await db.query(query, [nama_ikan, kategori, harga, satuan, deskripsi, nama_penjual, no_whatsapp, foto, id]);
        res.json({ message: "Jualan berhasil diperbarui! ✏️✅" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. DELETE: Menghapus data jualan beserta foto fisiknya
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        // Ambil nama file foto terlebih dahulu
        const [rows] = await db.query("SELECT foto FROM pasar_ikan WHERE id = ?", [id]);
        
        if (rows.length > 0 && rows[0].foto) {
            const filePath = path.join(__dirname, '../uploads', rows[0].foto);
            // Hapus file dari folder uploads jika filenya ada
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        // Hapus baris data dari database
        await db.query("DELETE FROM pasar_ikan WHERE id = ?", [id]);
        res.json({ message: "Jualan berhasil dihapus dari sistem! 🗑️❌" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;