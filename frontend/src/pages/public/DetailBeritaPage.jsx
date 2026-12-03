import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import PublicNav from '../../components/PublicNav'
import PublicFooter from '../../components/PublicFooter'
import api from '../../lib/api'
import { ArrowLeft, Calendar, User } from 'lucide-react'

export default function DetailBeritaPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [berita, setBerita] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await api.get(`/berita/${id}`)
        setBerita(data)
        const rel = await api.get(`/berita?status=published&kategori=${data.kategori}&limit=3`)
        setRelated(rel.data.data.filter(r => r.id !== Number(id)))
      } catch (e) {
        if (e.response?.status === 404) navigate('/berita')
      } finally {
        setLoading(false)
      }
    }
    load()
    window.scrollTo(0, 0)
  }, [id])

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Memuat...</div>
  if (!berita) return null

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNav />
      <div className="max-w-6xl mx-auto px-5 py-6 flex gap-8">

        {/* ── KONTEN UTAMA ──────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
            <Link to="/" className="hover:text-desa-700">Beranda</Link>
            <span>/</span>
            <Link to="/berita" className="hover:text-desa-700">Berita</Link>
            <span>/</span>
            <span className="text-slate-600 truncate">{berita.judul}</span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-6">
            <div className="h-64 bg-gradient-to-br from-slate-100 to-slate-300 flex items-center justify-center overflow-hidden">
              {berita.thumbnail?.startsWith('berita-') ? (
                <img src={`https://sisdesa.alwaysdata.net/uploads/${berita.thumbnail}`} alt={berita.judul} className="w-full h-full object-cover" />
              ) : (
                <span className="text-8xl">{berita.thumbnail || '📰'}</span>
              )}
            </div>

            <div className="p-6">
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <span className="bg-desa-100 text-desa-700 text-xs font-bold px-3 py-1 rounded-full">{berita.kategori}</span>
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Calendar size={12} /> {new Date(berita.tanggal).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })}
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <User size={12} /> {berita.penulis}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 leading-tight mb-5">{berita.judul}</h1>
              <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed text-sm"
                   dangerouslySetInnerHTML={{ __html: berita.isi }} 
              />
            </div>
          </div>
          
          <button onClick={() => navigate(-1)} className="mt-5 flex items-center gap-2 text-sm text-desa-700 font-semibold hover:underline">
            <ArrowLeft size={15} /> Kembali ke Daftar Berita
          </button>
        </div>

        {/* ── SIDEBAR ───────────────────────────────────────────────────── */}
        <div className="w-72 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sticky top-16">
            <p className="text-sm font-bold text-slate-900 mb-3">Berita Terkait</p>
            {related.length === 0 ? (
              <p className="text-xs text-slate-400">Tidak ada berita terkait</p>
            ) : (
              <div className="space-y-3">
                {related.map((r) => (
                  <Link key={r.id} to={`/berita/${r.id}`} className="flex gap-3 group hover:bg-slate-50 rounded-xl p-2 -m-2 transition">
                    <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-xl flex-shrink-0 overflow-hidden">
                      {r.thumbnail?.startsWith('berita-') ? <img src={`https://sisdesa.alwaysdata.net/uploads/${r.thumbnail}`} className="w-full h-full object-cover" /> : (r.thumbnail || '📰')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 line-clamp-2 group-hover:text-desa-700 transition leading-snug">{r.judul}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
      <PublicFooter />
    </div>
  )
}