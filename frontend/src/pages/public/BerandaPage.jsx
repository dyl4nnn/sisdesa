import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import PublicNav from '../../components/PublicNav'
import PublicFooter from '../../components/PublicFooter'
import api from '../../lib/api'
import axios from 'axios'
// 🌟 PERBAIKAN: Menghapus ikon Info karena jam operasional dilepas
import { Megaphone, MapPin, Calendar } from 'lucide-react'

const THUMB_GRAD = ['from-desa-50 to-desa-100', 'from-desa-100 to-desa-50', 'from-desa-50 to-desa-100', 'from-desa-100 to-desa-50']
const THUMB_EMOJI = { 'Pemerintahan':'🌿','Infrastruktur':'🏗','Kesehatan':'🏥','Kegiatan':'🎉','Pengumuman':'📢','Budaya':'🌺','Pendidikan':'🎓' }
const WISATA_EMOJI = { 'Alam & Bahari':'🌊','Agrowisata':'🌿','Budaya & Sejarah':'🏺','Petualangan':'🏔','Rekreasi':'🌺','Kuliner':'🍽' }
const WISATA_GRAD  = { 'Alam & Bahari':'from-blue-50 to-blue-100','Agrowisata':'from-green-50 to-green-100','Budaya & Sejarah':'from-amber-50 to-amber-100','Petualangan':'from-slate-50 to-slate-100','Rekreasi':'from-purple-50 to-purple-100','Kuliner':'from-orange-50 to-orange-100' }

export default function BerandaPage() {
  const [berita, setBerita] = useState([])
  const [wisata, setWisata] = useState([])
  const [stats,  setStats]  = useState({ penduduk: '—', wisata: '—', berita: '—' })
  
  const [pengumuman, setPengumuman] = useState([])
  const [urlPeta, setUrlPeta] = useState('')
  const [loadingPeta, setLoadingPeta] = useState(true)

  const getBadgeStyle = (kategori) => {
    switch (kategori) {
      case 'Penting': return 'bg-red-100 text-red-700 border-red-200'
      case 'Agenda': return 'bg-blue-100 text-blue-700 border-blue-200'
      default: return 'bg-amber-100 text-amber-700 border-amber-200'
    }
  }

  useEffect(() => {
    const load = async () => {
      try {
        const [resStats, resBerita, resWisata, resPengumuman] = await Promise.all([
          api.get('/public/statistik'), 
          api.get('/berita?limit=4&status=published'),
          api.get('/wisata?limit=3&status=aktif'),
          api.get('/public/pengumuman').catch(() => ({ data: [] }))
        ]);

        setStats(resStats.data); 
        setBerita(resBerita.data.data);
        
        const dataWisata = resWisata.data.data || resWisata.data;
        setWisata(dataWisata.slice(0, 3));
        setPengumuman(resPengumuman.data || []);

      } catch (e) {
        console.error("Gagal mengambil data dari server:", e);
      }
    };
    
    const timestamp = new Date().getTime();
    axios.get(`https://sisdesa.alwaysdata.net/api/profil/video?t=${timestamp}`)
      .then((response) => {
        if (response.data) {
          setUrlPeta(response.data.url_peta || '')
        }
      })
      .catch((err) => console.error("Gagal memuat koordinat peta:", err))
      .finally(() => setLoadingPeta(false));

    load();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50/40">
      <PublicNav />

      {/* Hero Banner dengan Video MP4 Lokal Native HTML5 */}
      <div className="relative overflow-hidden bg-gradient-to-br from-desa-800 via-desa-700 to-desa-600 px-5 py-20 min-h-[55vh] flex items-center shadow-inner">
        <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="absolute top-1/2 left-1/2 min-w-full min-h-full w-auto h-auto -translate-x-1/2 -translate-y-1/2 object-cover scale-105"
          >
            <source src="https://sisdesa.alwaysdata.net/uploads/hero-desa.mp4" type="video/mp4" />
            Browser Anda tidak mendukung tag video.
          </video>
          <div className="absolute inset-0 bg-desa-950/45 backdrop-blur-[0.5px] z-10"></div>
        </div>

        {/* Konten Teks Hero */}
        <div className="relative z-20 max-w-6xl mx-auto w-full text-white">
          <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full inline-block mb-4 backdrop-blur-sm font-medium">
            🌿 Kabupaten Minahasa, Sulawesi Utara
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight tracking-tight drop-shadow-sm">
            Selamat Datang di<br />Desa Kalasey Satu
          </h1>
          <p className="text-white/90 text-sm md:text-base mb-6 leading-relaxed max-w-lg drop-shadow-sm">
            Portal informasi dan pelayanan publik desa yang modern, transparan, dan mudah diakses oleh seluruh warga.
          </p>
          <div className="flex gap-3">
            <Link to="/berita" className="bg-white text-desa-700 px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-desa-50 transition shadow-sm">
              📰 Lihat Berita
            </Link>
            <Link to="/layanan" className="bg-white/10 text-white border border-white/30 px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/20 transition backdrop-blur-sm">
              💬 Layanan Warga
            </Link>
          </div>
        </div>
      </div>

      {/* Angka Statistik */}
      <div className="border-b border-slate-200 bg-white shadow-sm">
        <div className="max-w-6xl mx-auto grid grid-cols-4">
          {[
            ['👥', stats.penduduk, 'Jiwa Penduduk'], 
            ['🏠', stats.kk, 'Kepala Keluarga'], 
            ['📍', stats.wisata, 'Tempat Wisata'], 
            ['📰', stats.berita, 'Berita Terbaru']
          ].map(([e,n,l]) => (
              <div key={l} className="text-center py-5 border-r border-slate-100 last:border-r-0">
                <p className="text-2xl font-bold text-desa-700">{n}</p>
                <p className="text-xs font-medium text-slate-400 mt-1">{l}</p>
              </div>
          ))}
        </div>
      </div>

      {/* Papan Pengumuman Resmi (Dioptimalkan Menjadi Melebar Penuh) */}
      <div className="max-w-6xl mx-auto px-5 py-10 border-b border-slate-150">
        {/* 🌟 PERBAIKAN: Mengubah struktur grid cols-3 menjadi w-full agar layout melebar seimbang */}
        <div className="w-full space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Megaphone className="text-desa-600 animate-pulse" size={18} />
            <h2 className="text-lg font-bold text-slate-800">Papan Pengumuman Resmi</h2>
          </div>

          {pengumuman.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-400 text-xs shadow-sm">
              📢 Belum ada pengumuman resmi atau himbauan baru hari ini.
            </div>
          ) : (
            <div className="space-y-4">
              {pengumuman.map((item) => (
                <div key={item.id} className="bg-white border border-slate-150 rounded-2xl p-5 shadow-sm space-y-3 hover:border-slate-200 transition">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getBadgeStyle(item.kategori)}`}>
                      {item.kategori}
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(item.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm md:text-base leading-snug">{item.judul}</h3>
                  <p className="text-xs md:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {item.isi}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bagian Berita Terkini */}
      <div className="max-w-6xl mx-auto px-5 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-slate-800">📰 Berita Terkini</h2>
          <Link to="/berita" className="text-xs text-desa-600 font-semibold hover:text-desa-700 hover:underline">Lihat semua →</Link>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {berita.map((b, i) => (
            <Link key={b.id} to={`/berita/${b.id}`}
              className="border border-slate-150 rounded-2xl overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all group bg-white">
              <div className={`h-32 bg-gradient-to-br ${THUMB_GRAD[i % 4]} flex items-center justify-center overflow-hidden`}>
                {b.thumbnail?.startsWith('berita-') ? (
                  <img 
                    src={`https://sisdesa.alwaysdata.net/uploads/${b.thumbnail}`} 
                    alt={b.judul} 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  <span className="text-4xl">{THUMB_EMOJI[b.kategori] || '📰'}</span>
                )}
              </div>
              <div className="p-3.5">
                <p className="text-[10px] font-bold text-desa-600 uppercase tracking-wide mb-1">{b.kategori}</p>
                <p className="text-sm font-semibold text-slate-800 line-clamp-2 mb-2 group-hover:text-desa-600 transition leading-snug">{b.judul}</p>
                <p className="text-[10px] text-slate-400">
                  {new Date(b.tanggal).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Bagian Destinasi Wisata */}
      <div className="bg-slate-50 border-t border-b border-slate-150">
        <div className="max-w-6xl mx-auto px-5 py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-800">🗺 Destinasi Wisata Populer</h2>
            <Link to="/wisata" className="text-xs text-desa-600 font-semibold hover:text-emerald-700 hover:underline">Lihat semua →</Link>
          </div>
          <div className="grid grid-cols-3 gap-5">
            {wisata.map(w => (
              <Link key={w.id} to={`/wisata/${w.id}`}
                className="bg-white rounded-2xl overflow-hidden border border-slate-150 hover:shadow-md hover:-translate-y-0.5 transition-all group">
                <div className={`h-40 bg-gradient-to-br ${WISATA_GRAD[w.kategori] || 'from-slate-50 to-slate-100'} flex items-center justify-center overflow-hidden`}>
                  {w.foto ? (
                    <img 
                      src={`https://sisdesa.alwaysdata.net/uploads/${w.foto}`} 
                      alt={w.nama} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span className="text-5xl">{WISATA_EMOJI[w.kategori] || '📍'}</span>
                  )}
                </div>
                <div className="p-4">
                  <p className="font-bold text-slate-800 mb-1 group-hover:text-desa-600 transition">{w.nama}</p>
                  <p className="text-xs font-medium text-slate-400 mb-2">{w.kategori}</p>
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>🕐 {w.jam_buka}</span>
                    <span>🎟 {w.harga_tiket}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Kotak Banner CTA Bawah */}
      <div className="max-w-6xl mx-auto px-5 py-10">
        <div className="bg-desa-600 rounded-2xl p-8 flex items-center justify-between shadow-sm">
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Butuh Pelayanan?</h3>
            <p className="text-white/85 text-sm">Konsultasi atau ajukan permohonan surat keterangan secara online</p>
          </div>
          <div className="flex gap-3">
            <Link to="/layanan" className="bg-white text-desa-600 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-desa-50 transition shadow-sm">
              Mulai Sekarang
            </Link>
            <Link to="/anggaran" className="bg-white/15 text-white border border-white/20 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-white/25 transition backdrop-blur-sm">
              Lihat Anggaran
            </Link>
          </div>
        </div>
      </div>

      {/* Peta Wilayah Desa Geografis Interaktif */}
      <div className="max-w-6xl mx-auto px-5 pb-10">
        <div className="flex items-center gap-2 mb-6">
          <MapPin className="text-desa-600" size={18} />
          <h2 className="text-lg font-bold text-slate-800">Peta Lokasi & Geografis Desa</h2>
        </div>
        <div className="w-full h-80 rounded-2xl overflow-hidden border border-slate-150 bg-white shadow-sm relative">
          {loadingPeta ? (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400 animate-pulse">
              🔄 Menyelaraskan koordinat peta wilayah...
            </div>
          ) : urlPeta ? (
            <iframe
              src={urlPeta}
              className="w-full h-full border-0 animate-fade-in"
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Lokasi Kantor Desa Kalasey Satu"
            ></iframe>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
              🗺️ Peta wilayah belum dikonfigurasi oleh Administrator di panel profil.
            </div>
          )}
        </div>
      </div>

      <PublicFooter />
    </div>
  )
}