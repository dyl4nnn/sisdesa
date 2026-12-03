import { useState, useEffect, useRef, useCallback } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import Toast, { useToast } from '../../components/Toast'
import ConfirmDialog from '../../components/ConfirmDialog'
import api from '../../lib/api'
import ChatKonsultasi from '../../components/ChatKonsultasi';
import {
  Send, Search, RefreshCw, Trash2,
  MessageSquare, Clock, CheckCircle, X
} from 'lucide-react'

const STATUS_TABS = [
  { value: '',         label: 'Semua' },
  { value: 'pending',  label: 'Pending' },
  { value: 'selesai',  label: 'Selesai' },
]

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000
  if (diff < 60)     return 'Baru saja'
  if (diff < 3600)   return `${Math.floor(diff/60)} mnt lalu`
  if (diff < 86400)  return `${Math.floor(diff/3600)} jam lalu`
  if (diff < 604800) return `${Math.floor(diff/86400)} hari lalu`
  return new Date(dateStr).toLocaleDateString('id-ID', { day:'numeric', month:'short' })
}

export default function KonsultasiPage() {
  const [list, setList]       = useState([])
  const [total, setTotal]     = useState(0)
  const [loading, setLoading] = useState(false)
  const [tabStatus, setTabStatus] = useState('')
  const [search, setSearch]   = useState('')

  const [selected, setSelected] = useState(null)
  const [detail, setDetail]     = useState(null)
  const [loadDetail, setLoadDetail] = useState(false)

  const [balasan, setBalasan] = useState('')
  const [sending, setSending] = useState(false)

  const [confirm, setConfirm] = useState({ open: false, id: null })
  const [deleting, setDeleting] = useState(false)

  const { toasts, toast, remove } = useToast()
  const bottomRef = useRef(null)

  // ── Fetch list ─────────────────────────────────────────────────────────────
  const fetchList = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        ...(tabStatus && { status: tabStatus }),
        ...(search    && { search }),
      })
      const { data } = await api.get(`/konsultasi?${params}`)
      setList(data)
      setTotal(data.length)
    } catch (e) {
      toast('Gagal memuat data', 'error')
    } finally {
      setLoading(false)
    }
  }, [tabStatus, search])

  useEffect(() => { fetchList() }, [tabStatus, search])

  // ── Pilih pesan ────────────────────────────────────────────────────────────
  const selectMessage = (item) => {
    setSelected(item.id)
    setDetail(item)
    setBalasan('')
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  // ── Kirim balasan ──────────────────────────────────────────────────────────
  const handleBalas = async () => {
    if (!balasan.trim()) return
    setSending(true)
    try {
      await api.put(`/konsultasi/${selected}/balas`, { balasan: balasan.trim() })
      toast('Balasan berhasil dikirim ✅')
      setBalasan('')
      // Refresh dan update detail
      await fetchList()
      const { data } = await api.get(`/konsultasi?status=`)
      const updated = data.find(d => d.id === selected)
      if (updated) setDetail(updated)
    } catch (e) {
      toast('Gagal mengirim balasan', 'error')
    } finally {
      setSending(false)
    }
  }

  // ── Hapus ──────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/konsultasi/${confirm.id}`)
      toast('Pesan berhasil dihapus')
      setConfirm({ open: false, id: null })
      if (selected === confirm.id) { setSelected(null); setDetail(null) }
      fetchList()
    } catch (e) {
      toast('Gagal menghapus', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const pendingCount = list.filter(l => l.status === 'pending').length

  return (
    <AdminLayout>
      {/* Topbar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-base font-bold text-slate-900">Konsultasi Warga</h1>
          <p className="text-xs text-slate-500">
            {pendingCount > 0
              ? <span className="text-amber-600 font-semibold">{pendingCount} pesan belum dibalas</span>
              : 'Semua pesan sudah dibalas'}
          </p>
        </div>
        <button onClick={fetchList} className="btn-secondary">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* ── PANEL KIRI — Daftar pesan ──────────────────────────────────── */}
        <div className="w-72 border-r border-slate-200 flex flex-col bg-white flex-shrink-0">
          {/* Filter */}
          <div className="p-3 border-b border-slate-100">
            {/* Search */}
            <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-2.5 py-2 mb-2 focus-within:border-desa-400 focus-within:ring-1 focus-within:ring-desa-100 transition">
              <Search size={13} className="text-slate-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Cari nama warga..."
                className="flex-1 text-xs outline-none text-slate-700 placeholder-slate-400"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && <button onClick={() => setSearch('')}><X size={12} className="text-slate-400" /></button>}
            </div>
            {/* Status tabs */}
            <div className="flex gap-1">
              {STATUS_TABS.map(t => (
                <button
                  key={t.value}
                  onClick={() => setTabStatus(t.value)}
                  className={`flex-1 py-1 rounded-lg text-xs font-semibold transition-colors
                    ${tabStatus === t.value ? 'bg-desa-700 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                >
                  {t.label}
                  {t.value === 'pending' && pendingCount > 0 && (
                    <span className="ml-1 bg-amber-500 text-white text-[9px] px-1 rounded-full">{pendingCount}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <p className="text-center py-8 text-xs text-slate-400">Memuat...</p>
            ) : list.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2 text-slate-400">
                <MessageSquare size={28} strokeWidth={1} />
                <p className="text-xs">Tidak ada pesan</p>
              </div>
            ) : (
              list.map(item => (
                <button
                  key={item.id}
                  onClick={() => selectMessage(item)}
                  className={`w-full text-left px-3 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors
                    ${selected === item.id ? 'bg-desa-50 border-l-2 border-l-desa-600' : ''}`}
                >
                  <div className="flex items-start gap-2.5">
                    {/* Avatar */}
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
                      ${item.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-desa-100 text-desa-700'}`}>
                      {item.nama?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <p className="text-xs font-semibold text-slate-800 truncate">{item.nama}</p>
                        <span className="text-[10px] text-slate-400 flex-shrink-0 ml-1">{timeAgo(item.tanggal)}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 truncate mb-1">{item.pesan}</p>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold
                          ${item.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-desa-100 text-desa-700'}`}>
                          {item.status === 'pending' ? '● Pending' : '✓ Selesai'}
                        </span>
                        {item.kategori && <span className="text-[9px] text-slate-400">{item.kategori}</span>}
                      </div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

{/* ── PANEL KANAN — Percakapan ───────────────────────────────────── */}
        <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
          {!detail ? (
            /* Empty state */
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-400">
              <div className="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center">
                <MessageSquare size={28} strokeWidth={1} />
              </div>
              <p className="text-sm font-medium">Pilih pesan untuk membalas</p>
              <p className="text-xs">{total} pesan tersedia</p>
            </div>
          ) : (
            <>
              {/* Header percakapan */}
              <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center gap-3 flex-shrink-0">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0
                  ${detail.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-desa-100 text-desa-700'}`}>
                  {detail.nama?.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900 text-sm">{detail.nama}</p>
                  <p className="text-xs text-slate-400">
                    {detail.telepon && `${detail.telepon} · `}
                    {detail.rt_rw && `RT/RW ${detail.rt_rw} · `}
                    {new Date(detail.tanggal).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' })}
                  </p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full
                  ${detail.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-desa-100 text-desa-700'}`}>
                  {detail.status === 'pending' ? <span className="flex items-center gap-1"><Clock size={11}/> Pending</span>
                    : <span className="flex items-center gap-1"><CheckCircle size={11}/> Selesai</span>}
                </span>
                <button
                  onClick={() => setConfirm({ open: true, id: detail.id })}
                  className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition ml-2"
                  title="Hapus pesan"
                >
                  <Trash2 size={13} />
                </button>
              </div>

              {/* Kategori info */}
              {detail.kategori && (
                <div className="bg-white border-b border-slate-100 px-5 py-2 flex-shrink-0">
                  <span className="text-[11px] text-slate-500">Kategori: </span>
                  <span className="text-[11px] font-semibold text-desa-700 bg-desa-50 px-2 py-0.5 rounded-full">{detail.kategori}</span>
                </div>
              )}

              {/* --- KONTEN UTAMA (LAYOUT BARU) --- */}
              <div className="flex-1 flex flex-col overflow-hidden p-4 gap-4">
                
                {/* 1. KOTAK PESAN UTAMA WARGA (Statis di atas) */}
                <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-4 flex-shrink-0">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pesan Utama Warga</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(detail.tanggal).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">{detail.pesan}</p>
                </div>

                {/* 2. AREA BALASAN (Dikelola oleh ChatKonsultasi) */}
                <div className="flex-1 bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden flex flex-col">
                  <ChatKonsultasi konsultasiId={detail.id} isUserAdmin={true} />
                </div>
                
              </div>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirm.open}
        onClose={() => setConfirm({ open: false, id: null })}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Pesan Konsultasi?"
        message="Pesan yang dihapus tidak dapat dikembalikan."
      />

      <Toast toasts={toasts} remove={remove} />
    </AdminLayout>
  )
}
