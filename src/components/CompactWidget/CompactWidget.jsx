import React from 'react';
import { motion } from 'framer-motion';
import {
  Droplets,
  Maximize2,
  Pin,
  PinOff,
  RefreshCw,
  Search,
  Wind,
} from 'lucide-react';
import { WeatherIcon } from '../shared/WeatherIcon';
import {
  formatHumidity,
  formatTemperature,
  formatWindSpeed,
} from '../../utils/weatherHelpers';

export default function CompactWidget({
  weather,
  displayCondition,
  displayIcon,
  settings,
  onExpand,
  onTogglePin,
  onRefresh,
  onOpenSearch,
  refreshing,
}) {
  if (!weather) return null;
  const { location, current } = weather;
  const unit = settings.temperatureUnit;

  return (
    <motion.section
      initial={settings.reducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Compact weather widget"
      className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center justify-center px-4 py-8"
    >
      <div
        className="glass-panel-strong w-full max-w-[380px] rounded-[26px] p-5"
        data-always-on-top={settings.alwaysOnTop ? 'true' : 'false'}
      >
        {/* Top bar */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-semibold leading-tight">
              {location.name}
            </h1>
            <p className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
              {location.country || 'Live weather'}
              {settings.alwaysOnTop ? ' · Pinned on top' : ''}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Change city"
              title="Change city"
              className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePin}
              aria-label={settings.alwaysOnTop ? 'Disable always on top' : 'Keep window always on top'}
              aria-pressed={settings.alwaysOnTop}
              title={settings.alwaysOnTop ? 'Pinned on top' : 'Keep on top'}
              className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              {settings.alwaysOnTop ? (
                <Pin className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
              ) : (
                <PinOff className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="Refresh weather"
              title="Refresh"
              className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/10"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onExpand}
              aria-label="Expand full dashboard"
              title="Expand full view"
              className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main reading */}
        <div className="flex items-center justify-between gap-4 py-2">
          <div>
            <div className="font-display text-6xl font-light tracking-[-0.04em] tabular-nums leading-none">
              {formatTemperature(current.temperature, unit)}
              <span className="ml-0.5 align-super text-xl" style={{ color: 'var(--text-muted)' }}>
                {unit}
              </span>
            </div>
            <p className="mt-2 text-sm font-medium">{displayCondition.description}</p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl glass-subtile">
            <WeatherIcon name={displayIcon} className="h-9 w-9" strokeWidth={1.6} />
          </div>
        </div>

        {/* Quick stats */}
        <div
          className="mt-4 flex items-center justify-between border-t pt-3.5 text-xs tabular-nums atmos-divider"
          style={{ color: 'var(--text-secondary)' }}
        >
          <span>
            H {formatTemperature(current.tempMax, unit)} · L {formatTemperature(current.tempMin, unit)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Droplets className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            {formatHumidity(current.humidity)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Wind className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            {formatWindSpeed(current.windSpeed, settings.windUnit)}
          </span>
        </div>
      </div>
    </motion.section>
  );
}
