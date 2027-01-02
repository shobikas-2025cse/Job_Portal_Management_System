import { Link, useSearchParams } from 'react-router-dom';
import Card from '../../components/common/Card';
import DataView from '../../components/common/DataView';
import JobData from '../../components/jobs/JobData';
import { applicationService } from '../../services/applicationService';
import { ROUTES } from '../../constants/routes';

export default function RecruiterDashboardPage({ applications = false }) {
  const [params, setParams] = useSearchParams();
  return (
    <Card padding="lg">
      <h1 className="text-3xl font-bold">{applications ? 'Applications' : 'Recruiter Dashboard'}</h1>
      <DataView load={applicationService.summary} label="application counts">
        {({ total, counts }) => (
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {Object.entries({ total, ...counts }).map(([label, count]) => (
              <div key={label} className="rounded-xl bg-brand-50 p-4">
                <dt className="text-sm text-brand-700 capitalize">{label === 'total' ? 'Applications' : label}</dt>
                <dd className="text-2xl font-bold">{count}</dd>
              </div>
            ))}
          </dl>
        )}
      </DataView>
      {applications && <JobData params={{ mine: true, page: params.get('page') || 1 }}>
        {({ jobs, pagination }) => (
          <section className="mt-6 space-y-3">
            <h2 className="text-lg font-bold">Review applicants by job</h2>
            {!jobs.length && <p>No jobs on this page.</p>}
            {jobs.map(job => (
              <Link key={job._id} to={ROUTES.JOB_APPLICANTS.replace(':jobId', job._id)}
                className="flex flex-wrap justify-between gap-2 border-b border-slate-100 py-3 text-sm font-semibold text-brand-700 [overflow-wrap:anywhere]">
                <span>{job.title} · {job.companyName}</span>
                <span className="capitalize text-slate-500">{job.status} →</span>
              </Link>
            ))}
            <div className="flex gap-4 text-sm font-semibold text-brand-600">
              {pagination.page > 1 && <button onClick={() => setParams({ page: pagination.page - 1 })}>Previous</button>}
              {pagination.page < pagination.totalPages && <button onClick={() => setParams({ page: pagination.page + 1 })}>Next</button>}
            </div>
          </section>
        )}
      </JobData>}
      <div className="mt-6 flex flex-wrap items-center gap-5 text-sm font-semibold">
        {!applications && <Link to={ROUTES.RECRUITER_APPLICATIONS} className="text-brand-600">Review applications</Link>}
        <Link to={ROUTES.RECRUITER_JOBS} className="rounded-xl bg-brand-600 px-5 py-3 text-white">My Job Listings</Link>
        <Link to={ROUTES.NEW_JOB} className="text-brand-600">Create job</Link>
      </div>
    </Card>
  );
}
