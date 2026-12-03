import { useEffect, useMemo, useRef } from 'react';
import { snoise } from '../lib/noise';

export type SphereState = 'idle' | 'listening' | 'thinking' | 'speaking';

type Props = {
  accent: string;
  state: SphereState;
  size?: number;
  bars?: number;
  className?: string;
};

/**
 * A sphere silhouette made of vertical bars. Only the bars move — no rings,
 * halos, glows or particles. Animation runs on one rAF loop writing transforms
 * directly to refs, so React never re-renders during playback.
 */
export default function VoiceSphere({ accent, state, size = 340, bars, className = '' }: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const barRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stateRef = useRef<SphereState>(state);
  const accentRef = useRef(accent);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  useEffect(() => {
    accentRef.current = accent;
  }, [accent]);

  const count = bars ?? (size < 96 ? 44 : 72);

  const geometry = useMemo(() => {
    const r = size / 2;
    let barW = Math.max(1.5, size / (count * 1.62));
    const totalBars = barW * count;
    const gap = Math.max(0.4, (size - totalBars) / Math.max(1, count - 1));
    if (totalBars + gap * (count - 1) > size) barW = Math.max(1, (size - gap * (count - 1)) / count);

    const items = Array.from({ length: count }, (_, i) => {
      const x = -r + (i / (count - 1)) * size;
      const norm = Math.sqrt(Math.max(0, 1 - (x / r) ** 2));
      const h = Math.max(2.5, norm * size);
      return { h, barW };
    });
    return { items, gap, barW };
  }, [count, size]);

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();

    const loop = (now: number) => {
      const t = (now - t0) / 1000;
      const els = barRefs.current;
      const mode = stateRef.current;
      const n = els.length;

      for (let i = 0; i < n; i++) {
        const el = els[i];
        if (!el) continue;
        let v: number;

        switch (mode) {
          case 'listening':
            v = 0.56 + 0.36 * Math.abs(snoise(t * 5.4 + i * 0.19)) + 0.06 * snoise(t * 8.1 + i * 0.7);
            break;
          case 'thinking':
            v = 0.64 + 0.22 * Math.sin(t * 1.65 - i * 0.26) + 0.04 * snoise(t * 2.2 + i * 0.1);
            break;
          case 'speaking': {
            const pulse = 0.78 + 0.16 * Math.sin(t * 6.6);
            const shimmer = 0.07 * Math.sin(t * 9.3 + i * 0.45);
            v = pulse + shimmer;
            break;
          }
          default:
            v = 0.9 + 0.05 * snoise(t * 3.4 + i * 0.11);
        }

        v = Math.max(0.1, Math.min(1.06, v));
        el.style.transform = `scaleY(${v.toFixed(4)})`;
      }

      // Whole-shape vibration: under 1px, always present.
      if (wrapRef.current) {
        const amp = mode === 'idle' ? 0.42 : 0.6;
        const dx = amp * snoise(t * 3.1);
        const dy = amp * snoise(t * 3.7 + 9.3);
        wrapRef.current.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const gradient = `linear-gradient(180deg, ${accent} 0%, ${accent} 7%, #0B0B10 42%, #0B0B10 58%, ${accent} 93%, ${accent} 100%)`;

  return (
    <div
      className={`relative select-none ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Exztra voice sphere, ${state}`}
    >
      <div
        ref={wrapRef}
        className="absolute inset-0 flex items-center justify-center"
        style={{ willChange: 'transform' }}
      >
        {geometry.items.map((item, i) => (
          <div
            key={i}
            ref={(el) => {
              barRefs.current[i] = el;
            }}
            style={{
              width: item.barW,
              height: item.h,
              marginRight: i === geometry.items.length - 1 ? 0 : geometry.gap,
              borderRadius: 999,
              background: gradient,
              transformOrigin: 'center',
              transform: 'scaleY(0.9)',
              willChange: 'transform',
              opacity: 0.96,
            }}
          />
        ))}
      </div>
    </div>
  );
}
