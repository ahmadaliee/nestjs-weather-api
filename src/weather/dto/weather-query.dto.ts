import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class WeatherQueryDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(80)
  city: string;
}