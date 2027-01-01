import { Loader2, MapPin, Search, X } from 'lucide-react';
import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { useCitySearch } from '../hooks/useCitySearch';
import { LocationResult } from '../types/weather';

interface CitySearchAutocompleteProps {
  onSelectCity: (city: LocationResult) => void;
}

export function CitySearchAutocomplete({
  onSelectCity,
}: CitySearchAutocompleteProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { results, searching, searchError } = useCitySearch(query, 300);

  useEffect(() => {
    setActiveIndex(-1);
  }, [results]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChoose = (city: LocationResult) => {
    setQuery(city.country ? `${city.name}, ${city.country}` : city.name);
    setOpen(false);
    setActiveIndex(-1);
    onSelectCity(city);
    inputRef.current?.blur();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open && event.key === 'ArrowDown' && results.length > 0) {
      setOpen(true);
      setActiveIndex(0);
      return;
    }

    if (!open) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) {
        handleChoose(results[activeIndex]);
      } else if (results.length > 0) {
        handleChoose(results[0]);
      }
    } else if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const trimmed = query.trim();
  const showDropdown = open && trimmed.length >= 2;

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (trimmed.length >= 2) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search city (e.g., Lahore, London, Paris)..."
          aria-label="Search for a city"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          role="combobox"
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-9 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-400 dark:focus:bg-slate-900"
        />

        {searching ? (
          <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-sky-500" />
        ) : (
          query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setOpen(false);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-2.5 rounded-md p-0.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {showDropdown && (
        <div
          role="listbox"
          className="absolute right-0 left-0 z-50 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          {searchError && (
            <p className="px-3 py-2.5 text-xs text-rose-600 dark:text-rose-400">
              {searchError}
            </p>
          )}

          {!searchError && searching && results.length === 0 && (
            <p className="px-3 py-3 text-center text-xs text-slate-500 dark:text-slate-400">
              Searching cities...
            </p>
          )}

          {!searchError && !searching && results.length === 0 && (
            <p className="px-3 py-3 text-center text-xs text-slate-500 dark:text-slate-400">
              No cities found for &ldquo;{trimmed}&rdquo;
            </p>
          )}

          {results.map((city, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={city.id}
                type="button"
                role="option"
                aria-selected={isActive}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => handleChoose(city)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  isActive
                    ? 'bg-sky-50 text-sky-900 dark:bg-sky-950/60 dark:text-sky-100'
                    : 'text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-sky-500" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{city.name}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {[city.region, city.country].filter(Boolean).join(', ') ||
                        'Unknown region'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end">
                  {city.countryCode && (
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {city.countryCode}
                    </span>
                  )}
                  <span className="mt-0.5 text-[10px] text-slate-400">
                    {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
