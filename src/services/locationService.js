/**
 * Persistent location management & browser geolocation wrapper.
 */

const STORAGE_KEYS = {
  favorites: 'atmos_favorite_locations_v1',
  recent: 'atmos_recent_locations_v1',
  defaultLocation: 'atmos_default_location_v1',
  geoDenied: 'atmos_geo_permission_denied_v1',
  activeLocation: 'atmos_active_location_v1',
};

export const FALLBACK_DEFAULT_LOCATION = {
  id: '37.775_-122.419',
  name: 'San Francisco',
  admin1: 'California',
  country: 'United States',
  countryCode: 'US',
  latitude: 37.7749,
  longitude: -122.4194,
  timezone: 'America/Los_Angeles',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function normalizeLocation(loc) {
  if (!loc || typeof loc.latitude !== 'number' || typeof loc.longitude !== 'number') {
    return null;
  }
  const id = loc.id || `${loc.latitude.toFixed(3)}_${loc.longitude.toFixed(3)}`;
  return {
    id,
    name: loc.name || 'Saved Location',
    admin1: loc.admin1 || '',
    country: loc.country || '',
    countryCode: loc.countryCode || '',
    latitude: loc.latitude,
    longitude: loc.longitude,
    timezone: loc.timezone || '',
    isCurrentGps: Boolean(loc.isCurrentGps),
  };
}

export function getSavedFavorites() {
  const list = readStorage(STORAGE_KEYS.favorites, []);
  return Array.isArray(list) ? list.map(normalizeLocation).filter(Boolean) : [];
}

export function saveFavorites(list) {
  writeStorage(STORAGE_KEYS.favorites, list.map(normalizeLocation).filter(Boolean));
}

export function getRecentLocations() {
  const list = readStorage(STORAGE_KEYS.recent, []);
  return Array.isArray(list) ? list.map(normalizeLocation).filter(Boolean) : [];
}

export function saveRecentLocations(list) {
  writeStorage(STORAGE_KEYS.recent, list.slice(0, 8).map(normalizeLocation).filter(Boolean));
}

export function getDefaultLocation() {
  const stored = readStorage(STORAGE_KEYS.defaultLocation, null);
  return normalizeLocation(stored) || FALLBACK_DEFAULT_LOCATION;
}

export function saveDefaultLocation(loc) {
  const clean = normalizeLocation(loc);
  if (clean) writeStorage(STORAGE_KEYS.defaultLocation, clean);
}

export function getActiveLocation() {
  const stored = readStorage(STORAGE_KEYS.activeLocation, null);
  return normalizeLocation(stored);
}

export function saveActiveLocation(loc) {
  const clean = normalizeLocation(loc);
  if (clean) writeStorage(STORAGE_KEYS.activeLocation, clean);
}

export function wasGeolocationDenied() {
  return readStorage(STORAGE_KEYS.geoDenied, false) === true;
}

export function setGeolocationDenied(denied) {
  writeStorage(STORAGE_KEYS.geoDenied, Boolean(denied));
}

/**
 * Request browser coordinates once with clean error classification.
 * Never throws unexpectedly.
 */
export function getCurrentBrowserPosition({ timeout = 9000 } = {}) {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('UNSUPPORTED'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeolocationDenied(false);
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        if (error?.code === 1) {
          setGeolocationDenied(true);
          reject(new Error('PERMISSION_DENIED'));
        } else if (error?.code === 3) {
          reject(new Error('TIMEOUT'));
        } else {
          reject(new Error('POSITION_UNAVAILABLE'));
        }
      },
      { enableHighAccuracy: false, timeout, maximumAge: 300000 }
    );
  });
}
