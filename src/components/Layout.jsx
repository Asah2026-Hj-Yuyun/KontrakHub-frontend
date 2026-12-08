import {
  LayoutDashboard,
  Building2,
  ClipboardCheck,
  Users,
  CalendarClock,
  Wallet,
  LogOut,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'unit', label: 'Manajemen Unit', icon: Building2 },
  { id: 'kondisi', label: 'Kondisi Unit', icon: ClipboardCheck },
  { id: 'penyewa', label: 'Data Penyewa', icon: Users },
  { id: 'sewa', label: 'Masa Sewa', icon: CalendarClock },
  { id: 'pembayaran', label: 'Pembayaran', icon: Wallet },
  { id: 'reminder', label: 'Reminder & WhatsApp', icon: CalendarClock },
];

export default function Layout({ user, activeMenu, onSelectMenu, onLogout, children }) {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1 className="sidebar-title">KontrakHub</h1>
          <p className="sidebar-subtitle">Kontrakan Hj. Yuyun</p>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => !item.soon && onSelectMenu(item.id)}
                disabled={item.soon}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <span className="nav-item-label">
                  <Icon size={16} />
                  {item.label}
                </span>
                {item.soon && <span className="nav-badge-soon">Belum selesai</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <p className="user-info-label">Masuk sebagai</p>
            <p className="user-info-email">{user?.email}</p>
            <span className="user-role-badge">{user?.peran || 'pemilik'}</span>
          </div>
          <button onClick={onLogout} className="btn-logout">
            <LogOut size={16} />
            Keluar
          </button>
        </div>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  );
}
