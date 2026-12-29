import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import Button from '../../components/common/Button';
import { ROUTES } from '../../constants/routes';

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
        <Compass className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold text-brand-600">404 Error</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
        The page you are looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to={ROUTES.HOME}>
          <Button leftIcon={ArrowLeft}>Back to Home</Button>
        </Link>
        <Link to={ROUTES.LOGIN}>
          <Button variant="outline">Sign in</Button>
        </Link>
      </div>
    </section>
  );
}
