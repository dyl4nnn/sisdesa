import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import KelolaPengumuman from './pages/admin/KelolaPengumuman';

// IMPORT LAYOUT
import AdminLayout from './layouts/AdminLayout' 

// Admin pages
import LoginPage       from './pages/admin/LoginPage'
import DashboardPage   from './pages/admin/DashboardPage'
import PendudukPage    from './pages/admin/PendudukPage'
import BeritaPage      from './pages/admin/BeritaPage'
import KonsultasiPage  from './pages/admin/KonsultasiPage'
import SuratPage       from './pages/admin/SuratPage'
import AnggaranPage    from './pages/admin/AnggaranPage'
import WisataPage      from './pages/admin/WisataPage'
import PengaturanPage  from './pages/admin/PengaturanPage'
import VideoProfilPage from './pages/admin/VideoProfilPage';
import TambahPasarIkan from './pages/admin/TambahPasarIkan';
import EditPasarIkan   from './pages/admin/EditPasarIkan';
import KelolaPasarIkan from './pages/admin/KelolaPasarIkan';

// Public pages
import BerandaPage          from './pages/public/BerandaPage'
import ListBeritaPage       from './pages/public/ListBeritaPage'
import DetailBeritaPage     from './pages/public/DetailBeritaPage'
import { ListWisataPage, DetailWisataPage } from './pages/public/WisataPage'
import LayananPage          from './pages/public/LayananPage'
import AnggaranPublikPage   from './pages/public/AnggaranPublikPage'
import ProfilPage           from './pages/public/ProfilPage';
import PasarIkanPage        from './pages/public/PasarIkanPage';

// Protected route
function PrivateRoute({ children }) {
  const { isLoggedIn } = useAuth()
  return isLoggedIn ? children : <Navigate to="/login" replace />
}

function AppRoutes() {
  return (
    <Routes>
      {/* PUBLIC */}
      <Route path="/"               element={<BerandaPage />} />
      <Route path="/profil"         element={<ProfilPage />} />
      <Route path="/berita"         element={<ListBeritaPage />} />
      <Route path="/berita/:id"     element={<DetailBeritaPage />} />
      <Route path="/wisata"         element={<ListWisataPage />} />
      <Route path="/wisata/:id"     element={<DetailWisataPage />} />
      <Route path="/layanan"        element={<LayananPage />} />
      <Route path="/anggaran"       element={<AnggaranPublikPage />} />
      <Route path="/pasar-ikan"     element={<PasarIkanPage />} />
      
      {/* AUTH */}
      <Route path="/login"          element={<LoginPage />} />

      {/* ADMIN LEVEL STANDARD */}
      <Route path="/admin/dashboard"  element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
      <Route path="/admin/penduduk"   element={<PrivateRoute><PendudukPage /></PrivateRoute>} />
      <Route path="/admin/berita"     element={<PrivateRoute><BeritaPage /></PrivateRoute>} />
      <Route path="/admin/konsultasi" element={<PrivateRoute><KonsultasiPage /></PrivateRoute>} />
      <Route path="/admin/surat"      element={<PrivateRoute><SuratPage /></PrivateRoute>} />
      <Route path="/admin/anggaran"   element={<PrivateRoute><AnggaranPage /></PrivateRoute>} />
      <Route path="/admin/wisata"     element={<PrivateRoute><WisataPage /></PrivateRoute>} />
      <Route path="/admin/pengaturan" element={<PrivateRoute><PengaturanPage /></PrivateRoute>} />
      
      {/* HALAMAN VIDEO PROFIL (Tetap dibungkus AdminLayout karena file internalnya tidak punya layout) */}
      <Route path="/admin/video-profil" element={
        <PrivateRoute>
          <AdminLayout>
            <VideoProfilPage />
          </AdminLayout>
        </PrivateRoute>
      } />
      {/* HALAMAN PENGUMUMAN DESA BERANDA */}
      <Route path="/admin/pengumuman" element={
        <PrivateRoute>
          <AdminLayout>
            <KelolaPengumuman />
          </AdminLayout>
        </PrivateRoute>
      } />
      {/* 🌟 PERBAIKAN: Melepas AdminLayout Luar Karena Komponen Sudah Punya Layout Sendiri 🌟 */}
      <Route path="/admin/pasar-ikan"           element={<PrivateRoute><KelolaPasarIkan /></PrivateRoute>} />
      <Route path="/admin/pasar-ikan/tambah"    element={<PrivateRoute><TambahPasarIkan /></PrivateRoute>} />
      <Route path="/admin/pasar-ikan/edit/:id"  element={<PrivateRoute><EditPasarIkan /></PrivateRoute>} />
      
      {/* 404 CATCH-ALL */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}