// Pure station-status logic. Given the latest telemetry readings and incident
// counts, decide the overall status and per-tile severity tone.

import { THRESHOLDS } from '../config';

export type StationStatus = 'NOMINAL' | 'DEGRADED' | 'CRITICAL';
export type Tone = 'tile-ok' | 'tile-warn' | 'tile-bad';

export function computeStationStatus(o2: number, power: number, unresolvedCritical: number): StationStatus {
  if (o2 < THRESHOLDS.o2FloorCritical || unresolvedCritical > 1) {
    return 'CRITICAL';
  }
  if (o2 < THRESHOLDS.o2FloorDegraded || power < THRESHOLDS.powerDegradedKw || unresolvedCritical > 0) {
    return 'DEGRADED';
  }
  return 'NOMINAL';
}

export function o2Tone(o2: number): Tone {
  if (o2 < THRESHOLDS.o2FloorCritical) return 'tile-bad';
  if (o2 < THRESHOLDS.o2FloorDegraded) return 'tile-warn';
  return 'tile-ok';
}

export function powerBudget(latestPower: number): { pct: number; tone: Tone } {
  const pct = Math.round((latestPower / THRESHOLDS.powerBudgetMaxKw) * 100);
  let tone: Tone = 'tile-ok';
  if (pct < THRESHOLDS.powerBudgetBadPct) tone = 'tile-bad';
  else if (pct < THRESHOLDS.powerBudgetWarnPct) tone = 'tile-warn';
  return { pct, tone };
}

export function hullTempTone(temp: number): Tone {
  return temp > THRESHOLDS.hullTempHighC || temp < THRESHOLDS.hullTempLowC ? 'tile-warn' : 'tile-ok';
}

export function integrityTone(pct: number): Tone {
  if (pct < THRESHOLDS.hullIntegrityBadPct) return 'tile-bad';
  if (pct < THRESHOLDS.hullIntegrityWarnPct) return 'tile-warn';
  return 'tile-ok';
}

export function incidentTone(critical: number, warning: number): Tone {
  if (critical > 0) return 'tile-bad';
  if (warning > 0) return 'tile-warn';
  return 'tile-ok';
}

export function resupplyCountdown(nextIso: string, nowIso: string): { label: string; tone: Tone } {
  const dayMs = 1000 * 60 * 60 * 24;
  const msLeft = new Date(nextIso).getTime() - new Date(nowIso).getTime();
  const daysLeft = Math.floor(msLeft / dayMs);
  const hoursLeft = Math.floor((msLeft % dayMs) / (1000 * 60 * 60));
  let label = `${daysLeft}d ${hoursLeft}h`;
  let tone: Tone = 'tile-ok';
  if (daysLeft < THRESHOLDS.resupplyBadDays) {
    tone = 'tile-bad';
    label += ' ⚠';
  } else if (daysLeft < THRESHOLDS.resupplyWarnDays) {
    tone = 'tile-warn';
  }
  return { label, tone };
}
