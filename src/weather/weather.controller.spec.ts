import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import { WeatherController } from './weather.controller.js';
import { WeatherService } from './weather.service.js';

describe('WeatherController', () => {
  let controller: WeatherController;
  let weatherService: {
    getCurrentWeather: ReturnType<typeof vi.fn>;
    getHourlyForecast: ReturnType<typeof vi.fn>;
    getDailyForecast: ReturnType<typeof vi.fn>;
    getWeatherOverview: ReturnType<typeof vi.fn>;
    getWeatherByCity: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    weatherService = {
      getCurrentWeather: vi.fn().mockResolvedValue({ temperature: 20 }),
      getHourlyForecast: vi.fn().mockResolvedValue({ items: [] }),
      getDailyForecast: vi.fn().mockResolvedValue({ items: [] }),
      getWeatherOverview: vi.fn().mockResolvedValue({ timezone: 'UTC' }),
      getWeatherByCity: vi.fn().mockResolvedValue({ location: { name: 'London' } }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [WeatherController],
      providers: [
        { provide: WeatherService, useValue: weatherService },
        { provide: Reflector, useValue: { getAllAndOverride: vi.fn() } },
        { provide: ConfigService, useValue: { get: vi.fn().mockReturnValue('') } },
      ],
    }).compile();

    controller = module.get<WeatherController>(WeatherController);
  });

  it('delegates current, hourly, forecast, overview, and city routes to WeatherService', async () => {
    const coords = { latitude: 31.5497, longitude: 74.3436 };

    await controller.getCurrentWeather(coords);
    await controller.getHourlyForecast(coords);
    await controller.getDailyForecast(coords);
    await controller.getWeatherOverview(coords, {
      method: 'GET',
      path: '/weather/overview',
      ip: '127.0.0.1',
      userAgent: 'vitest',
      requestedAt: new Date().toISOString(),
    });
    await controller.getWeatherByCity({ city: 'London' });

    expect(weatherService.getCurrentWeather).toHaveBeenCalledWith(31.5497, 74.3436);
    expect(weatherService.getHourlyForecast).toHaveBeenCalledWith(31.5497, 74.3436);
    expect(weatherService.getDailyForecast).toHaveBeenCalledWith(31.5497, 74.3436);
    expect(weatherService.getWeatherOverview).toHaveBeenCalledWith(31.5497, 74.3436);
    expect(weatherService.getWeatherByCity).toHaveBeenCalledWith('London');
  });
});
