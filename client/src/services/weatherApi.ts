import {
  AirQualityData,
  ApiSuccessResponse,
  CurrentWeatherData,
  DailyForecastData,
  HourlyForecastData,
  LocationResult,
  WeatherOverviewData,
} from '../types/weather';
import { apiClient } from './apiClient';

export async function searchCities(
  city: string,
  limit = 6,
  signal?: AbortSignal,
): Promise<LocationResult[]> {
  const response = await apiClient.get<ApiSuccessResponse<LocationResult[]>>(
    '/geocoding/search',
    {
      params: { city, limit },
      signal,
    },
  );
  return response.data.data;
}

export async function reverseGeocode(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<LocationResult> {
  const response = await apiClient.get<ApiSuccessResponse<LocationResult>>(
    '/geocoding/reverse',
    {
      params: { latitude, longitude },
      signal,
    },
  );
  return response.data.data;
}

export async function getWeatherOverview(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherOverviewData> {
  const response = await apiClient.get<ApiSuccessResponse<WeatherOverviewData>>(
    '/weather/overview',
    {
      params: { latitude, longitude },
      signal,
    },
  );
  return response.data.data;
}

export async function getCurrentWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<CurrentWeatherData> {
  const response = await apiClient.get<ApiSuccessResponse<CurrentWeatherData>>(
    '/weather/current',
    {
      params: { latitude, longitude },
      signal,
    },
  );
  return response.data.data;
}

export async function getHourlyForecast(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<HourlyForecastData> {
  const response = await apiClient.get<ApiSuccessResponse<HourlyForecastData>>(
    '/weather/hourly',
    {
      params: { latitude, longitude },
      signal,
    },
  );
  return response.data.data;
}

export async function getDailyForecast(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<DailyForecastData> {
  const response = await apiClient.get<ApiSuccessResponse<DailyForecastData>>(
    '/weather/forecast',
    {
      params: { latitude, longitude },
      signal,
    },
  );
  return response.data.data;
}

export async function getAirQuality(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<AirQualityData> {
  const response = await apiClient.get<ApiSuccessResponse<AirQualityData>>(
    '/air-quality',
    {
      params: { latitude, longitude },
      signal,
    },
  );
  return response.data.data;
}
