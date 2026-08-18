// Central configuration. Every threshold, interval, and color lives here so
// components and domain logic never hardcode a magic number.

import type { Severity } from './api/types';

export const API_BASE = '/api';

export const POLL_INTERVAL_MS = 5000;

// The fixtures are a frozen snapshot; "now" and "today" are pinned to it so the
// resupply countdown and "resolved today" count are deterministic.
export const MISSION_NOW_ISO = '2036-07-11T09:00:00Z';
export const MISSION_TODAY = '2036-07-11';

// Shared fetch retry policy (see src/hooks/useApiResource.ts).
export const RETRY_LIMIT = 3;
export const RETRY_DELAY_MS = 1000;

// Alert thresholds. The O2 floor is 19.5 (critical) / 19.9 (degraded): the
// mission-control wall-display value, not the older 19.0 handbook figure.
// See docs/refactor-plan.md for the decision.
export const THRESHOLDS = {
  o2FloorCritical: 19.5,
  o2FloorDegraded: 19.9,
  powerDegradedKw: 50,
  powerBudgetMaxKw: 90,
  powerBudgetBadPct: 55,
  powerBudgetWarnPct: 75,
  hullTempHighC: 40,
  hullTempLowC: -30,
  hullIntegrityBadPct: 98,
  hullIntegrityWarnPct: 99,
  resupplyBadDays: 7,
  resupplyWarnDays: 14,
  crewSleepBadHours: 6,
  crewSleepWarnHours: 7,
  trendO2Delta: 0.15,
  trendPowerDelta: 2,
  fuelDaysBadDays: 30,
  fuelDaysWarnDays: 90,
} as const;

// Status pill colors, keyed by the station status string.
export const STATUS_COLORS = {
  NOMINAL: '#3ddc84',
  DEGRADED: '#ffb020',
  CRITICAL: '#ff4d4d',
} as const;

export const SEVERITY_COLORS: Record<Severity | 'default', string> = {
  critical: '#ff4d4d',
  warning: '#ffb020',
  info: '#4da3ff',
  default: '#8892a6',
};
