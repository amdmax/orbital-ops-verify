import { describe, it, expect } from 'vitest';
import type { FuelTank } from '../api/types';
import { totalCurrentKg, totalCapacityKg, fillPct, daysOfFuelRemaining, fuelTone } from './fuel';

const tanks: FuelTank[] = [
  { id: 'main-a', type: 'hydrazine', capacityKg: 1200, currentKg: 830 },
  { id: 'main-b', type: 'hydrazine', capacityKg: 1200, currentKg: 764 },
  { id: 'rcs', type: 'cold-gas', capacityKg: 300, currentKg: 211 },
];

describe('fuel totals', () => {
  it('sums current and capacity across tanks', () => {
    expect(totalCurrentKg(tanks)).toBe(1805);
    expect(totalCapacityKg(tanks)).toBe(2700);
  });

  it('computes fill percentage and guards empty capacity', () => {
    expect(fillPct(tanks)).toBe(67);
    expect(fillPct([])).toBe(0);
  });
});

describe('daysOfFuelRemaining', () => {
  it('divides total reserves by the daily burn', () => {
    expect(daysOfFuelRemaining(tanks, 14.2)).toBeCloseTo(127.11, 2);
  });

  it('returns Infinity when nothing is being consumed', () => {
    expect(daysOfFuelRemaining(tanks, 0)).toBe(Infinity);
    expect(daysOfFuelRemaining(tanks, -5)).toBe(Infinity);
  });

  it('is zero when tanks are empty', () => {
    expect(daysOfFuelRemaining([], 14.2)).toBe(0);
  });
});

describe('fuelTone', () => {
  it('grades days of endurance', () => {
    expect(fuelTone(120)).toBe('tile-ok');
    expect(fuelTone(60)).toBe('tile-warn');
    expect(fuelTone(10)).toBe('tile-bad');
  });
});
