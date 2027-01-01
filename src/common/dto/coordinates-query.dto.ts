import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude, IsNumber } from 'class-validator';

export class CoordinatesQueryDto {
  @ApiProperty({
    description: 'Geographic latitude (-90 to 90)',
    example: 31.5497,
    minimum: -90,
    maximum: 90,
  })
  @Type(() => Number)
  @IsNumber({}, { message: 'latitude must be a valid number' })
  @IsLatitude({ message: 'latitude must be between -90 and 90' })
  latitude: number;

  @ApiProperty({
    description: 'Geographic longitude (-180 to 180)',
    example: 74.3436,
    minimum: -180,
    maximum: 180,
  })
  @Type(() => Number)
  @IsNumber({}, { message: 'longitude must be a valid number' })
  @IsLongitude({ message: 'longitude must be between -180 and 180' })
  longitude: number;
}
