// Deterministic randomness and noise: the same seed always gives the same scene.
import { ImprovedNoise } from "three/examples/jsm/math/ImprovedNoise.js";

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const perlin = new ImprovedNoise();
export const noise3 = (x: number, y: number, z: number) => perlin.noise(x, y, z); // about -1..1
export function fbm(x: number, y: number, z: number, oct = 4, lac = 2.0, gain = 0.5) {
  let s = 0, a = 1, f = 1, n = 0;
  for (let i = 0; i < oct; i++) { s += a * noise3(x * f, y * f, z * f); n += a; a *= gain; f *= lac; }
  return s / n;
}
export const ridged = (x: number, y: number, z: number, oct = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * (1 - Math.abs(noise3(x * f, y * f, z * f))); a *= 0.5; f *= 2; } return s; };
export const smoother = (t: number) => { t = Math.min(Math.max(t, 0), 1); return t * t * t * (t * (6 * t - 15) + 10); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
