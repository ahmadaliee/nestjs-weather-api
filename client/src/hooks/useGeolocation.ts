import { useCallback, useState } from 'react';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export function useGeolocation() {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [lastGpsCoords, setLastGpsCoords] = useState<Coordinates | null>(null);

  const clearGeoError = useCallback(() => setGeoError(null), []);

  const getCurrentCoordinates = useCallback((): Promise<Coordinates | null> => {
    return new Promise((resolve) => {
      if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
        setGeoError(
          'Geolocation is not supported by your browser. Please search for a city manually.',
        );
        resolve(null);
        return;
      }

      setLocating(true);
      setGeoError(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: Coordinates = {
            latitude: Number(position.coords.latitude.toFixed(4)),
            longitude: Number(position.coords.longitude.toFixed(4)),
          };
          setLastGpsCoords(coords);
          setLocating(false);
          resolve(coords);
        },
        (error) => {
          setLocating(false);
          switch (error.code) {
            case error.PERMISSION_DENIED:
              setGeoError(
                'Location permission was denied. You can enable it in your browser settings or search for a city manually.',
              );
              break;
            case error.POSITION_UNAVAILABLE:
              setGeoError(
                'Your current location is unavailable right now. Please try again or search for a city.',
              );
              break;
            case error.TIMEOUT:
              setGeoError(
                'Location request timed out. Please try again or search for a city manually.',
              );
              break;
            default:
              setGeoError(
                'Unable to detect your location. Please search for a city manually.',
              );
          }
          resolve(null);
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000,
        },
      );
    });
  }, []);

  return {
    locating,
    geoError,
    lastGpsCoords,
    clearGeoError,
    getCurrentCoordinates,
  };
}
