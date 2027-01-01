import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { isAxiosError } from 'axios';
import type { Cache } from 'cache-manager';
import { firstValueFrom } from 'rxjs';
import { ExternalApiException } from '../common/exceptions/external-api.exception.js';
import {
  LocationResult,
  NominatimReverseResponse,
  OpenMeteoGeocodingResponse,
} from './geocoding.types.js';

const SEARCH_CACHE_TTL_MS = 600_000; // 10 minutes
const REVERSE_CACHE_TTL_MS = 3_600_000; // 1 hour

@Injectable()
export class GeocodingService {
  private readonly logger = new Logger(GeocodingService.name);
  private readonly geocodingUrl: string;
  private readonly reverseGeocodingUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {
    this.geocodingUrl = this.configService.get<string>(
      'OPEN_METEO_GEOCODING_URL',
      'https://geocoding-api.open-meteo.com/v1/search',
    );
    this.reverseGeocodingUrl = this.configService.get<string>(
      'NOMINATIM_REVERSE_URL',
      'https://nominatim.openstreetmap.org/reverse',
    );
  }

  async searchCities(city: string, limit = 6): Promise<LocationResult[]> {
    const cacheKey = `geocoding:search:${city.toLowerCase()}:${limit}`;
    const cached = await this.cacheManager.get<LocationResult[]>(cacheKey);
    if (cached) {
      this.logger.debug(`Cache hit: ${cacheKey}`);
      return cached;
    }

    try {
      const response = await firstValueFrom(
        this.httpService.get<OpenMeteoGeocodingResponse>(this.geocodingUrl, {
          params: {
            name: city,
            count: limit,
            language: 'en',
            format: 'json',
          },
        }),
      );

      const results = response.data.results ?? [];

      const normalized = results.map((item) => ({
        id: String(item.id),
        name: item.name,
        region: item.admin1 ?? item.admin2 ?? '',
        country: item.country ?? '',
        countryCode: item.country_code ?? '',
        latitude: Number(item.latitude.toFixed(4)),
        longitude: Number(item.longitude.toFixed(4)),
        timezone: item.timezone ?? null,
        elevation: item.elevation ?? null,
        population: item.population ?? null,
      }));

      await this.cacheManager.set(cacheKey, normalized, SEARCH_CACHE_TTL_MS);
      return normalized;
    } catch (error) {
      this.handleExternalError('Open-Meteo Geocoding', error);
    }
  }

  async reverseGeocode(
    latitude: number,
    longitude: number,
  ): Promise<LocationResult> {
    const cacheKey = `geocoding:reverse:${latitude}:${longitude}`;
    const cached = await this.cacheManager.get<LocationResult>(cacheKey);
    if (cached) {
      this.logger.debug(`Cache hit: ${cacheKey}`);
      return cached;
    }

    try {
      const response = await firstValueFrom(
        this.httpService.get<NominatimReverseResponse>(
          this.reverseGeocodingUrl,
          {
            params: {
              format: 'jsonv2',
              lat: latitude,
              lon: longitude,
              zoom: 14,
              'accept-language': 'en',
            },
            headers: {
              'User-Agent':
                'AdvancedWeatherDashboard/1.0 (NestJS Weather Client)',
            },
          },
        ),
      );

      const data = response.data;
      if (data.error || !data.address) {
        return this.buildCoordinateFallback(latitude, longitude);
      }

      const addr = data.address;
      const name =
        addr.city ??
        addr.town ??
        addr.village ??
        addr.municipality ??
        addr.hamlet ??
        addr.suburb ??
        addr.county ??
        addr.state ??
        'Current Location';

      const region = addr.state ?? addr.region ?? addr.county ?? '';
      const country = addr.country ?? '';

      const resolved: LocationResult = {
        id: data.place_id
          ? `nominatim-${data.place_id}`
          : `coords-${latitude}-${longitude}`,
        name,
        region: region === name ? '' : region,
        country,
        countryCode: addr.country_code ? addr.country_code.toUpperCase() : '',
        latitude,
        longitude,
        timezone: null,
        elevation: null,
        population: null,
      };

      await this.cacheManager.set(cacheKey, resolved, REVERSE_CACHE_TTL_MS);
      return resolved;
    } catch (error) {
      this.logger.warn(
        `Reverse geocoding failed for (${latitude}, ${longitude}); falling back to coordinate label: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      return this.buildCoordinateFallback(latitude, longitude);
    }
  }

  private buildCoordinateFallback(
    latitude: number,
    longitude: number,
  ): LocationResult {
    return {
      id: `coords-${latitude}-${longitude}`,
      name: 'Current Location',
      region: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
      country: '',
      countryCode: '',
      latitude,
      longitude,
      timezone: null,
      elevation: null,
      population: null,
      isFallback: true,
    };
  }

  private handleExternalError(provider: string, error: unknown): never {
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
