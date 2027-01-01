import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class SearchCityDto {
  @ApiProperty({
    description: 'City name to search for',
    example: 'Lahore',
    minLength: 2,
    maxLength: 80,
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'city must be a string' })
  @IsNotEmpty({ message: 'city query parameter is required' })
  @MinLength(2, { message: 'city must be at least 2 characters long' })
  @MaxLength(80, { message: 'city must be at most 80 characters long' })
  city: string;

  @ApiPropertyOptional({
    description: 'Maximum number of matching cities to return (1-10)',
    example: 6,
    default: 6,
    minimum: 1,
    maximum: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit must be an integer' })
  @Min(1, { message: 'limit must be at least 1' })
  @Max(10, { message: 'limit must be at most 10' })
  limit?: number;
}
