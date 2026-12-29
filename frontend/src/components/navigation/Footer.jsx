import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';
import { ROUTES } from '../../constants/routes';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200/80 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo />
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              HIRELE is a modern Job Portal Management System designed to connect
              job seekers, recruiters, and administrators in one secure, structured
              workspace.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li>
                  <Link to={ROUTES.HOME} className="hover:text-brand-600 transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.JOBS} className="hover:text-brand-600 transition-colors">
                    Browse Jobs
                  </Link>
                </li>
                <li>
                  <a href="/#how-it-works" className="hover:text-brand-600 transition-colors">
                    How It Works
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Account
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li>
                  <Link to={ROUTES.LOGIN} className="hover:text-brand-600 transition-colors">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.REGISTER} className="hover:text-brand-600 transition-colors">
                    Create account
                  </Link>
                </li>
                <li>
                  <Link
                    to={`${ROUTES.REGISTER}?role=recruiter`}
                    className="hover:text-brand-600 transition-colors"
                  >
                    Hire with HIRELE
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Project
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                <li>MERN Stack Semester Project</li>
                <li>Contract-Driven REST API</li>
                <li>Role-Based Access Control</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {year} HIRELE Job Portal Management System. All rights reserved.</p>
          <p>Clean blue &amp; white frontend · React + Vite + Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}
