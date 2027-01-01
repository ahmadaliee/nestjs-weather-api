import { Controller, Get, Logger } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  ClientMeta,
  type RequestClientMeta,
} from './common/decorators/client-meta.decorator.js';
import { AppService } from './app.service.js';

@ApiTags('System')
@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'API overview and available endpoints' })
  @ApiResponse({ status: 200, description: 'Returns API metadata and endpoint index' })
  getApiInfo(@ClientMeta() meta: RequestClientMeta) {
    this.logger.debug(`API index requested from ${meta.ip}`);
    return this.appService.getApiInfo();
  }

  @Get('health')
  @ApiOperation({ summary: 'Service health check' })
  @ApiResponse({ status: 200, description: 'API is healthy and running' })
  getHealth() {
    return this.appService.getHealth();
  }
}
