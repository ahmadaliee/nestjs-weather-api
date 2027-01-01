import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { isAxiosError } from 'axios';
import type { Cache } from 'cache-manager';
import { firstValueFrom } from 'rxjs';
import { ExternalApiException } from '../common/exceptions/external-api.exception.js';
import {
  AirQualityData,
  AqiCategory,
  OpenMeteoAirQualityResponse,
} from './air-quality.types.js';

@Injectable()
export class AirQualityService {
  private readonly logger = new Logger(AirQualityService.name);
  private readonly airQualityUrl: string;
  private readonly cacheTtlMs: number;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {
    this.airQualityUrl = this.configService.get<string>(
      'OPEN_METEO_AIR_QUALITY_URL',
      'https://air-quality-api.open-meteo.com/v1/air-quality',
    );
    this.cacheTtlMs = this.configService.get<number>('CACHE_TTL_MS', 300_000);
  }

  async getAirQuality(
    latitude: number,
    longitude: number,
  ): Promise<AirQualityData> {
    const cacheKey = `air-quality:${latitude}:${longitude}`;
    const cached = await this.cacheManager.get<AirQualityData>(cacheKey);
    if (cached) {
      this.logger.debug(`Cache hit: ${cacheKey}`);
      return cached;
    }

    try {
      const response = await firstValueFrom(
        this.httpService.get<OpenMeteoAirQualityResponse>(this.airQualityUrl, {
          params: {
            latitude,
            longitude,
            current:
              'european_aqi,us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,ozone',
            timezone: 'auto',
          },
        }),
      );

      const data = response.data;
      const current = data.current;
      const units = data.current_units;

      const europeanAqi = current?.european_aqi ?? null;
      const usAqi = current?.us_aqi ?? null;

      const normalized: AirQualityData = {
        coordinates: {
          latitude,
          longitude,
        },
        timezone: data.timezone ?? 'UTC',
        time: current?.time ?? new Date().toISOString(),
        europeanAqi,
        europeanCategory:
          europeanAqi !== null ? this.classifyEuropeanAqi(europeanAqi) : null,
        usAqi,
        usCategory: usAqi !== null ? this.classifyUsAqi(usAqi) : null,
        pollutants: {
          pm2_5: current?.pm2_5 ?? null,
          pm10: current?.pm10 ?? null,
          carbonMonoxide: current?.carbon_monoxide ?? null,
          nitrogenDioxide: current?.nitrogen_dioxide ?? null,
          ozone: current?.ozone ?? null,
        },
        units: {
          pm2_5: units?.pm2_5 ?? 'μg/m³',
          pm10: units?.pm10 ?? 'μg/m³',
          carbonMonoxide: units?.carbon_monoxide ?? 'μg/m³',
          nitrogenDioxide: units?.nitrogen_dioxide ?? 'μg/m³',
          ozone: units?.ozone ?? 'μg/m³',
        },
      };

      await this.cacheManager.set(cacheKey, normalized, this.cacheTtlMs);
      return normalized;
    } catch (error) {
      this.handleExternalError(error);
    }
  }

  private classifyEuropeanAqi(aqi: number): AqiCategory {
    if (aqi <= 20) return { label: 'Good', level: 'good' };
    if (aqi <= 40) return { label: 'Fair', level: 'fair' };
    if (aqi <= 60) return { label: 'Moderate', level: 'moderate' };
    if (aqi <= 80) return { label: 'Poor', level: 'poor' };
    if (aqi <= 100) return { label: 'Very Poor', level: 'very-poor' };
    return { label: 'Extremely Poor', level: 'hazardous' };
  }

  private classifyUsAqi(aqi: number): AqiCategory {
    if (aqi <= 50) return { label: 'Good', level: 'good' };
    if (aqi <= 100) return { label: 'Moderate', level: 'moderate' };
    if (aqi <= 150) return { label: 'Poor (Sensitive)', level: 'poor' };
    if (aqi <= 200) return { label: 'Unhealthy', level: 'very-poor' };
    if (aqi <= 300) return { label: 'Very Poor', level: 'very-poor' };
    return { label: 'Hazardous', level: 'hazardous' };
  }

  private handleExternalError(error: unknown): never {
    const provider = 'Open-Meteo Air Quality';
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
