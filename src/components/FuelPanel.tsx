import { useApiResource } from '../hooks/useApiResource';
import type { FuelResponse } from '../api/types';
import { totalCurrentKg, fillPct, daysOfFuelRemaining, fuelTone } from '../domain/fuel';
import Panel from './Panel';

// Fuel Reserves widget. Built with the new-widget skill: typed data via the
// shared hook, all math in src/domain/fuel.ts, thin presentation here.

function formatDays(days: number): string {
  return Number.isFinite(days) ? `${days.toFixed(1)}d` : '∞';
}

export default function FuelPanel() {
  const { data, loading, error, retry } = useApiResource<FuelResponse>('fuel');

  return (
    <Panel title="Fuel Reserves" loading={loading} error={error} onRetry={retry} loadingLabel="Loading fuel reserves…">
      {data && <FuelBody data={data} />}
    </Panel>
  );
}

function FuelBody({ data }: { data: FuelResponse }) {
  const days = daysOfFuelRemaining(data.tanks, data.dailyConsumptionKg);
  return (
    <div className="fuel-body">
      <div className={`tile ${fuelTone(days)}`}>
        <div className="tile-label">Days of Fuel</div>
        <div className="tile-value">{formatDays(days)}</div>
        <div className="tile-sub">
          {totalCurrentKg(data.tanks)} kg · {fillPct(data.tanks)}% full · burn {data.dailyConsumptionKg} kg/day
        </div>
      </div>
      <ul className="fuel-list">
        {data.tanks.map((t) => (
          <li key={t.id} className="fuel-row">
            <span className="fuel-name">{t.id}</span>
            <span className="fuel-type">{t.type}</span>
            <span className="fuel-amount">
              {t.currentKg} / {t.capacityKg} kg
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
