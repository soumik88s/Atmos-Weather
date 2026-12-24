/**
 * Open-Meteo Geocoding API & reverse geocoding service.
 */

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
const REVERSE_GEOCODE_ENDPOINT = 'https://api.bigdatacloud.net/data/reverse-geocode-client';
const REQUEST_TIMEOUT_MS = 8000;

export async function searchLocations(query, { signal, count = 8 } = {}) {
  const trimmed = String(query || '').trim();
  if (trimmed.length < 2) {
    return [];
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(new Error('timeout')), REQUEST_TIMEOUT_MS);
  const onAbort = () => controller.abort(signal?.reason);
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      return [];
    }
    signal.addEventListener('abort', onAbort, { once: true });
  }

  try {
    const params = new URLSearchParams({
      name: trimmed,
      count: String(count),
      language: 'en',
      format: 'json',
    });

    const response = await fetch(`${GEOCODING_ENDPOINT}?${params.toString()}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error('Location search is temporarily unavailable.');
    }

    const data = await response.json();
    const results = Array.isArray(data?.results) ? data.results : [];

    return results
      .filter((item) => typeof item?.latitude === 'number' && typeof item?.longitude === 'number')
      .map((item) => ({
        id: `${item.latitude.toFixed(3)}_${item.longitude.toFixed(3)}`,
        name: item.name || trimmed,
        country: item.country || '',
        countryCode: item.country_code || '',
        admin1: item.admin1 || '',
        latitude: item.latitude,
        longitude: item.longitude,
        timezone: item.timezone || '',
      }));
  } catch (error) {
    if (error?.name === 'AbortError' || controller.signal.aborted) {
      if (controller.signal.reason?.message === 'timeout') {
        throw new Error('Location search timed out. Please try again.');
      }
      const abortErr = new Error('Search cancelled');
      abortErr.name = 'AbortError';
      throw abortErr;
    }
    throw new Error(error?.message || 'Unable to search locations right now.');
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener('abort', onAbort);
    }
  }
}

/**
 * Reverse geocode coordinates into city/region/country.
 * Falls back gracefully to coordinates label if network lookup fails.
 */
export async function reverseGeocode(latitude, longitude, { signal } = {}) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error('Invalid coordinates for reverse geocoding.');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(new Error('timeout')), REQUEST_TIMEOUT_MS);
  const onAbort = () => controller.abort(signal?.reason);
  if (signal) {
    signal.addEventListener('abort', onAbort, { once: true });
  }

  try {
    const params = new URLSearchParams({
      latitude: lat.toFixed(4),
      longitude: lon.toFixed(4),
      localityLanguage: 'en',
    });
    const response = await fetch(`${REVERSE_GEOCODE_ENDPOINT}?${params.toString()}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error('Reverse geocode unavailable');
    }
    const data = await response.json();
    const cityName =
      data.city ||
      data.locality ||
      data.principalSubdivision ||
      `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
    return {
      id: `${lat.toFixed(3)}_${lon.toFixed(3)}`,
      name: cityName,
      admin1: data.principalSubdivision && data.principalSubdivision !== cityName ? data.principalSubdivision : '',
      country: data.countryName || '',
      countryCode: data.countryCode || '',
      latitude: lat,
      longitude: lon,
      isCurrentGps: true,
    };
  } catch {
    return {
      id: `${lat.toFixed(3)}_${lon.toFixed(3)}`,
      name: 'Your Location',
      admin1: '',
      country: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
      countryCode: '',
      latitude: lat,
      longitude: lon,
      isCurrentGps: true,
    };
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener('abort', onAbort);
    }
  }
}
