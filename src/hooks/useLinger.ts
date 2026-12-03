import { useEffect, useRef } from 'react';

/**
 * Counts down only while `active` and not `paused`. Used for the sign-off
 * linger, which must freeze whenever the presenter hovers the data.
 */
export function useLinger(
  active: boolean,
  paused: boolean,
  ms: number,
  onDone: () => void
) {
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const accRef = useRef(0);

  useEffect(() => {
    if (!active) {
      accRef.current = 0;
      return;
    }
    let raf = 0;
    let last = performance.now();

    const tick = (t: number) => {
      const dt = Math.min(120, t - last);
      last = t;
      if (!pausedRef.current) accRef.current += dt;
      if (accRef.current >= ms) {
        doneRef.current();
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, ms]);
}
