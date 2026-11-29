import { useEffect, useState } from 'react';
import { getCurrentUser, logout } from './services/api';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UnitsPage from './pages/UnitsPage';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');

  useEffect(() => {
    getCurrentUser()
      .then((u) => setUser(u))
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  if (checkingAuth) {
    return <div className="loading-screen">Memuat KontrakHub...</div>;
  }

  if (!user) {
    return <LoginPage onLoginSuccess={(u) => setUser(u)} />;
  }

  return (
    <Layout
      user={user}
      activeMenu={activeMenu}
      onSelectMenu={setActiveMenu}
      onLogout={handleLogout}
    >
      {activeMenu === 'unit' ? <UnitsPage /> : <DashboardPage />}
    </Layout>
  );
}
