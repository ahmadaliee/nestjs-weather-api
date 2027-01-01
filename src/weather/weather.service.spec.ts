import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { of } from 'rxjs';
import { AirQualityService } from '../air-quality/air-quality.service.js';
import { GeocodingService } from '../geocoding/geocoding.service.js';
import { WeatherService } from './weather.service.js';

function buildMockOpenMeteoResponse() {
  const hourlyTimes = Array.from({ length: 48 }, (_, i) => {
    const day = i < 24 ? '01' : '02';
    const hour = String(i % 24).padStart(2, '0');
    return `2027-01-${day}T${hour}:00`;
  });

  return {
    latitude: 31.55,
    longitude: 74.34,
    timezone: 'Asia/Karachi',
    timezone_abbreviation: 'PKT',
    utc_offset_seconds: 18000,
    current: {
      time: '2027-01-01T17:15',
      temperature_2m: 15.2,
      relative_humidity_2m: 62,
      apparent_temperature: 14.5,
      is_day: 1,
      precipitation: 0,
      rain: 0,
      snowfall: 0,
      weather_code: 0,
      cloud_cover: 10,
      pressure_msl: 1018.5,
      surface_pressure: 992.4,
      wind_speed_10m: 8.5,
      wind_direction_10m: 310,
      wind_gusts_10m: 14.0,
    },
    current_units: {
      temperature_2m: '°C',
      relative_humidity_2m: '%',
      pressure_msl: 'hPa',
      wind_speed_10m: 'km/h',
      wind_direction_10m: '°',
      cloud_cover: '%',
      precipitation: 'mm',
      rain: 'mm',
      snowfall: 'cm',
    },
    hourly: {
      time: hourlyTimes,
      temperature_2m: hourlyTimes.map((_, i) => 10 + (i % 10)),
      apparent_temperature: hourlyTimes.map((_, i) => 9 + (i % 10)),
      relative_humidity_2m: hourlyTimes.map(() => 60),
      dew_point_2m: hourlyTimes.map(() => 8.5),
      precipitation_probability: hourlyTimes.map(() => 15),
      precipitation: hourlyTimes.map(() => 0),
      rain: hourlyTimes.map(() => 0),
      weather_code: hourlyTimes.map(() => 0),
      visibility: hourlyTimes.map(() => 9500),
      wind_speed_10m: hourlyTimes.map(() => 7.2),
      uv_index: hourlyTimes.map(() => 2.1),
      is_day: hourlyTimes.map(() => 1),
      snow_depth: hourlyTimes.map(() => 0),
      evapotranspiration: hourlyTimes.map(() => 0.05),
      soil_temperature_0cm: hourlyTimes.map(() => 12.1),
      soil_moisture_0_to_1cm: hourlyTimes.map(() => 0.31),
    },
    hourly_units: {
      temperature_2m: '°C',
      visibility: 'm',
      dew_point_2m: '°C',
      soil_temperature_0cm: '°C',
      soil_moisture_0_to_1cm: 'm³/m³',
      evapotranspiration: 'mm',
      snow_depth: 'm',
    },
    daily: {
      time: Array.from({ length: 7 }, (_, i) => `2027-01-0${i + 1}`),
      weather_code: [0, 1, 2, 3, 61, 0, 1],
      temperature_2m_max: [18, 19, 17, 16, 15, 18, 20],
      temperature_2m_min: [6, 7, 6, 5, 4, 6, 7],
      sunrise: Array.from({ length: 7 }, (_, i) => `2027-01-0${i + 1}T07:01`),
      sunset: Array.from({ length: 7 }, (_, i) => `2027-01-0${i + 1}T17:09`),
      daylight_duration: Array.from({ length: 7 }, () => 36480),
      uv_index_max: [3.8, 4.1, 3.5, 2.9, 2.0, 4.0, 4.2],
      precipitation_sum: [0, 0, 0, 0.2, 4.5, 0, 0],
      rain_sum: [0, 0, 0, 0.2, 4.5, 0, 0],
      precipitation_probability_max: [5, 10, 15, 30, 80, 5, 0],
      wind_speed_10m_max: [12, 14, 10, 16, 20, 11, 9],
      wind_gusts_10m_max: [20, 22, 18, 26, 32, 19, 16],
    },
    daily_units: {
      temperature_2m_max: '°C',
      rain_sum: 'mm',
      wind_speed_10m_max: 'km/h',
      precipitation_probability_max: '%',
    },
  };
}

describe('WeatherService', () => {
  let service: WeatherService;
  let httpGet: ReturnType<typeof vi.fn>;
  let cacheGet: ReturnType<typeof vi.fn>;
  let cacheSet: ReturnType<typeof vi.fn>;
  let geocodingService: { searchCities: ReturnType<typeof vi.fn> };
  let airQualityService: { getAirQuality: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    httpGet = vi.fn().mockReturnValue(of({ data: buildMockOpenMeteoResponse() }));
    cacheGet = vi.fn().mockResolvedValue(undefined);
    cacheSet = vi.fn().mockResolvedValue(undefined);
    geocodingService = { searchCities: vi.fn() };
    airQualityService = {
      getAirQuality: vi.fn().mockResolvedValue({
        europeanAqi: 42,
        europeanCategory: { label: 'Moderate', level: 'moderate' },
        usAqi: 80,
        usCategory: { label: 'Moderate', level: 'moderate' },
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WeatherService,
        { provide: HttpService, useValue: { get: httpGet } },
        {
          provide: ConfigService,
          useValue: {
            get: vi.fn((_key: string, fallback: unknown) => fallback),
          },
        },
        { provide: GeocodingService, useValue: geocodingService },
        { provide: AirQualityService, useValue: airQualityService },
        {
          provide: CACHE_MANAGER,
          useValue: { get: cacheGet, set: cacheSet },
        },
      ],
    }).compile();

    service = module.get<WeatherService>(WeatherService);
  });

  it('aggregates overview with 24h hourly slice, 7-day daily, additional metrics, and air quality', async () => {
    const overview = await service.getWeatherOverview(31.5497, 74.3436);

    expect(overview.current.temperature).toBe(15.2);
    expect(overview.current.visibility).toBe(9500);
    expect(overview.current.uvIndex).toBe(2.1);
    expect(overview.hourly.items).toHaveLength(24);
    expect(overview.hourly.items[0].time).toBe('2027-01-01T17:00');
    expect(overview.daily.items).toHaveLength(7);
    expect(overview.additionalMetrics.dewPoint).toBe(8.5);
    expect(overview.airQuality?.europeanAqi).toBe(42);
    expect(cacheSet).toHaveBeenCalledWith(
      'weather:overview:31.5497:74.3436',
      overview,
      300_000,
    );
  });

  it('gracefully returns airQuality: null when AirQualityService fails', async () => {
    airQualityService.getAirQuality.mockRejectedValueOnce(
      new Error('AQ upstream down'),
    );

    const overview = await service.getWeatherOverview(31.5497, 74.3436);

    expect(overview.current.temperature).toBe(15.2);
    expect(overview.airQuality).toBeNull();
  });

  it('serves overview from cache without calling external APIs', async () => {
    const cached = { timezone: 'Asia/Karachi' };
    cacheGet.mockResolvedValueOnce(cached);

    const result = await service.getWeatherOverview(31.5497, 74.3436);

    expect(result).toEqual(cached);
    expect(httpGet).not.toHaveBeenCalled();
    expect(airQualityService.getAirQuality).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when getWeatherByCity finds no city', async () => {
    geocodingService.searchCities.mockResolvedValueOnce([]);

    await expect(service.getWeatherByCity('AtlantisXYZ')).rejects.toThrow(
      NotFoundException,
    );
  });
});
