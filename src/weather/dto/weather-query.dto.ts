import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class WeatherQueryDto {
  @ApiProperty({
    description: 'City name for quick current-weather lookup',
    example: 'London',
    minLength: 2,
    maxLength: 80,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(80)
  city: string;
}
