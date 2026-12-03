import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout' // 👈 1. Import AdminLayout dari Canvas
import axios from 'axios'
import { ArrowLeft, PlusCircle, Image } from 'lucide-react'

export default function TambahPasarIkan() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    nama_ikan: '',
    kategori: 'Ikan Segar',
    harga: '',
    satuan: 'Kg',
    deskripsi: '',
    nama_penjual: '',
    no_whatsapp: ''
  })
  const [fotoFile, setFotoFile] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    // Validasi otomatis format WhatsApp agar wa.me tidak error
    let waFormatted = formData.no_whatsapp.trim()
    if (waFormatted.startsWith('0')) {
      waFormatted = '62' + waFormatted.slice(1)
    } else if (waFormatted.startsWith('+')) {
      waFormatted = waFormatted.replace('+', '')
    }

    const data = new FormData()
    data.append('nama_ikan', formData.nama_ikan)
    data.append('kategori', formData.kategori)
    data.append('harga', formData.harga)
    data.append('satuan', formData.satuan)
    data.append('deskripsi', formData.deskripsi)
    data.append('nama_penjual', formData.nama_penjual)
    data.append('no_whatsapp', waFormatted)
    if (fotoFile) {
      data.append('foto', fotoFile)
    }

    try {
      const res = await axios.post('https://sisdesa.alwaysdata.net/api/admin/pasar-ikan', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      alert(res.data.message)
     alert(res.data.message)
// Kosongkan form kembali setelah sukses agar siap diisi jualan baru
setFormData({
  nama_ikan: '',
  kategori: 'Ikan Segar',
  harga: '',
  satuan: 'Kg',
  deskripsi: '',
  nama_penjual: '',
  no_whatsapp: ''
})
setFotoFile(null)
    } catch (err) {
      console.error(err)
      alert('Gagal memposting jualan. Coba cek koneksi backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AdminLayout> {/* 👈 2. Bungkus dengan AdminLayout agar Sidebar & Topbar muncul */}
      
      {/* Header Halaman */}
      <div className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-base font-bold text-slate-900">Post Jualan Pasar</h1>
          <p className="text-xs text-slate-500">Tambahkan komoditas hasil laut, rempah-rempah, atau hasil tani warga</p>
        </div>
        <button onClick={() => navigate(-1)} className="text-slate-500 hover:text-slate-800 flex items-center gap-1 text-xs font-semibold">
          <ArrowLeft size={14} /> Kembali
        </button>
      </div>

      {/* Konten Utama Form dengan Scroll Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
        <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
          
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nama Barang / Hasil Laut</label>
              <input type="text" required placeholder="Contoh: Ikan Cakalang Segar, Gurita, Pisang Goroho" 
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-desa-600"
                value={formData.nama_ikan} onChange={e => setFormData({...formData, nama_ikan: e.target.value})} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Kategori</label>
                <select className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-desa-600 bg-white"
                  value={formData.kategori} onChange={e => setFormData({...formData, kategori: e.target.value})}>
                  <option value="Ikan Segar">🐟 Ikan Segar</option>
                  <option value="Ikan Bakar">🔥 Ikan Bakar/Masak</option>
                  <option value="Rempah-Rempah">🌶️ Rempah-Rempah</option>
                  <option value="Hasil Pertanian">🥬 Hasil Pertanian</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Satuan Jual</label>
                <select className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-desa-600 bg-white"
                  value={formData.satuan} onChange={e => setFormData({...formData, satuan: e.target.value})}>
                  <option value="Kg">Per Kilogram (Kg)</option>
                  <option value="Ekor">Per Ekor</option>
                  <option value="Tali">Per Tali (Tradisional)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Harga (Rupiah)</label>
                <input type="number" required placeholder="Contoh: 35000" 
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-desa-600"
                  value={formData.harga} onChange={e => setFormData({...formData, harga: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nama Penjual / Lapak</label>
                <input type="text" required placeholder="Contoh: Lapak Tante Vonny" 
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-desa-600"
                  value={formData.nama_penjual} onChange={e => setFormData({...formData, nama_penjual: e.target.value})} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">No. WhatsApp Penjual</label>
              <input type="text" required placeholder="Contoh: 08123456789" 
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-desa-600"
                value={formData.no_whatsapp} onChange={e => setFormData({...formData, no_whatsapp: e.target.value})} />
              <p className="text-[10px] text-slate-400 mt-0.5">*Bisa diawali angka 0 atau 62, sistem akan merapikannya otomatis.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Deskripsi / Kondisi Barang</label>
              <textarea rows="2" placeholder="Contoh: Baru diturunkan dari kapal nelayan subuh tadi, mata jernih dan daging kenyal." 
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-desa-600 resize-none"
                value={formData.deskripsi} onChange={e => setFormData({...formData, deskripsi: e.target.value})}></textarea>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Foto Produk</label>
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:bg-slate-50 transition relative">
                <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                  onChange={e => setFotoFile(e.target.files[0])} />
                <div className="flex flex-col items-center gap-1 text-slate-400">
                  <Image size={24} />
                  <span className="text-xs font-medium">
                    {fotoFile ? `File terpilih: ${fotoFile.name}` : 'Klik atau seret foto produk ke sini'}
                  </span>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-desa-700 hover:bg-desa-800 text-white font-bold text-sm py-2.5 rounded-xl flex items-center justify-center gap-2 transition shadow-sm mt-4 disabled:bg-slate-300">
              <PlusCircle size={16} />
              {loading ? 'Sedang Memposting...' : 'Posting Sekarang'}
            </button>

          </form>
        </div>
      </div>
    </AdminLayout>
  )
}