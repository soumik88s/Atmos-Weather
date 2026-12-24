import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  LocateFixed,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { AnimatedNumber } from '../shared/AnimatedNumber';
import { WeatherIcon } from '../shared/WeatherIcon';
import {
  convertTemperature,
  formatTemperature,
  formatWindSpeed,
  getWindDirectionLabel,
} from '../../utils/weatherHelpers';
import {
  formatClockFromIso,
  formatLocalDateTime,
  formatUpdatedAgo,
  getDaylightProgress,
} from '../../utils/dateHelpers';

function DaylightArc({ currentIso, sunriseIso, sunsetIso, isDark }) {
  const progress = getDaylightProgress(currentIso, sunriseIso, sunsetIso);
  const ratio = progress === null ? 0.5 : progress;
  // Semi-circle path from x=16,y=74 to x=184,y=74 (radius 84)
  const angle = Math.PI * (1 - ratio);
  const cx = 100 + 80 * Math.cos(angle);
  const cy = 74 - 58 * Math.sin(angle);
  const isDaylight = progress !== null && progress > 0 && progress < 1;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
        <span>Daylight</span>
        <span className="font-telemetry">
          {progress === null ? '—' : isDaylight ? `${Math.round(ratio * 100)}%` : 'Night'}
        </span>
      </div>

      <svg viewBox="0 0 200 84" className="w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="sunArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isDark ? '#48CAE4' : '#0077B6'} stopOpacity="0.45" />
            <stop offset="50%" stopColor={isDark ? '#CAF0F8' : '#0284C7'} stopOpacity="0.95" />
            <stop offset="100%" stopColor={isDark ? '#48CAE4' : '#0077B6'} stopOpacity="0.45" />
          </linearGradient>
        </defs>
        {/* Horizon baseline */}
        <line
          x1="12"
          y1="74"
          x2="188"
          y2="74"
          stroke={isDark ? 'rgba(202,240,248,0.18)' : 'rgba(2,62,138,0.14)'}
          strokeWidth="1"
        />
        {/* Full dashed daylight track */}
        <path
          d="M 20 74 A 80 58 0 0 1 180 74"
          fill="none"
          stroke={isDark ? 'rgba(202,240,248,0.2)' : 'rgba(2,62,138,0.18)'}
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        {/* Active arc segment */}
        {isDaylight ? (
          <path
            d={`M 20 74 A 80 58 0 0 1 ${cx.toFixed(1)} ${cy.toFixed(1)}`}
            fill="none"
            stroke="url(#sunArcGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ) : null}
        {/* Sun / Moon orb indicator */}
        <circle
          cx={cx}
          cy={cy}
          r={isDaylight ? 6.5 : 5}
          fill={isDaylight ? (isDark ? '#FFF3C4' : '#F59E0B') : (isDark ? '#CAF0F8' : '#475569')}
          stroke={isDark ? '#0B2038' : '#FFFFFF'}
          strokeWidth="2"
        />
      </svg>

      <div className="flex items-center justify-between text-xs font-medium">
        <div className="flex items-center gap-1.5">
          <Sunrise className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
          <span className="font-telemetry">{formatClockFromIso(sunriseIso)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="font-telemetry">{formatClockFromIso(sunsetIso)}</span>
          <Sunset className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
        </div>
      </div>
    </div>
  );
}

export default function HeroWeather({
  weather,
  displayCondition,
  displayIcon,
  theme,
  settings,
  isFav,
  onToggleFavorite,
  onLocateMe,
  locating,
  isPreviewing = false,
  compactFrame = false,
}) {
  const [now, setNow] = useState(() => new Date());

  // Tick local city clock every 30s
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  if (!weather) return null;

  const { location, current, fetchedAt } = weather;
  const { date, time } = formatLocalDateTime(location.timezone, now);
  const unit = settings.temperatureUnit;
  const tempDisplay = convertTemperature(
    isPreviewing ? displayCondition.previewTempC ?? current.temperature : current.temperature,
    unit
  );
  const feelsLikeText = formatTemperature(current.apparentTemperature, unit, { withUnit: true });
  const maxText = formatTemperature(current.tempMax, unit);
  const minText = formatTemperature(current.tempMin, unit);
  const windText = formatWindSpeed(current.windSpeed, settings.windUnit);
  const windDir = getWindDirectionLabel(current.windDirection);
  const updatedText = formatUpdatedAgo(fetchedAt);

  return (
    <motion.section
      id="overview"
      aria-label="Current weather conditions"
      initial={settings.reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel rounded-[28px] p-6 sm:p-8"
    >
      <div
        className={
          compactFrame
            ? 'flex flex-col gap-6'
            : 'grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8'
        }
      >
        {/* Left: Primary Hero Weather Readout */}
        <div className={compactFrame ? 'flex flex-col justify-between' : 'flex flex-col justify-between lg:col-span-7'}>
          <div className="space-y-2">
            {/* Location Title & Action Affordances */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="font-display text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                  {location.name}
                </h1>
                <p
                  className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {[location.admin1, location.country].filter(Boolean).length > 0 ? (
                    <span>{[location.admin1, location.country].filter(Boolean).join(', ')}</span>
                  ) : null}
                  {[location.admin1, location.country].filter(Boolean).length > 0 ? (
                    <span aria-hidden="true">·</span>
                  ) : null}
                  <span className="font-telemetry text-xs">{time}</span>
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={onLocateMe}
                  disabled={locating}
                  aria-label="Detect my current location"
                  title="Use my current location"
                  className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/10"
                >
                  <LocateFixed className={`h-[18px] w-[18px] ${locating ? 'animate-pulse' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={onToggleFavorite}
                  aria-label={isFav ? `Remove ${location.name} from favorites` : `Save ${location.name} to favorites`}
                  aria-pressed={isFav}
                  title={isFav ? 'Remove from favorites' : 'Save to favorites'}
                  className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Bookmark
                    className="h-[18px] w-[18px]"
                    style={isFav ? { color: 'var(--accent-primary)', fill: 'var(--accent-primary)' } : undefined}
                  />
                </button>
              </div>
            </div>

            {/* Quiet unboxed date & update metadata */}
            <p
              className="flex flex-wrap items-center gap-x-2 text-xs"
              style={{ color: 'var(--text-muted)' }}
            >
              <span>{date}</span>
              {updatedText && !isPreviewing ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{updatedText}</span>
                </>
              ) : null}
            </p>
          </div>

          {/* Dominant Temperature & Weather Emblem */}
          <div className="my-5 flex items-center gap-5 sm:gap-6">
            <div
              className="flex items-start font-display text-[4.5rem] leading-none font-light tracking-[-0.04em] sm:text-[5.5rem]"
              data-testid="hero-temperature"
            >
              <AnimatedNumber
                value={tempDisplay}
                suffix="°"
                reducedMotion={settings.reducedMotion}
              />
              <span
                className="-ml-1 mt-2 text-2xl font-normal sm:text-3xl"
                style={{ color: 'var(--text-muted)' }}
              >
                {unit}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl glass-subtile sm:h-15 sm:w-15"
                aria-hidden="true"
              >
                <WeatherIcon name={displayIcon} className="h-8 w-8" strokeWidth={1.6} />
              </div>
              <span className="text-base font-medium leading-tight" data-testid="hero-condition">
                {displayCondition.description}
              </span>
            </div>
          </div>

          {/* High / Low / Feels Like Row (clean unboxed typographic separators) */}
          <div
            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4 text-sm atmos-divider"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span className="inline-flex items-center gap-1 font-medium tabular-nums">
              <ArrowUp className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
              High {maxText}
            </span>
            <span className="inline-flex items-center gap-1 font-medium tabular-nums">
              <ArrowDown className="h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
              Low {minText}
            </span>
            <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>·</span>
            <span className="tabular-nums">Feels like {feelsLikeText}</span>
            <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>·</span>
            <span className="tabular-nums">
              Wind {windText} {windDir !== '—' ? windDir : ''}
            </span>
          </div>
        </div>

        {/* Right: Calm Atmospheric Story & Daylight Arc */}
        <div
          className={
            compactFrame
              ? 'flex flex-col justify-between gap-5 border-t pt-5 atmos-divider'
              : 'flex flex-col justify-between gap-5 border-t pt-5 atmos-divider lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8'
          }
        >
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-wide" style={{ color: 'var(--text-muted)' }}>
              Atmosphere
            </p>
            <p className="font-display text-lg leading-snug font-medium text-balance sm:text-xl">
              {!isPreviewing && current.isDay === 0 && current.weatherCode === 3
                ? 'Quiet night sky resting beneath a soft overcast veil.'
                : !isPreviewing && current.isDay === 0 && current.weatherCode === 2
                  ? 'Scattered clouds drifting past faint evening starlight.'
                  : theme?.story || 'Every weather has a story.'}
            </p>
          </div>

          <DaylightArc
            currentIso={current.time}
            sunriseIso={current.sunrise}
            sunsetIso={current.sunset}
            isDark={theme?.isDark}
          />
        </div>
      </div>
    </motion.section>
  );
}
