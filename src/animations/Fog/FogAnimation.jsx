import React, { useRef } from 'react';
import { getQualityMultiplier, useCanvasLoop } from '../shared/useCanvasLoop';

export default function FogAnimation({
  quality = 'medium',
  reducedMotion = false,
  paused = false,
  isDark = false,
}) {
  const canvasRef = useRef(null);
  const qMul = getQualityMultiplier(quality);
  const mistCount = Math.max(8, Math.round(16 * qMul));

  useCanvasLoop({
    canvasRef,
    paused,
    reducedMotion,
    depsKey: `fog-${mistCount}-${isDark}`,
    initParticles: (width, height) => {
      const banks = [];
      for (let i = 0; i < mistCount; i += 1) {
        const depth = i / mistCount;
        banks.push({
          x: Math.random() * width,
          y: height * (0.1 + depth * 0.85),
          rx: 200 + Math.random() * 260,
          ry: 70 + Math.random() * 90,
          vx: (i % 2 === 0 ? 1 : -1) * (8 + Math.random() * 14),
          alpha: isDark ? 0.08 + Math.random() * 0.07 : 0.16 + Math.random() * 0.14,
        });
      }
      return banks;
    },
    drawFrame: (ctx, width, height, dt, _elapsed, banks) => {
      ctx.clearRect(0, 0, width, height);
      if (!banks) return;

      for (let i = 0; i < banks.length; i += 1) {
        const b = banks[i];
        b.x += b.vx * dt;
        if (b.x - b.rx > width + 80) b.x = -b.rx - 40;
        if (b.x + b.rx < -80) b.x = width + b.rx + 40;

        const grad = ctx.createRadialGradient(b.x, b.y, b.ry * 0.15, b.x, b.y, b.rx);
        if (isDark) {
          grad.addColorStop(0, `rgba(182, 206, 224, ${b.alpha.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(30, 48, 66, 0)');
        } else {
          grad.addColorStop(0, `rgba(244, 249, 252, ${b.alpha.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(220, 232, 240, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  });

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="anim-fog-layer absolute top-1/4 inset-x-[-20%] h-80"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse at 50% 50%, rgba(164, 194, 214, 0.18), transparent 72%)'
            : 'radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.46), transparent 72%)',
        }}
      />
      <div
        className="anim-fog-layer absolute bottom-10 inset-x-[-20%] h-88"
        style={{
          animationDelay: '-9s',
          background: isDark
            ? 'radial-gradient(ellipse at 40% 60%, rgba(130, 165, 190, 0.2), transparent 72%)'
            : 'radial-gradient(ellipse at 40% 60%, rgba(242, 248, 252, 0.54), transparent 72%)',
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="weather-canvas-fog" />
    </div>
  );
}
