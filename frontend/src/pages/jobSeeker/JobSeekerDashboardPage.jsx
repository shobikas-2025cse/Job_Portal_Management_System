import { Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import { ROUTES } from '../../constants/routes';

export default function JobSeekerDashboardPage() {
  return (
    <Card padding="lg">
      <h1 className="text-3xl font-bold">Job Seeker Dashboard</h1>
      <p className="mt-3 text-slate-600">Find opportunities and track your applications.</p>
      <div className="mt-6 flex flex-wrap items-center gap-5 text-sm font-semibold">
        <Link to={ROUTES.JOBS} className="rounded-xl bg-brand-600 px-5 py-3 text-white">Browse Jobs</Link>
        <Link to={ROUTES.SEEKER_APPLICATIONS} className="text-brand-600">My Applications</Link>
      </div>
    </Card>
  );
}
