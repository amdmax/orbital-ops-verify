import type { CSSProperties, ReactNode } from 'react';
import type { DashboardModel } from '../domain/dashboard';
import type { Tone } from '../domain/status';
import { formatTimestamp } from '../format';

interface TileProps {
  label: string;
  tone: Tone;
  value: ReactNode;
  sub: ReactNode;
  valueStyle?: CSSProperties;
}

function Tile({ label, tone, value, sub, valueStyle }: TileProps) {
  return (
    <div className={`tile ${tone}`}>
      <div className="tile-label">{label}</div>
      <div className="tile-value" style={valueStyle}>
        {value}
      </div>
      <div className="tile-sub">{sub}</div>
    </div>
  );
}

export default function SummaryTiles({ model }: { model: DashboardModel }) {
  const { o2, power, hullTemp, integrity, incidents, resupply, crew } = model;
  return (
    <div className="tiles">
      <Tile
        label="O2 Level"
        tone={o2.tone}
        value={<>{o2.value.toFixed(1)}<span className="tile-unit">%</span><span className="tile-trend">{o2.trend}</span></>}
        sub="floor 19.5 · cabin nominal 20.9"
      />
      <Tile
        label="Power Output"
        tone={power.tone}
        value={<>{power.value}<span className="tile-unit">kW</span><span className="tile-trend">{power.trend}</span></>}
        sub={`avg ${power.avg.toFixed(0)} kW · budget ${power.budgetPct}%`}
      />
      <Tile
        label="Hull Temp"
        tone={hullTemp.tone}
        value={<>{hullTemp.value}<span className="tile-unit">°C</span></>}
        sub="day/night swing normal"
      />
      <Tile
        label="Hull Integrity"
        tone={integrity.tone}
        value={<>{integrity.value.toFixed(1)}<span className="tile-unit">%</span></>}
        sub="MMOD shielding rated to 97.0"
      />
      <Tile
        label="Open Incidents"
        tone={incidents.tone}
        value={<>{incidents.open}<span className="tile-unit">open</span></>}
        sub={`${incidents.critical} critical · ${incidents.warning} warning · ${incidents.resolvedToday} resolved today`}
      />
      <Tile
        label="Next Resupply"
        tone={resupply.tone}
        value={resupply.label}
        valueStyle={{ fontSize: 24 }}
        sub={formatTimestamp(resupply.whenIso)}
      />
      <Tile
        label="Crew Rest"
        tone={crew.tone}
        value={<>{crew.avgSleep}<span className="tile-unit">h avg</span></>}
        sub={`${crew.onDuty} on duty · ${crew.offDuty} off duty`}
      />
      <Tile
        label="Shift Board"
        tone="tile-ok"
        value={`α ${crew.shifts['alpha'] || 0} · β ${crew.shifts['beta'] || 0} · γ ${crew.shifts['gamma'] || 0}`}
        valueStyle={{ fontSize: 20 }}
        sub={`commissioned ${formatTimestamp(model.commissionedIso)}`}
      />
    </div>
  );
}
