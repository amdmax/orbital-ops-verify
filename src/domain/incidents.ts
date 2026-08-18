// Pure incident logic: severity ranking, sorting, counts, and the single most
// urgent open incident.

import type { Incident, Severity } from '../api/types';

const RANK: Record<Severity, number> = { critical: 0, warning: 1, info: 2 };

export function rankSeverity(severity: string): number {
  return severity in RANK ? RANK[severity as Severity] : 3;
}

export function sortIncidents(items: Incident[]): Incident[] {
  return [...items].sort((a, b) => {
    const ra = rankSeverity(a.severity);
    const rb = rankSeverity(b.severity);
    if (ra !== rb) return ra - rb;
    return a.timestamp < b.timestamp ? 1 : -1;
  });
}

export interface IncidentCounts {
  unresolvedCritical: number;
  unresolvedWarning: number;
  resolvedToday: number;
}

export function countIncidents(items: Incident[], today: string): IncidentCounts {
  let unresolvedCritical = 0;
  let unresolvedWarning = 0;
  let resolvedToday = 0;
  for (const inc of items) {
    if (!inc.resolved && inc.severity === 'critical') unresolvedCritical++;
    else if (!inc.resolved && inc.severity === 'warning') unresolvedWarning++;
    else if (inc.resolved && inc.timestamp.startsWith(today)) resolvedToday++;
  }
  return { unresolvedCritical, unresolvedWarning, resolvedToday };
}

export function topUnresolved(items: Incident[]): Incident | null {
  const unresolved = sortIncidents(items.filter((i) => !i.resolved));
  return unresolved.length > 0 ? unresolved[0] : null;
}
