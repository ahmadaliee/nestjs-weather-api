import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { AirQualityModule } from '../air-quality/air-quality.module.js';
import { GeocodingModule } from '../geocoding/geocoding.module.js';
import { WeatherController } from './weather.controller.js';
import { WeatherService } from './weather.service.js';

@Module({
  imports: [
    HttpModule.register({ timeout: 10000 }),
    GeocodingModule,
    AirQualityModule,
  ],
  controllers: [WeatherController],
  providers: [WeatherService],
  exports: [WeatherService],
})
export class WeatherModule {}
