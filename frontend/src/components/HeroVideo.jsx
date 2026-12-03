import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function HeroVideo() {
    const [videoUrl, setVideoUrl] = useState('');

    const extractVideoId = (url) => {
        if (!url) return '';
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        if (match && match[2].length === 11) {
            return match[2];
        }
        const parts = url.split('/embed/');
        if (parts.length > 1) {
            return parts[1].substring(0, 11);
        }
        return '';
    }

    useEffect(() => {
        const timestamp = new Date().getTime();
        axios.get(`https://sisdesa.alwaysdata.net/api/profil/video?t=${timestamp}`)
            .then((response) => {
                const rawUrl = response.data.url_embed;
                console.log("=== API BERANDA: MEMPROSES BACKGROUND VIDEO ===");
                console.log("URL Mentah dari DB:", rawUrl);

                if (rawUrl) {
                    const videoId = extractVideoId(rawUrl);
                    console.log("ID Video Berhasil Diekstrak di Beranda:", videoId);

                    if (videoId) {
                        // Menggunakan domain standar youtube.com dengan parameter autoplay + mute wajib agar lolos sensor browser
                        const finalUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&enablejsapi=1`;
                        console.log("URL Background Akhir:", finalUrl);
                        setVideoUrl(finalUrl);
                    }
                }
            })
            .catch((err) => console.error("Gagal memuat video background:", err));
    }, []);

    if (!videoUrl) return null;

    return (
        <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
            <iframe
                className="absolute top-1/2 left-1/2 w-[100vw] h-[56.25vw] min-h-full min-w-[177.77vh] -translate-x-1/2 -translate-y-1/2 pointer-events-none object-cover scale-110"
                src={videoUrl}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
                frameBorder="0"
            ></iframe>
            {/* Overlay gelap agar teks tetap terbaca dengan kontras yang baik */}
            <div className="absolute inset-0 bg-gradient-to-r from-desa-900/25 to-slate-900/15 z-10"></div>
        </div>
    );
}