import { describe, it, expect } from 'vitest';
import type { Incident } from '../api/types';
import { rankSeverity, sortIncidents, countIncidents, topUnresolved } from './incidents';

function inc(over: Partial<Incident>): Incident {
  return {
    id: 'INC-0',
    severity: 'info',
    system: 'comms',
    title: 't',
    timestamp: '2036-07-11T00:00:00Z',
    resolved: false,
    assignee: 'a',
    ...over,
  };
}

describe('rankSeverity', () => {
  it('orders known severities and pushes unknowns last', () => {
    expect(rankSeverity('critical')).toBeLessThan(rankSeverity('warning'));
    expect(rankSeverity('warning')).toBeLessThan(rankSeverity('info'));
    expect(rankSeverity('bogus')).toBe(3);
  });
});

describe('sortIncidents', () => {
  it('sorts by severity, then newest first within a severity', () => {
    const sorted = sortIncidents([
      inc({ id: 'a', severity: 'info' }),
      inc({ id: 'b', severity: 'critical', timestamp: '2036-07-11T01:00:00Z' }),
      inc({ id: 'c', severity: 'critical', timestamp: '2036-07-11T05:00:00Z' }),
    ]);
    expect(sorted.map((i) => i.id)).toEqual(['c', 'b', 'a']);
  });
});

describe('countIncidents', () => {
  it('counts open critical/warning and today-resolved separately', () => {
    const counts = countIncidents(
      [
        inc({ severity: 'critical', resolved: false }),
        inc({ severity: 'warning', resolved: false }),
        inc({ severity: 'info', resolved: true, timestamp: '2036-07-11T08:00:00Z' }),
        inc({ severity: 'info', resolved: true, timestamp: '2036-07-09T08:00:00Z' }),
      ],
      '2036-07-11'
    );
    expect(counts).toEqual({ unresolvedCritical: 1, unresolvedWarning: 1, resolvedToday: 1 });
  });
});

describe('topUnresolved', () => {
  it('returns the most urgent open incident', () => {
    const top = topUnresolved([
      inc({ id: 'warn', severity: 'warning', resolved: false }),
      inc({ id: 'crit', severity: 'critical', resolved: false }),
      inc({ id: 'done', severity: 'critical', resolved: true }),
    ]);
    expect(top?.id).toBe('crit');
  });

  it('returns null when nothing is open', () => {
    expect(topUnresolved([inc({ resolved: true })])).toBeNull();
  });
});
