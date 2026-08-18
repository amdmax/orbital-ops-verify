// Data models for the station API. Every payload the client fetches is typed
// here; the client is generic over these and nothing downstream uses `any`.

export interface Station {
  id: string;
  name: string;
  orbit: string;
  inclinationDeg: number;
  velocityKms: number;
  crewCapacity: number;
  crewOnboard: number;
  commissioned: string;
  nextResupply: string;
  daysInService: number;
}

export type Severity = 'critical' | 'warning' | 'info';

export interface TelemetrySeries {
  label: string;
  unit: string;
  points: number[];
}

export interface TelemetryResponse {
  updated: string;
  intervalMinutes: number;
  // Keyed by metric id (o2, power, hullTemp, hullIntegrity, ...).
  series: Record<string, TelemetrySeries>;
}

export interface CrewMember {
  id: string;
  name: string;
  role: string;
  shift: string;
  onDuty: boolean;
  heartRate: number;
  sleepHours: number;
  missionDay: number;
}

export interface CrewResponse {
  updated: string;
  members: CrewMember[];
}

export interface Incident {
  id: string;
  severity: Severity;
  system: string;
  title: string;
  timestamp: string;
  resolved: boolean;
  assignee: string;
}

export interface IncidentsResponse {
  updated: string;
  items: Incident[];
}

export interface FuelTank {
  id: string;
  type: string;
  capacityKg: number;
  currentKg: number;
}

export interface FuelResponse {
  updated: string;
  tanks: FuelTank[];
  dailyConsumptionKg: number;
}

// Maps the API path segment to its response type, so getData<T> callers and the
// panels stay honest about what each endpoint returns.
export interface ApiResponses {
  station: Station;
  telemetry: TelemetryResponse;
  crew: CrewResponse;
  incidents: IncidentsResponse;
  fuel: FuelResponse;
}
