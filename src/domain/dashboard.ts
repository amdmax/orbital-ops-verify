// Assembles the full dashboard view-model from the four API payloads. All the
// branchy math lives in the smaller domain modules; this is pure composition so
// the Dashboard component can stay presentational.

import type { Station, TelemetryResponse, CrewResponse, IncidentsResponse, Incident } from '../api/types';
import { MISSION_NOW_ISO, MISSION_TODAY, STATUS_COLORS, THRESHOLDS } from '../config';
import { average, latest, trend, type Trend } from './telemetry';
import {
  computeStationStatus,
  o2Tone,
  powerBudget,
  hullTempTone,
  integrityTone,
  incidentTone,
  resupplyCountdown,
  type StationStatus,
  type Tone,
} from './status';
import { countIncidents, topUnresolved } from './incidents';
import { crewStats } from './crew';

export interface DashboardModel {
  status: StationStatus;
  statusColor: string;
  lastSyncIso: string;
  commissionedIso: string;
  o2: { value: number; tone: Tone; trend: Trend };
  power: { value: number; tone: Tone; trend: Trend; avg: number; budgetPct: number };
  hullTemp: { value: number; tone: Tone };
  integrity: { value: number; tone: Tone };
  incidents: { open: number; critical: number; warning: number; resolvedToday: number; tone: Tone; top: Incident | null };
  resupply: { label: string; tone: Tone; whenIso: string };
  crew: { onDuty: number; offDuty: number; shifts: Record<string, number>; avgSleep: number; tone: Tone };
}

export function buildDashboardModel(
  station: Station,
  telemetry: TelemetryResponse,
  crew: CrewResponse,
  incidents: IncidentsResponse
): DashboardModel {
  const o2Points = telemetry.series.o2.points;
  const powerPoints = telemetry.series.power.points;
  const hullTemp = latest(telemetry.series.hullTemp.points);
  const integrity = latest(telemetry.series.hullIntegrity.points);

  const latestO2 = latest(o2Points);
  const latestPower = latest(powerPoints);
  const counts = countIncidents(incidents.items, MISSION_TODAY);
  const status = computeStationStatus(latestO2, latestPower, counts.unresolvedCritical);
  const budget = powerBudget(latestPower);
  const cStats = crewStats(crew.members);
  const resupply = resupplyCountdown(station.nextResupply, MISSION_NOW_ISO);

  return {
    status,
    statusColor: STATUS_COLORS[status],
    lastSyncIso: telemetry.updated,
    commissionedIso: `${station.commissioned}T00:00:00Z`,
    o2: { value: latestO2, tone: o2Tone(latestO2), trend: trend(o2Points, THRESHOLDS.trendO2Delta) },
    power: {
      value: latestPower,
      tone: budget.tone,
      trend: trend(powerPoints, THRESHOLDS.trendPowerDelta),
      avg: average(powerPoints),
      budgetPct: budget.pct,
    },
    hullTemp: { value: hullTemp, tone: hullTempTone(hullTemp) },
    integrity: { value: integrity, tone: integrityTone(integrity) },
    incidents: {
      open: counts.unresolvedCritical + counts.unresolvedWarning,
      critical: counts.unresolvedCritical,
      warning: counts.unresolvedWarning,
      resolvedToday: counts.resolvedToday,
      tone: incidentTone(counts.unresolvedCritical, counts.unresolvedWarning),
      top: topUnresolved(incidents.items),
    },
    resupply: { label: resupply.label, tone: resupply.tone, whenIso: station.nextResupply },
    crew: {
      onDuty: cStats.onDuty,
      offDuty: cStats.offDuty,
      shifts: cStats.shifts,
      avgSleep: cStats.avgSleep,
      tone: cStats.sleepTone,
    },
  };
}
