const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 1. GET: Mengambil SEMUA kolom profil desa (Termasuk sejarah, visi, misi yang baru)
router.get('/video', async (req, res) => {
    try {
        // 🌟 PERBAIKAN: Menggunakan bintang (*) agar sejarah, visi, dan misi ikut terbawa
        const [rows] = await db.query('SELECT * FROM video_profil LIMIT 1');
        
        if (rows.length === 0) {
            return res.status(200).json({}); 
        }
        
        res.status(200).json(rows[0]);
    } catch (error) {
        console.error("Error mengambil data profil:", error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
});

// 2. PUT: Menyimpan atau memperbarui data dari formulir admin
router.put('/video', async (req, res) => {
    const { url_embed, sejarah, visi, misi } = req.body;
    
    try {
        const [rows] = await db.query('SELECT id FROM video_profil LIMIT 1');
        
        if (rows.length > 0) {
            // Jika baris id 1 sudah ada, lakukan UPDATE
            await db.query(
                'UPDATE video_profil SET url_embed = ?, sejarah = ?, visi = ?, misi = ? WHERE id = ?',
                [url_embed, sejarah, visi, misi, rows[0].id]
            );
        } else {
            // Jika tabel kosong, lakukan INSERT
            await db.query(
                'INSERT INTO video_profil (url_embed, sejarah, visi, misi) VALUES (?, ?, ?, ?)',
                [url_embed, sejarah, visi, misi]
            );
        }
        
        // RESPONS WAJIB: Agar tombol di frontend tidak hang/loading selamanya
        res.status(200).json({ message: '✅ Profil & Video Desa berhasil diperbarui!' });
    } catch (error) {
        console.error("Error menyimpan data profil:", error);
        res.status(500).json({ message: 'Gagal menyimpan ke database' });
    }
});

module.exports = router;