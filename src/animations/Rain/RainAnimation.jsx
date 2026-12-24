import React, { useRef } from 'react';
import { getQualityMultiplier, useCanvasLoop } from '../shared/useCanvasLoop';

export default function RainAnimation({
  quality = 'medium',
  intensity = 0.65,
  windSpeedKmh = 22,
  reducedMotion = false,
  paused = false,
}) {
  const canvasRef = useRef(null);
  const qMul = getQualityMultiplier(quality);
  const dropCount = Math.max(40, Math.round(165 * qMul * Math.max(0.45, intensity)));
  const glassCount = quality === 'low' ? 0 : Math.round(18 * qMul * Math.max(0.5, intensity));
  const windAngle = Math.min(260, 48 + windSpeedKmh * 3.8);

  useCanvasLoop({
    canvasRef,
    paused,
    reducedMotion,
    depsKey: `rain-${dropCount}-${glassCount}-${Math.round(windAngle)}`,
    initParticles: (width, height) => {
      const drops = [];
      for (let i = 0; i < dropCount; i += 1) {
        const layer = Math.random(); // 0 = distant, 1 = foreground
        drops.push({
          x: Math.random() * (width + 180) - 90,
          y: Math.random() * height,
          len: 10 + layer * 22,
          speed: 440 + layer * 520,
          width: 0.7 + layer * 1.15,
          alpha: 0.14 + layer * 0.34,
          driftFactor: 0.5 + layer * 0.65,
        });
      }

      const glassDrops = [];
      for (let i = 0; i < glassCount; i += 1) {
        glassDrops.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.5 + Math.random() * 2.8,
          speed: 12 + Math.random() * 34,
          alpha: 0.12 + Math.random() * 0.18,
          delay: Math.random() * 4,
        });
      }

      return { drops, glassDrops };
    },
    drawFrame: (ctx, width, height, dt, _elapsed, state) => {
      ctx.clearRect(0, 0, width, height);
      if (!state) return;

      const { drops, glassDrops } = state;
      ctx.lineCap = 'round';

      // Falling rain streaks
      for (let i = 0; i < drops.length; i += 1) {
        const d = drops[i];
        const vx = windAngle * d.driftFactor;
        const vy = d.speed;
        const dx = (vx / vy) * d.len;

        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + dx, d.y + d.len);
        ctx.strokeStyle = `rgba(202, 240, 248, ${d.alpha.toFixed(3)})`;
        ctx.lineWidth = d.width;
        ctx.stroke();

        d.x += vx * dt;
        d.y += vy * dt;

        if (d.y > height + 30 || d.x > width + 80) {
          d.y = -20 - Math.random() * 60;
          d.x = Math.random() * (width + 160) - 120;
        }
      }

      // Subtle rain-on-glass beads
      for (let i = 0; i < glassDrops.length; i += 1) {
        const g = glassDrops[i];
        if (g.delay > 0) {
          g.delay -= dt;
        } else {
          g.y += g.speed * dt;
          if (g.y > height + 12) {
            g.y = -12;
            g.x = Math.random() * width;
            g.delay = Math.random() * 2.5;
          }
        }
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 246, 255, ${g.alpha.toFixed(3)})`;
        ctx.fill();
      }
    },
  });

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Upper storm cloud veil */}
      <div
        className="anim-cloud-slow absolute -top-16 inset-x-[-20%] h-80"
        style={{
          background: 'radial-gradient(ellipse at 50% 25%, rgba(16, 40, 66, 0.68), transparent 72%)',
        }}
      />
      {/* Lower atmospheric rain mist */}
      <div
        className="anim-fog-layer absolute inset-x-[-10%] bottom-0 h-56"
        style={{
          background: 'linear-gradient(to top, rgba(164, 210, 232, 0.26), transparent)',
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="weather-canvas-rain" />
    </div>
  );
}
