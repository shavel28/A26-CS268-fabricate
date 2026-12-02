import { Route, Routes } from 'react-router-dom'
import Navbar from './components/navbar'
import { ToastProvider } from './components/toast'
import Dashboard from './pages/Dashboard'
import Placeholder from './pages/Placeholder'

export default function App() {
  return (
    <ToastProvider>
      <Navbar />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/pesanan" element={<Placeholder title="Pesanan" />} />
        <Route path="/pesanan/baru" element={<Placeholder title="Catat Pesanan" />} />
        <Route path="/rekap" element={<Placeholder title="Rekap" />} />
        <Route path="/katalog" element={<Placeholder title="Katalog Produk" />} />
        <Route path="*" element={<Placeholder title="Halaman tidak ditemukan" />} />
      </Routes>
    </ToastProvider>
  )
}
