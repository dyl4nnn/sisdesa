import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import axios from 'axios'
import { ArrowLeft, Save, Image } from 'lucide-react'

export default function EditPasarIkan() {
  const navigate = useNavigate()
  const { id } = useParams() // Mengambil ID dari URL browser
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
  const [previewFoto, setPreviewFoto] = useState('')
  const [loading, setLoading] = useState(false)

  // Ambil data jualan lama saat halaman pertama kali dibuka
  useEffect(() => {
    const fetchJualan = async () => {
      try {
        const res = await axios.get(`https://sisdesa.alwaysdata.net/api/admin/pasar-ikan/${id}`)
        setFormData({
          nama_ikan: res.data.nama_ikan,
          kategori: res.data.kategori,
          harga: res.data.harga,
          satuan: res.data.satuan,
          deskripsi: res.data.deskripsi,
          nama_penjual: res.data.nama_penjual,
          no_whatsapp: res.data.no_whatsapp
        })
        if (res.data.foto) {
          setPreviewFoto(`https://sisdesa.alwaysdata.net/uploads/${res.data.foto}`)
        }
      } catch (err) {
        console.error(err)
        alert('Gagal mengambil data jualan.')
      }
    }
    fetchJualan()
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    // Format No WhatsApp
    let waFormatted = formData.no_whatsapp.trim()
    if (waFormatted.startsWith('0')) waFormatted = '62' + waFormatted.slice(1)

    const data = new FormData()
    data.append('nama_ikan', formData.nama_ikan)
    data.append('kategori', formData.kategori)
    data.append('harga', formData.harga)
    data.append('satuan', formData.satuan)
    data.append('deskripsi', formData.deskripsi)
    data.append('nama_penjual', formData.nama_penjual)
    data.append('no_whatsapp', waFormatted)
    if (fotoFile) data.append('foto', fotoFile)

    try {
      const res = await axios.put(`https://sisdesa.alwaysdata.net/api/admin/pasar-ikan/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      alert(res.data.message)
      navigate('/admin/pasar-ikan') // Arahkan kembali ke halaman dashboard kelola pasar admin
    } catch (err) {
      console.error(err)
      alert('Gagal memperbarui jualan.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AdminLayout>
      <div className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-slate-900">Edit Jualan Pasar</h1>
          <p className="text-xs text-slate-500">Perbarui data komoditas pasar warga Desa Kalasey</p>
        </div>
        <button onClick={() => navigate(-1)} className="text-slate-500 hover:text-slate-800 flex items-center gap-1 text-xs font-semibold">
          <ArrowLeft size={14} /> Kembali
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
        <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nama Barang</label>
              <input type="text" required className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none"
                value={formData.nama_ikan} onChange={e => setFormData({...formData, nama_ikan: e.target.value})} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Kategori</label>
                <select className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white"
                  value={formData.kategori} onChange={e => setFormData({...formData, kategori: e.target.value})}>
                  <option value="Ikan Segar">🐟 Ikan Segar</option>
                  <option value="Ikan Bakar">🔥 Ikan Bakar/Masak</option>
                  <option value="Rempah-Rempah">🌶️ Rempah-Rempah</option>
                  <option value="Hasil Pertanian">🥬 Hasil Pertanian</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Satuan Jual</label>
                <select className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white"
                  value={formData.satuan} onChange={e => setFormData({...formData, satuan: e.target.value})}>
                  <option value="Kg">Per Kilogram (Kg)</option>
                  <option value="Ekor">Per Ekor</option>
                  <option value="Tali">Per Tali</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Harga (Rupiah)</label>
                <input type="number" required className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  value={formData.harga} onChange={e => setFormData({...formData, harga: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nama Penjual / Lapak</label>
                <input type="text" required className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                  value={formData.nama_penjual} onChange={e => setFormData({...formData, nama_penjual: e.target.value})} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">No. WhatsApp</label>
              <input type="text" required className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                value={formData.no_whatsapp} onChange={e => setFormData({...formData, no_whatsapp: e.target.value})} />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Deskripsi</label>
              <textarea rows="2" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm resize-none"
                value={formData.deskripsi} onChange={e => setFormData({...formData, deskripsi: e.target.value})}></textarea>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Foto Saat Ini</label>
              {previewFoto && <img src={previewFoto} alt="Preview" className="w-32 h-24 object-cover rounded-xl mb-2 border" />}
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center relative hover:bg-slate-50">
                <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                  onChange={e => setFotoFile(e.target.files[0])} />
                <div className="flex flex-col items-center gap-1 text-slate-400">
                  <Image size={20} />
                  <span className="text-xs font-medium">{fotoFile ? `File baru: ${fotoFile.name}` : 'Pilih foto baru jika ingin mengganti'}</span>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-sm disabled:bg-slate-300">
              <Save size={16} />
              {loading ? 'Menyimpan Perubahan...' : 'Simpan Perubahan'}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  )
}