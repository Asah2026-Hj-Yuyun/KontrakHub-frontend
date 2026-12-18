import Asisten from './pages/Asisten';
import { useState } from 'react';
import { Button } from 'primereact/button';
import { useAuth } from './hooks/useAuth';
import Sidebar from './components/layout/Sidebar';
import LoginPage from './pages/LoginPage';
import DashboardPemilik from './pages/pemilik/DashboardPemilik';
import UnitsPemilik from './pages/pemilik/UnitsPemilik';
import KondisiPemilik from './pages/pemilik/KondisiPemilik';
import PenyewaPemilik from './pages/pemilik/PenyewaPemilik';
import MasaSewaPemilik from './pages/pemilik/MasaSewaPemilik';
import PembayaranPemilik from './pages/pemilik/PembayaranPemilik';
import ReminderPemilik from './pages/pemilik/ReminderPemilik';
import DashboardPendamping from './pages/pendamping/DashboardPendamping';
import UnitsPendamping from './pages/pendamping/UnitsPendamping';
import KondisiPendamping from './pages/pendamping/KondisiPendamping';
import PenyewaPendamping from './pages/pendamping/PenyewaPendamping';
import MasaSewaPendamping from './pages/pendamping/MasaSewaPendamping';
import PembayaranPendamping from './pages/pendamping/PembayaranPendamping';
import ReminderPendamping from './pages/pendamping/ReminderPendamping';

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
          {activeMenu === 'dashboard' && (user?.peran === 'pendamping' ? <DashboardPendamping user={user} /> : <DashboardPemilik user={user} />)}
          {activeMenu === 'units' && (user?.peran === 'pendamping' ? <UnitsPendamping /> : <UnitsPemilik />)}
          {activeMenu === 'kondisi' && (user?.peran === 'pendamping' ? <KondisiPendamping /> : <KondisiPemilik />)}
          {activeMenu === 'penyewa' && (user?.peran === 'pendamping' ? <PenyewaPendamping /> : <PenyewaPemilik />)}
          {activeMenu === 'masa-sewa' && (user?.peran === 'pendamping' ? <MasaSewaPendamping /> : <MasaSewaPemilik />)}
          {activeMenu === 'pembayaran' && (user?.peran === 'pendamping' ? <PembayaranPendamping /> : <PembayaranPemilik />)}
          {activeMenu === 'reminder' && (user?.peran === 'pendamping' ? <ReminderPendamping /> : <ReminderPemilik />)}
          {activeMenu === 'asisten' && <Asisten />}
        </main>
      </div>
    </div>
  );
}