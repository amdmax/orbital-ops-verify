import { describe, it, expect } from 'vitest';
import type { CrewMember } from '../api/types';
import { sortCrew, crewStats } from './crew';

function member(over: Partial<CrewMember>): CrewMember {
  return {
    id: 'x',
    name: 'Zed',
    role: 'Engineer',
    shift: 'alpha',
    onDuty: false,
    heartRate: 60,
    sleepHours: 7,
    missionDay: 1,
    ...over,
  };
}

describe('sortCrew', () => {
  it('puts on-duty crew first, then alphabetical, without mutating input', () => {
    const input = [
      member({ name: 'Bo', onDuty: false }),
      member({ name: 'Al', onDuty: true }),
      member({ name: 'Cy', onDuty: true }),
    ];
    const sorted = sortCrew(input);
    expect(sorted.map((m) => m.name)).toEqual(['Al', 'Cy', 'Bo']);
    expect(input[0].name).toBe('Bo'); // original untouched
  });
});

describe('crewStats', () => {
  it('counts duty split, tallies shifts, and averages sleep', () => {
    const stats = crewStats([
      member({ onDuty: true, shift: 'alpha', sleepHours: 6 }),
      member({ onDuty: false, shift: 'beta', sleepHours: 8 }),
      member({ onDuty: true, shift: 'alpha', sleepHours: 7 }),
    ]);
    expect(stats.onDuty).toBe(2);
    expect(stats.offDuty).toBe(1);
    expect(stats.shifts).toEqual({ alpha: 2, beta: 1 });
    expect(stats.avgSleep).toBe(7);
    expect(stats.sleepTone).toBe('tile-ok');
  });

  it('flags dangerously low average rest', () => {
    expect(crewStats([member({ sleepHours: 5 })]).sleepTone).toBe('tile-bad');
    expect(crewStats([member({ sleepHours: 6.5 })]).sleepTone).toBe('tile-warn');
  });

  it('handles an empty roster', () => {
    const stats = crewStats([]);
    expect(stats.avgSleep).toBe(0);
    expect(stats.onDuty).toBe(0);
  });
});
