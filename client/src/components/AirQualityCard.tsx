import { Wind } from 'lucide-react';
import { AirQualityData } from '../types/weather';
import { getAqiBadgeClasses, getAqiBarColor } from '../utils/formatters';
import { Card } from './Card';

interface AirQualityCardProps {
  airQuality: AirQualityData | null;
}

interface PollutantRow {
  label: string;
  formula: string;
  value: number | null;
  unit: string;
  scaleMax: number;
}

export function AirQualityCard({ airQuality }: AirQualityCardProps) {
  if (!airQuality) {
    return (
      <Card
        title="Air Quality"
        subtitle="Open-Meteo Air Quality Index"
        icon={<Wind className="h-4 w-4" />}
      >
        <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-800/40 dark:text-slate-400">
          Air quality data is temporarily unavailable for this location.
        </p>
      </Card>
    );
  }

  const euAqi = airQuality.europeanAqi;
  const usAqi = airQuality.usAqi;
  const euPercent =
    euAqi !== null ? Math.min(Math.max((euAqi / 120) * 100, 4), 100) : 0;

  const pollutants: PollutantRow[] = [
    {
      label: 'Fine Particles',
      formula: 'PM2.5',
      value: airQuality.pollutants.pm2_5,
      unit: airQuality.units.pm2_5,
      scaleMax: 75,
    },
    {
      label: 'Coarse Particles',
      formula: 'PM10',
      value: airQuality.pollutants.pm10,
      unit: airQuality.units.pm10,
      scaleMax: 150,
    },
    {
      label: 'Ozone',
      formula: 'O₃',
      value: airQuality.pollutants.ozone,
      unit: airQuality.units.ozone,
      scaleMax: 180,
    },
    {
      label: 'Nitrogen Dioxide',
      formula: 'NO₂',
      value: airQuality.pollutants.nitrogenDioxide,
      unit: airQuality.units.nitrogenDioxide,
      scaleMax: 120,
    },
    {
      label: 'Carbon Monoxide',
      formula: 'CO',
      value: airQuality.pollutants.carbonMonoxide,
      unit: airQuality.units.carbonMonoxide,
      scaleMax: 2000,
    },
  ];

  return (
    <Card
      title="Air Quality & Pollution"
      subtitle="European & US AQI with major pollutant concentrations"
      icon={<Wind className="h-4 w-4" />}
      action={
        airQuality.europeanCategory && (
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getAqiBadgeClasses(airQuality.europeanCategory.level)}`}
          >
            {airQuality.europeanCategory.label}
          </span>
        )
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            European AQI
          </p>
          <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
            {euAqi !== null ? Math.round(euAqi) : '—'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {airQuality.europeanCategory?.label ?? 'Unavailable'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            US AQI
          </p>
          <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
            {usAqi !== null ? Math.round(usAqi) : '—'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {airQuality.usCategory?.label ?? 'Unavailable'}
          </p>
        </div>
      </div>

      {/* Spectrum bar */}
      <div className="mt-4">
        <div className="relative h-2 w-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 via-60% to-rose-600">
          {euAqi !== null && (
            <span
              className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-900 shadow-sm dark:border-slate-900 dark:bg-white"
              style={{ left: `${euPercent}%` }}
              aria-hidden="true"
            />
          )}
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-slate-400">
          <span>Good</span>
          <span>Moderate</span>
          <span>Poor</span>
          <span>Very Poor</span>
        </div>
      </div>

      {/* Pollutants */}
      <div className="mt-5 space-y-2.5">
        {pollutants.map((item) => {
          const pct =
            item.value !== null
              ? Math.min(Math.max((item.value / item.scaleMax) * 100, 4), 100)
              : 0;
          return (
            <div key={item.formula} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {item.formula}{' '}
                  <span className="font-normal text-slate-400">
                    ({item.label})
                  </span>
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {item.value !== null ? item.value.toFixed(1) : '—'}{' '}
                  <span className="font-normal text-slate-500 dark:text-slate-400">
                    {item.unit}
                  </span>
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full ${getAqiBarColor(airQuality.europeanCategory?.level)}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
