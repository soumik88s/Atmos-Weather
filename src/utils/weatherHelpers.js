/**
 * Formatting and unit conversion helpers.
 * Explicitly distinguishes missing/null data ("—") from valid zero values (0).
 */

export function isValidNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function convertTemperature(valueC, unit = 'C') {
  if (!isValidNumber(valueC)) return null;
  if (unit === 'F') {
    return (valueC * 9) / 5 + 32;
  }
  return valueC;
}

export function formatTemperature(valueC, unit = 'C', { withUnit = false, round = true } = {}) {
  const converted = convertTemperature(valueC, unit);
  if (converted === null) return '—';
  const num = round ? Math.round(converted) : Number(converted.toFixed(1));
  return withUnit ? `${num}°${unit}` : `${num}°`;
}

export function convertWindSpeed(valueKmh, unit = 'kmh') {
  if (!isValidNumber(valueKmh)) return null;
  switch (unit) {
    case 'mph':
      return valueKmh * 0.621371;
    case 'ms':
      return valueKmh / 3.6;
    case 'kn':
      return valueKmh * 0.539957;
    case 'kmh':
    default:
      return valueKmh;
  }
}

export function getWindUnitLabel(unit = 'kmh') {
  switch (unit) {
    case 'mph':
      return 'mph';
    case 'ms':
      return 'm/s';
    case 'kn':
      return 'kn';
    case 'kmh':
    default:
      return 'km/h';
  }
}

export function formatWindSpeed(valueKmh, unit = 'kmh') {
  const val = convertWindSpeed(valueKmh, unit);
  if (val === null) return '—';
  const digits = unit === 'ms' ? 1 : 0;
  return `${val.toFixed(digits)} ${getWindUnitLabel(unit)}`;
}

const COMPASS_POINTS = [
  'N', 'NNE', 'NE', 'ENE',
  'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW',
  'W', 'WNW', 'NW', 'NNW',
];

export function getWindDirectionLabel(degrees) {
  if (!isValidNumber(degrees)) return '—';
  const normalized = ((degrees % 360) + 360) % 360;
  const index = Math.round(normalized / 22.5) % 16;
  return COMPASS_POINTS[index];
}

export function formatVisibility(meters, windUnit = 'kmh') {
  if (!isValidNumber(meters)) return '—';
  if (windUnit === 'mph') {
    const miles = meters / 1609.344;
    return `${miles >= 10 ? Math.round(miles) : miles.toFixed(1)} mi`;
  }
  if (meters >= 1000) {
    const km = meters / 1000;
    return `${km >= 10 ? Math.round(km) : km.toFixed(1)} km`;
  }
  return `${Math.round(meters)} m`;
}

export function formatPressure(hpa) {
  if (!isValidNumber(hpa)) return '—';
  return `${Math.round(hpa)} hPa`;
}

export function formatHumidity(percent) {
  if (!isValidNumber(percent)) return '—';
  return `${Math.round(percent)}%`;
}

export function formatPrecipitation(mm) {
  if (!isValidNumber(mm)) return '—';
  if (mm === 0) return '0 mm';
  return `${mm < 10 ? mm.toFixed(1) : Math.round(mm)} mm`;
}

export function getUvCategory(uv) {
  if (!isValidNumber(uv)) return { label: 'Unavailable', valueText: '—' };
  const valueText = uv < 10 ? uv.toFixed(1).replace(/\.0$/, '') : String(Math.round(uv));
  if (uv < 3) return { label: 'Low', valueText };
  if (uv < 6) return { label: 'Moderate', valueText };
  if (uv < 8) return { label: 'High', valueText };
  if (uv < 11) return { label: 'Very High', valueText };
  return { label: 'Extreme', valueText };
}

export function getPrecipitationProbabilityText(value) {
  if (!isValidNumber(value)) return '—';
  return `${Math.round(value)}%`;
}
