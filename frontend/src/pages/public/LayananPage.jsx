import { useState } from 'react'
import PublicNav from '../../components/PublicNav'
import PublicFooter from '../../components/PublicFooter'
import api from '../../lib/api'
import ChatKonsultasi from '../../components/ChatKonsultasi';
import { MessageSquare, FileText, Send, CheckCircle, Search, Clock, RefreshCw, FileSearch } from 'lucide-react'

const JENIS_SURAT = [
  'Surat Keterangan Domisili','Surat Keterangan Tidak Mampu',
  'Surat Pengantar KTP','Surat Pengantar KK',
  'Surat Keterangan Usaha','Surat Keterangan Kelahiran',
  'Surat Keterangan Kematian','Surat Keterangan Pindah',
  'Surat Keterangan Belum Menikah','Surat Pengantar Nikah',
]

const KATEGORI_K = [
  'Administrasi Kependudukan','Program Bantuan Sosial',
  'Infrastruktur & Tata Ruang','Informasi Wisata','Lainnya',
]

function SuccessCard({ type, onReset }) {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 bg-desa-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <CheckCircle size={32} className="text-desa-700" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-2">
        {type === 'konsultasi' ? 'Konsultasi Terkirim!' : 'Permohonan Terkirim!'}
      </h3>
      <p className="text-sm text-slate-500 mb-2 max-w-xs mx-auto">
        {type === 'konsultasi'
          ? 'Pesan Anda telah diterima. Kami akan merespons pesan Anda pada jam kerja pelayanan kantor desa.'
          : 'Permohonan surat Anda telah diterima. Silakan datang ke kantor desa untuk pengambilan.'}
      </p>
      <p className="text-xs text-desa-700 font-semibold mb-5">
        💡 Gunakan tab <strong>"Cek Status"</strong> untuk memantau balasan
      </p>
      <button onClick={onReset} className="px-6 py-2.5 bg-desa-700 text-white rounded-xl text-sm font-semibold hover:bg-desa-800 transition">
        Kirim Lagi
      </button>
    </div>
  )
}

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = (Date.now() - new Date(dateStr)) / 1000
  if (diff < 60)     return 'Baru saja'
  if (diff < 3600)   return `${Math.floor(diff/60)} menit lalu`
  if (diff < 86400)  return `${Math.floor(diff/3600)} jam lalu`
  return new Date(dateStr).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' })
}

// ── KOMPONEN CEK STATUS ───────────────────────────────────────────────────────
function CekStatusTab() {
  const [telepon, setTelepon] = useState('')
  const [email,   setEmail]   = useState('')
  const [hasil,   setHasil]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [searched, setSearched] = useState(false)

  const handleCek = async () => {
    if (!telepon.trim() && !email.trim()) {
      setError('Masukkan nomor telepon atau email yang digunakan saat konsultasi')
      return
    }
    setError('')
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (telepon.trim()) params.append('telepon', telepon.trim())
      if (email.trim())   params.append('email',   email.trim())
      const { data } = await api.get(`/konsultasi/cek?${params}`)
      setHasil(data)
      setSearched(true)
    } catch (e) {
      setError(e.response?.data?.message || 'Gagal mengambil data')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <h2 className="font-bold text-slate-900 mb-1 flex items-center gap-2">
        <Search size={18} className="text-desa-700" /> Cek Status Konsultasi
      </h2>
      <p className="text-xs text-slate-500 mb-5">
        Masukkan nomor telepon atau email yang Anda gunakan saat mengirim konsultasi
      </p>

      {/* Form cek */}
      <div className="bg-slate-50 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">Nomor Telepon</label>
            <input
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition bg-white"
              placeholder="08xx-xxxx-xxxx"
              value={telepon}
              onChange={e => setTelepon(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCek()}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">atau Email</label>
            <input
              type="email"
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition bg-white"
              placeholder="email@contoh.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCek()}
            />
          </div>
        </div>
        {error && <p className="text-red-500 text-xs mb-3">{error}</p>}
        <button
          onClick={handleCek}
          disabled={loading}
          className="w-full bg-desa-700 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-desa-800 transition disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading
            ? <><RefreshCw size={14} className="animate-spin" /> Mencari...</>
            : <><Search size={14} /> Cek Status</>}
        </button>
      </div>

      {/* Hasil */}
      {searched && (
        hasil === null || hasil.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <MessageSquare size={32} strokeWidth={1} className="mx-auto mb-2" />
            <p className="text-sm font-semibold">Tidak ada konsultasi ditemukan</p>
            <p className="text-xs mt-1">Pastikan nomor telepon/email sesuai yang digunakan saat konsultasi</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs font-semibold text-slate-500">{hasil.length} konsultasi ditemukan</p>
            {hasil.map((item) => (
              <div key={item.id}
                className={`border rounded-xl overflow-hidden transition-all
                  ${item.status === 'selesai' ? 'border-desa-200 bg-desa-50/30' : 'border-amber-200 bg-amber-50/30'}`}>
                {/* Header kartu */}
                <div className={`flex items-center justify-between px-4 py-2.5
                  ${item.status === 'selesai' ? 'bg-desa-100/60' : 'bg-amber-100/60'}`}>
                  <div className="flex items-center gap-2">
                    {item.status === 'selesai'
                      ? <CheckCircle size={14} className="text-desa-700" />
                      : <Clock size={14} className="text-amber-600" />}
                    <span className={`text-xs font-bold ${item.status === 'selesai' ? 'text-desa-700' : 'text-amber-700'}`}>
                      {item.status === 'selesai' ? 'Sudah Dibalas' : 'Menunggu Balasan'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-slate-500">
                    {item.kategori && <span className="bg-white px-2 py-0.5 rounded-full border border-slate-200">{item.kategori}</span>}
                    <span>{timeAgo(item.tanggal)}</span>
                  </div>
                </div>

                <div className="p-4 space-y-3">
{/* Fitur Chat Warga (Menggantikan pesan statis) */}
                  <ChatKonsultasi konsultasiId={item.id} isUserAdmin={false} />
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  )
}

// ── CEK STATUS SURAT ─────────────────────────────────────────────────────────
const STATUS_SURAT = {
  menunggu: { label: 'Menunggu Diproses', color: 'bg-amber-100 text-amber-700',  border: 'border-amber-200', icon: Clock,        bg: 'bg-amber-50',  desc: 'Permohonan Anda telah diterima dan sedang menunggu diproses oleh perangkat desa.' },
  diproses: { label: 'Sedang Diproses',   color: 'bg-blue-100 text-blue-700',    border: 'border-blue-200',  icon: RefreshCw,    bg: 'bg-blue-50',   desc: 'Permohonan Anda sedang diproses. Harap datang ke kantor desa untuk konfirmasi.' },
  selesai:  { label: 'Surat Selesai',     color: 'bg-desa-100 text-desa-700',    border: 'border-desa-200',  icon: CheckCircle,  bg: 'bg-desa-50',   desc: 'Surat Anda sudah selesai dibuat! Silakan datang ke kantor desa untuk pengambilan.' },
  ditolak:  { label: 'Ditolak',           color: 'bg-red-100 text-red-700',      border: 'border-red-200',   icon: FileSearch,   bg: 'bg-red-50',    desc: 'Permohonan Anda tidak dapat diproses. Lihat catatan admin di bawah.' },
}

function CekStatusSurat() {
  const [nik,     setNik]     = useState('')
  const [telepon, setTelepon] = useState('')
  const [hasil,   setHasil]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [searched,setSearched]= useState(false)

  const handleCek = async () => {
    if (!nik.trim() && !telepon.trim()) {
      setError('Masukkan NIK atau nomor telepon yang digunakan saat mengajukan surat')
      return
    }
    setError(''); setLoading(true)
    try {
      const params = new URLSearchParams()
      if (nik.trim())     params.append('nik',     nik.trim())
      if (telepon.trim()) params.append('telepon', telepon.trim())
      const { data } = await api.get(`/surat/cek?${params}`)
      setHasil(data)
      setSearched(true)
    } catch (e) {
      setError(e.response?.data?.message || 'Gagal mengambil data')
    } finally { setLoading(false) }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <h2 className="font-bold text-slate-900 mb-1 flex items-center gap-2">
        <FileSearch size={18} className="text-slate-700" /> Cek Status Permohonan Surat
      </h2>
      <p className="text-xs text-slate-500 mb-5">
        Masukkan NIK atau nomor telepon yang digunakan saat mengajukan permohonan surat
      </p>

      {/* Form */}
      <div className="bg-slate-50 rounded-xl p-4 mb-5">
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">NIK</label>
            <input
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100 transition bg-white"
              placeholder="16 digit NIK" maxLength={16}
              value={nik} onChange={e => setNik(e.target.value.replace(/\D/,''))}
              onKeyDown={e => e.key === 'Enter' && handleCek()}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 mb-1 block">atau No. Telepon</label>
            <input
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-100 transition bg-white"
              placeholder="08xx-xxxx-xxxx"
              value={telepon} onChange={e => setTelepon(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCek()}
            />
          </div>
        </div>
        {error && <p className="text-red-500 text-xs mb-3">{error}</p>}
        <button onClick={handleCek} disabled={loading}
          className="w-full bg-slate-700 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-slate-800 transition disabled:opacity-60 flex items-center justify-center gap-2">
          {loading
            ? <><RefreshCw size={14} className="animate-spin" /> Mencari...</>
            : <><Search size={14} /> Cek Status Surat</>}
        </button>
      </div>

      {/* Hasil */}
      {searched && (
        !hasil || hasil.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <FileText size={32} strokeWidth={1} className="mx-auto mb-2" />
            <p className="text-sm font-semibold">Tidak ada permohonan ditemukan</p>
            <p className="text-xs mt-1">Pastikan NIK atau telepon sesuai yang digunakan saat mengajukan</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs font-semibold text-slate-500">{hasil.length} permohonan ditemukan</p>
            {hasil.map((item) => {
              const st = STATUS_SURAT[item.status] || STATUS_SURAT.menunggu
              const Icon = st.icon
              return (
                <div key={item.id} className={`border rounded-xl overflow-hidden ${st.border}`}>
                  {/* Header */}
                  <div className={`flex items-center justify-between px-4 py-3 ${st.bg}`}>
                    <div className="flex items-center gap-2">
                      <Icon size={16} className={st.color.split(' ')[1]} />
                      <span className={`text-xs font-bold ${st.color.split(' ')[1]}`}>{st.label}</span>
                    </div>
                    <span className="text-[10px] text-slate-500">{timeAgo(item.tanggal)}</span>
                  </div>

                  <div className="p-4 space-y-3">
                    {/* Info surat */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Jenis Surat</p>
                        <p className="text-sm font-semibold text-slate-800">{item.jenis_surat}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Nama</p>
                        <p className="text-sm font-semibold text-slate-800">{item.nama}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Keperluan</p>
                        <p className="text-sm text-slate-600">{item.keperluan || '-'}</p>
                      </div>
                    </div>

                    {/* Status info */}
                    <div className={`rounded-xl px-4 py-3 ${st.bg} border ${st.border}`}>
                      <div className="flex items-start gap-2">
                        <Icon size={15} className={`${st.color.split(' ')[1]} flex-shrink-0 mt-0.5`} />
                        <div>
                          <p className={`text-xs font-bold ${st.color.split(' ')[1]}`}>{st.label}</p>
                          <p className="text-xs text-slate-600 mt-0.5">{st.desc}</p>
                          {item.tanggal_selesai && (
                            <p className="text-[10px] text-slate-500 mt-1">
                              Selesai: {new Date(item.tanggal_selesai).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Catatan admin */}
                    {item.catatan_admin && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Catatan dari Perangkat Desa</p>
                        <p className="text-sm text-slate-700 leading-relaxed">{item.catatan_admin}</p>
                      </div>
                    )}

                    {/* CTA kalau selesai */}
                    {item.status === 'selesai' && (
                      <div className="bg-desa-700 rounded-xl px-4 py-3 flex items-center gap-3">
                        <span className="text-2xl">🎉</span>
                        <div>
                          <p className="text-white font-bold text-sm">Surat siap diambil!</p>
                          <p className="text-white/70 text-xs">Datang ke Kantor Desa Kalasey Satu, bawa KTP asli</p>
                          <p className="text-white/60 text-[10px] mt-1">Jam: Senin–Jumat 08:00–16:00</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )
      )}
    </div>
  )
}

// ── HALAMAN UTAMA ─────────────────────────────────────────────────────────────
export default function LayananPage() {
  const [tab, setTab] = useState('konsultasi')

  // ── State konsultasi ───────────────────────────────────────────────────────
  const [kForm, setKForm] = useState({ nama:'', telepon:'', email:'', kategori:'', rt_rw:'', pesan:'' })
  const [kErr,  setKErr]  = useState({})
  const [kSend, setKSend] = useState(false)
  const [kDone, setKDone] = useState(false)

  const validateK = () => {
    const e = {}
    if (!kForm.nama.trim())    e.nama     = 'Nama wajib diisi'
    if (!kForm.telepon.trim()) e.telepon  = 'Telepon wajib diisi'
    if (!kForm.kategori)       e.kategori = 'Pilih kategori'
    if (!kForm.pesan.trim())   e.pesan    = 'Pesan wajib diisi'
    return e
  }

  const submitKonsultasi = async () => {
    const e = validateK()
    if (Object.keys(e).length) { setKErr(e); return }
    setKErr({}); setKSend(true)
    try {
      await api.post('/konsultasi', kForm)
      setKDone(true)
      setKForm({ nama:'', telepon:'', email:'', kategori:'', rt_rw:'', pesan:'' })
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengirim')
    } finally { setKSend(false) }
  }

// ── State surat ────────────────────────────────────────────────────────────
  const [sForm, setSForm] = useState({ nama:'', nik:'', telepon:'', rt_rw:'', alamat:'', jenis_surat:'', keperluan:'' })
  const [fileKtp, setFileKtp] = useState(null) // TAMBAHAN: State untuk simpan file KTP
  const [sErr,  setSErr]  = useState({})
  const [sSend, setSSend] = useState(false)
  const [sDone, setSDone] = useState(false)

  const validateS = () => {
    const e = {}
    if (!sForm.nama.trim())      e.nama        = 'Nama wajib diisi'
    if (!sForm.jenis_surat)      e.jenis_surat = 'Pilih jenis surat'
    if (!sForm.keperluan.trim()) e.keperluan   = 'Keperluan wajib diisi'
    if (!fileKtp)                e.fileKtp     = 'Foto KTP wajib diunggah' // TAMBAHAN: Validasi file KTP
    return e
  }

  const submitSurat = async () => {
    const e = validateS()
    if (Object.keys(e).length) { setSErr(e); return }
    setSErr({}); setSSend(true)

    // TAMBAHAN: Menggunakan FormData agar bisa kirim file gambar
    const formDataToSend = new FormData();
    formDataToSend.append('nama', sForm.nama);
    formDataToSend.append('nik', sForm.nik);
    formDataToSend.append('telepon', sForm.telepon);
    formDataToSend.append('rt_rw', sForm.rt_rw);
    formDataToSend.append('alamat', sForm.alamat);
    formDataToSend.append('jenis_surat', sForm.jenis_surat);
    formDataToSend.append('keperluan', sForm.keperluan);
    formDataToSend.append('fileKtp', fileKtp);

    try {
      await api.post('/surat', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' } // Header wajib untuk file
      })
      setSDone(true)
      setSForm({ nama:'', nik:'', telepon:'', rt_rw:'', alamat:'', jenis_surat:'', keperluan:'' })
      setFileKtp(null) // Reset file KTP
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengirim permohonan')
    } finally { setSSend(false) }
  }

  const kf = (key) => ({ value: kForm[key], onChange: e => setKForm(p => ({ ...p, [key]: e.target.value })) })
  const sf = (key) => ({ value: sForm[key], onChange: e => setSForm(p => ({ ...p, [key]: e.target.value })) })
  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNav />

      {/* Hero */}
      <div className="bg-gradient-to-r from-desa-900 to-desa-700 px-5 py-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-bold text-white mb-1">Layanan Warga</h1>
          <p className="text-white/60 text-sm">Konsultasi, permohonan surat, dan cek status layanan</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 py-8">

        {/* Info kontak */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {[['📞','Telepon','0431-8888-999'],['🕐','Jam Layanan','Sen–Jum 08:00–16:00'],['📍','Lokasi','Kantor Desa Kalasey Satu'],['📧','Email','info@kalasey.id']].map(([e,l,v]) => (
            <div key={l} className="bg-desa-50 border border-desa-200 rounded-xl p-3 flex items-center gap-3">
              <span className="text-xl">{e}</span>
              <div>
                <p className="text-[10px] text-slate-500">{l}</p>
                <p className="text-sm font-semibold text-slate-800">{v}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tab */}
        <div className="grid grid-cols-2 gap-2 mb-2">
          {[
            ['konsultasi', MessageSquare, 'Konsultasi'],
            ['surat',      FileText,      'Permohonan Surat'],
          ].map(([id, Icon, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition justify-center
                ${tab === id ? 'bg-desa-700 text-white border-desa-700' : 'bg-white text-slate-600 border-slate-200 hover:border-desa-300'}`}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 mb-5">
          {[
            ['cek',       Search,        'Cek Status Konsultasi'],
            ['cek-surat', FileSearch,    'Cek Status Surat'],
          ].map(([id, Icon, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition justify-center
                ${tab === id ? 'bg-slate-700 text-white border-slate-700' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400'}`}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {/* ── FORM KONSULTASI ──────────────────────────────────────────── */}
        {tab === 'konsultasi' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <MessageSquare size={18} className="text-desa-700" /> Form Konsultasi
            </h2>
            {kDone ? <SuccessCard type="konsultasi" onReset={() => setKDone(false)} /> : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 mb-1 block">Nama Lengkap *</label>
                    <input className={`w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition ${kErr.nama ? 'border-red-400' : 'border-slate-200'}`} placeholder="Nama sesuai KTP" {...kf('nama')} />
                    {kErr.nama && <p className="text-red-500 text-xs mt-1">{kErr.nama}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 mb-1 block">No. Telepon *</label>
                    <input className={`w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition ${kErr.telepon ? 'border-red-400' : 'border-slate-200'}`} placeholder="08xx-xxxx-xxxx" {...kf('telepon')} />
                    {kErr.telepon && <p className="text-red-500 text-xs mt-1">{kErr.telepon}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 mb-1 block">Email (opsional)</label>
                    <input type="email" className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition" placeholder="email@contoh.com" {...kf('email')} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 mb-1 block">RT / RW</label>
                    <input className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition" placeholder="01/01" {...kf('rt_rw')} />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Kategori *</label>
                  <select className={`w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition ${kErr.kategori ? 'border-red-400' : 'border-slate-200'}`} {...kf('kategori')}>
                    <option value="">Pilih kategori...</option>
                    {KATEGORI_K.map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                  {kErr.kategori && <p className="text-red-500 text-xs mt-1">{kErr.kategori}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Pesan *</label>
                  <textarea rows={4} className={`w-full border rounded-xl px-3 py-2.5 text-sm outline-none resize-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition leading-relaxed ${kErr.pesan ? 'border-red-400' : 'border-slate-200'}`} placeholder="Tuliskan pertanyaan Anda..." {...kf('pesan')} />
                  {kErr.pesan && <p className="text-red-500 text-xs mt-1">{kErr.pesan}</p>}
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-700">
                  💡 Simpan nomor telepon yang Anda masukkan — gunakan di tab <strong>Cek Status</strong> untuk melihat balasan
                </div>
                <button onClick={submitKonsultasi} disabled={kSend} className="w-full bg-desa-700 text-white py-3 rounded-xl font-bold text-sm hover:bg-desa-800 transition disabled:opacity-60 flex items-center justify-center gap-2">
                  <Send size={15} /> {kSend ? 'Mengirim...' : 'Kirim Konsultasi'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── FORM SURAT ────────────────────────────────────────────────── */}
        {tab === 'surat' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <FileText size={18} className="text-desa-700" /> Form Permohonan Surat
            </h2>
            {sDone ? <SuccessCard type="surat" onReset={() => setSDone(false)} /> : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Jenis Surat *</label>
                  <select className={`w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition ${sErr.jenis_surat ? 'border-red-400' : 'border-slate-200'}`} {...sf('jenis_surat')}>
                    <option value="">Pilih jenis surat...</option>
                    {JENIS_SURAT.map(j => <option key={j} value={j}>{j}</option>)}
                  </select>
                  {sErr.jenis_surat && <p className="text-red-500 text-xs mt-1">{sErr.jenis_surat}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 mb-1 block">Nama Lengkap *</label>
                    <input className={`w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition ${sErr.nama ? 'border-red-400' : 'border-slate-200'}`} placeholder="Nama sesuai KTP" {...sf('nama')} />
                    {sErr.nama && <p className="text-red-500 text-xs mt-1">{sErr.nama}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 mb-1 block">NIK</label>
                    <input className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition" placeholder="16 digit NIK" maxLength={16} {...sf('nik')} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 mb-1 block">No. Telepon</label>
                    <input className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition" placeholder="08xx-xxxx-xxxx" {...sf('telepon')} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 mb-1 block">RT / RW</label>
                    <input className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition" placeholder="01/01" {...sf('rt_rw')} />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Alamat</label>
                  <input className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition" placeholder="Jl. Kalasey No. ..." {...sf('alamat')} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Keperluan *</label>
                  <textarea rows={3} className={`w-full border rounded-xl px-3 py-2.5 text-sm outline-none resize-none focus:border-desa-500 focus:ring-2 focus:ring-desa-100 transition leading-relaxed ${sErr.keperluan ? 'border-red-400' : 'border-slate-200'}`} placeholder="Jelaskan keperluan..." {...sf('keperluan')} />
                  {sErr.keperluan && <p className="text-red-500 text-xs mt-1">{sErr.keperluan}</p>}
                </div>
                {/* TAMBAHAN: Upload KTP */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">Upload Foto KTP (Verifikasi) *</label>
                  <input 
                    type="file" 
                    accept="image/jpeg, image/png"
                    onChange={(e) => setFileKtp(e.target.files[0])}
                    className={`w-full border rounded-xl px-3 py-2 text-sm outline-none bg-white transition ${sErr.fileKtp ? 'border-red-400' : 'border-slate-200'}`}
                  />
                  {sErr.fileKtp && <p className="text-red-500 text-xs mt-1">{sErr.fileKtp}</p>}
                  <p className="text-[10px] text-slate-500 mt-1">Pilih file berformat JPG/PNG (Maksimal 2MB).</p>
                </div>
                {/* AKHIR TAMBAHAN */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                  ⚠️ Setelah mengajukan, harap datang ke kantor desa dengan KTP dan dokumen pendukung.
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-700">
                  💡 Simpan NIK atau nomor telepon Anda — gunakan di tab <strong>"Cek Status Surat"</strong> untuk memantau perkembangan permohonan
                </div>
                <button onClick={submitSurat} disabled={sSend} className="w-full bg-desa-700 text-white py-3 rounded-xl font-bold text-sm hover:bg-desa-800 transition disabled:opacity-60 flex items-center justify-center gap-2">
                  <Send size={15} /> {sSend ? 'Mengirim...' : 'Ajukan Permohonan'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── CEK STATUS KONSULTASI ─────────────────────────────────────── */}
        {tab === 'cek' && <CekStatusTab />}

        {/* ── CEK STATUS SURAT ──────────────────────────────────────────── */}
        {tab === 'cek-surat' && <CekStatusSurat />}

      </div>
      <PublicFooter />
    </div>
  )
}
