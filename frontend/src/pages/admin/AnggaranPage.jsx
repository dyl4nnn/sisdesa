import { useState, useEffect, useCallback } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import Topbar from '../../components/Topbar'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import Toast, { useToast } from '../../components/Toast'
import api from '../../lib/api'
import {
  Plus, Edit2, Trash2, RefreshCw,
  TrendingUp, Coins, Wallet, BarChart3,
  ChevronDown
} from 'lucide-react'

// ── Helpers ───────────────────────────────────────────────────────────────────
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

const EMPTY = { bidang: '', pagu: '', realisasi: '', tahun: new Date().getFullYear() }

const BIDANG_LIST = [
  'Infrastruktur & Tata Ruang',
  'Pemberdayaan Masyarakat',
  'Kesehatan Masyarakat',
  'Pendidikan & Budaya',
  'Pemerintahan Desa',
  'Ketahanan Pangan',
  'Penanggulangan Bencana',
  'Lainnya',
]

export default function AnggaranPage() {
  const [data, setData]       = useState([])
  const [summary, setSummary] = useState({ total_pagu: 0, total_realisasi: 0, tahun: 2025 })
  const [loading, setLoading] = useState(false)
  const [tahun, setTahun]     = useState(new Date().getFullYear())

  const [modal, setModal]     = useState({ open: false, mode: 'add', data: EMPTY })
  const [saving, setSaving]   = useState(false)
  const [errors, setErrors]   = useState({})

  const [confirm, setConfirm] = useState({ open: false, id: null })
  const [deleting, setDeleting] = useState(false)

  const { toasts, toast, remove } = useToast()

  // ── Fetch ─────────────────────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const { data: res } = await api.get(`/anggaran?tahun=${tahun}`)
      setData(res.data || [])
      setSummary({
        total_pagu:      res.total_pagu      || 0,
        total_realisasi: res.total_realisasi || 0,
        tahun:           res.tahun           || tahun,
      })
    } catch (e) {
      toast('Gagal memuat data anggaran', 'error')
    } finally {
      setLoading(false)
    }
  }, [tahun])

  useEffect(() => { fetchData() }, [tahun])

  // ── Validasi ──────────────────────────────────────────────────────────────
  const validate = (f) => {
    const e = {}
    if (!f.bidang)                          e.bidang = 'Bidang wajib dipilih'
    if (!f.pagu || Number(f.pagu) <= 0)     e.pagu   = 'Pagu harus lebih dari 0'
    if (f.realisasi !== '' && Number(f.realisasi) < 0) e.realisasi = 'Realisasi tidak boleh negatif'
    if (Number(f.realisasi) > Number(f.pagu)) e.realisasi = 'Realisasi tidak boleh melebihi pagu'
    return e
  }

  // ── Simpan ────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    const errs = validate(modal.data)
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setSaving(true)
    try {
      const payload = {
        ...modal.data,
        pagu:      Number(modal.data.pagu),
        realisasi: Number(modal.data.realisasi || 0),
        tahun:     Number(modal.data.tahun),
      }
      if (modal.mode === 'add') {
        await api.post('/anggaran', payload)
        toast('Item anggaran berhasil ditambahkan ✅')
      } else {
        await api.put(`/anggaran/${modal.data.id}`, payload)
        toast('Item anggaran berhasil diupdate ✅')
      }
      setModal({ open: false, mode: 'add', data: EMPTY })
      fetchData()
    } catch (e) {
      toast(e.response?.data?.message || 'Gagal menyimpan', 'error')
    } finally {
      setSaving(false)
    }
  }

  // ── Hapus ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/anggaran/${confirm.id}`)
      toast('Item anggaran berhasil dihapus')
      setConfirm({ open: false, id: null })
      fetchData()
    } catch (e) {
      toast('Gagal menghapus', 'error')
    } finally {
      setDeleting(false)
    }
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  const openAdd  = () => {
    setErrors({})
    setModal({ open: true, mode: 'add', data: { ...EMPTY, tahun } })
  }
  const openEdit = (row) => {
    setErrors({})
    setModal({ open: true, mode: 'edit', data: {
      ...row,
      pagu:      String(row.pagu),
      realisasi: String(row.realisasi),
    }})
  }
  const setField = (k, v) => setModal(m => ({ ...m, data: { ...m.data, [k]: v } }))

  const totalPct = summary.total_pagu > 0
    ? Math.round((summary.total_realisasi / summary.total_pagu) * 100)
    : 0
  const totalSisa = summary.total_pagu - summary.total_realisasi

  return (
    <AdminLayout>
      <Topbar title="Anggaran Desa (APBDes)" subtitle={`Tahun Anggaran ${tahun}`}>
        {/* Pilih tahun */}
        <div className="relative">
          <select
            value={tahun}
            onChange={e => setTahun(Number(e.target.value))}
            className="appearance-none bg-white border border-slate-200 rounded-lg pl-3 pr-8 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus:border-desa-500 cursor-pointer"
          >
            {TAHUN_LIST.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
        <button onClick={fetchData} className="btn-secondary">
          <RefreshCw size={14} /> Refresh
        </button>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={14} /> Tambah Item
        </button>
      </Topbar>

      <div className="flex-1 overflow-y-auto p-5 space-y-5">

        {/* ── Stat Cards ────────────────────────────────────────────────── */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { icon: Coins,    label: 'Total APBDes',    val: fmtShort(summary.total_pagu),      sub: `${data.length} bidang`,         color: 'bg-desa-100 text-desa-700' },
            { icon: TrendingUp,label:'Terealisasi',     val: fmtShort(summary.total_realisasi), sub: `${totalPct}% dari total pagu`,   color: 'bg-blue-100 text-blue-700' },
            { icon: Wallet,   label: 'Sisa Anggaran',   val: fmtShort(totalSisa > 0 ? totalSisa : 0), sub: 'belum terpakai',          color: 'bg-amber-100 text-amber-700' },
            { icon: BarChart3, label:'Progres Global',  val: `${totalPct}%`,                    sub: totalPct >= 50 ? 'Berjalan baik' : 'Perlu perhatian', color: totalPct >= 50 ? 'bg-desa-100 text-desa-700' : 'bg-red-100 text-red-700' },
          ].map(({ icon: Icon, label, val, sub, color }) => (
            <div key={label} className="card p-4">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                <Icon size={18} />
              </div>
              <p className="text-xl font-bold text-slate-900 leading-none">{loading ? '...' : val}</p>
              <p className="text-xs text-slate-500 mt-1">{label}</p>
              <p className="text-[11px] text-slate-400 mt-1">{sub}</p>
            </div>
          ))}
        </div>

        {/* ── Progress Bar per Bidang ───────────────────────────────────── */}
        <div className="card">
          <div className="card-header">
            <span className="font-semibold text-slate-900 text-sm">Realisasi per Bidang — {tahun}</span>
            <span className="text-xs text-slate-400">Klik baris untuk edit</span>
          </div>
          <div className="p-4 space-y-4">
            {loading ? (
              <p className="text-center py-6 text-slate-400 text-sm">Memuat data...</p>
            ) : data.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <BarChart3 size={32} strokeWidth={1} className="mx-auto mb-2" />
                <p className="text-sm">Belum ada data anggaran untuk tahun {tahun}</p>
                <button onClick={openAdd} className="btn-primary mt-3 mx-auto"><Plus size={13} /> Tambah Item</button>
              </div>
            ) : (
              data.map((row) => {
                const pct   = row.pagu > 0 ? Math.round((row.realisasi / row.pagu) * 100) : 0
                const color = PCT_COLOR(pct)
                const sisa  = row.pagu - row.realisasi
                return (
                  <div
                    key={row.id}
                    className="cursor-pointer group"
                    onClick={() => openEdit(row)}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-800 group-hover:text-desa-700 transition-colors">
                          {row.bidang}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{ background: color + '20', color }}>
                          {pct}%
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>Pagu: <strong className="text-slate-700">{fmtShort(row.pagu)}</strong></span>
                        <span>Realisasi: <strong style={{ color }}>  {fmtShort(row.realisasi)}</strong></span>
                        <span>Sisa: <strong className="text-amber-600">{fmtShort(sisa > 0 ? sisa : 0)}</strong></span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => openEdit(row)}
                            className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-desa-700 hover:bg-desa-50 transition"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => setConfirm({ open: true, id: row.id })}
                            className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${Math.min(pct, 100)}%`, background: color }}
                      />
                    </div>
                    {pct > 100 && (
                      <p className="text-[10px] text-red-500 mt-0.5 font-semibold">⚠ Realisasi melebihi pagu!</p>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* ── Tabel Rincian ─────────────────────────────────────────────── */}
        <div className="card">
          <div className="card-header">
            <span className="font-semibold text-slate-900 text-sm">Tabel Rincian APBDes {tahun}</span>
          </div>
          <div className="overflow-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {['No','Bidang / Kegiatan','Pagu (Rp)','Realisasi (Rp)','Sisa (Rp)','%','Status','Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="text-center py-10 text-slate-400 text-sm">Memuat...</td></tr>
                ) : data.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-10 text-slate-400 text-sm">Tidak ada data</td></tr>
                ) : (
                  <>
                    {data.map((row, i) => {
                      const pct    = row.pagu > 0 ? Math.round((row.realisasi / row.pagu) * 100) : 0
                      const sisa   = row.pagu - row.realisasi
                      const color  = PCT_COLOR(pct)
                      const status = pct >= 75 ? ['bg-desa-100 text-desa-700','Baik']
                                   : pct >= 50 ? ['bg-blue-100 text-blue-700','Sedang']
                                   : pct >= 25 ? ['bg-amber-100 text-amber-700','Rendah']
                                   :             ['bg-red-100 text-red-700','Kritis']
                      return (
                        <tr key={row.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                          <td className="px-4 py-3 text-slate-400 text-xs">{i + 1}</td>
                          <td className="px-4 py-3 font-semibold text-slate-800">{row.bidang}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-600">{fmt(row.pagu)}</td>
                          <td className="px-4 py-3 font-mono text-xs font-semibold" style={{ color }}>{fmt(row.realisasi)}</td>
                          <td className="px-4 py-3 font-mono text-xs text-amber-600">{fmt(sisa > 0 ? sisa : 0)}</td>
                          <td className="px-4 py-3">
                            <span className="text-xs font-bold" style={{ color }}>{pct}%</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${status[0]}`}>
                              {status[1]}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => openEdit(row)}
                                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-desa-700 hover:border-desa-300 hover:bg-desa-50 transition"
                              >
                                <Edit2 size={12} />
                              </button>
                              <button
                                onClick={() => setConfirm({ open: true, id: row.id })}
                                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-600 hover:border-red-300 hover:bg-red-50 transition"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                    {/* Baris total */}
                    <tr className="bg-slate-50 border-t-2 border-slate-300 font-bold">
                      <td className="px-4 py-3 text-xs text-slate-500" colSpan={2}>TOTAL APBDes {tahun}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-900">{fmt(summary.total_pagu)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-desa-700">{fmt(summary.total_realisasi)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-amber-600">{fmt(totalSisa > 0 ? totalSisa : 0)}</td>
                      <td className="px-4 py-3 text-xs text-slate-900">{totalPct}%</td>
                      <td colSpan={2}></td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Modal Tambah / Edit ──────────────────────────────────────────── */}
      <Modal
        open={modal.open}
        onClose={() => setModal(m => ({ ...m, open: false }))}
        title={modal.mode === 'add' ? '➕ Tambah Item Anggaran' : '✏️ Edit Item Anggaran'}
        size="md"
      >
        <div className="space-y-4">

          {/* Tahun */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Tahun Anggaran</label>
            <select className="input-field" value={modal.data.tahun} onChange={e => setField('tahun', e.target.value)}>
              {TAHUN_LIST.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>

          {/* Bidang */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Bidang / Kegiatan <span className="text-red-500">*</span>
            </label>
            <select
              className={`input-field ${errors.bidang ? 'border-red-400' : ''}`}
              value={modal.data.bidang}
              onChange={e => setField('bidang', e.target.value)}
            >
              <option value="">-- Pilih Bidang --</option>
              {BIDANG_LIST.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
            {errors.bidang && <p className="text-red-500 text-xs mt-1">{errors.bidang}</p>}
          </div>

          {/* Pagu */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">
              Pagu Anggaran (Rp) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              className={`input-field ${errors.pagu ? 'border-red-400' : ''}`}
              placeholder="Contoh: 400000000"
              value={modal.data.pagu}
              onChange={e => setField('pagu', e.target.value)}
            />
            {modal.data.pagu && !isNaN(modal.data.pagu) && (
              <p className="text-xs text-desa-600 mt-1 font-medium">{fmt(Number(modal.data.pagu))}</p>
            )}
            {errors.pagu && <p className="text-red-500 text-xs mt-1">{errors.pagu}</p>}
          </div>

          {/* Realisasi */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Realisasi (Rp)</label>
            <input
              type="number"
              min="0"
              className={`input-field ${errors.realisasi ? 'border-red-400' : ''}`}
              placeholder="Contoh: 288000000"
              value={modal.data.realisasi}
              onChange={e => setField('realisasi', e.target.value)}
            />
            {modal.data.realisasi && !isNaN(modal.data.realisasi) && (
              <p className="text-xs text-desa-600 mt-1 font-medium">{fmt(Number(modal.data.realisasi))}</p>
            )}
            {errors.realisasi && <p className="text-red-500 text-xs mt-1">{errors.realisasi}</p>}

            {/* Preview persentase */}
            {modal.data.pagu && modal.data.realisasi && Number(modal.data.pagu) > 0 && (
              <div className="mt-2">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500">Persentase realisasi</span>
                  <span className="font-bold" style={{ color: PCT_COLOR(Math.round(Number(modal.data.realisasi)/Number(modal.data.pagu)*100)) }}>
                    {Math.round(Number(modal.data.realisasi) / Number(modal.data.pagu) * 100)}%
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(Math.round(Number(modal.data.realisasi)/Number(modal.data.pagu)*100), 100)}%`,
                      background: PCT_COLOR(Math.round(Number(modal.data.realisasi)/Number(modal.data.pagu)*100))
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-5 pt-4 border-t border-slate-100">
          <button onClick={() => setModal(m => ({ ...m, open: false }))} className="btn-secondary" disabled={saving}>
            Batal
          </button>
          <button onClick={handleSave} className="btn-primary disabled:opacity-60" disabled={saving}>
            {saving ? 'Menyimpan...' : modal.mode === 'add' ? '➕ Tambah' : '💾 Simpan'}
          </button>
        </div>
      </Modal>

      {/* ── Confirm Delete ───────────────────────────────────────────────── */}
      <ConfirmDialog
        open={confirm.open}
        onClose={() => setConfirm({ open: false, id: null })}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Item Anggaran?"
        message="Data anggaran yang dihapus tidak dapat dikembalikan."
      />

      <Toast toasts={toasts} remove={remove} />
    </AdminLayout>
  )
}
