import { Route, Routes } from 'react-router-dom'
import AdminLayout from './components/AdminLayout' 
import { ToastProvider } from './components/toast'
import Bantuan from './pages/Bantuan'
import CatatPesanan from './pages/CatatPesanan'
import Dashboard from './pages/Dashboard'
import Katalog from './pages/Katalog'
import KatalogPublik from './pages/KatalogPublik'
import Masuk from './pages/Masuk'
import NotFound from './pages/NotFound'
import Pesanan from './pages/Pesanan'
import Rekap from './pages/Rekap'


export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/masuk" element={<Masuk />} />
        <Route path="/katalog/publik" element={<KatalogPublik />} />
        <Route path="/katalog/publik/:id" element={<KatalogPublik />} />

        <Route element={<AdminLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pesanan" element={<Pesanan />} />
          <Route path="/pesanan/baru" element={<CatatPesanan />} />
          <Route path="/pesanan/:id/ubah" element={<CatatPesanan />} />
          <Route path="/rekap" element={<Rekap />} />
          <Route path="/katalog" element={<Katalog />} />
          <Route path="/bantuan" element={<Bantuan />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ToastProvider>
  )
}
