import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alert from '../../components/common/Alert';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import JobData from '../../components/jobs/JobData';
import { JobSelect } from '../../components/jobs/JobFields';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';
import { jobService } from '../../services/jobService';

function JobForm({ job = {} }) {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const originalDate = job.applicationDeadline?.slice(0, 10) || '';

  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    for (const field of ['title', 'companyName', 'location', 'description']) {
      if (!data[field].trim()) return setError('Fill in all required fields using more than spaces.');
    }
    data.skills = [...new Set(data.skills.split(',').map(skill => skill.trim()).filter(Boolean))];
    if (data.skills.length > 30 || data.skills.some(skill => skill.length > 60)) {
      return setError('Enter up to 30 skills of at most 60 characters each.');
    }
    for (const field of ['salaryMin', 'salaryMax']) data[field] = data[field] === '' ? null : Number(data[field]);
    if (data.salaryMin != null && data.salaryMax != null && data.salaryMin > data.salaryMax) {
      return setError('Maximum salary must be at least the minimum salary.');
    }
    if (job._id && originalDate === data.applicationDeadline) delete data.applicationDeadline;
    else if (!data.applicationDeadline) data.applicationDeadline = null;
    else if (data.applicationDeadline < new Date().toISOString().slice(0, 10)) {
      return setError('Choose a future deadline.');
    }
    setSaving(true);
    setError('');
    try {
      const result = job._id ? await jobService.updateJob(job._id, data) : await jobService.createJob(data);
      navigate(ROUTES.RECRUITER_JOBS, { replace: true, state: { message: result.message } });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Card>
      <form onSubmit={submit}>
        <fieldset disabled={saving} className="grid min-w-0 gap-5 sm:grid-cols-2">
          <Input name="title" label="Job title" required maxLength={150} defaultValue={job.title} />
          <Input name="companyName" label="Company" required maxLength={150} defaultValue={job.companyName} />
          <Input name="location" label="Location" required maxLength={150} defaultValue={job.location} />
          <JobSelect name="employmentType" label="Employment" value={job.employmentType} />
          <JobSelect name="workplaceType" label="Workplace" value={job.workplaceType} />
          <Input name="applicationDeadline" label="Application deadline (end of day UTC)" type="date" defaultValue={originalDate} />
          <Input name="salaryMin" label="Minimum salary" type="number" min="0" step="any" defaultValue={job.salaryMin ?? ''} />
          <Input name="salaryMax" label="Maximum salary" type="number" min="0" step="any" defaultValue={job.salaryMax ?? ''} />
          <div className="sm:col-span-2">
            <Input name="skills" label="Skills (comma-separated)" defaultValue={job.skills?.join(', ')} />
          </div>
          {['description', 'responsibilities', 'requirements'].map(name => (
            <label key={name} className="text-sm font-medium capitalize text-slate-700 sm:col-span-2">
              {name}{name === 'description' && ' *'}
              <textarea name={name} required={name === 'description'} rows={4} defaultValue={job[name]}
                maxLength={name === 'description' ? 10000 : 5000}
                className="mt-1.5 block w-full rounded-xl border border-slate-200 p-3 font-normal normal-case focus:ring-2 focus:ring-brand-200" />
            </label>
          ))}
          <JobSelect label="Status" name="status" value={job.status || 'draft'} />
          <p className="self-end text-sm text-slate-500">Only published jobs are visible to candidates.</p>
        </fieldset>
        {error && <Alert className="mt-5" variant="error">{error}</Alert>}
        <div className="mt-6 flex items-center gap-5">
          <Button type="submit" isLoading={saving}>{job._id ? 'Save changes' : 'Create job'}</Button>
          <Link className="text-sm font-semibold text-brand-600" to={ROUTES.RECRUITER_JOBS}>Cancel</Link>
        </div>
      </form>
    </Card>
  );
}

export default function JobFormPage() {
  const { id } = useParams();
  const { user } = useAuth();
  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-3xl font-bold">{id ? 'Edit job' : 'Create job'}</h1>
      {id ? <JobData id={id}>
        {({ job }) => job.createdBy === user.id ? <JobForm key={job._id} job={job} /> : <Alert variant="error">You can only edit your own jobs.</Alert>}
      </JobData> : <JobForm />}
    </section>
  );
}
