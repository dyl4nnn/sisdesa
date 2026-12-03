import { Link } from 'react-router-dom'
import { Building2, Phone, Mail, MapPin } from 'lucide-react'
import logoDesa from '../assets/logo_desa.png';

export default function PublicFooter() {
  return (
    <footer className="bg-desa-900 text-white mt-10">
      <div className="max-w-6xl mx-auto px-5 py-10 grid grid-cols-3 gap-8">
        {/* Brand */}
        <div>
         <div className="flex items-center gap-4">
  <img src={logoDesa} alt="Logo Desa Kalasey Satu" className="h-16 w-auto" />
  <div>
    <p className="font-bold text-lg">Pemerintah Desa Kalasey Satu</p>
    <p className="text-sm text-slate-600">Sistem Informasi Desa</p>
  </div>
</div>
          <p className="text-white/50 text-xs leading-relaxed">
            Portal informasi dan pelayanan publik Desa Kalasey Satu, Kecamatan Mandolang, Kabupaten Minahasa.
          </p>
        </div>

        {/* Kontak */}
        <div>
          <p className="font-bold text-sm mb-3">Kontak</p>
          <div className="space-y-2">
            {[
              [Phone,   '0431-8888-999'],
              [Mail,    'info@kalasey.id'],
              [MapPin,  'Jl. Raya Tanawangko, Desa Kalasey Satu Kab. Minahasa'],
            ].map(([Icon, text]) => (
              <div key={text} className="flex items-center gap-2 text-white/60 text-xs">
                <Icon size={13} className="flex-shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Jam layanan */}
        <div>
          <p className="font-bold text-sm mb-3">Jam Pelayanan</p>
          <div className="space-y-1 text-xs text-white/60">
            <p>Senin – Jumat: 08:00 – 16:00</p>
            <p>Sabtu: 08:00 – 12:00</p>
            <p>Minggu & Hari Libur: Tutup</p>
          </div>
          <div className="mt-4 flex gap-2">
            {['Beranda','Berita','Wisata','Layanan'].map(l => (
              <Link key={l} to={l === 'Beranda' ? '/' : `/${l.toLowerCase()}`}
                className="text-[10px] text-white/50 hover:text-white transition-colors">
                {l}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 text-center py-3 text-[11px] text-white/30">
        © 2025 Desa Kalasey Satu · Sistem Informasi Desa
      </div>
    </footer>
  )
}
