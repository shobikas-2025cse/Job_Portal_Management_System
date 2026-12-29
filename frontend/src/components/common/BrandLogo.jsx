import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

export default function BrandLogo({ to = ROUTES.HOME, inverted = false, size = 'md' }) {
  const iconSize = size === 'lg' ? 'h-10 w-10' : size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl';

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${iconSize} inline-flex items-center justify-center rounded-xl ${
          inverted
            ? 'bg-white text-brand-700 shadow-sm'
            : 'bg-brand-600 text-white shadow-sm shadow-brand-600/25'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 4v16" />
          <path d="M18 4v16" />
          <path d="M6 12h12" />
          <circle cx="12" cy="6.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span
        className={`${textSize} font-bold tracking-tight font-display ${
          inverted ? 'text-white' : 'text-slate-900'
        }`}
      >
        HIRE<span className={inverted ? 'text-brand-200' : 'text-brand-600'}>LE</span>
      </span>
    </span>
  );

  if (!to) {
    return content;
  }

  return (
    <Link
      to={to}
      className="inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
      aria-label="HIRELE home"
    >
      {content}
    </Link>
  );
}
