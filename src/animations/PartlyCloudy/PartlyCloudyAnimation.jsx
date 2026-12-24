import React, { useRef } from 'react';
import { getQualityMultiplier, useCanvasLoop } from '../shared/useCanvasLoop';

export default function PartlyCloudyAnimation({
  quality = 'medium',
  windSpeedKmh = 14,
  reducedMotion = false,
  paused = false,
  isDark = false,
}) {
  const canvasRef = useRef(null);
  const qMul = getQualityMultiplier(quality);
  const cloudCount = Math.max(5, Math.round(9 * qMul));
  const speedBase = 10 + Math.min(28, windSpeedKmh * 0.55);

  useCanvasLoop({
    canvasRef,
    paused,
    reducedMotion,
    depsKey: `partly-${cloudCount}-${Math.round(speedBase)}-${isDark}`,
    initParticles: (width, height) => {
      const clouds = [];
      for (let i = 0; i < cloudCount; i += 1) {
        const layer = i % 3;
        clouds.push({
          x: Math.random() * (width + 420) - 210,
          y: height * (0.08 + (layer * 0.16) + Math.random() * 0.18),
          scale: 0.72 + layer * 0.28 + Math.random() * 0.25,
          speed: speedBase * (0.45 + layer * 0.35),
          alpha: isDark ? 0.13 + layer * 0.05 : 0.34 + layer * 0.14,
          puffs: [
            { dx: -75, dy: 8, rx: 68, ry: 32 },
            { dx: -20, dy: -18, rx: 80, ry: 46 },
            { dx: 48, dy: -6, rx: 72, ry: 38 },
            { dx: 102, dy: 12, rx: 58, ry: 28 },
          ],
        });
      }
      return clouds;
    },
    drawFrame: (ctx, width, height, dt, _elapsed, clouds) => {
      ctx.clearRect(0, 0, width, height);
      if (!clouds) return;

      for (let i = 0; i < clouds.length; i += 1) {
        const c = clouds[i];
        c.x += c.speed * dt;
        if (c.x > width + 280) {
          c.x = -280;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.scale, c.scale);
        ctx.fillStyle = isDark
          ? `rgba(180, 214, 238, ${c.alpha.toFixed(3)})`
          : `rgba(255, 255, 255, ${c.alpha.toFixed(3)})`;

        ctx.beginPath();
        for (let p = 0; p < c.puffs.length; p += 1) {
          const puff = c.puffs[p];
          ctx.moveTo(puff.dx + puff.rx, puff.dy);
          ctx.ellipse(puff.dx, puff.dy, puff.rx, puff.ry, 0, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }
    },
  });

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Filtered Sun Behind Clouds */}
      <div
        className="anim-halo absolute -top-24 right-4 h-[400px] w-[400px] rounded-full sm:right-16 sm:h-[480px] sm:w-[480px]"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(144, 224, 239, 0.25) 0%, rgba(0, 119, 182, 0.08) 50%, transparent 74%)'
            : 'radial-gradient(circle, rgba(255, 249, 212, 0.72) 0%, rgba(255, 236, 179, 0.28) 42%, transparent 72%)',
        }}
      />
      <div
        className="absolute top-12 right-16 h-24 w-24 rounded-full sm:h-28 sm:w-28"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(202, 240, 248, 0.65) 0%, rgba(72, 202, 228, 0.16) 72%, transparent 100%)'
            : 'radial-gradient(circle at 40% 40%, #fffef4 0%, #ffeaa0 48%, rgba(255, 234, 160, 0) 100%)',
        }}
      />
      {/* Ambient soft CSS depth cloud band */}
      <div
        className="anim-cloud-slow absolute -top-10 -left-16 h-64 w-[130%]"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 35% 50%, rgba(144, 224, 239, 0.14), transparent 65%)'
            : 'radial-gradient(ellipse at 35% 50%, rgba(255, 255, 255, 0.36), transparent 65%)',
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="weather-canvas-partly-cloudy" />
    </div>
  );
}
