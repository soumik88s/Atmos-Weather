import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Droplets } from 'lucide-react';
import { WeatherIcon } from '../shared/WeatherIcon';
import { getWeatherDescription, getWeatherIcon } from '../../utils/weatherClassifier';
import { formatTemperature, getPrecipitationProbabilityText, isValidNumber } from '../../utils/weatherHelpers';
import { formatHourLabel } from '../../utils/dateHelpers';

export default function HourlyForecast({ hourly = [], unit = 'C' }) {
  const scrollerRef = useRef(null);

  if (!hourly.length) return null;

  const scrollByAmount = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 280, behavior: 'smooth' });
  };

  return (
    <section
      id="hourly"
      aria-labelledby="hourly-heading"
      className="glass-panel rounded-[24px] p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 id="hourly-heading" className="font-display text-lg font-semibold tracking-tight">
            Hourly Forecast
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Next 24 hours
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll hourly forecast left"
            className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll hourly forecast right"
            className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="atmos-scroll flex gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory"
        role="list"
        aria-label="Hourly weather temperatures"
      >
        {hourly.map((hour, index) => {
          const isNow = index === 0;
          const iconName = getWeatherIcon(hour.weatherCode, hour.isDay);
          const desc = getWeatherDescription(hour.weatherCode);
          const hasRainChance = isValidNumber(hour.precipitationProbability) && hour.precipitationProbability >= 10;

          return (
            <div
              key={hour.time || index}
              role="listitem"
              className={`flex min-w-[76px] shrink-0 snap-start flex-col items-center justify-between gap-2.5 rounded-2xl px-2.5 py-3.5 text-center transition-colors ${
                isNow ? 'border' : 'glass-subtile'
              }`}
              style={
                isNow
                  ? {
                      background: 'var(--accent-tint)',
                      borderColor: 'var(--accent-primary)',
                    }
                  : undefined
              }
            >
              <span
                className="text-xs font-medium whitespace-nowrap font-telemetry"
                style={{ color: isNow ? 'var(--text-primary)' : 'var(--text-secondary)' }}
              >
                {formatHourLabel(hour.time, isNow)}
              </span>

              <div className="flex flex-col items-center gap-1" title={desc}>
                <WeatherIcon name={iconName} className="h-5 w-5" strokeWidth={1.8} />
                <span className="sr-only">{desc}</span>
                {hasRainChance ? (
                  <span
                    className="inline-flex items-center gap-0.5 text-[11px] font-medium font-telemetry"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <Droplets className="h-2.5 w-2.5" aria-hidden="true" />
                    {getPrecipitationProbabilityText(hour.precipitationProbability)}
                  </span>
                ) : (
                  <span className="h-[15px] text-[11px]" aria-hidden="true">
                    &nbsp;
                  </span>
                )}
              </div>

              <span className="font-display text-base font-semibold tabular-nums">
                {formatTemperature(hour.temperature, unit)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
