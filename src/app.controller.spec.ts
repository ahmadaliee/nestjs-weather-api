import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('returns API metadata and endpoint index on GET /', () => {
    const info = appController.getApiInfo({
      method: 'GET',
      path: '/',
      ip: '127.0.0.1',
      userAgent: 'vitest',
      requestedAt: new Date().toISOString(),
    });

    expect(info.status).toBe('ok');
    expect(info.docs).toBe('/api/docs');
    expect(info.endpoints.weatherOverview).toContain('/weather/overview');
  });

  it('returns ok status on GET /health', () => {
    const health = appController.getHealth();
    expect(health.status).toBe('ok');
    expect(typeof health.uptimeSeconds).toBe('number');
  });
});
