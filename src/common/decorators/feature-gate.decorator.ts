import { SetMetadata } from '@nestjs/common';

export const FEATURE_GATE_KEY = 'feature_gate';

export type WeatherFeature = 'geocoding' | 'weather' | 'air-quality';

export const FeatureGate = (feature: WeatherFeature) =>
  SetMetadata(FEATURE_GATE_KEY, feature);
