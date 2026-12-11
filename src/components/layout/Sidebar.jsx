const MENUS = [
  ['dashboard', 'Dashboard'],
  ['units', 'Manajemen Unit'],
  ['kondisi', 'Kondisi Unit'],
  ['penyewa', 'Data Penyewa'],
  ['masa-sewa', 'Masa Sewa'],
  ['pembayaran', 'Pembayaran'],
  ['reminder', 'Reminder & Whatsapp']
]

export default function Sidebar ({ user, activeMenu, onSelectMenu, onLogout }) {
  return (
    <aside className='w-64 shrink-0 bg-slate-900 text-white p-4 flex flex-col min-h-screen'>
      <h1 className='text-xl font-bold'>KontrakHub</h1>
      <p className='text-sm text-slate-400 mb-6'>Kontrakan Hj. Yuyun</p>
      <nav className='space-y-1 flex-1'>
        {MENUS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => onSelectMenu(key)}
            className={
              'w-full text-left px-3 py-2 rounded-mxd text-sm ' +
              (activeMenu === key ? 'bg-emerald-600' : 'hover:bg-slate-800')
            }
          >
            {label}
          </button>
        ))}
      </nav>
      <div className='text-sm'>
        <p className='text-slate-400'>Masuk sebagai</p>
        <p>{user?.email}</p>
        <p className='inline-block mt-1 px-2 text-xs rounded-full bg-slate-700'>
          {(user?.peran || 'pemilik').toUpperCase()}
        </p>
        <button onClick={onLogout} className='block mt-3 hover:underline'>
          Keluar
        </button>
      </div>
    </aside>
  )
}
