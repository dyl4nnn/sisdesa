import { useState, useEffect } from 'react'
import PublicNav from '../../components/PublicNav'
import PublicFooter from '../../components/PublicFooter'
import axios from 'axios'
import { Video, Info, Eye, Target, Map } from 'lucide-react'

export default function ProfilPage() {
  const [profil, setProfil] = useState(null)
  const [loading, setLoading] = useState(true)
  const [videoUrl, setVideoUrl] = useState('')
  const [videoLoaded, setVideoLoaded] = useState(false)

  // Fungsi pembantu mengambil ID Video dari database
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
    setLoading(true)
    const startTime = Date.now()
    const timestamp = new Date().getTime()
    
    // Mengambil data lengkap profil dari backend index.js yang baru
    axios.get(`https://sisdesa.alwaysdata.net/api/profil/video?t=${timestamp}`)
      .then((res) => {
        const elapsedTime = Date.now() - startTime
        const remainingTime = Math.max(0, 500 - elapsedTime)
        
        setTimeout(() => {
          let dataMentah = res.data;
          if (dataMentah && dataMentah.data) dataMentah = dataMentah.data;
          const dataFinal = Array.isArray(dataMentah) ? dataMentah[0] : dataMentah;
          
          setProfil(dataFinal);

          // PANDUAN CONSOLE: Mengintip kiriman dari database
          console.log("👉 DATA YANG DITERIMA HALAMAN PUBLIK:", dataFinal);

          // Memproses tautan video dinamis
          const rawUrl = dataFinal?.url_embed || dataFinal?.video_url || dataFinal?.video;
          if (rawUrl) {
            const videoId = extractVideoId(rawUrl);
            if (videoId) {
              setVideoUrl(`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=1`);
            }
          }

          setLoading(false);
        }, remainingTime)
      })
      .catch((err) => {
        console.error("Gagal memuat profil desa publik:", err)
        setLoading(false)
      })
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navigasi Utama */}
      <PublicNav />

      {/* Banner Judul Publik */}
      <div className="bg-gradient-to-br from-desa-800 via-desa-700 to-desa-600 px-5 py-12 text-white shadow-inner">
        <div className="max-w-4xl mx-auto">
          <span className="bg-white/20 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide backdrop-blur-sm">
            Informasi Publik
          </span>
          <h1 className="text-2xl md:text-3xl font-bold mt-3 mb-2 tracking-tight">
            Profil &amp; Selayang Pandang Desa Kalasey Satu
          </h1>
          <p className="text-white/85 text-xs md:text-sm max-w-2xl leading-relaxed">
            Mengenal lebih dekat sejarah, visi misi, serta potensi wilayah Desa Kalasey Satu, Kecamatan Mandolang, Kabupaten Minahasa.
          </p>
        </div>
      </div>

      {/* Konten Utama (Anti-Kedip) */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-5 py-8 space-y-8">
        
        {/* KARTU 1: PLAYER VIDEO DOKUMENTER */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
            <Video size={16} className="text-desa-600" />
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Video Dokumenter Desa</h2>
          </div>
          <div className="w-full aspect-video bg-slate-200 relative">
            {loading ? (
              <div className="absolute inset-0 bg-slate-200 animate-pulse flex items-center justify-center text-xs text-slate-400">
                🔄 Menyinkronkan data video...
              </div>
            ) : videoUrl ? (
              <>
                {!videoLoaded && (
                  <div className="absolute inset-0 bg-slate-200 animate-pulse flex items-center justify-center text-xs text-slate-400 z-10">
                    🎬 Memuat pemutar video...
                  </div>
                )}
                <iframe
                  className={`w-full h-full transition-opacity duration-500 ease-in-out ${
                    videoLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                  src={videoUrl}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  onLoad={() => setVideoLoaded(true)}
                ></iframe>
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 text-xs gap-2 bg-slate-100">
                🎥 Video profil belum disematkan oleh Administrator.
              </div>
            )}
          </div>
        </div>

        {/* KARTU 2: NARASI SEJARAH */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Info size={18} className="text-desa-600" />
            <h2 className="text-base font-bold text-slate-900">Sejarah &amp; Asal-usul Desa</h2>
          </div>
          {loading ? (
            <div className="space-y-2.5 animate-pulse py-1">
              <div className="h-3 bg-slate-200 rounded w-full" />
              <div className="h-3 bg-slate-200 rounded w-full" />
              <div className="h-3 bg-slate-200 rounded w-4/5" />
            </div>
          ) : (
            <p className="text-xs md:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {profil?.sejarah || 'Informasi sejarah desa sedang dalam proses penyusunan oleh perangkat dinas Desa Kalasey Satu.'}
            </p>
          )}
        </div>

        {/* GRUP KARTU: VISI & MISI */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* VISI */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-desa-700 font-bold border-b border-slate-100 pb-2">
              <Eye size={16} />
              <h3 className="text-sm uppercase tracking-wider">Visi Desa</h3>
            </div>
            {loading ? (
              <div className="space-y-2 animate-pulse py-1">
                <div className="h-3 bg-slate-200 rounded w-full" />
                <div className="h-3 bg-slate-200 rounded w-5/6" />
              </div>
            ) : (
              <p className="text-xs md:text-sm text-slate-600 italic leading-relaxed">
                {profil?.visi || '"Mewujudkan Desa Kalasey Satu yang Maju, Mandiri, Sejahtera, dan Berbudaya."'}
              </p>
            )}
          </div>

          {/* MISI */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-desa-700 font-bold border-b border-slate-100 pb-2">
              <Target size={16} />
              <h3 className="text-sm uppercase tracking-wider">Misi Desa</h3>
            </div>
            {loading ? (
              <div className="space-y-2 animate-pulse py-1">
                <div className="h-3 bg-slate-200 rounded w-full" />
                <div className="h-3 bg-slate-200 rounded w-11/12" />
              </div>
            ) : (
              <p className="text-xs md:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {profil?.misi || '1. Meningkatkan kualitas pelayanan publik.\n2. Mendorong transparansi tata kelola anggaran desa.'}
              </p>
            )}
          </div>
        </div>

        {/* 🌟 KARTU 3: PETA GEOGRAFIS DESA INTERAKTIF */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
            <Map size={16} className="text-desa-600" />
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Peta Wilayah Geografis</h2>
          </div>
          <div className="w-full h-80 bg-slate-100 relative">
            {loading ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400 animate-pulse">
                🔄 Menyinkronkan peta lokasi...
              </div>
            ) : profil?.url_peta ? (
              <iframe
                src={profil.url_peta}
                className="w-full h-full border-0"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Peta Desa Kalasey Satu"
              ></iframe>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs gap-1">
                🗺️ Peta Google Maps belum disematkan oleh Administrator.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Footer Utama */}
      <PublicFooter />
    </div>
  )
}