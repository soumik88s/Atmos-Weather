import React, { useRef } from 'react';
import { getQualityMultiplier, useCanvasLoop } from '../shared/useCanvasLoop';

export default function SunnyAnimation({
  quality = 'medium',
  intensity = 0.7,
  reducedMotion = false,
  paused = false,
  isDark = false,
}) {
  const canvasRef = useRef(null);
  const qMul = getQualityMultiplier(quality);
  const particleCount = Math.max(12, Math.round(38 * qMul * Math.max(0.5, intensity)));

  useCanvasLoop({
    canvasRef,
    paused,
    reducedMotion,
    depsKey: `sunny-${particleCount}-${isDark}`,
    initParticles: (width, height) => {
      const motes = [];
      for (let i = 0; i < particleCount; i += 1) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.1 + Math.random() * 2.8,
          vx: 4 + Math.random() * 8,
          vy: -3 - Math.random() * 7,
          alpha: 0.14 + Math.random() * 0.34,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.1,
        });
      }
      return motes;
    },
    drawFrame: (ctx, width, height, dt, elapsed, motes) => {
      ctx.clearRect(0, 0, width, height);
      if (!motes) return;

      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt + Math.sin(elapsed * m.speed + m.phase) * 0.22;

        if (m.x > width + 10) m.x = -10;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }

        const pulse = 0.72 + Math.sin(elapsed * m.speed + m.phase) * 0.28;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(144, 224, 239, ${(m.alpha * pulse * 0.7).toFixed(3)})`
          : `rgba(255, 250, 225, ${(m.alpha * pulse).toFixed(3)})`;
        ctx.fill();
      }
    },
  });

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Radiant Atmospheric Sun Halo */}
      <div
        className="anim-halo absolute -top-28 -right-24 h-[460px] w-[460px] rounded-full sm:h-[560px] sm:w-[560px]"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(72, 202, 228, 0.34) 0%, rgba(0, 119, 182, 0.14) 44%, transparent 72%)'
            : 'radial-gradient(circle, rgba(255, 247, 205, 0.76) 0%, rgba(255, 226, 148, 0.32) 38%, rgba(144, 224, 239, 0.12) 62%, transparent 76%)',
        }}
      />

      {/* Slowly Rotating Sunlight Rays */}
      <div
        className="anim-spin-slow absolute -top-56 -right-52 h-[760px] w-[760px] opacity-35 sm:h-[900px] sm:w-[900px]"
        style={{
          background: isDark
            ? 'conic-gradient(from 0deg, transparent 0deg, rgba(144, 224, 239, 0.12) 12deg, transparent 28deg, transparent 70deg, rgba(72, 202, 228, 0.12) 86deg, transparent 102deg, transparent 150deg, rgba(144, 224, 239, 0.08) 172deg, transparent 190deg, transparent 245deg, rgba(202, 240, 248, 0.1) 264deg, transparent 284deg, transparent 360deg)'
            : 'conic-gradient(from 0deg, transparent 0deg, rgba(255, 250, 214, 0.45) 14deg, transparent 30deg, transparent 62deg, rgba(255, 244, 198, 0.34) 76deg, transparent 92deg, transparent 132deg, rgba(255, 252, 224, 0.38) 148deg, transparent 164deg, transparent 210deg, rgba(255, 242, 192, 0.3) 226deg, transparent 242deg, transparent 288deg, rgba(255, 249, 214, 0.4) 304deg, transparent 322deg, transparent 360deg)',
          maskImage: 'radial-gradient(circle, black 12%, transparent 66%)',
          WebkitMaskImage: 'radial-gradient(circle, black 12%, transparent 66%)',
        }}
      />

      {/* Sun Core Disc */}
      <div
        className="absolute top-8 right-10 h-28 w-28 rounded-full sm:top-10 sm:right-14 sm:h-36 sm:w-36"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 38% 38%, rgba(202, 240, 248, 0.85) 0%, rgba(72, 202, 228, 0.45) 56%, rgba(0, 119, 182, 0) 100%)'
            : 'radial-gradient(circle at 36% 36%, #fffdf0 0%, #ffefad 42%, rgba(255, 218, 128, 0.5) 70%, rgba(255, 218, 128, 0) 100%)',
          filter: 'blur(1px)',
        }}
      />

      {/* Warm atmospheric wash along lower horizon */}
      <div
        className="absolute inset-x-0 bottom-0 h-2/5"
        style={{
          background: isDark
            ? 'linear-gradient(to top, rgba(2, 24, 52, 0.42), transparent)'
            : 'linear-gradient(to top, rgba(255, 255, 255, 0.24), transparent)',
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="weather-canvas-sunny" />
    </div>
  );
}
