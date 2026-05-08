import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useAuth } from '@/hooks/feature/useAuth';
import { RoleBadge } from '@/components/ui/Badge';
import {
  LayoutDashboard, FileText, CheckSquare, BarChart2,
  Users, BookOpen, LogOut, Menu, X,
} from 'lucide-react';
import clsx from 'clsx';
import { useState } from 'react';

const NAV_BY_ROLE = {
  student: [
    { to: '/student',           icon: LayoutDashboard, label: 'Dashboard'  },
    { to: '/student/exams',     icon: FileText,        label: 'My Exams'   },
    { to: '/student/results',   icon: CheckSquare,     label: 'Results'    },
    { to: '/student/analytics', icon: BarChart2,       label: 'Analytics'  },
  ],
  teacher: [
    { to: '/teacher',           icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/teacher/exams',     icon: BookOpen,        label: 'My Exams' },
    { to: '/teacher/review',    icon: CheckSquare,     label: 'Review' },
    { to: '/teacher/analytics', icon: BarChart2,       label: 'Analytics' },
  ],
  admin: [
    { to: '/admin',       icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/users', icon: Users,           label: 'Users' },
    { to: '/admin/exams', icon: FileText,        label: 'All Exams' },
  ],
};

export function DashboardLayout() {
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = NAV_BY_ROLE[user?.role] ?? [];

  const isNavActive = (to) => {
    // exact match for dashboard root, prefix match for others
    if (to === `/${user?.role}`) return location.pathname === to;
    return location.pathname.startsWith(to);
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg)]">
      {/* Sidebar */}
      <aside className={clsx(
        'fixed inset-y-0 left-0 z-40 w-60 bg-[var(--surface)] border-r border-white/[0.06] flex flex-col',
        'transition-transform duration-200',
        mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      )}>
        {/* Logo */}
        <div className="px-5 py-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-xs font-bold text-white shadow-[0_0_16px_rgba(108,99,255,0.3)]">
              EF
            </div>
            <span className="font-display text-lg text-[var(--text)]">
              ExamFlow <em className="not-italic text-brand-400">AI</em>
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <button
              key={to}
              onClick={() => { setMobileOpen(false); window.location.pathname !== to && (window.location.href = to); }}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 text-left',
                isNavActive(to)
                  ? 'bg-brand-500/15 text-brand-400 font-medium'
                  : 'text-[var(--text-2)] hover:bg-white/5 hover:text-[var(--text)]'
              )}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        {/* User info + logout */}
        <div className="p-3 border-t border-white/[0.06]">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/[0.03] mb-2">
            <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 text-xs font-semibold shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--text)] truncate">{user?.name}</p>
              <RoleBadge role={user?.role} />
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-[var(--text-2)] hover:bg-white/5 hover:text-red-400 transition-colors duration-150"
          >
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 md:ml-60 flex flex-col min-h-screen">
        {/* Mobile topbar */}
        <header className="md:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-[var(--surface)] border-b border-white/[0.06]">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="text-[var(--text-2)]">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="text-sm font-medium text-[var(--text)]">ExamFlow AI</span>
          <div className="w-6" />
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
