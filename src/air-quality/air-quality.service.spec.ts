import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { of, throwError } from 'rxjs';
import { ExternalApiException } from '../common/exceptions/external-api.exception.js';
import { AirQualityService } from './air-quality.service.js';

describe('AirQualityService', () => {
  let service: AirQualityService;
  let httpGet: ReturnType<typeof vi.fn>;
  let cacheGet: ReturnType<typeof vi.fn>;
  let cacheSet: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    httpGet = vi.fn();
    cacheGet = vi.fn().mockResolvedValue(undefined);
    cacheSet = vi.fn().mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AirQualityService,
        { provide: HttpService, useValue: { get: httpGet } },
        {
          provide: ConfigService,
          useValue: {
            get: vi.fn((_key: string, fallback: unknown) => fallback),
          },
        },
        {
          provide: CACHE_MANAGER,
          useValue: { get: cacheGet, set: cacheSet },
        },
      ],
    }).compile();

    service = module.get<AirQualityService>(AirQualityService);
  });

  it('normalizes air quality metrics and computes EU/US categories', async () => {
    httpGet.mockReturnValue(
      of({
        data: {
          latitude: 31.55,
          longitude: 74.34,
          timezone: 'Asia/Karachi',
          current: {
            time: '2027-01-01T17:00',
            european_aqi: 72,
            us_aqi: 145,
            pm2_5: 55.2,
            pm10: 88.4,
            carbon_monoxide: 620,
            nitrogen_dioxide: 42.1,
            ozone: 31.5,
          },
          current_units: {
            pm2_5: 'μg/m³',
            pm10: 'μg/m³',
            carbon_monoxide: 'μg/m³',
            nitrogen_dioxide: 'μg/m³',
            ozone: 'μg/m³',
          },
        },
      }),
    );

    const data = await service.getAirQuality(31.5497, 74.3436);

    expect(data.europeanAqi).toBe(72);
    expect(data.europeanCategory?.label).toBe('Poor');
    expect(data.usAqi).toBe(145);
    expect(data.usCategory?.label).toBe('Poor (Sensitive)');
    expect(data.pollutants.pm2_5).toBe(55.2);
    expect(cacheSet).toHaveBeenCalledWith(
      'air-quality:31.5497:74.3436',
      data,
      300_000,
    );
  });

  it('returns cached air quality data on cache hit', async () => {
    const cached = { europeanAqi: 18, usAqi: 30 };
    cacheGet.mockResolvedValueOnce(cached);

    const result = await service.getAirQuality(51.5085, -0.1257);
    expect(result).toEqual(cached);
    expect(httpGet).not.toHaveBeenCalled();
  });

  it('throws ExternalApiException on upstream failure', async () => {
    httpGet.mockReturnValue(throwError(() => new Error('Network error')));

    await expect(service.getAirQuality(31.5497, 74.3436)).rejects.toThrow(
      ExternalApiException,
    );
  });
});
