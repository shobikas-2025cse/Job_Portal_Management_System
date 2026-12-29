import { Link } from 'react-router-dom';
import Card from '../../components/common/Card';
import { ROUTES } from '../../constants/routes';

export default function RecruiterDashboardPage() {
  return (
    <Card padding="lg">
      <h1 className="text-3xl font-bold">Recruiter Dashboard</h1>
      <p className="mt-3 text-slate-600">Manage drafts, publish openings and close filled roles.</p>
      <div className="mt-6 flex flex-wrap items-center gap-5 text-sm font-semibold">
        <Link to={ROUTES.RECRUITER_JOBS} className="rounded-xl bg-brand-600 px-5 py-3 text-white">My Job Listings</Link>
        <Link to={ROUTES.NEW_JOB} className="text-brand-600">Create job</Link>
      </div>
    </Card>
  );
}
