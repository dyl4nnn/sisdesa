import { useState, useEffect, useCallback } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import Topbar from '../../components/Topbar'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import Pagination from '../../components/Pagination'
import Toast, { useToast } from '../../components/Toast'
import api from '../../lib/api'
import {
  Plus, Search, Edit2, Trash2, Users,
  Download, RefreshCw, X
} from 'lucide-react'

// ── Nilai default form ─────────────────────────────────────────────────────
const EMPTY = {
  nik: '', nama: '', tempat_lahir: '', tanggal_lahir: '',
  gender: 'L', agama: 'Kristen', pekerjaan: '',
  rt_rw: '', alamat: '', status_perkawinan: 'Belum Kawin',
}

const AGAMA   = ['Kristen','Katolik','Islam','Hindu','Buddha','Konghucu']
const STATUS  = ['Belum Kawin','Kawin','Cerai Hidup','Cerai Mati']
const LIMIT   = 10

export default function PendudukPage() {
  // ── State ──────────────────────────────────────────────────────────────────
  const [rows, setRows]       = useState([])
  const [total, setTotal]     = useState(0)
  const [page, setPage]       = useState(1)
  const [loading, setLoading] = useState(false)

  const [search, setSearch]   = useState('')
  const [rtRw, setRtRw]       = useState('')
  const [gender, setGender]   = useState('')

  const [modal, setModal]     = useState({ open: false, mode: 'add', data: EMPTY })
  const [saving, setSaving]   = useState(false)
  const [errors, setErrors]   = useState({})

  const [confirm, setConfirm] = useState({ open: false, id: null })
  const [deleting, setDeleting] = useState(false)

  const { toasts, toast, remove } = useToast()

  // ── Fetch data ──────────────────────────────────────────────────────────────
  const fetchData = useCallback(async (pg = page) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: pg, limit: LIMIT,
        ...(search && { search }),
        ...(rtRw   && { rt_rw: rtRw }),
        ...(gender && { gender }),
      })
      const { data } = await api.get(`/penduduk?${params}`)
      setRows(data.data)
      setTotal(data.total)
    } catch (e) {
      toast('Gagal memuat data: ' + (e.response?.data?.message || e.message), 'error')
    } finally {
      setLoading(false)
    }
  }, [page, search, rtRw, gender])

  useEffect(() => { fetchData(page) }, [page])

  // Reset ke hal 1 kalau filter berubah
  useEffect(() => {
    setPage(1)
    fetchData(1)
  }, [search, rtRw, gender])

  // ── Validasi form ──────────────────────────────────────────────────────────
  const validate = (f) => {
    const e = {}
    if (!f.nik   || f.nik.length !== 16)  e.nik  = 'NIK harus 16 digit'
    if (!f.nama)                           e.nama = 'Nama wajib diisi'
    if (!f.rt_rw)                          e.rt_rw = 'RT/RW wajib diisi'
    return e
  }

  // ── Simpan (add / edit) ───────────────────────────────────────────────────
  const handleSave = async () => {
    const errs = validate(modal.data)
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setSaving(true)
    try {
      if (modal.mode === 'add') {
        await api.post('/penduduk', modal.data)
        toast('Data penduduk berhasil ditambahkan ✅')
      } else {
        await api.put(`/penduduk/${modal.data.id}`, modal.data)
        toast('Data penduduk berhasil diupdate ✅')
      }
      setModal({ open: false, mode: 'add', data: EMPTY })
      fetchData(page)
    } catch (e) {
      toast(e.response?.data?.message || 'Gagal menyimpan data', 'error')
    } finally {
      setSaving(false)
    }
  }

  // ── Hapus ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/penduduk/${confirm.id}`)
      toast('Data berhasil dihapus')
      setConfirm({ open: false, id: null })
      fetchData(page)
    } catch (e) {
      toast(e.response?.data?.message || 'Gagal menghapus', 'error')
    } finally {
      setDeleting(false)
    }
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  const openAdd  = () => { setErrors({}); setModal({ open: true, mode: 'add',  data: { ...EMPTY } }) }
  const openEdit = (row) => { setErrors({}); setModal({ open: true, mode: 'edit', data: { ...row } }) }
  const setField = (k, v) => setModal(m => ({ ...m, data: { ...m.data, [k]: v } }))

  const totalPages = Math.ceil(total / LIMIT)
// Fungsi untuk Export Data Penduduk ke CSV/Excel
const handleExport = () => {
    if (rows.length === 0) {
        alert("Tidak ada data penduduk yang bisa diexport!");
        return;
    }

    const headers = ["No", "NIK", "Nama Lengkap", "Tempat Lahir", "Tanggal Lahir", "L/P", "Agama", "Pekerjaan", "Jaga (RT/RW)", "Alamat", "Status Perkawinan"];

    const csvRows = rows.map((row, index) => {
        // 1. Bersihkan Tanggal (ambil bagian depan saja)
        const tanggalBersih = row.tanggal_lahir ? row.tanggal_lahir.split('T')[0] : "";
        
        // 2. Ambil data dari field 'rt_rw' yang sesuai dengan data Anda
        const jaga = row.rt_rw? row.rt_rw.split('/')[1] : ""; 

        return [
            index + 1,
            `="${row.nik}"`,
            `"${row.nama}"`,
            `"${row.tempat_lahir}"`,
            `"${tanggalBersih}"`,
            `"${row.gender}"`,
            `"${row.agama}"`,
            `"${row.pekerjaan}"`,
            `="${jaga}"`,   
            `"${row.alamat}"`,
            `"${row.status_perkawinan}"`
        ].join(";");
    });

    const csvString = [headers.join(";"), ...csvRows].join("\n");
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Data_Penduduk_Desa_Kalasey_Satu.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
/*
const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch('https://sisdesa.alwaysdata.net/api/penduduk/import', {
            method: 'POST',
            body: formData
        });

        const data = await response.json(); // Ambil detail error dari backend

        if (response.ok) {
            alert("Data berhasil diimport!");
            window.location.reload(); 
        } else {
            // Ini akan memberitahu Anda error spesifiknya
            alert("Gagal import: " + data.message); 
            console.error("Error Detail:", data);
        }
    } catch (err) {
        console.error("Connection Error:", err);
        alert("Gagal terhubung ke server");
    }
};
*/
  return (
    <AdminLayout>
      <Topbar title="Data Penduduk" subtitle={`Total ${total.toLocaleString('id')} jiwa terdaftar`}>
        <button onClick={() => fetchData(page)} className="btn-secondary">
          <RefreshCw size={14} /> Refresh
        </button>
        <button onClick={handleExport} className="btn-secondary">
  <Download size={14} /> Export
</button>
{/* ---------------------------------- */}
        <button onClick={openAdd} className="btn-primary">
          <Plus size={14} /> Tambah Penduduk
        </button>
      </Topbar>

      {/* ── Filter bar ──────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center gap-3 flex-shrink-0">
        {/* Search */}
        <div className="flex-1 flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 bg-white focus-within:border-desa-500 focus-within:ring-2 focus-within:ring-desa-100 transition">
          <Search size={14} className="text-slate-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Cari nama atau NIK..."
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

        {/* Filter RT/RW */}
        <select
          value={rtRw}
          onChange={e => setRtRw(e.target.value)}
          className="input-field w-auto text-sm py-2 px-3"
        >
          <option value="">Semua RT/RW</option>
          {['01/01','02/01','01/02','02/02'].map(r => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>

        {/* Filter Gender */}
        <select
          value={gender}
          onChange={e => setGender(e.target.value)}
          className="input-field w-auto text-sm py-2 px-3"
        >
          <option value="">Semua Gender</option>
          <option value="L">Laki-laki</option>
          <option value="P">Perempuan</option>
        </select>

        {(search || rtRw || gender) && (
          <button
            onClick={() => { setSearch(''); setRtRw(''); setGender('') }}
            className="text-xs text-desa-700 font-semibold hover:underline whitespace-nowrap"
          >
            Reset filter
          </button>
        )}
      </div>

      {/* ── Tabel ───────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-auto p-5">
        <div className="card flex flex-col h-full">
          <div className="overflow-auto flex-1">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {['No','Nama Lengkap','NIK','Jaga','L/P','Pekerjaan','Status','Aksi'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap first:rounded-tl-xl last:rounded-tr-xl">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="text-center py-16 text-slate-400 text-sm">Memuat data...</td></tr>
                ) : rows.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-16">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Users size={32} strokeWidth={1} />
                      <p className="text-sm">Tidak ada data ditemukan</p>
                      {(search || rtRw || gender) && (
                        <button onClick={() => { setSearch(''); setRtRw(''); setGender('') }}
                          className="text-xs text-desa-700 font-semibold hover:underline mt-1">
                          Hapus filter
                        </button>
                      )}
                    </div>
                  </td></tr>
                ) : (
                  rows.map((row, i) => (
                    <tr key={row.id} className="border-b border-slate-50 hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs">{(page - 1) * LIMIT + i + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-desa-100 flex items-center justify-center text-[11px] font-bold text-desa-700 flex-shrink-0">
                            {row.nama?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">{row.nama}</p>
                            <p className="text-[10px] text-slate-400">{row.tempat_lahir}, {row.tanggal_lahir ? new Date(row.tanggal_lahir).getFullYear() : '-'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{row.nik}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">
  {row.rt_rw ? `Jaga ${parseInt(row.rt_rw)}` : '-'}
</td>
                      <td className="px-4 py-3">
                        <span className={row.gender === 'L' ? 'badge-blue' : 'badge-gray'} style={row.gender === 'P' ? {background:'#f5d0fe',color:'#7e22ce'} : {}}>
                          {row.gender === 'L' ? 'L' : 'P'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">{row.pekerjaan || '-'}</td>
                      <td className="px-4 py-3">
                        <span className="badge-gray text-[10px]">{row.status_perkawinan}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openEdit(row)}
                            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:border-desa-300 hover:text-desa-700 hover:bg-desa-50 transition"
                            title="Edit"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => setConfirm({ open: true, id: row.id })}
                            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:border-red-300 hover:text-red-600 hover:bg-red-50 transition"
                            title="Hapus"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={p => setPage(p)}
            total={total}
            limit={LIMIT}
          />
        </div>
      </div>

      {/* ── Modal Tambah / Edit ──────────────────────────────────────────── */}
      <Modal
        open={modal.open}
        onClose={() => setModal(m => ({ ...m, open: false }))}
        title={modal.mode === 'add' ? '➕ Tambah Data Penduduk' : '✏️ Edit Data Penduduk'}
        size="lg"
      >
        <div className="grid grid-cols-2 gap-4">
          {/* NIK */}
          <div className="col-span-2">
            <label className="text-xs font-semibold text-slate-700 mb-1 block">NIK <span className="text-red-500">*</span></label>
            <input
              className={`input-field ${errors.nik ? 'border-red-400 focus:border-red-400 focus:ring-red-100' : ''}`}
              placeholder="16 digit NIK"
              maxLength={16}
              value={modal.data.nik}
              onChange={e => setField('nik', e.target.value.replace(/\D/g, ''))}
            />
            {errors.nik && <p className="text-red-500 text-xs mt-1">{errors.nik}</p>}
          </div>

          {/* Nama */}
          <div className="col-span-2">
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Nama Lengkap <span className="text-red-500">*</span></label>
            <input
              className={`input-field ${errors.nama ? 'border-red-400' : ''}`}
              placeholder="Nama sesuai KTP"
              value={modal.data.nama}
              onChange={e => setField('nama', e.target.value)}
            />
            {errors.nama && <p className="text-red-500 text-xs mt-1">{errors.nama}</p>}
          </div>

          {/* Tempat Lahir */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Tempat Lahir</label>
            <input className="input-field" placeholder="Kota" value={modal.data.tempat_lahir} onChange={e => setField('tempat_lahir', e.target.value)} />
          </div>

          {/* Tanggal Lahir */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Tanggal Lahir</label>
            <input type="date" className="input-field" value={modal.data.tanggal_lahir?.split('T')[0] || ''} onChange={e => setField('tanggal_lahir', e.target.value)} />
          </div>

          {/* Gender */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Jenis Kelamin</label>
            <select className="input-field" value={modal.data.gender} onChange={e => setField('gender', e.target.value)}>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>

          {/* Agama */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Agama</label>
            <select className="input-field" value={modal.data.agama} onChange={e => setField('agama', e.target.value)}>
              {AGAMA.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          {/* Pekerjaan */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Pekerjaan</label>
            <input className="input-field" placeholder="Petani, Guru, PNS, ..." value={modal.data.pekerjaan} onChange={e => setField('pekerjaan', e.target.value)} />
          </div>

          {/* RT/RW */}
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">RT / RW <span className="text-red-500">*</span></label>
            <input
              className={`input-field ${errors.rt_rw ? 'border-red-400' : ''}`}
              placeholder="01/01"
              value={modal.data.rt_rw}
              onChange={e => setField('rt_rw', e.target.value)}
            />
            {errors.rt_rw && <p className="text-red-500 text-xs mt-1">{errors.rt_rw}</p>}
          </div>

          {/* Status Perkawinan */}
          <div className="col-span-2">
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Status Perkawinan</label>
            <select className="input-field" value={modal.data.status_perkawinan} onChange={e => setField('status_perkawinan', e.target.value)}>
              {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Alamat */}
          <div className="col-span-2">
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Alamat</label>
            <textarea
              className="input-field resize-none"
              rows={2}
              placeholder="Jl. Kalasey No. ..."
              value={modal.data.alamat}
              onChange={e => setField('alamat', e.target.value)}
            />
          </div>
        </div>

        {/* Footer tombol */}
        <div className="flex justify-end gap-3 mt-5 pt-4 border-t border-slate-100">
          <button
            onClick={() => setModal(m => ({ ...m, open: false }))}
            className="btn-secondary"
            disabled={saving}
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            className="btn-primary disabled:opacity-60"
            disabled={saving}
          >
            {saving ? 'Menyimpan...' : modal.mode === 'add' ? '➕ Tambah Data' : '💾 Simpan Perubahan'}
          </button>
        </div>
      </Modal>

      {/* ── Confirm Delete ───────────────────────────────────────────────── */}
      <ConfirmDialog
        open={confirm.open}
        onClose={() => setConfirm({ open: false, id: null })}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Data Penduduk?"
        message="Data yang dihapus tidak bisa dikembalikan. Yakin ingin menghapus?"
      />

      {/* ── Toast ────────────────────────────────────────────────────────── */}
      <Toast toasts={toasts} remove={remove} />
    </AdminLayout>
  )
}
