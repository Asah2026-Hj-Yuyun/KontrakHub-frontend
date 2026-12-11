import { useState } from 'react'
import { useAuth } from './hooks/useAuth'
import Sidebar from './components/layout/Sidebar'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import UnitsPage from './pages/UnitsPage'
import KondisiPage from './pages/KondisiPage'
import PenyewaPage from './pages/PenyewaPage'
import MasaSewaPage from './pages/MasaSewaPage'
import PembayaranPage from './pages/PembayaranPage'
import ReminderPage from './pages/ReminderPage'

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
        {activeMenu === 'dashboard' && <DashboardPage user={user} />}
        {activeMenu === 'units' && <UnitsPage />}
        {activeMenu === 'kondisi' && <KondisiPage />}
        {activeMenu === 'penyewa' && <PenyewaPage />}
        {activeMenu === 'masa-sewa' && <MasaSewaPage />}
        {activeMenu === 'pembayaran' && <PembayaranPage />}
        {activeMenu === 'reminder' && <ReminderPage />}
      </main>
    </div>
  )
}
