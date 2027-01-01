export type WeatherIconKind =
  | 'sun'
  | 'moon'
  | 'partly-cloudy-day'
  | 'partly-cloudy-night'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunder';

export interface WeatherVisual {
  label: string;
  description: string;
  icon: WeatherIconKind;
  heroGradient: string;
}

const CODE_DESCRIPTIONS: Record<number, { label: string; description: string }> = {
  0: { label: 'Clear', description: 'Clear sky' },
  1: { label: 'Mainly Clear', description: 'Mostly clear sky' },
  2: { label: 'Partly Cloudy', description: 'Partly cloudy' },
  3: { label: 'Overcast', description: 'Overcast clouds' },
  45: { label: 'Fog', description: 'Foggy conditions' },
  48: { label: 'Rime Fog', description: 'Depositing rime fog' },
  51: { label: 'Light Drizzle', description: 'Light drizzle' },
  53: { label: 'Drizzle', description: 'Moderate drizzle' },
  55: { label: 'Dense Drizzle', description: 'Dense drizzle' },
  56: { label: 'Freezing Drizzle', description: 'Light freezing drizzle' },
  57: { label: 'Freezing Drizzle', description: 'Dense freezing drizzle' },
  61: { label: 'Light Rain', description: 'Slight rain' },
  63: { label: 'Rain', description: 'Moderate rain' },
  65: { label: 'Heavy Rain', description: 'Heavy rain' },
  66: { label: 'Freezing Rain', description: 'Light freezing rain' },
  67: { label: 'Freezing Rain', description: 'Heavy freezing rain' },
  71: { label: 'Light Snow', description: 'Slight snowfall' },
  73: { label: 'Snow', description: 'Moderate snowfall' },
  75: { label: 'Heavy Snow', description: 'Heavy snowfall' },
  77: { label: 'Snow Grains', description: 'Snow grains' },
  80: { label: 'Rain Showers', description: 'Slight rain showers' },
  81: { label: 'Rain Showers', description: 'Moderate rain showers' },
  82: { label: 'Heavy Showers', description: 'Violent rain showers' },
  85: { label: 'Snow Showers', description: 'Slight snow showers' },
  86: { label: 'Heavy Snow', description: 'Heavy snow showers' },
  95: { label: 'Thunderstorm', description: 'Thunderstorm' },
  96: { label: 'Thunderstorm', description: 'Thunderstorm with slight hail' },
  99: { label: 'Severe Storm', description: 'Thunderstorm with heavy hail' },
};

export function getWeatherVisual(code: number, isDay = true): WeatherVisual {
  const info = CODE_DESCRIPTIONS[code] ?? {
    label: 'Weather',
    description: `Weather code ${code}`,
  };

  if (code === 0) {
    return {
      ...info,
      icon: isDay ? 'sun' : 'moon',
      heroGradient: isDay
        ? 'from-sky-500 via-blue-600 to-indigo-700'
        : 'from-slate-900 via-indigo-950 to-slate-900',
    };
  }

  if (code === 1 || code === 2) {
    return {
      ...info,
      icon: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night',
      heroGradient: isDay
        ? 'from-sky-500 via-blue-500 to-slate-700'
        : 'from-slate-800 via-slate-900 to-indigo-950',
    };
  }

  if (code === 3) {
    return {
      ...info,
      icon: 'cloudy',
      heroGradient: isDay
        ? 'from-slate-500 via-slate-600 to-slate-800'
        : 'from-slate-800 via-slate-900 to-zinc-950',
    };
  }

  if (code === 45 || code === 48) {
    return {
      ...info,
      icon: 'fog',
      heroGradient: 'from-slate-500 via-zinc-600 to-slate-700',
    };
  }

  if (code >= 51 && code <= 57) {
    return {
      ...info,
      icon: 'drizzle',
      heroGradient: 'from-cyan-600 via-sky-700 to-slate-800',
    };
  }

  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      ...info,
      icon: 'rain',
      heroGradient: 'from-blue-700 via-indigo-800 to-slate-900',
    };
  }

  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      ...info,
      icon: 'snow',
      heroGradient: 'from-sky-400 via-blue-500 to-indigo-600',
    };
  }

  if (code >= 95) {
    return {
      ...info,
      icon: 'thunder',
      heroGradient: 'from-indigo-900 via-slate-900 to-purple-950',
    };
  }

  return {
    ...info,
    icon: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night',
    heroGradient: 'from-sky-600 via-blue-700 to-indigo-800',
  };
}
