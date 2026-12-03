import { useState, useEffect } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import Topbar from '../../components/Topbar'
import Toast, { useToast } from '../../components/Toast'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'
import { Save, Building2, User, Lock } from 'lucide-react'

const SECTION = ({ icon: Icon, title, children }) => (
  <div className="card mb-5">
    <div className="card-header">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-desa-100 flex items-center justify-center">
          <Icon size={15} className="text-desa-700" />
        </div>
        <span className="text-sm font-bold text-slate-900">{title}</span>
      </div>
    </div>
    <div className="card-body">{children}</div>
  </div>
)

const Field = ({ label, error, children }) => (
  <div>
    <label className="text-xs font-semibold text-slate-700 mb-1 block">{label}</label>
    {children}
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
)

export default function PengaturanPage() {
  const { admin } = useAuth()
  const { toasts, toast, remove } = useToast()

  // ── State profil desa ─────────────────────────────────────────────────────
  const [profil, setProfil] = useState({
    nama_desa: 'Kalasey Satu',
    kecamatan: 'Mandolang',
    kabupaten: 'Minahasa',
    provinsi:  'Sulawesi Utara',
    kode_pos:  '95373',
    telepon:   '0431-8888-999',
    email:     'info@kalasey.id',
    url_embed: '', // 🌟 Menyimpan link video background youtube
  })

  // ── State hukum tua ─────────────────────────────────────────────────────
  const [kepala, setKepala] = useState({
    nama_kepala:     'Lelly Tonggari',
    nik_kepala:      '7102136810610001',
    periode_jabatan: '2022 - 2028',
    telepon_kepala:  '+62 812 4567 8901',
    email_kepala:    'kades@kalasey.id',
  })

  // ── State password ────────────────────────────────────────────────────────
  const [pass, setPass] = useState({ lama: '', baru: '', konfirmasi: '' })
  const [passErr, setPassErr] = useState({})

  const [savingProfil, setSavingProfil] = useState(false)
  const [savingKepala, setSavingKepala] = useState(false)
  const [savingPass, setSavingPass]     = useState(false)

  // Fungsi otomatis penyaring ID YouTube untuk Live Preview instan
  const extractVideoId = (url) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : '';
  }

  const videoId = extractVideoId(profil.url_embed);

  // ── Fetch pengaturan ──────────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/pengaturan')
        if (data) {
          setProfil(p => ({
            nama_desa: data.nama_desa || p.nama_desa,
            kecamatan: data.kecamatan || p.kecamatan,
            kabupaten: data.kabupaten || p.kabupaten,
            provinsi:  data.provinsi  || p.provinsi,
            kode_pos:  data.kode_pos  || p.kode_pos,
            telepon:   data.telepon   || p.telepon,
            email:     data.email     || p.email,
            url_embed: data.url_embed || p.url_embed, // 🌟 Mengambil tautan video dari database
          }))
          setKepala(k => ({
            nama_kepala:     data.nama_kepala     || k.nama_kepala,
            nik_kepala:      data.nik_kepala      || k.nik_kepala,
            periode_jabatan: data.periode_jabatan || k.periode_jabatan,
            telepon_kepala:  data.telepon_kepala  || k.telepon_kepala,
            email_kepala:    data.email_kepala    || k.email_kepala,
          }))
        }
      } catch (_) { /* pakai default jika bermasalah */ }
    }
    load()
  }, [])

  // ── Simpan profil desa ────────────────────────────────────────────────────
  const saveProfil = async () => {
    setSavingProfil(true)
    try {
      // Normalisasi otomatis tautan mentah menjadi tautan embed YouTube resmi sebelum diunggah
      let cleanUrl = profil.url_embed;
      if (videoId) {
        cleanUrl = `https://www.youtube.com/embed/${videoId}`;
      }

      await api.put('/pengaturan', { ...profil, url_embed: cleanUrl, ...kepala })
      toast('Profil desa berhasil disimpan ✅')
    } catch (e) {
      toast(e.response?.data?.message || 'Gagal menyimpan profil', 'error')
    } finally {
      setSavingProfil(false)
    }
  }

  // ── Simpan hukum tua ────────────────────────────────────────────────────
  const saveKepala = async () => {
    setSavingKepala(true)
    try {
      await api.put('/pengaturan', { ...profil, ...kepala })
      toast('Data hukum tua berhasil disimpan ✅')
    } catch (e) {
      toast(e.response?.data?.message || 'Gagal menyimpan', 'error')
    } finally {
      setSavingKepala(false)
    }
  }

  // ── Ganti password ────────────────────────────────────────────────────────
  const savePassword = async () => {
    const e = {}
    if (!pass.lama)                    e.lama      = 'Password lama wajib diisi'
    if (!pass.baru)                    e.baru      = 'Password baru wajib diisi'
    if (pass.baru.length < 8)          e.baru      = 'Minimal 8 karakter'
    if (pass.baru !== pass.konfirmasi) e.konfirmasi = 'Password tidak cocok'
    if (Object.keys(e).length) { setPassErr(e); return }
    setPassErr({})
    setSavingPass(true)
    try {
      await api.post('/auth/reset-password', {
        email: admin?.email,
        newPassword: pass.baru,
      })
      toast('Password berhasil diubah ✅')
      setPass({ lama: '', baru: '', konfirmasi: '' })
    } catch (e) {
      toast(e.response?.data?.message || 'Gagal mengubah password', 'error')
    } finally {
      setSavingPass(false)
    }
  }

  const p = (key) => ({ value: profil[key], onChange: e => setProfil(s => ({ ...s, [key]: e.target.value })) })
  const k = (key) => ({ value: kepala[key], onChange: e => setKepala(s => ({ ...s, [key]: e.target.value })) })

  return (
    <AdminLayout>
      <Topbar title="Pengaturan Sistem" subtitle="Konfigurasi informasi desa" />

      <div className="flex-1 overflow-y-auto p-5">
        <div className="grid grid-cols-2 gap-5">

          {/* ── KOLOM KIRI ─────────────────────────────────────────────── */}
          <div>
            <SECTION icon={Building2} title="Profil Desa">
              <div className="grid grid-cols-2 gap-3 mb-3">
                <Field label="Nama Desa">
                  <input className="input-field" placeholder="Nama Desa" {...p('nama_desa')} />
                </Field>
                <Field label="Kode Pos">
                  <input className="input-field" placeholder="95373" {...p('kode_pos')} />
                </Field>
                <Field label="Kecamatan">
                  <input className="input-field" placeholder="Kecamatan" {...p('kecamatan')} />
                </Field>
                <Field label="Kabupaten">
                  <input className="input-field" placeholder="Kabupaten" {...p('kabupaten')} />
                </Field>
                <Field label="Provinsi">
                  <input className="input-field" placeholder="Provinsi" {...p('provinsi')} />
                </Field>
                <Field label="No. Telepon">
                  <input className="input-field" placeholder="0431-xxx-xxx" {...p('telepon')} />
                </Field>
              </div>
              <div className="space-y-3">
                <Field label="Email Desa">
                  <input className="input-field" type="email" placeholder="info@desa.id" {...p('email')} />
                </Field>
              </div>
              
              <div className="flex justify-end mt-4">
                <button onClick={saveProfil} disabled={savingProfil} className="btn-primary disabled:opacity-60">
                  <Save size={14} />
                  {savingProfil ? 'Menyimpan...' : 'Simpan Profil'}
                </button>
              </div>
            </SECTION>

            <SECTION icon={Lock} title="Ubah Password">
              <div className="space-y-3">
                <Field label="Password Lama" error={passErr.lama}>
                  <input
                    type="password"
                    className={`input-field ${passErr.lama ? 'border-red-400' : ''}`}
                    placeholder="••••••••"
                    value={pass.lama}
                    onChange={e => setPass(p => ({ ...p, lama: e.target.value }))}
                  />
                </Field>
                <Field label="Password Baru" error={passErr.baru}>
                  <input
                    type="password"
                    className={`input-field ${passErr.baru ? 'border-red-400' : ''}`}
                    placeholder="Minimal 8 karakter"
                    value={pass.baru}
                    onChange={e => setPass(p => ({ ...p, baru: e.target.value }))}
                  />
                </Field>
                <Field label="Konfirmasi Password Baru" error={passErr.konfirmasi}>
                  <input
                    type="password"
                    className={`input-field ${passErr.konfirmasi ? 'border-red-400' : ''}`}
                    placeholder="Ulangi password baru"
                    value={pass.konfirmasi}
                    onChange={e => setPass(p => ({ ...p, konfirmasi: e.target.value }))}
                  />
                </Field>
              </div>
              {pass.baru && pass.konfirmasi && (
                <div className={`mt-2 text-xs font-semibold flex items-center gap-1
                  ${pass.baru === pass.konfirmasi ? 'text-desa-600' : 'text-red-500'}`}>
                  {pass.baru === pass.konfirmasi ? '✓ Password cocok' : '✗ Password tidak cocok'}
                </div>
              )}
              <div className="flex justify-end mt-4">
                <button onClick={savePassword} disabled={savingPass} className="btn-primary disabled:opacity-60">
                  <Lock size={14} />
                  {savingPass ? 'Menyimpan...' : 'Ubah Password'}
                </button>
              </div>
            </SECTION>
          </div>

          {/* ── KOLOM KANAN ────────────────────────────────────────────── */}
          <div>
            <SECTION icon={User} title="Data Hukum Tua">
              <div className="space-y-3">
                <Field label="Nama Lengkap + Gelar">
                  <input className="input-field" placeholder="Nama Hukum Tua" {...k('nama_kepala')} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="NIK">
                    <input className="input-field" placeholder="16 digit NIK" {...k('nik_kepala')} />
                  </Field>
                  <Field label="Periode Jabatan">
                    <input className="input-field" placeholder="2022 - 2028" {...k('periode_jabatan')} />
                  </Field>
                </div>
                <Field label="No. Telepon">
                  <input className="input-field" placeholder="+62 812 xxxx xxxx" {...k('telepon_kepala')} />
                </Field>
                <Field label="Email">
                  <input className="input-field" type="email" placeholder="kades@desa.id" {...k('email_kepala')} />
                </Field>
              </div>
              <div className="flex justify-end mt-4">
                <button onClick={saveKepala} disabled={savingKepala} className="btn-primary disabled:opacity-60">
                  <Save size={14} />
                  {savingKepala ? 'Menyimpan...' : 'Simpan Data Hukum Tua'}
                </button>
              </div>
            </SECTION>

            {/* Info akun aktif */}
            <div className="card">
              <div className="card-header">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-desa-100 flex items-center justify-center">
                    <User size={15} className="text-desa-700" />
                  </div>
                  <span className="text-sm font-bold text-slate-900">Akun Administrator</span>
                </div>
              </div>
              <div className="card-body">
                <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                  <div className="w-12 h-12 rounded-full bg-desa-700 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {admin?.nama?.charAt(0) || 'A'}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{admin?.nama}</p>
                    <p className="text-xs text-slate-500">{admin?.email}</p>
                    <span className="text-[10px] font-semibold bg-desa-100 text-desa-700 px-2 py-0.5 rounded-full mt-1 inline-block">
                      Administrator
                    </span>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {[
                    ['Nama',  admin?.nama  || '-'],
                    ['Email', admin?.email || '-'],
                    ['Role',  'Administrator'],
                  ].map(([l, v]) => (
                    <div key={l} className="flex justify-between text-sm">
                      <span className="text-slate-500">{l}</span>
                      <span className="font-medium text-slate-800">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Toast toasts={toasts} remove={remove} />
    </AdminLayout>
  )
}