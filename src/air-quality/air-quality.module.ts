import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { AirQualityController } from './air-quality.controller.js';
import { AirQualityService } from './air-quality.service.js';

@Module({
  imports: [HttpModule.register({ timeout: 10000 })],
  controllers: [AirQualityController],
  providers: [AirQualityService],
  exports: [AirQualityService],
})
export class AirQualityModule {}
