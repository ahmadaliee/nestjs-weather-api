import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { GeocodingController } from './geocoding.controller.js';
import { GeocodingService } from './geocoding.service.js';

@Module({
  imports: [HttpModule.register({ timeout: 10000 })],
  controllers: [GeocodingController],
  providers: [GeocodingService],
  exports: [GeocodingService],
})
export class GeocodingModule {}
