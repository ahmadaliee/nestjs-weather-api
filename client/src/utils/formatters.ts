import { AqiCategory, UvCategory } from '../types/weather';

const COMPASS_DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

export function formatWindDirection(degrees: number | null): string {
  if (degrees === null || Number.isNaN(degrees)) return '—';
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return `${COMPASS_DIRECTIONS[index]} (${Math.round(degrees)}°)`;
}

export function formatVisibility(meters: number | null): string {
  if (meters === null || Number.isNaN(meters)) return '—';
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`;
  }
  return `${Math.round(meters)} m`;
}

export function formatDaylightDuration(seconds: number | null): string {
  if (seconds === null || Number.isNaN(seconds)) return '—';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

export function formatTimeFromIso(iso: string | null): string {
  if (!iso) return '—';
  const timePart = iso.includes('T') ? iso.split('T')[1] : iso;
  const [hourStr, minuteStr] = timePart.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr ?? '0');
  if (Number.isNaN(hour)) return iso;

  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function formatHourShort(iso: string): string {
  const timePart = iso.includes('T') ? iso.split('T')[1] : iso;
  const hour = Number(timePart.split(':')[0]);
  if (Number.isNaN(hour)) return iso;
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12} ${period}`;
}

export function formatLocalDateTime(iso: string): string {
  if (!iso || !iso.includes('T')) return iso;
  const [datePart] = iso.split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  const formattedDate = dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
  return `${formattedDate} · ${formatTimeFromIso(iso)}`;
}

export function formatDayLabel(dateStr: string, index: number): string {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const [year, month, day] = dateStr.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatShortDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getUvBadgeClasses(level?: UvCategory['level']): string {
  switch (level) {
    case 'low':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    case 'moderate':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    case 'high':
      return 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30';
    case 'very-high':
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';
    case 'extreme':
      return 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30';
    default:
      return 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30';
  }
}

export function getAqiBadgeClasses(level?: AqiCategory['level']): string {
  switch (level) {
    case 'good':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    case 'fair':
      return 'bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/30';
    case 'moderate':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    case 'poor':
      return 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30';
    case 'very-poor':
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';
    case 'hazardous':
      return 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30';
    default:
      return 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30';
  }
}

export function getAqiBarColor(level?: AqiCategory['level']): string {
  switch (level) {
    case 'good':
      return 'bg-emerald-500';
    case 'fair':
      return 'bg-lime-500';
    case 'moderate':
      return 'bg-amber-500';
    case 'poor':
      return 'bg-orange-500';
    case 'very-poor':
      return 'bg-rose-500';
    case 'hazardous':
      return 'bg-purple-600';
    default:
      return 'bg-slate-400';
  }
}
