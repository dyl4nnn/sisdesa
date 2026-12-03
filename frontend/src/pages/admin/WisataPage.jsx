import { useState, useEffect, useCallback } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import Topbar from '../../components/Topbar'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import Toast, { useToast } from '../../components/Toast'
import api from '../../lib/api'
import {
  Plus, Edit2, Trash2, RefreshCw,
  MapPin, Search, X, ToggleLeft, ToggleRight
} from 'lucide-react'

// ── Konstanta ──────────────────────────────────────────────────────────────
const KATEGORI_LIST = ['Alam & Bahari', 'Agrowisata', 'Budaya & Sejarah', 'Petualangan', 'Rekreasi', 'Kuliner']

const FASILITAS_LIST = ['Toilet', 'Parkir', 'Warung Makan', 'Gazebo', 'Spot Foto', 'Area Renang', 'Pemandu Wisata', 'Sewa Perahu', 'Musholla', 'Area Bermain']

const EMOJI_MAP = {
  'Alam & Bahari':   '🌊',
  'Agrowisata':      '🌿',
  'Budaya & Sejarah':'🏺',
  'Petualangan':     '🏔',
  'Rekreasi':        '🌺',
  'Kuliner':         '🍽',
}

const GRAD_MAP = {
  'Alam & Bahari':   'from-blue-100 to-blue-400',
  'Agrowisata':      'from-green-100 to-green-400',
  'Budaya & Sejarah':'from-amber-100 to-amber-400',
  'Petualangan':     'from-slate-100 to-slate-400',
  'Rekreasi':        'from-purple-100 to-purple-400',
  'Kuliner':         'from-orange-100 to-orange-400',
}

const EMPTY = {
  nama: '', deskripsi: '', kategori: 'Alam & Bahari',
  jam_buka: '08:00 - 17:00', harga_tiket: 'Gratis',
  fasilitas: [], foto: '', latitude: '', longitude: '', status: 'aktif',
}

export default function WisataPage() {
  const [rows, setRows]       = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch]   = useState('')
  const [filterKat, setFilterKat] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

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
      const params = new URLSearchParams({
        status: filterStatus === 'all' ? 'all' : filterStatus,
        ...(filterKat && { kategori: filterKat }),
      })
      const { data } = await api.get(`/wisata?${params}`)
      setRows(data)
    } catch (e) {
      toast('Gagal memuat data wisata', 'error')
    } finally {
      setLoading(false)
    }
  }, [filterKat, filterStatus])

  useEffect(() => { fetchData() }, [filterKat, filterStatus])

  // ── Filter search lokal ────────────────────────────────────────────────────
  const filtered = rows.filter(r =>
    !search || r.nama.toLowerCase().includes(search.toLowerCase())
  )

  // ── Validasi ──────────────────────────────────────────────────────────────
  const validate = (f) => {
    const e = {}
    if (!f.nama.trim())        e.nama      = 'Nama wisata wajib diisi'
    if (!f.deskripsi.trim())   e.deskripsi = 'Deskripsi wajib diisi'
    if (!f.jam_buka.trim())    e.jam_buka  = 'Jam buka wajib diisi'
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
        latitude:  modal.data.latitude  || null,
        longitude: modal.data.longitude || null,
      }
      if (modal.mode === 'add') {
        await api.post('/wisata', payload)
        toast('Tempat wisata berhasil ditambahkan ✅')
      } else {
        await api.put(`/wisata/${modal.data.id}`, payload)
        toast('Tempat wisata berhasil diupdate ✅')
      }
      setModal({ open: false, mode: 'add', data: EMPTY })
      fetchData()
    } catch (e) {
      toast(e.response?.data?.message || 'Gagal menyimpan', 'error')
    } finally {
      setSaving(false)
    }
  }

  // ── Toggle Status Cepat ───────────────────────────────────────────────────
  const handleToggleStatus = async (row) => {
    const newStatus = row.status === 'aktif' ? 'draft' : 'aktif'
    try {
      await api.put(`/wisata/${row.id}`, { ...row, status: newStatus })
      toast(`${row.nama} → ${newStatus === 'aktif' ? 'Aktif (tampil publik)' : 'Draft (disembunyikan)'}`)
      fetchData()
    } catch (e) {
      toast('Gagal mengubah status', 'error')
    }
  }

  // ── Hapus ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/wisata/${confirm.id}`)
      toast('Data wisata berhasil dihapus')
      setConfirm({ open: false, id: null })
      fetchData()
    } catch (e) {
      toast('Gagal menghapus', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const openAdd  = () => { setErrors({}); setModal({ open: true, mode: 'add', data: { ...EMPTY } }) }
  const openEdit = (row) => {
    setErrors({})
    setModal({
      open: true, mode: 'edit',
      data: { ...row, fasilitas: Array.isArray(row.fasilitas) ? row.fasilitas : JSON.parse(row.fasilitas || '[]') }
    })
  }
  const setField = (k, v) => setModal(m => ({ ...m, data: { ...m.data, [k]: v } }))

  const toggleFasilitas = (f) => {
    const cur = modal.data.fasilitas || []
    setField('fasilitas', cur.includes(f) ? cur.filter(x => x !== f) : [...cur, f])
  }

  const aktifCount = rows.filter(r => r.status === 'aktif').length

  return (
    <AdminLayout>
      <Topbar title="Tempat Wisata" subtitle={`${rows.length} destinasi · ${aktifCount} aktif`}>
        <button onClick={fetchData} className="btn-secondary"><RefreshCw size={14} /> Refresh</button>
        <button onClick={openAdd} className="btn-primary"><Plus size={14} /> Tambah Wisata</button>
      </Topbar>

      {/* ── Filter bar ────────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center gap-3 flex-shrink-0">
        {/* Search */}
        <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 w-56 focus-within:border-desa-400 focus-within:ring-1 focus-within:ring-desa-100 transition">
          <Search size={13} className="text-slate-400 flex-shrink-0" />
          <input
            type="text" placeholder="Cari nama wisata..."
            className="flex-1 text-xs outline-none text-slate-700 placeholder-slate-400"
            value={search} onChange={e => setSearch(e.target.value)}
          />
          {search && <button onClick={() => setSearch('')}><X size={12} className="text-slate-400" /></button>}
        </div>

        {/* Filter Kategori */}
        <div className="flex gap-1 flex-wrap">
          {['', ...KATEGORI_LIST].map(k => (
            <button key={k}
              onClick={() => setFilterKat(k)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors
                ${filterKat === k ? 'bg-desa-700 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
              {k === '' ? 'Semua' : k}
            </button>
          ))}
        </div>

        {/* Filter Status */}
        <div className="flex gap-1 ml-auto">
          {[['all','Semua'],['aktif','Aktif'],['draft','Draft']].map(([v,l]) => (
            <button key={v}
              onClick={() => setFilterStatus(v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors
                ${filterStatus === v ? 'bg-desa-700 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* ── Grid Kartu Wisata ──────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-5">
        {loading ? (
          <div className="flex items-center justify-center h-48 text-slate-400 text-sm">Memuat data...</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3 text-slate-400">
            <MapPin size={36} strokeWidth={1} />
            <p className="text-sm">Tidak ada destinasi wisata</p>
            <button onClick={openAdd} className="btn-primary"><Plus size={13} /> Tambah Sekarang</button>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-4">
            {filtered.map((row) => {
              const emoji = EMOJI_MAP[row.kategori] || '📍'
              const grad  = GRAD_MAP[row.kategori]  || 'from-slate-100 to-slate-300'
              const fas   = Array.isArray(row.fasilitas) ? row.fasilitas : JSON.parse(row.fasilitas || '[]')
              return (
                <div key={row.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden group hover:shadow-md transition-shadow">
                 <div className={`h-28 bg-gradient-to-br ${grad} flex items-center justify-center text-5xl relative overflow-hidden`}>
  {row.foto ? (
    <img 
      src={`https://sisdesa.alwaysdata.net/uploads/${row.foto}`} 
      alt={row.nama} 
      className="w-full h-full object-cover" 
    />
  ) : (
    emoji
  )}
                    {/* Badge status */}
                    <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full
                      ${row.status === 'aktif' ? 'bg-desa-700 text-white' : 'bg-slate-600 text-white'}`}>
                      {row.status === 'aktif' ? '● Aktif' : '○ Draft'}
                    </span>
                  </div>

                  <div className="p-3">
                    {/* Nama & kategori */}
                    <div className="mb-2">
                      <p className="font-bold text-slate-900 text-sm leading-tight mb-1">{row.nama}</p>
                      <span className="text-[10px] font-semibold text-desa-700 bg-desa-50 px-2 py-0.5 rounded-full">
                        {row.kategori}
                      </span>
                    </div>

                    {/* Info singkat */}
                    <div className="space-y-1 mb-3">
                      <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                        <span>🕐</span> {row.jam_buka}
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                        <span>🎟</span> {row.harga_tiket}
                      </p>
                      {fas.length > 0 && (
                        <p className="text-[10px] text-slate-400 truncate">
                          {fas.slice(0, 3).join(' · ')}{fas.length > 3 ? ` +${fas.length - 3}` : ''}
                        </p>
                      )}
                    </div>

                    {/* Deskripsi singkat */}
                    <p className="text-[11px] text-slate-500 line-clamp-2 mb-3 leading-relaxed">
                      {row.deskripsi}
                    </p>

                    {/* Aksi */}
                    <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                      {/* Toggle aktif/draft */}
                      <button
                        onClick={() => handleToggleStatus(row)}
                        className={`flex items-center gap-1 flex-1 justify-center py-1.5 rounded-lg text-[11px] font-semibold border transition
                          ${row.status === 'aktif'
                            ? 'border-desa-200 text-desa-700 bg-desa-50 hover:bg-desa-100'
                            : 'border-slate-200 text-slate-500 bg-slate-50 hover:bg-slate-100'}`}
                        title={row.status === 'aktif' ? 'Klik untuk nonaktifkan' : 'Klik untuk aktifkan'}
                      >
                        {row.status === 'aktif'
                          ? <><ToggleRight size={13} /> Aktif</>
                          : <><ToggleLeft  size={13} /> Draft</>}
                      </button>
                      <button
                        onClick={() => openEdit(row)}
                        className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-desa-700 hover:border-desa-300 hover:bg-desa-50 transition"
                        title="Edit"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => setConfirm({ open: true, id: row.id })}
                        className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-600 hover:border-red-300 hover:bg-red-50 transition"
                        title="Hapus"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Modal Tambah / Edit ────────────────────────────────────────────── */}
      <Modal
        open={modal.open}
        onClose={() => setModal(m => ({ ...m, open: false }))}
        title={modal.mode === 'add' ? '➕ Tambah Tempat Wisata' : '✏️ Edit Tempat Wisata'}
        size="lg"
      >
        <div className="space-y-4">
          {/* Nama */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Nama Wisata <span className="text-red-500">*</span></label>
            <input
              className={`input-field ${errors.nama ? 'border-red-400' : ''}`}
              placeholder="Contoh: Pantai Kalasey"
              value={modal.data.nama}
              onChange={e => setField('nama', e.target.value)}
            />
            {errors.nama && <p className="text-red-500 text-xs mt-1">{errors.nama}</p>}
          </div>

          {/* Kategori + Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">Kategori</label>
              <select className="input-field" value={modal.data.kategori} onChange={e => setField('kategori', e.target.value)}>
                {KATEGORI_LIST.map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">Status</label>
              <select className="input-field" value={modal.data.status} onChange={e => setField('status', e.target.value)}>
                <option value="aktif">Aktif (tampil di publik)</option>
                <option value="draft">Draft (disembunyikan)</option>
              </select>
            </div>
          </div>

          {/* Jam buka + Harga tiket */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">Jam Buka <span className="text-red-500">*</span></label>
              <input
                className={`input-field ${errors.jam_buka ? 'border-red-400' : ''}`}
                placeholder="08:00 - 17:00"
                value={modal.data.jam_buka}
                onChange={e => setField('jam_buka', e.target.value)}
              />
              {errors.jam_buka && <p className="text-red-500 text-xs mt-1">{errors.jam_buka}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">Harga Tiket</label>
              <input
                className="input-field"
                placeholder="Gratis / Rp 10.000/orang"
                value={modal.data.harga_tiket}
                onChange={e => setField('harga_tiket', e.target.value)}
              />
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Deskripsi <span className="text-red-500">*</span></label>
            <textarea
              rows={3}
              className={`input-field resize-none ${errors.deskripsi ? 'border-red-400' : ''}`}
              placeholder="Deskripsikan keindahan dan keunikan wisata ini..."
              value={modal.data.deskripsi}
              onChange={e => setField('deskripsi', e.target.value)}
            />
            {errors.deskripsi && <p className="text-red-500 text-xs mt-1">{errors.deskripsi}</p>}
          </div>

          {/* Fasilitas */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-2 block">Fasilitas Tersedia</label>
            <div className="flex flex-wrap gap-2">
              {FASILITAS_LIST.map(f => {
                const active = (modal.data.fasilitas || []).includes(f)
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => toggleFasilitas(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all
                      ${active
                        ? 'bg-desa-700 text-white border-desa-700'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-desa-300 hover:text-desa-700'}`}
                  >
                    {active ? '✓ ' : ''}{f}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Koordinat */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">Latitude (opsional)</label>
              <input
                type="number"
                step="any"
                className="input-field"
                placeholder="Contoh: 1.4500000"
                value={modal.data.latitude || ''}
                onChange={e => setField('latitude', e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">Longitude (opsional)</label>
              <input
                type="number"
                step="any"
                className="input-field"
                placeholder="Contoh: 124.8000000"
                value={modal.data.longitude || ''}
                onChange={e => setField('longitude', e.target.value)}
              />
            </div>
          </div>
          <p className="text-[10px] text-slate-400 -mt-2">
            💡 Dapatkan koordinat dari Google Maps → klik kanan lokasi → salin lat/long
          </p>
        </div>

        <div className="flex justify-end gap-3 mt-5 pt-4 border-t border-slate-100">
          <button onClick={() => setModal(m => ({ ...m, open: false }))} className="btn-secondary" disabled={saving}>
            Batal
          </button>
          <button onClick={handleSave} className="btn-primary disabled:opacity-60" disabled={saving}>
            {saving ? 'Menyimpan...' : modal.mode === 'add' ? '➕ Tambah Wisata' : '💾 Simpan Perubahan'}
          </button>
        </div>
      </Modal>

      {/* ── Confirm Delete ──────────────────────────────────────────────────── */}
      <ConfirmDialog
        open={confirm.open}
        onClose={() => setConfirm({ open: false, id: null })}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Tempat Wisata?"
        message="Data wisata yang dihapus tidak dapat dikembalikan."
      />

      <Toast toasts={toasts} remove={remove} />
    </AdminLayout>
  )
}
