
import React, { useState, useEffect } from 'react';
import { BoardMode, AppConfig, FlightStatus } from '../types';
import { RefreshCw, Layout, Moon, Sun, Database, Radio, Filter, ArrowRight, Plane } from 'lucide-react';

interface ControlsProps {
  config: AppConfig;
  setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
  onRefresh: () => void;
  lastUpdated: Date | null;
  availableAirlines: string[];
}

export const Controls: React.FC<ControlsProps> = ({ config, setConfig, onRefresh, lastUpdated, availableAirlines }) => {
  
  // Local state for airport input to prevent API spam while typing
  const [localAirport, setLocalAirport] = useState(config.airportCode);

  // Sync local state if config changes externally
  useEffect(() => {
    setLocalAirport(config.airportCode);
  }, [config.airportCode]);

  const handleSubmitAirport = () => {
    if (localAirport && localAirport !== config.airportCode) {
      setConfig(prev => ({ ...prev, airportCode: localAirport }));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmitAirport();
    }
  };

  return (
    <div className={`
      fixed bottom-0 left-0 right-0 p-4 border-t transition-transform duration-300 z-50
      ${config.isDarkMode ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-gray-200 text-slate-800'}
    `}>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Input Group */}
        <div className="flex items-center gap-4 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-end gap-2 shrink-0">
            <div className="flex flex-col">
              <label className="text-[10px] uppercase font-bold tracking-wider opacity-70 mb-1">Airport (ICAO)</label>
              <input 
                type="text" 
                value={localAirport}
                onChange={(e) => setLocalAirport(e.target.value.toUpperCase())}
                onKeyDown={handleKeyDown}
                className={`px-3 py-1 rounded font-mono font-bold w-20 sm:w-24 border focus:outline-none focus:ring-2 focus:ring-blue-500
                  ${config.isDarkMode ? 'bg-slate-900 border-slate-600 text-white' : 'bg-gray-100 border-gray-300 text-black'}
                `}
                maxLength={4}
              />
            </div>
            <button 
              onClick={handleSubmitAirport}
              disabled={localAirport === config.airportCode}
              className={`p-1.5 rounded border transition-colors
                ${config.isDarkMode 
                  ? 'bg-blue-600 border-blue-500 text-white hover:bg-blue-500 disabled:bg-slate-700 disabled:border-slate-600 disabled:text-slate-500' 
                  : 'bg-blue-500 border-blue-400 text-white hover:bg-blue-400 disabled:bg-gray-200 disabled:border-gray-300 disabled:text-gray-400'}
              `}
              title="Load Airport"
            >
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="h-8 w-px bg-gray-600/30 shrink-0"></div>

          {/* Status Filter */}
          <div className="flex flex-col shrink-0">
             <label className="text-[10px] uppercase font-bold tracking-wider opacity-70 mb-1 flex items-center gap-1">
               <Filter size={10} /> Status
             </label>
             <select
                value={config.statusFilter}
                onChange={(e) => setConfig(prev => ({...prev, statusFilter: e.target.value as FlightStatus | 'All'}))}
                className={`px-2 py-1 rounded text-sm border focus:outline-none w-28
                  ${config.isDarkMode ? 'bg-slate-900 border-slate-600' : 'bg-gray-100 border-gray-300'}
                `}
             >
               <option value="All">All Status</option>
               <option value={FlightStatus.OnTime}>On Time</option>
               <option value={FlightStatus.Delayed}>Delayed</option>
               <option value={FlightStatus.Departed}>Departed</option>
               <option value={FlightStatus.EnRoute}>En Route</option>
               <option value={FlightStatus.Landed}>Landed</option>
               <option value={FlightStatus.Cancelled}>Cancelled</option>
             </select>
          </div>

          <div className="h-8 w-px bg-gray-600/30 shrink-0"></div>

          {/* Airline Filter */}
          <div className="flex flex-col shrink-0">
             <label className="text-[10px] uppercase font-bold tracking-wider opacity-70 mb-1 flex items-center gap-1">
               <Plane size={10} /> Airline
             </label>
             <select
                value={config.airlineFilter}
                onChange={(e) => setConfig(prev => ({...prev, airlineFilter: e.target.value}))}
                className={`px-2 py-1 rounded text-sm border focus:outline-none w-28
                  ${config.isDarkMode ? 'bg-slate-900 border-slate-600' : 'bg-gray-100 border-gray-300'}
                `}
             >
               <option value="All">All Airlines</option>
               {availableAirlines.map(airline => (
                 <option key={airline} value={airline}>{airline}</option>
               ))}
             </select>
          </div>
          
          <div className="h-8 w-px bg-gray-600/30 shrink-0"></div>

          <div className="flex flex-col shrink-0">
            <label className="text-[10px] uppercase font-bold tracking-wider opacity-70 mb-1">Refresh</label>
            <select 
              value={config.refreshRate}
              onChange={(e) => setConfig(prev => ({...prev, refreshRate: parseInt(e.target.value)}))}
              className={`px-2 py-1 rounded text-sm border focus:outline-none
                ${config.isDarkMode ? 'bg-slate-900 border-slate-600' : 'bg-gray-100 border-gray-300'}
              `}
            >
              <option value={300}>5 min</option>
              <option value={900}>15 min</option>
              <option value={1800}>30 min</option>
            </select>
          </div>
        </div>

        {/* Toggles */}
        <div className="flex items-center gap-1 bg-black/10 p-1 rounded-lg overflow-x-auto max-w-full shrink-0">
           <button 
             onClick={() => setConfig(prev => ({...prev, mode: BoardMode.Arrivals}))}
             className={`px-3 py-1 text-xs font-bold rounded transition-colors whitespace-nowrap ${config.mode === BoardMode.Arrivals ? 'bg-blue-600 text-white' : 'hover:bg-white/10'}`}
           >ARRIVALS</button>
           <button 
             onClick={() => setConfig(prev => ({...prev, mode: BoardMode.Departures}))}
             className={`px-3 py-1 text-xs font-bold rounded transition-colors whitespace-nowrap ${config.mode === BoardMode.Departures ? 'bg-blue-600 text-white' : 'hover:bg-white/10'}`}
           >DEPARTURES</button>
           <button 
             onClick={() => setConfig(prev => ({...prev, mode: BoardMode.Split}))}
             className={`px-3 py-1 text-xs font-bold rounded transition-colors whitespace-nowrap ${config.mode === BoardMode.Split ? 'bg-blue-600 text-white' : 'hover:bg-white/10'}`}
           >SPLIT</button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 shrink-0">
          
          <button 
             onClick={() => setConfig(prev => ({...prev, useMockData: !prev.useMockData}))}
             title={config.useMockData ? "Using Mock Data" : "Using Live Data"}
             className={`p-2 rounded-full transition-colors flex items-center gap-2 text-xs font-bold px-3 border
               ${config.useMockData 
                 ? 'bg-amber-500/20 text-amber-500 border-amber-500/50' 
                 : 'bg-green-500/20 text-green-500 border-green-500/50'}
             `}
          >
            {config.useMockData ? <Database size={14} /> : <Radio size={14} />}
            <span className="hidden sm:inline">{config.useMockData ? 'DEMO MODE' : 'LIVE API'}</span>
          </button>

          <button 
            onClick={() => setConfig(prev => ({...prev, isDarkMode: !prev.isDarkMode}))}
            className="p-2 rounded-full hover:bg-black/10 transition-colors"
          >
            {config.isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <button 
            onClick={onRefresh}
            className="p-2 rounded-full hover:bg-black/10 transition-colors flex items-center gap-2"
            title="Refresh Now"
          >
            <RefreshCw size={20} />
            <span className="text-xs opacity-50 hidden sm:inline font-mono">
               {lastUpdated ? lastUpdated.toLocaleTimeString() : '--:--:--'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
