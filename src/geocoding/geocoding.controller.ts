import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { FeatureGate } from '../common/decorators/feature-gate.decorator.js';
import { CoordinatesQueryDto } from '../common/dto/coordinates-query.dto.js';
import { FeatureGateGuard } from '../common/guards/feature-gate.guard.js';
import { NormalizeCoordinatesPipe } from '../common/pipes/normalize-coordinates.pipe.js';
import { SearchCityDto } from './dto/search-city.dto.js';
import { GeocodingService } from './geocoding.service.js';

@ApiTags('Geocoding')
@Controller('geocoding')
@UseGuards(FeatureGateGuard)
@FeatureGate('geocoding')
export class GeocodingController {
  constructor(private readonly geocodingService: GeocodingService) {}

  @Get('search')
  @ApiOperation({ summary: 'Search cities by name (autocomplete)' })
  @ApiResponse({ status: 200, description: 'Matching city locations returned' })
  @ApiResponse({ status: 400, description: 'Invalid city query or limit' })
  searchCities(@Query() query: SearchCityDto) {
    return this.geocodingService.searchCities(query.city, query.limit ?? 6);
  }

  @Get('reverse')
  @ApiOperation({ summary: 'Reverse geocode GPS coordinates into city/region/country' })
  @ApiResponse({ status: 200, description: 'Readable location returned for coordinates' })
  @ApiResponse({ status: 400, description: 'Invalid latitude or longitude' })
  reverseGeocode(
    @Query(NormalizeCoordinatesPipe) coords: CoordinatesQueryDto,
  ) {
    return this.geocodingService.reverseGeocode(
      coords.latitude,
      coords.longitude,
    );
  }
}
