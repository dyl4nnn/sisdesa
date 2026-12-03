import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import PublicNav from '../../components/PublicNav'
import PublicFooter from '../../components/PublicFooter'
import axios from 'axios'
// 🌟 PERBAIKAN: Menambahkan MessageCircle ke daftar ikon lucide
import { ShoppingBag, Phone, Store, Tag, MessageCircle } from 'lucide-react'

export default function PasarIkanPage() {
  const [produk, setProduk] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const timestamp = new Date().getTime();
    axios.get(`https://sisdesa.alwaysdata.net/api/public/pasar-ikan?t=${timestamp}`)
      .then((res) => {
        setProduk(res.data)
      })
      .catch((err) => console.error("Gagal memuat pasar ikan:", err))
      .finally(() => setLoading(false))
  }, [])

  // Fungsi pembeli menghubungi penjual (COD)
  const beliViaWhatsApp = (item) => {
    const pesan = `Halo, saya melihat produk Anda di Website Desa Kalasey Satu.\n\n` +
                  `*Produk:* ${item.nama_ikan}\n` +
                  `*Harga:* Rp ${item.harga.toLocaleString('id-ID')}/${item.satuan}\n` +
                  `*Penjual:* ${item.nama_penjual}\n\n` +
                  `Apakah stok ini masih segar dan tersedia hari ini?`;
                  
    const urlWA = `https://wa.me/${item.no_whatsapp}?text=${encodeURIComponent(pesan)}`;
    window.open(urlWA, '_blank');
  }

  // 🌟 FUNGSI BARU: Mengarahkan warga langsung ke WhatsApp Admin/Perangkat Desa
  const hubungiAdminWA = () => {
    const nomorWA = "6281234567890"; // 📝 GANTI dengan nomor WhatsApp Admin/Perangkat Desa Anda (Wajib diawali 62)
    
    const formatTeks = encodeURIComponent(
      "Halo Admin Pasar Desa Kalasey Satu,\n\n" +
      "Saya warga Desa Kalasey Satu, ingin mendaftarkan komoditas jualan saya di website pasar desa.\n\n" +
      "Berikut data jualan saya:\n" +
      "- Nama Penjual / Lapak: \n" +
      "- Nama Barang / Komoditas: \n" +
      "- Kategori (Ikan Segar / Hasil Pertanian / Rempah): \n" +
      "- Harga & Satuan (Misal: Rp 10.000 / Tali): \n\n" +
      "*(Mohon lampirkan 1 foto produk terbaik Anda setelah pesan ini terkirim)*"
    );
    
    window.open(`https://wa.me/${nomorWA}?text=${formatTeks}`, '_blank');
  }

  const getFallbackEmoji = (kategori) => {
    switch (kategori) {
      case 'Ikan Segar': return '🐟';
      case 'Ikan Bakar': return '🔥';
      case 'Rempah-Rempah': return '🌶️';
      case 'Hasil Pertanian': return '🥬';
      default: return '🛍️';
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicNav />

      {/* Banner Utama - Muncul instan tanpa delay */}
      <div className="bg-gradient-to-br from-desa-800 via-desa-700 to-desa-600 px-5 py-12 text-white shadow-inner">
        <div className="max-w-6xl mx-auto">
          <span className="bg-white/20 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide backdrop-blur-sm">
            UMKM &amp; Potensi Desa
          </span>
          <h1 className="text-2xl md:text-3xl font-bold mt-3 mb-2 tracking-tight">
            Marketplace Pasar Tradisional &amp; Ikan Segar Kalasey
          </h1>
          <p className="text-white/85 text-xs md:text-sm max-w-2xl leading-relaxed">
            Beli ikan segar, hasil pertanian, and rempah-rempah berkualitas langsung dari lapak pedagang lokal pinggir jalan desa kami. Segar, murah, dan tepercaya.
          </p>
        </div>
      </div>

      {/* Konten Utama Katalog */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-5 py-8">
        
        {/* 🌟 BANNER / TOMBOL DAFTAR JUALAN UNTUK WARGA */}
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-emerald-950">Ingin Mempromosikan Hasil Jualan Anda di Sini?</h3>
            <p className="text-xs text-emerald-700/90 mt-1">
              Khusus warga Desa Kalasey Satu, Anda bisa mendaftarkan hasil tani, tangkapan ikan, atau rempah secara gratis melalui Whatsapp Admin.
            </p>
          </div>
          <button
            onClick={hubungiAdminWA}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 transition shrink-0 shadow-sm cursor-pointer border-0"
          >
            <MessageCircle size={15} />
            <span>Daftarkan Jualan Saya</span>
          </button>
        </div>
        
        {loading ? (
          /* SKENARIO 1: JIKA BACKEND SEDANG MEMUAT DATA */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm animate-pulse flex flex-col h-[380px]">
                <div className="h-44 bg-slate-200" />
                <div className="p-4 flex-1 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 rounded w-1/2" />
                  <div className="h-12 bg-slate-200 rounded-xl w-full mt-auto" />
                </div>
              </div>
            ))}
          </div>
        ) : produk.length === 0 ? (
          /* SKENARIO 2: JIKA KONEKSI SELESAI DAN DATA DI DATABASE KOSONG */
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-400 text-sm font-medium shadow-sm">
            🛍️ Belum ada produk jualan yang diposting hari ini.
          </div>
        ) : (
          /* SKENARIO 3: JIKA DATA ADA, TAMPILKAN KARTU PRODUK ASLI */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {produk.map((item) => (
              <div key={item.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
                
                {/* Bagian Foto / Gambar */}
                <div className="h-44 bg-slate-100 flex items-center justify-center overflow-hidden relative">
                  {item.foto ? (
                    <img src={`https://sisdesa.alwaysdata.net/uploads/${item.foto}`} alt={item.nama_ikan} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-5xl select-none">{getFallbackEmoji(item.kategori)}</span>
                  )}
                  <span className="absolute top-3 left-3 bg-desa-600 text-white font-bold text-[9px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    {item.kategori}
                  </span>
                </div>

                {/* Bagian Detail Informasi */}
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-bold text-slate-800 text-base mb-1 line-clamp-1">{item.nama_ikan}</h3>
                  
                  <div className="flex items-center gap-1.5 text-desa-700 font-bold text-lg mb-2">
                    <Tag size={15} />
                    <span>Rp {item.harga.toLocaleString('id-ID')}</span>
                    <span className="text-xs text-slate-400 font-normal">/ {item.satuan}</span>
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed flex-1">
                    {item.deskripsi || 'Produk lokal berkualitas langsung dari pedagang desa Kalasey Satu.'}
                  </p>

                  <div className="border-t border-slate-100 pt-3 mb-3 flex flex-col gap-1 text-[11px] text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Store size={12} className="text-slate-400" />
                      <span>Lapak: <strong className="text-slate-700">{item.nama_penjual}</strong></span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone size={12} className="text-slate-400" />
                      <span>WhatsApp: +{item.no_whatsapp}</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => beliViaWhatsApp(item)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-sm mt-auto border-0 cursor-pointer"
                  >
                    <ShoppingBag size={14} /> Hubungi Penjual (COD)
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
      <PublicFooter />
    </div>
  )
}