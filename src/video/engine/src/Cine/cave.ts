// Procedural mine tunnel: an irregular rock tube with geological strata, a bent course, an uneven floor.
import * as THREE from "three";
import { fbm, ridged } from "./rng";
import { rockTex, groundTex } from "./textures";
import { enhance } from "./shading";

export type Tunnel = { z0: number; z1: number; R: number; sx: number; cy: number; bendAmp: number; bendFreq: number; seed: number };
export const MINE: Tunnel = { z0: 6, z1: -28, R: 2.35, sx: 1.22, cy: 1.2, bendAmp: 1.6, bendFreq: 0.075, seed: 3 };

export const bend = (t: Tunnel, z: number) => t.bendAmp * Math.sin(Math.max(0, -z) * t.bendFreq) ** 2 * Math.sign(1);
// Displacement of the wall at angle a (0 = right, pi/2 = ceiling) and depth z.
// Domain-warped multi-frequency noise: big formations, strata ledges, ridges, fine roughness, ceiling drops.
const disp = (t: Tunnel, a: number, z: number) => {
  const c = Math.cos(a), s = Math.sin(a), k = t.seed * 11.3;
  const wx = c + 0.45 * fbm(c * 0.9 + 3, s * 0.9, z * 0.2, 3), wy = s + 0.45 * fbm(c * 0.9, s * 0.9 + 5, z * 0.2 + 2, 3), wz = z + 1.2 * fbm(c, s, z * 0.15 + 9, 2);
  const big = 0.26 * fbm(wx * 0.8 + k, wy * 0.8, wz * 0.22, 4);                 // formations, metres wide
  const h = t.R * s + fbm(c * 1.5, wz * 0.3, 2.2, 2) * 0.5;                      // height on the wall, warped
  const band = h * 2.4, fb = band - Math.floor(band);
  const ledge = 0.05 * (Math.floor(band) % 2 === 0 ? 1 : -1) * (0.5 + 0.5 * fbm(wz * 0.4, band, 1.1, 2)) * Math.min(1, fb * 6, (1 - fb) * 6); // strata step out and in
  const ridge = 0.09 * (ridged(wx * 2.2, wy * 2.2 + k, wz * 0.7, 4) - 0.55);
  const fine = 0.035 * fbm(c * 9, s * 9, z * 3.1, 3);
  const ceil = s > 0.35 ? -0.22 * Math.pow((s - 0.35) / 0.65, 1.5) * Math.max(0, ridged(c * 3.1, z * 0.9, 4.4, 3) - 0.45) * 2.2 : 0; // hanging rock
  return big + ledge + ridge + fine + ceil;
};
export function wallPoint(t: Tunnel, a: number, z: number, inset = 0) {
  const d = disp(t, a, z), r = t.R * (1 + d) - inset;
  return new THREE.Vector3(bend(t, z) + Math.cos(a) * r * t.sx, t.cy + Math.sin(a) * r, z);
}
// Strata palette, bottom to top, warped by noise so layers wander.
const STRATA = ["#3E342E", "#5C4C40", "#6E5E50", "#4A3E36", "#7A6A58", "#463A34", "#62503F", "#38302C"].map((h) => new THREE.Color(h));
function strataColor(y: number, a: number, z: number, d: number) {
  const w = y * 2.2 + fbm(Math.cos(a) * 2, z * 0.25, 4.1, 3) * 1.6;
  const i = ((Math.floor(w) % STRATA.length) + STRATA.length) % STRATA.length, f = w - Math.floor(w);
  const c = STRATA[i].clone().lerp(STRATA[(i + 1) % STRATA.length], Math.max(0, f - 0.8) * 5);
  const cavity = THREE.MathUtils.clamp(0.72 + d * 2.0, 0.4, 1.12); // recesses darker, bulges lighter
  return c.multiplyScalar(cavity);
}

const hash = (i: number, j: number, k: number) => { const x = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return x - Math.floor(x); };
export function buildTunnel(t: Tunnel, na = 240, nz = 380) {
  const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nz; j++) {
    const z = t.z0 + (t.z1 - t.z0) * (j / nz);
    for (let i = 0; i <= na; i++) {
      // jitter the sample grid inside each cell so flat facets are irregular, not a voxel staircase
      const edge = i === 0 || i === na || j === 0 || j === nz;
      const ja = edge ? 0 : (hash(i, j, 1) - 0.5) * 0.7 * (Math.PI * 2 / na), jz = edge ? 0 : (hash(i, j, 2) - 0.5) * 0.7 * ((t.z1 - t.z0) / nz);
      const a = -Math.PI / 2 + (i / na) * Math.PI * 2 + ja; // seam at the floor, hidden
      const p = wallPoint(t, a, z + jz); const d = disp(t, a, z + jz);
      if (p.y < -0.25) p.y = -0.25;
      pos.push(p.x, p.y, p.z); const c = strataColor(p.y, a, z + jz, d); col.push(c.r, c.g, c.b); uv.push(i / na, j / nz);
    }
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const tx = rockTex(512, [7, 22]);
  const m = enhance(new THREE.MeshStandardMaterial({ vertexColors: true, map: tx.map, normalMap: tx.normalMap, normalScale: new THREE.Vector2(1.2, 1.2), roughnessMap: tx.roughnessMap, roughness: 1, flatShading: true, side: THREE.BackSide, envMapIntensity: 0.12 }), { macro: 0.22, macroScale: 0.5, rough: 0.25 });
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = false;
  mesh.userData = { na, nz, pos, t };
  return mesh;
}
// A point ON the built tunnel mesh (bilinear over its grid), so props hug the surface you actually see.
// inset > 0 moves toward the tunnel axis (into the air), < 0 into the rock.
export function surfacePoint(mesh: THREE.Mesh, a: number, z: number, inset = 0) {
  const { na, nz, pos, t } = mesh.userData as { na: number; nz: number; pos: number[]; t: Tunnel };
  const fi = ((a + Math.PI / 2) / (Math.PI * 2)) * na, fj = ((z - t.z0) / (t.z1 - t.z0)) * nz;
  const i = Math.max(0, Math.min(na - 1, Math.floor(fi))), j = Math.max(0, Math.min(nz - 1, Math.floor(fj))), u = fi - i, v = fj - j;
  const P = (ii: number, jj: number) => { const k = (jj * (na + 1) + ii) * 3; return new THREE.Vector3(pos[k], pos[k + 1], pos[k + 2]); };
  const p = P(i, j).multiplyScalar((1 - u) * (1 - v)).add(P(i + 1, j).multiplyScalar(u * (1 - v))).add(P(i, j + 1).multiplyScalar((1 - u) * v)).add(P(i + 1, j + 1).multiplyScalar(u * v));
  const n = new THREE.Vector3(bend(t, z), t.cy, z).sub(p).normalize();
  return { p: p.addScaledVector(n, inset), n };
}

export function buildFloor(t: Tunnel) {
  const L = t.z0 - t.z1, g = new THREE.PlaneGeometry(8, L, 160, 520); g.rotateX(-Math.PI / 2); g.translate(0, 0, (t.z0 + t.z1) / 2);
  const p = g.getAttribute("position") as THREE.BufferAttribute, col: number[] = [];
  const base = new THREE.Color("#6E5C4C"), dark = new THREE.Color("#2C2420");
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
  const m = enhance(new THREE.MeshStandardMaterial({ vertexColors: true, map: tx.map, normalMap: tx.normalMap, roughnessMap: tx.roughnessMap, roughness: 1, envMapIntensity: 0.08 }), { macro: 0.25, macroScale: 0.7, rough: 0.3 });
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; return mesh;
}

// Mineralise the rock around an ore seam: a pale quartz band hugging the seam, then a rusty halo
// fading into the strata, so the gold sits IN the wall.
export function tintNear(mesh: THREE.Mesh, pts: THREE.Vector3[], radius: number) {
  const g = mesh.geometry, p = g.getAttribute("position") as THREE.BufferAttribute, c = g.getAttribute("color") as THREE.BufferAttribute;
  const quartz = new THREE.Color("#D2C8B4"), rust = new THREE.Color("#7A5232"), v = new THREE.Vector3(), tmp = new THREE.Color();
  const zmin = Math.min(...pts.map((q) => q.z)) - radius, zmax = Math.max(...pts.map((q) => q.z)) + radius;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); if (v.z < zmin || v.z > zmax) continue;
    let d = 1e9; for (let k = 0; k < pts.length - 1; k += 2) { const a = pts[k], b = pts[Math.min(pts.length - 1, k + 2)], ab = b.clone().sub(a), t = THREE.MathUtils.clamp(v.clone().sub(a).dot(ab) / Math.max(1e-6, ab.lengthSq()), 0, 1); d = Math.min(d, a.clone().addScaledVector(ab, t).distanceTo(v)); }
    const n = fbm(v.x * 7, v.y * 7, v.z * 7, 3), r = radius * (0.7 + 0.6 * (n + 0.5));
    if (d > r) continue; const w = 1 - d / r;
    tmp.setRGB(c.getX(i), c.getY(i), c.getZ(i));
    if (d < 0.12 * (1 + n)) tmp.lerp(quartz, 0.8); else tmp.lerp(rust, w * w * 0.65);
    c.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  c.needsUpdate = true;
}
