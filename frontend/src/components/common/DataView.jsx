import { useEffect, useState } from 'react';
import Alert from './Alert';
import Button from './Button';
import { useAuth } from '../../hooks/useAuth';

export default function DataView({ load, params, label, children }) {
  const { user, isLoading } = useAuth();
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState(null);
  const query = JSON.stringify(params || {});
  const key = JSON.stringify([query, user?.id, attempt]);

  useEffect(() => {
    if (isLoading) return;
    const controller = new AbortController();
    load(JSON.parse(query), controller.signal).then(({ data }) => {
      if (!controller.signal.aborted) setResult({ key, data, load });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ key, error, load });
    });
    return () => controller.abort();
  }, [key, query, load, isLoading]);

  if (isLoading || key !== result?.key || result.load !== load) {
    return <p role="status" className="animate-pulse py-6 text-slate-500">Loading {label}…</p>;
  }
  if (result.error) return (
    <Alert variant="error">
      <p className="mb-2">{result.error.message}</p>
      <Button size="sm" variant="outline" onClick={() => retry(attempt + 1)}>Retry</Button>
    </Alert>
  );
  return children(result.data);
}
