import { describe, it, expect } from 'vitest';
import type { Station, TelemetryResponse, CrewResponse, IncidentsResponse } from '../api/types';
import { buildDashboardModel } from './dashboard';

const station: Station = {
  id: 'k60',
  name: 'ISS Kruger-60',
  orbit: 'LEO 412 km',
  inclinationDeg: 51.6,
  velocityKms: 7.66,
  crewCapacity: 8,
  crewOnboard: 6,
  commissioned: '2031-04-12',
  nextResupply: '2036-08-02T14:30:00Z',
  daysInService: 1916,
};

const telemetry: TelemetryResponse = {
  updated: '2036-07-11T09:00:00Z',
  intervalMinutes: 10,
  series: {
    o2: { label: 'O2', unit: '%', points: [20.9, 20.5, 20.2, 19.7] },
    power: { label: 'Power', unit: 'kW', points: [80, 82, 84, 85] },
    hullTemp: { label: 'Hull', unit: '°C', points: [10, 12, 14, 20] },
    hullIntegrity: { label: 'Integrity', unit: '%', points: [99.2, 99.1, 99.0, 99.0] },
  },
};

const crew: CrewResponse = {
  updated: '2036-07-11T09:00:00Z',
  members: [
    { id: 'a', name: 'Al', role: 'CDR', shift: 'alpha', onDuty: true, heartRate: 60, sleepHours: 7, missionDay: 1 },
    { id: 'b', name: 'Bo', role: 'ENG', shift: 'beta', onDuty: false, heartRate: 62, sleepHours: 8, missionDay: 1 },
  ],
};

const incidents: IncidentsResponse = {
  updated: '2036-07-11T09:00:00Z',
  items: [
    { id: 'INC-1', severity: 'critical', system: 'life-support', title: 'scrubber', timestamp: '2036-07-11T07:00:00Z', resolved: false, assignee: 'a' },
    { id: 'INC-2', severity: 'warning', system: 'power', title: 'array lag', timestamp: '2036-07-11T05:00:00Z', resolved: false, assignee: 'b' },
    { id: 'INC-3', severity: 'info', system: 'comms', title: 'handover', timestamp: '2036-07-11T02:00:00Z', resolved: true, assignee: 'a' },
  ],
};

describe('buildDashboardModel', () => {
  const model = buildDashboardModel(station, telemetry, crew, incidents);

  it('derives a DEGRADED status from the 19.7 O2 reading and one open critical', () => {
    expect(model.status).toBe('DEGRADED');
    expect(model.statusColor).toBe('#ffb020');
  });

  it('surfaces the latest telemetry values and their tones', () => {
    expect(model.o2.value).toBe(19.7);
    expect(model.o2.tone).toBe('tile-warn');
    expect(model.power.value).toBe(85);
    expect(model.hullTemp.value).toBe(20);
    expect(model.integrity.value).toBe(99.0);
  });

  it('counts incidents and picks the most urgent open one', () => {
    expect(model.incidents.open).toBe(2);
    expect(model.incidents.critical).toBe(1);
    expect(model.incidents.warning).toBe(1);
    expect(model.incidents.resolvedToday).toBe(1);
    expect(model.incidents.top?.id).toBe('INC-1');
  });

  it('aggregates crew and computes the resupply countdown', () => {
    expect(model.crew.onDuty).toBe(1);
    expect(model.crew.offDuty).toBe(1);
    expect(model.crew.shifts).toEqual({ alpha: 1, beta: 1 });
    expect(model.resupply.label).toContain('d ');
    expect(model.lastSyncIso).toBe('2036-07-11T09:00:00Z');
    expect(model.commissionedIso).toBe('2031-04-12T00:00:00Z');
  });
});
