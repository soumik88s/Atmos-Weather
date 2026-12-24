import React from 'react';
import {
  CloudRain,
  Compass,
  Droplets,
  Eye,
  Gauge,
  SunMedium,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import {
  formatHumidity,
  formatPrecipitation,
  formatPressure,
  formatVisibility,
  formatWindSpeed,
  getUvCategory,
  getWindDirectionLabel,
  isValidNumber,
} from '../../utils/weatherHelpers';
import { formatClockFromIso } from '../../utils/dateHelpers';

export default function WeatherDetails({ current, windUnit = 'kmh', compactFrame = false }) {
  if (!current) return null;

  const uv = getUvCategory(current.uvIndex);
  const windDirection = getWindDirectionLabel(current.windDirection);
  const windDegrees = isValidNumber(current.windDirection) ? `${Math.round(current.windDirection)}°` : '—';

  const metrics = [
    {
      label: 'Humidity',
      value: formatHumidity(current.humidity),
      detail:
        isValidNumber(current.humidity)
          ? current.humidity >= 70
            ? 'Humid air'
            : current.humidity <= 30
              ? 'Dry air'
              : 'Comfortable'
          : 'No reading',
      Icon: Droplets,
    },
    {
      label: 'Wind Speed',
      value: formatWindSpeed(current.windSpeed, windUnit),
      detail: isValidNumber(current.windGusts)
        ? `Gusts ${formatWindSpeed(current.windGusts, windUnit)}`
        : 'Steady breeze',
      Icon: Wind,
    },
    {
      label: 'Direction',
      value: windDirection,
      detail: `Wind bearing ${windDegrees}`,
      Icon: Compass,
    },
    {
      label: 'Visibility',
      value: formatVisibility(current.visibility, windUnit),
      detail:
        isValidNumber(current.visibility)
          ? current.visibility >= 10000
            ? 'Clear horizon'
            : current.visibility >= 4000
              ? 'Moderate haze'
              : 'Low visibility'
          : 'No reading',
      Icon: Eye,
    },
    {
      label: 'Pressure',
      value: formatPressure(current.pressure),
      detail:
        isValidNumber(current.pressure)
          ? current.pressure >= 1020
            ? 'High pressure'
            : current.pressure <= 1004
              ? 'Low pressure'
              : 'Standard sea level'
          : 'No reading',
      Icon: Gauge,
    },
    {
      label: 'UV Index',
      value: uv.valueText,
      detail: uv.label,
      Icon: SunMedium,
    },
    {
      label: 'Precipitation',
      value: formatPrecipitation(current.precipitation),
      detail:
        isValidNumber(current.precipitation)
          ? current.precipitation === 0
            ? 'Dry right now'
            : 'Active rainfall'
          : 'No reading',
      Icon: CloudRain,
    },
    {
      label: 'Sunrise',
      value: formatClockFromIso(current.sunrise),
      detail: 'Local dawn',
      Icon: Sunrise,
    },
    {
      label: 'Sunset',
      value: formatClockFromIso(current.sunset),
      detail: 'Local dusk',
      Icon: Sunset,
    },
  ];

  return (
    <section
      id="details"
      aria-labelledby="details-heading"
      className="glass-panel flex h-full flex-col rounded-[24px] p-5 sm:p-6"
    >
      <div className="mb-4">
        <h2 id="details-heading" className="font-display text-lg font-semibold tracking-tight">
          Atmospheric Details
        </h2>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Live surface telemetry
        </p>
      </div>

      <div
        className={
          compactFrame
            ? 'grid flex-1 grid-cols-2 gap-3'
            : 'grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3'
        }
      >
        {metrics.map(({ label, value, detail, Icon }) => (
          <div key={label} className="glass-subtile flex flex-col justify-between gap-2.5 rounded-2xl p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                {label}
              </span>
              <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            </div>

            <div className="space-y-0.5">
              <p className="font-display text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
                {value}
              </p>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {detail}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
