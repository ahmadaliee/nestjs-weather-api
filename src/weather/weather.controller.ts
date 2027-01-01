import { Controller, Get, Logger, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  ClientMeta,
  type RequestClientMeta,
} from '../common/decorators/client-meta.decorator.js';
import { FeatureGate } from '../common/decorators/feature-gate.decorator.js';
import { CoordinatesQueryDto } from '../common/dto/coordinates-query.dto.js';
import { FeatureGateGuard } from '../common/guards/feature-gate.guard.js';
import { NormalizeCoordinatesPipe } from '../common/pipes/normalize-coordinates.pipe.js';
import { WeatherQueryDto } from './dto/weather-query.dto.js';
import { WeatherService } from './weather.service.js';

@ApiTags('Weather')
@Controller('weather')
@UseGuards(FeatureGateGuard)
@FeatureGate('weather')
export class WeatherController {
  private readonly logger = new Logger(WeatherController.name);

  constructor(private readonly weatherService: WeatherService) {}

  @Get('current')
  @ApiOperation({ summary: 'Get current weather conditions for coordinates' })
  @ApiResponse({ status: 200, description: 'Current weather metrics returned' })
  @ApiResponse({ status: 400, description: 'Invalid latitude or longitude' })
  getCurrentWeather(
    @Query(NormalizeCoordinatesPipe) coords: CoordinatesQueryDto,
  ) {
    return this.weatherService.getCurrentWeather(
      coords.latitude,
      coords.longitude,
    );
  }

  @Get('hourly')
  @ApiOperation({ summary: 'Get next 24 hours forecast for coordinates' })
  @ApiResponse({ status: 200, description: '24-hour forecast returned' })
  @ApiResponse({ status: 400, description: 'Invalid latitude or longitude' })
  getHourlyForecast(
    @Query(NormalizeCoordinatesPipe) coords: CoordinatesQueryDto,
  ) {
    return this.weatherService.getHourlyForecast(
      coords.latitude,
      coords.longitude,
    );
  }

  @Get('forecast')
  @ApiOperation({ summary: 'Get 7-day daily weather forecast for coordinates' })
  @ApiResponse({ status: 200, description: '7-day forecast returned' })
  @ApiResponse({ status: 400, description: 'Invalid latitude or longitude' })
  getDailyForecast(
    @Query(NormalizeCoordinatesPipe) coords: CoordinatesQueryDto,
  ) {
    return this.weatherService.getDailyForecast(
      coords.latitude,
      coords.longitude,
    );
  }

  @Get('overview')
  @ApiOperation({
    summary:
      'Aggregated dashboard overview (current + 24h hourly + 7-day + UV/sun + additional metrics + air quality)',
  })
  @ApiResponse({ status: 200, description: 'Complete weather overview returned' })
  @ApiResponse({ status: 400, description: 'Invalid latitude or longitude' })
  @ApiResponse({ status: 502, description: 'External weather provider error' })
  getWeatherOverview(
    @Query(NormalizeCoordinatesPipe) coords: CoordinatesQueryDto,
    @ClientMeta() meta: RequestClientMeta,
  ) {
    this.logger.debug(
      `Overview requested for (${coords.latitude}, ${coords.longitude}) by ${meta.ip}`,
    );
    return this.weatherService.getWeatherOverview(
      coords.latitude,
      coords.longitude,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Quick current weather lookup by city name (legacy shortcut)',
  })
  @ApiResponse({ status: 200, description: 'Location and current weather returned' })
  @ApiResponse({ status: 404, description: 'City not found' })
  getWeatherByCity(@Query() query: WeatherQueryDto) {
    return this.weatherService.getWeatherByCity(query.city);
  }
}
