import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import GuestPage from './pages/GuestPage';
import AdminPage from './pages/AdminPage';
import PrintView from './pages/PrintView';

export default function App() {
  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            fontFamily: 'Lato, sans-serif',
            borderRadius: '8px',
          },
          success: {
            style: { background: '#FFF8F0', color: '#2D2D2D', border: '1px solid #C9A84C' },
          },
          error: {
            style: { background: '#FFF0F0', color: '#722F37', border: '1px solid #E8B4B8' },
          },
        }}
      />
      <Routes>
        <Route path="/" element={<GuestPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/print" element={<PrintView />} />
      </Routes>
    </>
  );
}
