// Painterly rock texture engine. Builds a tileable atlas in the channel layout `painterly()` reads:
//   R  value: posterised multiscale noise (flat colour shapes with crisp edges) + hard-edged brush dabs + grit
//   G  temperature / patch selector: broad warm and cool patches
//   B  height: dabs raised, cracks cut in (drives the stylised normal)
//   A  crack mask: branching random-walk cracks, each with a lit lower lip
// No blur anywhere: detail must survive at normal camera distance.
import * as THREE from "three";
import { fbm, ridged, rng } from "./rng";
import { tile } from "./textures";

const S = 1024;
function canvas(fill: number) { const c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!; g.fillStyle = `rgb(${fill},${fill},${fill})`; g.fillRect(0, 0, S, S); return { c, g }; }
// draw a path at the 9 wrap offsets so the atlas tiles
function wrap(g: CanvasRenderingContext2D, draw: (ox: number, oy: number) => void) { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) draw(ox, oy); }

let cache: { brush: THREE.Texture; normal: THREE.Texture } | null = null;
export function rockAtlas(seed = 31) {
  if (cache) return cache;
  const R = rng(seed);
  // 1. value field: multiscale noise run through a stepped ramp, so it reads as painted flat shapes
  const base = new Float32Array(S * S), warm = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S;
    const n = 0.55 * tile(u, v, 3, (a, b, c) => fbm(a, b, c, 4)) + 0.3 * tile(u, v, 9, (a, b, c) => fbm(a, b, c, 3)) + 0.35 * (tile(u, v, 5, (a, b, c) => ridged(a, b, c, 3)) - 0.5);
    const steps = 6, q = n * 1.6 * steps, qs = Math.floor(q) + THREE.MathUtils.smoothstep(q - Math.floor(q), 0.42, 0.58); // crisp step edges
    base[y * S + x] = 0.5 + qs / steps * 0.5;
    warm[y * S + x] = 0.5 + 0.9 * tile(u, v, 2, (a, b, c) => fbm(a + 7, b, c, 3));
  }
  const val = canvas(0), hgt = canvas(128), crk = canvas(0), tmp = canvas(128);
  const vi = val.g.createImageData(S, S);
  for (let i = 0; i < S * S; i++) { const b = Math.max(0, Math.min(255, base[i] * 160)); vi.data[i * 4] = vi.data[i * 4 + 1] = vi.data[i * 4 + 2] = b; vi.data[i * 4 + 3] = 255; }
  val.g.putImageData(vi, 0, 0);
  const ti = tmp.g.createImageData(S, S);
  for (let i = 0; i < S * S; i++) { const b = Math.max(0, Math.min(255, warm[i] * 255)); ti.data[i * 4] = ti.data[i * 4 + 1] = ti.data[i * 4 + 2] = b; ti.data[i * 4 + 3] = 255; }
  tmp.g.putImageData(ti, 0, 0);
  // 2. hard-edged brush dabs: jittered quads, lying mostly along the strata, three sizes
  for (const [n, lo, hi, al] of [[260, 40, 120, 0.5], [1400, 12, 40, 0.55], [2600, 4, 12, 0.6]] as const) for (let i = 0; i < n; i++) {
    const x = R() * S, y = R() * S, w = lo + R() * (hi - lo), h = w * (0.25 + R() * 0.35), a = (R() - 0.5) * 0.5, tone = R(), up = R() < 0.5;
    const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([px, py]) => [px * (0.8 + R() * 0.4), py * (0.7 + R() * 0.6)]);
    const path = (g: CanvasRenderingContext2D, ox: number, oy: number) => { g.beginPath(); pts.forEach(([px, py], k) => { const rx = x + ox + px * Math.cos(a) - py * Math.sin(a), ry = y + oy + px * Math.sin(a) + py * Math.cos(a); if (k) g.lineTo(rx, ry); else g.moveTo(rx, ry); }); g.closePath(); g.fill(); };
    const vv = Math.round((up ? 0.62 + tone * 0.25 : 0.32 + tone * 0.22) * 255);
    val.g.fillStyle = `rgba(${vv},${vv},${vv},${al})`; hgt.g.fillStyle = `rgba(${up ? 175 : 95},${up ? 175 : 95},${up ? 175 : 95},0.5)`; tmp.g.fillStyle = `rgba(${Math.round(R() * 255)},0,0,0.25)`;
    wrap(val.g, (ox, oy) => path(val.g, ox, oy)); wrap(hgt.g, (ox, oy) => path(hgt.g, ox, oy));
  }
  // 3. cracks: branching random walks, dark core with a lit lower lip (edge treatment)
  const crack = (x: number, y: number, ang: number, len: number, w: number, depth: number) => {
    const pts: [number, number][] = [[x, y]];
    for (let s = 0; s < len; s++) { ang += (R() - 0.5) * 0.45; x += Math.cos(ang) * 6; y += Math.sin(ang) * 6; pts.push([x, y]); if (depth < 1 && R() < 0.02) crackQ.push([x, y, ang + (R() < 0.5 ? 1 : -1) * (0.6 + R() * 0.6), len * 0.45, w * 0.6, depth + 1]); }
    const line = (g: CanvasRenderingContext2D, dx: number, dy: number, st: string, lw: number) => { g.strokeStyle = st; g.lineWidth = lw; g.lineJoin = g.lineCap = "round"; wrap(g, (ox, oy) => { g.beginPath(); pts.forEach(([px, py], k) => k ? g.lineTo(px + ox + dx, py + oy + dy) : g.moveTo(px + ox + dx, py + oy + dy)); g.stroke(); }); };
    line(val.g, 0, w * 0.9, "rgba(235,235,235,0.55)", w * 0.7);   // lit lip below the crack
    line(val.g, 0, 0, "rgba(25,25,25,0.9)", w);                     // dark core
    line(crk.g, 0, 0, "rgba(255,255,255,1)", w); line(hgt.g, 0, 0, "rgba(10,10,10,1)", w * 1.4);
  };
  const crackQ: [number, number, number, number, number, number][] = [];
  for (let i = 0; i < 18; i++) crackQ.push([R() * S, R() * S, (R() - 0.5) * 1.2 + (R() < 0.3 ? Math.PI / 2 : 0), 20 + R() * 50, 1.6 + R() * 2.2, 0]);
  while (crackQ.length) { const c = crackQ.shift()!; crack(...c); }
  // 4. grit: tiny light and dark specks
  for (let i = 0; i < 9000; i++) { const x = R() * S, y = R() * S, r = 0.6 + R() * 1.4, l = R() < 0.5; val.g.fillStyle = l ? "rgba(230,230,230,0.5)" : "rgba(30,30,30,0.5)"; val.g.fillRect(x, y, r, r); }

  // merge into one RGBA DataTexture (no alpha premultiplication, so A can carry the crack mask)
  const V = val.g.getImageData(0, 0, S, S).data, T = tmp.g.getImageData(0, 0, S, S).data, H = hgt.g.getImageData(0, 0, S, S).data, C = crk.g.getImageData(0, 0, S, S).data;
  const out = new Uint8Array(S * S * 4), nrm = new Uint8Array(S * S * 4);
  for (let i = 0; i < S * S; i++) { out[i * 4] = V[i * 4]; out[i * 4 + 1] = T[i * 4]; out[i * 4 + 2] = H[i * 4]; out[i * 4 + 3] = C[i * 4]; }
  const hh = (x: number, y: number) => H[(((y + S) % S) * S + ((x + S) % S)) * 4] / 255;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (hh(x + 1, y) - hh(x - 1, y)) * 3, dy = (hh(x, y + 1) - hh(x, y - 1)) * 3, l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4;
    nrm[i] = (-dx / l * 0.5 + 0.5) * 255; nrm[i + 1] = (dy / l * 0.5 + 0.5) * 255; nrm[i + 2] = (1 / l * 0.5 + 0.5) * 255; nrm[i + 3] = 255;
  }
  const mk = (d: Uint8Array) => { const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
  cache = { brush: mk(out), normal: mk(nrm) };
  return cache;
}
