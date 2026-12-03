import { useState, useEffect } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import api from '../../lib/api'
import { Users, Newspaper, MapPin, MessageSquare, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
  const [stats, setStats]     = useState({ penduduk:0, berita:0, wisata:0, konsultasi:0 })
  const [berita, setBerita]   = useState([])
  const [pesan, setPesan]     = useState([])
  const [anggaran, setAnggaran] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [p, b, w, k, a] = await Promise.all([
          api.get('/penduduk?limit=1'),
          api.get('/berita?status=all&limit=4'),
          api.get('/wisata?status=all'),
          api.get('/konsultasi?status=pending'),
          api.get('/anggaran'),
        ])
        setStats({
          penduduk:   p.data.total,
          berita:     b.data.total,
          wisata:     w.data.length,
          konsultasi: k.data.length,
        })
        setBerita(b.data.data)
        setPesan(k.data.slice(0, 4))
        setAnggaran(a.data.data?.slice(0, 4) || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  const statCards = [
    { icon: Users,         label: 'Total Penduduk',      value: stats.penduduk.toLocaleString('id'), color: 'bg-desa-100 text-desa-700',   change: '+12 bulan ini' },
    { icon: Newspaper,     label: 'Total Berita',       value: stats.berita,                        color: 'bg-amber-100 text-amber-700', change: '+3 minggu ini' },
    { icon: MapPin,        label: 'Tempat Wisata',       value: stats.wisata,                        color: 'bg-blue-100 text-blue-700',   change: 'destinasi aktif' },
    { icon: MessageSquare, label: 'Konsultasi Pending', value: stats.konsultasi,                    color: 'bg-red-100 text-red-700',     change: 'perlu ditindak', danger: true },
  ]

  return (
    <AdminLayout>
      {/* Topbar (Sekarang Bersih & Rapi Tanpa Tombol Double) */}
      <div className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-base font-bold text-slate-900">Dashboard</h1>
          <p className="text-xs text-slate-500">Selamat datang kembali, Admin</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-4 mb-5">
          {statCards.map(({ icon: Icon, label, value, color, change, danger }) => (
            <div key={label} className="card p-4">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                <Icon size={18} />
              </div>
              <p className="text-2xl font-bold text-slate-900 leading-none">{loading ? '...' : value}</p>
              <p className="text-xs text-slate-500 mt-1">{label}</p>
              <p className={`text-[11px] mt-2 flex items-center gap-1 ${danger ? 'text-red-500' : 'text-desa-700'}`}>
                <TrendingUp size={11} /> {change}
              </p>
            </div>
          ))}
        </div>

        {/* Widgets row */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* Berita */}
          <div className="card">
            <div className="card-header">
              <span className="text-sm font-semibold text-slate-900">Berita Terbaru</span>
              <span className="text-xs text-desa-700 cursor-pointer">Lihat semua →</span>
            </div>
            <div>
              {loading ? <p className="p-4 text-sm text-slate-400">Memuat...</p> :
                berita.map((b) => (
                  <div key={b.id} className="flex items-center gap-3 px-4 py-3 border-b border-slate-50 last:border-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-base flex-shrink-0">📰</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">{b.judul}</p>
                      <p className="text-[10px] text-slate-400">{b.penulis} · {new Date(b.tanggal).toLocaleDateString('id-ID')}</p>
                    </div>
                    <span className={b.status === 'published' ? 'badge-green' : 'badge-yellow'}>
                      {b.status === 'published' ? 'Publik' : 'Draft'}
                    </span>
                  </div>
                ))
              }
            </div>
          </div>

          {/* Konsultasi */}
          <div className="card">
            <div className="card-header">
              <span className="text-sm font-semibold text-slate-900">Konsultasi Masuk</span>
              <span className="text-xs text-desa-700 cursor-pointer">Balas semua →</span>
            </div>
            <div>
              {loading ? <p className="p-4 text-sm text-slate-400">Memuat...</p> :
                pesan.length === 0
                  ? <p className="p-4 text-sm text-slate-400">Tidak ada pesan pending</p>
                  : pesan.map((k) => (
                    <div key={k.id} className="flex items-center gap-3 px-4 py-3 border-b border-slate-50 last:border-0">
                      <div className="w-7 h-7 rounded-full bg-desa-100 flex items-center justify-center text-[10px] font-bold text-desa-800 flex-shrink-0">
                        {k.nama?.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-800">{k.nama}</p>
                        <p className="text-[10px] text-slate-400 truncate">{k.pesan}</p>
                      </div>
                      <span className="badge-yellow">Pending</span>
                    </div>
                  ))
              }
            </div>
          </div>
        </div>

        {/* Anggaran */}
        <div className="card">
          <div className="card-header">
            <span className="text-sm font-semibold text-slate-900">Realisasi Anggaran 2025</span>
            <span className="text-xs text-desa-700 cursor-pointer">Detail →</span>
          </div>
          <div className="card-body space-y-3">
            {loading ? <p className="text-sm text-slate-400">Memuat...</p> :
              anggaran.map((a) => {
                const pct = a.pagu > 0 ? Math.round((a.realisasi / a.pagu) * 100) : 0
                return (
                  <div key={a.id}>
                    <div className="flex justify-between mb-1">
                      <span className="text-xs text-slate-700">{a.bidang}</span>
                      <span className="text-xs text-slate-500">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-desa-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })
            }
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}