
import React, { useState, useRef } from 'react';
import { FlightDisplayData, FlightStatus } from '../types';

interface FlightBoardProps {
  title: string;
  flights: FlightDisplayData[];
  loading: boolean;
  type: 'arrival' | 'departure';
}

const getStatusColor = (status: FlightStatus) => {
  switch (status) {
    case FlightStatus.OnTime: return 'text-green-500';
    case FlightStatus.Landed: return 'text-green-500';
    case FlightStatus.Departed: return 'text-green-500';
    case FlightStatus.Delayed: return 'text-yellow-500 animate-pulse';
    case FlightStatus.Cancelled: return 'text-red-500';
    case FlightStatus.EnRoute: return 'text-blue-400';
    default: return 'text-gray-400';
  }
};

export const FlightBoard: React.FC<FlightBoardProps> = ({ title, flights, loading, type }) => {
  const [hoveredFlight, setHoveredFlight] = useState<FlightDisplayData | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (tooltipRef.current) {
      // Basic positioning + offset so it doesn't block the cursor
      const x = e.clientX + 15;
      const y = e.clientY + 15;
      
      // Simple viewport boundary check could be added here, 
      // but for now we trust the user has screen space.
      tooltipRef.current.style.left = `${x}px`;
      tooltipRef.current.style.top = `${y}px`;
    }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden border border-gray-700 rounded-lg bg-board-bg shadow-2xl relative">
      {/* Header */}
      <div className="bg-board-header p-4 border-b border-gray-700 flex justify-between items-center shrink-0">
        <h2 className="text-2xl font-bold uppercase tracking-widest text-board-alt">
          {title} <span className="text-sm text-gray-500 align-middle ml-2">({flights.length})</span>
        </h2>
        {loading && <div className="text-board-accent text-sm animate-pulse">UPDATING DATA...</div>}
      </div>

      {/* Table Header */}
      <div className="grid grid-cols-12 gap-2 p-3 text-xs sm:text-sm font-bold text-gray-500 uppercase tracking-wider border-b border-gray-800 bg-black/20 shrink-0">
        <div className="col-span-2">Flight</div>
        <div className="col-span-3">{type === 'arrival' ? 'From' : 'To'}</div>
        <div className="col-span-2 text-center">Sched</div>
        <div className="col-span-2 text-center">Est/Act</div>
        <div className="col-span-1 text-center">Gate</div>
        <div className="col-span-2 text-right">Status</div>
      </div>

      {/* Rows Container */}
      <div className="flex-1 overflow-y-auto relative">
        {flights.length === 0 && !loading ? (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500 font-mono opacity-50">
                NO FLIGHT DATA AVAILABLE
            </div>
        ) : (
            flights.map((flight, idx) => (
            <div 
                key={flight.id}
                onMouseEnter={() => setHoveredFlight(flight)}
                onMouseLeave={() => setHoveredFlight(null)}
                onMouseMove={handleMouseMove}
                className={`grid grid-cols-12 gap-2 p-3 text-sm sm:text-base font-mono items-center border-b border-gray-800 transition-colors duration-150 cursor-default
                ${idx % 2 === 0 ? 'bg-transparent' : 'bg-white/5'}
                hover:bg-white/10
                `}
            >
                <div className="col-span-2 font-bold text-board-alt flex items-center gap-2">
                   {/* Airline Logo Placeholder - using color block */}
                   <span className="w-1 h-4 bg-board-accent block rounded-sm opacity-70"></span>
                   {flight.flightNumber}
                </div>
                <div className="col-span-3 truncate text-gray-300" title={flight.city}>
                    {flight.city} <span className="text-gray-500 text-xs">({flight.airportCode})</span>
                </div>
                <div className="col-span-2 text-center text-board-text">
                    {flight.scheduledTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', hour12: false, timeZone: flight.timeZone})}
                </div>
                <div className="col-span-2 text-center text-gray-400">
                    {flight.estimatedTime 
                        ? flight.estimatedTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', hour12: false, timeZone: flight.timeZone})
                        : '-'
                    }
                </div>
                <div className="col-span-1 text-center text-board-alt font-bold">
                    {flight.gate}
                </div>
                <div className={`col-span-2 text-right font-bold uppercase ${getStatusColor(flight.status)}`}>
                    {flight.status}
                </div>
            </div>
            ))
        )}
      </div>

      {/* Custom Tooltip Portal */}
      {hoveredFlight && (
        <div 
            ref={tooltipRef}
            className="fixed z-50 pointer-events-none p-3 bg-slate-800 border border-slate-600 rounded shadow-xl text-sm min-w-[200px]"
            style={{ left: 0, top: 0 }} // Initial position, updated by ref
        >
            <div className="flex flex-col gap-1">
                <div className="font-bold text-white text-base border-b border-slate-600 pb-1 mb-1 flex justify-between">
                    <span>{hoveredFlight.flightNumber}</span>
                    <span className="text-slate-400 font-normal text-xs flex items-center">{hoveredFlight.airline}</span>
                </div>
                <div className="grid grid-cols-[80px_1fr] gap-x-2 gap-y-1 text-xs">
                    <span className="text-slate-400 uppercase">Aircraft:</span>
                    <span className="text-slate-200 font-mono">{hoveredFlight.aircraftType || 'N/A'}</span>
                    
                    <span className="text-slate-400 uppercase">Route:</span>
                    <span className="text-slate-200 truncate">{hoveredFlight.city} ({hoveredFlight.airportCode})</span>

                    <span className="text-slate-400 uppercase">Status:</span>
                    <span className={`font-bold uppercase ${getStatusColor(hoveredFlight.status)}`}>
                        {hoveredFlight.status}
                    </span>
                    
                    <span className="text-slate-400 uppercase">Timezone:</span>
                    <span className="text-slate-200 truncate">{hoveredFlight.timeZone}</span>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};