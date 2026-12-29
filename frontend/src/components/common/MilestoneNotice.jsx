import { Link } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';
import { ROUTES } from '../../constants/routes';

/**
 * Clean, honest placeholder for pages scheduled in upcoming milestones.
 * Never fabricates live database records or backend responses.
 */
export default function MilestoneNotice({
  title,
  description,
  plannedEndpoints = [],
  backTo = ROUTES.HOME,
  backLabel = 'Back to Home',
}) {
  return (
    <div className="mx-auto max-w-2xl py-8">
      <Card padding="lg" className="text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
          <Layers className="h-7 w-7" aria-hidden="true" />
        </div>
        <div className="mb-3 flex justify-center">
          <Badge variant="blue">Scheduled for Next Milestone</Badge>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
          {description}
        </p>

        {plannedEndpoints.length > 0 && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              API Contract Endpoints Ready in Service Layer
            </p>
            <ul className="mt-2.5 space-y-1.5 font-mono text-xs text-slate-700">
              {plannedEndpoints.map((endpoint) => (
                <li
                  key={endpoint}
                  className="rounded-lg bg-white px-3 py-1.5 ring-1 ring-slate-200/70"
                >
                  {endpoint}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-7 flex justify-center">
          <Link to={backTo}>
            <Button variant="outline" leftIcon={ArrowLeft}>
              {backLabel}
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
