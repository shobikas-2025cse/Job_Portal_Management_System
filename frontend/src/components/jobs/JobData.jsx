import { useEffect, useState } from 'react';
import Alert from '../common/Alert';
import Button from '../common/Button';
import { jobService } from '../../services/jobService';
import { useAuth } from '../../hooks/useAuth';

export default function JobData({ id, params, children }) {
  const { user, isLoading } = useAuth();
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState(null);
  const query = JSON.stringify(params || {});
  const key = JSON.stringify([id, query, user?.id, attempt]);

  useEffect(() => {
    if (isLoading) return;
    const controller = new AbortController();
    const request = id
      ? jobService.getJobById(id, controller.signal)
      : jobService.getJobs(JSON.parse(query), controller.signal);
    request.then(({ data }) => {
      if (!controller.signal.aborted) setResult({ key, data });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ key, error });
    });
    return () => controller.abort();
  }, [key, query, id, isLoading]);

  if (isLoading || key !== result?.key) {
    return <p role="status" className="animate-pulse py-6 text-slate-500">Loading {id ? 'job' : 'jobs'}…</p>;
  }
  if (result.error) return (
    <Alert variant="error">
      <p className="mb-2">{result.error.message}</p>
      <Button size="sm" variant="outline" onClick={() => retry(attempt + 1)}>Retry</Button>
    </Alert>
  );
  return children(result.data);
}
