import { useState, useEffect } from 'react'
import axios from 'axios'
import { Megaphone, Plus, Trash2, RefreshCw } from 'lucide-react'

export default function KelolaPengumuman() {
  const [pengumuman, setPengumuman] = useState([])
  const [judul, setJudul] = useState('')
  const [isi, setIsi] = useState('')
  const [kategori, setKategori] = useState('Informasi')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)

  // Muat daftar pengumuman dari database
  const fetchPengumuman = () => {
    setFetching(true)
    const timestamp = new Date().getTime()
    axios.get(`https://sisdesa.alwaysdata.net/api/public/pengumuman?t=${timestamp}`)
      .then((res) => setPengumuman(res.data || []))
      .catch((err) => console.error(err))
      .finally(() => setFetching(false))
  }

  useEffect(() => {
    fetchPengumuman()
  }, [])

  // Fungsi Tambah Pengumuman
  const handleTambah = async (e) => {
    e.preventDefault()
    if (!judul || !isi) return alert("Formulir wajib diisi lengkap!")
    setLoading(true)

    try {
      const res = await axios.post('https://sisdesa.alwaysdata.net/api/admin/pengumuman', { judul, isi, kategori })
      alert(res.data.message)
      setJudul('')
      setIsi('')
      setKategori('Informasi')
      fetchPengumuman() // Muat ulang daftar
    } catch (err) {
      console.error(err)
      alert("Gagal menambahkan pengumuman")
    } finally {
      setLoading(false)
    }
  }

  // Fungsi Hapus Pengumuman
  const handleHapus = async (id) => {
    if (!confirm("Apakah Anda yakin ingin menghapus pengumuman ini?")) return

    try {
      const res = await axios.delete(`https://sisdesa.alwaysdata.net/api/admin/pengumuman/${id}`)
      alert(res.data.message)
      fetchPengumuman()
    } catch (err) {
      console.error(err)
      alert("Gagal menghapus pengumuman")
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900">Kelola Pengumuman Beranda</h1>
        <p className="text-xs text-slate-500">Terbitkan himbauan, agenda resmi, atau informasi darurat langsung ke halaman depan website desa.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl">
        
        {/* FORM TAMBAH PENGUMUMAN */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm h-fit space-y-4">
          <h2 className="text-sm font-bold text-slate-800 border-b pb-2 flex items-center gap-2">
            <Plus size={16} className="text-desa-600" /> Buat Pengumuman Baru
          </h2>
          <form onSubmit={handleTambah} className="space-y-3">
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Judul Pengumuman</label>
              <input 
                type="text" 
                value={judul} 
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Libur Kerja Bakti Massal"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:border-desa-500 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Kategori Himbauan</label>
              <select 
                value={kategori} 
                onChange={(e) => setKategori(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:border-desa-500 focus:bg-white transition"
              >
                <option value="Informasi">ℹ️ Informasi Umum</option>
                <option value="Penting">🚨 Penting / Darurat</option>
                <option value="Agenda">📅 Agenda Desa</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">Isi Maklumat / Pesan</label>
              <textarea 
                rows="5" 
                value={isi} 
                onChange={(e) => setIsi(e.target.value)}
                placeholder="Tuliskan rincian pengumuman secara detail di sini..."
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 focus:outline-none focus:border-desa-500 focus:bg-white transition leading-relaxed"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-desa-600 hover:bg-desa-700 disabled:bg-slate-300 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 transition shadow-sm cursor-pointer border-0 mt-2"
            >
              {loading ? <RefreshCw size={14} className="animate-spin" /> : 'Terbitkan Sekarang'}
            </button>
          </form>
        </div>

        {/* DAFTAR BULETIN PENGUMUMAN AKTIF */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 border-b pb-2 flex items-center gap-2">
            <Megaphone size={16} className="text-desa-600" /> Daftar Pengumuman di Beranda
          </h2>

          {fetching ? (
            <div className="text-center py-8 text-xs text-slate-400"><RefreshCw className="animate-spin mx-auto mb-2 text-desa-600" size={18} /> Memuat buletin...</div>
          ) : pengumuman.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">Papan pengumuman kosong murni.</div>
          ) : (
            <div className="space-y-3">
              {pengumuman.map((item) => (
                <div key={item.id} className="border border-slate-150 rounded-xl p-4 flex items-start justify-between gap-4 bg-slate-50/50 hover:bg-white transition">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] uppercase font-extrabold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                        {item.kategori}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(item.tanggal).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-800 text-xs md:text-sm">{item.judul}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{item.isi}</p>
                  </div>
                  <button 
                    onClick={() => handleHapus(item.id)}
                    className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition shrink-0 cursor-pointer border-0 bg-transparent"
                    title="Hapus Pengumuman"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}