import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { MapPin, Search, Plus, ArrowRight } from 'lucide-react';
import Alert from '../../components/common/Alert';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import JobData from '../../components/jobs/JobData';
import { JobMeta, JobSelect } from '../../components/jobs/JobFields';
import { ROUTES, getJobDetailsPath } from '../../constants/routes';
import { jobService } from '../../services/jobService';

function Filters({ params, setParams }) {
  function search(event) {
    event.preventDefault();
    const values = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (value.trim()) values.set(key, value.trim());
    }
    setParams(values);
  }
  return (
    <Card padding="sm">
      <form onSubmit={search} className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[2fr_1.3fr_1fr_1fr_auto]">
        <Input label="Search jobs" name="search" leftIcon={Search} placeholder="Title, company or skill"
          maxLength={100} defaultValue={params.get('search') || ''} />
        <Input label="Location" name="location" leftIcon={MapPin} maxLength={150} defaultValue={params.get('location') || ''} />
        <JobSelect label="Employment" name="employmentType" value={params.get('employmentType') || ''} optional />
        <JobSelect label="Workplace" name="workplaceType" value={params.get('workplaceType') || ''} optional />
        <div className="flex gap-1">
          <Button type="submit">Search</Button>
          <Button variant="ghost" onClick={() => setParams({})}>Clear</Button>
        </div>
      </form>
    </Card>
  );
}

export default function JobsPage({ manage = false }) {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const [notice, setNotice] = useState(location.state?.message ? { message: location.state.message } : null);
  const [busy, setBusy] = useState('');
  const [revision, refresh] = useState(0);
  const query = manage ? { mine: true } : {};
  for (const name of ['search', 'location', 'employmentType', 'workplaceType', 'page']) {
    if (params.get(name)) query[name] = params.get(name);
  }

  function go(page) {
    const next = new URLSearchParams(params);
    next.set('page', page);
    setParams(next);
    window.scrollTo(0, 0);
  }

  async function remove(job, lastOnPage) {
    if (!window.confirm('Permanently delete “' + job.title + '”?')) return;
    setBusy(job._id);
    try {
      const { message } = await jobService.deleteJob(job._id);
      setNotice({ message });
      if (lastOnPage && query.page > 1) go(Number(query.page) - 1);
      else refresh(revision + 1);
    } catch (error) {
      setNotice({ error: true, message: error.message });
    } finally {
      setBusy('');
      window.scrollTo(0, 0);
    }
  }

  return (
    <section className={'mx-auto max-w-7xl space-y-6 ' + (manage ? '' : 'px-4 py-12 sm:px-6 lg:px-8')}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-slate-950">{manage ? 'My Job Listings' : 'Browse Jobs'}</h1>
        {manage && <Link className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700" to={ROUTES.NEW_JOB}><Plus size={16} /> Create job</Link>}
      </div>
      {manage && notice && <Alert variant={notice.error ? 'error' : 'success'}>
        <div className="flex justify-between gap-3">
          {notice.message}
          <button className="font-semibold" onClick={() => setNotice(null)}>Dismiss</button>
        </div>
      </Alert>}
      <Filters key={location.key} params={params} setParams={setParams} />
      <JobData key={revision} params={query}>
        {({ jobs, pagination: { page, total, totalPages } }) => (
          <>
            <p className="text-sm font-medium text-slate-500" role="status">{total} {total === 1 ? 'job' : 'jobs'} · Newest first</p>
            {!jobs.length && <Card className="text-center">
              <h2 className="text-lg font-semibold">{params.size ? 'No jobs on this page' : manage ? 'Create your first job to get started' : 'No published jobs yet'}</h2>
              {!!params.size && <Button className="mt-4" variant="outline" onClick={() => setParams({})}>Show all jobs</Button>}
            </Card>}
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {jobs.map(job => (
                <Card key={job._id} hover className="flex min-w-0 flex-col gap-4 [overflow-wrap:anywhere]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-brand-600">{job.companyName}</span>
                    {manage && <Badge variant={job.status === 'published' ? 'emerald' : job.status === 'draft' ? 'amber' : 'slate'} className="capitalize">{job.status}</Badge>}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold"><Link className="hover:text-brand-600" to={getJobDetailsPath(job._id)} state={{ from: location.pathname + location.search }}>{job.title}</Link></h2>
                    <p className="mt-2 flex items-center gap-1 text-sm text-slate-500"><MapPin size={15} />{job.location}</p>
                  </div>
                  <JobMeta job={job} />
                  <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-sm font-semibold text-brand-600">
                    <Link className="mr-auto inline-flex items-center gap-1 hover:underline" to={getJobDetailsPath(job._id)} state={{ from: location.pathname + location.search }}>Details <ArrowRight size={15} /></Link>
                    {manage && <>
                      <Link to={ROUTES.JOB_APPLICANTS.replace(':jobId', job._id)}>Applicants</Link>
                      <Link to={ROUTES.RECRUITER_JOBS + '/' + job._id + '/edit'}>Edit</Link>
                      <Button size="sm" variant="danger" disabled={!!busy} isLoading={busy === job._id} onClick={() => remove(job, jobs.length === 1)}>Delete</Button>
                    </>}
                  </div>
                </Card>
              ))}
            </div>
            {totalPages > 1 && <nav aria-label="Job pages" className="flex flex-wrap items-center justify-center gap-3 text-sm">
              <Button variant="outline" disabled={page <= 1} onClick={() => go(page - 1)}>Previous</Button>
              <span>Page {page} of {totalPages}</span>
              <Button variant="outline" disabled={page >= totalPages || page >= 10000} onClick={() => go(page + 1)}>Next</Button>
            </nav>}
          </>
        )}
      </JobData>
    </section>
  );
}
