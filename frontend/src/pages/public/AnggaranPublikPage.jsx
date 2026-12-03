import { useState, useEffect } from 'react'
import PublicNav from '../../components/PublicNav'
import PublicFooter from '../../components/PublicFooter'
import api from '../../lib/api'
import { Download, TrendingUp, Coins, Wallet, BarChart3, ChevronDown } from 'lucide-react'

const fmt = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

const fmtShort = (n) => {
  if (n >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toFixed(1)} M`
  if (n >= 1_000_000)     return `Rp ${(n / 1_000_000).toFixed(0)} Jt`
  return fmt(n)
}

const PCT_COLOR = (p) => {
  if (p >= 75) return '#22c55e'
  if (p >= 50) return '#3b82f6'
  if (p >= 25) return '#f59e0b'
  return '#ef4444'
}

const TAHUN_LIST = [2025, 2024, 2023, 2022]

export default function AnggaranPublikPage() {
  const [data, setData]       = useState([])
  const [summary, setSummary] = useState({ total_pagu: 0, total_realisasi: 0 })
  const [loading, setLoading] = useState(false)
  const [tahun, setTahun]     = useState(new Date().getFullYear())

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data: res } = await api.get(`/anggaran?tahun=${tahun}`)
        setData(res.data || [])
        setSummary({ total_pagu: res.total_pagu || 0, total_realisasi: res.total_realisasi || 0 })
      } catch (e) { console.error(e) }
      finally { setLoading(false) }
    }
    load()
  }, [tahun])

  const totalPct  = summary.total_pagu > 0 ? Math.round((summary.total_realisasi / summary.total_pagu) * 100) : 0
  const totalSisa = summary.total_pagu - summary.total_realisasi

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNav />

      {/* Hero */}
      <div className="bg-gradient-to-r from-desa-900 to-desa-700 px-5 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-white mb-1">💰 Transparansi Anggaran</h1>
          <p className="text-white/60 text-sm">Informasi penggunaan dana desa secara terbuka untuk publik</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 py-6">

        {/* Pilih tahun + unduh */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-slate-700">Tahun Anggaran:</span>
            <div className="relative">
              <select
                value={tahun}
                onChange={e => setTahun(Number(e.target.value))}
                className="appearance-none bg-white border border-slate-200 rounded-xl pl-4 pr-8 py-2 text-sm font-bold text-slate-800 focus:outline-none focus:border-desa-500 cursor-pointer shadow-sm"
              >
                {TAHUN_LIST.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
          >
            <Download size={14} /> Unduh / Cetak
          </button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            [Coins,     'Total APBDes',   fmtShort(summary.total_pagu),       'bg-desa-100 text-desa-700',   `${data.length} bidang kegiatan`],
            [TrendingUp,'Terealisasi',    fmtShort(summary.total_realisasi),  'bg-blue-100 text-blue-700',   `${totalPct}% dari total pagu`],
            [Wallet,    'Sisa Anggaran',  fmtShort(totalSisa > 0 ? totalSisa : 0), 'bg-amber-100 text-amber-700', 'belum terpakai'],
            [BarChart3, 'Progres Global', `${totalPct}%`,                     totalPct >= 50 ? 'bg-desa-100 text-desa-700' : 'bg-red-100 text-red-700', totalPct >= 50 ? 'berjalan baik' : 'perlu perhatian'],
          ].map(([Icon, label, val, color, sub]) => (
            <div key={label} className="bg-white border border-slate-200 rounded-2xl p-4">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                <Icon size={18} />
              </div>
              <p className="text-xl font-bold text-slate-900">{loading ? '...' : val}</p>
              <p className="text-xs text-slate-500 mt-0.5">{label}</p>
              <p className="text-[11px] text-slate-400 mt-1">{sub}</p>
            </div>
          ))}
        </div>

        {/* Progress bar per bidang */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-6">
          <h2 className="font-bold text-slate-900 mb-4">Realisasi per Bidang — {tahun}</h2>
          {loading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex justify-between mb-1.5">
                    <div className="h-3 bg-slate-200 rounded w-40" />
                    <div className="h-3 bg-slate-200 rounded w-16" />
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : data.length === 0 ? (
            <p className="text-center text-slate-400 py-8">Tidak ada data anggaran untuk tahun {tahun}</p>
          ) : (
            <div className="space-y-4">
              {data.map((row) => {
                const pct   = row.pagu > 0 ? Math.round((row.realisasi / row.pagu) * 100) : 0
                const color = PCT_COLOR(pct)
                return (
                  <div key={row.id}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-semibold text-slate-800">{row.bidang}</span>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>Pagu: <strong className="text-slate-700">{fmtShort(row.pagu)}</strong></span>
                        <span>Realisasi: <strong style={{ color }}>{fmtShort(row.realisasi)}</strong></span>
                        <span className="font-bold text-sm" style={{ color }}>{pct}%</span>
                      </div>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${Math.min(pct, 100)}%`, background: color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Tabel rincian */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-900">Rincian APBDes {tahun}</h2>
          </div>
          <div className="overflow-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {['No','Bidang / Kegiatan','Pagu (Rp)','Realisasi (Rp)','Sisa (Rp)','%','Status'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-10 text-slate-400">Memuat...</td></tr>
                ) : data.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-slate-400">Tidak ada data</td></tr>
                ) : (
                  <>
                    {data.map((row, i) => {
                      const pct   = row.pagu > 0 ? Math.round((row.realisasi / row.pagu) * 100) : 0
                      const color = PCT_COLOR(pct)
                      const sisa  = row.pagu - row.realisasi
                      const [badgeColor, badgeLabel] =
                        pct >= 75 ? ['bg-desa-100 text-desa-700','Baik'] :
                        pct >= 50 ? ['bg-blue-100 text-blue-700','Sedang'] :
                        pct >= 25 ? ['bg-amber-100 text-amber-700','Rendah'] :
                                    ['bg-red-100 text-red-700','Kritis']
                      return (
                        <tr key={row.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-3 text-slate-400 text-xs">{i + 1}</td>
                          <td className="px-4 py-3 font-semibold text-slate-800">{row.bidang}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-600">{fmt(row.pagu)}</td>
                          <td className="px-4 py-3 font-mono text-xs font-semibold" style={{ color }}>{fmt(row.realisasi)}</td>
                          <td className="px-4 py-3 font-mono text-xs text-amber-600">{fmt(sisa > 0 ? sisa : 0)}</td>
                          <td className="px-4 py-3 font-bold text-sm" style={{ color }}>{pct}%</td>
                          <td className="px-4 py-3">
                            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${badgeColor}`}>{badgeLabel}</span>
                          </td>
                        </tr>
                      )
                    })}
                    {/* Total row */}
                    <tr className="bg-slate-50 border-t-2 border-slate-300 font-bold">
                      <td className="px-4 py-3 text-xs text-slate-500" colSpan={2}>TOTAL APBDes {tahun}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-900">{fmt(summary.total_pagu)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-desa-700">{fmt(summary.total_realisasi)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-amber-600">{fmt(totalSisa > 0 ? totalSisa : 0)}</td>
                      <td className="px-4 py-3 font-bold text-sm text-slate-900">{totalPct}%</td>
                      <td />
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-slate-400 text-center mt-5">
          Data anggaran diperbarui secara berkala oleh pemerintah Desa Kalasey Satu. Terakhir diperbarui: {new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })}
        </p>
      </div>
      <PublicFooter />
    </div>
  )
}
