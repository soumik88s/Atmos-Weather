import React, { useRef } from 'react';
import { getQualityMultiplier, useCanvasLoop } from '../shared/useCanvasLoop';

export default function SnowAnimation({
  quality = 'medium',
  intensity = 0.7,
  windSpeedKmh = 14,
  reducedMotion = false,
  paused = false,
  isDark = false,
}) {
  const canvasRef = useRef(null);
  const qMul = getQualityMultiplier(quality);
  const flakeCount = Math.max(35, Math.round(135 * qMul * Math.max(0.45, intensity)));
  const windPush = 10 + Math.min(72, windSpeedKmh * 1.4);

  useCanvasLoop({
    canvasRef,
    paused,
    reducedMotion,
    depsKey: `snow-${flakeCount}-${Math.round(windPush)}-${isDark}`,
    initParticles: (width, height) => {
      const flakes = [];
      for (let i = 0; i < flakeCount; i += 1) {
        const layer = Math.random(); // 0 distant tiny -> 1 close large
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.2 + layer * 4.2,
          vy: 28 + layer * 78,
          swayAmp: 12 + layer * 28,
          swayFreq: 0.7 + Math.random() * 1.1,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.28 + layer * 0.62,
          drift: windPush * (0.35 + layer * 0.65),
        });
      }
      return flakes;
    },
    drawFrame: (ctx, width, height, dt, elapsed, flakes) => {
      ctx.clearRect(0, 0, width, height);
      if (!flakes) return;

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.x += (f.drift + Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp) * dt;

        if (f.y > height + 12) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 14) f.x = -12;
        if (f.x < -14) f.x = width + 12;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 252, 255, ${f.alpha.toFixed(3)})`;
        ctx.fill();
      }
    },
  });

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-x-0 top-0 h-1/2"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 50% 0%, rgba(180, 215, 240, 0.16), transparent 72%)'
            : 'radial-gradient(ellipse at 50% 0%, rgba(255, 255, 255, 0.42), transparent 72%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-44"
        style={{
          background: isDark
            ? 'linear-gradient(to top, rgba(16, 40, 62, 0.46), transparent)'
            : 'linear-gradient(to top, rgba(255, 255, 255, 0.36), transparent)',
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="weather-canvas-snow" />
    </div>
  );
}
