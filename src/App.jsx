import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';
import WeatherAnimationController from './animations/WeatherAnimationController';
import Header from './components/Header/Header';
import HeroWeather from './components/WeatherDisplay/HeroWeather';
import HourlyForecast from './components/HourlyForecast/HourlyForecast';
import DailyForecast from './components/DailyForecast/DailyForecast';
import WeatherDetails from './components/WeatherDetails/WeatherDetails';
import CompactWidget from './components/CompactWidget/CompactWidget';
import NavigationDrawer from './components/Navigation/NavigationDrawer';
import LocationSearchModal from './components/LocationSearch/LocationSearchModal';
import SettingsDrawer from './components/Settings/SettingsDrawer';
import Footer from './components/Footer/Footer';
import { LoadingSkeleton } from './components/shared/LoadingSkeleton';
import { useSettings } from './hooks/useSettings';
import { useLocation } from './hooks/useLocation';
import { useWeather } from './hooks/useWeather';
import {
  getPreviewWeatherParams,
  getWeatherAnimation,
  getWeatherCondition,
  getWeatherIcon,
  getWeatherIntensity,
  getWeatherTheme,
} from './utils/weatherClassifier';
import { setDesktopAlwaysOnTop, setDesktopCompactSize } from './utils/desktopBridge';

export default function App() {
  const { settings, updateSetting, toggleSetting, resetSettings } = useSettings();
  const {
    activeLocation,
    defaultLocation,
    favorites,
    recentLocations,
    locating,
    locationNotice,
    clearLocationNotice,
    selectLocation,
    toggleFavorite,
    isFavorite,
    setAsDefault,
    detectCurrentLocation,
  } = useLocation({ autoDetectOnStart: settings.autoLocation });

  const { weather, loading, refreshing, error, refresh } = useWeather(activeLocation, {
    refreshIntervalMinutes: settings.refreshIntervalMinutes,
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [previewScene, setPreviewScene] = useState(null);
  const [pageHidden, setPageHidden] = useState(false);

  // Track visibility state so CSS atmospheric animations pause on hidden tabs
  useEffect(() => {
    const onVis = () => setPageHidden(Boolean(document.hidden));
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Keyboard shortcuts: Ctrl/Cmd+K or '/' opens Search, 'R' refreshes when not typing
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (!typing && e.key === '/' && !searchOpen && !settingsOpen && !menuOpen) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (!typing && e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey && !searchOpen) {
        refresh();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, settingsOpen, menuOpen, refresh]);

  // Sync Tauri 2 native always-on-top & compact sizing
  useEffect(() => {
    setDesktopAlwaysOnTop(settings.alwaysOnTop);
  }, [settings.alwaysOnTop]);

  useEffect(() => {
    setDesktopCompactSize(settings.compactMode, settings.rememberWindowSize ? settings.savedWindowSize : null);
  }, [settings.compactMode, settings.rememberWindowSize, settings.savedWindowSize]);

  // Determine active environmental weather parameters (live Open-Meteo or explicit Atmosphere Preview)
  const sceneData = useMemo(() => {
    if (previewScene) {
      const p = getPreviewWeatherParams(previewScene);
      const condition = getWeatherCondition(p.code);
      const theme = getWeatherTheme(previewScene, settings.themeMode);
      return {
        scene: previewScene,
        intensity: getWeatherIntensity({
          code: p.code,
          precipitation: p.precipitation,
          windSpeedKmh: p.windSpeedKmh,
        }),
        windSpeedKmh: p.windSpeedKmh,
        icon: getWeatherIcon(p.code, p.isDay),
        condition: { ...condition, description: p.label, previewTempC: p.temperatureC },
        theme,
      };
    }

    const current = weather?.current;
    const code = current?.weatherCode ?? 1;
    const isDay = current?.isDay ?? 1;
    const precipitation = current?.precipitation ?? 0;
    const temperatureC = current?.temperature ?? null;
    const windSpeedKmh = current?.windSpeed ?? 12;

    const scene = current
      ? getWeatherAnimation({ code, isDay, precipitation, temperatureC, windSpeedKmh })
      : 'partly-cloudy';
    const condition = getWeatherCondition(code);
    const theme = getWeatherTheme(scene, settings.themeMode);
    const icon = getWeatherIcon(code, isDay);
    const intensity = getWeatherIntensity({ code, precipitation, windSpeedKmh });

    return { scene, intensity, windSpeedKmh, icon, condition, theme };
  }, [weather, previewScene, settings.themeMode]);

  // Synchronize CSS variables & dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-glass-tone', sceneData.theme.glassTone);
    root.setAttribute('data-reduced-motion', String(settings.reducedMotion));
    root.setAttribute('data-anim-paused', String(pageHidden || !settings.effectsEnabled));
    root.style.setProperty('--sky-top', sceneData.theme.skyTop);
    root.style.setProperty('--sky-mid', sceneData.theme.skyMid);
    root.style.setProperty('--sky-bottom', sceneData.theme.skyBottom);
    root.style.setProperty('--glass-opacity', String(settings.glassOpacity));
    root.style.setProperty('--intensity', String(settings.visualIntensity));
    if (sceneData.theme.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [sceneData.theme, settings.glassOpacity, settings.reducedMotion, settings.effectsEnabled, settings.visualIntensity, pageHidden]);

  const compactFrame = settings.desktopPreviewFrame && !settings.compactMode;

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden"
      data-testid="atmos-root"
      data-scene={sceneData.scene}
      data-theme-tone={sceneData.theme.glassTone}
    >
      {/* Living Cinematic Environmental Canvas */}
      <WeatherAnimationController
        scene={sceneData.scene}
        theme={sceneData.theme}
        intensity={sceneData.intensity}
        windSpeedKmh={sceneData.windSpeedKmh}
        quality={settings.animationQuality}
        reducedMotion={settings.reducedMotion}
        effectsEnabled={settings.effectsEnabled}
        visualIntensity={settings.visualIntensity}
      />

      {/* Foreground Glassmorphic Application Layer */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          locationName={weather?.location?.name || activeLocation?.name}
          isPreviewing={Boolean(previewScene)}
          previewLabel={sceneData.theme.label}
          onExitPreview={() => setPreviewScene(null)}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onRefresh={refresh}
          refreshing={refreshing}
          compactMode={settings.compactMode}
          onToggleCompact={() => toggleSetting('compactMode')}
        />

        <main
          className={`mx-auto w-full flex-1 px-4 py-5 sm:px-6 sm:py-7 ${
            compactFrame ? 'max-w-[440px]' : 'max-w-5xl'
          }`}
        >
          {/* Geolocation / Status notice */}
          {locationNotice ? (
            <div
              role="status"
              className="glass-panel mb-5 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm"
            >
              <span>{locationNotice.message}</span>
              <button
                type="button"
                onClick={clearLocationNotice}
                aria-label="Dismiss notice"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : null}

          {/* Error banner */}
          {error ? (
            <div
              role="alert"
              className="glass-panel mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-sm"
              style={{
                borderColor: 'var(--danger-text)',
                background: 'var(--danger-bg)',
                color: 'var(--danger-text)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={refresh}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-black/10 dark:hover:bg-white/10"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : null}

          {/* Main Dashboard vs Loading vs Compact Widget */}
          {loading && !weather ? (
            <LoadingSkeleton />
          ) : settings.compactMode && weather ? (
            <CompactWidget
              weather={weather}
              displayCondition={sceneData.condition}
              displayIcon={sceneData.icon}
              settings={settings}
              onExpand={() => updateSetting('compactMode', false)}
              onTogglePin={() => toggleSetting('alwaysOnTop')}
              onRefresh={refresh}
              onOpenSearch={() => setSearchOpen(true)}
              refreshing={refreshing}
            />
          ) : weather ? (
            <div className="space-y-6">
              <HeroWeather
                weather={weather}
                displayCondition={sceneData.condition}
                displayIcon={sceneData.icon}
                theme={sceneData.theme}
                settings={settings}
                isFav={isFavorite(weather.location)}
                onToggleFavorite={() => toggleFavorite(weather.location)}
                onLocateMe={() => detectCurrentLocation({ silentIfDenied: false })}
                locating={locating}
                isPreviewing={Boolean(previewScene)}
                compactFrame={compactFrame}
              />

              <HourlyForecast hourly={weather.hourly} unit={settings.temperatureUnit} />

              <div
                className={
                  compactFrame
                    ? 'space-y-6'
                    : 'grid items-stretch gap-6 lg:grid-cols-12'
                }
              >
                <div className={compactFrame ? '' : 'lg:col-span-6'}>
                  <DailyForecast daily={weather.daily} unit={settings.temperatureUnit} />
                </div>
                <div className={compactFrame ? '' : 'lg:col-span-6'}>
                  <WeatherDetails
                    current={weather.current}
                    windUnit={settings.windUnit}
                    compactFrame={compactFrame}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-[26px] p-8 text-center">
              <h2 className="font-display text-xl font-semibold">No weather data loaded</h2>
              <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                Search for a city or retry to load real-time forecasts from Open-Meteo.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={refresh}
                  className="rounded-xl px-5 py-2.5 text-sm font-medium"
                  style={{ background: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  Retry Connection
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="glass-subtile rounded-xl px-5 py-2.5 text-sm font-medium"
                >
                  Search City
                </button>
              </div>
            </div>
          )}
        </main>

        <Footer
          compactMode={settings.compactMode}
          onToggleCompact={() => toggleSetting('compactMode')}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onLocateMe={() => detectCurrentLocation({ silentIfDenied: false })}
          onRefresh={refresh}
          refreshing={refreshing}
          locating={locating}
        />
      </div>

      {/* Drawers & Modals */}
      <NavigationDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        activeLocation={activeLocation}
        favorites={favorites}
        recentLocations={recentLocations}
        onSelectLocation={selectLocation}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        previewScene={previewScene}
        onSetPreviewScene={setPreviewScene}
        settings={settings}
        onToggleSetting={toggleSetting}
        onUpdateSetting={updateSetting}
      />

      <LocationSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        activeLocation={activeLocation}
        defaultLocation={defaultLocation}
        favorites={favorites}
        recentLocations={recentLocations}
        onSelectLocation={selectLocation}
        onToggleFavorite={toggleFavorite}
        onSetDefault={setAsDefault}
        onLocateMe={() => detectCurrentLocation({ silentIfDenied: false })}
        locating={locating}
        locationNotice={locationNotice}
        reducedMotion={settings.reducedMotion}
      />

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSetting={updateSetting}
        onToggleSetting={toggleSetting}
        onResetSettings={resetSettings}
        defaultLocation={defaultLocation}
        onOpenSearch={() => setSearchOpen(true)}
      />
    </div>
  );
}
