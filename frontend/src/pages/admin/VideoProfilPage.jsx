import { useState, useEffect } from 'react'
import axios from 'axios'
import { Video, BookOpen, Eye, Target, Save, RefreshCw, Map } from 'lucide-react'

export default function VideoProfilPage() {
  const [urlEmbed, setUrlEmbed] = useState('')
  const [sejarah, setSejarah] = useState('')
  const [visi, setVisi] = useState('')
  const [misi, setMisi] = useState('')
  const [urlPeta, setUrlPeta] = useState('')
  
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [pesan, setPesan] = useState({ tipe: '', teks: '' })

  // Memuat data lama dari database saat komponen dipasang
  useEffect(() => {
    setFetching(true)
    axios.get('https://sisdesa.alwaysdata.net/api/profil/video')
      .then((res) => {
        if (res.data) {
          setUrlEmbed(res.data.url_embed || '')
          setSejarah(res.data.sejarah || '')
          setVisi(res.data.visi || '')
          setMisi(res.data.misi || '')
          setUrlPeta(res.data.url_peta || '')
        }
      })
      .catch((err) => console.error('Gagal mengambil data profil:', err))
      .finally(() => setFetching(false))
  }, [])

  // Fungsi pengiriman data ke backend
  const handleSubmit = async (e) => {
    if (e) e.preventDefault()
    
    console.log("Tombol ditekan, mulai mengirim data...");
    setLoading(true)
    setPesan({ tipe: '', teks: '' })

    try {
      // 🌟 PERBAIKAN: url_peta sekarang resmi ikut dikirim ke backend saat disimpan
      const response = await axios.put('https://sisdesa.alwaysdata.net/api/profil/video', {
        url_embed: urlEmbed,
        sejarah: sejarah,
        visi: visi,
        misi: misi,
        url_peta: urlPeta 
      })
      
      alert("Sistem: Data Profil Desa Berhasil Diperbarui!");
      setPesan({ tipe: 'sukses', teks: response.data.message || 'Data berhasil disimpan!' })
      setTimeout(() => setPesan({ tipe: '', teks: '' }), 4000)
    } catch (error) {
      console.error("Detail Error saat PUT:", error)
      alert("Sistem: Gagal menyimpan data. Periksa terminal backend Anda.");
      setPesan({ tipe: 'error', teks: '❌ Gagal memperbarui data ke database.' })
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-2 text-slate-500 text-sm font-medium">
          <RefreshCw className="animate-spin mx-auto text-desa-600 mb-2" size={24} />
          <span>Mengambil data profil desa...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
      
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Kelola Profil Desa</h1>
          <p className="text-xs text-slate-500">Perbarui informasi video dokumenter, peta wilayah, narasi sejarah, serta visi &amp; misi Desa Kalasey Satu</p>
        </div>
      </div>

      {/* Tampilan Kotak Informasi Sukses/Gagal */}
      {pesan.teks && (
        <div className={`mb-6 p-4 rounded-xl border text-xs font-bold shadow-sm ${
          pesan.tipe === 'sukses' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
            : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          {pesan.teks}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
        
        {/* INPUT 1: LINK EMBED VIDEO */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2 border-slate-100">
            <Video size={16} className="text-desa-600" />
            <span>Link Embed Video Dokumenter (YouTube)</span>
          </div>
          <div>
            <input 
              type="text"
              value={urlEmbed}
              onChange={(e) => setUrlEmbed(e.target.value)}
              placeholder="Masukkan url video atau kode embed youtube..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:border-desa-500 focus:bg-white transition"
            />
          </div>
        </div>

        {/* 🛠️ INPUT NEW 2: LINK EMBED GOOGLE MAPS */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2 border-slate-100">
            <Map size={16} className="text-desa-600" />
            <span>Link Embed Peta Wilayah (Google Maps)</span>
          </div>
          <div>
            <input 
              type="text"
              value={urlPeta}
              onChange={(e) => setUrlPeta(e.target.value)}
              placeholder="Contoh: https://www.google.com/maps/embed?pb=..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:border-desa-500 focus:bg-white transition"
            />
            <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
              * Cara ambil link: Buka Google Maps &gt; Cari Desa Kalasey Satu &gt; Klik Bagikan &gt; Pilih Sematkan Peta &gt; Salin teks tautan yang berada di dalam kode <code className="bg-slate-100 px-1 py-0.5 rounded text-red-500">src="..."</code> saja.
            </p>
          </div>
        </div>

        {/* INPUT 3: SEJARAH DESA */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2 border-slate-100">
            <BookOpen size={16} className="text-desa-600" />
            <span>Sejarah &amp; Asal-usul Desa</span>
          </div>
          <div>
            <textarea 
              rows="8"
              value={sejarah}
              onChange={(e) => setSejarah(e.target.value)}
              placeholder="Tuliskan cerita sejarah lengkap desa..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 focus:outline-none focus:border-desa-500 focus:bg-white transition leading-relaxed"
            />
          </div>
        </div>

        {/* INPUT 4 & 5: VISI MISI GRUP */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2 border-slate-100">
              <Eye size={16} className="text-desa-600" />
              <span>Visi Desa</span>
            </div>
            <textarea 
              rows="6"
              value={visi}
              onChange={(e) => setVisi(e.target.value)}
              placeholder="Tuliskan visi utama desa..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 focus:outline-none focus:border-desa-500 focus:bg-white transition leading-relaxed"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm border-b pb-2 border-slate-100">
              <Target size={16} className="text-desa-600" />
              <span>Misi Desa</span>
            </div>
            <textarea 
              rows="6"
              value={misi}
              onChange={(e) => setMisi(e.target.value)}
              placeholder="Tuliskan butir-butir misi desa..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 focus:outline-none focus:border-desa-500 focus:bg-white transition leading-relaxed"
            />
          </div>

        </div>

        {/* AREA TOMBOL SIMPAN */}
        <div className="flex justify-end pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={handleSubmit}
            className="bg-desa-600 hover:bg-desa-700 disabled:bg-slate-300 text-white font-bold text-xs px-6 py-3 rounded-xl flex items-center gap-2 transition shadow-sm cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>Sedang Menyimpan...</span>
              </>
            ) : (
              <>
                <Save size={14} />
                <span>Simpan Perubahan Profil</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  )
}