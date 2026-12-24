import React from 'react';
import {
  Maximize2,
  Menu,
  Minus,
  RefreshCw,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { AtmosLogoMark } from '../shared/WeatherIcon';
import {
  closeDesktopWindow,
  isTauriRuntime,
  minimizeDesktopWindow,
  startWindowDragging,
} from '../../utils/desktopBridge';

export default function Header({
  locationName,
  isPreviewing,
  previewLabel,
  onExitPreview,
  onOpenMenu,
  onOpenSearch,
  onOpenSettings,
  onRefresh,
  refreshing = false,
  compactMode = false,
  onToggleCompact,
}) {
  const nativeWindow = isTauriRuntime();

  return (
    <header
      className="sticky top-0 z-30 border-b atmos-divider"
      style={{
        background: 'var(--surface-glass)',
        backdropFilter: 'blur(var(--glass-blur)) saturate(1.25)',
        WebkitBackdropFilter: 'blur(var(--glass-blur)) saturate(1.25)',
      }}
      onMouseDown={(e) => {
        if (nativeWindow && e.target === e.currentTarget) {
          startWindowDragging();
        }
      }}
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
        {/* Left: Brand Logo & Wordmark */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Menu className="h-5 w-5" />
          </button>

          <a
            href="#overview"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-offset-4"
            onMouseDown={(e) => {
              if (nativeWindow) e.stopPropagation();
            }}
          >
            <AtmosLogoMark className="h-7 w-7 shrink-0 drop-shadow-sm" />
            <span className="font-display text-lg font-semibold tracking-tight whitespace-nowrap">
              Atmos Weather
            </span>
          </a>
        </div>

        {/* Center: Clean unboxed current location / preview indicator on wider screens */}
        <div className="hidden min-w-0 flex-1 items-center justify-center md:flex">
          {isPreviewing ? (
            <button
              type="button"
              onClick={onExitPreview}
              className="flex items-center gap-2 text-xs font-medium whitespace-nowrap transition-opacity hover:opacity-80"
              style={{ color: 'var(--accent-primary)' }}
              aria-label={`Exit ${previewLabel} preview and return to live weather`}
            >
              <span>Preview: {previewLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="underline underline-offset-4">Return to live</span>
            </button>
          ) : locationName ? (
            <span
              className="truncate text-sm font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              {locationName}
            </span>
          ) : null}
        </div>

        {/* Right: Functional controls */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search locations"
            title="Search locations"
            className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh weather"
            title="Refresh weather"
            className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/10"
          >
            <RefreshCw className={`h-[18px] w-[18px] ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          {compactMode ? (
            <button
              type="button"
              onClick={onToggleCompact}
              aria-label="Expand full view"
              title="Expand full view"
              className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Maximize2 className="h-[17px] w-[17px]" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            title="Settings"
            className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Settings className="h-[18px] w-[18px]" />
          </button>

          {nativeWindow ? (
            <div className="ml-1 flex items-center gap-0.5 border-l pl-2 atmos-divider">
              <button
                type="button"
                onClick={minimizeDesktopWindow}
                aria-label="Minimize window"
                title="Minimize"
                className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-black/10 dark:hover:bg-white/10"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={closeDesktopWindow}
                aria-label="Close window"
                title="Close"
                className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-red-600 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Subtle preview strip on narrow screens when previewing an atmosphere */}
      {isPreviewing ? (
        <div
          className="flex items-center justify-between border-t px-4 py-1.5 text-xs atmos-divider md:hidden"
          style={{ color: 'var(--text-secondary)' }}
        >
          <span>Previewing {previewLabel} scene</span>
          <button
            type="button"
            onClick={onExitPreview}
            className="font-semibold underline underline-offset-4 whitespace-nowrap"
            style={{ color: 'var(--accent-primary)' }}
          >
            Return to live
          </button>
        </div>
      ) : null}
    </header>
  );
}
