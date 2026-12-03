import { useState, useEffect, useCallback, useRef } from 'react'
import logoDesa from '../../assets/logo_desa.png';
import AdminLayout from '../../layouts/AdminLayout'
import Topbar from '../../components/Topbar'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import Pagination from '../../components/Pagination'
import Toast, { useToast } from '../../components/Toast'
import api from '../../lib/api'
import {
  Search, RefreshCw, Eye, Trash2, Printer,
  FileText, CheckCircle, Clock, XCircle, X, ChevronDown
} from 'lucide-react'

const LIMIT = 10

const JENIS_SURAT = [
  'Surat Keterangan Domisili',
  'Surat Keterangan Tidak Mampu',
  'Surat Pengantar KTP',
  'Surat Pengantar KK',
  'Surat Keterangan Usaha',
  'Surat Keterangan Kelahiran',
  'Surat Keterangan Kematian',
  'Surat Keterangan Pindah',
  'Surat Keterangan Belum Menikah',
  'Surat Rekomendasi',
  'Surat Pengantar Nikah',
]

const STATUS_MAP = {
  menunggu:  { label: 'Menunggu',  color: 'bg-amber-100 text-amber-700',  icon: <Clock size={11}/> },
  diproses:  { label: 'Diproses',  color: 'bg-blue-100 text-blue-700',    icon: <RefreshCw size={11}/> },
  selesai:   { label: 'Selesai',   color: 'bg-desa-100 text-desa-700',    icon: <CheckCircle size={11}/> },
  ditolak:   { label: 'Ditolak',   color: 'bg-red-100 text-red-700',      icon: <XCircle size={11}/> },
}

const STATUS_TABS = [
  { value: '',          label: 'Semua' },
  { value: 'menunggu',  label: 'Menunggu' },
  { value: 'diproses',  label: 'Diproses' },
  { value: 'selesai',   label: 'Selesai' },
  { value: 'ditolak',   label: 'Ditolak' },
]

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000
  if (diff < 60)     return 'Baru saja'
  if (diff < 3600)   return `${Math.floor(diff/60)} mnt lalu`
  if (diff < 86400)  return `${Math.floor(diff/3600)} jam lalu`
  return new Date(dateStr).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' })
}

// ── Komponen Cetak Surat ──────────────────────────────────────────────────────
function CetakSurat({ data }) {
  const printRef = useRef()

  const handlePrint = () => {
    const win = window.open('', '_blank')
    win.document.write(`
      <html><head><title>Surat Keterangan</title>
      <style>
        body { font-family: 'Times New Roman', serif; margin: 40px; font-size: 12pt; color: #000; }
        .header { text-align: center; border-bottom: 3px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
        .header h2 { font-size: 16pt; margin: 4px 0; }
        .header h3 { font-size: 14pt; margin: 4px 0; }
        .header p  { font-size: 11pt; margin: 2px 0; }
        .nomor     { margin: 16px 0 20px; text-align: center; font-size: 13pt; font-weight: bold; }
        .pembuka   { margin-bottom: 14px; line-height: 1.8; }
        .isi table { width: 100%; border-collapse: collapse; margin: 14px 0; }
        .isi table td { padding: 4px 8px; vertical-align: top; }
        .isi table td:first-child { width: 200px; }
        .isi table td:nth-child(2){ width: 10px; }
        .penutup   { margin-top: 14px; line-height: 1.8; }
        .ttd       { margin-top: 40px; display: flex; justify-content: flex-end; }
        .ttd-box   { text-align: center; width: 220px; }
        .ttd-space { height: 70px; }
        .ttd-nama  { font-weight: bold; border-top: 1px solid #000; padding-top: 4px; }
        @media print { body { margin: 20mm; } }
      </style></head><body>
      <div class="header" style="display: flex; align-items: center; justify-content: center; gap: 20px; border-bottom: 3px solid #000; padding-bottom: 10px; margin-bottom: 20px;">
      <img src="${logoDesa}" style="width: 80px; height: 80px; object-fit: contain;" />
      <div style="text-align: center;">
        <h2 style="font-size: 16pt; margin: 4px 0;">PEMERINTAH DESA KALASEY SATU</h2>
        <h3 style="font-size: 14pt; margin: 4px 0;">KECAMATAN MANDOLANG, KABUPATEN MINAHASA</h3>
        <p style="font-size: 11pt; margin: 2px 0;">Jl. Kalasey No. 1 | Telp: 0431-8888-999 | Kode Pos 95373</p>
      </div>
    </div>
      <div class="nomor">${data.jenis_surat.toUpperCase()}<br/>
        <span style="font-size:11pt;font-weight:normal">Nomor: 474/${String(data.id).padStart(3,'0')}/DS-KLY/${new Date().getFullYear()}</span>
      </div>
      <div class="pembuka">
        Yang bertanda tangan di bawah ini, Hukum Tua Kalasey Satu, Kecamatan Mandolang, Kabupaten Minahasa, dengan ini menerangkan bahwa:
      </div>
      <div class="isi">
        <table>
          <tr><td>Nama Lengkap</td><td>:</td><td><strong>${data.nama}</strong></td></tr>
          <tr><td>NIK</td><td>:</td><td>${data.nik || '-'}</td></tr>
          <tr><td>RT / RW</td><td>:</td><td>${data.rt_rw || '-'}</td></tr>
          <tr><td>Alamat</td><td>:</td><td>${data.alamat || 'Desa Kalasey Satu, Kec. Mandolang'}</td></tr>
          <tr><td>Keperluan</td><td>:</td><td>${data.keperluan || '-'}</td></tr>
        </table>
      </div>
      <div class="penutup">
        Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.
      </div>
      <div class="ttd">
        <div class="ttd-box">
          <p>Kalasey Satu, ${new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })}</p>
          <p>Hukum Tua Kalasey Satu,</p>
          <div class="ttd-space"></div>
          <div class="ttd-nama">Lelly Tonggari</div>
        </div>
      </div>
      </body></html>
    `)
    win.document.close()
    win.focus()
    setTimeout(() => { win.print(); win.close() }, 500)
  }

  return (
    <div>
      {/* Preview surat */}
      <div ref={printRef} className="border border-slate-200 rounded-xl p-6 bg-white text-sm font-serif mb-4">
        {/* Kop */}
<div className="flex items-center gap-4 border-b-2 border-slate-800 pb-3 mb-4">
  <img src={logoDesa} alt="Logo" className="w-16 h-16 object-contain" />
  <div className="text-center w-full">
    <p className="font-bold text-base">PEMERINTAH DESA KALASEY SATU</p>
    <p className="font-semibold text-sm">KECAMATAN MANDOLANG, KABUPATEN MINAHASA</p>
    <p className="text-xs text-slate-600">Jl. Kalasey No. 1 | Telp: 0431-8888-999 | Kode Pos 95373</p>
  </div>
</div>

        {/* Judul */}
        <div className="text-center mb-4">
          <p className="font-bold text-sm uppercase tracking-wide">{data.jenis_surat}</p>
          <p className="text-xs text-slate-500">
            Nomor: 474/{String(data.id).padStart(3,'0')}/DS-KLY/{new Date().getFullYear()}
          </p>
        </div>

        {/* Pembuka */}
        <p className="mb-3 leading-relaxed text-xs">
          Yang bertanda tangan di bawah ini, Hukum Tua Kalasey Satu, dengan ini menerangkan bahwa:
        </p>

        {/* Data pemohon */}
        <table className="w-full text-xs mb-3">
          {[
            ['Nama Lengkap', data.nama],
            ['NIK',          data.nik || '-'],
            ['RT / RW',      data.rt_rw || '-'],
            ['Alamat',       data.alamat || 'Desa Kalasey Satu, Kec. Mandolang'],
            ['Keperluan',    data.keperluan || '-'],
          ].map(([k,v]) => (
            <tr key={k}>
              <td className="py-0.5 w-36 text-slate-600">{k}</td>
              <td className="py-0.5 w-4">:</td>
              <td className="py-0.5 font-semibold">{v}</td>
            </tr>
          ))}
        </table>

        {/* Penutup */}
        <p className="text-xs leading-relaxed mb-6">
          Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.
        </p>

        {/* TTD */}
        <div className="flex justify-end">
          <div className="text-center text-xs w-48">
            <p>Kalasey Satu, {new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })}</p>
            <p className="mb-12 mt-1">Hukum Tua Kalasey Satu,</p>
            <p className="font-bold border-t border-slate-800 pt-1">Lelly Tonggari</p>
          </div>
        </div>
      </div>

      <button
        onClick={handlePrint}
        className="btn-primary w-full justify-center py-2.5"
      >
        <Printer size={15} /> Cetak Surat
      </button>
    </div>
  )
}

// ── Komponen Detail + Update Status ──────────────────────────────────────────
function DetailModal({ data, onClose, onUpdate }) {
  const [status, setStatus]   = useState(data.status)
  const [catatan, setCatatan] = useState(data.catatan_admin || '')
  const [saving, setSaving]   = useState(false)
  const [tab, setTab]         = useState('detail') // 'detail' | 'cetak'

  const handleUpdate = async () => {
    setSaving(true)
    try {
      await api.put(`/surat/${data.id}/status`, { status, catatan_admin: catatan })
      onUpdate()
      onClose()
    } catch (e) {
      alert('Gagal update status')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      {/* Tab */}
      <div className="flex gap-2 mb-4 border-b border-slate-200 pb-3">
        {[['detail','📋 Detail & Status'],['cetak','🖨 Cetak Surat']].map(([t,l]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors
              ${tab === t ? 'bg-desa-700 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            {l}
          </button>
        ))}
      </div>

      {tab === 'detail' ? (
        <div className="space-y-4">
          {/* Info pemohon */}
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Data Pemohon</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                ['Nama',         data.nama],
                ['NIK',          data.nik || '-'],
                ['Telepon',      data.telepon || '-'],
                ['RT/RW',        data.rt_rw || '-'],
                ['Jenis Surat',  data.jenis_surat],
                ['Tanggal',      new Date(data.tanggal).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })],
              ].map(([k,v]) => (
                <div key={k}>
                  <p className="text-[10px] text-slate-400 font-semibold">{k}</p>
                  <p className="text-sm font-medium text-slate-800">{v}</p>
                </div>
              ))}
            </div>
            {data.alamat && (
              <div className="mt-2">
                <p className="text-[10px] text-slate-400 font-semibold">Alamat</p>
                <p className="text-sm font-medium text-slate-800">{data.alamat}</p>
              </div>
            )}
{data.keperluan && (
              <div className="mt-2">
                <p className="text-[10px] text-slate-400 font-semibold">Keperluan</p>
                <p className="text-sm font-medium text-slate-800">{data.keperluan}</p>
              </div>
            )}

            {/* === TAMBAHAN: FOTO KTP VERIFIKASI === */}
            {data.file_ktp && (
              <div className="mt-4 border-t border-slate-200 pt-3">
                <p className="text-[10px] text-slate-400 font-semibold mb-2">Foto KTP (Verifikasi)</p>
                <a href={`https://sisdesa.alwaysdata.net/${data.file_ktp}`} target="_blank" rel="noreferrer">
                  <img 
                    src={`https://sisdesa.alwaysdata.net/${data.file_ktp}`} 
                    alt="KTP Pemohon" 
                    className="w-full h-auto max-h-48 object-contain bg-slate-200 rounded border border-slate-300 hover:opacity-90 transition"
                  />
                </a>
                <p className="text-[9px] text-slate-500 mt-1 italic">*Klik gambar untuk ukuran penuh</p>
              </div>
            )}
            {/* === AKHIR TAMBAHAN FOTO KTP === */}

          </div>

          {/* Update status */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Update Status</p>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {Object.entries(STATUS_MAP).map(([k,v]) => (
                <button
                  key={k}
                  onClick={() => setStatus(k)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-semibold transition-all
                    ${status === k
                      ? `${v.color} border-current ring-2 ring-offset-1 ring-current/30`
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                >
                  {v.icon} {v.label}
                </button>
              ))}
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Catatan Admin (opsional)</label>
              <textarea
                rows={3}
                className="input-field resize-none text-sm"
                placeholder="Tambahkan catatan untuk pemohon..."
                value={catatan}
                onChange={e => setCatatan(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <button onClick={onClose} className="btn-secondary" disabled={saving}>Batal</button>
            <button onClick={handleUpdate} className="btn-primary disabled:opacity-60" disabled={saving}>
              {saving ? 'Menyimpan...' : '💾 Simpan Status'}
            </button>
          </div>
        </div>
      ) : (
        <CetakSurat data={data} />
      )}
    </div>
  )
}

// ── Halaman Utama ─────────────────────────────────────────────────────────────
export default function SuratPage() {
  const [rows, setRows]       = useState([])
  const [total, setTotal]     = useState(0)
  const [page, setPage]       = useState(1)
  const [loading, setLoading] = useState(false)

  const [tabStatus, setTabStatus] = useState('')
  const [search, setSearch]   = useState('')

  const [detailModal, setDetailModal] = useState({ open: false, data: null })
  const [confirm, setConfirm] = useState({ open: false, id: null })
  const [deleting, setDeleting] = useState(false)

  const { toasts, toast, remove } = useToast()

  // ── Fetch ─────────────────────────────────────────────────────────────────
  const fetchData = useCallback(async (pg = page) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: pg, limit: LIMIT,
        ...(tabStatus && { status: tabStatus }),
        ...(search    && { search }),
      })
      const { data } = await api.get(`/surat?${params}`)
      setRows(data.data)
      setTotal(data.total)
    } catch (e) {
      toast('Gagal memuat data', 'error')
    } finally {
      setLoading(false)
    }
  }, [page, tabStatus, search])

  useEffect(() => { fetchData(page) }, [page])
  useEffect(() => { setPage(1); fetchData(1) }, [tabStatus, search])

  // ── Hapus ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/surat/${confirm.id}`)
      toast('Data berhasil dihapus')
      setConfirm({ open: false, id: null })
      fetchData(page)
    } catch (e) {
      toast('Gagal menghapus', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const totalPages    = Math.ceil(total / LIMIT)
  const menungguCount = rows.filter(r => r.status === 'menunggu').length

  return (
    <AdminLayout>
      <Topbar title="Permintaan Surat" subtitle={`${total} permohonan masuk`}>
        <button onClick={() => fetchData(page)} className="btn-secondary">
          <RefreshCw size={14} /> Refresh
        </button>
      </Topbar>

      {/* Stat mini */}
      {menungguCount > 0 && (
        <div className="bg-amber-50 border-b border-amber-200 px-5 py-2 flex items-center gap-2">
          <Clock size={14} className="text-amber-600" />
          <span className="text-xs font-semibold text-amber-700">
            {menungguCount} permohonan sedang menunggu tindak lanjut
          </span>
        </div>
      )}

      {/* Filter */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center gap-3 flex-shrink-0">
        <div className="flex gap-1">
          {STATUS_TABS.map(t => (
            <button
              key={t.value}
              onClick={() => setTabStatus(t.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors
                ${tabStatus === t.value ? 'bg-desa-700 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 ml-auto w-60 focus-within:border-desa-400 transition">
          <Search size={13} className="text-slate-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Cari nama atau jenis surat..."
            className="flex-1 text-xs outline-none text-slate-700 placeholder-slate-400"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button onClick={() => setSearch('')}><X size={12} className="text-slate-400" /></button>}
        </div>
      </div>

      {/* Tabel */}
      <div className="flex-1 overflow-auto p-5">
        <div className="card flex flex-col h-full">
          <div className="overflow-auto flex-1">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {['No','Nama Pemohon','Jenis Surat','Keperluan','Tanggal','Status','Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-16 text-slate-400 text-sm">Memuat data...</td></tr>
                ) : rows.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-16">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <FileText size={32} strokeWidth={1} />
                      <p className="text-sm">Belum ada permohonan surat</p>
                    </div>
                  </td></tr>
                ) : (
                  rows.map((row, i) => {
                    const st = STATUS_MAP[row.status]
                    return (
                      <tr key={row.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                        <td className="px-4 py-3 text-slate-400 text-xs">{(page-1)*LIMIT+i+1}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-desa-100 flex items-center justify-center text-[11px] font-bold text-desa-700 flex-shrink-0">
                              {row.nama?.charAt(0)}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 text-sm">{row.nama}</p>
                              <p className="text-[10px] text-slate-400">{row.nik || 'NIK tidak ada'} · RT {row.rt_rw || '-'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2 py-1 rounded-lg whitespace-nowrap">
                            {row.jenis_surat}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 max-w-[160px] truncate">
                          {row.keperluan || '-'}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                          {timeAgo(row.tanggal)}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-full ${st.color}`}>
                            {st.icon} {st.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setDetailModal({ open: true, data: row })}
                              className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-desa-700 hover:border-desa-300 hover:bg-desa-50 transition"
                              title="Lihat Detail & Cetak"
                            >
                              <Eye size={13} />
                            </button>
                            <button
                              onClick={() => setDetailModal({ open: true, data: { ...row, _tab: 'cetak' } })}
                              className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition"
                              title="Cetak Surat"
                            >
                              <Printer size={13} />
                            </button>
                            <button
                              onClick={() => setConfirm({ open: true, id: row.id })}
                              className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-600 hover:border-red-300 hover:bg-red-50 transition"
                              title="Hapus"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} total={total} limit={LIMIT} />
        </div>
      </div>

      {/* Modal Detail */}
      <Modal
        open={detailModal.open}
        onClose={() => setDetailModal({ open: false, data: null })}
        title={`📋 Permohonan Surat — ${detailModal.data?.nama || ''}`}
        size="lg"
      >
        {detailModal.data && (
          <DetailModal
            data={detailModal.data}
            onClose={() => setDetailModal({ open: false, data: null })}
            onUpdate={() => { fetchData(page); toast('Status berhasil diupdate ✅') }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={confirm.open}
        onClose={() => setConfirm({ open: false, id: null })}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Permohonan Surat?"
        message="Data permohonan yang dihapus tidak dapat dikembalikan."
      />

      <Toast toasts={toasts} remove={remove} />
    </AdminLayout>
  )
}
