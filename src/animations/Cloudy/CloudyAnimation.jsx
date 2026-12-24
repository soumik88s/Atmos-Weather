import React, { useRef } from 'react';
import { getQualityMultiplier, useCanvasLoop } from '../shared/useCanvasLoop';

export default function CloudyAnimation({
  quality = 'medium',
  windSpeedKmh = 18,
  reducedMotion = false,
  paused = false,
  isDark = true,
}) {
  const canvasRef = useRef(null);
  const qMul = getQualityMultiplier(quality);
  const cloudCount = Math.max(7, Math.round(13 * qMul));
  const speedBase = 8 + Math.min(24, windSpeedKmh * 0.45);

  useCanvasLoop({
    canvasRef,
    paused,
    reducedMotion,
    depsKey: `cloudy-${cloudCount}-${Math.round(speedBase)}-${isDark}`,
    initParticles: (width, height) => {
      const layers = [];
      for (let i = 0; i < cloudCount; i += 1) {
        const depth = i % 3;
        layers.push({
          x: Math.random() * (width + 520) - 260,
          y: height * (0.04 + depth * 0.2 + Math.random() * 0.24),
          rx: 120 + depth * 45 + Math.random() * 80,
          ry: 46 + depth * 18 + Math.random() * 24,
          speed: speedBase * (0.4 + depth * 0.3),
          alpha: isDark ? 0.1 + depth * 0.045 : 0.2 + depth * 0.09,
          shade: depth === 0 ? 18 : depth === 1 ? 36 : 54,
        });
      }
      return layers;
    },
    drawFrame: (ctx, width, height, dt, _elapsed, clouds) => {
      ctx.clearRect(0, 0, width, height);
      if (!clouds) return;

      for (let i = 0; i < clouds.length; i += 1) {
        const c = clouds[i];
        c.x += c.speed * dt;
        if (c.x - c.rx > width + 80) {
          c.x = -c.rx - 80;
        }

        const grad = ctx.createRadialGradient(c.x, c.y - c.ry * 0.2, c.ry * 0.2, c.x, c.y, c.rx);
        if (isDark) {
          grad.addColorStop(0, `rgba(170, 198, 222, ${(c.alpha * 1.1).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(30, 47, 67, 0)');
        } else {
          const base = 215 + Math.min(35, c.shade * 0.5);
          grad.addColorStop(0, `rgba(${Math.round(base)}, ${Math.round(base + 8)}, ${Math.round(base + 14)}, ${c.alpha.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(220, 232, 240, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  });

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="anim-cloud-slow absolute -top-12 inset-x-[-20%] h-80"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 50% 30%, rgba(140, 175, 204, 0.2), transparent 68%)'
            : 'radial-gradient(ellipse at 50% 30%, rgba(255, 255, 255, 0.4), transparent 68%)',
        }}
      />
      <div
        className="anim-cloud-mid absolute top-1/3 inset-x-[-20%] h-72 opacity-70"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 65% 50%, rgba(82, 118, 148, 0.22), transparent 72%)'
            : 'radial-gradient(ellipse at 65% 50%, rgba(205, 222, 235, 0.4), transparent 72%)',
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="weather-canvas-cloudy" />
    </div>
  );
}
