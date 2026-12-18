import { useState } from 'react';
import { Button } from 'primereact/button';
import { useAuth } from './hooks/useAuth';
import Sidebar from './components/layout/Sidebar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/pemilik/DashboardPemilik';
import Asisten from './pages/Asisten';
import UnitsPage from './pages/pemilik/UnitsPemilik';
import KondisiPage from './pages/pemilik/KondisiPemilik';
import PenyewaPage from './pages/pemilik/PenyewaPemilik';
import MasaSewaPage from './pages/pemilik/MasaSewaPemilik';
import PembayaranPage from './pages/pemilik/PembayaranPemilik';
import ReminderPage from './pages/pemilik/ReminderPemilik';

export default function App() {
  const { user, checking, login, logout } = useAuth();
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Memuat KontrakHub...
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLogin={login} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Sidebar
        user={user}
        activeMenu={activeMenu}
        onSelectMenu={setActiveMenu}
        onLogout={logout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex items-center gap-3 bg-slate-900 px-4 py-3 text-white lg:hidden">
          <Button
            icon="pi pi-bars"
            text
            rounded
            aria-label="Buka menu"
            className="text-white"
            onClick={() => setMobileMenuOpen(true)}
          />
          <div>
            <p className="text-lg font-bold leading-tight">KontrakHub</p>
            <p className="text-xs text-slate-400">Kontrakan Hj. Yuyun</p>
          </div>
        </header>
        <main className="p-4 sm:p-6">
          {activeMenu === 'dashboard' && <DashboardPage user={user} />}
          {activeMenu === 'asisten' && <Asisten />}
          {activeMenu === 'units' && <UnitsPage />}
          {activeMenu === 'kondisi' && <KondisiPage />}
          {activeMenu === 'penyewa' && <PenyewaPage />}
          {activeMenu === 'masa-sewa' && <MasaSewaPage />}
          {activeMenu === 'pembayaran' && <PembayaranPage />}
          {activeMenu === 'reminder' && <ReminderPage />}
        </main>
      </div>
    </div>
  );
}