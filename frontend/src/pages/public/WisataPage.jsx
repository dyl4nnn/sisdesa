import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import PublicNav from '../../components/PublicNav'
import PublicFooter from '../../components/PublicFooter'
import api from '../../lib/api'
import { ArrowLeft, Clock, Ticket, Car, MapPin, Star } from 'lucide-react'

const EMOJI_MAP = { 'Alam & Bahari':'🌊','Agrowisata':'🌿','Budaya & Sejarah':'🏺','Petualangan':'🏔','Rekreasi':'🌺','Kuliner':'🍽' }
const GRAD_MAP  = { 'Alam & Bahari':'from-blue-100 to-blue-300','Agrowisata':'from-green-100 to-green-300','Budaya & Sejarah':'from-amber-100 to-amber-300','Petualangan':'from-slate-100 to-slate-300','Rekreasi':'from-purple-100 to-purple-300','Kuliner':'from-orange-100 to-orange-300' }
const KATEGORI  = ['Alam & Bahari','Agrowisata','Budaya & Sejarah','Petualangan','Rekreasi','Kuliner']

// ── LIST WISATA ───────────────────────────────────────────────────────────────
export function ListWisataPage() {
  const [rows, setRows]     = useState([])
  const [loading, setLoading] = useState(false)
  const [kategori, setKategori] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams({ status: 'aktif', ...(kategori && { kategori }) })
        const { data } = await api.get(`/wisata?${params}`)
        setRows(data)
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [kategori])

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNav />

      {/* Hero */}
      <div className="bg-gradient-to-r from-desa-900 to-desa-700 px-5 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-white mb-1">🗺 Wisata Desa Kalasey Satu</h1>
          <p className="text-white/60 text-sm">Jelajahi keindahan alam dan budaya desa kami</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 py-6">
        {/* Filter kategori */}
        <div className="flex gap-2 flex-wrap mb-6">
          <button onClick={() => setKategori('')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition
              ${kategori === '' ? 'bg-desa-700 text-white border-desa-700' : 'bg-white text-slate-600 border-slate-200 hover:border-desa-300'}`}>
            Semua
          </button>
          {KATEGORI.map(k => (
            <button key={k} onClick={() => setKategori(k === kategori ? '' : k)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition
                ${kategori === k ? 'bg-desa-700 text-white border-desa-700' : 'bg-white text-slate-600 border-slate-200 hover:border-desa-300'}`}>
              {EMOJI_MAP[k]} {k}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                <div className="h-40 bg-slate-200" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-2/3" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p className="text-5xl mb-3">🗺</p>
            <p className="text-lg font-semibold">Belum ada destinasi wisata</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-5">
            {rows.map((w) => {
              const emoji = EMOJI_MAP[w.kategori] || '📍'
              const grad  = GRAD_MAP[w.kategori]  || 'from-slate-100 to-slate-300'
              const fas   = Array.isArray(w.fasilitas) ? w.fasilitas : JSON.parse(w.fasilitas || '[]')
              return (
                <Link key={w.id} to={`/wisata/${w.id}`}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-lg hover:-translate-y-0.5 transition-all group">
                 <div className={`h-40 bg-gradient-to-br ${grad} flex items-center justify-center text-6xl overflow-hidden`}>
  {w.foto ? (
    <img 
      src={`https://sisdesa.alwaysdata.net/uploads/${w.foto}`} 
      alt={w.nama} 
      className="w-full h-full object-cover" 
    />
  ) : (
    emoji
  )}
</div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm group-hover:text-desa-700 transition-colors">
                          {w.nama}
                        </h3>
                        <span className="text-[10px] font-semibold text-desa-700 bg-desa-50 px-2 py-0.5 rounded-full">
                          {w.kategori}
                        </span>
                      </div>
                      <span className="text-[10px] bg-desa-100 text-desa-700 font-bold px-2 py-0.5 rounded-full flex-shrink-0 ml-2">
                        Buka
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">{w.deskripsi}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1"><Clock size={11}/> {w.jam_buka}</span>
                      <span className="flex items-center gap-1"><Ticket size={11}/> {w.harga_tiket}</span>
                    </div>
                    {fas.length > 0 && (
                      <p className="text-[10px] text-slate-400 mt-2 truncate">
                        {fas.slice(0, 3).join(' · ')}{fas.length > 3 ? ` +${fas.length - 3}` : ''}
                      </p>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
      <PublicFooter />
    </div>
  )
}

// ── DETAIL WISATA ─────────────────────────────────────────────────────────────
export function DetailWisataPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [wisata, setWisata]   = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await api.get(`/wisata/${id}`)
        setWisata(data)
        const rel = await api.get(`/wisata?status=aktif&kategori=${data.kategori}`)
        setRelated(rel.data.filter(r => r.id !== Number(id)).slice(0, 3))
      } catch (e) {
        if (e.response?.status === 404) navigate('/wisata')
      } finally { setLoading(false) }
    }
    load()
    window.scrollTo(0, 0)
  }, [id])

  if (loading) return (
    <div className="min-h-screen bg-slate-50">
      <PublicNav />
      <div className="max-w-4xl mx-auto px-5 py-8 animate-pulse space-y-4">
        <div className="h-52 bg-slate-200 rounded-2xl" />
        <div className="h-6 bg-slate-200 rounded w-1/2" />
        <div className="h-4 bg-slate-200 rounded w-1/3" />
      </div>
    </div>
  )

  if (!wisata) return null

  const emoji = EMOJI_MAP[wisata.kategori] || '📍'
  const grad  = GRAD_MAP[wisata.kategori]  || 'from-slate-100 to-slate-300'
  const fas   = Array.isArray(wisata.fasilitas) ? wisata.fasilitas : JSON.parse(wisata.fasilitas || '[]')
  const mapsUrl = wisata.latitude && wisata.longitude
    ? `https://maps.google.com/?q=${wisata.latitude},${wisata.longitude}`
    : `https://maps.google.com/?q=${encodeURIComponent(wisata.nama + ' Kalasey Minahasa')}`

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNav />
      <div className="max-w-6xl mx-auto px-5 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
          <Link to="/" className="hover:text-desa-700">Beranda</Link>
          <span>/</span>
          <Link to="/wisata" className="hover:text-desa-700">Wisata</Link>
          <span>/</span>
          <span className="text-slate-600">{wisata.nama}</span>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Konten */}
          <div className="col-span-2">
           {/* Hero image */}
            <div className={`h-56 bg-gradient-to-br ${grad} flex items-center justify-center text-8xl rounded-2xl mb-5 overflow-hidden`}>
              {wisata.foto ? (
                <img 
                  src={`https://sisdesa.alwaysdata.net/uploads/${wisata.foto}`} 
                  alt={wisata.nama} 
                  className="w-full h-full object-cover" 
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              ) : (
                emoji
              )}
            </div>

            {/* Judul + badge */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">{wisata.nama}</h1>
                <div className="flex items-center gap-2">
                  <span className="bg-desa-100 text-desa-700 text-xs font-bold px-3 py-1 rounded-full">{wisata.kategori}</span>
                  <span className="bg-desa-700 text-white text-xs font-bold px-3 py-1 rounded-full">● Buka</span>
                </div>
              </div>
            </div>

            {/* Info grid */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                [Clock,  'Jam Buka',    wisata.jam_buka],
                [Ticket, 'Tiket Masuk', wisata.harga_tiket],
                [Car,    'Parkir',      'Tersedia'],
                [MapPin, 'Lokasi',      'Desa Kalasey Satu, Mandolang'],
              ].map(([Icon, label, val]) => (
                <div key={label} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-desa-100 flex items-center justify-center flex-shrink-0">
                    <Icon size={15} className="text-desa-700" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">{label}</p>
                    <p className="text-sm font-semibold text-slate-800">{val}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Deskripsi */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-5">
              <h2 className="font-bold text-slate-900 mb-3">Tentang Wisata</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{wisata.deskripsi}</p>
            </div>

            {/* Fasilitas */}
            {fas.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-5">
                <h2 className="font-bold text-slate-900 mb-3">Fasilitas</h2>
                <div className="flex flex-wrap gap-2">
                  {fas.map(f => (
                    <span key={f} className="bg-desa-50 border border-desa-200 text-desa-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                      ✓ {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Peta */}
            <a href={mapsUrl} target="_blank" rel="noreferrer"
              className="flex items-center justify-center gap-3 bg-blue-50 border border-blue-200 rounded-2xl p-4 hover:bg-blue-100 transition group">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-xl">🗺</div>
              <div>
                <p className="font-bold text-blue-800 text-sm group-hover:underline">Buka di Google Maps</p>
                <p className="text-xs text-blue-600">{wisata.nama}, Desa Kalasey Satu, Minahasa</p>
              </div>
            </a>

            <button onClick={() => navigate(-1)} className="mt-5 flex items-center gap-2 text-sm text-desa-700 font-semibold hover:underline">
              <ArrowLeft size={15} /> Kembali ke Daftar Wisata
            </button>
          </div>

          {/* Sidebar wisata lain */}
          <div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sticky top-16">
              <p className="text-sm font-bold text-slate-900 mb-3">Wisata Lainnya</p>
              {related.length === 0
                ? <p className="text-xs text-slate-400">Tidak ada wisata terkait</p>
                : related.map((r) => (
                  <Link key={r.id} to={`/wisata/${r.id}`}
                    className="flex gap-3 mb-3 hover:bg-slate-50 rounded-xl p-2 -m-2 transition group">
                   <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${GRAD_MAP[r.kategori] || 'from-slate-100 to-slate-300'} flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden`}>
  {r.foto ? (
    <img 
      src={`https://sisdesa.alwaysdata.net/uploads/${r.foto}`} 
      alt={r.nama} 
      className="w-full h-full object-cover" 
    />
  ) : (
    EMOJI_MAP[r.kategori] || '📍'
  )}
</div>
                    <div>
                      <p className="text-xs font-semibold text-slate-800 group-hover:text-desa-700 transition line-clamp-2 leading-snug">
                        {r.nama}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">{r.jam_buka}</p>
                    </div>
                  </Link>
                ))}
              <Link to="/wisata" className="block text-center text-xs text-desa-700 font-semibold hover:underline mt-2">
                Lihat semua wisata →
              </Link>
            </div>
          </div>
        </div>
      </div>
      <PublicFooter />
    </div>
  )
}
