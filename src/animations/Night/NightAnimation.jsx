import React, { useRef } from 'react';
import { getQualityMultiplier, useCanvasLoop } from '../shared/useCanvasLoop';

export default function NightAnimation({
  quality = 'medium',
  reducedMotion = false,
  paused = false,
}) {
  const canvasRef = useRef(null);
  const qMul = getQualityMultiplier(quality);
  const starCount = Math.max(45, Math.round(115 * qMul));

  useCanvasLoop({
    canvasRef,
    paused,
    reducedMotion,
    depsKey: `night-${starCount}`,
    initParticles: (width, height) => {
      const stars = [];
      for (let i = 0; i < starCount; i += 1) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * (height * 0.78),
          r: 0.55 + Math.random() * 1.6,
          baseAlpha: 0.24 + Math.random() * 0.7,
          twinkleSpeed: 0.8 + Math.random() * 2.2,
          phase: Math.random() * Math.PI * 2,
          tint: Math.random() > 0.78 ? '202, 240, 248' : '246, 250, 255',
        });
      }
      return {
        stars,
        shootingStar: null,
        nextMeteorIn: 5 + Math.random() * 8,
      };
    },
    drawFrame: (ctx, width, height, dt, elapsed, state) => {
      ctx.clearRect(0, 0, width, height);
      if (!state) return;

      const { stars } = state;
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const twinkle = reducedMotion ? 1 : 0.62 + 0.38 * Math.sin(elapsed * s.twinkleSpeed + s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.tint}, ${(s.baseAlpha * twinkle).toFixed(3)})`;
        ctx.fill();
      }

      // Rare quiet shooting star across upper sky
      if (!reducedMotion) {
        if (!state.shootingStar) {
          state.nextMeteorIn -= dt;
          if (state.nextMeteorIn <= 0) {
            state.shootingStar = {
              x: width * (0.2 + Math.random() * 0.55),
              y: height * (0.06 + Math.random() * 0.22),
              vx: 380 + Math.random() * 160,
              vy: 140 + Math.random() * 90,
              life: 0,
              maxLife: 0.75,
            };
          }
        } else {
          const m = state.shootingStar;
          m.life += dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          const progress = m.life / m.maxLife;
          const alpha = Math.max(0, 1 - Math.abs(progress * 2 - 1));

          const grad = ctx.createLinearGradient(m.x - 80, m.y - 32, m.x, m.y);
          grad.addColorStop(0, 'rgba(202, 240, 248, 0)');
          grad.addColorStop(1, `rgba(248, 252, 255, ${(alpha * 0.85).toFixed(3)})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(m.x - 80, m.y - 32);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();

          if (m.life >= m.maxLife) {
            state.shootingStar = null;
            state.nextMeteorIn = 9 + Math.random() * 11;
          }
        }
      }
    },
  });

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Moonlight Atmospheric Halo */}
      <div
        className="anim-halo absolute -top-20 -right-20 h-[380px] w-[380px] rounded-full sm:h-[460px] sm:w-[460px]"
        style={{
          background:
            'radial-gradient(circle, rgba(202, 240, 248, 0.24) 0%, rgba(72, 202, 228, 0.08) 44%, transparent 72%)',
        }}
      />

      {/* Luminous Transparent Crescent Moon (cleanly clear of sticky header) */}
      <div className="anim-float-gentle absolute top-20 right-10 h-20 w-20 sm:top-20 sm:right-14 sm:h-24 sm:w-24">
        <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="moonGrad" x1="20%" y1="15%" x2="80%" y2="85%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#E1F2FC" />
              <stop offset="100%" stopColor="#A6CEE6" />
            </linearGradient>
            <mask id="crescentMask">
              <rect x="0" y="0" width="100" height="100" fill="white" />
              <circle cx="64" cy="38" r="34" fill="black" />
            </mask>
          </defs>
          <circle
            cx="48"
            cy="52"
            r="36"
            fill="url(#moonGrad)"
            mask="url(#crescentMask)"
            style={{ filter: 'drop-shadow(0 0 18px rgba(202, 240, 248, 0.42))' }}
          />
        </svg>
      </div>

      {/* Subtle nocturnal cloud drift */}
      <div
        className="anim-cloud-slow absolute bottom-12 inset-x-[-20%] h-72 opacity-45"
        style={{
          background: 'radial-gradient(ellipse at 35% 60%, rgba(28, 66, 114, 0.35), transparent 72%)',
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="weather-canvas-night" />
    </div>
  );
}
