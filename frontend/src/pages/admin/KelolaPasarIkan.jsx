import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout'
import axios from 'axios'
import { Plus, Edit, Trash2, ShoppingBag } from 'lucide-react'

export default function KelolaPasarIkan() {
  const navigate = useNavigate()
  const [jualanList, setJualanList] = useState([])
  const [loading, setLoading] = useState(true)

  // 1. Ambil semua data jualan dari backend khusus rute admin
  const fetchJualan = async () => {
    try {
      setLoading(true)
      const res = await axios.get('https://sisdesa.alwaysdata.net/api/admin/pasar-ikan')
      // Karena backend admin mengembalikan objek { data: rows }, kita ambil res.data.data
      setJualanList(res.data.data || [])
    } catch (err) {
      console.error(err)
      alert('Gagal mengambil data pasar ikan.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJualan()
  }, [])

  // 2. Fungsi Hapus Jualan beserta berkas foto fisiknya
  const handleDelete = async (id, nama) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus "${nama}"? Foto produk juga akan dihapus permanen.`)) {
      try {
        const res = await axios.delete(`https://sisdesa.alwaysdata.net/api/admin/pasar-ikan/${id}`)
        alert(res.data.message)
        fetchJualan() // Refresh daftar tabel setelah berhasil menghapus
      } catch (err) {
        console.error(err)
        alert('Gagal menghapus jualan.')
      }
    }
  }

  return (
    <AdminLayout>
      {/* Header Dashboard Kelola */}
      <div className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-base font-bold text-slate-900">Kelola Pasar Desa</h1>
          <p className="text-xs text-slate-500">Daftar manajemen komoditas jualan pasar warga Desa Kalasey Satu</p>
        </div>
        <button 
          onClick={() => navigate('/admin/pasar-ikan/tambah')} 
          className="bg-desa-700 hover:bg-desa-800 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
        >
          <Plus size={14} /> Tambah Jualan
        </button>
      </div>

      {/* Area Tabel Data */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-6 text-center text-sm text-slate-500 font-medium">Memuat data pasar...</div>
          ) : jualanList.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center gap-2 text-slate-400">
              <ShoppingBag size={40} className="stroke-[1.5]" />
              <p className="text-sm font-medium">Belum ada data jualan pasar yang diposting.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider">
                    <th className="px-6 py-3">Foto</th>
                    <th className="px-6 py-3">Nama Barang</th>
                    <th className="px-6 py-3">Kategori</th>
                    <th className="px-6 py-3">Harga</th>
                    <th className="px-6 py-3">Penjual / Lapak</th>
                    <th className="px-6 py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  {jualanList.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-3">
                        {item.foto ? (
                          <img 
                            src={`https://sisdesa.alwaysdata.net/uploads/${item.foto}`} 
                            alt={item.nama_ikan} 
                            className="w-14 h-10 object-cover rounded-lg border border-slate-200 bg-slate-100"
                          />
                        ) : (
                          <div className="w-14 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-[10px] text-slate-400 border">No Pic</div>
                        )}
                      </td>
                      <td className="px-6 py-3 font-semibold text-slate-900">{item.nama_ikan}</td>
                      <td className="px-6 py-3 text-xs"><span className="px-2 py-0.5 bg-slate-100 rounded-full border border-slate-200">{item.kategori}</span></td>
                      <td className="px-6 py-3 font-medium text-slate-800">Rp {Number(item.harga).toLocaleString('id-ID')} / <span className="text-xs text-slate-400">{item.satuan}</span></td>
                      <td className="px-6 py-3">{item.nama_penjual}</td>
                      <td className="px-6 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => navigate(`/admin/pasar-ikan/edit/${item.id}`)}
                            className="p-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-600 rounded-lg transition"
                            title="Edit Jualan"
                          >
                            <Edit size={14} />
                          </button>
                          <button 
                            onClick={() => handleDelete(item.id, item.nama_ikan)}
                            className="p-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 rounded-lg transition"
                            title="Hapus Jualan"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}