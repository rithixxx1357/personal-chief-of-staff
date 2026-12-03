import { useEffect, useRef, useState } from 'react';

/** Types text at roughly `speed` characters per second. */
export function useTypewriter(text: string, speed = 45, active = true): string {
  const [out, setOut] = useState('');

  useEffect(() => {
    if (!active || !text) {
      setOut('');
      return;
    }
    setOut('');
    let acc = 0;
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(120, now - last);
      last = now;
      acc += (speed * dt) / 1000;
      const n = Math.min(text.length, Math.floor(acc));
      setOut(text.slice(0, n));
      if (n < text.length) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, speed, active]);

  return out;
}

/** Eased count-up used for KPI numerals. */
export function useCountUp(target: number, duration = 900, delayMs = 0, active = true): number {
  const [v, setV] = useState(active ? 0 : target);
  const rafRef = useRef(0);

  useEffect(() => {
    if (!active) {
      setV(target);
      return;
    }
    let cancelled = false;
    let start = 0;

    const timer = window.setTimeout(() => {
      const tick = (t: number) => {
        if (cancelled) return;
        if (!start) start = t;
        const p = Math.min(1, (t - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setV(target * eased);
        if (p < 1) rafRef.current = requestAnimationFrame(tick);
        else setV(target);
      };
      rafRef.current = requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration, delayMs, active]);

  return v;
}
