import { describe, it, expect } from 'vitest';
import {
  computeStationStatus,
  o2Tone,
  powerBudget,
  hullTempTone,
  integrityTone,
  incidentTone,
  resupplyCountdown,
} from './status';

describe('computeStationStatus', () => {
  it('is NOMINAL when everything is within limits', () => {
    expect(computeStationStatus(20.5, 80, 0)).toBe('NOMINAL');
  });

  it('is CRITICAL when O2 is below the 19.5 floor', () => {
    expect(computeStationStatus(19.4, 80, 0)).toBe('CRITICAL');
  });

  it('is CRITICAL when more than one critical incident is open', () => {
    expect(computeStationStatus(20.9, 80, 2)).toBe('CRITICAL');
  });

  it('is DEGRADED at the 19.9 warning line, low power, or one critical', () => {
    expect(computeStationStatus(19.7, 80, 0)).toBe('DEGRADED');
    expect(computeStationStatus(20.9, 45, 0)).toBe('DEGRADED');
    expect(computeStationStatus(20.9, 80, 1)).toBe('DEGRADED');
  });

  it('treats exactly 19.5 as not-yet-critical (boundary)', () => {
    expect(computeStationStatus(19.5, 80, 0)).toBe('DEGRADED');
  });
});

describe('tone helpers', () => {
  it('grades O2 across the three bands', () => {
    expect(o2Tone(20.5)).toBe('tile-ok');
    expect(o2Tone(19.7)).toBe('tile-warn');
    expect(o2Tone(19.2)).toBe('tile-bad');
  });

  it('computes power budget percentage and tone', () => {
    expect(powerBudget(90)).toEqual({ pct: 100, tone: 'tile-ok' });
    expect(powerBudget(60).tone).toBe('tile-warn');
    expect(powerBudget(40).tone).toBe('tile-bad');
  });

  it('flags hull temperature outside the survivable band', () => {
    expect(hullTempTone(20)).toBe('tile-ok');
    expect(hullTempTone(45)).toBe('tile-warn');
    expect(hullTempTone(-40)).toBe('tile-warn');
  });

  it('grades hull integrity', () => {
    expect(integrityTone(99.5)).toBe('tile-ok');
    expect(integrityTone(98.5)).toBe('tile-warn');
    expect(integrityTone(97.5)).toBe('tile-bad');
  });

  it('grades open incidents by worst severity present', () => {
    expect(incidentTone(0, 0)).toBe('tile-ok');
    expect(incidentTone(0, 2)).toBe('tile-warn');
    expect(incidentTone(1, 2)).toBe('tile-bad');
  });
});

describe('resupplyCountdown', () => {
  const now = '2036-07-11T09:00:00Z';

  it('formats days and hours remaining and stays ok when far out', () => {
    const { label, tone } = resupplyCountdown('2036-08-02T14:30:00Z', now);
    expect(label).toBe('22d 5h');
    expect(tone).toBe('tile-ok');
  });

  it('warns inside two weeks', () => {
    expect(resupplyCountdown('2036-07-22T09:00:00Z', now).tone).toBe('tile-warn');
  });

  it('flags and marks critical inside one week', () => {
    const { label, tone } = resupplyCountdown('2036-07-14T09:00:00Z', now);
    expect(tone).toBe('tile-bad');
    expect(label).toContain('⚠');
  });
});
