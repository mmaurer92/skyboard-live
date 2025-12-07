# SkyBoard Live

<div align="center">
  <img width="800" alt="SkyBoard Live - Flight Display Board" src="https://via.placeholder.com/800x300/020617/3b82f6?text=SkyBoard+Live+-+Flight+Display+Board" />
</div>

<div align="center">
  <strong>A modern, real-time flight arrival and departure display board built with React and TypeScript</strong>
</div>

<div align="center">
  <a href="#features">Features</a> •
  <a href="#installation">Installation</a> •
  <a href="#usage">Usage</a> •
  <a href="#api">API</a> •
  <a href="#contributing">Contributing</a>
</div>

<br/>

## About

SkyBoard Live is a modern web application that displays real-time flight information in the style of airport departure/arrival boards. It provides live flight data for any airport using the Aviationstack API, with a sleek dark theme that mimics real airport LCD displays.

## Features

✈️ **Real-time Flight Data** - Live arrivals and departures with automatic refresh

🏢 **Multi-Airport Support** - Enter any airport's ICAO code (e.g., KSFO, KJFK, LHR)

🎨 **Split/Board Modes** - View arrivals, departures, or split view

🔍 **Advanced Filtering** - Filter by flight status (On Time, Delayed, Departed, etc.) and airline

🌙 **Dark/Light Themes** - Professional dark mode with airport display aesthetics

📱 **Responsive Design** - Works seamlessly on desktop and mobile devices

🔄 **Auto-refresh** - Configurable update intervals (5, 15, or 30 minutes)

🎭 **Demo Mode** - Test functionality with generated mock flight data

⚡ **Fast & Reliable** - Built with React 19 and optimized for performance

🛡️ **Error Handling** - Graceful fallbacks and comprehensive error management

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Build Tool**: Vite
- **Icons**: Lucide React
- **Data Source**: Aviationstack API (with proxy fallbacks)
- **Styling**: Custom airport-themed color scheme

## Installation

### Prerequisites

- Node.js (version 18 or higher)
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/skyboard-live.git
   cd skyboard-live
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Optional: Configure API Key**
   - Get a free API key from [Aviationstack](https://aviationstack.com/)
   - Update the API key in `services/secrets.ts`
   ```typescript
   export const AVIATIONSTACK_API_KEY = 'your-api-key-here';
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Basic Usage

- **Select Airport**: Enter a 4-letter ICAO airport code in the bottom left and press Enter or click the arrow
- **Choose Display Mode**: Use ARRIVALS, DEPARTURES, or SPLIT buttons
- **Toggle Data Source**: Switch between Live API and Demo Mode using the data source button

### Advanced Features

- **Filter by Status**: Use the status dropdown to show only specific flight types
- **Filter by Airline**: Choose from airlines present at the airport
- **Adjust Refresh Rate**: Change auto-refresh interval (5, 15, or 30 minutes)
- **Dark/Light Mode**: Toggle theme using the sun/moon icon
- **Manual Refresh**: Click the refresh button to update data immediately

### Default Settings

- **Default Airport**: KSFO (San Francisco International)
- **Refresh Rate**: 15 minutes
- **Theme**: Dark mode
- **Data Source**: Demo mode (mock data)
- **Display Mode**: Split (arrivals and departures)

## API

This application uses the [Aviationstack Flights API](https://aviationstack.com/documentation) for live flight data.

### API Key Setup

The application includes a demo API key, but for production use and improved reliability, you should obtain your own key:

1. Sign up at [Aviationstack.com](https://aviationstack.com/)
2. Replace the key in `services/secrets.ts`

### CORS Handling

The app uses proxy services to handle CORS restrictions when accessing the Aviationstack HTTP API from HTTPS:

- AllOrigins.win
- CorsProxy.io
- ThingProxy.freeboard.io

This provides redundancy and ensures reliable data fetching.

## Project Structure

```
skyboard-live/
├── components/           # React components
│   ├── Clock.tsx        # Real-time clock display
│   ├── Controls.tsx     # Settings and controls panel
│   └── FlightBoard.tsx  # Flight display table
├── services/            # Data layer
│   ├── api.ts          # Aviationstack API integration
│   └── secrets.ts      # API keys
├── types.ts             # TypeScript interfaces
├── App.tsx             # Main application component
├── index.html          # HTML template
├── index.tsx           # App entry point
├── package.json        # Dependencies and scripts
├── vite.config.ts      # Build configuration
└── tsconfig.json       # TypeScript configuration
```

## Configuration

### Environment Variables

For development, create a `.env.local` file:

```
GEMINI_API_KEY=your-gemini-key-if-needed-later
```

### Build Configuration

The app runs on port 3000 in development. Customize in `vite.config.ts`:

```typescript
server: {
  port: 3000,
  host: '0.0.0.0',
}
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

### Development Guidelines

- Follow the existing TypeScript and React patterns
- Add proper error handling
- Test in both demo and live modes
- Ensure mobile responsiveness
- Update documentation for new features

## Deployment

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Deploy to Hosting Platforms

This app can be deployed to any static hosting service:

- **Netlify**: Connect your GitHub repo for automatic deployments
- **Vercel**: One-click deployment from GitHub
- **GitHub Pages**: Free hosting for public repos
- **AWS S3 + CloudFront**: Scalable production deployment

### Docker Deployment (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## License

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments

- [Aviationstack](https://aviationstack.com/) for flight data API
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- [Lucide React](https://lucide.dev/) for beautiful icons
- [React](https://reactjs.org/) for the component framework

## Support

If you find this project helpful, consider:

- ⭐ Starring the repository
- 🐛 Reporting bugs
- 💡 Suggesting features
- 🔀 Contributing code
