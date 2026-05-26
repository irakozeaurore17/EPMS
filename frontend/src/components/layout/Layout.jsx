import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';

const TITLES = {
  '/':                'Dashboard',
  '/cars':            'Cars',
  '/services':        'Services',
  '/service-records': 'Service Records',
  '/payments':        'Payments',
  '/reports':         'Reports',
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const title = TITLES[pathname] ?? 'CRPMS';

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-col flex-1 overflow-hidden">

        {/* ── Navbar ─────────────────────────────────────────────────── */}
        <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-slate-200 shadow-sm">
          <div className="flex items-center gap-4">
            {/* Hamburger — mobile only */}
            <button
              className="lg:hidden text-slate-500 hover:text-slate-800 transition"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Brand — visible on mobile when sidebar is hidden */}
            <div className="flex items-center gap-2 lg:hidden">
              <span className="text-lg">🔩</span>
              <span className="font-bold text-slate-800 text-sm">CRPMS</span>
            </div>

            {/* Page title */}
            <h1 className="hidden lg:block text-lg font-semibold text-slate-800">{title}</h1>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold uppercase">
                {user?.username?.[0] ?? 'U'}
              </div>
              <span className="text-sm font-medium text-slate-700">{user?.username}</span>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-500 transition px-3 py-1.5 rounded-lg hover:bg-red-50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
              </svg>
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        {/* ── Page content ────────────────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>

        {/* ── Footer ──────────────────────────────────────────────────── */}
        <footer className="bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between text-xs text-slate-400">
          <span>© {new Date().getFullYear()} SmartPark — Car Repair &amp; Payment Management System</span>
          <span className="hidden sm:block">CRPMS v1.0</span>
        </footer>

      </div>
    </div>
  );
}
