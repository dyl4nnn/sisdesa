import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import PublicNav from '../../components/PublicNav'
import PublicFooter from '../../components/PublicFooter'
import api from '../../lib/api'
import { Search, X } from 'lucide-react'

const KATEGORI = ['Pemerintahan','Infrastruktur','Kesehatan','Kegiatan','Pengumuman','Budaya','Pendidikan']
const THUMB = { 'Pemerintahan':'🌿','Infrastruktur':'🏗','Kesehatan':'🏥','Kegiatan':'🎉','Pengumuman':'📢','Budaya':'🌺','Pendidikan':'🎓' }
const GRAD  = ['from-green-100 to-green-300','from-blue-100 to-blue-300','from-amber-100 to-amber-300','from-purple-100 to-purple-300','from-red-100 to-red-300','from-pink-100 to-pink-300']

export default function ListBeritaPage() {
  const [rows, setRows]     = useState([])
  const [total, setTotal]   = useState(0)
  const [page, setPage]     = useState(1)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [kategori, setKategori] = useState('')
  const LIMIT = 9

  const fetchData = async (pg = 1) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: pg, limit: LIMIT, status: 'published',
        ...(search   && { search }),
        ...(kategori && { kategori }),
      })
      const { data } = await api.get(`/berita?${params}`)
      setRows(pg === 1 ? data.data : prev => [...prev, ...data.data])
      setTotal(data.total)
      setPage(pg)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchData(1) }, [search, kategori])

  const hasMore = rows.length < total

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNav />

      {/* Hero mini */}
      <div className="bg-gradient-to-r from-desa-900 to-desa-700 px-5 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-white mb-1">Berita Desa</h1>
          <p className="text-white/60 text-sm">Informasi terbaru seputar Desa Kalasey Satu</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 py-6">
        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-4 py-2.5 bg-white flex-1 focus-within:border-desa-400 focus-within:ring-2 focus-within:ring-desa-100 transition">
            <Search size={15} className="text-slate-400 flex-shrink-0" />
            <input type="text" placeholder="Cari judul berita..." className="flex-1 text-sm outline-none placeholder-slate-400"
              value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button onClick={() => setSearch('')}><X size={13} className="text-slate-400" /></button>}
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setKategori('')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition
                ${kategori === '' ? 'bg-desa-700 text-white border-desa-700' : 'bg-white text-slate-600 border-slate-200 hover:border-desa-300'}`}>
              Semua
            </button>
            {KATEGORI.map(k => (
              <button key={k} onClick={() => setKategori(k === kategori ? '' : k)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition
                  ${kategori === k ? 'bg-desa-700 text-white border-desa-700' : 'bg-white text-slate-600 border-slate-200 hover:border-desa-300'}`}>
                {k}
              </button>
            ))}
          </div>
        </div>

        {/* Grid berita */}
        {loading && rows.length === 0 ? (
          <div className="grid grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                <div className="h-36 bg-slate-200" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-slate-200 rounded w-1/3" />
                  <div className="h-4 bg-slate-200 rounded w-full" />
                  <div className="h-4 bg-slate-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p className="text-5xl mb-3">📰</p>
            <p className="text-lg font-semibold">Belum ada berita</p>
            {(search || kategori) && (
              <button onClick={() => { setSearch(''); setKategori('') }} className="mt-3 text-sm text-desa-700 font-semibold hover:underline">
                Hapus filter
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-5">
              {rows.map((b, i) => (
                <Link key={b.id} to={`/berita/${b.id}`}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-lg hover:-translate-y-0.5 transition-all group">
                  {/* Ganti bagian thumbnail di dalam map */}
<div className="w-full h-48 bg-slate-100 rounded-2xl overflow-hidden mb-3 flex items-center justify-center">
  {b.thumbnail?.startsWith('berita-') ? (
    <img 
      src={`https://sisdesa.alwaysdata.net/uploads/${b.thumbnail}`} 
      alt={b.judul} 
      className="w-full h-full object-cover" 
    />
  ) : (
    <span className="text-6xl">{b.thumbnail || '📰'}</span>
  )}
</div>
                  <div className="p-4">
                    <span className="text-[10px] font-bold text-desa-700 uppercase tracking-wide">{b.kategori}</span>
                    <h3 className="font-bold text-slate-900 text-sm mt-1 mb-2 line-clamp-2 leading-snug group-hover:text-desa-700 transition-colors">
                      {b.judul}
                    </h3>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{b.penulis}</span>
                      <span>{new Date(b.tanggal).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' })}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Load more */}
            {hasMore && (
              <div className="text-center mt-8">
                <button onClick={() => fetchData(page + 1)} disabled={loading}
                  className="px-8 py-3 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-desa-50 hover:border-desa-300 hover:text-desa-700 transition disabled:opacity-50">
                  {loading ? 'Memuat...' : `Muat lebih banyak (${total - rows.length} lagi)`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <PublicFooter />
    </div>
  )
}
