export interface AppEnvironment {
  PORT: number;
  CORS_ORIGIN: string;
  DISABLED_FEATURES: string;
  OPEN_METEO_FORECAST_URL: string;
  OPEN_METEO_GEOCODING_URL: string;
  OPEN_METEO_AIR_QUALITY_URL: string;
  NOMINATIM_REVERSE_URL: string;
  CACHE_TTL_MS: number;
  THROTTLE_TTL_MS: number;
  THROTTLE_LIMIT: number;
}

function parsePositiveInt(
  raw: unknown,
  fallback: number,
  name: string,
  min = 1,
  max = 86_400_000,
): number {
  if (raw === undefined || raw === null || raw === '') {
    return fallback;
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(
      `Invalid environment variable ${name}: expected integer between ${min} and ${max}, received ${JSON.stringify(raw)}.`,
    );
  }
  return value;
}

function parseHttpUrl(raw: unknown, fallback: string, name: string): string {
  const value =
    typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : fallback;

  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('Protocol must be http or https');
    }
    return value;
  } catch {
    throw new Error(
      `Invalid environment variable ${name}: expected valid HTTP(S) URL, received "${value}".`,
    );
  }
}

export function validateEnv(
  config: Record<string, unknown>,
): AppEnvironment {
  return {
    PORT: parsePositiveInt(config.PORT, 3000, 'PORT', 1, 65535),
    CORS_ORIGIN:
      typeof config.CORS_ORIGIN === 'string' && config.CORS_ORIGIN.trim()
        ? config.CORS_ORIGIN.trim()
        : 'http://localhost:5173,http://localhost:4173',
    DISABLED_FEATURES:
      typeof config.DISABLED_FEATURES === 'string'
        ? config.DISABLED_FEATURES.trim()
        : '',
    OPEN_METEO_FORECAST_URL: parseHttpUrl(
      config.OPEN_METEO_FORECAST_URL,
      'https://api.open-meteo.com/v1/forecast',
      'OPEN_METEO_FORECAST_URL',
    ),
    OPEN_METEO_GEOCODING_URL: parseHttpUrl(
      config.OPEN_METEO_GEOCODING_URL,
      'https://geocoding-api.open-meteo.com/v1/search',
      'OPEN_METEO_GEOCODING_URL',
    ),
    OPEN_METEO_AIR_QUALITY_URL: parseHttpUrl(
      config.OPEN_METEO_AIR_QUALITY_URL,
      'https://air-quality-api.open-meteo.com/v1/air-quality',
      'OPEN_METEO_AIR_QUALITY_URL',
    ),
    NOMINATIM_REVERSE_URL: parseHttpUrl(
      config.NOMINATIM_REVERSE_URL,
      'https://nominatim.openstreetmap.org/reverse',
      'NOMINATIM_REVERSE_URL',
    ),
    CACHE_TTL_MS: parsePositiveInt(
      config.CACHE_TTL_MS,
      300_000,
      'CACHE_TTL_MS',
      1_000,
      3_600_000,
    ),
    THROTTLE_TTL_MS: parsePositiveInt(
      config.THROTTLE_TTL_MS,
      60_000,
      'THROTTLE_TTL_MS',
      1_000,
      3_600_000,
    ),
    THROTTLE_LIMIT: parsePositiveInt(
      config.THROTTLE_LIMIT,
      60,
      'THROTTLE_LIMIT',
      1,
      10_000,
    ),
  };
}
