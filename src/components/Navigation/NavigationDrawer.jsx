import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Clock,
  Compass,
  LayoutTemplate,
  MapPin,
  Minimize2,
  Moon,
  Pin,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { WEATHER_SCENES } from '../../utils/weatherClassifier';
import { AtmosLogoMark } from '../shared/WeatherIcon';

export default function NavigationDrawer({
  open,
  onClose,
  activeLocation,
  favorites = [],
  recentLocations = [],
  onSelectLocation,
  onOpenSearch,
  onOpenSettings,
  previewScene,
  onSetPreviewScene,
  settings,
  onToggleSetting,
  onUpdateSetting,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const jumpTo = (id) => {
    onClose();
    if (settings.compactMode) {
      onUpdateSetting('compactMode', false);
    }
    window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: settings.reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }, 120);
  };

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Atmos Weather navigation menu"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
          />

          {/* Panel */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: settings.reducedMotion ? 0.1 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel-strong atmos-scroll relative z-10 flex h-full w-full max-w-[330px] flex-col overflow-y-auto p-5"
          >
            {/* Header */}
            <div className="mb-5 flex items-center justify-between border-b pb-4 atmos-divider">
              <div className="flex items-center gap-2.5">
                <AtmosLogoMark className="h-7 w-7" />
                <div>
                  <p className="font-display text-base font-semibold leading-tight">Atmos Weather</p>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Every weather has a story.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Section Navigation */}
            <nav aria-label="Dashboard sections" className="mb-5 space-y-1">
              <p className="mb-2 px-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Sections
              </p>
              {[
                { id: 'overview', label: 'Current Weather' },
                { id: 'hourly', label: 'Hourly Forecast' },
                { id: 'daily', label: '7-Day Forecast' },
                { id: 'details', label: 'Atmospheric Details' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpTo(item.id)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Compass className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Saved Locations */}
            <div className="mb-5 border-t pt-4 atmos-divider">
              <div className="mb-2 flex items-center justify-between px-2">
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Saved Locations
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSearch();
                  }}
                  className="text-xs font-semibold hover:underline"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Search
                </button>
              </div>

              {favorites.length === 0 && recentLocations.length === 0 ? (
                <p className="px-2 py-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Bookmark cities to switch between them quickly.
                </p>
              ) : (
                <div className="space-y-1">
                  {favorites.map((loc) => {
                    const isActive = activeLocation?.id === loc.id;
                    return (
                      <button
                        key={`fav-${loc.id}`}
                        type="button"
                        onClick={() => {
                          onSelectLocation(loc);
                          onClose();
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                        style={isActive ? { background: 'var(--accent-tint)' } : undefined}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Bookmark className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                          <span className="truncate font-medium">{loc.name}</span>
                        </span>
                        <span className="truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {loc.country}
                        </span>
                      </button>
                    );
                  })}

                  {recentLocations
                    .filter((r) => !favorites.some((f) => f.id === r.id))
                    .slice(0, 4)
                    .map((loc) => {
                      const isActive = activeLocation?.id === loc.id;
                      return (
                        <button
                          key={`rec-${loc.id}`}
                          type="button"
                          onClick={() => {
                            onSelectLocation(loc);
                            onClose();
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                          style={isActive ? { background: 'var(--accent-tint)' } : undefined}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {loc.isCurrentGps ? (
                              <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                            ) : (
                              <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                            )}
                            <span className="truncate">{loc.name}</span>
                          </span>
                          <span className="truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            {loc.country}
                          </span>
                        </button>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Atmosphere Scene Preview */}
            <div className="mb-5 border-t pt-4 atmos-divider">
              <div className="mb-2 flex items-center justify-between px-2">
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Atmosphere Preview
                </p>
                {previewScene ? (
                  <button
                    type="button"
                    onClick={() => onSetPreviewScene(null)}
                    className="text-xs font-semibold hover:underline"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    Live
                  </button>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-1.5 px-1">
                {WEATHER_SCENES.map((scene) => {
                  const active = previewScene === scene.id;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => onSetPreviewScene(active ? null : scene.id)}
                      aria-pressed={active}
                      className={`rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors border ${
                        active ? '' : 'border-transparent glass-subtile hover:bg-black/5 dark:hover:bg-white/10'
                      }`}
                      style={
                        active
                          ? {
                              background: 'var(--accent-tint)',
                              borderColor: 'var(--accent-primary)',
                              color: 'var(--text-primary)',
                            }
                          : undefined
                      }
                    >
                      {scene.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 px-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Preview any sky scene visually without replacing live forecast readings.
              </p>
            </div>

            {/* Quick Mode Toggles */}
            <div className="mt-auto space-y-1.5 border-t pt-4 atmos-divider">
              <button
                type="button"
                onClick={() =>
                  onUpdateSetting('themeMode', settings.themeMode === 'dark' ? 'light' : 'dark')
                }
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              >
                <span className="flex items-center gap-2.5">
                  {settings.themeMode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  Theme
                </span>
                <span className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>
                  {settings.themeMode}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleSetting('compactMode');
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              >
                <span className="flex items-center gap-2.5">
                  <Minimize2 className="h-4 w-4" />
                  Compact widget
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {settings.compactMode ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSetting('desktopPreviewFrame')}
                className="hidden w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-black/5 lg:flex dark:hover:bg-white/10"
              >
                <span className="flex items-center gap-2.5">
                  <LayoutTemplate className="h-4 w-4" />
                  Desktop window frame
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {settings.desktopPreviewFrame ? '430px' : 'Full'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSetting('alwaysOnTop')}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              >
                <span className="flex items-center gap-2.5">
                  <Pin className="h-4 w-4" />
                  Always on top
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {settings.alwaysOnTop ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              >
                <Settings className="h-4 w-4" />
                Open Settings
              </button>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
