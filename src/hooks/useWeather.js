import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchWeather } from '../services/weatherApi';

export function useWeather(location, { refreshIntervalMinutes = 15 } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const loadWeather = useCallback(
    async ({ force = false, silent = false } = {}) => {
      if (!location || typeof location.latitude !== 'number' || typeof location.longitude !== 'number') {
        return;
      }

      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      if (!silent) {
        if (force) {
          setRefreshing(true);
        } else {
          setLoading((prev) => (data ? prev : true));
          setRefreshing(Boolean(data));
        }
      }
      setError(null);

      try {
        const result = await fetchWeather(location, { force, signal: controller.signal });
        if (!controller.signal.aborted) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (err?.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        setError(err?.message || 'Unable to load weather right now.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    // Re-create only when coordinates or display label changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [location?.latitude, location?.longitude, location?.name, location?.country]
  );

  // Fetch when location changes
  useEffect(() => {
    loadWeather({ force: false });
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [loadWeather]);

  // Automatic background refresh interval
  useEffect(() => {
    const mins = Math.max(5, Number(refreshIntervalMinutes) || 15);
    const intervalId = window.setInterval(() => {
      if (!document.hidden) {
        loadWeather({ force: true, silent: true });
      }
    }, mins * 60 * 1000);
    return () => window.clearInterval(intervalId);
  }, [loadWeather, refreshIntervalMinutes]);

  const refresh = useCallback(() => {
    return loadWeather({ force: true });
  }, [loadWeather]);

  return {
    weather: data,
    loading,
    refreshing,
    error,
    refresh,
  };
}
