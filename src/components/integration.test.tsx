import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import App from '../App';
import Dashboard from './Dashboard';

const fixtures: Record<string, unknown> = {
  station: {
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
  },
  telemetry: {
    updated: '2036-07-11T09:00:00Z',
    intervalMinutes: 10,
    series: {
      o2: { label: 'O2 Partial Pressure', unit: '%', points: [20.9, 20.5, 20.2, 19.7] },
      power: { label: 'Power Output', unit: 'kW', points: [80, 82, 84, 85] },
      hullTemp: { label: 'Hull Temperature', unit: '°C', points: [10, 12, 14, 20] },
      hullIntegrity: { label: 'Hull Integrity', unit: '%', points: [99.2, 99.1, 99.0, 99.0] },
    },
  },
  crew: {
    updated: '2036-07-11T09:00:00Z',
    members: [
      { id: 'a', name: 'Yuki Tanaka', role: 'Commander', shift: 'alpha', onDuty: true, heartRate: 64, sleepHours: 7.2, missionDay: 148 },
      { id: 'b', name: 'Bo Chen', role: 'Engineer', shift: 'beta', onDuty: false, heartRate: 60, sleepHours: 8, missionDay: 92 },
    ],
  },
  incidents: {
    updated: '2036-07-11T09:00:00Z',
    items: [
      { id: 'INC-2107', severity: 'critical', system: 'life-support', title: 'CO2 scrubber low', timestamp: '2036-07-11T07:42:00Z', resolved: false, assignee: 'a' },
      { id: 'INC-2105', severity: 'info', system: 'comms', title: 'handover delay', timestamp: '2036-07-11T02:00:00Z', resolved: true, assignee: 'a' },
    ],
  },
  fuel: {
    updated: '2036-07-11T09:00:00Z',
    tanks: [
      { id: 'main-a', type: 'hydrazine', capacityKg: 1200, currentKg: 830 },
      { id: 'rcs', type: 'cold-gas', capacityKg: 300, currentKg: 211 },
    ],
    dailyConsumptionKg: 14.2,
  },
};

function stubOkFetch(): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const key = url.replace('/api/', '').replace('.json', '');
      return { ok: true, json: async () => fixtures[key] };
    })
  );
}

afterEach(() => {
  // Unmount first: the dashboard polls on an interval, and a component left
  // mounted keeps that timer alive past jsdom teardown, which surfaces as an
  // unhandled "window is not defined" and fails the run at random.
  cleanup();
  vi.unstubAllGlobals();
});

describe('App integration (data loaded)', () => {
  it('renders the station header, tiles, alert banner, and every panel', async () => {
    stubOkFetch();
    render(<App />);

    // Wait for the loaded header (DEGRADED status pill only exists once data is in).
    expect(await screen.findByText('DEGRADED', {}, { timeout: 3000 })).toBeTruthy();
    // Alert banner (DEGRADED because O2 is 19.7 with one open critical)
    expect(screen.getAllByText(/CO2 scrubber low/).length).toBeGreaterThan(0);
    // Summary tile
    expect(screen.getByText('O2 Level')).toBeTruthy();
    // Panels
    expect(await screen.findByText('Yuki Tanaka', {}, { timeout: 3000 })).toBeTruthy();
    expect(await screen.findByText('O2 Partial Pressure', {}, { timeout: 3000 })).toBeTruthy();
    // Fuel Reserves widget (Exercise 4)
    expect(await screen.findByText('Days of Fuel', {}, { timeout: 3000 })).toBeTruthy();
  });
});

describe('Dashboard error state', () => {
  it('shows the uplink-lost view after the request keeps failing', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 503, json: async () => ({}) })));
    render(<Dashboard />);
    await waitFor(() => expect(screen.getByText(/Uplink lost/)).toBeTruthy(), { timeout: 12000 });
    expect(screen.getByText(/503/)).toBeTruthy();
  }, 15000);
});
