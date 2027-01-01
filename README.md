# Atmosphere — Full-Stack Weather Dashboard (NestJS + React)

A modern, responsive full-stack weather dashboard built with a modular **NestJS** API backend and a **React + TypeScript + Tailwind CSS** frontend, powered by real-time **Open-Meteo** (Forecast, Geocoding, Air Quality) and **OpenStreetMap Nominatim** reverse geocoding.

---

## Features

- **Dual Location Selection (Unified Workflow)**
  - **GPS Detection**: On-demand browser geolocation (`navigator.geolocation.getCurrentPosition`) with full permission/timeout/unavailable error handling and server-side reverse geocoding into city, region, and country.
  - **City Autocomplete**: Debounced global city search distinguishing same-name cities by region, country code, and coordinates, with keyboard navigation and one-click return to GPS location.
- **Complete Real-Time Weather & Forecasts**
  - **Current Weather Hero**: Temperature, feels-like, condition & description, day/night badge, dynamic condition-aware gradients, local time, and today's high/low.
  - **24-Hour Interactive Forecast**: Recharts area graph with metric switcher (**Temperature**, **Rain %**, **Wind**) plus a 24-hour scrollable strip.
  - **7-Day Forecast**: Individual daily cards with relative weekly temperature range bars, rain probability & volume, wind & gusts, peak UV, and sunrise/sunset.
  - **Detailed Atmospheric Metrics**: Wind speed/gusts/compass direction, humidity, sea-level & surface pressure, visibility, cloud cover, and precipitation/rain/snowfall.
  - **Air Quality & Pollution**: European AQI, US AQI, category badges, spectrum bar, and **PM2.5**, **PM10**, **O₃**, **NO₂**, and **CO** concentrations.
  - **UV Index & Sun Cycle**: Current & peak UV index, risk category, sunrise, sunset, daylight duration, and live sun progress bar.
  - **Additional Environmental Metrics**: Dew point, soil temperature (0 cm), soil moisture (0–1 cm), evapotranspiration, and snow depth.
- **Polished UX**: Light & dark theme toggle (persisted in `localStorage`), loading skeletons, empty states, error banners with retry, and responsive desktop/tablet/mobile layouts.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | NestJS 12, TypeScript, `@nestjs/axios`, RxJS, `class-validator`, `class-transformer`, `@nestjs/config`, `@nestjs/swagger`, `@nestjs/cache-manager`, `@nestjs/throttler`, Vitest |
| **Frontend** | React 19, Vite 6, TypeScript, Tailwind CSS v4, Axios, Recharts, Lucide React |
| **External APIs** | [Open-Meteo Forecast](https://open-meteo.com/en/docs), [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api), [Open-Meteo Air Quality](https://open-meteo.com/en/docs/air-quality-api), [OSM Nominatim](https://nominatim.org/) |

---

## Architecture & NestJS Request Lifecycle

The NestJS backend follows a clean modular monolith architecture where React communicates exclusively with NestJS (never directly with external weather providers):

```text
React (Axios) ──► NestJS API (:3000)
                    ├── 1. Middleware       → LoggerMiddleware (method, URL, ISO timestamp)
                    ├── 2. Guards           → ThrottlerGuard (rate limiting) + FeatureGateGuard (Reflector metadata)
                    ├── 3. Interceptor (in) → TransformInterceptor (starts request timer)
                    ├── 4. Pipes            → ValidationPipe (DTOs) + NormalizeCoordinatesPipe (rounds lat/lon)
                    ├── 5. Custom Decorator → @ClientMeta() (extracts request context from ExecutionContext)
                    ├── 6. Controllers      → AppController, GeocodingController, WeatherController, AirQualityController
                    ├── 7. Services         → CacheManager + HttpService (RxJS) → Open-Meteo / Nominatim
                    ├── 8. Interceptor (out)→ Wraps responses in { success: true, timestamp, data }
                    └── 9. Exception Filter → HttpExceptionFilter (HTTP, custom ExternalApiException, Axios errors)
```

### Project Structure

```text
weather-api/
├── src/
│   ├── common/
│   │   ├── decorators/       # @ClientMeta(), @FeatureGate()
│   │   ├── dto/              # CoordinatesQueryDto
│   │   ├── exceptions/       # ExternalApiException
│   │   ├── filters/          # HttpExceptionFilter
│   │   ├── guards/           # FeatureGateGuard
│   │   ├── interceptors/     # TransformInterceptor
│   │   ├── middleware/       # LoggerMiddleware
│   │   └── pipes/            # NormalizeCoordinatesPipe
│   ├── config/               # Startup environment validation
│   ├── geocoding/            # /geocoding/search, /geocoding/reverse
│   ├── air-quality/          # /air-quality
│   ├── weather/              # /weather/current, /hourly, /forecast, /overview
│   ├── app.controller.ts     # /, /health
│   ├── app.module.ts
│   └── main.ts               # CORS, global pipes/filters/interceptors, Swagger (/api/docs)
├── client/
│   └── src/
│       ├── components/       # Header, Autocomplete, Hero, Recharts Hourly, 7-Day, Details, AQI, UV/Sun
│       ├── hooks/            # useWeatherDashboard, useGeolocation, useCitySearch, useTheme
│       ├── pages/            # DashboardPage
│       ├── services/         # Centralized Axios apiClient & weatherApi
│       ├── types/            # Shared TypeScript contracts
│       └── utils/            # Weather code visuals & metric formatters
└── test/                     # E2E tests (Vitest + Supertest)
```

---

## API Endpoints

Interactive Swagger documentation is available at **`http://localhost:3000/api/docs`**.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | API overview and endpoint index |
| `GET` | `/health` | Service health check and uptime |
| `GET` | `/geocoding/search?city=Lahore&limit=6` | City autocomplete suggestions |
| `GET` | `/geocoding/reverse?latitude=31.5497&longitude=74.3436` | Reverse geocode GPS coordinates |
| `GET` | `/weather/overview?latitude=...&longitude=...` | Aggregated dashboard payload (current + 24h + 7d + UV/sun + additional metrics + AQI) |
| `GET` | `/weather/current?latitude=...&longitude=...` | Current weather conditions |
| `GET` | `/weather/hourly?latitude=...&longitude=...` | Next 24 hours forecast |
| `GET` | `/weather/forecast?latitude=...&longitude=...` | 7-day daily forecast |
| `GET` | `/air-quality?latitude=...&longitude=...` | European/US AQI and pollutants |

---

## Getting Started

### Prerequisites

- Node.js 20+ and npm

### 1. Install Dependencies

```bash
npm install
npm run client:install
```

### 2. Configure Environment Variables

Copy the example environment file (all external APIs used are free and require no API keys):

```bash
cp .env.example .env
```

Optional frontend override (only needed when running outside Vite's dev proxy):

```bash
cp client/.env.example client/.env
```

### 3. Run in Development

Start the NestJS API backend (watch mode on `http://localhost:3000`):

```bash
npm run start:dev
```

In a second terminal, start the React Vite dev server (`http://localhost:5173`):

```bash
npm run client:dev
```

Open **http://localhost:5173** for the Weather Dashboard and **http://localhost:3000/api/docs** for interactive Swagger documentation.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run start:dev` | Start NestJS backend in watch mode |
| `npm run client:dev` | Start React frontend Vite dev server |
| `npm run build:all` | Build both NestJS backend and React frontend |
| `npm run lint` | Run type-aware linting (`oxlint`) on backend |
| `npm test` | Run Vitest unit tests (mocked external APIs) |
| `npm run test:e2e` | Run NestJS end-to-end tests |
| `npm run format` | Format backend source and tests with Prettier |

---

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | NestJS HTTP server port |
| `CORS_ORIGIN` | `http://localhost:5173,http://localhost:4173` | Allowed frontend origins (comma-separated) |
| `DISABLED_FEATURES` | `""` | Comma-separated feature gates to disable (`weather`, `geocoding`, `air-quality`) |
| `CACHE_TTL_MS` | `300000` | Weather & air quality cache TTL in milliseconds (5 minutes) |
| `THROTTLE_TTL_MS` | `60000` | Rate limiter window in milliseconds |
| `THROTTLE_LIMIT` | `60` | Max requests per client per window |
| `OPEN_METEO_FORECAST_URL` | `https://api.open-meteo.com/v1/forecast` | Open-Meteo Forecast endpoint |
| `OPEN_METEO_GEOCODING_URL` | `https://geocoding-api.open-meteo.com/v1/search` | Open-Meteo Geocoding endpoint |
| `OPEN_METEO_AIR_QUALITY_URL` | `https://air-quality-api.open-meteo.com/v1/air-quality` | Open-Meteo Air Quality endpoint |
| `NOMINATIM_REVERSE_URL` | `https://nominatim.openstreetmap.org/reverse` | Nominatim Reverse Geocoding endpoint |

---

## License

MIT
