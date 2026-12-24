import React from 'react';
import { Droplets } from 'lucide-react';
import { WeatherIcon } from '../shared/WeatherIcon';
import { getWeatherDescription, getWeatherIcon } from '../../utils/weatherClassifier';
import {
  formatTemperature,
  getPrecipitationProbabilityText,
  isValidNumber,
} from '../../utils/weatherHelpers';
import { formatDayLabel } from '../../utils/dateHelpers';

export default function DailyForecast({ daily = [], unit = 'C' }) {
  if (!daily.length) return null;

  // Compute global min/max across forecast days to plot relative temperature bars
  const validMins = daily.map((d) => d.tempMin).filter(isValidNumber);
  const validMaxs = daily.map((d) => d.tempMax).filter(isValidNumber);
  const overallMin = validMins.length ? Math.min(...validMins) : 0;
  const overallMax = validMaxs.length ? Math.max(...validMaxs) : 1;
  const span = Math.max(1, overallMax - overallMin);

  return (
    <section
      id="daily"
      aria-labelledby="daily-heading"
      className="glass-panel flex h-full flex-col rounded-[24px] p-5 sm:p-6"
    >
      <div className="mb-4">
        <h2 id="daily-heading" className="font-display text-lg font-semibold tracking-tight">
          7-Day Forecast
        </h2>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Daily temperature range & outlook
        </p>
      </div>

      <ul className="divide-y atmos-divider">
        {daily.map((day, idx) => {
          const label = formatDayLabel(day.date, idx);
          const desc = getWeatherDescription(day.weatherCode);
          const iconName = getWeatherIcon(day.weatherCode, true);
          const leftPct = isValidNumber(day.tempMin) ? ((day.tempMin - overallMin) / span) * 100 : 0;
          const widthPct =
            isValidNumber(day.tempMin) && isValidNumber(day.tempMax)
              ? Math.max(10, ((day.tempMax - day.tempMin) / span) * 100)
              : 0;
          const showRain = isValidNumber(day.precipitationProbabilityMax) && day.precipitationProbabilityMax >= 15;

          return (
            <li
              key={day.date || idx}
              className="grid grid-cols-[54px_minmax(0,1fr)_auto] items-center gap-3 py-3 first:pt-1 last:pb-1 sm:grid-cols-[56px_26px_minmax(0,1fr)_68px_68px]"
            >
              {/* Day label */}
              <span className={`text-sm ${idx === 0 ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>

              {/* Icon */}
              <div className="hidden items-center justify-center sm:flex" title={desc}>
                <WeatherIcon name={iconName} className="h-[18px] w-[18px]" strokeWidth={1.8} />
              </div>

              {/* Condition & rain chance */}
              <div className="flex min-w-0 items-center gap-2">
                <WeatherIcon name={iconName} className="h-4 w-4 shrink-0 sm:hidden" strokeWidth={1.8} />
                <div className="min-w-0">
                  <p className="truncate text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {desc}
                  </p>
                  {showRain ? (
                    <span
                      className="inline-flex items-center gap-1 text-[11px] font-medium font-telemetry"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      <Droplets className="h-2.5 w-2.5" aria-hidden="true" />
                      {getPrecipitationProbabilityText(day.precipitationProbabilityMax)}
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Relative temperature bar */}
              <div className="hidden items-center sm:flex" aria-hidden="true">
                <div
                  className="relative h-1.5 w-full overflow-hidden rounded-full"
                  style={{ background: 'var(--border-hairline)' }}
                >
                  <div
                    className="absolute inset-y-0 rounded-full"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(100 - leftPct, widthPct)}%`,
                      background: 'linear-gradient(90deg, #48CAE4 0%, #0077B6 100%)',
                    }}
                  />
                </div>
              </div>

              {/* Min / Max temps */}
              <div className="flex items-center justify-end gap-2 text-sm font-telemetry tabular-nums">
                <span style={{ color: 'var(--text-muted)' }}>
                  {formatTemperature(day.tempMin, unit)}
                </span>
                <span className="font-semibold">
                  {formatTemperature(day.tempMax, unit)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
