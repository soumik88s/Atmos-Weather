import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getWeatherAnimation,
  getWeatherCondition,
  getWeatherDescription,
  getWeatherIcon,
  getWeatherIntensity,
  getWeatherTheme,
} from './weatherClassifier.js';
import {
  convertTemperature,
  convertWindSpeed,
  formatPrecipitation,
  formatTemperature,
  formatVisibility,
  formatWindSpeed,
  getUvCategory,
  getWindDirectionLabel,
} from './weatherHelpers.js';
import {
  formatClockFromIso,
  formatDayLabel,
  formatHourLabel,
  getDaylightProgress,
} from './dateHelpers.js';
import { normalizeWeatherResponse } from '../services/weatherApi.js';

test('classifies official WMO codes accurately and handles unknown codes safely', () => {
  assert.equal(getWeatherCondition(0).condition, 'clear');
  assert.equal(getWeatherCondition(2).animation, 'partly-cloudy');
  assert.equal(getWeatherCondition(3).condition, 'overcast');
  assert.equal(getWeatherCondition(45).animation, 'fog');
  assert.equal(getWeatherCondition(63).animation, 'rain');
  assert.equal(getWeatherCondition(73).animation, 'snow');
  assert.equal(getWeatherCondition(95).animation, 'thunderstorm');
  assert.equal(getWeatherCondition(999).condition, 'unknown');
  assert.equal(getWeatherDescription(undefined), 'Conditions unavailable');
});

test('never displays sunny scene during a thunderstorm and applies night override properly', () => {
  assert.equal(getWeatherAnimation({ code: 95, isDay: 1 }), 'thunderstorm');
  assert.equal(getWeatherAnimation({ code: 95, isDay: 0 }), 'thunderstorm');
  assert.equal(getWeatherAnimation({ code: 0, isDay: 0 }), 'night');
  assert.equal(getWeatherAnimation({ code: 2, isDay: 0 }), 'night');
  assert.equal(getWeatherAnimation({ code: 0, isDay: 1 }), 'sunny');
  assert.equal(getWeatherAnimation({ code: 63, isDay: 0, precipitation: 4 }), 'rain');
  assert.equal(getWeatherAnimation({ code: 71, isDay: 0, temperatureC: -2 }), 'snow');
  assert.equal(getWeatherIcon(0, false), 'moon');
  assert.equal(getWeatherIcon(2, false), 'cloud-moon');
});

test('computes weather intensity and theme tone safely across light/dark modes', () => {
  const calm = getWeatherIntensity({ code: 0, precipitation: 0, windSpeedKmh: 5 });
  const storm = getWeatherIntensity({ code: 95, precipitation: 12, windSpeedKmh: 50 });
  assert.ok(storm > calm);
  assert.ok(storm <= 1);
  assert.equal(getWeatherTheme('night', 'light').glassTone, 'dark');
  assert.equal(getWeatherTheme('sunny', 'dark').glassTone, 'dark');
  assert.equal(getWeatherTheme('sunny', 'light').glassTone, 'light');
});

test('distinguishes missing null values from genuine zero values', () => {
  assert.equal(formatTemperature(null, 'C'), '—');
  assert.equal(formatTemperature(0, 'C'), '0°');
  assert.equal(formatTemperature(0, 'F', { withUnit: true }), '32°F');
  assert.equal(Math.round(convertTemperature(20, 'F')), 68);

  assert.equal(formatPrecipitation(null), '—');
  assert.equal(formatPrecipitation(0), '0 mm');
  assert.equal(formatPrecipitation(2.4), '2.4 mm');

  assert.equal(formatWindSpeed(null, 'kmh'), '—');
  assert.equal(formatWindSpeed(0, 'kmh'), '0 km/h');
  assert.ok(Math.abs(convertWindSpeed(36, 'ms') - 10) < 0.001);

  assert.equal(getWindDirectionLabel(0), 'N');
  assert.equal(getWindDirectionLabel(90), 'E');
  assert.equal(getWindDirectionLabel(225), 'SW');
  assert.equal(getWindDirectionLabel(null), '—');

  assert.equal(formatVisibility(10000, 'kmh'), '10 km');
  assert.equal(formatVisibility(804.67, 'mph'), '0.5 mi');
  assert.equal(getUvCategory(0).label, 'Low');
  assert.equal(getUvCategory(null).valueText, '—');
});

test('formats ISO timestamps and calculates daylight progression', () => {
  assert.equal(formatHourLabel('2026-04-20T00:00', false), '12 AM');
  assert.equal(formatHourLabel('2026-04-20T15:00', false), '3 PM');
  assert.equal(formatHourLabel('2026-04-20T15:00', true), 'Now');
  assert.equal(formatClockFromIso('2026-04-20T06:34'), '6:34 AM');
  assert.equal(formatDayLabel('2026-04-20', 0), 'Today');
  assert.equal(getDaylightProgress('2026-04-20T12:00', '2026-04-20T06:00', '2026-04-20T18:00'), 0.5);
  assert.equal(getDaylightProgress('2026-04-20T22:00', '2026-04-20T06:00', '2026-04-20T18:00'), 1);
});

test('normalizes Open-Meteo response payload and aligns hourly slot', () => {
  const normalized = normalizeWeatherResponse(
    {
      latitude: 37.77,
      longitude: -122.42,
      timezone: 'America/Los_Angeles',
      current: {
        time: '2026-04-20T14:00',
        temperature_2m: 18.4,
        relative_humidity_2m: 62,
        apparent_temperature: 17.8,
        is_day: 1,
        precipitation: 0,
        weather_code: 2,
        pressure_msl: 1016,
        wind_speed_10m: 14,
        wind_direction_10m: 270,
        wind_gusts_10m: 22,
      },
      hourly: {
        time: ['2026-04-20T13:00', '2026-04-20T14:00', '2026-04-20T15:00'],
        temperature_2m: [17, 18.4, 19],
        precipitation_probability: [0, 10, 20],
        weather_code: [1, 2, 2],
        visibility: [16000, 16000, 15000],
        uv_index: [5, 6, 4],
        is_day: [1, 1, 1],
      },
      daily: {
        time: ['2026-04-20'],
        weather_code: [2],
        temperature_2m_max: [20],
        temperature_2m_min: [11],
        sunrise: ['2026-04-20T06:24'],
        sunset: ['2026-04-20T19:49'],
        precipitation_probability_max: [20],
      },
    },
    { name: 'San Francisco', country: 'United States' }
  );

  assert.equal(normalized.location.name, 'San Francisco');
  assert.equal(normalized.current.visibility, 16000);
  assert.equal(normalized.current.uvIndex, 6);
  assert.equal(normalized.current.precipitation, 0);
  assert.equal(normalized.hourly[0].time, '2026-04-20T14:00');
  assert.equal(normalized.daily[0].tempMax, 20);
});
