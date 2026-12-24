import React, { useRef } from 'react';
import { getQualityMultiplier, useCanvasLoop } from '../shared/useCanvasLoop';

function createBoltSegments(width, height) {
  const startX = width * (0.2 + Math.random() * 0.6);
  const points = [{ x: startX, y: -10 }];
  let x = startX;
  let y = -10;
  const targetY = height * (0.48 + Math.random() * 0.28);

  while (y < targetY) {
    x += (Math.random() - 0.5) * 64;
    y += 28 + Math.random() * 44;
    points.push({ x, y });
  }

  // Add 1-2 short side branches for cinematic realism
  const branches = [];
  if (points.length > 4) {
    const branchStart = points[Math.floor(points.length * 0.35)];
    let bx = branchStart.x;
    let by = branchStart.y;
    const bPts = [{ x: bx, y: by }];
    const dir = Math.random() > 0.5 ? 1 : -1;
    for (let i = 0; i < 3; i += 1) {
      bx += dir * (18 + Math.random() * 34);
      by += 24 + Math.random() * 26;
      bPts.push({ x: bx, y: by });
    }
    branches.push(bPts);
  }
  return { points, branches };
}

export default function ThunderstormAnimation({
  quality = 'medium',
  intensity = 0.9,
  windSpeedKmh = 38,
  reducedMotion = false,
  paused = false,
}) {
  const canvasRef = useRef(null);
  const qMul = getQualityMultiplier(quality);
  const dropCount = Math.max(55, Math.round(215 * qMul * Math.max(0.55, intensity)));
  const windAngle = Math.min(340, 110 + windSpeedKmh * 4.5);

  useCanvasLoop({
    canvasRef,
    paused,
    reducedMotion,
    depsKey: `storm-${dropCount}-${Math.round(windAngle)}`,
    initParticles: (width, height) => {
      const drops = [];
      for (let i = 0; i < dropCount; i += 1) {
        const layer = Math.random();
        drops.push({
          x: Math.random() * (width + 240) - 120,
          y: Math.random() * height,
          len: 14 + layer * 28,
          speed: 580 + layer * 560,
          width: 0.8 + layer * 1.25,
          alpha: 0.16 + layer * 0.36,
          driftFactor: 0.6 + layer * 0.6,
        });
      }
      return {
        drops,
        flashAlpha: 0,
        boltAlpha: 0,
        bolt: null,
        nextLightningIn: 2.2 + Math.random() * 4.2,
      };
    },
    drawFrame: (ctx, width, height, dt, _elapsed, state) => {
      ctx.clearRect(0, 0, width, height);
      if (!state) return;

      // Occasional environmental lightning flash (respects reduced motion)
      if (!reducedMotion) {
        state.nextLightningIn -= dt;
        if (state.nextLightningIn <= 0) {
          state.bolt = createBoltSegments(width, height);
          state.flashAlpha = 0.34;
          state.boltAlpha = 0.95;
          state.nextLightningIn = 3.8 + Math.random() * 6.5;
        }
      }

      if (state.flashAlpha > 0.005) {
        ctx.fillStyle = `rgba(214, 240, 255, ${state.flashAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
        state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.45);
      }

      if (state.bolt && state.boltAlpha > 0.02) {
        const drawPath = (pts, lw, alpha, stroke) => {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i += 1) {
            ctx.lineTo(pts[i].x, pts[i].y);
          }
          ctx.lineWidth = lw;
          ctx.strokeStyle = stroke.replace('ALPHA', alpha.toFixed(3));
          ctx.stroke();
        };

        drawPath(state.bolt.points, 6, state.boltAlpha * 0.32, 'rgba(144, 224, 239, ALPHA)');
        drawPath(state.bolt.points, 2, state.boltAlpha, 'rgba(248, 252, 255, ALPHA)');
        for (let b = 0; b < state.bolt.branches.length; b += 1) {
          drawPath(state.bolt.branches[b], 1.2, state.boltAlpha * 0.72, 'rgba(220, 244, 255, ALPHA)');
        }
        state.boltAlpha = Math.max(0, state.boltAlpha - dt * 2.8);
      }

      // Heavy wind-slanted rain
      const { drops } = state;
      ctx.lineCap = 'round';
      for (let i = 0; i < drops.length; i += 1) {
        const d = drops[i];
        const vx = windAngle * d.driftFactor;
        const vy = d.speed;
        const dx = (vx / vy) * d.len;

        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + dx, d.y + d.len);
        ctx.strokeStyle = `rgba(186, 226, 248, ${d.alpha.toFixed(3)})`;
        ctx.lineWidth = d.width;
        ctx.stroke();

        d.x += vx * dt;
        d.y += vy * dt;

        if (d.y > height + 30 || d.x > width + 100) {
          d.y = -25 - Math.random() * 60;
          d.x = Math.random() * (width + 200) - 160;
        }
      }
    },
  });

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Dark storm clouds overhead */}
      <div
        className="anim-cloud-slow absolute -top-20 inset-x-[-25%] h-88"
        style={{
          background: 'radial-gradient(ellipse at 45% 25%, rgba(4, 12, 26, 0.85), transparent 72%)',
        }}
      />
      <div
        className="anim-cloud-mid absolute -top-10 inset-x-[-20%] h-72"
        style={{
          background: 'radial-gradient(ellipse at 70% 35%, rgba(28, 48, 78, 0.58), transparent 68%)',
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" data-testid="weather-canvas-thunderstorm" />
    </div>
  );
}
