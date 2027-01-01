import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import { GeocodingController } from './geocoding.controller.js';
import { GeocodingService } from './geocoding.service.js';

describe('GeocodingController', () => {
  let controller: GeocodingController;
  let geocodingService: {
    searchCities: ReturnType<typeof vi.fn>;
    reverseGeocode: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    geocodingService = {
      searchCities: vi.fn().mockResolvedValue([]),
      reverseGeocode: vi.fn().mockResolvedValue({ name: 'Lahore' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GeocodingController],
      providers: [
        { provide: GeocodingService, useValue: geocodingService },
        { provide: Reflector, useValue: { getAllAndOverride: vi.fn() } },
        { provide: ConfigService, useValue: { get: vi.fn().mockReturnValue('') } },
      ],
    }).compile();

    controller = module.get<GeocodingController>(GeocodingController);
  });

  it('delegates searchCities with default limit', async () => {
    await controller.searchCities({ city: 'Lahore' });
    expect(geocodingService.searchCities).toHaveBeenCalledWith('Lahore', 6);
  });

  it('delegates reverseGeocode with normalized coordinates', async () => {
    await controller.reverseGeocode({ latitude: 31.5497, longitude: 74.3436 });
    expect(geocodingService.reverseGeocode).toHaveBeenCalledWith(
      31.5497,
      74.3436,
    );
  });
});
