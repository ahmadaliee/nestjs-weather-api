import {
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { CoordinatesQueryDto } from '../dto/coordinates-query.dto.js';

export interface NormalizedCoordinates {
  latitude: number;
  longitude: number;
}

/**
 * Custom pipe that verifies numeric coordinate bounds and rounds
 * latitude/longitude to 4 decimal places (~11m accuracy) so upstream
 * requests and future cache keys stay consistent.
 */
@Injectable()
export class NormalizeCoordinatesPipe
  implements PipeTransform<CoordinatesQueryDto, NormalizedCoordinates>
{
  transform(value: CoordinatesQueryDto): NormalizedCoordinates {
    const latitude = Number(value?.latitude);
    const longitude = Number(value?.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      throw new BadRequestException(
        'Coordinates must be valid numbers: latitude [-90, 90], longitude [-180, 180].',
      );
    }

    return {
      latitude: Number(latitude.toFixed(4)),
      longitude: Number(longitude.toFixed(4)),
    };
  }
}
