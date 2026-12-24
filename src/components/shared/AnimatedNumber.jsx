import React, { useEffect, useRef, useState } from 'react';

/**
 * Smooth numeric counter for temperature and key weather statistics.
 * Immediately renders exact value when reduced motion is enabled.
 */
export function AnimatedNumber({ value, suffix = '', precision = 0, reducedMotion = false }) {
  const isNum = typeof value === 'number' && Number.isFinite(value);
  const [display, setDisplay] = useState(isNum ? value : null);
  const prevRef = useRef(isNum ? value : null);

  useEffect(() => {
    if (!isNum) {
      setDisplay(null);
      prevRef.current = null;
      return undefined;
    }

    if (reducedMotion || prevRef.current === null || Math.abs(value - prevRef.current) < 0.05) {
      setDisplay(value);
      prevRef.current = value;
      return undefined;
    }

    const startVal = prevRef.current;
    const endVal = value;
    const duration = 520;
    const startTime = performance.now();
    let rafId = null;

    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - startTime) / duration));
      // Cubic ease out
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + (endVal - startVal) * eased;
      prevRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        prevRef.current = endVal;
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [value, isNum, reducedMotion]);

  if (!isNum || display === null) return <span>—</span>;
  const formatted = precision > 0 ? display.toFixed(precision) : String(Math.round(display));
  return (
    <span className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}
