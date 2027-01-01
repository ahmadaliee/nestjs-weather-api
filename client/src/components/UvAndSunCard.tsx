import { Sun, Sunrise, Sunset } from 'lucide-react';
import { SunAndUvData } from '../types/weather';
import {
  formatDaylightDuration,
  formatTimeFromIso,
  getUvBadgeClasses,
} from '../utils/formatters';
import { Card } from './Card';

interface UvAndSunCardProps {
  sunAndUv: SunAndUvData;
  currentTime: string;
}

function parseMinutesOfDay(iso: string | null): number | null {
  if (!iso || !iso.includes('T')) return null;
  const timePart = iso.split('T')[1];
  const [h, m] = timePart.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

export function UvAndSunCard({ sunAndUv, currentTime }: UvAndSunCardProps) {
  const uvValue = sunAndUv.uvIndex ?? sunAndUv.uvIndexMax;
  const uvPercent =
    uvValue !== null ? Math.min(Math.max((uvValue / 11) * 100, 3), 100) : 0;

  const sunriseMin = parseMinutesOfDay(sunAndUv.sunrise);
  const sunsetMin = parseMinutesOfDay(sunAndUv.sunset);
  const nowMin = parseMinutesOfDay(currentTime);

  let daylightProgress = 0;
  if (
    sunriseMin !== null &&
    sunsetMin !== null &&
    nowMin !== null &&
    sunsetMin > sunriseMin
  ) {
    daylightProgress = Math.min(
      Math.max(((nowMin - sunriseMin) / (sunsetMin - sunriseMin)) * 100, 0),
      100,
    );
  }

  return (
    <Card
      title="UV Index & Sun Cycle"
      subtitle="Solar radiation risk, sunrise, sunset, and daylight"
      icon={<Sun className="h-4 w-4" />}
      action={
        sunAndUv.uvCategory && (
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getUvBadgeClasses(sunAndUv.uvCategory.level)}`}
          >
            {sunAndUv.uvCategory.label}
          </span>
        )
      }
    >
      {/* UV section */}
      <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Current UV Index
            </p>
            <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
              {sunAndUv.uvIndex !== null ? sunAndUv.uvIndex.toFixed(1) : '—'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Today&apos;s Peak
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {sunAndUv.uvIndexMax !== null
                ? sunAndUv.uvIndexMax.toFixed(1)
                : '—'}
            </p>
          </div>
        </div>

        <div className="mt-3">
          <div className="relative h-2 w-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 via-55% to-purple-600">
            {uvValue !== null && (
              <span
                className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-900 shadow-sm dark:border-slate-900 dark:bg-white"
                style={{ left: `${uvPercent}%` }}
                aria-hidden="true"
              />
            )}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>0 Low</span>
            <span>3 Mod</span>
            <span>6 High</span>
            <span>8 Very High</span>
            <span>11+</span>
          </div>
        </div>
      </div>

      {/* Sun cycle */}
      <div className="mt-4 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-500 dark:text-slate-400">
            Daylight Duration
          </span>
          <strong className="font-semibold text-slate-900 dark:text-white">
            {formatDaylightDuration(sunAndUv.daylightDuration)}
          </strong>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all"
            style={{ width: `${daylightProgress}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2.5 rounded-xl bg-white p-2.5 shadow-2xs dark:bg-slate-900/70">
            <Sunrise className="h-5 w-5 text-amber-500" />
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Sunrise
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {formatTimeFromIso(sunAndUv.sunrise)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl bg-white p-2.5 shadow-2xs dark:bg-slate-900/70">
            <Sunset className="h-5 w-5 text-orange-500" />
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Sunset
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {formatTimeFromIso(sunAndUv.sunset)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
