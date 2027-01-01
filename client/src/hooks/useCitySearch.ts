import axios from 'axios';
import { useEffect, useState } from 'react';
import { extractApiErrorMessage } from '../services/apiClient';
import { searchCities } from '../services/weatherApi';
import { LocationResult } from '../types/weather';

export function useCitySearch(query: string, debounceMs = 300) {
  const [results, setResults] = useState<LocationResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = query.trim();

    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      setSearchError(null);

      try {
        const matches = await searchCities(trimmed, 6, controller.signal);
        setResults(matches);
      } catch (err) {
        if (!axios.isCancel(err)) {
          setSearchError(extractApiErrorMessage(err));
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, debounceMs);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, debounceMs]);

  return { results, searching, searchError };
}
