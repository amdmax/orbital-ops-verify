import type { Incident } from '../api/types';
import type { StationStatus } from '../domain/status';
import { formatTimestamp } from '../format';

interface AlertBannerProps {
  status: StationStatus;
  statusColor: string;
  top: Incident | null;
}

export default function AlertBanner({ status, statusColor, top }: AlertBannerProps) {
  if (status === 'NOMINAL' || !top) return null;
  return (
    <div className="alert-banner" style={{ borderColor: statusColor }}>
      <strong style={{ color: statusColor }}>{status === 'CRITICAL' ? 'CRITICAL ALERT' : 'ATTENTION'}</strong>
      <span style={{ marginLeft: 10 }}>
        {top.id}: {top.title}
      </span>
      <span style={{ marginLeft: 'auto', color: '#8892a6', fontSize: 12 }}>{formatTimestamp(top.timestamp)}</span>
    </div>
  );
}
