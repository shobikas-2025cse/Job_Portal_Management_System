import Alert from '../components/common/Alert';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  User,
  Users,
  X,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import Badge from '../components/common/Badge';
import { ROLES, ROLE_LABELS } from '../constants/roles';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../hooks/useAuth';

const SIDEBAR_ITEMS_BY_ROLE = {
  [ROLES.JOB_SEEKER]: [
    { label: 'Dashboard', to: ROUTES.SEEKER_DASHBOARD, icon: LayoutDashboard },
    { label: 'Browse Jobs', to: ROUTES.JOBS, icon: Briefcase },
    { label: 'My Applications', to: ROUTES.SEEKER_APPLICATIONS, icon: ClipboardList },
    { label: 'Profile', to: ROUTES.SEEKER_PROFILE, icon: User },
  ],
  [ROLES.RECRUITER]: [
    { label: 'Dashboard', to: ROUTES.RECRUITER_DASHBOARD, icon: LayoutDashboard },
    { label: 'My Job Listings', to: ROUTES.RECRUITER_JOBS, icon: Briefcase },
    { label: 'Applications', to: ROUTES.RECRUITER_APPLICATIONS, icon: ClipboardList },
    { label: 'Profile', to: ROUTES.RECRUITER_PROFILE, icon: User },
  ],
  [ROLES.ADMIN]: [
    { label: 'Overview', to: ROUTES.ADMIN_DASHBOARD, icon: LayoutDashboard },
    { label: 'Users', to: ROUTES.ADMIN_USERS, icon: Users },
    { label: 'Jobs Moderation', to: ROUTES.ADMIN_JOBS, icon: Shield },
  ],
};

/**
 * Dedicated shell layout for authenticated role-based dashboards.
 */
export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, role, logout, successMessage } = useAuth();
  const navigate = useNavigate();

  const navItems = SIDEBAR_ITEMS_BY_ROLE[role] || [];
  const roleLabel = ROLE_LABELS[role] || 'User';

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN);
  };

  return (
    <div className="flex min-h-screen bg-slate-50/70">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={[
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <BrandLogo size="sm" />
          <button
            type="button"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-4" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  ].join(' ')
                }
              >
                <IconComponent className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Badge variant="blue">{roleLabel} Workspace</Badge>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-900">
                {user?.name || 'Authenticated User'}
              </p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
              {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {successMessage && <Alert variant="success" className="mb-4">{successMessage}</Alert>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
