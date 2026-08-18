import { useState } from 'react';
import { useApiResource } from '../hooks/useApiResource';
import type { TelemetryResponse } from '../api/types';
import { downsample, buildSparkline, latest } from '../domain/telemetry';
import { SEVERITY_COLORS, THRESHOLDS } from '../config';
import Panel from './Panel';

// Telemetry sparklines. Fetch/retry/cancel are shared; the chart math is pure
// domain logic (downsample + sparkline geometry).

const SPARK_W = 320;
const SPARK_H = 80;
const MAX_POINTS = 12;

export default function TelemetryChart() {
  const { data, loading, error, retry } = useApiResource<TelemetryResponse>('telemetry');
  const [selected, setSelected] = useState('o2');

  return (
    <Panel title="Telemetry" loading={loading} error={error} onRetry={retry} loadingLabel="Loading telemetry…">
      {data && <TelemetryBody data={data} selected={selected} onSelect={setSelected} />}
    </Panel>
  );
}

interface TelemetryBodyProps {
  data: TelemetryResponse;
  selected: string;
  onSelect: (key: string) => void;
}

function TelemetryBody({ data, selected, onSelect }: TelemetryBodyProps) {
  const series = data.series[selected];
  const points = downsample(series.points, MAX_POINTS);
  const spark = buildSparkline(points, SPARK_W, SPARK_H);
  const current = latest(points);
  const breach = selected === 'o2' && current < THRESHOLDS.o2FloorCritical;

  return (
    <>
      <div className="chart-tabs">
        {Object.keys(data.series).map((key) => (
          <button
            key={key}
            className={key === selected ? 'chart-tab chart-tab-active' : 'chart-tab'}
            onClick={() => onSelect(key)}
          >
            {data.series[key].label}
          </button>
        ))}
      </div>
      <div className="chart-body">
        <svg viewBox={`0 0 ${SPARK_W} ${SPARK_H}`} className="sparkline" preserveAspectRatio="none">
          <polyline
            points={spark.coords}
            fill="none"
            stroke={breach ? SEVERITY_COLORS.critical : SEVERITY_COLORS.info}
            strokeWidth="2"
          />
        </svg>
        <div className="chart-stats">
          <span>
            latest <strong>{current.toFixed(1)}</strong> {series.unit}
          </span>
          <span>min {spark.min.toFixed(1)}</span>
          <span>max {spark.max.toFixed(1)}</span>
          {breach && <span className="chart-breach">below floor!</span>}
        </div>
      </div>
    </>
  );
}
