import { useCallback, useEffect, useState } from 'react';

const SETTINGS_KEY = 'atmos_settings_v1';

export const DEFAULT_SETTINGS = {
  temperatureUnit: 'C', // 'C' | 'F'
  windUnit: 'kmh', // 'kmh' | 'mph' | 'ms' | 'kn'
  themeMode: 'auto', // 'auto' | 'light' | 'dark'
  autoLocation: false,
  refreshIntervalMinutes: 15, // 5 | 15 | 30 | 60
  animationQuality: 'high', // 'low' | 'medium' | 'high'
  reducedMotion: false,
  effectsEnabled: true,
  visualIntensity: 0.9, // 0.4 .. 1.0
  glassOpacity: 0.56, // 0.32 .. 0.84
  alwaysOnTop: false,
  compactMode: false,
  desktopPreviewFrame: false,
  rememberWindowSize: true,
  savedWindowSize: { width: 430, height: 650 },
};

function loadInitialSettings() {
  try {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return { ...DEFAULT_SETTINGS, reducedMotion: Boolean(prefersReduced) };
    }
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      savedWindowSize: {
        ...DEFAULT_SETTINGS.savedWindowSize,
        ...(parsed?.savedWindowSize || {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState(loadInitialSettings);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleSetting = useCallback((key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return {
    settings,
    updateSetting,
    toggleSetting,
    resetSettings,
  };
}
