import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  NotFoundException,
} from '@nestjs/common';

import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WeatherService implements OnModuleInit, OnModuleDestroy {

  constructor(private readonly httpService: HttpService) {}

  onModuleInit() {
    console.log('WeatherService initialized successfully');
  }

  onModuleDestroy() {
    console.log('WeatherService shutting down');
  }

  async getWeather(city: string) {
    const geoResponse = await firstValueFrom(
      this.httpService.get(
        'https://geocoding-api.open-meteo.com/v1/search',
        {
          params: {
            name: city,
            count: 1,
            language: 'en',
            format: 'json',
          },
        },
      ),
    );

    const location = geoResponse.data.results?.[0];

    if (!location) {
      throw new NotFoundException(`City "${city}" not found`);
    }

    const weatherResponse = await firstValueFrom(
      this.httpService.get(
        'https://api.open-meteo.com/v1/forecast',
        {
          params: {
            latitude: location.latitude,
            longitude: location.longitude,
            current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
            timezone: 'auto',
          },
        },
      ),
    );

    return {
      city: location.name,
      country: location.country,
      coordinates: {
        latitude: location.latitude,
        longitude: location.longitude,
      },
      current: weatherResponse.data.current,
      units: weatherResponse.data.current_units,
    };
  }
}