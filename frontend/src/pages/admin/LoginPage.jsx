import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'
import logoDesa from '../../assets/logo_desa.png';
import { Building2, Mail, Lock, LogIn, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const [form, setForm]       = useState({ email: '', password: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const { login }             = useAuth()
  const navigate              = useNavigate()

  // 1. Tambahkan state untuk menyimpan data statistik
  const [stats, setStats] = useState({ penduduk: 0, kk: 0, wisata: 0, berita: 0 })

  // 2. Tarik data statistik dari backend saat halaman dimuat
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/public/statistik')
        setStats(data)
      } catch (err) {
        console.error("Gagal memuat statistik desa", err)
      }
    }
    fetchStats()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', form)
      login(data)
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal, coba lagi')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen">
      {/* LEFT — Branding */}
      <div className="w-80 bg-gradient-to-b from-desa-900 via-desa-800 to-desa-700 flex flex-col justify-between p-8 flex-shrink-0">
        <div>
          {/* Kode baru */}

<div className="mb-5">
  <img 
    src={logoDesa} 
    alt="Logo Desa" 
    className="w-16 h-16 object-contain" 
  />
</div>
          <h1 className="text-white text-xl font-bold leading-snug mb-2">
            Sistem Informasi<br />Desa Kalasey Satu
          </h1>
          <p className="text-white/50 text-sm">Kabupaten Minahasa<br />Sulawesi Utara</p>

          <div className="mt-8 bg-white/10 rounded-xl p-4 space-y-2">
            <p className="text-white/60 text-xs font-semibold mb-3">📊 Statistik Desa 2025</p>
            {/* 3. Ganti angka manual dengan variabel stats */}
            {[
              ['👥', stats.penduduk, 'Jiwa Penduduk'],
              ['🏠', stats.kk, 'Kepala Keluarga'],
              ['📍', stats.wisata, 'Tempat Wisata'],
              ['📰', stats.berita, 'Berita']
            ].map(([e, n, l]) => (
              <div key={l} className="flex items-center gap-3">
                <span>{e}</span>
                <span className="text-white font-bold text-sm">{n}</span>
                <span className="text-white/50 text-xs">{l}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-white/30 text-xs">© 2025 Desa Kalasey Satu</p>
      </div>

      {/* RIGHT — Form */}
      <div className="flex-1 bg-white flex items-center justify-center p-10">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-bold text-slate-900 mb-1">Selamat datang 👋</h2>
          <p className="text-slate-500 text-sm mb-8">Masuk ke panel administrasi desa</p>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2.5 mb-4 text-sm">
              <AlertCircle size={15} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">Alamat Email</label>
              <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden focus-within:border-desa-500 focus-within:ring-2 focus-within:ring-desa-100">
                <Mail size={15} className="ml-3 text-slate-400 flex-shrink-0" />
                <input type="email" className="flex-1 px-2 py-2.5 text-sm outline-none" placeholder="admin@kalasey.id"
                  value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1 block">Password</label>
              <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden focus-within:border-desa-500 focus-within:ring-2 focus-within:ring-desa-100">
                <Lock size={15} className="ml-3 text-slate-400 flex-shrink-0" />
                <input type="password" className="flex-1 px-2 py-2.5 text-sm outline-none" placeholder="••••••••"
                  value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full btn-primary justify-center py-3 text-sm rounded-lg disabled:opacity-60">
              <LogIn size={16} />
              {loading ? 'Memproses...' : 'Masuk ke Sistem'}
            </button>
          </form>

          <div className="mt-5 p-3 bg-desa-50 border border-desa-200 rounded-lg text-xs text-desa-700 text-center">
            Hanya perangkat desa yang berwenang
          </div>
        </div>
      </div>
    </div>
  )
}