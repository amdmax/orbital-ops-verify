import { useApiResource } from '../hooks/useApiResource';
import type { Station, TelemetryResponse, CrewResponse, IncidentsResponse } from '../api/types';
import { buildDashboardModel } from '../domain/dashboard';
import { POLL_INTERVAL_MS } from '../config';
import StationHeader from './StationHeader';
import AlertBanner from './AlertBanner';
import SummaryTiles from './SummaryTiles';

// Mission control view. Data comes from the shared hook (with polling); all the
// computation lives in src/domain/dashboard.ts. This component just composes.

const poll = { pollIntervalMs: POLL_INTERVAL_MS };

export default function Dashboard() {
  const station = useApiResource<Station>('station', poll);
  const telemetry = useApiResource<TelemetryResponse>('telemetry', poll);
  const crew = useApiResource<CrewResponse>('crew', poll);
  const incidents = useApiResource<IncidentsResponse>('incidents', poll);

  const error = station.error ?? telemetry.error ?? crew.error ?? incidents.error;
  const retryAll = () => {
    station.retry();
    telemetry.retry();
    crew.retry();
    incidents.retry();
  };

  if (error) {
    return <DashboardError message={error} onRetry={retryAll} />;
  }
  if (!station.data || !telemetry.data || !crew.data || !incidents.data) {
    return <DashboardLoading />;
  }

  const model = buildDashboardModel(station.data, telemetry.data, crew.data, incidents.data);

  return (
    <div className="dashboard">
      <StationHeader
        station={station.data}
        status={model.status}
        statusColor={model.statusColor}
        lastSyncIso={model.lastSyncIso}
      />
      <AlertBanner status={model.status} statusColor={model.statusColor} top={model.incidents.top} />
      <SummaryTiles model={model} />
    </div>
  );
}

function DashboardLoading() {
  return (
    <div className="dashboard dashboard-loading">
      <div className="spinner" />
      <p>Establishing uplink to ISS Kruger-60…</p>
    </div>
  );
}

function DashboardError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="dashboard dashboard-error">
      <h1>⚠ Uplink lost</h1>
      <p>{message}</p>
      <button onClick={onRetry}>Retry uplink</button>
    </div>
  );
}
