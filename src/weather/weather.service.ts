import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { isAxiosError } from 'axios';
import type { Cache } from 'cache-manager';
import { firstValueFrom } from 'rxjs';
import { AirQualityService } from '../air-quality/air-quality.service.js';
import { ExternalApiException } from '../common/exceptions/external-api.exception.js';
import { GeocodingService } from '../geocoding/geocoding.service.js';
import { classifyUvIndex, mapWeatherCode } from './weather-codes.js';
import {
  AdditionalMetricsData,
  CurrentWeatherData,
  DailyForecastData,
  HourlyForecastData,
  HourlyForecastItem,
  OpenMeteoForecastResponse,
  SunAndUvData,
  WeatherOverviewData,
} from './weather.types.js';

const CURRENT_VARIABLES = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'precipitation',
  'rain',
  'snowfall',
  'weather_code',
  'cloud_cover',
  'pressure_msl',
  'surface_pressure',
  'wind_speed_10m',
  'wind_direction_10m',
  'wind_gusts_10m',
].join(',');

const HOURLY_VARIABLES = [
  'temperature_2m',
  'apparent_temperature',
  'relative_humidity_2m',
  'dew_point_2m',
  'precipitation_probability',
  'precipitation',
  'rain',
  'weather_code',
  'visibility',
  'wind_speed_10m',
  'uv_index',
  'is_day',
  'snow_depth',
  'evapotranspiration',
  'soil_temperature_0cm',
  'soil_moisture_0_to_1cm',
].join(',');

const DAILY_VARIABLES = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'sunrise',
  'sunset',
  'daylight_duration',
  'uv_index_max',
  'precipitation_sum',
  'rain_sum',
  'precipitation_probability_max',
  'wind_speed_10m_max',
  'wind_gusts_10m_max',
].join(',');

@Injectable()
export class WeatherService
  implements OnModuleInit, OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(WeatherService.name);
  private readonly forecastUrl: string;
  private readonly cacheTtlMs: number;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly geocodingService: GeocodingService,
    private readonly airQualityService: AirQualityService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {
    this.forecastUrl = this.configService.get<string>(
      'OPEN_METEO_FORECAST_URL',
      'https://api.open-meteo.com/v1/forecast',
    );
    this.cacheTtlMs = this.configService.get<number>('CACHE_TTL_MS', 300_000);
  }

  onModuleInit() {
    this.logger.log(
      `[Lifecycle: OnModuleInit] WeatherService initialized (provider=${this.forecastUrl}, cacheTtlMs=${this.cacheTtlMs})`,
    );
  }

  onApplicationBootstrap() {
    this.logger.log(
      '[Lifecycle: OnApplicationBootstrap] All weather modules ready to accept HTTP traffic',
    );
  }

  onModuleDestroy() {
    this.logger.log('[Lifecycle: OnModuleDestroy] WeatherService shutting down');
  }

  async getCurrentWeather(
    latitude: number,
    longitude: number,
  ): Promise<CurrentWeatherData> {
    const cacheKey = `weather:current:${latitude}:${longitude}`;
    const cached = await this.cacheManager.get<CurrentWeatherData>(cacheKey);
    if (cached) {
      this.logger.debug(`Cache hit: ${cacheKey}`);
      return cached;
    }

    const raw = await this.fetchOpenMeteo({
      latitude,
      longitude,
      current: CURRENT_VARIABLES,
      hourly: 'visibility,uv_index',
      forecast_days: 1,
      timezone: 'auto',
    });

    const normalized = this.normalizeCurrent(raw, latitude, longitude);
    await this.cacheManager.set(cacheKey, normalized, this.cacheTtlMs);
    return normalized;
  }

  async getHourlyForecast(
    latitude: number,
    longitude: number,
  ): Promise<HourlyForecastData> {
    const cacheKey = `weather:hourly:${latitude}:${longitude}`;
    const cached = await this.cacheManager.get<HourlyForecastData>(cacheKey);
    if (cached) {
      this.logger.debug(`Cache hit: ${cacheKey}`);
      return cached;
    }

    const raw = await this.fetchOpenMeteo({
      latitude,
      longitude,
      current: 'temperature_2m',
      hourly:
        'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,precipitation,rain,weather_code,wind_speed_10m,uv_index,is_day',
      forecast_days: 2,
      timezone: 'auto',
    });

    const normalized = this.normalizeHourly(raw, latitude, longitude);
    await this.cacheManager.set(cacheKey, normalized, this.cacheTtlMs);
    return normalized;
  }

  async getDailyForecast(
    latitude: number,
    longitude: number,
  ): Promise<DailyForecastData> {
    const cacheKey = `weather:forecast:${latitude}:${longitude}`;
    const cached = await this.cacheManager.get<DailyForecastData>(cacheKey);
    if (cached) {
      this.logger.debug(`Cache hit: ${cacheKey}`);
      return cached;
    }

    const raw = await this.fetchOpenMeteo({
      latitude,
      longitude,
      daily: DAILY_VARIABLES,
      forecast_days: 7,
      timezone: 'auto',
    });

    const normalized = this.normalizeDaily(raw, latitude, longitude);
    await this.cacheManager.set(cacheKey, normalized, this.cacheTtlMs);
    return normalized;
  }

  async getWeatherOverview(
    latitude: number,
    longitude: number,
  ): Promise<WeatherOverviewData> {
    const cacheKey = `weather:overview:${latitude}:${longitude}`;
    const cached = await this.cacheManager.get<WeatherOverviewData>(cacheKey);
    if (cached) {
      this.logger.debug(`Cache hit: ${cacheKey}`);
      return cached;
    }

    const [forecastRaw, airQualityResult] = await Promise.all([
      this.fetchOpenMeteo({
        latitude,
        longitude,
        current: CURRENT_VARIABLES,
        hourly: HOURLY_VARIABLES,
        daily: DAILY_VARIABLES,
        forecast_days: 7,
        timezone: 'auto',
      }),
      this.airQualityService
        .getAirQuality(latitude, longitude)
        .catch((error: unknown) => {
          this.logger.warn(
            `Air quality fetch failed during overview aggregation: ${
              error instanceof Error ? error.message : String(error)
            }`,
          );
          return null;
        }),
    ]);

    const current = this.normalizeCurrent(forecastRaw, latitude, longitude);
    const hourly = this.normalizeHourly(forecastRaw, latitude, longitude);
    const daily = this.normalizeDaily(forecastRaw, latitude, longitude);
    const additionalMetrics = this.normalizeAdditionalMetrics(forecastRaw);

    const today = daily.items[0];
    const sunAndUv: SunAndUvData = {
      uvIndex: current.uvIndex,
      uvIndexMax: today?.uvIndexMax ?? null,
      uvCategory: current.uvCategory ?? today?.uvCategory ?? null,
      sunrise: today?.sunrise ?? null,
      sunset: today?.sunset ?? null,
      daylightDuration: today?.daylightDuration ?? null,
    };

    const overview: WeatherOverviewData = {
      coordinates: { latitude, longitude },
      timezone: forecastRaw.timezone ?? 'UTC',
      timezoneAbbreviation: forecastRaw.timezone_abbreviation ?? '',
      utcOffsetSeconds: forecastRaw.utc_offset_seconds ?? 0,
      current,
      sunAndUv,
      additionalMetrics,
      hourly,
      daily,
      airQuality: airQualityResult,
    };

    await this.cacheManager.set(cacheKey, overview, this.cacheTtlMs);
    return overview;
  }

  async getWeatherByCity(city: string) {
    const matches = await this.geocodingService.searchCities(city, 1);
    const location = matches[0];

    if (!location) {
      throw new NotFoundException(`City "${city}" not found`);
    }

    const current = await this.getCurrentWeather(
      location.latitude,
      location.longitude,
    );

    return {
      location,
      current,
    };
  }

  private async fetchOpenMeteo(
    params: Record<string, string | number>,
  ): Promise<OpenMeteoForecastResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<OpenMeteoForecastResponse>(this.forecastUrl, {
          params,
        }),
      );
      return response.data;
    } catch (error) {
      this.handleExternalError(error);
    }
  }

  private findCurrentHourIndex(raw: OpenMeteoForecastResponse): number {
    const times = raw.hourly?.time;
    if (!times || times.length === 0) {
      return 0;
    }

    const currentTime = raw.current?.time;
    if (!currentTime) {
      return 0;
    }

    const hourPrefix = currentTime.slice(0, 13);
    const index = times.findIndex((t) => t.startsWith(hourPrefix));
    return index >= 0 ? index : 0;
  }

  private normalizeCurrent(
    raw: OpenMeteoForecastResponse,
    latitude: number,
    longitude: number,
  ): CurrentWeatherData {
    const current = raw.current;
    const units = raw.current_units ?? {};
    const hourlyUnits = raw.hourly_units ?? {};
    const hourIndex = this.findCurrentHourIndex(raw);

    const weatherCode = current?.weather_code ?? 0;
    const codeInfo = mapWeatherCode(weatherCode);

    const visibility =
      current?.visibility ?? raw.hourly?.visibility?.[hourIndex] ?? null;
    const uvIndex =
      current?.uv_index ?? raw.hourly?.uv_index?.[hourIndex] ?? null;

    return {
      coordinates: { latitude, longitude },
      timezone: raw.timezone ?? 'UTC',
      timezoneAbbreviation: raw.timezone_abbreviation ?? '',
      utcOffsetSeconds: raw.utc_offset_seconds ?? 0,
      time: current?.time ?? new Date().toISOString(),
      temperature: current?.temperature_2m ?? 0,
      feelsLike: current?.apparent_temperature ?? current?.temperature_2m ?? 0,
      weatherCode,
      condition: codeInfo.condition,
      description: codeInfo.description,
      humidity: current?.relative_humidity_2m ?? 0,
      pressureMsl: current?.pressure_msl ?? null,
      surfacePressure: current?.surface_pressure ?? null,
      windSpeed: current?.wind_speed_10m ?? 0,
      windDirection: current?.wind_direction_10m ?? null,
      windGusts: current?.wind_gusts_10m ?? null,
      cloudCover: current?.cloud_cover ?? null,
      visibility,
      precipitation: current?.precipitation ?? 0,
      rain: current?.rain ?? 0,
      snowfall: current?.snowfall ?? 0,
      uvIndex,
      uvCategory: classifyUvIndex(uvIndex),
      isDay: current?.is_day !== 0,
      units: {
        temperature: units.temperature_2m ?? '°C',
        humidity: units.relative_humidity_2m ?? '%',
        pressure: units.pressure_msl ?? 'hPa',
        windSpeed: units.wind_speed_10m ?? 'km/h',
        windDirection: units.wind_direction_10m ?? '°',
        cloudCover: units.cloud_cover ?? '%',
        visibility: hourlyUnits.visibility ?? units.visibility ?? 'm',
        precipitation: units.precipitation ?? 'mm',
        rain: units.rain ?? 'mm',
        snowfall: units.snowfall ?? 'cm',
      },
    };
  }

  private normalizeHourly(
    raw: OpenMeteoForecastResponse,
    latitude: number,
    longitude: number,
  ): HourlyForecastData {
    const hourly = raw.hourly;
    const units = raw.hourly_units ?? {};
    const times = hourly?.time ?? [];
    const startIndex = this.findCurrentHourIndex(raw);
    const endIndex = Math.min(startIndex + 24, times.length);

    const items: HourlyForecastItem[] = [];
    for (let i = startIndex; i < endIndex; i++) {
      const code = hourly?.weather_code?.[i] ?? 0;
      const codeInfo = mapWeatherCode(code);
      items.push({
        time: times[i],
        temperature: hourly?.temperature_2m?.[i] ?? 0,
        feelsLike: hourly?.apparent_temperature?.[i] ?? null,
        weatherCode: code,
        condition: codeInfo.condition,
        description: codeInfo.description,
        precipitationProbability: hourly?.precipitation_probability?.[i] ?? null,
        precipitation: hourly?.precipitation?.[i] ?? null,
        rain: hourly?.rain?.[i] ?? null,
        windSpeed: hourly?.wind_speed_10m?.[i] ?? null,
        humidity: hourly?.relative_humidity_2m?.[i] ?? null,
        uvIndex: hourly?.uv_index?.[i] ?? null,
        isDay: hourly?.is_day?.[i] !== 0,
      });
    }

    return {
      coordinates: { latitude, longitude },
      timezone: raw.timezone ?? 'UTC',
      items,
      units: {
        temperature: units.temperature_2m ?? '°C',
        precipitationProbability: units.precipitation_probability ?? '%',
        rain: units.rain ?? 'mm',
        windSpeed: units.wind_speed_10m ?? 'km/h',
        humidity: units.relative_humidity_2m ?? '%',
      },
    };
  }

  private normalizeDaily(
    raw: OpenMeteoForecastResponse,
    latitude: number,
    longitude: number,
  ): DailyForecastData {
    const daily = raw.daily;
    const units = raw.daily_units ?? {};
    const dates = daily?.time ?? [];

    const items = dates.map((date, i) => {
      const code = daily?.weather_code?.[i] ?? 0;
      const codeInfo = mapWeatherCode(code);
      const uvMax = daily?.uv_index_max?.[i] ?? null;

      return {
        date,
        temperatureMax: daily?.temperature_2m_max?.[i] ?? 0,
        temperatureMin: daily?.temperature_2m_min?.[i] ?? 0,
        weatherCode: code,
        condition: codeInfo.condition,
        description: codeInfo.description,
        sunrise: daily?.sunrise?.[i] ?? '',
        sunset: daily?.sunset?.[i] ?? '',
        daylightDuration: daily?.daylight_duration?.[i] ?? null,
        uvIndexMax: uvMax,
        uvCategory: classifyUvIndex(uvMax),
        precipitationProbabilityMax:
          daily?.precipitation_probability_max?.[i] ?? null,
        precipitationSum: daily?.precipitation_sum?.[i] ?? null,
        rainSum: daily?.rain_sum?.[i] ?? null,
        windSpeedMax: daily?.wind_speed_10m_max?.[i] ?? null,
        windGustsMax: daily?.wind_gusts_10m_max?.[i] ?? null,
      };
    });

    return {
      coordinates: { latitude, longitude },
      timezone: raw.timezone ?? 'UTC',
      items,
      units: {
        temperature: units.temperature_2m_max ?? '°C',
        rain: units.rain_sum ?? 'mm',
        windSpeed: units.wind_speed_10m_max ?? 'km/h',
        precipitationProbability: units.precipitation_probability_max ?? '%',
      },
    };
  }

  private normalizeAdditionalMetrics(
    raw: OpenMeteoForecastResponse,
  ): AdditionalMetricsData {
    const hourly = raw.hourly;
    const units = raw.hourly_units ?? {};
    const idx = this.findCurrentHourIndex(raw);

    return {
      dewPoint: hourly?.dew_point_2m?.[idx] ?? null,
      soilTemperature: hourly?.soil_temperature_0cm?.[idx] ?? null,
      soilMoisture: hourly?.soil_moisture_0_to_1cm?.[idx] ?? null,
      evapotranspiration: hourly?.evapotranspiration?.[idx] ?? null,
      snowDepth: hourly?.snow_depth?.[idx] ?? null,
      units: {
        dewPoint: units.dew_point_2m ?? '°C',
        soilTemperature: units.soil_temperature_0cm ?? '°C',
        soilMoisture: units.soil_moisture_0_to_1cm ?? 'm³/m³',
        evapotranspiration: units.evapotranspiration ?? 'mm',
        snowDepth: units.snow_depth ?? 'm',
      },
    };
  }

  private handleExternalError(error: unknown): never {
    const provider = 'Open-Meteo Forecast';
    if (isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new ExternalApiException(
          provider,
          `${provider} request timed out.`,
          HttpStatus.GATEWAY_TIMEOUT,
        );
      }
      if (!error.response) {
        throw new ExternalApiException(
          provider,
          `Could not connect to ${provider}.`,
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      }
      throw new ExternalApiException(
        provider,
        `${provider} returned HTTP ${error.response.status}.`,
        HttpStatus.BAD_GATEWAY,
      );
    }

    throw new ExternalApiException(
      provider,
      `Unexpected error communicating with ${provider}.`,
      HttpStatus.BAD_GATEWAY,
    );
  }
}
