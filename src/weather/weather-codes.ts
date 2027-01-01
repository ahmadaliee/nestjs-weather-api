export interface WeatherCodeInfo {
  condition: string;
  description: string;
}

const WMO_CODES: Record<number, WeatherCodeInfo> = {
  0: { condition: 'Clear', description: 'Clear sky' },
  1: { condition: 'Mainly Clear', description: 'Mostly clear sky' },
  2: { condition: 'Partly Cloudy', description: 'Partly cloudy' },
  3: { condition: 'Overcast', description: 'Overcast clouds' },
  45: { condition: 'Fog', description: 'Foggy conditions' },
  48: { condition: 'Rime Fog', description: 'Depositing rime fog' },
  51: { condition: 'Light Drizzle', description: 'Light drizzle' },
  53: { condition: 'Drizzle', description: 'Moderate drizzle' },
  55: { condition: 'Dense Drizzle', description: 'Dense drizzle' },
  56: {
    condition: 'Freezing Drizzle',
    description: 'Light freezing drizzle',
  },
  57: {
    condition: 'Freezing Drizzle',
    description: 'Dense freezing drizzle',
  },
  61: { condition: 'Light Rain', description: 'Slight rain' },
  63: { condition: 'Rain', description: 'Moderate rain' },
  65: { condition: 'Heavy Rain', description: 'Heavy rain' },
  66: { condition: 'Freezing Rain', description: 'Light freezing rain' },
  67: { condition: 'Freezing Rain', description: 'Heavy freezing rain' },
  71: { condition: 'Light Snow', description: 'Slight snowfall' },
  73: { condition: 'Snow', description: 'Moderate snowfall' },
  75: { condition: 'Heavy Snow', description: 'Heavy snowfall' },
  77: { condition: 'Snow Grains', description: 'Snow grains' },
  80: { condition: 'Rain Showers', description: 'Slight rain showers' },
  81: { condition: 'Rain Showers', description: 'Moderate rain showers' },
  82: { condition: 'Heavy Showers', description: 'Violent rain showers' },
  85: { condition: 'Snow Showers', description: 'Slight snow showers' },
  86: { condition: 'Heavy Snow Showers', description: 'Heavy snow showers' },
  95: { condition: 'Thunderstorm', description: 'Thunderstorm' },
  96: {
    condition: 'Thunderstorm',
    description: 'Thunderstorm with slight hail',
  },
  99: {
    condition: 'Severe Thunderstorm',
    description: 'Thunderstorm with heavy hail',
  },
};

export function mapWeatherCode(code: number | null | undefined): WeatherCodeInfo {
  if (code === null || code === undefined) {
    return { condition: 'Unknown', description: 'Condition unavailable' };
  }

  return (
    WMO_CODES[code] ?? {
      condition: 'Unknown',
      description: `Weather code ${code}`,
    }
  );
}

export interface UvCategory {
  label: 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme';
  level: 'low' | 'moderate' | 'high' | 'very-high' | 'extreme';
}

export function classifyUvIndex(uv: number | null | undefined): UvCategory | null {
  if (uv === null || uv === undefined) {
    return null;
  }
  if (uv < 3) return { label: 'Low', level: 'low' };
  if (uv < 6) return { label: 'Moderate', level: 'moderate' };
  if (uv < 8) return { label: 'High', level: 'high' };
  if (uv < 11) return { label: 'Very High', level: 'very-high' };
  return { label: 'Extreme', level: 'extreme' };
}
