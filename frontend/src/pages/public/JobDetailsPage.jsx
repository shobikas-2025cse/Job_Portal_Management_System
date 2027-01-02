import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import JobData from '../../components/jobs/JobData';
import ApplyForm from '../../components/applications/ApplyForm';
import { JobMeta } from '../../components/jobs/JobFields';
import { ROUTES } from '../../constants/routes';

function salary({ salaryMin: min, salaryMax: max }) {
  if (min != null && max != null) return min.toLocaleString() + ' – ' + max.toLocaleString();
  if (min != null) return 'From ' + min.toLocaleString();
  if (max != null) return 'Up to ' + max.toLocaleString();
  return 'Not disclosed';
}

export default function JobDetailsPage() {
  const { id } = useParams();
  const { state } = useLocation();
  return (
    <section className="mx-auto max-w-4xl space-y-6 px-4 py-12">
      <Link to={state?.from || ROUTES.JOBS} className="inline-flex items-center gap-2 font-semibold text-brand-600">
        <ArrowLeft size={18} /> Back to jobs
      </Link>
      <JobData id={id}>
        {({ job, applicationId }) => (
          <Card padding="lg" className="space-y-6 [overflow-wrap:anywhere]">
            <div>
              <p className="font-semibold text-brand-600">{job.companyName} · {job.location}</p>
              <h1 className="my-3 text-3xl font-bold">{job.title}</h1>
              <JobMeta job={job} />
            </div>
            <div className="grid gap-3 rounded-xl bg-brand-50 p-4 text-sm sm:grid-cols-2">
              <p>Salary · {salary(job)}</p>
              <p>Deadline · {job.applicationDeadline ? new Date(job.applicationDeadline).toUTCString() : 'No deadline'}</p>
              <p>Posted · {new Date(job.createdAt).toLocaleDateString()}</p>
              <p className="capitalize">Status · {job.status}</p>
            </div>
            <ApplyForm key={job._id} job={job} applicationId={applicationId} />
            {['description', 'responsibilities', 'requirements'].map(field => job[field] && (
              <section key={field}>
                <h2 className="mb-2 text-lg font-bold capitalize">{field}</h2>
                <p className="whitespace-pre-wrap leading-7 text-slate-600">{job[field]}</p>
              </section>
            ))}
            {!!job.skills.length && <section>
              <h2 className="mb-2 text-lg font-bold">Skills</h2>
              <div className="flex flex-wrap gap-2">{job.skills.map((skill, index) => <Badge key={index}>{skill}</Badge>)}</div>
            </section>}
          </Card>
        )}
      </JobData>
    </section>
  );
}
