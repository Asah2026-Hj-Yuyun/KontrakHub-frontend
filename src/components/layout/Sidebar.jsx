import { Button } from 'primereact/button';
import { Sidebar as PrimeSidebar } from 'primereact/sidebar';

const MENUS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'pi pi-home' },
  { id: 'units', label: 'Manajemen Unit', icon: 'pi pi-building' },
  { id: 'kondisi', label: 'Kondisi Unit', icon: 'pi pi-wrench' },
  { id: 'penyewa', label: 'Data Penyewa', icon: 'pi pi-users' },
  { id: 'masa-sewa', label: 'Masa Sewa', icon: 'pi pi-calendar' },
  { id: 'pembayaran', label: 'Pembayaran', icon: 'pi pi-wallet' },
  { id: 'reminder', label: 'Reminder & WhatsApp', icon: 'pi pi-whatsapp' },
  { id: 'asisten', label: 'Asisten AI', icon: 'pi pi-comments' },
];

function MenuContent({ user, activeMenu, onPick, onLogout }) {
  return (
    <div className="flex h-full flex-col bg-slate-900 p-4 text-white">
      <div className="mb-6">
        <p className="text-xl font-bold">KontrakHub</p>
        <p className="text-sm text-slate-400">Kontrakan Hj. Yuyun</p>
      </div>
      <nav className="flex-1 space-y-1">
        {MENUS.map((menu) => (
          <button
            key={menu.id}
            type="button"
            onClick={() => onPick(menu.id)}
            className={`flex w-full items-center gap-3 rounded px-3 py-2 text-left text-base ${
              activeMenu === menu.id
                ? 'bg-emerald-600 text-white'
                : 'text-slate-200 hover:bg-slate-800'
            }`}
          >
            <i className={menu.icon} />
            {menu.label}
          </button>
        ))}
      </nav>
      <div className="border-t border-slate-700 pt-4">
        <p className="text-sm text-white">{user?.email}</p>
        <p className="mb-3 text-xs capitalize text-slate-400">
          {user?.peran}
        </p>
        <Button
          label="Keluar"
          icon="pi pi-sign-out"
          severity="danger"
          outlined
          className="w-full"
          onClick={onLogout}
        />
      </div>
    </div>
  );
}

export default function Sidebar({
  user,
  activeMenu,
  onSelectMenu,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  function handlePick(menuId) {
    onSelectMenu(menuId);
    if (onCloseMobile) onCloseMobile();
  }

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        <MenuContent
          user={user}
          activeMenu={activeMenu}
          onPick={handlePick}
          onLogout={onLogout}
        />
      </aside>
      <PrimeSidebar
        visible={mobileOpen}
        onHide={onCloseMobile}
        className="w-72"
        style={{ backgroundColor: '#0f172a', padding: 0 }}
      >
        <MenuContent
          user={user}
          activeMenu={activeMenu}
          onPick={handlePick}
          onLogout={onLogout}
        />
      </PrimeSidebar>
    </>
  );
}