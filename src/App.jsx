import { useState } from 'react'
import { useAuth } from './hooks/useAuth'
import Sidebar from './components/layout/Sidebar'
import LoginPage from './pages/LoginPage'
import DashboardPemilik from './pages/pemilik/DashboardPemilik'
import UnitsPemilik from './pages/pemilik/UnitsPemilik'
import KondisiPemilik from './pages/pemilik/KondisiPemilik'
import PenyewaPemilik from './pages/pemilik/PenyewaPemilik'
import MasaSewaPemilik from './pages/pemilik/MasaSewaPemilik'
import PembayaranPemilik from './pages/pemilik/PembayaranPemilik'
import ReminderPemilik from './pages/pemilik/ReminderPemilik'

export default function App () {
  const { user, checking, login, logout } = useAuth()
  const [activeMenu, setActiveMenu] = useState('dashboard')

  if (checking) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        Memuat KontrakHub...
      </div>
    )
  }

  if (!user) {
    return <LoginPage onLogin={login} />
  }

  return (
    <div className='flex min-h-screen'>
      <Sidebar
        user={user}
        activeMenu={activeMenu}
        onSelectMenu={setActiveMenu}
        onLogout={logout}
      />
      <main className='flex-1 p-6'>
        {activeMenu === 'dashboard' && <DashboardPemilik user={user} />}
        {activeMenu === 'units' && <UnitsPemilik />}
        {activeMenu === 'kondisi' && <KondisiPemilik />}
        {activeMenu === 'penyewa' && <PenyewaPemilik />}
        {activeMenu === 'masa-sewa' && <MasaSewaPemilik />}
        {activeMenu === 'pembayaran' && <PembayaranPemilik />}
        {activeMenu === 'reminder' && <ReminderPemilik />}
      </main>
    </div>
  )
}
