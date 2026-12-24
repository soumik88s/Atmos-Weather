import React from 'react';
import {
  LocateFixed,
  Minimize2,
  Maximize2,
  RefreshCw,
  Search,
  Settings,
} from 'lucide-react';

export default function Footer({
  compactMode,
  onToggleCompact,
  onOpenSearch,
  onOpenSettings,
  onLocateMe,
  onRefresh,
  refreshing,
  locating,
}) {
  return (
    <>
      {/* Calm attribution footer */}
      <footer
        className="mx-auto mt-8 mb-20 flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-xs sm:mb-8 sm:flex-row sm:px-6"
        style={{ color: 'var(--text-muted)' }}
      >
        <p>Atmos Weather · Every weather has a story.</p>
        <p>
          Live forecast data provided by{' '}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 transition-opacity hover:opacity-80"
          >
            Open-Meteo
          </a>
        </p>
      </footer>

      {/* Sticky bottom quick-action bar on compact/mobile viewports */}
      <nav
        aria-label="Quick weather actions"
        className="fixed inset-x-0 bottom-0 z-30 border-t px-2 py-1.5 atmos-divider sm:hidden"
        style={{
          background: 'var(--surface-glass-strong)',
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
        }}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-center">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium"
          >
            <Search className="h-[18px] w-[18px]" />
            <span>Search</span>
          </button>
          <button
            type="button"
            onClick={onLocateMe}
            disabled={locating}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium disabled:opacity-50"
          >
            <LocateFixed className="h-[18px] w-[18px]" />
            <span>Locate</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium disabled:opacity-50"
          >
            <RefreshCw className={`h-[18px] w-[18px] ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={onToggleCompact}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium"
          >
            {compactMode ? <Maximize2 className="h-[18px] w-[18px]" /> : <Minimize2 className="h-[18px] w-[18px]" />}
            <span>{compactMode ? 'Expand' : 'Widget'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium"
          >
            <Settings className="h-[18px] w-[18px]" />
            <span>Settings</span>
          </button>
        </div>
      </nav>
    </>
  );
}
