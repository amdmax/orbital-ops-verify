import { useApiResource } from '../hooks/useApiResource';
import type { CrewResponse } from '../api/types';
import { sortCrew } from '../domain/crew';
import Panel from './Panel';

// Crew roster panel. Fetching, retry, and cancellation now come from the shared
// hook; ordering is pure domain logic.

export default function CrewPanel() {
  const { data, loading, error, retry } = useApiResource<CrewResponse>('crew');
  const members = data ? sortCrew(data.members) : [];

  return (
    <Panel title="Crew" loading={loading} error={error} onRetry={retry} loadingLabel="Loading crew roster…">
      <ul className="crew-list">
        {members.map((m) => (
          <li key={m.id} className={m.onDuty ? 'crew-row crew-on' : 'crew-row'}>
            <span className="crew-dot" style={{ background: m.onDuty ? '#3ddc84' : '#8892a6' }} />
            <div className="crew-main">
              <span className="crew-name">{m.name}</span>
              <span className="crew-role">{m.role} · shift {m.shift}</span>
            </div>
            <div className="crew-vitals">
              <span title="heart rate">♥ {m.heartRate}</span>
              <span title="sleep last night">☾ {m.sleepHours}h</span>
              <span title="mission day">d{m.missionDay}</span>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
