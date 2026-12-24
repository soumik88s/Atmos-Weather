/**
 * Centralized Open-Meteo Forecast API client with:
 * - In-memory TTL caching
 * - Request deduplication
 * - AbortController timeout handling & caller cancellation
 * - Payload validation (never fabricates weather values)
 */

const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
const CACHE_TTL_MS = 5 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 10000;

const forecastCache = new Map();
const inFlightRequests = new Map();

function buildCacheKey(latitude, longitude) {
  return `${Number(latitude).toFixed(3)},${Number(longitude).toFixed(3)}`;
}

function getNumberOrNull(val) {
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

function getStringOrNull(val) {
  return typeof val === 'string' && val.length > 0 ? val : null;
}

/**
 * Validates and normalizes the Open-Meteo response structure into Atmos Weather's internal shape.
 */
export function normalizeWeatherResponse(raw, locationMeta = {}) {
  if (!raw || typeof raw !== 'object' || !raw.current) {
    throw new Error('Weather data returned an unexpected format.');
  }

  const current = raw.current;
  const hourly = raw.hourly || {};
  const daily = raw.daily || {};

  const hourlyTimes = Array.isArray(hourly.time) ? hourly.time : [];
  const currentIso = getStringOrNull(current.time);

  // Align hourly forecast slice starting at the current local hour
  let startIndex = 0;
  if (currentIso && hourlyTimes.length > 0) {
    const currentHourPrefix = currentIso.slice(0, 13);
    const foundIndex = hourlyTimes.findIndex((t) => typeof t === 'string' && t.slice(0, 13) >= currentHourPrefix);
    if (foundIndex >= 0) {
      startIndex = foundIndex;
    }
  }

  const hourlyItems = hourlyTimes.slice(startIndex, startIndex + 24).map((time, offset) => {
    const i = startIndex + offset;
    return {
      time,
      temperature: getNumberOrNull(hourly.temperature_2m?.[i]),
      precipitationProbability: getNumberOrNull(hourly.precipitation_probability?.[i]),
      weatherCode: getNumberOrNull(hourly.weather_code?.[i]),
      isDay: hourly.is_day?.[i] === 1 || hourly.is_day?.[i] === true ? 1 : 0,
      visibility: getNumberOrNull(hourly.visibility?.[i]),
      uvIndex: getNumberOrNull(hourly.uv_index?.[i]),
      windSpeed: getNumberOrNull(hourly.wind_speed_10m?.[i]),
    };
  });

  const dailyTimes = Array.isArray(daily.time) ? daily.time : [];
  const dailyItems = dailyTimes.slice(0, 7).map((date, i) => ({
    date,
    weatherCode: getNumberOrNull(daily.weather_code?.[i]),
    tempMax: getNumberOrNull(daily.temperature_2m_max?.[i]),
    tempMin: getNumberOrNull(daily.temperature_2m_min?.[i]),
    precipitationProbabilityMax: getNumberOrNull(daily.precipitation_probability_max?.[i]),
    precipitationSum: getNumberOrNull(daily.precipitation_sum?.[i]),
    sunrise: getStringOrNull(daily.sunrise?.[i]),
    sunset: getStringOrNull(daily.sunset?.[i]),
    uvIndexMax: getNumberOrNull(daily.uv_index_max?.[i]),
    windSpeedMax: getNumberOrNull(daily.wind_speed_10m_max?.[i]),
  }));

  // Derive visibility & UV for current moment from aligned hourly slot when Open-Meteo doesn't include them in `current`
  const currentSlot = hourlyItems[0] || {};
  const todaySlot = dailyItems[0] || {};

  const visibility = getNumberOrNull(current.visibility) ?? currentSlot.visibility ?? null;
  const uvIndex = getNumberOrNull(current.uv_index) ?? currentSlot.uvIndex ?? null;

  return {
    location: {
      name: locationMeta.name || 'Current Location',
      country: locationMeta.country || '',
      admin1: locationMeta.admin1 || '',
      latitude: getNumberOrNull(raw.latitude) ?? locationMeta.latitude,
      longitude: getNumberOrNull(raw.longitude) ?? locationMeta.longitude,
      timezone: getStringOrNull(raw.timezone) || locationMeta.timezone || 'UTC',
    },
    current: {
      time: currentIso,
      temperature: getNumberOrNull(current.temperature_2m),
      apparentTemperature: getNumberOrNull(current.apparent_temperature),
      humidity: getNumberOrNull(current.relative_humidity_2m),
      precipitation: getNumberOrNull(current.precipitation),
      rain: getNumberOrNull(current.rain),
      showers: getNumberOrNull(current.showers),
      snowfall: getNumberOrNull(current.snowfall),
      weatherCode: getNumberOrNull(current.weather_code),
      isDay: current.is_day === 1 || current.is_day === true ? 1 : 0,
      pressure: getNumberOrNull(current.pressure_msl ?? current.surface_pressure),
      cloudCover: getNumberOrNull(current.cloud_cover),
      windSpeed: getNumberOrNull(current.wind_speed_10m),
      windDirection: getNumberOrNull(current.wind_direction_10m),
      windGusts: getNumberOrNull(current.wind_gusts_10m),
      visibility,
      uvIndex,
      sunrise: todaySlot.sunrise ?? null,
      sunset: todaySlot.sunset ?? null,
      tempMax: todaySlot.tempMax ?? null,
      tempMin: todaySlot.tempMin ?? null,
    },
    hourly: hourlyItems,
    daily: dailyItems,
    fetchedAt: Date.now(),
  };
}

export async function fetchWeather(location, { force = false, signal } = {}) {
  const lat = Number(location?.latitude);
  const lon = Number(location?.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error('Invalid location coordinates.');
  }

  const key = buildCacheKey(lat, lon);
  const cached = forecastCache.get(key);
  if (!force && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return {
      ...cached.data,
      location: {
        ...cached.data.location,
        name: location.name || cached.data.location.name,
        country: location.country ?? cached.data.location.country,
        admin1: location.admin1 ?? cached.data.location.admin1,
      },
    };
  }

  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'rain',
      'showers',
      'snowfall',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'precipitation_probability',
      'weather_code',
      'visibility',
      'uv_index',
      'wind_speed_10m',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  // Deduplicate identical concurrent requests unless caller is forcing a fresh read.
  // Keep the shared network request independent of individual caller abort signals
  // so React StrictMode remounts do not poison the second subscriber's promise.
  const runRequest = async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(new Error('timeout')), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${FORECAST_ENDPOINT}?${params.toString()}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`Weather service responded with status ${response.status}.`);
      }
      const json = await response.json();
      const normalized = normalizeWeatherResponse(json, location);
      forecastCache.set(key, { data: normalized, fetchedAt: Date.now() });
      return normalized;
    } catch (error) {
      if (error?.name === 'AbortError' || controller.signal.aborted) {
        if (controller.signal.reason?.message === 'timeout') {
          throw new Error('Weather request timed out. Please check your connection and try again.');
        }
        const abortErr = new Error('Request cancelled');
        abortErr.name = 'AbortError';
        throw abortErr;
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        throw new Error('You appear to be offline. Reconnect to load live weather.');
      }
      throw new Error(error?.message || 'Unable to load weather right now.');
    } finally {
      clearTimeout(timeoutId);
      inFlightRequests.delete(key);
    }
  };

  let sharedPromise = !force ? inFlightRequests.get(key) : null;
  if (!sharedPromise) {
    sharedPromise = runRequest();
    if (!force) {
      inFlightRequests.set(key, sharedPromise);
    }
  }

  if (!signal) {
    return sharedPromise;
  }

  if (signal.aborted) {
    const abortErr = new Error('Request cancelled');
    abortErr.name = 'AbortError';
    throw abortErr;
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      const abortErr = new Error('Request cancelled');
      abortErr.name = 'AbortError';
      reject(abortErr);
    };
    signal.addEventListener('abort', onAbort, { once: true });
    sharedPromise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      }
    );
  });
}

export function clearWeatherCache() {
  forecastCache.clear();
}
