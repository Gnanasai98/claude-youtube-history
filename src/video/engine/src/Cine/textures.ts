// Procedural textures drawn on canvases: colour, bump and a normal map derived from the height.
// Every texture is seeded, so it is identical on every frame and every render.
import * as THREE from "three";
import { fbm, noise3, rng, ridged } from "./rng";

type Px = (u: number, v: number) => number[]; // r,g,b (0..255), height 0..1, optional roughness 0..1
function paint(size: number, px: Px) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const h = document.createElement("canvas"); h.width = h.height = size;
  const r = document.createElement("canvas"); r.width = r.height = size;
  const g = c.getContext("2d")!, gh = h.getContext("2d")!, gr = r.getContext("2d")!;
  const im = g.createImageData(size, size), ih = gh.createImageData(size, size), ir = gr.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const [rr, gg, b, hh, ro] = px(x / size, y / size); const i = (y * size + x) * 4;
    im.data[i] = rr; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = 255;
    const rv = Math.max(0, Math.min(255, (ro ?? 0.85) * 255)); ir.data[i] = ir.data[i + 1] = ir.data[i + 2] = rv; ir.data[i + 3] = 255;
    const v = Math.max(0, Math.min(255, hh * 255)); ih.data[i] = ih.data[i + 1] = ih.data[i + 2] = v; ih.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); gh.putImageData(ih, 0, 0); gr.putImageData(ir, 0, 0);
  return { color: c, height: h, rough: r, hdata: ih.data };
}
function normalFrom(hdata: Uint8ClampedArray, size: number, strength: number) {
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d")!; const im = g.createImageData(size, size);
  const H = (x: number, y: number) => hdata[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1); const i = (y * size + x) * 4;
    im.data[i] = (-dx / l * 0.5 + 0.5) * 255; im.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; im.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}
export type PMat = { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap?: THREE.Texture };
function finish(p: { color: HTMLCanvasElement; height: HTMLCanvasElement; rough: HTMLCanvasElement; hdata: Uint8ClampedArray }, size: number, nStrength: number, repeat: [number, number]): PMat {
  const map = new THREE.CanvasTexture(p.color); map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = new THREE.CanvasTexture(normalFrom(p.hdata, size, nStrength));
  const roughnessMap = new THREE.CanvasTexture(p.rough);
  for (const t of [map, normalMap, roughnessMap]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; }
  return { map, normalMap, roughnessMap };
}
// Tileable noise: sample on a torus so the texture wraps without seams.
export const tile = (u: number, v: number, s: number, f: (x: number, y: number, z: number) => number) => {
  const a = u * Math.PI * 2, b = v * Math.PI * 2, R = s / (Math.PI * 2), r = R * 0.7;
  return f(Math.cos(a) * (R + r * Math.cos(b)) + 40, Math.sin(a) * (R + r * Math.cos(b)) + 9, r * Math.sin(b) + 17);
};
const mix = (a: number[], b: number[], t: number) => a.map((x, i) => x + (b[i] - x) * t);
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

const cache = new Map<string, PMat>();
const memo = (k: string, f: () => PMat) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k)!; };

// Rock: layered strata, cracks, speckle. Grey-brown so vertex colours tint it.
export const rockTex = (size = 512, repeat: [number, number] = [6, 10]) => memo(`rock${size}${repeat}`, () => finish(paint(size, (u, v) => {
  const n = tile(u, v, 6, (x, y, z) => fbm(x, y, z, 5)), r = tile(u, v, 10, (x, y, z) => ridged(x, y, z, 4));
  const crack = Math.max(0, 1 - Math.abs(tile(u, v, 4, (x, y, z) => noise3(x * 1.3, y * 1.3, z * 1.3))) * 7);
  const speck = tile(u, v, 60, noise3) > 0.55 ? 1 : 0;
  const h = 0.5 + n * 0.35 + r * 0.25 - crack * 0.18;
  const base = mix(hex("#9A8A78"), hex("#C8B49A"), 0.5 + n * 0.8);
  const c = base.map((x) => x * (0.8 + r * 0.35) * (1 - crack * 0.15) * (1 + speck * 0.12));
  const rough = 0.72 + r * 0.2 + crack * 0.08 - Math.max(0, n) * 0.15;
  return [c[0], c[1], c[2], h, rough];
}), size, 5, repeat));

// Wood grain: long stretched noise rings, knots, edge wear done by geometry.
export const woodTex = (tone = "#8A5A36", size = 512, repeat: [number, number] = [1, 1]) => memo(`wood${tone}${size}${repeat}`, () => finish(paint(size, (u, v) => {
  const w = tile(u, v * 0.15, 3, (x, y, z) => fbm(x, y, z, 3));
  const rings = Math.pow(Math.sin((u * 14 + w * 4) * Math.PI) * 0.5 + 0.5, 3);
  const fine = tile(u * 3, v * 0.25, 60, noise3) * 0.5 + 0.5;
  const knot = Math.max(0, 1 - Math.hypot((u - 0.3) * 4, (v - 0.6) * 1.2) * 3);
  const t = rings * 0.3 + fine * 0.35 + knot * 0.35;
  const c = mix(hex(tone).map((x) => x * 1.18), hex(tone).map((x) => x * 0.62), t);
  return [c[0], c[1], c[2], 0.6 - rings * 0.15 - knot * 0.3 + fine * 0.2, 0.7 + fine * 0.25];
}), size, 3, repeat));

// Planks: boards with gaps and per-board tone, for crates and barrel staves.
export const plankTex = (tone = "#8A5A36", boards = 6, size = 512, vertical = true) => memo(`plank${tone}${boards}${size}${vertical}`, () => {
  const R = rng(boards * 97 + tone.length);
  const tones = Array.from({ length: boards }, () => 0.78 + R() * 0.4);
  return finish(paint(size, (u0, v0) => {
    const u = vertical ? u0 : v0, v = vertical ? v0 : u0;
    const b = Math.floor(u * boards), fu = u * boards - b;
    const gap = fu < 0.04 || fu > 0.96 ? 1 : 0;
    const w = fbm(b * 3.1, v * 4, 0.5, 3);
    const rings = Math.pow(Math.sin((fu * 4 + w * 3 + v * 0.8) * Math.PI) * 0.5 + 0.5, 3);
    const fine = fbm(u * 40, v * 3, b * 1.7, 2) * 0.5 + 0.5;
    const c = mix(hex(tone).map((x) => x * 1.15 * tones[b]), hex(tone).map((x) => x * 0.65 * tones[b]), rings * 0.3 + fine * 0.4).map((x) => x * (gap ? 0.25 : 1));
    return [c[0], c[1], c[2], gap ? 0 : 0.55 + rings * 0.1 + fine * 0.15, 0.75 + fine * 0.2];
  }), size, 4, [1, 1]);
});

// Packed earth floor with stones.
export const groundTex = (size = 512, repeat: [number, number] = [4, 4]) => memo(`ground${size}${repeat}`, () => finish(paint(size, (u, v) => {
  const n = tile(u, v, 5, (x, y, z) => fbm(x, y, z, 5));
  const cells = tile(u, v, 22, (x, y, z) => ridged(x, y, z, 2));
  const stone = cells > 0.62 ? (cells - 0.62) * 4 : 0;
  const grit = tile(u, v, 120, noise3) * 0.5 + 0.5;
  const c = mix(hex("#4A3E34"), hex("#7A6A58"), 0.5 + n).map((x) => x * (0.85 + grit * 0.25) * (1 + stone * 0.5));
  return [c[0], c[1], c[2], 0.4 + n * 0.3 + stone * 0.5 + grit * 0.1, 0.9 - stone * 0.25];
}), size, 6, repeat));

// Rusty iron for rails, hoops and the cart.
export const ironTex = (size = 256) => memo(`iron${size}`, () => finish(paint(size, (u, v) => {
  const n = tile(u, v, 8, (x, y, z) => fbm(x, y, z, 4)), r = Math.max(0, n * 1.6);
  const c = mix(hex("#3A3634"), hex("#8A4A26"), Math.min(1, r));
  return [c[0], c[1], c[2], 0.5 + n * 0.4];
}), size, 3, [2, 2]));

// Soft round dot for dust and sparkles.
export const dotTex = () => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
