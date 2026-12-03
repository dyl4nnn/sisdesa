import { useState, useEffect, useCallback } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import Topbar from '../../components/Topbar'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import Pagination from '../../components/Pagination'
import Toast, { useToast } from '../../components/Toast'
import api from '../../lib/api'
import {
  Plus, Search, Edit2, Trash2, Eye,
  FileText, RefreshCw, X, Send, Archive,
  FileEdit
} from 'lucide-react'

// ── Konstanta ─────────────────────────────────────────────────────────────────
const EMPTY = {
  judul: '', isi: '', kategori: 'Pemerintahan', thumbnail: '📰', status: 'draft'
}
const LIMIT = 8

const KATEGORI = ['Pemerintahan','Infrastruktur','Kesehatan','Kegiatan','Pengumuman','Budaya','Pendidikan','Sosial']

const EMOJI_LIST = ['📰','🌿','🏗','🏥','🎉','📢','🌺','🏔','🌊','💧','🏺','🎓','🏡','⚡','🌾','🎪']

const STATUS_TABS = [
  { value: 'all',       label: 'Semua' },
  { value: 'published', label: 'Dipublikasikan' },
  { value: 'draft',     label: 'Draft' },
  { value: 'arsip',     label: 'Arsip' },
]

const STATUS_BADGE = {
  published: <span className="badge-green">● Publik</span>,
  draft:     <span className="badge-yellow">◌ Draft</span>,
  arsip:     <span className="badge-gray">⊘ Arsip</span>,
}

// ── Komponen Preview Artikel ──────────────────────────────────────────────────
function ArticlePreview({ data, onClose }) {
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    if (data?.id) {
      api.get(`/berita/${data.id}`)
        .then(res => setDetail(res.data))
        .catch(err => console.error("Gagal ambil detail:", err));
    }
  }, [data]);

  if (!data) return null;

  return (
    <div className="p-4">
      {/* Thumbnail */}
<div className="w-full h-40 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden mb-4">
  {data.thumbnail?.startsWith('berita-') ? (
    <img 
      src={`https://sisdesa.alwaysdata.net/uploads/${data.thumbnail}`} 
      alt={data.judul} 
      className="w-full h-full object-cover"
    />
  ) : (
    <span className="text-6xl">{data.thumbnail || '📰'}</span>
  )}
</div>

      

      {/* Kategori & Status */}
      <div className="flex items-center gap-2 mb-3">
        <span className="badge-gray">{data.kategori}</span>
        <span className="text-xs text-slate-400">{STATUS_BADGE[data.status]}</span>
      </div>

      {/* Judul */}
      <h2 className="text-lg font-bold text-slate-900 mb-3">{data.judul}</h2>

      {/* Isi Berita */}
      <div className="text-sm text-slate-600 leading-relaxed">
        {detail ? (
          <div dangerouslySetInnerHTML={{ __html: detail.isi }} />
        ) : (
          <p className="italic text-slate-400">Memuat isi berita...</p>
        )}
      </div>

      <button onClick={onClose} className="mt-4 bg-slate-200 px-4 py-2 rounded">
        Tutup Preview
      </button>
    </div>
  );
}
  


export default function BeritaPage() {
  // ── State ──────────────────────────────────────────────────────────────────
  const [rows, setRows]       = useState([])
  const [total, setTotal]     = useState(0)
  const [page, setPage]       = useState(1)
  const [loading, setLoading] = useState(false)

  const [search, setSearch]   = useState('')
  const [tabStatus, setTabStatus] = useState('all')

  const [modal, setModal]     = useState({ open: false, mode: 'add', data: EMPTY })
  const [saving, setSaving]   = useState(false)
  const [errors, setErrors]   = useState({})
  const [showEmoji, setShowEmoji] = useState(false)

  const [preview, setPreview] = useState({ open: false, data: null })
  const [confirm, setConfirm] = useState({ open: false, id: null })
  const [deleting, setDeleting] = useState(false)

  const { toasts, toast, remove } = useToast()

const [file, setFile] = useState(null); 
  // ── Fetch ─────────────────────────────────────────────────────────────────
  const fetchData = useCallback(async (pg = page) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: pg, limit: LIMIT, status: tabStatus,
        ...(search && { search }),
      })
      const { data } = await api.get(`/berita?${params}`)
      setRows(data.data)
      setTotal(data.total)
    } catch (e) {
      toast('Gagal memuat data: ' + (e.response?.data?.message || e.message), 'error')
    } finally {
      setLoading(false)
    }
  }, [page, search, tabStatus])

  useEffect(() => { fetchData(page) }, [page])

  useEffect(() => {
    setPage(1)
    fetchData(1)
  }, [search, tabStatus])

  // ── Validasi ───────────────────────────────────────────────────────────────
  const validate = (f) => {
    const e = {}
if (!(f.judul || "").trim()) e.judul = 'Judul wajib diisi'
if ((f.judul || "").trim().length < 5) e.judul = 'Judul minimal 5 karakter'
if (!(f.isi || "").trim()) e.isi = 'Isi artikel wajib diisi'
if ((f.isi || "").trim().length < 20) e.isi = 'Isi artikel minimal 20 karakter'
    return e
  }

  // ── Simpan ────────────────────────────────────────────────────────────────
const handleSave = async (statusOverride) => {
  const dataToSave = statusOverride
    ? { ...modal.data, status: statusOverride }
    : modal.data

  const errs = validate(dataToSave)
  if (Object.keys(errs).length) { setErrors(errs); return }
  setErrors({})
  setSaving(true)

  // Gunakan FormData untuk mengirim data + file
  const formData = new FormData();
  formData.append('judul', dataToSave.judul);
  formData.append('isi', dataToSave.isi);
  formData.append('kategori', dataToSave.kategori);
  formData.append('status', dataToSave.status);
  
  // Jika Admin memilih file baru, tambahkan ke formData
  if (file) {
    formData.append('thumbnail', file);
  } else {
    // Jika tidak ada file baru, kirim emoji lama (thumbnail)
    formData.append('thumbnail', dataToSave.thumbnail);
  }

  try {
    if (modal.mode === 'add') {
      await api.post('/berita', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast('Berita berhasil dipublikasikan ✅');
    } else {
      await api.put(`/berita/${modal.data.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast('Berita berhasil diupdate ✅');
    }
    
    setModal({ open: false, mode: 'add', data: EMPTY });
    setFile(null); // Reset state file setelah sukses
    fetchData(page);
  } catch (e) {
    toast(e.response?.data?.message || 'Gagal menyimpan', 'error');
  } finally {
    setSaving(false);
  }
}

  // ── Ubah status cepat ─────────────────────────────────────────────────────
  const handleStatusChange = async (row, newStatus) => {
    try {
      await api.put(`/berita/${row.id}`, { ...row, status: newStatus })
      toast(`Berita "${row.judul.slice(0,30)}..." → ${newStatus}`)
      fetchData(page)
    } catch (e) {
      toast('Gagal mengubah status', 'error')
    }
  }

  // ── Hapus ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/berita/${confirm.id}`)
      toast('Berita berhasil dihapus')
      setConfirm({ open: false, id: null })
      fetchData(page)
    } catch (e) {
      toast(e.response?.data?.message || 'Gagal menghapus', 'error')
    } finally {
      setDeleting(false)
    }
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  const openAdd  = () => { setErrors({}); setShowEmoji(false); setModal({ open: true, mode: 'add',  data: { ...EMPTY } }) }
  const openEdit = (row) => { setErrors({}); setShowEmoji(false); setModal({ open: true, mode: 'edit', data: { ...row } }) }
  const setField = (k, v) => setModal(m => ({ ...m, data: { ...m.data, [k]: v } }))

  const totalPages = Math.ceil(total / LIMIT)
const wordCount = (modal.data?.isi || "").trim().split(/\s+/).filter(Boolean).length;

  return (
    <AdminLayout>
      <Topbar title="Kelola Berita" subtitle={`${total} artikel tersedia`}>
        <button onClick={() => fetchData(page)} className="btn-secondary">
          <RefreshCw size={14} /> Refresh
        </button>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={14} /> Tulis Berita
        </button>
      </Topbar>

      {/* ── Filter bar ──────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center gap-3 flex-shrink-0">
        {/* Status tabs */}
        <div className="flex gap-1">
          {STATUS_TABS.map(t => (
            <button
              key={t.value}
              onClick={() => setTabStatus(t.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors
                ${tabStatus === t.value
                  ? 'bg-desa-700 text-white'
                  : 'text-slate-500 hover:bg-slate-100'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 bg-white focus-within:border-desa-500 focus-within:ring-2 focus-within:ring-desa-100 transition ml-auto w-64">
          <Search size={14} className="text-slate-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Cari judul berita..."
            className="flex-1 text-sm outline-none text-slate-700 placeholder-slate-400"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-slate-400 hover:text-slate-600">
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── List Berita ──────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-auto p-5">
        <div className="card flex flex-col h-full">
          {loading ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm py-16">Memuat data...</div>
          ) : rows.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-16 gap-2 text-slate-400">
              <FileText size={36} strokeWidth={1} />
              <p className="text-sm">Belum ada berita</p>
              <button onClick={openAdd} className="btn-primary mt-2"><Plus size={13} /> Tulis Sekarang</button>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-auto">
                {rows.map((row) => (
                  <div key={row.id} className="flex items-center gap-4 px-4 py-3.5 border-b border-slate-50 hover:bg-slate-50/60 transition-colors last:border-0">
                   {/* Thumbnail */}
<div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden">
  {row.thumbnail?.startsWith('berita-') ? (
    <img 
      src={`https://sisdesa.alwaysdata.net/uploads/${row.thumbnail}`} 
      alt={row.judul} 
      className="w-full h-full object-cover"
      onError={(e) => { e.target.style.display = 'none'; }} 
    />
  ) : (
    <span>{row.thumbnail || '📰'}</span>
  )}
</div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 text-sm truncate mb-1">{row.judul}</p>
                      <div className="flex items-center gap-2">
                        <span className="badge-gray">{row.kategori}</span>
                        <span className="text-[10px] text-slate-400">
                          {row.penulis} · {new Date(row.tanggal).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' })}
                        </span>
                      </div>
                    </div>

                    {/* Status badge */}
                    <div className="flex-shrink-0">{STATUS_BADGE[row.status]}</div>

                    {/* Quick status change */}
                    <div className="flex-shrink-0">
                      {row.status !== 'published' && (
                        <button
                          onClick={() => handleStatusChange(row, 'published')}
                          className="flex items-center gap-1 text-xs text-desa-700 bg-desa-50 border border-desa-200 px-2.5 py-1 rounded-lg hover:bg-desa-100 transition font-semibold"
                          title="Publikasikan"
                        >
                          <Send size={11} /> Publish
                        </button>
                      )}
                      {row.status === 'published' && (
                        <button
                          onClick={() => handleStatusChange(row, 'arsip')}
                          className="flex items-center gap-1 text-xs text-slate-500 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg hover:bg-slate-100 transition font-semibold"
                          title="Arsipkan"
                        >
                          <Archive size={11} /> Arsip
                        </button>
                      )}
                    </div>

                    {/* Aksi */}
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => setPreview({ open: true, data: row })}
                        className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition"
                        title="Preview"
                      >
                        <Eye size={13} />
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
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} onChange={setPage} total={total} limit={LIMIT} />
            </>
          )}
        </div>
      </div>

      {/* ── Modal Tulis / Edit ───────────────────────────────────────────── */}
      <Modal
        open={modal.open}
        onClose={() => setModal(m => ({ ...m, open: false }))}
        title={modal.mode === 'add' ? '✏️ Tulis Berita Baru' : '✏️ Edit Berita'}
        size="xl"
      >
        <div className="space-y-4">
          {/* Thumbnail emoji + Judul */}
          <div className="flex gap-3 items-start">
            {/* Emoji picker */}
            <div className="relative flex-shrink-0">
              <button
                onClick={() => setShowEmoji(e => !e)}
                className="w-14 h-14 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center text-3xl hover:border-desa-400 transition bg-slate-50"
                title="Ganti thumbnail"
              >
                {modal.data.thumbnail}
              </button>
              {showEmoji && (
                <div className="absolute top-16 left-0 z-10 bg-white border border-slate-200 rounded-xl shadow-xl p-3 grid grid-cols-8 gap-1 w-48">
                  {EMOJI_LIST.map(e => (
                    <button
                      key={e}
                      onClick={() => { setField('thumbnail', e); setShowEmoji(false) }}
                      className="text-xl w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center transition"
                    >
                      {e}
                    </button>
                  ))}
                </div>
              )}
              <p className="text-[9px] text-slate-400 text-center mt-1">Klik ganti</p>
            </div>

            {/* Judul */}
            <div className="flex-1">
              <label className="text-xs font-semibold text-slate-700 mb-1 block">
                Judul Berita <span className="text-red-500">*</span>
              </label>
              <input
                className={`input-field text-base font-semibold ${errors.judul ? 'border-red-400' : ''}`}
                placeholder="Tulis judul berita yang menarik..."
                value={modal?.data?.judul || ''}
                onChange={e => setField('judul', e.target.value)}
              />
              {errors.judul && <p className="text-red-500 text-xs mt-1">{errors.judul}</p>}
            </div>
          </div>
{/* Tambahkan ini di dalam Modal, setelah input Judul atau Kategori */}
<div className="mt-4">
  <label className="text-xs font-semibold text-slate-700 mb-1 block">
    Thumbnail / Foto Berita
  </label>
  <input
    type="file"
    accept="image/*"
    className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-desa-50 file:text-desa-700 hover:file:bg-desa-100"
    onChange={(e) => setFile(e.target.files[0])}
  />
  <p className="text-[10px] text-slate-400 mt-1">Kosongkan jika ingin tetap menggunakan emoji sebagai thumbnail.</p>
</div>
          {/* Kategori + Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">Kategori</label>
              <select className="input-field" value={modal?.data?.kategori || ''} onChange={e => setField('kategori', e.target.value)}>
                {KATEGORI.map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">Status</label>
             <select className="input-field" value={modal?.data?.status || 'draft'} onChange={e => setField('status', e.target.value)}>
                <option value="draft">Draft</option>
                <option value="published">Dipublikasikan</option>
                <option value="arsip">Arsip</option>
              </select>
            </div>
          </div>

          {/* Isi artikel */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700">
                Isi Artikel <span className="text-red-500">*</span>
              </label>
              <span className="text-[10px] text-slate-400">{wordCount} kata</span>
            </div>
            <textarea
              className={`input-field resize-none leading-relaxed ${errors.isi ? 'border-red-400' : ''}`}
              rows={10}
              placeholder="Tulis isi berita di sini...&#10;&#10;Gunakan paragraf yang jelas dan informatif untuk memudahkan warga membaca."
              value={modal.data.isi}
              onChange={e => setField('isi', e.target.value)}
            />
            {errors.isi && <p className="text-red-500 text-xs mt-1">{errors.isi}</p>}
          </div>
        </div>

        {/* Footer tombol */}
        <div className="flex justify-between items-center mt-5 pt-4 border-t border-slate-100">
          <button
            onClick={() => setPreview({ open: true, data: modal.data })}
            className="btn-secondary"
          >
            <Eye size={14} /> Preview
          </button>
          <div className="flex gap-3">
            <button
              onClick={() => setModal(m => ({ ...m, open: false }))}
              className="btn-secondary"
              disabled={saving}
            >
              Batal
            </button>
            {modal.mode === 'add' && (
              <button
                onClick={() => handleSave('draft')}
                className="btn-secondary"
                disabled={saving}
              >
                <FileEdit size={14} /> Simpan Draft
              </button>
            )}
            <button
              onClick={() => handleSave(modal.mode === 'add' ? 'published' : undefined)}
              className="btn-primary disabled:opacity-60"
              disabled={saving}
            >
              <Send size={14} />
              {saving ? 'Menyimpan...' : modal.mode === 'add' ? 'Publikasikan' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Modal Preview ────────────────────────────────────────────────── */}
      <Modal
        open={preview.open}
        onClose={() => setPreview({ open: false, data: null })}
        title="👁 Preview Artikel"
        size="lg"
      >
        {preview.data && (
          <ArticlePreview
            data={preview.data}
            onClose={() => setPreview({ open: false, data: null })}
          />
        )}
      </Modal>

      {/* ── Confirm Delete ───────────────────────────────────────────────── */}
      <ConfirmDialog
        open={confirm.open}
        onClose={() => setConfirm({ open: false, id: null })}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Berita?"
        message="Berita yang dihapus tidak bisa dikembalikan. Yakin ingin menghapus?"
      />

      <Toast toasts={toasts} remove={remove} />
    </AdminLayout>
  )
}
