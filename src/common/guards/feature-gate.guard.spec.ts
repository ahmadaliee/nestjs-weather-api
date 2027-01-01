import {
  ExecutionContext,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { FeatureGateGuard } from './feature-gate.guard.js';

function createMockContext(): ExecutionContext {
  return {
    getHandler: () => (() => undefined),
    getClass: () => class DummyController {},
  } as unknown as ExecutionContext;
}

describe('FeatureGateGuard', () => {
  it('allows requests when no @FeatureGate metadata is set', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(undefined),
    } as unknown as Reflector;
    const configService = {
      get: vi.fn().mockReturnValue('weather'),
    } as unknown as ConfigService;

    const guard = new FeatureGateGuard(reflector, configService);
    expect(guard.canActivate(createMockContext())).toBe(true);
  });

  it('allows requests when feature is enabled', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue('weather'),
    } as unknown as Reflector;
    const configService = {
      get: vi.fn().mockReturnValue('air-quality'),
    } as unknown as ConfigService;

    const guard = new FeatureGateGuard(reflector, configService);
    expect(guard.canActivate(createMockContext())).toBe(true);
  });

  it('throws ServiceUnavailableException when feature is disabled in config', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue('air-quality'),
    } as unknown as Reflector;
    const configService = {
      get: vi.fn().mockReturnValue('geocoding, air-quality'),
    } as unknown as ConfigService;

    const guard = new FeatureGateGuard(reflector, configService);
    expect(() => guard.canActivate(createMockContext())).toThrow(
      ServiceUnavailableException,
    );
  });
});
