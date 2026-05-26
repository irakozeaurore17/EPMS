import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const links = [
  { to: '/',                label: 'Dashboard',      icon: '🏠' },
  { to: '/cars',            label: 'Cars',            icon: '🚗' },
  { to: '/services',        label: 'Services',        icon: '🔧' },
  { to: '/service-records', label: 'Service Records', icon: '📋' },
  { to: '/payments',        label: 'Payments',        icon: '💳' },
  { to: '/reports',         label: 'Reports',         icon: '📊' },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  return (
    <>
      {open && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside className={`fixed top-0 left-0 z-30 h-full w-64 bg-slate-900 text-white flex flex-col shadow-xl transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto`}>
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700">
          <span className="text-2xl">🔩</span>
          <div>
            <p className="font-bold text-base leading-tight">CRPMS</p>
            <p className="text-xs text-slate-400">Car Repair &amp; Payment</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {links.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`
              }>
              <span className="text-base">{icon}</span>{label}
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-slate-700">
          <p className="text-xs text-slate-400 mb-1">Signed in as</p>
          <p className="text-sm font-semibold text-white truncate">{user?.username}</p>
          <button onClick={logout} className="mt-3 w-full text-left text-xs text-slate-400 hover:text-red-400 transition">
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
