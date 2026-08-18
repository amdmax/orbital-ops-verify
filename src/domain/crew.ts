// Pure crew roster logic: stable sort and aggregate shift/rest statistics.

import type { CrewMember } from '../api/types';
import { THRESHOLDS } from '../config';
import type { Tone } from './status';

export function sortCrew(members: CrewMember[]): CrewMember[] {
  return [...members].sort((a, b) => {
    if (a.onDuty !== b.onDuty) return a.onDuty ? -1 : 1;
    return a.name < b.name ? -1 : 1;
  });
}

export interface CrewStats {
  onDuty: number;
  offDuty: number;
  shifts: Record<string, number>;
  avgSleep: number;
  sleepTone: Tone;
}

export function crewStats(members: CrewMember[]): CrewStats {
  const onDuty = members.filter((m) => m.onDuty).length;
  const shifts: Record<string, number> = {};
  for (const m of members) {
    shifts[m.shift] = (shifts[m.shift] || 0) + 1;
  }
  const totalSleep = members.reduce((sum, m) => sum + m.sleepHours, 0);
  const avgSleep = members.length ? Math.round((totalSleep / members.length) * 10) / 10 : 0;
  let sleepTone: Tone = 'tile-ok';
  if (avgSleep < THRESHOLDS.crewSleepBadHours) sleepTone = 'tile-bad';
  else if (avgSleep < THRESHOLDS.crewSleepWarnHours) sleepTone = 'tile-warn';
  return { onDuty, offDuty: members.length - onDuty, shifts, avgSleep, sleepTone };
}
