import { useQuery } from '@tanstack/react-query';
import { getHealth } from '../lib/api';

export function HealthBadge() {
  const { data, isError, isLoading } = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
    refetchInterval: 15000,
  });

  const ok = data?.status === 'ok';
  const label = isLoading ? 'checking…' : isError ? 'offline' : (data?.status ?? 'unknown');
  const color = isLoading ? 'bg-warning' : ok ? 'bg-success' : 'bg-error';

  return (
    <div className="flex items-center gap-2 text-sm text-d-muted" title={data ? `v${data.version}` : ''}>
      <span className={`inline-block h-2.5 w-2.5 rounded-full ${color}`} />
      <span>API: {label}</span>
    </div>
  );
}
