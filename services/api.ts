
import { FlightDisplayData, FlightStatus } from '../types';
import { AVIATIONSTACK_API_KEY } from './secrets';

// Aviationstack Interfaces
interface AviationstackFlight {
  flight_date: string;
  flight_status: string;
  departure: {
    airport: string;
    timezone: string;
    iata: string;
    icao: string;
    terminal: string | null;
    gate: string | null;
    delay: number | null;
    scheduled: string;
    estimated: string;
    actual: string | null;
    estimated_runway: string | null;
    actual_runway: string | null;
  };
  arrival: {
    airport: string;
    timezone: string;
    iata: string;
    icao: string;
    terminal: string | null;
    gate: string | null;
    baggage: string | null;
    delay: number | null;
    scheduled: string;
    estimated: string;
    actual: string | null;
    estimated_runway: string | null;
    actual_runway: string | null;
  };
  airline: {
    name: string;
    iata: string;
    icao: string;
  };
  flight: {
    number: string;
    iata: string;
    icao: string;
    codeshared?: object;
  };
  aircraft: {
    registration: string;
    iata: string;
    icao: string;
    icao24: string;
  } | null;
  live: {
    updated: string;
    latitude: number;
    longitude: number;
    altitude: number;
    direction: number;
    speed_horizontal: number;
    speed_vertical: number;
    is_ground: boolean;
  } | null;
}

// Map Aviationstack status to our App status using robust inference
const mapStatus = (f: AviationstackFlight, type: 'arrival' | 'departure'): FlightStatus => {
  const s = f.flight_status.toLowerCase();

  // 1. Critical Statuses
  if (s === 'cancelled') return FlightStatus.Cancelled;
  if (s === 'incident' || s === 'diverted') return FlightStatus.Unknown;

  const isArr = type === 'arrival';
  const targetPoint = isArr ? f.arrival : f.departure;

  // 2. Check for Completion (Landed)
  // If the API says 'landed' OR we have a confirmed actual arrival time/runway
  const hasLanded = s === 'landed' || !!f.arrival.actual || !!f.arrival.actual_runway;
  
  if (hasLanded) {
    // If it's an arrival, it is Landed.
    // If it's a departure that has landed at destination, it is definitely Departed.
    return isArr ? FlightStatus.Landed : FlightStatus.Departed;
  }

  // 3. Check for Active Flight (In Air / Departed)
  // If API says 'active' OR we have a confirmed actual departure time
  const hasDeparted = s === 'active' || !!f.departure.actual || !!f.departure.actual_runway;

  if (hasDeparted) {
    // For Arrival board: It's coming -> En Route
    // For Departure board: It left -> Departed
    return isArr ? FlightStatus.EnRoute : FlightStatus.Departed;
  }

  // 4. Check for Delays (Pre-flight or Pre-arrival)
  let isDelayed = false;
  
  // Trust the API delay field (minutes)
  if (targetPoint.delay && targetPoint.delay > 15) {
    isDelayed = true;
  } 
  // Calculate from estimated vs scheduled if delay field is missing
  else if (targetPoint.estimated) {
    const scheduled = new Date(targetPoint.scheduled).getTime();
    const estimated = new Date(targetPoint.estimated).getTime();
    const diffMinutes = (estimated - scheduled) / (1000 * 60);
    
    if (diffMinutes > 15) isDelayed = true;
  }

  if (isDelayed) return FlightStatus.Delayed;

  // 5. Default
  // If it hasn't departed, isn't cancelled, and isn't delayed -> On Time
  return FlightStatus.OnTime;
};

// Helper to format a single flight record
const transformFlight = (f: AviationstackFlight, type: 'arrival' | 'departure'): FlightDisplayData => {
  const isArr = type === 'arrival';
  
  // For arrivals, we want the origin (departure airport) as the "City/From"
  // For departures, we want the destination (arrival airport) as the "City/To"
  const target = isArr ? f.departure : f.arrival;
  const localPoint = isArr ? f.arrival : f.departure;

  const scheduledTime = new Date(localPoint.scheduled);
  
  // Determine best time to show in "Est/Act" column
  // 1. Actual time (if happened)
  // 2. Estimated time (if available)
  // 3. Null (if on schedule matching scheduled time, or unknown)
  let displayTime: Date | null = null;
  if (localPoint.actual) {
    displayTime = new Date(localPoint.actual);
  } else if (localPoint.estimated) {
    displayTime = new Date(localPoint.estimated);
  }
  
  // Use actual gate or fallback
  const gate = localPoint.gate || '-';
  const terminal = localPoint.terminal || '-';

  return {
    id: `${f.flight.iata || f.flight.number}-${f.flight_date}-${type}`,
    airline: f.airline.iata || f.airline.icao || 'UNK',
    flightNumber: f.flight.iata || f.flight.icao || f.flight.number,
    aircraftType: f.aircraft?.iata || 'Jet',
    city: target.airport || target.iata || 'Unknown',
    airportCode: target.iata || target.icao || 'UNK',
    scheduledTime: scheduledTime,
    estimatedTime: displayTime,
    status: mapStatus(f, type),
    gate: gate,
    terminal: terminal,
    type: type,
    timeZone: localPoint.timezone || 'UTC'
  };
};

export const fetchFlights = async (
  airportCode: string, 
  type: 'arrival' | 'departure',
  _startUnix?: number, 
  _endUnix?: number
): Promise<FlightDisplayData[]> => {
  
  const param = type === 'arrival' ? 'arr_icao' : 'dep_icao';
  
  // Aviationstack (Free Tier) is HTTP only.
  // We must use a proxy to fetch HTTP content from our HTTPS app.
  const targetUrl = `http://api.aviationstack.com/v1/flights?access_key=${AVIATIONSTACK_API_KEY}&${param}=${airportCode}&limit=30`;

  // Proxy Strategies to prevent single-point-of-failure
  const strategies = [
    {
        name: 'AllOrigins',
        fetch: async () => {
            const res = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}&disableCache=${Date.now()}`);
            if (!res.ok) throw new Error(`AllOrigins status: ${res.status}`);
            const data = await res.json();
            return JSON.parse(data.contents);
        }
    },
    {
        name: 'CorsProxy',
        fetch: async () => {
            // CorsProxy.io supports direct forwarding
            const res = await fetch(`https://corsproxy.io/?${encodeURIComponent(targetUrl)}`);
            if (!res.ok) throw new Error(`CorsProxy status: ${res.status}`);
            return await res.json();
        }
    },
    {
        name: 'ThingProxy',
        fetch: async () => {
            const res = await fetch(`https://thingproxy.freeboard.io/fetch/${targetUrl}`);
            if (!res.ok) throw new Error(`ThingProxy status: ${res.status}`);
            return await res.json();
        }
    }
  ];

  let lastError: any;

  // Try strategies sequentially
  for (const strategy of strategies) {
      try {
          console.log(`Fetching ${type} via ${strategy.name}...`);
          const parsed = await strategy.fetch();

          // Validate API Response structure
          if (parsed.error) {
            // If the API returns a logical error (e.g. invalid key), do not retry other proxies
            console.error("Aviationstack API Error:", parsed.error);
            throw new Error(`API Error: ${parsed.error.code} - ${parsed.error.info || 'Unknown'}`);
          }

          if (!parsed.data || !Array.isArray(parsed.data)) {
            // Valid response but empty or unexpected format
            return [];
          }

          // Transform and Sort
          const flights: FlightDisplayData[] = parsed.data.map((f: AviationstackFlight) => transformFlight(f, type));
          
          const now = new Date();
          const relevantFlights = flights.filter(f => {
              const diffHours = (f.scheduledTime.getTime() - now.getTime()) / (1000 * 60 * 60);
              // Filter out very old flights (-6h to +12h window)
              return diffHours > -6 && diffHours < 12;
          });

          return relevantFlights;

      } catch (error: any) {
          console.warn(`${strategy.name} failed:`, error.message);
          lastError = error;
          // If it's a specific API error (not network/proxy), stop retrying
          if (error.message.startsWith('API Error')) {
              throw error;
          }
          // Otherwise loop to next strategy
      }
  }

  console.error(`All proxies failed for ${type}`);
  throw lastError || new Error("Network failed on all proxies");
};

// --- MOCK GENERATOR (Preserved for Demo Mode) ---
const MOCK_AIRLINES = ['AA', 'BA', 'LH', 'EK', 'AF', 'KL', 'JL', 'UA'];
const MOCK_CITIES = ['London', 'New York', 'Dubai', 'Paris', 'Tokyo', 'Frankfurt', 'Singapore', 'Los Angeles'];

const getMockGate = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  const terminal = String.fromCharCode(65 + (Math.abs(hash) % 3)); 
  const gateNum = (Math.abs(hash) % 20) + 1;
  return `${terminal}${gateNum}`;
};

export const generateMockFlights = (type: 'arrival' | 'departure', count: number): FlightDisplayData[] => {
  const flights: FlightDisplayData[] = [];
  const now = new Date();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  for (let i = 0; i < count; i++) {
    const offsetMinutes = (Math.random() * 120) - 60;
    const scheduled = new Date(now.getTime() + offsetMinutes * 60000);
    const airline = MOCK_AIRLINES[Math.floor(Math.random() * MOCK_AIRLINES.length)];
    const flightNum = `${airline}${Math.floor(Math.random() * 899) + 100}`;
    const cityIndex = Math.floor(Math.random() * MOCK_CITIES.length);
    
    let status = FlightStatus.OnTime;
    if (offsetMinutes < -20) status = type === 'arrival' ? FlightStatus.Landed : FlightStatus.Departed;
    else if (offsetMinutes < 0) status = FlightStatus.EnRoute;
    else if (Math.random() > 0.8) status = FlightStatus.Delayed;

    flights.push({
      id: Math.random().toString(36).substr(2, 9),
      airline: airline,
      flightNumber: flightNum,
      aircraftType: Math.random() > 0.5 ? 'A320' : 'B777',
      city: MOCK_CITIES[cityIndex],
      airportCode: MOCK_CITIES[cityIndex].substring(0, 3).toUpperCase(),
      scheduledTime: scheduled,
      estimatedTime: status === FlightStatus.Delayed ? new Date(scheduled.getTime() + 30 * 60000) : null,
      status: status,
      gate: getMockGate(flightNum),
      terminal: '1',
      type: type,
      timeZone: timeZone
    });
  }
  return flights.sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime());
};