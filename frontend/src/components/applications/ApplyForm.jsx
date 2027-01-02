import { useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../common/Alert';
import Button from '../common/Button';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../constants/routes';
import { ROLES } from '../../constants/roles';
import { applicationService } from '../../services/applicationService';

const types = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

function fileError(file) {
  const extension = file?.name.split('.').pop().toLowerCase();
  if (!file?.size || !Object.hasOwn(types, extension) || file.type !== types[extension]) {
    return 'Choose a nonempty PDF, DOC or DOCX file.';
  }
  return file.size > 5 * 1024 * 1024 ? 'Resume exceeds 5 MB.' : '';
}

export default function ApplyForm({ job, applicationId }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  if (applicationId || message) return (
    <Alert variant="success">
      {message || 'You have already applied to this job.'}{' '}
      <Link className="font-semibold underline" to={ROUTES.SEEKER_APPLICATIONS}>My Applications</Link>
    </Alert>
  );
  if (job.status !== 'published' || user?.id === job.createdBy) return null;
  if (job.applicationDeadline && Date.parse(job.applicationDeadline) <= Date.now()) {
    return <Alert variant="warning">The application deadline has passed.</Alert>;
  }
  if (!user) return <Link className="font-semibold text-brand-600" to={ROUTES.LOGIN}
    state={{ applyJobId: job._id }}>Sign in to apply</Link>;
  if (user.role !== ROLES.JOB_SEEKER) return null;

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const problem = fileError(form.get('resume'));
    if (problem) return setError(problem);
    setError('');
    setBusy(true);
    try {
      const result = await applicationService.apply(job._id, form);
      setMessage(result.message);
    } catch (err) {
      if (err.status === 409 && err.data?.code === 'ALREADY_APPLIED') setMessage(err.message);
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!open) return <Button onClick={() => setOpen(true)}>Apply now</Button>;
  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-brand-100 bg-brand-50/40 p-5">
      <h2 className="text-lg font-bold">Apply for this role</h2>
      <label className="block text-sm font-medium">
        Resume (PDF, DOC or DOCX, up to 5 MB)
        <input required disabled={busy} type="file" name="resume" accept=".pdf,.doc,.docx"
          onChange={event => setError(fileError(event.target.files[0]))}
          className="mt-2 block w-full text-slate-600 file:mr-3 file:rounded-lg file:bg-brand-100 file:px-3 file:py-2 file:text-brand-700" />
      </label>
      <label className="block text-sm font-medium">
        Cover letter (optional)
        <textarea name="coverLetter" disabled={busy} rows={5} maxLength={5000}
          className="mt-2 block w-full rounded-xl border border-slate-200 bg-white p-3" />
      </label>
      {error && <Alert variant="error">{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" isLoading={busy}>{busy ? 'Uploading…' : 'Submit application'}</Button>
        <Button disabled={busy} variant="ghost" onClick={() => { setOpen(false); setError(''); }}>Cancel</Button>
      </div>
    </form>
  );
}
