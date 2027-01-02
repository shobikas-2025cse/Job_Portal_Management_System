import PageLoader from '../components/common/PageLoader';
import { useAuth } from '../hooks/useAuth';
import { loginDestination } from '../constants/roles';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { ROUTES } from '../constants/routes';

const TRUST_POINTS = [
  'Role-based access for Job Seekers, Recruiters & Admins',
  'Connected directly to the HIRELE REST API contract',
  'Secure credential handling with no hardcoded sessions',
];

/**
 * Dedicated split-screen layout for authentication pages (Login & Registration).
 */
export default function AuthLayout() {
  const { isLoading, role } = useAuth();
  const { state } = useLocation();
  if (isLoading) return <PageLoader label="Verifying your session..." />;
  if (role) return <Navigate to={loginDestination(role, state)} replace />;

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-12">
      {/* Left Brand Panel (Desktop) */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <BrandLogo inverted size="lg" />
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-brand-100 ring-1 ring-white/15">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Modern Recruitment Platform</span>
          </div>

          <h2 className="text-3xl font-bold leading-tight text-white xl:text-4xl">
            Hiring clarity for ambitious teams and talent.
          </h2>
          <p className="text-sm leading-relaxed text-brand-100/90 xl:text-base">
            Sign in to access your role-specific workspace, track applications, or
            manage your published job listings with structured workflows.
          </p>

          <ul className="space-y-3 pt-2">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm text-brand-50">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-sky-300"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-brand-200/80">
          HIRELE · Job Portal Management System
        </p>
      </aside>

      {/* Right Form Panel */}
      <div className="flex flex-col lg:col-span-7">
        <header className="flex items-center justify-between px-6 py-5 sm:px-10">
          <div className="lg:hidden">
            <BrandLogo size="sm" />
          </div>
          <Link
            to={ROUTES.HOME}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-6 pb-12 pt-2 sm:px-10">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
