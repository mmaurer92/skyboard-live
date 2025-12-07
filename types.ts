
export enum FlightStatus {
  Scheduled = 'Scheduled',
  OnTime = 'On Time',
  Delayed = 'Delayed',
  Departed = 'Departed',
  EnRoute = 'En Route',
  Landed = 'Landed',
  Cancelled = 'Cancelled',
  Unknown = 'Unknown'
}

export enum BoardMode {
  Arrivals = 'Arrivals',
  Departures = 'Departures',
  Split = 'Split'
}

export interface FlightDisplayData {
  id: string;
  airline: string;
  flightNumber: string;
  aircraftType: string;
  city: string; // Origin for Arrivals, Dest for Departures
  airportCode: string;
  scheduledTime: Date;
  estimatedTime: Date | null;
  status: FlightStatus;
  gate: string;
  terminal: string;
  type: 'arrival' | 'departure';
  timeZone: string;
}

export interface AppConfig {
  airportCode: string; // ICAO
  refreshRate: number; // seconds
  isDarkMode: boolean;
  mode: BoardMode;
  useMockData: boolean;
  statusFilter: FlightStatus | 'All';
  airlineFilter: string; // 'All' or specific airline code
}
