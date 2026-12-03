import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function VideoProfilDesa() {
    // 1. Inisialisasi State untuk menampung data dari database
    const [videoData, setVideoData] = useState({ url_embed: '', judul_video: '' });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // 2. Mengambil data dari Backend saat komponen pertama kali dimuat (Mount)
    useEffect(() => {
        // CATATAN: Sesuaikan PORT 5000 dengan port backend Express Anda jika berbeda!
        axios.get('https://sisdesa.alwaysdata.net/api/profil/video') 
            .then((response) => {
                // Menyimpan data dari MySQL ke dalam State React
                setVideoData({
                    url_embed: response.data.url_embed,
                    judul_video: response.data.judul_video
                });
                setIsLoading(false);
            })
            .catch((err) => {
                console.error("Gagal memuat video:", err);
                setError("Gagal memuat video profil.");
                setIsLoading(false);
            });
    }, []);

    // 3. Render Tampilan Visual (UI)
    return (
        <div className="max-w-4xl mx-auto p-4 md:p-6 my-8 bg-white rounded-2xl shadow-sm border border-slate-100">
            {/* Header Bagian Video */}
            <div className="mb-6 text-center border-b pb-4">
                <h2 className="text-2xl font-bold text-slate-800">
                    {videoData.judul_video || 'Video Profil Desa Kalasey Satu'}
                </h2>
                <p className="text-sm text-slate-500 mt-2">
                    Mengenal lebih dekat potensi dan pesona desa kami.
                </p>
            </div>

            {isLoading ? (
                // Efek Skeleton Loading saat data sedang diambil secara asinkronus
                <div 
                    className="flex justify-center items-center w-full bg-slate-100 rounded-xl animate-pulse border-2 border-dashed border-slate-300"
                    style={{ aspectRatio: '16/9' }}
                >
                    <span className="text-slate-400 font-medium flex items-center gap-2">
                        <svg className="animate-spin h-5 w-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Memuat Media...
                    </span>
                </div>
            ) : error ? (
                // Tampilan jika terjadi error (misalnya koneksi backend terputus)
                <div 
                    className="flex justify-center items-center w-full bg-red-50 rounded-xl border border-red-200 text-red-500"
                    style={{ aspectRatio: '16/9' }}
                >
                    {error}
                </div>
            ) : (
                /* * Trik Responsif: Menggunakan gaya inline aspectRatio '16/9'
                 * Ini memaksa bingkai iframe tetap proporsional di segala ukuran layar perangkat
                 */
                <div 
                    className="w-full overflow-hidden rounded-xl shadow-lg border-2 border-emerald-500/20 bg-black relative group"
                    style={{ aspectRatio: '16/9' }}
                >
                    {videoData.url_embed ? (
                        <iframe
                            className="absolute top-0 left-0 w-full h-full"
                            src={videoData.url_embed}
                            title={videoData.judul_video}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                        ></iframe>
                    ) : (
                        <div className="flex justify-center items-center h-full text-white text-sm bg-slate-800">
                            Video belum ditambahkan oleh Admin.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}