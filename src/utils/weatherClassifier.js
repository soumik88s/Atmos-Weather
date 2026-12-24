/**
 * Centralized Weather Intelligence Engine for Atmos Weather.
 * Maps official Open-Meteo WMO weather interpretation codes, day/night status,
 * precipitation intensity, temperature, and wind speed into unified condition,
 * animation, description, icon, and visual theme descriptors.
 */

export const WEATHER_SCENES = [
  { id: 'sunny', label: 'Sunny' },
  { id: 'partly-cloudy', label: 'Partly Cloudy' },
  { id: 'cloudy', label: 'Cloudy' },
  { id: 'rain', label: 'Rain' },
  { id: 'thunderstorm', label: 'Thunderstorm' },
  { id: 'snow', label: 'Snow' },
  { id: 'fog', label: 'Fog' },
  { id: 'night', label: 'Night' },
];

const WMO_TABLE = {
  0: { condition: 'clear', description: 'Clear sky', animation: 'sunny', icon: 'sun', intensity: 0 },
  1: { condition: 'mainly-clear', description: 'Mainly clear', animation: 'sunny', icon: 'sun', intensity: 0.15 },
  2: { condition: 'partly-cloudy', description: 'Partly cloudy', animation: 'partly-cloudy', icon: 'cloud-sun', intensity: 0.45 },
  3: { condition: 'overcast', description: 'Overcast', animation: 'cloudy', icon: 'cloud', intensity: 0.75 },

  45: { condition: 'fog', description: 'Fog', animation: 'fog', icon: 'cloud-fog', intensity: 0.65 },
  48: { condition: 'fog', description: 'Depositing rime fog', animation: 'fog', icon: 'cloud-fog', intensity: 0.85 },

  51: { condition: 'drizzle', description: 'Light drizzle', animation: 'rain', icon: 'cloud-drizzle', intensity: 0.28 },
  53: { condition: 'drizzle', description: 'Moderate drizzle', animation: 'rain', icon: 'cloud-drizzle', intensity: 0.45 },
  55: { condition: 'drizzle', description: 'Dense drizzle', animation: 'rain', icon: 'cloud-drizzle', intensity: 0.62 },
  56: { condition: 'freezing-drizzle', description: 'Light freezing drizzle', animation: 'rain', icon: 'cloud-drizzle', intensity: 0.4 },
  57: { condition: 'freezing-drizzle', description: 'Dense freezing drizzle', animation: 'rain', icon: 'cloud-drizzle', intensity: 0.65 },

  61: { condition: 'rain', description: 'Slight rain', animation: 'rain', icon: 'cloud-rain', intensity: 0.5 },
  63: { condition: 'rain', description: 'Moderate rain', animation: 'rain', icon: 'cloud-rain', intensity: 0.74 },
  65: { condition: 'rain', description: 'Heavy rain', animation: 'rain', icon: 'cloud-rain', intensity: 1.0 },
  66: { condition: 'freezing-rain', description: 'Light freezing rain', animation: 'rain', icon: 'cloud-rain', intensity: 0.6 },
  67: { condition: 'freezing-rain', description: 'Heavy freezing rain', animation: 'rain', icon: 'cloud-rain', intensity: 0.92 },

  71: { condition: 'snow', description: 'Slight snowfall', animation: 'snow', icon: 'cloud-snow', intensity: 0.42 },
  73: { condition: 'snow', description: 'Moderate snowfall', animation: 'snow', icon: 'cloud-snow', intensity: 0.72 },
  75: { condition: 'snow', description: 'Heavy snowfall', animation: 'snow', icon: 'cloud-snow', intensity: 1.0 },
  77: { condition: 'snow-grains', description: 'Snow grains', animation: 'snow', icon: 'snowflake', intensity: 0.5 },

  80: { condition: 'rain-showers', description: 'Slight rain showers', animation: 'rain', icon: 'cloud-rain', intensity: 0.55 },
  81: { condition: 'rain-showers', description: 'Moderate rain showers', animation: 'rain', icon: 'cloud-rain', intensity: 0.78 },
  82: { condition: 'rain-showers', description: 'Violent rain showers', animation: 'rain', icon: 'cloud-rain', intensity: 1.0 },

  85: { condition: 'snow-showers', description: 'Slight snow showers', animation: 'snow', icon: 'cloud-snow', intensity: 0.55 },
  86: { condition: 'snow-showers', description: 'Heavy snow showers', animation: 'snow', icon: 'cloud-snow', intensity: 0.95 },

  95: { condition: 'thunderstorm', description: 'Thunderstorm', animation: 'thunderstorm', icon: 'cloud-lightning', intensity: 0.85 },
  96: { condition: 'thunderstorm', description: 'Thunderstorm with slight hail', animation: 'thunderstorm', icon: 'cloud-lightning', intensity: 0.95 },
  99: { condition: 'thunderstorm', description: 'Thunderstorm with heavy hail', animation: 'thunderstorm', icon: 'cloud-lightning', intensity: 1.0 },
};

const SCENE_THEMES = {
  sunny: {
    id: 'sunny',
    label: 'Sunny',
    skyTop: '#006da8',
    skyMid: '#249ad2',
    skyBottom: '#a6e4f7',
    darkSkyTop: '#0a2540',
    darkSkyMid: '#0d3b66',
    darkSkyBottom: '#1c5d88',
    naturalTone: 'light',
    accent: '#0077b6',
    accentDark: '#48cae4',
    story: 'Bright, open sky with clear visibility and gentle warmth.',
  },
  'partly-cloudy': {
    id: 'partly-cloudy',
    label: 'Partly Cloudy',
    skyTop: '#166ea8',
    skyMid: '#4f9dc8',
    skyBottom: '#c5e6f4',
    darkSkyTop: '#0b2038',
    darkSkyMid: '#183a5c',
    darkSkyBottom: '#2b597d',
    naturalTone: 'light',
    accent: '#0077b6',
    accentDark: '#90e0ef',
    story: 'Drifting clouds softening the sunlight across the horizon.',
  },
  cloudy: {
    id: 'cloudy',
    label: 'Cloudy',
    skyTop: '#3c546a',
    skyMid: '#647f96',
    skyBottom: '#b8c8d6',
    darkSkyTop: '#111d2c',
    darkSkyMid: '#1e2f43',
    darkSkyBottom: '#33495f',
    naturalTone: 'dark',
    accent: '#023e8a',
    accentDark: '#90e0ef',
    story: 'Layered overcast skies holding a calm, muted daylight.',
  },
  rain: {
    id: 'rain',
    label: 'Rain',
    skyTop: '#163452',
    skyMid: '#275275',
    skyBottom: '#5c83a0',
    darkSkyTop: '#09192b',
    darkSkyMid: '#132d47',
    darkSkyBottom: '#244768',
    naturalTone: 'dark',
    accent: '#0077b6',
    accentDark: '#48cae4',
    story: 'Steady rainfall moving cleanly across cool, misty air.',
  },
  thunderstorm: {
    id: 'thunderstorm',
    label: 'Thunderstorm',
    skyTop: '#0b1629',
    skyMid: '#1a2842',
    skyBottom: '#2c4160',
    darkSkyTop: '#050c17',
    darkSkyMid: '#0e192d',
    darkSkyBottom: '#1c2b44',
    naturalTone: 'dark',
    accent: '#48cae4',
    accentDark: '#48cae4',
    story: 'Deep storm clouds charging the sky with passing lightning.',
  },
  snow: {
    id: 'snow',
    label: 'Snow',
    skyTop: '#4a7396',
    skyMid: '#7aa4c4',
    skyBottom: '#d8edf8',
    darkSkyTop: '#14293d',
    darkSkyMid: '#23425d',
    darkSkyBottom: '#436987',
    naturalTone: 'light',
    accent: '#023e8a',
    accentDark: '#caf0f8',
    story: 'Crisp winter air carrying quiet, drifting layers of snow.',
  },
  fog: {
    id: 'fog',
    label: 'Fog',
    skyTop: '#566f82',
    skyMid: '#869faf',
    skyBottom: '#cbd8e1',
    darkSkyTop: '#162431',
    darkSkyMid: '#2a3d4e',
    darkSkyBottom: '#495f70',
    naturalTone: 'light',
    accent: '#0077b6',
    accentDark: '#90e0ef',
    story: 'Low atmospheric mist softening distance and light.',
  },
  night: {
    id: 'night',
    label: 'Night',
    skyTop: '#020b1d',
    skyMid: '#061c3d',
    skyBottom: '#0d315c',
    darkSkyTop: '#010714',
    darkSkyMid: '#04142d',
    darkSkyBottom: '#0a2549',
    naturalTone: 'dark',
    accent: '#48cae4',
    accentDark: '#48cae4',
    story: 'Still midnight blue with clear starlight and soft moonlight.',
  },
};

function normalizeCode(code) {
  if (typeof code !== 'number' || !Number.isFinite(code)) {
    return null;
  }
  return Math.round(code);
}

/**
 * Resolve weather condition metadata from a WMO code.
 * Unknown or missing codes fall back safely without throwing.
 */
export function getWeatherCondition(code) {
  const normalized = normalizeCode(code);
  if (normalized === null || !Object.prototype.hasOwnProperty.call(WMO_TABLE, normalized)) {
    return {
      code: normalized,
      condition: 'unknown',
      description: 'Conditions unavailable',
      animation: 'cloudy',
      icon: 'cloud',
      intensity: 0.3,
    };
  }
  const entry = WMO_TABLE[normalized];
  return { code: normalized, ...entry };
}

/**
 * Select the primary cinematic animation scene.
 * Active severe precipitation (thunderstorm, rain, snow, fog) remains visible at night,
 * while clear/partly-cloudy/calm overcast skies transition into the Night environment
 * whenever isDay === 0 / false.
 */
export function getWeatherAnimation({
  code,
  isDay = true,
  precipitation = 0,
  temperatureC = null,
  windSpeedKmh = 0,
} = {}) {
  const info = getWeatherCondition(code);
  const daytime = isDay === 1 || isDay === true;

  // Severe weather always takes precedence over calm night or sunny skies.
  if (info.condition === 'thunderstorm') {
    return 'thunderstorm';
  }
  if (
    info.condition === 'snow' ||
    info.condition === 'snow-grains' ||
    info.condition === 'snow-showers' ||
    (typeof precipitation === 'number' && precipitation > 0.2 && typeof temperatureC === 'number' && temperatureC <= 0)
  ) {
    return 'snow';
  }
  if (
    info.condition === 'rain' ||
    info.condition === 'drizzle' ||
    info.condition === 'freezing-drizzle' ||
    info.condition === 'freezing-rain' ||
    info.condition === 'rain-showers' ||
    (typeof precipitation === 'number' && precipitation >= 0.4)
  ) {
    return 'rain';
  }
  if (info.condition === 'fog') {
    return 'fog';
  }

  // Night mode overrides calm daytime visuals when appropriate.
  if (!daytime) {
    return 'night';
  }

  if (info.condition === 'clear' || info.condition === 'mainly-clear') {
    return 'sunny';
  }
  if (info.condition === 'partly-cloudy') {
    return 'partly-cloudy';
  }
  // If wind is high during unknown conditions, lean slightly moody.
  if (info.condition === 'unknown' && windSpeedKmh > 40) {
    return 'cloudy';
  }
  return info.animation || 'cloudy';
}

export function getWeatherDescription(code) {
  return getWeatherCondition(code).description;
}

export function getWeatherIcon(code, isDay = true) {
  const info = getWeatherCondition(code);
  const daytime = isDay === 1 || isDay === true;

  if (!daytime) {
    if (info.condition === 'clear' || info.condition === 'mainly-clear') {
      return 'moon';
    }
    if (info.condition === 'partly-cloudy') {
      return 'cloud-moon';
    }
  }
  return info.icon;
}

/**
 * Determine particle intensity multiplier (0.25 .. 1.0) from WMO code, rain/snow, and wind.
 */
export function getWeatherIntensity({ code, precipitation = 0, windSpeedKmh = 0 } = {}) {
  const info = getWeatherCondition(code);
  const precipBoost = typeof precipitation === 'number' && precipitation > 0 ? Math.min(0.45, precipitation * 0.08) : 0;
  const windBoost = typeof windSpeedKmh === 'number' && windSpeedKmh > 15 ? Math.min(0.25, (windSpeedKmh - 15) * 0.008) : 0;
  return Math.min(1, Math.max(0.2, info.intensity + precipBoost + windBoost));
}

/**
 * Resolve visual theme tokens and glass tone for a scene + user theme mode.
 * mode: 'auto' | 'light' | 'dark'
 */
export function getWeatherTheme(sceneId, mode = 'auto') {
  const base = SCENE_THEMES[sceneId] || SCENE_THEMES.cloudy;
  const isNight = sceneId === 'night' || sceneId === 'thunderstorm';

  let glassTone = base.naturalTone;
  if (mode === 'dark') {
    glassTone = 'dark';
  } else if (mode === 'light') {
    // Night and thunderstorm stay dark-toned for atmospheric fidelity & WCAG contrast
    glassTone = isNight ? 'dark' : 'light';
  }

  const useDarkSky = glassTone === 'dark';

  return {
    id: base.id,
    label: base.label,
    story: base.story,
    glassTone,
    isDark: glassTone === 'dark',
    skyTop: useDarkSky ? base.darkSkyTop : base.skyTop,
    skyMid: useDarkSky ? base.darkSkyMid : base.skyMid,
    skyBottom: useDarkSky ? base.darkSkyBottom : base.skyBottom,
    accent: useDarkSky ? base.accentDark : base.accent,
  };
}

/**
 * Returns synthetic sample meteorological parameters when previewing a weather scene
 * inside the Atmosphere Preview switcher (clearly labeled as preview in the UI).
 */
export function getPreviewWeatherParams(sceneId) {
  switch (sceneId) {
    case 'sunny':
      return { code: 0, isDay: 1, precipitation: 0, windSpeedKmh: 9, temperatureC: 24, label: 'Clear sky' };
    case 'partly-cloudy':
      return { code: 2, isDay: 1, precipitation: 0, windSpeedKmh: 16, temperatureC: 20, label: 'Partly cloudy' };
    case 'cloudy':
      return { code: 3, isDay: 1, precipitation: 0, windSpeedKmh: 20, temperatureC: 15, label: 'Overcast' };
    case 'rain':
      return { code: 63, isDay: 1, precipitation: 4.2, windSpeedKmh: 26, temperatureC: 12, label: 'Moderate rain' };
    case 'thunderstorm':
      return { code: 95, isDay: 0, precipitation: 11.4, windSpeedKmh: 42, temperatureC: 14, label: 'Thunderstorm' };
    case 'snow':
      return { code: 73, isDay: 1, precipitation: 2.1, windSpeedKmh: 18, temperatureC: -3, label: 'Moderate snowfall' };
    case 'fog':
      return { code: 45, isDay: 1, precipitation: 0, windSpeedKmh: 6, temperatureC: 9, label: 'Fog' };
    case 'night':
      return { code: 0, isDay: 0, precipitation: 0, windSpeedKmh: 8, temperatureC: 11, label: 'Clear night' };
    default:
      return { code: 0, isDay: 1, precipitation: 0, windSpeedKmh: 10, temperatureC: 20, label: 'Clear sky' };
  }
}
