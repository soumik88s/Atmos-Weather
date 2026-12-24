import React, { Suspense, lazy } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const SunnyAnimation = lazy(() => import('./Sunny/SunnyAnimation'));
const PartlyCloudyAnimation = lazy(() => import('./PartlyCloudy/PartlyCloudyAnimation'));
const CloudyAnimation = lazy(() => import('./Cloudy/CloudyAnimation'));
const RainAnimation = lazy(() => import('./Rain/RainAnimation'));
const ThunderstormAnimation = lazy(() => import('./Thunderstorm/ThunderstormAnimation'));
const SnowAnimation = lazy(() => import('./Snow/SnowAnimation'));
const FogAnimation = lazy(() => import('./Fog/FogAnimation'));
const NightAnimation = lazy(() => import('./Night/NightAnimation'));

/**
 * Centralized WeatherAnimationController.
 * Lazily mounts the active environmental animation scene, crossfades smoothly
 * between conditions, and enforces quality, intensity, and reduced-motion rules.
 */
export default function WeatherAnimationController({
  scene = 'sunny',
  theme,
  intensity = 0.65,
  windSpeedKmh = 12,
  quality = 'medium',
  reducedMotion = false,
  effectsEnabled = true,
  visualIntensity = 1,
}) {
  const paused = !effectsEnabled;
  const effectiveIntensity = Math.min(1, Math.max(0.2, intensity * visualIntensity));

  const renderScene = () => {
    const commonProps = {
      quality,
      intensity: effectiveIntensity,
      windSpeedKmh,
      reducedMotion,
      paused,
      isDark: Boolean(theme?.isDark),
    };

    switch (scene) {
      case 'sunny':
        return <SunnyAnimation {...commonProps} />;
      case 'partly-cloudy':
        return <PartlyCloudyAnimation {...commonProps} />;
      case 'cloudy':
        return <CloudyAnimation {...commonProps} />;
      case 'rain':
        return <RainAnimation {...commonProps} />;
      case 'thunderstorm':
        return <ThunderstormAnimation {...commonProps} />;
      case 'snow':
        return <SnowAnimation {...commonProps} />;
      case 'fog':
        return <FogAnimation {...commonProps} />;
      case 'night':
        return <NightAnimation {...commonProps} />;
      default:
        return <CloudyAnimation {...commonProps} />;
    }
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-700"
      data-scene={scene}
      aria-hidden="true"
      style={{
        background: `linear-gradient(168deg, ${theme?.skyTop || '#0077b6'} 0%, ${theme?.skyMid || '#3ca9da'} 52%, ${theme?.skyBottom || '#b9ecfa'} 100%)`,
      }}
    >
      {effectsEnabled ? (
        <Suspense fallback={null}>
          <AnimatePresence mode="wait">
            <motion.div
              key={scene}
              initial={{ opacity: 0 }}
              animate={{ opacity: Math.min(1, 0.55 + visualIntensity * 0.45) }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.15 : 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              {renderScene()}
            </motion.div>
          </AnimatePresence>
        </Suspense>
      ) : null}

      {/* Gentle atmospheric readability scrim */}
      <div
        className="absolute inset-0"
        style={{
          background: theme?.isDark
            ? 'radial-gradient(circle at 50% 20%, rgba(2, 16, 38, 0.08), rgba(2, 10, 24, 0.34))'
            : 'radial-gradient(circle at 50% 20%, rgba(255, 255, 255, 0.04), rgba(0, 62, 118, 0.14))',
        }}
      />
    </div>
  );
}
