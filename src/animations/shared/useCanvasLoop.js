import { useEffect, useRef } from 'react';

/**
 * Shared DPR-aware HTML5 Canvas animation loop hook.
 * Automatically handles container resizing, page visibility pausing,
 * reduced motion (renders one serene static frame), and clean loop teardown.
 */
export function useCanvasLoop({
  canvasRef,
  drawFrame,
  initParticles,
  paused = false,
  reducedMotion = false,
  depsKey = '',
}) {
  const drawRef = useRef(drawFrame);
  const initRef = useRef(initParticles);
  drawRef.current = drawFrame;
  initRef.current = initParticles;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let state = null;
    let rafId = null;
    let lastTime = 0;
    let isPageVisible = typeof document !== 'undefined' ? !document.hidden : true;

    const resize = () => {
      const parent = canvas.parentElement;
      const nextWidth = Math.max(1, parent ? parent.clientWidth : window.innerWidth);
      const nextHeight = Math.max(1, parent ? parent.clientHeight : window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state = initRef.current ? initRef.current(width, height) : null;
      if (drawRef.current) {
        drawRef.current(ctx, width, height, 0, 0, state);
      }
    };

    const tick = (now) => {
      if (paused || !isPageVisible || reducedMotion) {
        rafId = null;
        return;
      }
      if (!lastTime) lastTime = now;
      // Clamp dt to prevent huge particle jumps after tab switch
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (drawRef.current) {
        drawRef.current(ctx, width, height, dt, now / 1000, state);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null || paused || !isPageVisible || reducedMotion) return;
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibility = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    resize();
    startLoop();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(() => resize())
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', resize);
    }
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stopLoop();
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', resize);
      }
      document.removeEventListener('visibilitychange', handleVisibility);
    };
    // depsKey cleanly restarts particles when quality/intensity/wind changes
  }, [canvasRef, paused, reducedMotion, depsKey]);
}

export function getQualityMultiplier(quality = 'medium') {
  if (quality === 'low') return 0.42;
  if (quality === 'high') return 1.35;
  return 0.85;
}
