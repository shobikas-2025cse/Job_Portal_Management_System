import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import Button from '../common/Button';
import { ROUTES } from '../../constants/routes';
import { ROLE_DEFAULT_DASHBOARD, ROLE_LABELS } from '../../constants/roles';
import { useAuth } from '../../hooks/useAuth';

const NAV_LINKS = [
  { label: 'Home', to: ROUTES.HOME, end: true },
  { label: 'Jobs', to: ROUTES.JOBS },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, role, logout } = useAuth();

  const dashboardRoute = ROLE_DEFAULT_DASHBOARD[role] || ROUTES.HOME;

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/75 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <BrandLogo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  [
                    'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  ].join(' ')
                }
              >
                {link.label}
              </NavLink>
            ))}
            <a
              href="/#how-it-works"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              How It Works
            </a>
            <a
              href="/#for-roles"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              For Teams
            </a>
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <span className="text-xs font-medium text-slate-500">
                {user?.name || user?.email}
                {role ? ` · ${ROLE_LABELS[role] || role}` : ''}
              </span>
              <Link to={dashboardRoute}>
                <Button variant="secondary" size="sm" leftIcon={LayoutDashboard}>
                  Dashboard
                </Button>
              </Link>
              <Button variant="ghost" size="sm" leftIcon={LogOut} onClick={handleLogout}>
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link to={ROUTES.LOGIN}>
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to={ROUTES.REGISTER}>
                <Button variant="primary" size="sm">
                  Get started
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  [
                    'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-700 hover:bg-slate-50',
                  ].join(' ')
                }
              >
                {link.label}
              </NavLink>
            ))}
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              How It Works
            </a>
            <a
              href="/#for-roles"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              For Teams
            </a>
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            {isAuthenticated ? (
              <>
                <Link to={dashboardRoute} onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" fullWidth leftIcon={LayoutDashboard}>
                    Dashboard
                  </Button>
                </Link>
                <Button variant="outline" fullWidth leftIcon={LogOut} onClick={handleLogout}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link to={ROUTES.LOGIN} onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" fullWidth>
                    Sign in
                  </Button>
                </Link>
                <Link to={ROUTES.REGISTER} onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" fullWidth>
                    Get started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
