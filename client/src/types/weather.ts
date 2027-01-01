export interface ApiSuccessResponse<T> {
  success: true;
  timestamp: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  timestamp: string;
  path: string;
  statusCode: number;
  error?: string;
  message: string | string[];
}

export interface LocationResult {
  id: string;
  name: string;
  region: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezone: string | null;
  elevation: number | null;
  population: number | null;
  isFallback?: boolean;
}

export interface UvCategory {
  label: 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme';
  level: 'low' | 'moderate' | 'high' | 'very-high' | 'extreme';
}

export interface AqiCategory {
  label: string;
  level: 'good' | 'fair' | 'moderate' | 'poor' | 'very-poor' | 'hazardous';
}

export interface AirQualityData {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  timezone: string;
  time: string;
  europeanAqi: number | null;
  europeanCategory: AqiCategory | null;
  usAqi: number | null;
  usCategory: AqiCategory | null;
  pollutants: {
    pm2_5: number | null;
    pm10: number | null;
    carbonMonoxide: number | null;
    nitrogenDioxide: number | null;
    ozone: number | null;
  };
  units: {
    pm2_5: string;
    pm10: string;
    carbonMonoxide: string;
    nitrogenDioxide: string;
    ozone: string;
  };
}

export interface CurrentWeatherData {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  timezone: string;
  timezoneAbbreviation: string;
  utcOffsetSeconds: number;
  time: string;
  temperature: number;
  feelsLike: number;
  weatherCode: number;
  condition: string;
  description: string;
  humidity: number;
  pressureMsl: number | null;
  surfacePressure: number | null;
  windSpeed: number;
  windDirection: number | null;
  windGusts: number | null;
  cloudCover: number | null;
  visibility: number | null;
  precipitation: number;
  rain: number;
  snowfall: number;
  uvIndex: number | null;
  uvCategory: UvCategory | null;
  isDay: boolean;
  units: {
    temperature: string;
    humidity: string;
    pressure: string;
    windSpeed: string;
    windDirection: string;
    cloudCover: string;
    visibility: string;
    precipitation: string;
    rain: string;
    snowfall: string;
  };
}

export interface HourlyForecastItem {
  time: string;
  temperature: number;
  feelsLike: number | null;
  weatherCode: number;
  condition: string;
  description: string;
  precipitationProbability: number | null;
  precipitation: number | null;
  rain: number | null;
  windSpeed: number | null;
  humidity: number | null;
  uvIndex: number | null;
  isDay: boolean;
}

export interface HourlyForecastData {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  timezone: string;
  items: HourlyForecastItem[];
  units: {
    temperature: string;
    precipitationProbability: string;
    rain: string;
    windSpeed: string;
    humidity: string;
  };
}

export interface DailyForecastItem {
  date: string;
  temperatureMax: number;
  temperatureMin: number;
  weatherCode: number;
  condition: string;
  description: string;
  sunrise: string;
  sunset: string;
  daylightDuration: number | null;
  uvIndexMax: number | null;
  uvCategory: UvCategory | null;
  precipitationProbabilityMax: number | null;
  precipitationSum: number | null;
  rainSum: number | null;
  windSpeedMax: number | null;
  windGustsMax: number | null;
}

export interface DailyForecastData {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  timezone: string;
  items: DailyForecastItem[];
  units: {
    temperature: string;
    rain: string;
    windSpeed: string;
    precipitationProbability: string;
  };
}

export interface SunAndUvData {
  uvIndex: number | null;
  uvIndexMax: number | null;
  uvCategory: UvCategory | null;
  sunrise: string | null;
  sunset: string | null;
  daylightDuration: number | null;
}

export interface AdditionalMetricsData {
  dewPoint: number | null;
  soilTemperature: number | null;
  soilMoisture: number | null;
  evapotranspiration: number | null;
  snowDepth: number | null;
  units: {
    dewPoint: string;
    soilTemperature: string;
    soilMoisture: string;
    evapotranspiration: string;
    snowDepth: string;
  };
}

export interface WeatherOverviewData {
  coordinates: {
    latitude: number;
    longitude: number;
  };
  timezone: string;
  timezoneAbbreviation: string;
  utcOffsetSeconds: number;
  current: CurrentWeatherData;
  sunAndUv: SunAndUvData;
  additionalMetrics: AdditionalMetricsData;
  hourly: HourlyForecastData;
  daily: DailyForecastData;
  airQuality: AirQualityData | null;
}

export type LocationSource = 'gps' | 'search';

export interface SelectedLocation extends LocationResult {
  source: LocationSource;
}
