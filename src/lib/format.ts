import type { Fmt } from '../types';

const nf = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

export function fmt(n: number, kind: Fmt): string {
  switch (kind) {
    case 'cr':
      return `₹${n.toFixed(2)} Cr`;
    case 'l':
      return `₹${n.toFixed(1)} L`;
    case 'pct':
      return `${n.toFixed(1)}%`;
    case 'kg':
      return `₹${n.toFixed(1)}/kg`;
    case 'hrs':
      return `${n.toFixed(0)} h`;
    case 'min':
      return `${n.toFixed(0)} min`;
    case 'inr':
      return `₹${nf.format(n)}`;
    case 'x':
      return `${n.toFixed(1)}×`;
    default:
      return nf.format(n);
  }
}

export function fmtAxis(n: number, kind: Fmt): string {
  switch (kind) {
    case 'cr':
      return n.toFixed(1);
    case 'l':
      return n.toFixed(0);
    case 'pct':
      return `${n.toFixed(0)}%`;
    case 'kg':
      return n.toFixed(0);
    case 'hrs':
      return n.toFixed(0);
    case 'x':
      return n.toFixed(1);
    default:
      return nf.format(n);
  }
}

export function fmtCompact(n: number): string {
  if (Math.abs(n) >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (Math.abs(n) >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return `₹${nf.format(n)}`;
}

export function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

export function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
