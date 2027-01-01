import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import {
  FEATURE_GATE_KEY,
  WeatherFeature,
} from '../decorators/feature-gate.decorator.js';

/**
 * Non-authentication demonstration guard.
 * Reads @FeatureGate(...) metadata via Reflector and checks whether
 * the requested feature is disabled via DISABLED_FEATURES in .env.
 */
@Injectable()
export class FeatureGateGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const feature = this.reflector.getAllAndOverride<WeatherFeature>(
      FEATURE_GATE_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!feature) {
      return true;
    }

    const disabledRaw = this.configService.get<string>('DISABLED_FEATURES', '');
    const disabledFeatures = disabledRaw
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    if (disabledFeatures.includes(feature)) {
      throw new ServiceUnavailableException(
        `The "${feature}" service is currently disabled by server configuration.`,
      );
    }

    return true;
  }
}
