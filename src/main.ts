import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { TransformInterceptor } from './common/interceptors/transform.interceptor.js';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const corsRaw = configService.get<string>(
    'CORS_ORIGIN',
    'http://localhost:5173,http://localhost:4173',
  );
  const corsOrigins = corsRaw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: corsOrigins,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());
  app.enableShutdownHooks();

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Atmosphere Weather API')
    .setDescription(
      'Modular NestJS weather backend powered by Open-Meteo (Forecast, Geocoding, Air Quality) and OpenStreetMap Nominatim.',
    )
    .setVersion('1.0.0')
    .addTag('System', 'API metadata and health check')
    .addTag('Geocoding', 'Forward city search and GPS reverse geocoding')
    .addTag('Weather', 'Current conditions, 24h hourly, 7-day forecast, and overview')
    .addTag('Air Quality', 'European/US AQI and pollutant concentrations')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);
  logger.log(`Weather API running at http://localhost:${port}`);
  logger.log(`Swagger docs available at http://localhost:${port}/api/docs`);
}

await bootstrap();
