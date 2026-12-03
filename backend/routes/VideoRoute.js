const express = require('express');
const router = express.Router();
const db = require('../config/db'); // Koneksi Anda berbasis Promise

// 1. GET: Mengambil url_embed menggunakan async/await
router.get('/profil/video', async (req, res) => {
    try {
        const query = "SELECT url_embed FROM video_profil LIMIT 1";
        // mysql2/promise mengembalikan array [rows, fields], kita ambil [results] saja
        const [results] = await db.query(query); 
        
        if (!results || results.length === 0) {
            return res.json({ url_embed: '' });
        }
        
        res.json(results[0]); // Mengirim objek { url_embed: 'https://...' }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. PUT: Mengupdate url_embed menggunakan async/await
router.put('/profil/video', async (req, res) => {
    const { url_embed } = req.body;
    try {
        const query = "UPDATE video_profil SET url_embed = ? WHERE id = 1";
        await db.query(query, [url_embed]);
        res.json({ message: "Video profil berhasil diperbarui di database! ✅" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;