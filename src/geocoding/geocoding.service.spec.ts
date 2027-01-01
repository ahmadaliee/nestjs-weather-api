import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { of, throwError } from 'rxjs';
import { ExternalApiException } from '../common/exceptions/external-api.exception.js';
import { GeocodingService } from './geocoding.service.js';

describe('GeocodingService', () => {
  let service: GeocodingService;
  let httpGet: ReturnType<typeof vi.fn>;
  let cacheGet: ReturnType<typeof vi.fn>;
  let cacheSet: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    httpGet = vi.fn();
    cacheGet = vi.fn().mockResolvedValue(undefined);
    cacheSet = vi.fn().mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GeocodingService,
        { provide: HttpService, useValue: { get: httpGet } },
        {
          provide: ConfigService,
          useValue: {
            get: vi.fn((_key: string, fallback: string) => fallback),
          },
        },
        {
          provide: CACHE_MANAGER,
          useValue: { get: cacheGet, set: cacheSet },
        },
      ],
    }).compile();

    service = module.get<GeocodingService>(GeocodingService);
  });

  it('normalizes city search results and caches them', async () => {
    httpGet.mockReturnValue(
      of({
        data: {
          results: [
            {
              id: 1172451,
              name: 'Lahore',
              admin1: 'Punjab',
              country: 'Pakistan',
              country_code: 'PK',
              latitude: 31.55801,
              longitude: 74.35071,
              timezone: 'Asia/Karachi',
              elevation: 217,
              population: 11126285,
            },
          ],
        },
      }),
    );

    const results = await service.searchCities('Lahore', 5);

    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({
      id: '1172451',
      name: 'Lahore',
      region: 'Punjab',
      country: 'Pakistan',
      countryCode: 'PK',
      latitude: 31.558,
      longitude: 74.3507,
    });
    expect(cacheSet).toHaveBeenCalledWith(
      'geocoding:search:lahore:5',
      results,
      600_000,
    );
  });

  it('returns cached search results without calling Open-Meteo', async () => {
    const cached = [
      {
        id: '1',
        name: 'Paris',
        region: 'Île-de-France',
        country: 'France',
        countryCode: 'FR',
        latitude: 48.8566,
        longitude: 2.3522,
        timezone: 'Europe/Paris',
        elevation: 35,
        population: 2138551,
      },
    ];
    cacheGet.mockResolvedValueOnce(cached);

    const results = await service.searchCities('Paris', 6);
    expect(results).toEqual(cached);
    expect(httpGet).not.toHaveBeenCalled();
  });

  it('reverse geocodes coordinates via Nominatim', async () => {
    httpGet.mockReturnValue(
      of({
        data: {
          place_id: 999,
          address: {
            city: 'Lahore',
            state: 'Punjab',
            country: 'Pakistan',
            country_code: 'pk',
          },
        },
      }),
    );

    const location = await service.reverseGeocode(31.5497, 74.3436);

    expect(location).toMatchObject({
      name: 'Lahore',
      region: 'Punjab',
      country: 'Pakistan',
      countryCode: 'PK',
      latitude: 31.5497,
      longitude: 74.3436,
    });
  });

  it('falls back to coordinate label if Nominatim fails', async () => {
    httpGet.mockReturnValue(throwError(() => new Error('Network down')));

    const location = await service.reverseGeocode(0, 0);

    expect(location.name).toBe('Current Location');
    expect(location.isFallback).toBe(true);
  });

  it('throws ExternalApiException when forward geocoding fails', async () => {
    httpGet.mockReturnValue(throwError(() => new Error('Timeout')));

    await expect(service.searchCities('Lahore')).rejects.toThrow(
      ExternalApiException,
    );
  });
});
