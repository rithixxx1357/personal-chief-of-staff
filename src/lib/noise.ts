/** Smooth 1D value noise in [0,1). Deterministic, cheap, no allocation. */
function hash(n: number): number {
  const s = Math.sin(n * 127.1) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

export function noise1(x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const a = hash(i);
  const b = hash(i + 1);
  return a + (b - a) * smoothstep(f);
}

/** Signed noise in [-1, 1). */
export function snoise(x: number): number {
  return noise1(x) * 2 - 1;
}
