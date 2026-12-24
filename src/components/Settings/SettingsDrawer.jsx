import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';
import { AtmosLogoMark } from '../shared/WeatherIcon';
import { isTauriRuntime } from '../../utils/desktopBridge';

const TABS = [
  { id: 'general', label: 'General' },
  { id: 'animation', label: 'Animation' },
  { id: 'window', label: 'Window' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'about', label: 'About' },
];

function Segmented({ label, options, value, onChange }) {
  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium">{label}</span>
      <div
        className="grid gap-1 rounded-xl p-1"
        style={{
          gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
          background: 'var(--surface-glass-subtle)',
          border: '1px solid var(--border-hairline)',
        }}
        role="group"
        aria-label={label}
      >
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={active}
              className="rounded-lg px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap"
              style={
                active
                  ? {
                      background: 'var(--accent-primary)',
                      color: 'var(--accent-contrast)',
                    }
                  : { color: 'var(--text-secondary)' }
              }
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ToggleRow({ label, description, checked, onToggle }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {description ? (
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            {description}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className="relative mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors"
        style={{
          background: checked ? 'var(--accent-primary)' : 'var(--border-hairline)',
        }}
      >
        <span
          className="h-5 w-5 rounded-full bg-white shadow transition-transform"
          style={{
            transform: checked ? 'translateX(20px)' : 'translateX(0px)',
          }}
        />
      </button>
    </div>
  );
}

export default function SettingsDrawer({
  open,
  onClose,
  settings,
  onUpdateSetting,
  onToggleSetting,
  onResetSettings,
  defaultLocation,
  onOpenSearch,
}) {
  const [activeTab, setActiveTab] = useState('general');
  const nativeWindow = isTauriRuntime();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: settings.reducedMotion ? 0.1 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel-strong relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b px-5 py-4 atmos-divider">
              <h2 id="settings-title" className="font-display text-lg font-semibold">
                Settings
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Category Tabs */}
            <div className="atmos-scroll flex gap-1 overflow-x-auto border-b px-4 py-2.5 atmos-divider">
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors"
                    style={
                      active
                        ? {
                            background: 'var(--accent-tint)',
                            color: 'var(--accent-primary)',
                          }
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="atmos-scroll flex-1 space-y-6 overflow-y-auto p-5">
              {activeTab === 'general' ? (
                <>
                  <Segmented
                    label="Temperature Unit"
                    value={settings.temperatureUnit}
                    onChange={(v) => onUpdateSetting('temperatureUnit', v)}
                    options={[
                      { value: 'C', label: 'Celsius (°C)' },
                      { value: 'F', label: 'Fahrenheit (°F)' },
                    ]}
                  />

                  <Segmented
                    label="Wind Speed Unit"
                    value={settings.windUnit}
                    onChange={(v) => onUpdateSetting('windUnit', v)}
                    options={[
                      { value: 'kmh', label: 'km/h' },
                      { value: 'mph', label: 'mph' },
                      { value: 'ms', label: 'm/s' },
                      { value: 'kn', label: 'knots' },
                    ]}
                  />

                  <Segmented
                    label="Auto-Refresh Interval"
                    value={settings.refreshIntervalMinutes}
                    onChange={(v) => onUpdateSetting('refreshIntervalMinutes', v)}
                    options={[
                      { value: 5, label: '5 min' },
                      { value: 15, label: '15 min' },
                      { value: 30, label: '30 min' },
                      { value: 60, label: '60 min' },
                    ]}
                  />

                  <div className="glass-subtile flex items-center justify-between rounded-2xl p-4">
                    <div>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Default Location
                      </p>
                      <p className="text-sm font-medium">
                        {defaultLocation?.name}
                        {defaultLocation?.country ? `, ${defaultLocation.country}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSearch();
                      }}
                      className="text-xs font-semibold hover:underline"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      Change
                    </button>
                  </div>

                  <ToggleRow
                    label="Detect location on launch"
                    description="Automatically request device coordinates if permission was not declined."
                    checked={settings.autoLocation}
                    onToggle={() => onToggleSetting('autoLocation')}
                  />
                </>
              ) : null}

              {activeTab === 'animation' ? (
                <>
                  <Segmented
                    label="Animation Quality"
                    value={settings.animationQuality}
                    onChange={(v) => onUpdateSetting('animationQuality', v)}
                    options={[
                      { value: 'low', label: 'Low' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'high', label: 'High' },
                    ]}
                  />

                  <ToggleRow
                    label="Environmental effects"
                    description="Render live sky gradients, sun rays, clouds, rain, lightning, snow, fog, and starfields."
                    checked={settings.effectsEnabled}
                    onToggle={() => onToggleSetting('effectsEnabled')}
                  />

                  <ToggleRow
                    label="Reduced motion"
                    description="Minimize movement, lightning flashes, and counter transitions for comfort."
                    checked={settings.reducedMotion}
                    onToggle={() => onToggleSetting('reducedMotion')}
                  />

                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-sm">
                      <label htmlFor="visual-intensity-slider" className="font-medium">
                        Particle & lighting intensity
                      </label>
                      <span className="font-telemetry text-xs" style={{ color: 'var(--text-muted)' }}>
                        {Math.round(settings.visualIntensity * 100)}%
                      </span>
                    </div>
                    <input
                      id="visual-intensity-slider"
                      type="range"
                      min="0.4"
                      max="1"
                      step="0.05"
                      value={settings.visualIntensity}
                      onChange={(e) => onUpdateSetting('visualIntensity', Number(e.target.value))}
                      className="atmos-range"
                    />
                  </div>
                </>
              ) : null}

              {activeTab === 'window' ? (
                <>
                  <ToggleRow
                    label="Compact widget mode"
                    description="Collapse dashboard into a serene floating weather card."
                    checked={settings.compactMode}
                    onToggle={() => onToggleSetting('compactMode')}
                  />

                  <ToggleRow
                    label="Always on top"
                    description={
                      nativeWindow
                        ? 'Pin Atmos Weather above other Windows desktop apps.'
                        : 'Saves pin preference for the Windows desktop Tauri 2 shell.'
                    }
                    checked={settings.alwaysOnTop}
                    onToggle={() => onToggleSetting('alwaysOnTop')}
                  />

                  <ToggleRow
                    label="Remember window dimensions"
                    description="Restore your preferred desktop window size on next launch."
                    checked={settings.rememberWindowSize}
                    onToggle={() => onToggleSetting('rememberWindowSize')}
                  />

                  <ToggleRow
                    label="Preview 430 × 650 desktop frame"
                    description="Preview the default Windows desktop proportions inside wider browser screens."
                    checked={settings.desktopPreviewFrame}
                    onToggle={() => onToggleSetting('desktopPreviewFrame')}
                  />
                </>
              ) : null}

              {activeTab === 'appearance' ? (
                <>
                  <Segmented
                    label="Theme Mode"
                    value={settings.themeMode}
                    onChange={(v) => onUpdateSetting('themeMode', v)}
                    options={[
                      { value: 'auto', label: 'Auto' },
                      { value: 'light', label: 'Light' },
                      { value: 'dark', label: 'Dark' },
                    ]}
                  />

                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-sm">
                      <label htmlFor="glass-opacity-slider" className="font-medium">
                        Glass opacity
                      </label>
                      <span className="font-telemetry text-xs" style={{ color: 'var(--text-muted)' }}>
                        {Math.round(settings.glassOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      id="glass-opacity-slider"
                      type="range"
                      min="0.32"
                      max="0.84"
                      step="0.02"
                      value={settings.glassOpacity}
                      onChange={(e) => onUpdateSetting('glassOpacity', Number(e.target.value))}
                      className="atmos-range"
                    />
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Lower opacity reveals more of the living sky; higher opacity increases text contrast.
                    </p>
                  </div>
                </>
              ) : null}

              {activeTab === 'about' ? (
                <div className="space-y-5">
                  <div className="flex items-center gap-3.5">
                    <AtmosLogoMark className="h-12 w-12" />
                    <div>
                      <h3 className="font-display text-xl font-semibold">Atmos Weather</h3>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        Version 1.0.0 · Every weather has a story.
                      </p>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    A lightweight, cinematic Windows desktop weather experience powered by live meteorological telemetry and real-time atmospheric Canvas rendering.
                  </p>

                  <dl className="divide-y rounded-2xl glass-subtile px-4 text-sm atmos-divider">
                    <div className="flex justify-between py-3">
                      <dt style={{ color: 'var(--text-muted)' }}>Weather Provider</dt>
                      <dd className="font-medium">Open-Meteo API</dd>
                    </div>
                    <div className="flex justify-between py-3">
                      <dt style={{ color: 'var(--text-muted)' }}>Geocoding</dt>
                      <dd className="font-medium">Open-Meteo Geocoding</dd>
                    </div>
                    <div className="flex justify-between py-3">
                      <dt style={{ color: 'var(--text-muted)' }}>Desktop Shell</dt>
                      <dd className="font-medium">Tauri 2 (Rust · Windows)</dd>
                    </div>
                    <div className="flex justify-between py-3">
                      <dt style={{ color: 'var(--text-muted)' }}>Runtime</dt>
                      <dd className="font-medium">{nativeWindow ? 'Native Windows Window' : 'Web Preview'}</dd>
                    </div>
                  </dl>
                </div>
              ) : null}
            </div>

            {/* Footer reset */}
            <div className="border-t p-4 atmos-divider">
              <button
                type="button"
                onClick={onResetSettings}
                className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                style={{ color: 'var(--text-secondary)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset preferences to defaults
              </button>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
