// Pure presentation helpers: timestamp/clock formatting and severity colors.

import type { Severity } from '../api/types';
import { SEVERITY_COLORS } from '../config';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

export function formatClock(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

export function severityColor(severity: string): string {
  if (severity === 'critical' || severity === 'warning' || severity === 'info') {
    return SEVERITY_COLORS[severity as Severity];
  }
  return SEVERITY_COLORS.default;
}
