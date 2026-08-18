// Pure fuel-reserve logic: totals, fill fraction, and days-of-fuel-remaining.

import type { FuelTank } from '../api/types';
import { THRESHOLDS } from '../config';
import type { Tone } from './status';

export function totalCurrentKg(tanks: FuelTank[]): number {
  return tanks.reduce((sum, t) => sum + t.currentKg, 0);
}

export function totalCapacityKg(tanks: FuelTank[]): number {
  return tanks.reduce((sum, t) => sum + t.capacityKg, 0);
}

export function fillPct(tanks: FuelTank[]): number {
  const capacity = totalCapacityKg(tanks);
  if (capacity <= 0) return 0;
  return Math.round((totalCurrentKg(tanks) / capacity) * 100);
}

// Days until reserves run dry at the current daily burn. With no consumption,
// fuel lasts indefinitely (Infinity).
export function daysOfFuelRemaining(tanks: FuelTank[], dailyConsumptionKg: number): number {
  if (dailyConsumptionKg <= 0) return Infinity;
  return totalCurrentKg(tanks) / dailyConsumptionKg;
}

export function fuelTone(days: number): Tone {
  if (days < THRESHOLDS.fuelDaysBadDays) return 'tile-bad';
  if (days < THRESHOLDS.fuelDaysWarnDays) return 'tile-warn';
  return 'tile-ok';
}
