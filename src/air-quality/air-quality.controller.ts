import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { FeatureGate } from '../common/decorators/feature-gate.decorator.js';
import { CoordinatesQueryDto } from '../common/dto/coordinates-query.dto.js';
import { FeatureGateGuard } from '../common/guards/feature-gate.guard.js';
import { NormalizeCoordinatesPipe } from '../common/pipes/normalize-coordinates.pipe.js';
import { AirQualityService } from './air-quality.service.js';

@ApiTags('Air Quality')
@Controller('air-quality')
@UseGuards(FeatureGateGuard)
@FeatureGate('air-quality')
export class AirQualityController {
  constructor(private readonly airQualityService: AirQualityService) {}

  @Get()
  @ApiOperation({ summary: 'Get current air quality index and pollutant levels' })
  @ApiResponse({ status: 200, description: 'Air quality metrics returned' })
  @ApiResponse({ status: 400, description: 'Invalid latitude or longitude' })
  @ApiResponse({ status: 502, description: 'External air quality provider error' })
  getAirQuality(@Query(NormalizeCoordinatesPipe) coords: CoordinatesQueryDto) {
    return this.airQualityService.getAirQuality(
      coords.latitude,
      coords.longitude,
    );
  }
}
