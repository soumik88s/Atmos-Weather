import { useCallback, useEffect, useState } from 'react';
import { reverseGeocode } from '../services/geocodingApi';
import {
  FALLBACK_DEFAULT_LOCATION,
  getActiveLocation,
  getCurrentBrowserPosition,
  getDefaultLocation,
  getSavedFavorites,
  normalizeLocation,
  saveActiveLocation,
  saveDefaultLocation,
  saveFavorites,
  saveRecentLocations,
  getRecentLocations,
  wasGeolocationDenied,
} from '../services/locationService';

export function useLocation({ autoDetectOnStart = false } = {}) {
  const [defaultLocation, setDefaultLocationState] = useState(() => getDefaultLocation());
  const [activeLocation, setActiveLocationState] = useState(() => getActiveLocation() || getDefaultLocation());
  const [favorites, setFavorites] = useState(() => getSavedFavorites());
  const [recentLocations, setRecentLocations] = useState(() => getRecentLocations());
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState(null);

  const selectLocation = useCallback((loc, { persistRecent = true } = {}) => {
    const clean = normalizeLocation(loc);
    if (!clean) return;
    setActiveLocationState(clean);
    saveActiveLocation(clean);
    setLocationNotice(null);

    if (persistRecent) {
      setRecentLocations((prev) => {
        const next = [clean, ...prev.filter((item) => item.id !== clean.id)].slice(0, 8);
        saveRecentLocations(next);
        return next;
      });
    }
  }, []);

  const toggleFavorite = useCallback((loc) => {
    const clean = normalizeLocation(loc);
    if (!clean) return;
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === clean.id);
      const next = exists
        ? prev.filter((item) => item.id !== clean.id)
        : [clean, ...prev].slice(0, 12);
      saveFavorites(next);
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (loc) => {
      if (!loc) return false;
      const id = loc.id || `${loc.latitude?.toFixed?.(3)}_${loc.longitude?.toFixed?.(3)}`;
      return favorites.some((item) => item.id === id);
    },
    [favorites]
  );

  const setAsDefault = useCallback((loc) => {
    const clean = normalizeLocation(loc);
    if (!clean) return;
    setDefaultLocationState(clean);
    saveDefaultLocation(clean);
  }, []);

  const detectCurrentLocation = useCallback(
    async ({ silentIfDenied = false } = {}) => {
      if (silentIfDenied && wasGeolocationDenied()) {
        return null;
      }
      setLocating(true);
      setLocationNotice(null);
      try {
        const coords = await getCurrentBrowserPosition();
        const resolved = await reverseGeocode(coords.latitude, coords.longitude);
        selectLocation(resolved);
        return resolved;
      } catch (err) {
        const code = err?.message;
        if (code === 'PERMISSION_DENIED') {
          setLocationNotice({
            type: 'warning',
            message: 'Location access was declined. Use city search to pick your location anytime.',
          });
        } else if (code === 'UNSUPPORTED') {
          setLocationNotice({
            type: 'warning',
            message: 'Automatic location is unavailable in this browser. Search for a city instead.',
          });
        } else if (code === 'TIMEOUT') {
          setLocationNotice({
            type: 'warning',
            message: 'Location detection timed out. Showing your saved city instead.',
          });
        } else {
          setLocationNotice({
            type: 'warning',
            message: 'Could not determine your location automatically. Please search for a city.',
          });
        }
        return null;
      } finally {
        setLocating(false);
      }
    },
    [selectLocation]
  );

  // Attempt silent auto-detection on startup only when user enabled it & hasn't denied previously
  useEffect(() => {
    if (autoDetectOnStart && !wasGeolocationDenied()) {
      detectCurrentLocation({ silentIfDenied: true });
    }
    // Intentionally run once at mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    activeLocation: activeLocation || FALLBACK_DEFAULT_LOCATION,
    defaultLocation,
    favorites,
    recentLocations,
    locating,
    locationNotice,
    clearLocationNotice: () => setLocationNotice(null),
    selectLocation,
    toggleFavorite,
    isFavorite,
    setAsDefault,
    detectCurrentLocation,
  };
}
