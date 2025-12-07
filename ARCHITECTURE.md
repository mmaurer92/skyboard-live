# SkyBoard Live Architecture Overview

## System Architecture

SkyBoard Live is a modern single-page application built with React and TypeScript, designed to display real-time flight information in an airport departure/arrival board format.

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   User Interface│    │  Application    │    │   External APIs  │
│                 │◄──►│    Logic        │◄──►│                 │
│ • React        │    │ • State Mgmt    │    │ • Aviationstack  │
│ • Components   │    │ • Effects       │    │ • Proxy Services │
│ • Styling      │    │ • Error Handling│    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Component Architecture

### Component Hierarchy

```
App (Main Container)
├── Header
│   ├── Logo
│   ├── Airport Display
│   └── Clock
├── FlightBoardContainer
│   ├── FlightBoard (Arrivals)
│   │   ├── Header
│   │   ├── Table Header
│   │   ├── FlightRow[*]
│   │   └── Loading/Error States
│   └── FlightBoard (Departures)
│       ├── Header
│       ├── Table Header
│       └── FlightRow[*]
└── Controls Panel
    ├── Airport Input
    ├── Status Filter
    ├── Airline Filter
    ├── Refresh Rate
    ├── Mode Toggle (Arrivals/Departures/Split)
    ├── Demo/Live Toggle
    ├── Theme Toggle
    └── Refresh Button
```

### Component Breakdown

#### App Component (`App.tsx`)
**Responsibilities:**
- Main state management for application configuration
- Orchestrates data fetching for arrivals and departures
- Manages theme and global styling
- Error state coordination

**Key State:**
```typescript
interface AppState {
  config: AppConfig;
  arrivals: FlightDisplayData[];
  departures: FlightDisplayData[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}
```

#### FlightBoard Component (`components/FlightBoard.tsx`)
**Responsibilities:**
- Renders tabular flight data with professional airline board styling
- Handles hover tooltips with detailed flight information
- Manages responsive design and scrolling for large datasets
- Implements color-coded status indicators

**Features:**
- Alternating row colors for readability
- Real-time loading indicators
- Responsive column sizing
- Status-based color coding (green for on-time, yellow for delayed, etc.)

#### Controls Component (`components/Controls.tsx`)
**Responsibilities:**
- Fixed bottom panel for user interactions
- Form validation for airport input
- Dynamic filter options based on available data
- Responsive design with overflow handling

**Interaction Patterns:**
- Local state for input buffering (preventing API spam)
- Debounced airport changes
- Immediate UI feedback for actions

#### Clock Component (`components/Clock.tsx`)
**Responsibilities:**
- Displays real-time system time
- Updates every second using `setInterval`
- Consistent formatting (24-hour HH:MM:SS)

## Data Architecture

### Data Flow

```
User Input → State Update → API Request → Data Transformation → UI Update → Error Handling
```

### Data Types

#### Core Data Structures

```typescript
// Flight data from API
interface FlightDisplayData {
  id: string;
  airline: string;
  flightNumber: string;
  aircraftType: string;
  city: string;
  airportCode: string;
  scheduledTime: Date;
  estimatedTime: Date | null;
  status: FlightStatus;
  gate: string;
  terminal: string;
  type: 'arrival' | 'departure';
  timeZone: string;
}

// Application configuration
interface AppConfig {
  airportCode: string;
  refreshRate: number;
  isDarkMode: boolean;
  mode: BoardMode;
  useMockData: boolean;
  statusFilter: FlightStatus | 'All';
  airlineFilter: string;
}
```

### Flight Status Enumeration

```typescript
enum FlightStatus {
  Scheduled = 'Scheduled',
  OnTime = 'On Time',
  Delayed = 'Delayed',
  Departed = 'Departed',
  EnRoute = 'En Route',
  Landed = 'Landed',
  Cancelled = 'Cancelled',
  Unknown = 'Unknown'
}
```

### Board Mode Enumeration

```typescript
enum BoardMode {
  Arrivals = 'Arrivals',
  Departures = 'Departures',
  Split = 'Split'  // Both arrivals and departures
}
```

## API Integration

### Service Layer Architecture

```
┌─────────────────────────────────────┐
│         API Service Layer           │
├─────────────────────────────────────┤
│ • Aviationstack API Client          │
│ • Proxy Service Manager             │
│ • Mock Data Generator               │
│ • Data Transformation Layer         │
│ • Error Handling & Retry Logic      │
└─────────────────────────────────────┘
```

### API Client (`services/api.ts`)

**Key Functions:**
- `fetchFlights(airportCode, type, start, end)`: Primary data fetcher
- `generateMockFlights(type, count)`: Development mock data
- `transformFlight(rawFlight, type)`: Data normalization

**Proxy Strategy:**
```typescript
const proxyStrategies = [
  { name: 'AllOrigins', url: 'https://api.allorigins.win/get' },
  { name: 'CorsProxy', url: 'https://corsproxy.io/?' },
  { name: 'ThingProxy', url: 'https://thingproxy.freeboard.io/fetch/' }
];
```

### Security Layer (`services/secrets.ts`)

```typescript
// Centralized API key management
export const AVIATIONSTACK_API_KEY = 'your-api-key-here';
```

## State Management

### Application State

Managed through React's built-in `useState` hooks:

- **Configuration State**: Persistent user preferences
- **Flight Data State**: Current flight listings
- **UI State**: Loading, error, and interaction states

### State Updates

```typescript
// Example state update pattern
const [config, setConfig] = useState<AppConfig>(defaultConfig);

// Partial updates maintained
setConfig(prev => ({ ...prev, airportCode: 'KJFK' }));
```

### Data Refresh Strategy

```typescript
useEffect(() => {
  loadData(); // Initial load
  const interval = setInterval(loadData, config.refreshRate * 1000);
  return () => clearInterval(interval); // Cleanup
}, [loadData, config.refreshRate]);
```

## Styling Architecture

### Theme System

Custom Tailwind CSS configuration with airport-themed color palette:

```css
/* Theme colors in tailwind.config.js */
colors: {
  board: {
    bg: '#0f172a',      // slate-900
    header: '#1e293b',   // slate-800
    text: '#fbbf24',     // amber-400
    alt: '#cbd5e1',      // slate-300
    accent: '#3b82f6'    // blue-500
  }
}
```

### Responsive Design

Mobile-first responsive breakpoints:
- **Mobile**: Collapsed layout, stacked controls
- **Tablet**: Compact headers, horizontal scrolling
- **Desktop**: Full layout, side-by-side boards

### Custom Scrollbars

```css
/* Professional scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: #1e293b;
}
::-webkit-scrollbar-thumb {
  background: #475569;
  border-radius: 4px;
}
```

## Error Handling

### Error Boundary Strategy

- **API Errors**: Network failures, proxy issues, API key problems
- **Data Errors**: Invalid responses, partial data, timezone issues
- **UI Errors**: Rendering failures, missing data fields

### User Feedback

```typescript
// Error state management
const [error, setError] = useState<string | null>(null);

// Graceful error display
{error && (
  <div className="error-toast">
    {error}
    <button onClick={() => setError(null)}>✕</button>
  </div>
)}
```

## Performance Considerations

### Optimization Strategies

1. **Data Filtering**: Server-side time window filtering
2. **Memoization**: React.memo for expensive computations
3. **Virtual Scrolling**: For very large flight lists (future enhancement)
4. **Code Splitting**: Route-based lazy loading (expansion ready)

### Memory Management

- **Interval Cleanup**: Proper cleanup of timers and subscriptions
- **State Optimization**: Avoid unnecessary re-renders
- **Image Assets**: Icon loading optimization with Lucide React

## Build and Deployment

### Build Configuration

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0'
  },
  plugins: [react()],
  build: {
    // Production optimization settings
  }
});
```

### Development Workflow

```
Development → Testing → Build → Deployment
     ↓          ↓        ↓        ↓
   Vite dev    Manual   rollup   Host
   server     testing   build   service
   (HMR)
```

### Production Artifacts

- **Static Assets**: CSS, JS bundles, asset files
- **HTML Template**: Single-page app shell
- **Service Worker**: Caching strategy (future enhancement)

## Security Architecture

### Client-Side Security

- **API Key Protection**: No client-side exposure in production
- **Input Validation**: Airport code sanitization
- **CORS Handling**: Proxy service validation
- **Data Sanitization**: XSS prevention in API responses

### Deployment Security

- **HTTPS Enforcement**: Secure transport layer
- **CSP Headers**: Content Security Policy
- **Rate Limiting**: Client-side request throttling

## Monitoring & Analytics

### Error Tracking

Console-based error logging with structured messages:
```typescript
console.error('Flight data fetch failed:', error);
console.warn('Proxy strategy failed:', strategy.name);
```

### Performance Monitoring

- **Load Times**: API response time tracking
- **Render Performance**: React DevTools integration
- **Network Usage**: Request monitoring in development

## Future Architecture Extensions

### Potential Enhancements

1. **Push Notifications**: Real-time flight alerts
2. **User Preferences**: Account-based settings
3. **Advanced Filters**: Multiple airport monitoring
4. **Data Export**: CSV/PDF generation
5. **Progressive Web App**: Offline capabilities

### Scalability Considerations

- **API Caching**: Redis/backend caching layer
- **Database Integration**: Flight history storage
- **Microservices**: Separate API proxy service
- **CDN Integration**: Global asset distribution

This architecture provides a solid foundation for a production-ready flight display application with room for future enhancements and scaling.
