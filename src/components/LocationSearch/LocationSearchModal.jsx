import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  Clock,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { searchLocations } from '../../services/geocodingApi';

export default function LocationSearchModal({
  open,
  onClose,
  activeLocation,
  defaultLocation,
  favorites = [],
  recentLocations = [],
  onSelectLocation,
  onToggleFavorite,
  onSetDefault,
  onLocateMe,
  locating = false,
  locationNotice = null,
  reducedMotion = false,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
      setSearchError(null);
      setHasSearched(false);
      return undefined;
    }

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError(null);
      setSearching(false);
      setHasSearched(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const items = await searchLocations(trimmed, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setResults(items);
          setHasSearched(true);
        }
      } catch (err) {
        if (err?.name === 'AbortError' || controller.signal.aborted) return;
        setSearchError(err?.message || 'Unable to search cities right now.');
        setHasSearched(true);
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 260);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const handleChoose = (loc) => {
    onSelectLocation(loc);
    onClose();
  };

  const renderLocationRow = (loc, iconType = 'pin') => {
    const isFav = favorites.some((f) => f.id === loc.id);
    const isDefault = defaultLocation?.id === loc.id;
    const isCurrent = activeLocation?.id === loc.id;
    const subtitle = [loc.admin1, loc.country].filter(Boolean).join(', ');

    return (
      <div
        key={`${iconType}-${loc.id}`}
        className="flex items-center gap-2 rounded-2xl p-1.5 transition-colors hover:bg-black/5 dark:hover:bg-white/10"
        style={isCurrent ? { background: 'var(--accent-tint)' } : undefined}
      >
        <button
          type="button"
          onClick={() => handleChoose(loc)}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2 text-left"
        >
          <span style={{ color: 'var(--accent-primary)' }}>
            {iconType === 'fav' ? (
              <Bookmark className="h-4 w-4" />
            ) : iconType === 'recent' ? (
              <Clock className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
            ) : (
              <MapPin className="h-4 w-4" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{loc.name}</span>
            {subtitle ? (
              <span className="block truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                {subtitle}
              </span>
            ) : null}
          </span>
          {isCurrent ? (
            <Check className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-label="Active location" />
          ) : null}
        </button>

        <div className="flex shrink-0 items-center gap-1 pr-1">
          <button
            type="button"
            onClick={() => onSetDefault(loc)}
            aria-label={isDefault ? `${loc.name} is your default city` : `Set ${loc.name} as default city`}
            title={isDefault ? 'Default city' : 'Set as default'}
            className="rounded-lg px-2 py-1 text-[11px] font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            style={{ color: isDefault ? 'var(--accent-primary)' : 'var(--text-muted)' }}
          >
            {isDefault ? 'Default' : 'Set default'}
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(loc)}
            aria-label={isFav ? `Remove ${loc.name} from favorites` : `Save ${loc.name} to favorites`}
            aria-pressed={isFav}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Bookmark
              className="h-4 w-4"
              style={isFav ? { color: 'var(--accent-primary)', fill: 'var(--accent-primary)' } : { color: 'var(--text-muted)' }}
            />
          </button>
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-12 pb-6 sm:pt-20"
          role="dialog"
          aria-modal="true"
          aria-labelledby="search-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
          />

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel-strong relative z-10 flex max-h-[82vh] w-full max-w-lg flex-col overflow-hidden rounded-[26px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b px-5 py-4 atmos-divider">
              <h2 id="search-modal-title" className="font-display text-lg font-semibold">
                Choose Location
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close location search"
                className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Search Input */}
            <div className="space-y-3 border-b p-4 atmos-divider">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4" style={{ color: 'var(--text-muted)' }} />
                <label htmlFor="city-search-input" className="sr-only">
                  Search city name
                </label>
                <input
                  id="city-search-input"
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search any city worldwide..."
                  className="w-full rounded-2xl border py-3 pl-10 pr-10 text-sm outline-none transition-colors"
                  style={{
                    background: 'var(--surface-glass-subtle)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                />
                {searching ? (
                  <Loader2 className="absolute right-3.5 h-4 w-4 animate-spin" style={{ color: 'var(--text-muted)' }} />
                ) : query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search query"
                    className="absolute right-2.5 flex h-7 w-7 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              <button
                type="button"
                onClick={async () => {
                  const found = await onLocateMe();
                  if (found) onClose();
                }}
                disabled={locating}
                className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition-colors disabled:opacity-60"
                style={{
                  background: 'var(--accent-tint)',
                  color: 'var(--accent-primary)',
                }}
              >
                <LocateFixed className={`h-4 w-4 ${locating ? 'animate-pulse' : ''}`} />
                {locating ? 'Detecting your location...' : 'Use my current location'}
              </button>

              {locationNotice ? (
                <p
                  className="rounded-xl px-3 py-2 text-xs"
                  role="status"
                  style={{
                    background: 'var(--warn-bg)',
                    color: 'var(--warn-text)',
                  }}
                >
                  {locationNotice.message}
                </p>
              ) : null}
            </div>

            {/* Results / Saved Lists */}
            <div className="atmos-scroll flex-1 space-y-5 overflow-y-auto p-4">
              {searchError ? (
                <p
                  className="rounded-xl px-3.5 py-3 text-sm"
                  role="alert"
                  style={{
                    background: 'var(--danger-bg)',
                    color: 'var(--danger-text)',
                  }}
                >
                  {searchError}
                </p>
              ) : null}

              {query.trim().length >= 2 ? (
                <div className="space-y-1">
                  <p className="mb-1.5 px-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    Search Results
                  </p>
                  {results.length > 0 ? (
                    results.map((item) => renderLocationRow(item, 'search'))
                  ) : !searching && hasSearched && !searchError ? (
                    <p className="px-2 py-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                      No cities matched &ldquo;{query.trim()}&rdquo;. Try checking the spelling.
                    </p>
                  ) : null}
                </div>
              ) : (
                <>
                  {favorites.length > 0 ? (
                    <div className="space-y-1">
                      <p className="mb-1.5 px-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                        Favorite Cities
                      </p>
                      {favorites.map((loc) => renderLocationRow(loc, 'fav'))}
                    </div>
                  ) : null}

                  {recentLocations.length > 0 ? (
                    <div className="space-y-1">
                      <p className="mb-1.5 px-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                        Recent Locations
                      </p>
                      {recentLocations.map((loc) => renderLocationRow(loc, 'recent'))}
                    </div>
                  ) : null}

                  {favorites.length === 0 && recentLocations.length === 0 ? (
                    <p className="px-3 py-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                      Type a city name above to switch live weather locations or save favorites.
                    </p>
                  ) : null}
                </>
              )}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
