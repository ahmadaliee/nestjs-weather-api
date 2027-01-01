import axios from 'axios';
import { useCallback, useRef, useState } from 'react';
import { extractApiErrorMessage } from '../services/apiClient';
import { getWeatherOverview, reverseGeocode } from '../services/weatherApi';
import {
  LocationResult,
  SelectedLocation,
  WeatherOverviewData,
} from '../types/weather';
import { useGeolocation } from './useGeolocation';

export function useWeatherDashboard() {
  const [selectedLocation, setSelectedLocation] =
    useState<SelectedLocation | null>(null);
  const [gpsLocation, setGpsLocation] = useState<SelectedLocation | null>(null);
  const [overview, setOverview] = useState<WeatherOverviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const { locating, geoError, clearGeoError, getCurrentCoordinates } =
    useGeolocation();

  const fetchOverviewForLocation = useCallback(
    async (location: SelectedLocation) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setSelectedLocation(location);
      setLoading(true);
      setError(null);
      clearGeoError();

      try {
        const data = await getWeatherOverview(
          location.latitude,
          location.longitude,
          controller.signal,
        );
        setOverview(data);
      } catch (err) {
        if (!axios.isCancel(err)) {
          setError(extractApiErrorMessage(err));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [clearGeoError],
  );

  const selectCity = useCallback(
    async (city: LocationResult) => {
      await fetchOverviewForLocation({ ...city, source: 'search' });
    },
    [fetchOverviewForLocation],
  );

  const useMyLocation = useCallback(async () => {
    setError(null);
    const coords = await getCurrentCoordinates();
    if (!coords) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);

    try {
      const [locationInfo, weatherData] = await Promise.all([
        reverseGeocode(coords.latitude, coords.longitude, controller.signal),
        getWeatherOverview(
          coords.latitude,
          coords.longitude,
          controller.signal,
        ),
      ]);

      const resolved: SelectedLocation = {
        ...locationInfo,
        source: 'gps',
      };

      setGpsLocation(resolved);
      setSelectedLocation(resolved);
      setOverview(weatherData);
    } catch (err) {
      if (!axios.isCancel(err)) {
        setError(extractApiErrorMessage(err));
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [getCurrentCoordinates]);

  const returnToGpsLocation = useCallback(async () => {
    if (gpsLocation) {
      await fetchOverviewForLocation(gpsLocation);
    } else {
      await useMyLocation();
    }
  }, [gpsLocation, fetchOverviewForLocation, useMyLocation]);

  const refresh = useCallback(async () => {
    if (selectedLocation) {
      await fetchOverviewForLocation(selectedLocation);
    }
  }, [selectedLocation, fetchOverviewForLocation]);

  const dismissError = useCallback(() => {
    setError(null);
    clearGeoError();
  }, [clearGeoError]);

  return {
    selectedLocation,
    gpsLocation,
    overview,
    loading,
    locating,
    error: error ?? geoError,
    selectCity,
    useMyLocation,
    returnToGpsLocation,
    refresh,
    dismissError,
  };
}
