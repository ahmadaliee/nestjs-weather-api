import { AirQualityData } from '../air-quality/air-quality.types.js';
import { UvCategory } from './weather-codes.js';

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

export interface OpenMeteoForecastResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation?: string;
  utc_offset_seconds?: number;
  current?: {
    time: string;
    temperature_2m?: number;
    relative_humidity_2m?: number;
    apparent_temperature?: number;
    is_day?: number;
    precipitation?: number;
    rain?: number;
    snowfall?: number;
    weather_code?: number;
    cloud_cover?: number;
    pressure_msl?: number;
    surface_pressure?: number;
    wind_speed_10m?: number;
    wind_direction_10m?: number;
    wind_gusts_10m?: number;
    visibility?: number;
    uv_index?: number;
  };
  current_units?: Record<string, string>;
  hourly?: {
    time: string[];
    temperature_2m?: (number | null)[];
    apparent_temperature?: (number | null)[];
    relative_humidity_2m?: (number | null)[];
    dew_point_2m?: (number | null)[];
    precipitation_probability?: (number | null)[];
    precipitation?: (number | null)[];
    rain?: (number | null)[];
    weather_code?: (number | null)[];
    visibility?: (number | null)[];
    wind_speed_10m?: (number | null)[];
    uv_index?: (number | null)[];
    is_day?: (number | null)[];
    snow_depth?: (number | null)[];
    evapotranspiration?: (number | null)[];
    soil_temperature_0cm?: (number | null)[];
    soil_moisture_0_to_1cm?: (number | null)[];
  };
  hourly_units?: Record<string, string>;
  daily?: {
    time: string[];
    weather_code?: (number | null)[];
    temperature_2m_max?: (number | null)[];
    temperature_2m_min?: (number | null)[];
    sunrise?: string[];
    sunset?: string[];
    daylight_duration?: (number | null)[];
    uv_index_max?: (number | null)[];
    precipitation_sum?: (number | null)[];
    rain_sum?: (number | null)[];
    precipitation_probability_max?: (number | null)[];
    wind_speed_10m_max?: (number | null)[];
    wind_gusts_10m_max?: (number | null)[];
  };
  daily_units?: Record<string, string>;
}
