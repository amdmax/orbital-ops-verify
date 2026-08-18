import { useState } from 'react';
import { useApiResource } from '../hooks/useApiResource';
import type { IncidentsResponse } from '../api/types';
import { sortIncidents } from '../domain/incidents';
import { formatTimestamp, severityColor } from '../format';
import Panel from './Panel';

// Incident feed. The old copy silently swallowed errors after its retries; the
// shared hook now surfaces them, which is the behavior ops actually wanted.

export default function IncidentFeed() {
  const { data, loading, error, retry } = useApiResource<IncidentsResponse>('incidents');
  const [showResolved, setShowResolved] = useState(false);
  const items = data ? sortIncidents(data.items.filter((i) => showResolved || !i.resolved)) : [];

  const title = (
    <>
      Incidents
      <label className="toggle">
        <input type="checkbox" checked={showResolved} onChange={(e) => setShowResolved(e.target.checked)} />
        show resolved
      </label>
    </>
  );

  return (
    <Panel title={title} loading={loading} error={error} onRetry={retry} loadingLabel="Loading incident feed…">
      <ul className="incident-list">
        {items.map((inc) => (
          <li key={inc.id} className={inc.resolved ? 'incident-row incident-resolved' : 'incident-row'}>
            <span className="incident-sev" style={{ background: severityColor(inc.severity) }}>
              {inc.severity}
            </span>
            <div className="incident-main">
              <span className="incident-title">
                {inc.id} · {inc.title}
              </span>
              <span className="incident-meta">
                {inc.system} · {formatTimestamp(inc.timestamp)} · {inc.resolved ? 'resolved' : 'open'}
              </span>
            </div>
          </li>
        ))}
        {items.length === 0 && <li className="incident-empty">No incidents to show.</li>}
      </ul>
    </Panel>
  );
}
