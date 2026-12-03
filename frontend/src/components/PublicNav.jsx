import { Link, useLocation } from 'react-router-dom'
import { Building2, Menu, X } from 'lucide-react'
import { useState } from 'react'
import logoDesa from '../assets/logo_desa.png';

const LINKS = [
    { to: '/',        label: 'Beranda' },
    { to: '/profil',  label: 'Profil Desa' }, 
    { to: '/berita',  label: 'Berita' },
    { to: '/wisata',  label: 'Wisata' },
    { to: '/pasar-ikan', label: 'Pasar Ikan' }, // Otomatis mendaftarkan menu baru
    { to: '/layanan', label: 'Layanan' },
    { to: '/anggaran', label: 'Anggaran' },
]

export default function PublicNav() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  const isActive = (to) =>
    to === '/' ? pathname === '/' : pathname.startsWith(to)

  return (
    <nav className="bg-desa-700 sticky top-0 z-50 shadow-md">
      <div className="max-w-6xl mx-auto px-5 flex items-center h-12 gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <img src={logoDesa} alt="Logo Desa Kalasey Satu" className="h-8 w-auto" />
          <span className="text-white font-bold text-sm">Desa Kalasey Satu</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1 ml-auto">
          {LINKS.map(l => (
            <Link key={l.to} to={l.to}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors
                ${isActive(l.to)
                  ? 'bg-white/20 text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/10'}`}>
              {l.label}
            </Link>
          ))}
          <Link to="/login"
            className="ml-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-desa-700 hover:bg-desa-50 transition-colors">
            Login Admin
          </Link>
        </div>

        {/* Mobile menu btn */}
        <button onClick={() => setOpen(o => !o)} className="md:hidden ml-auto text-white">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden bg-desa-800 px-5 py-3 space-y-1">
          {LINKS.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-medium
                ${isActive(l.to) ? 'bg-white/20 text-white' : 'text-white/70'}`}>
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}