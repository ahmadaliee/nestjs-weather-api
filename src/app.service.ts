import { Injectable } from '@nestjs/common';

export interface ApiInfoResponse {
  name: string;
  status: 'ok';
  version: string;
  docs: string;
  endpoints: {
    geocodingSearch: string;
    geocodingReverse: string;
    currentWeather: string;
    hourlyForecast: string;
    dailyForecast: string;
    weatherOverview: string;
    airQuality: string;
    health: string;
  };
}

@Injectable()
export class AppService {
  getApiInfo(): ApiInfoResponse {
    return {
      name: 'Atmosphere Weather API',
      status: 'ok',
      version: '1.0.0',
      docs: '/api/docs',
      endpoints: {
        geocodingSearch: '/geocoding/search?city=Lahore',
        geocodingReverse:
          '/geocoding/reverse?latitude=31.5497&longitude=74.3436',
        currentWeather:
          '/weather/current?latitude=31.5497&longitude=74.3436',
        hourlyForecast:
          '/weather/hourly?latitude=31.5497&longitude=74.3436',
        dailyForecast:
          '/weather/forecast?latitude=31.5497&longitude=74.3436',
        weatherOverview:
          '/weather/overview?latitude=31.5497&longitude=74.3436',
        airQuality: '/air-quality?latitude=31.5497&longitude=74.3436',
        health: '/health',
      },
    };
  }

  getHealth() {
    return {
      status: 'ok',
      uptimeSeconds: Math.round(process.uptime()),
    };
  }
}
