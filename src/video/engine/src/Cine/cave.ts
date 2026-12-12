// Procedural mine tunnel: an irregular rock tube with geological strata, a bent course, an uneven floor.
import * as THREE from "three";
import { fbm, ridged } from "./rng";
import { rockTex, groundTex } from "./textures";

export type Tunnel = { z0: number; z1: number; R: number; sx: number; cy: number; bendAmp: number; bendFreq: number; seed: number };
export const MINE: Tunnel = { z0: 6, z1: -28, R: 2.35, sx: 1.22, cy: 1.2, bendAmp: 1.6, bendFreq: 0.075, seed: 3 };

export const bend = (t: Tunnel, z: number) => t.bendAmp * Math.sin(Math.max(0, -z) * t.bendFreq) ** 2 * Math.sign(1);
// Displacement of the wall at angle a (0 = right, pi/2 = ceiling) and depth z.
const disp = (t: Tunnel, a: number, z: number) => {
  const c = Math.cos(a), s = Math.sin(a), k = t.seed * 11.3;
  return 0.2 * fbm(c * 1.1 + k, s * 1.1, z * 0.32, 5) + 0.09 * (ridged(c * 2.6, s * 2.6 + k, z * 0.9, 3) - 0.5) + 0.05 * fbm(c * 7, s * 7, z * 2.4, 2);
};
export function wallPoint(t: Tunnel, a: number, z: number, inset = 0) {
  const d = disp(t, a, z), r = t.R * (1 + d) - inset;
  return new THREE.Vector3(bend(t, z) + Math.cos(a) * r * t.sx, t.cy + Math.sin(a) * r, z);
}
// Strata palette, bottom to top, warped by noise so layers wander.
const STRATA = ["#4A3226", "#6E4A32", "#8A6444", "#5A3E2E", "#9A7450", "#4E3A30", "#7A5A3E", "#3E2C24"].map((h) => new THREE.Color(h));
function strataColor(y: number, a: number, z: number, d: number) {
  const w = y * 2.2 + fbm(Math.cos(a) * 2, z * 0.25, 4.1, 3) * 1.6;
  const i = ((Math.floor(w) % STRATA.length) + STRATA.length) % STRATA.length, f = w - Math.floor(w);
  const c = STRATA[i].clone().lerp(STRATA[(i + 1) % STRATA.length], Math.max(0, f - 0.8) * 5);
  const cavity = THREE.MathUtils.clamp(0.75 + d * 2.2, 0.45, 1.15); // recesses darker, bulges lighter
  return c.multiplyScalar(cavity);
}

export function buildTunnel(t: Tunnel, na = 150, nz = 260) {
  const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nz; j++) {
    const z = t.z0 + (t.z1 - t.z0) * (j / nz);
    for (let i = 0; i <= na; i++) {
      const a = -Math.PI / 2 + (i / na) * Math.PI * 2; // seam at the floor, hidden
      const p = wallPoint(t, a, z); const d = disp(t, a, z);
      if (p.y < -0.25) p.y = -0.25;
      pos.push(p.x, p.y, p.z); const c = strataColor(p.y, a, z, d); col.push(c.r, c.g, c.b); uv.push(i / na, j / nz);
    }
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const tx = rockTex(512, [7, 22]);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: tx.map, normalMap: tx.normalMap, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.95, flatShading: true, side: THREE.BackSide, envMapIntensity: 0.05 });
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = false; return mesh;
}

export function buildFloor(t: Tunnel) {
  const L = t.z0 - t.z1, g = new THREE.PlaneGeometry(8, L, 160, 520); g.rotateX(-Math.PI / 2); g.translate(0, 0, (t.z0 + t.z1) / 2);
  const p = g.getAttribute("position") as THREE.BufferAttribute, col: number[] = [];
  const base = new THREE.Color("#8A6448"), dark = new THREE.Color("#3A2418");
  for (let i = 0; i < p.count; i++) {
    const x0 = p.getX(i), z = p.getZ(i), x = x0 + bend(t, z);
    const n = fbm(x * 0.6, z * 0.6, 1.3, 5), fine = fbm(x * 4, z * 4, 7.7, 2);
    const rail = Math.min(Math.abs(x0 - 0.55), Math.abs(x0 + 0.55)); // ruts along the rails
    const edge = Math.max(0, Math.abs(x0) - 1.6); // floor rises into the walls
    const y = n * 0.07 + fine * 0.02 - Math.max(0, 0.12 - rail) * 0.25 + edge * edge * 0.18;
    p.setXYZ(i, x, y, z);
    const c = base.clone().lerp(dark, THREE.MathUtils.clamp(0.45 - n * 1.4 + edge * 0.3, 0, 1)); col.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const tx = groundTex(512, [6, 26]);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: tx.map, normalMap: tx.normalMap, roughness: 1, envMapIntensity: 0.02 });
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; return mesh;
}

// Stain the rock around an ore seam: ochre halo with gold flecks, so the vein sits IN the wall.
export function tintNear(mesh: THREE.Mesh, pts: THREE.Vector3[], radius: number) {
  const g = mesh.geometry, p = g.getAttribute("position") as THREE.BufferAttribute, c = g.getAttribute("color") as THREE.BufferAttribute;
  const ochre = new THREE.Color("#A8742E"), fleck = new THREE.Color("#F0C050"), v = new THREE.Vector3(), tmp = new THREE.Color();
  const zmin = Math.min(...pts.map((q) => q.z)) - radius, zmax = Math.max(...pts.map((q) => q.z)) + radius;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); if (v.z < zmin || v.z > zmax) continue;
    let d = 1e9; for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], ab = b.clone().sub(a), t = THREE.MathUtils.clamp(v.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1); d = Math.min(d, a.clone().addScaledVector(ab, t).distanceTo(v)); }
    if (d > radius) continue; const w = 1 - d / radius, n = fbm(v.x * 9, v.y * 9, v.z * 9, 2);
    tmp.setRGB(c.getX(i), c.getY(i), c.getZ(i)).lerp(n > 0.25 && w > 0.4 ? fleck : ochre, w * w * (n > 0.25 ? 0.9 : 0.55)); c.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  c.needsUpdate = true;
}
