import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Alert from '../common/Alert';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Card from '../common/Card';
import DataView from '../common/DataView';
import { applicationService } from '../../services/applicationService';
import { ROUTES } from '../../constants/routes';

const colors = { submitted: 'blue', reviewing: 'amber', shortlisted: 'blue', accepted: 'emerald', rejected: 'rose' };
const selectStyle = 'rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm capitalize';
const statuses = Object.keys(colors).map(value => <option key={value} value={value}>{value}</option>);

function ApplicationDetails({ application, recruiter, onUpdate }) {
  const { _id, resume, status, coverLetter, statusUpdatedAt } = application;
  const [nextStatus, setStatus] = useState(status);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  async function act(action) {
    setBusy(action);
    setError('');
    try {
      if (action === 'download') await applicationService.download(_id, resume.extension);
      else {
        const result = await applicationService.updateApplicationStatus(_id, nextStatus);
        onUpdate(result.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="mt-5 space-y-4 border-t border-slate-100 pt-4 text-sm">
      <p className="text-slate-500">Status updated {new Date(statusUpdatedAt).toLocaleString()}</p>
      <h3 className="font-semibold">Cover letter</h3>
      <p className="whitespace-pre-wrap text-slate-600">{coverLetter || 'No cover letter provided.'}</p>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" disabled={!!busy} isLoading={busy === 'download'}
          onClick={() => act('download')}>Download resume</Button>
        <span className="text-slate-500">{resume.extension.toUpperCase()} · {Math.ceil(resume.size / 1024)} KB</span>
      </div>
      {recruiter && <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Application status" className={selectStyle} disabled={!!busy}
          value={nextStatus} onChange={event => setStatus(event.target.value)}>{statuses}</select>
        <Button size="sm" disabled={!!busy || status === nextStatus} isLoading={busy === 'update'}
          onClick={() => act('update')}>Update status</Button>
      </div>}
      {error && <Alert variant="error">{error}</Alert>}
    </div>
  );
}

function ApplicationCard({ item, recruiter, onUpdate }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="[overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-bold">{recruiter ? item.applicant?.name : item.job.title}</h2>
          <p className="text-sm text-slate-600">{recruiter ? item.applicant?.email : item.job.companyName}</p>
          <p className="mt-2 text-xs text-slate-500">Applied {new Date(item.appliedAt).toLocaleDateString()}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={colors[item.status]} className="capitalize">{item.status}</Badge>
          <Button variant="secondary" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Hide details' : 'View details'}
          </Button>
        </div>
      </div>
      {open && <DataView load={applicationService.details} params={{ id: item._id }} label="application">
        {({ application }) => <ApplicationDetails application={application} recruiter={recruiter} onUpdate={onUpdate} />}
      </DataView>}
    </Card>
  );
}

export default function ApplicationList() {
  const { jobId } = useParams();
  const [params, setParams] = useSearchParams();
  const [message, setMessage] = useState('');
  const [revision, refresh] = useState(0);
  const status = params.get('status') || undefined;
  const page = params.get('page') || '1';
  const go = number => setParams({ ...(status && { status }), page: number });

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      {jobId && <Link className="text-sm font-semibold text-brand-600" to={ROUTES.RECRUITER_JOBS}>Back to my jobs</Link>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{jobId ? 'Applicants' : 'My Applications'}</h1>
        <select className={selectStyle} value={status || ''} aria-label="Filter by status"
          onChange={event => setParams(event.target.value ? { status: event.target.value } : {})}>
          <option value="">All statuses</option>
          {statuses}
        </select>
      </div>
      {message && <Alert variant="success">{message}</Alert>}
      <DataView key={revision} load={applicationService.list} params={{ jobId, status, page }} label="applications">
        {({ applications, job, pagination }) => (
          <>
            {job && <p className="font-semibold text-brand-700 [overflow-wrap:anywhere]">{job.title} · {job.companyName}</p>}
            {!applications.length && <Card className="space-y-3 text-center">
              <p>{status || page !== '1' ? 'No matching applications.' : jobId ? 'No applicants yet.' : 'You haven’t applied to any jobs yet.'}</p>
              {status || page !== '1'
                ? <Button variant="outline" onClick={() => setParams({})}>Show all</Button>
                : !jobId && <Link className="inline-block font-semibold text-brand-600" to={ROUTES.JOBS}>Browse Jobs</Link>}
            </Card>}
            {applications.map(item => <ApplicationCard key={item._id} item={item} recruiter={!!jobId}
              onUpdate={text => {
                setMessage(text);
                if (status && applications.length === 1 && pagination.page > 1) go(pagination.page - 1);
                else refresh(value => value + 1);
              }} />)}
            {pagination.totalPages > 1 && <nav className="flex flex-wrap items-center justify-center gap-3 text-sm">
              <Button variant="outline" disabled={pagination.page === 1} onClick={() => go(pagination.page - 1)}>Previous</Button>
              <span>Page {page} of {pagination.totalPages}</span>
              <Button variant="outline" disabled={pagination.page >= Math.min(10000, pagination.totalPages)}
                onClick={() => go(pagination.page + 1)}>Next</Button>
            </nav>}
          </>
        )}
      </DataView>
    </section>
  );
}
