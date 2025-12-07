# SkyBoard Live API Documentation

## Overview

SkyBoard Live integrates with the [Aviationstack Flights API](https://aviationstack.com/documentation) to provide real-time flight data. The application handles CORS restrictions through multiple proxy services and includes fallback strategies for reliable data fetching.

## Data Sources

### Primary Data Source: Aviationstack API

The app fetches live flight data from Aviationstack's comprehensive flights endpoint. Key features:

- **Real-time Updates**: Most recent flight status updates
- **Global Coverage**: 10,000+ airports worldwide
- **Rich Flight Data**: Comprehensive flight information including status, times, gates, terminals
- **Multiple Status Types**: Handles all flight statuses (on time, delayed, departed, etc.)

### CORS Handling

Since Aviationstack's free tier API is HTTP-only and modern browsers enforce HTTPS, the application uses proxy services:

1. **AllOrigins.win** - Primary proxy service
2. **CorsProxy.io** - Backup proxy service
3. **ThingProxy.freeboard.io** - Tertiary fallback

### Fallback Strategy

```typescript
const strategies = [
  { name: 'AllOrigins', fetch: allOriginsFetch },
  { name: 'CorsProxy', fetch: corsProxyFetch },
  { name: 'ThingProxy', fetch: thingProxyFetch }
];
```

The app attempts each proxy sequentially until one succeeds, ensuring high reliability.

## API Integration Details

### Request Structure

```javascript
// Aviationstack API request format
`http://api.aviationstack.com/v1/flights?access_key=${API_KEY}&${param}=${airportCode}&limit=30`
```

**Parameters:**
- `access_key`: Your Aviationstack API key
- `arr_icao` or `dep_icao`: Airport ICAO code
- `limit`: Maximum flights to return (default: 30)

### Response Mapping

The application intelligently maps Aviationstack's API responses to internal data structures:

#### Flight Status Mapping

```typescript
const mapStatus = (flight: AviationstackFlight, type: 'arrival' | 'departure'): FlightStatus => {
  // Priority-based status determination:
  // 1. Critical statuses (cancelled, incident)
  // 2. Completion detection (landed)
  // 3. Active flight detection (departed/en route)
  // 4. Delay calculation (>15 minutes)
  // 5. Default (on time)
}
```

#### Time Field Resolution

```typescript
// Display time priority:
1. Actual time (if departed/arrived)
2. Estimated time (if available)
3. Scheduled time (fallback)
```

### Data Flow Architecture

```
User Request → App State Update → API Call → Proxy Services → Data Transformation → UI Update
```

## Demo Mode

The application includes a comprehensive mock data generator for development and testing:

### Features
- **Realistic Data**: Generates flights with authentic airlines, airports, and times
- **Status Variety**: Creates delayed, on-time, arrived, and departed flights
- **Geographic Diversity**: Uses real-world airport codes and cities
- **Time Distribution**: Spreads flights realistically around current time (±60 minutes)
- **Consistent Gates**: Generates plausible gate assignments

### Mock Data Example

```typescript
{
  id: "AA123-20250101-arrival",
  airline: "AA",
  flightNumber: "AA123",
  aircraftType: "B737",
  city: "Los Angeles",
  airportCode: "KLAX",
  scheduledTime: new Date("2025-01-01T14:30:00"),
  estimatedTime: null,
  status: "On Time",
  gate: "A12",
  terminal: "1",
  type: "arrival",
  timeZone: "America/Los_Angeles"
}
```

## Error Handling

### Network Error Strategy

1. **Proxy Failover**: Automatic retry with different proxy services
2. **User Feedback**: Clear error messages with recovery suggestions
3. **Graceful Degradation**: Partial data display when some flights fail
4. **API Key Validation**: Informative messages for invalid/depleted keys

### Common Error Scenarios

```typescript
// API Key Issues
{ error: { code: "invalid_access_key", info: "Your API key is invalid" } }

// Network Timeout
throw new Error("All proxies failed for arrivals");

// Partial Data
{ arrivals: success, departures: failed } → Show error toast but display available data
```

## Rate Limits & Optimization

### API Rate Limits
- **Free Tier**: Limited requests per month
- **Paid Plans**: Higher limits available
- **Caching Strategy**: Respect API limits through configurable refresh intervals

### Data Filtering
```typescript
// Time window filtering
const relevantFlights = flights.filter(f => {
  const diffHours = (f.scheduledTime - now) / (1000 * 60 * 60);
  return diffHours > -6 && diffHours < 12; // 18-hour window
});
```

## Security Considerations

### API Key Management

```typescript
// Store in environment variables for production
export const AVIATIONSTACK_API_KEY = process.env.AVIATIONSTACK_API_KEY;
```

### Proxy Service Reliability

The application uses multiple proxy services to avoid single-point-of-failure, but considers implementing your own CORS proxy for production deployments.

## Development Setup

### Local API Testing

1. Get API key from Aviationstack.com
2. Update `services/secrets.ts`
3. Test with various airports: KSFO, KJFK, LHR, CDG
4. Verify error handling with invalid keys or network issues

### Debug Mode

Enable console logging to monitor API interactions:

```typescript
console.log(`Fetching ${type} via ${strategy.name}...`);
console.warn(`${strategy.name} failed:`, error.message);
```

## Production Deployment

### Environment Variables

```bash
# .env.production
VITE_AVIATIONSTACK_API_KEY=your-production-key
```

### Security Headers

When deploying behind a reverse proxy, add appropriate CORS headers to allow direct API access and remove proxy dependencies.

## Troubleshooting

### Common Issues

1. **CORS Errors**: Verify proxy services are accessible
2. **API Key Issues**: Check key validity and rate limits
3. **Empty Results**: Some airports may have limited flight data
4. **Timezone Problems**: Ensure browser timezone settings

### Debug Checklist

- [ ] API key is valid and has remaining quota
- [ ] Airport ICAO code is correct (4 letters)
- [ ] Network connectivity to proxy services
- [ ] Browser CORS policies not blocking requests
- [ ] Aviationstack API status (check their website)

## API Endpoints Reference

### Aviationstack Flights API

- **Base URL**: `http://api.aviationstack.com/v1/flights`
- **Method**: GET
- **Parameters**:
  - `access_key` (required): Your API key
  - `arr_icao` or `dep_icao`: Airport code
  - `limit`: Max results (1-100)

### Response Format

```json
{
  "data": [
    {
      "flight": {
        "number": "AA123",
        "iata": "AA",
        "icao": "AAL"
      },
      "airline": {
        "name": "American Airlines"
      },
      "departure": {
        "airport": "John F Kennedy Intl",
        "iata": "JFK",
        "scheduled": "2024-01-01T10:00:00+00:00",
        "actual": null,
        "estimated": "2024-01-01T10:15:00+00:00"
      },
      "arrival": {
        "airport": "Los Angeles Intl",
        "iata": "LAX"
      },
      "flight_status": "scheduled"
    }
  ]
}
```

For detailed API documentation, visit [Aviationstack Documentation](https://aviationstack.com/documentation).
