import {
  Droplet,
  Snowflake,
  Sprout,
  Thermometer,
  Waves,
} from 'lucide-react';
import { AdditionalMetricsData } from '../types/weather';
import { Card } from './Card';

interface AdditionalMetricsCardProps {
  metrics: AdditionalMetricsData;
}

export function AdditionalMetricsCard({ metrics }: AdditionalMetricsCardProps) {
  const items = [
    {
      label: 'Dew Point',
      value:
        metrics.dewPoint !== null
          ? `${metrics.dewPoint.toFixed(1)} ${metrics.units.dewPoint}`
          : 'N/A',
      hint: 'Condensation temperature at 2m',
      icon: <Droplet className="h-4 w-4 text-sky-500" />,
    },
    {
      label: 'Soil Temperature',
      value:
        metrics.soilTemperature !== null
          ? `${metrics.soilTemperature.toFixed(1)} ${metrics.units.soilTemperature}`
          : 'N/A',
      hint: 'Surface level (0 cm)',
      icon: <Thermometer className="h-4 w-4 text-amber-500" />,
    },
    {
      label: 'Soil Moisture',
      value:
        metrics.soilMoisture !== null
          ? `${(metrics.soilMoisture * 100).toFixed(1)}%`
          : 'N/A',
      hint:
        metrics.soilMoisture !== null
          ? `${metrics.soilMoisture.toFixed(3)} ${metrics.units.soilMoisture} (0–1 cm)`
          : 'Volumetric water content',
      icon: <Sprout className="h-4 w-4 text-emerald-500" />,
    },
    {
      label: 'Evapotranspiration',
      value:
        metrics.evapotranspiration !== null
          ? `${metrics.evapotranspiration.toFixed(2)} ${metrics.units.evapotranspiration}`
          : 'N/A',
      hint: 'Hourly surface moisture flux',
      icon: <Waves className="h-4 w-4 text-cyan-500" />,
    },
    {
      label: 'Snow Depth',
      value:
        metrics.snowDepth !== null
          ? `${(metrics.snowDepth * 100).toFixed(0)} cm`
          : 'N/A',
      hint:
        metrics.snowDepth !== null
          ? `${metrics.snowDepth.toFixed(2)} ${metrics.units.snowDepth} on ground`
          : 'Ground snow cover',
      icon: <Snowflake className="h-4 w-4 text-indigo-400" />,
    },
  ];

  return (
    <Card
      title="Additional Environmental Metrics"
      subtitle="Dew point, soil conditions, evapotranspiration, and snow depth"
      icon={<Sprout className="h-4 w-4" />}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              {item.icon}
              <span>{item.label}</span>
            </div>
            <p className="mt-2 text-xl font-bold text-slate-900 dark:text-white">
              {item.value}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {item.hint}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}
