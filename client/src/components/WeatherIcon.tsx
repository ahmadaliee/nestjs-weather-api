import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import { getWeatherVisual } from '../utils/weatherCodes';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
}

export function WeatherIcon({
  code,
  isDay = true,
  className = 'h-6 w-6',
}: WeatherIconProps) {
  const { icon } = getWeatherVisual(code, isDay);

  switch (icon) {
    case 'sun':
      return <Sun className={`text-amber-400 ${className}`} aria-hidden="true" />;
    case 'moon':
      return <Moon className={`text-indigo-300 ${className}`} aria-hidden="true" />;
    case 'partly-cloudy-day':
      return <CloudSun className={`text-amber-400 ${className}`} aria-hidden="true" />;
    case 'partly-cloudy-night':
      return <CloudMoon className={`text-indigo-300 ${className}`} aria-hidden="true" />;
    case 'cloudy':
      return <Cloud className={`text-slate-400 ${className}`} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={`text-slate-400 ${className}`} aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle className={`text-sky-400 ${className}`} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={`text-blue-500 ${className}`} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow className={`text-sky-300 ${className}`} aria-hidden="true" />;
    case 'thunder':
      return <CloudLightning className={`text-amber-400 ${className}`} aria-hidden="true" />;
  }
}
