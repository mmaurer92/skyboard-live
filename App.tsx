
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FlightDisplayData, AppConfig, BoardMode } from './types';
import { fetchFlights, generateMockFlights } from './services/api';
import { FlightBoard } from './components/FlightBoard';
import { Controls } from './components/Controls';
import { Clock } from './components/Clock';

const App: React.FC = () => {
  const [config, setConfig] = useState<AppConfig>({
    airportCode: 'KSFO', // Default to San Francisco
    refreshRate: 900,
    isDarkMode: true,
    mode: BoardMode.Split,
    useMockData: true,
    statusFilter: 'All',
    airlineFilter: 'All'
  });

  const [rawArrivals, setRawArrivals] = useState<FlightDisplayData[]>([]);
  const [rawDepartures, setRawDepartures] = useState<FlightDisplayData[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (config.useMockData) {
        // Mock Data Flow
        await new Promise(r => setTimeout(r, 800)); // Simulate net lag
        setRawArrivals(generateMockFlights('arrival', 15));
        setRawDepartures(generateMockFlights('departure', 15));
      } else {
        // Live API Flow
        // OpenSky limits anonymous historical queries. 
        // We look at the last 2 hours to capture active/recent flights without hitting heavy limits.
        const end = Math.floor(Date.now() / 1000);
        const start = end - (2 * 60 * 60); // Last 2 hours window

        // Helper to safely fetch one type without crashing the other
        const safeFetch = async (type: 'arrival' | 'departure') => {
            try {
                const data = await fetchFlights(config.airportCode, type, start, end);
                // OpenSky API returns unordered lists sometimes, so we sort by time desc
                return data.sort((a, b) => b.scheduledTime.getTime() - a.scheduledTime.getTime());
            } catch (err) {
                console.warn(`Failed to fetch ${type}:`, err);
                return null;
            }
        };

        const [arrData, depData] = await Promise.all([
          safeFetch('arrival'),
          safeFetch('departure')
        ]);
        
        if (arrData) setRawArrivals(arrData);
        if (depData) setRawDepartures(depData);

        if (!arrData && !depData) {
            throw new Error("Could not fetch flight data. Check airport code or connection.");
        } else if (!arrData || !depData) {
            setError("Partial data load: Some flights could not be retrieved.");
        }
      }
      setLastUpdated(new Date());
    } catch (err) {
      console.error(err);
      setError("Failed to fetch live data. Please check airport code or try again later.");
    } finally {
      setLoading(false);
    }
  }, [config.airportCode, config.useMockData]);

  // Initial Load & Interval
  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, config.refreshRate * 1000);
    return () => clearInterval(interval);
  }, [loadData, config.refreshRate]);

  // Compute Unique Airlines for dropdown
  const uniqueAirlines = useMemo(() => {
    const airlines = new Set<string>();
    rawArrivals.forEach(f => { if(f.airline) airlines.add(f.airline) });
    rawDepartures.forEach(f => { if(f.airline) airlines.add(f.airline) });
    return Array.from(airlines).sort();
  }, [rawArrivals, rawDepartures]);

  // Apply Filters
  const filteredArrivals = useMemo(() => {
    let data = rawArrivals;
    if (config.statusFilter !== 'All') {
        data = data.filter(f => f.status === config.statusFilter);
    }
    if (config.airlineFilter !== 'All') {
        data = data.filter(f => f.airline === config.airlineFilter);
    }
    return data;
  }, [rawArrivals, config.statusFilter, config.airlineFilter]);

  const filteredDepartures = useMemo(() => {
    let data = rawDepartures;
    if (config.statusFilter !== 'All') {
        data = data.filter(f => f.status === config.statusFilter);
    }
    if (config.airlineFilter !== 'All') {
        data = data.filter(f => f.airline === config.airlineFilter);
    }
    return data;
  }, [rawDepartures, config.statusFilter, config.airlineFilter]);

  // Theme Body Class
  useEffect(() => {
    if (config.isDarkMode) {
      document.body.classList.add('bg-slate-950');
      document.body.style.backgroundColor = '#020617'; // slate-950
    } else {
      document.body.classList.remove('bg-slate-950');
      document.body.style.backgroundColor = '#f1f5f9'; // slate-100
    }
  }, [config.isDarkMode]);

  return (
    <div className={`min-h-screen pb-24 transition-colors duration-300 font-sans ${config.isDarkMode ? 'text-white' : 'text-slate-900'}`}>
      
      {/* Top Header */}
      <header className={`px-6 py-4 border-b flex items-center justify-between
          ${config.isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200 shadow-sm'}
      `}>
        <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${config.isDarkMode ? 'bg-blue-600' : 'bg-blue-500'} text-white`}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 2L11 13" />
                        <path d="M22 2L15 22L11 13L2 9L22 2Z" />
                    </svg>
                </div>
                <div>
                    <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tighter leading-none">SkyBoard<span className="text-blue-500">Live</span></h1>
                </div>
            </div>

            <div className="hidden sm:block h-8 w-px bg-gray-500/20"></div>

            <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-50 leading-none mb-1">Monitoring Airport</span>
                <span className="text-2xl font-mono font-bold leading-none tracking-widest text-blue-500">{config.airportCode}</span>
            </div>
        </div>

        <div className={`hidden md:block p-3 rounded-md border ${config.isDarkMode ? 'bg-black/20 border-white/10' : 'bg-gray-100 border-gray-200'}`}>
           <Clock />
        </div>
      </header>
      
      {/* Error Toast */}
      {error && (
        <div className="mx-6 mt-4 p-3 bg-red-500/10 border border-red-500/50 text-red-500 rounded text-sm font-bold flex justify-between items-center animate-pulse">
           <span className="flex-1">{error}</span>
           <div className="flex gap-4">
              <button onClick={() => setConfig(prev => ({...prev, useMockData: true}))} className="underline text-xs">Try Demo Mode</button>
              <button onClick={() => setError(null)}>✕</button>
           </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="p-4 sm:p-6 h-[calc(100vh-180px)]">
        <div className={`grid gap-6 h-full ${config.mode === BoardMode.Split ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
          
          {(config.mode === BoardMode.Arrivals || config.mode === BoardMode.Split) && (
             <FlightBoard 
                title="Arrivals" 
                flights={filteredArrivals} 
                loading={loading}
                type="arrival"
             />
          )}

          {(config.mode === BoardMode.Departures || config.mode === BoardMode.Split) && (
             <FlightBoard 
                title="Departures" 
                flights={filteredDepartures} 
                loading={loading}
                type="departure"
             />
          )}

        </div>
      </main>

      <Controls 
        config={config}
        setConfig={setConfig}
        onRefresh={loadData}
        lastUpdated={lastUpdated}
        availableAirlines={uniqueAirlines}
      />
    </div>
  );
};

export default App;
