import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { WeatherService } from './weather.service.js';
import { WeatherQueryDto } from './dto/weather-query.dto.js';
import { ApiKeyGuard } from '../common/guards/api-key.guard.js';

@Controller('weather')
@UseGuards(ApiKeyGuard)
export class WeatherController {
  constructor(
    private readonly weatherService: WeatherService,
  ) {}

  @Get()
  getWeather(@Query() query: WeatherQueryDto) {
    return this.weatherService.getWeather(query.city);
  }
}