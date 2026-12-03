import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Users, Newspaper, MessageSquare,
  Coins, MapPin, Settings, LogOut, Building2, FileText, Store,
  Megaphone // 🌟 1. Ditambahkan ikon Megaphone di sini
} from 'lucide-react'
import logoDesa from '../assets/logo_desa.png';

const navItems = [
  { group: 'Utama',
    items: [
      { to: '/admin/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/admin/video-profil', icon: Building2,       label: 'Profil Desa' }, 
      { to: '/admin/pengumuman',   icon: Megaphone,       label: 'Pengumuman Beranda' }, // 🌟 2. Disisipkan di grup Utama
      { to: '/admin/penduduk',     icon: Users,           label: 'Data Penduduk' },
      { to: '/admin/berita',       icon: Newspaper,       label: 'Kelola Berita' },
    ]
  },
  
  { group: 'Layanan',
    items: [
      { to: '/admin/konsultasi',  icon: MessageSquare,   label: 'Konsultasi', badge: true },
      { to: '/admin/surat',       icon: FileText,        label: 'Permintaan Surat' },
      { to: '/admin/anggaran',    icon: Coins,           label: 'Anggaran' },
    ]
  },
  { group: 'Pasar Desa', 
    items: [
      { to: '/admin/pasar-ikan', icon: Store, label: 'Kelola Pasar Desa' }, 
    ]
  },
  { group: 'Wisata',
    items: [
      { to: '/admin/wisata',      icon: MapPin,          label: 'Tempat Wisata' },
    ]
  },
  { group: 'Sistem',
    items: [
      { to: '/admin/pengaturan',  icon: Settings,        label: 'Pengaturan' },
    ]
  },
]

export default function AdminLayout({ children }) {
  const { pathname } = useLocation()
  const { admin, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* SIDEBAR */}
      <aside className="w-52 bg-desa-900 flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="p-4 border-b border-white/10 flex items-center gap-3">
          <img src={logoDesa} alt="Logo Desa" className="h-10 w-auto flex-shrink-0" />
          <div>
            <p className="text-white text-xs font-semibold leading-tight">Desa Kalasey Satu</p>
            <p className="text-white/40 text-[10px]">Kab. Minahasa</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 overflow-y-auto">
          {navItems.map((group) => (
            <div key={group.group} className="mb-3">
              <p className="text-white/30 text-[9px] font-bold uppercase tracking-widest px-2 mb-1">
                {group.group}
              </p>
              {group.items.map(({ to, icon: Icon, label, badge }) => {
                const active = pathname.startsWith(to)
                
                return (
                  <Link key={to} to={to}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-lg mb-0.5 transition-colors
                      ${active ? 'bg-desa-700 text-white' : 'text-white/60 hover:bg-white/8 hover:text-white'}`}>
                    <Icon size={15} className="flex-shrink-0" />
                    <span className="text-xs font-medium">{label}</span>
                    {badge && <span className="ml-auto bg-desa-500 text-desa-900 text-[9px] font-bold px-1.5 py-0.5 rounded-full">3</span>}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-full bg-desa-700 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
              {admin?.nama?.charAt(0) || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-[11px] font-semibold truncate">{admin?.nama}</p>
              <p className="text-white/40 text-[10px]">Administrator</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-white/60 hover:text-red-400 hover:bg-red-400/10 transition-colors text-xs">
            <LogOut size={13} /> Keluar
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="flex-1 flex flex-col overflow-hidden bg-slate-100">
        {children}
      </main>
    </div>
  )
}