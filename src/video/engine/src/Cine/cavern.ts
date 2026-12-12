// Painterly cavern: one continuous, smoothed cave surface (walls, ceiling and floor in a single mesh),
// large geological formations, selective small rocks, and a gold formation grown into the wall.
import * as THREE from "three";
import { fbm, ridged, rng } from "./rng";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { painterly, Paint } from "./painterly";

export type Cavern = { z0: number; z1: number; R: number; sx: number; cy: number; floorY: number; seed: number };
export const CAVERN: Cavern = { z0: 6, z1: -26, R: 2.2, sx: 1.12, cy: 1.2, floorY: 0, seed: 5 };

// The passage drifts left as it recedes, so the background opens up beside the subject.
export const drift = (z: number) => -1.5 * Math.sin(Math.max(0, -z - 2) * 0.07) ** 2;
// The chamber swells around the discovery, then narrows into the far tunnel.
export const radiusAt = (c: Cavern, z: number) => c.R * (1 + 0.18 * Math.exp(-(((z + 2.6) / 3.2) ** 2)) - 0.12 * THREE.MathUtils.smoothstep(-z, 8, 16));

// Layered deformation: broad formations, bulging masses, soft strata ledges, a touch of detail.
function disp(c: Cavern, a: number, z: number) {
  const cs = Math.cos(a), sn = Math.sin(a), k = c.seed * 7.1;
  const wx = cs + 0.5 * fbm(cs * 0.7 + 3, sn * 0.7, z * 0.12, 3), wy = sn + 0.5 * fbm(cs * 0.7, sn * 0.7 + 5, z * 0.12 + 2, 3), wz = z + 1.5 * fbm(cs, sn, z * 0.1 + 9, 2);
  const big = 0.3 * fbm(wx * 0.55 + k, wy * 0.55, wz * 0.13, 3);
  const mass = 0.13 * fbm(wx * 1.4, wy * 1.4 + k, wz * 0.35, 3) + 0.05 * (ridged(wx * 1.1, wy * 1.1, wz * 0.3 + k, 3) - 0.6);
  const h = sn * 3.0 + fbm(cs * 1.2, wz * 0.2, 2.2, 2) * 0.8, f = h - Math.floor(h);
  const ledge = 0.035 * (Math.floor(h) % 2 === 0 ? 1 : -1) * THREE.MathUtils.smoothstep(f, 0.0, 0.35) * THREE.MathUtils.smoothstep(1 - f, 0.0, 0.35);
  const crack = -0.025 * Math.max(0, ridged(wx * 2.6, wy * 2.6, wz * 0.8 + k, 3) - 0.62) * 4;
  const detail = 0.012 * fbm(cs * 6, sn * 6, z * 2, 2);
  return big + mass + ledge + crack + detail;
}
export const smax = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
export const floorH = (x: number, z: number) => 0.06 * fbm(x * 0.5, z * 0.5, 1.7, 4) + 0.015 * fbm(x * 3, z * 3, 4.1, 2);

function rawPoint(c: Cavern, a: number, z: number) {
  const r = radiusAt(c, z) * (1 + disp(c, a, z));
  const x = drift(z) + Math.cos(a) * r * c.sx, y0 = c.cy + Math.sin(a) * r;
  // walls curve smoothly into the floor instead of being clipped by it
  const y = smax(y0, c.floorY + floorH(x, z), 0.55);
  return new THREE.Vector3(x, y, z);
}

// Geology palette: ochre, burnt sienna, golden brown, earthy beige; deep warm shadow tone for cavities.
const BANDS = ["#9A7250", "#B89068", "#8A5636", "#C8A884", "#A27A52", "#7E5034", "#BFA07A", "#946A48"].map((h) => new THREE.Color(h));
const BEIGE = new THREE.Color("#D2B48A"), SIENNA = new THREE.Color("#7A3E22"), DEEP = new THREE.Color("#3A2216"), DUST = new THREE.Color("#A8845E");
function rockColor(p: THREE.Vector3, conv: number, floorness: number) {
  const w = p.y * 1.4 + fbm(p.x * 0.4, p.z * 0.18, 4.1, 3) * 1.8;
  const i = ((Math.floor(w) % BANDS.length) + BANDS.length) % BANDS.length, f = w - Math.floor(w);
  const col = BANDS[i].clone().lerp(BANDS[(i + 1) % BANDS.length], THREE.MathUtils.smoothstep(f, 0.6, 1));
  col.lerp(SIENNA, THREE.MathUtils.clamp(fbm(p.x * 0.3 + 4, p.y * 0.3, p.z * 0.3, 3) * 1.8, 0, 0.5));   // big sienna patches
  col.lerp(DUST, floorness * 0.65);                                                                       // dusty floor
  col.lerp(BEIGE, THREE.MathUtils.clamp(conv * 6, 0, 0.4));                                             // worn edges catch light
  col.lerp(DEEP, THREE.MathUtils.clamp(-conv * 6, 0, 0.55));                                              // cavities sink to warm dark
  return col;
}

export function buildCavern(c: Cavern, na = 260, nz = 360, paint: Paint = {}) {
  const N = (na + 1) * (nz + 1), P = new Float32Array(N * 3), A = new Float32Array(N), Z = new Float32Array(N);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= na; i++) {
    const a = -Math.PI / 2 + (i / na) * Math.PI * 2, z = c.z0 + (c.z1 - c.z0) * (j / nz), k = j * (na + 1) + i, p = rawPoint(c, a, z);
    P[k * 3] = p.x; P[k * 3 + 1] = p.y; P[k * 3 + 2] = p.z; A[k] = a; Z[k] = z;
  }
  // controlled smoothing: two Laplacian passes soften facets but keep the big forms
  const nb = (i: number, j: number) => [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].map(([ii, jj]) => [(ii + na) % na, Math.max(0, Math.min(nz, jj))]);
  const avg = new Float32Array(N * 3);
  const average = () => { for (let j = 0; j <= nz; j++) for (let i = 0; i <= na; i++) { const k = j * (na + 1) + i; let x = 0, y = 0, z = 0; for (const [ii, jj] of nb(i, j)) { const q = (jj * (na + 1) + ii) * 3; x += P[q]; y += P[q + 1]; z += P[q + 2]; } avg[k * 3] = x / 4; avg[k * 3 + 1] = y / 4; avg[k * 3 + 2] = z / 4; } };
  for (let it = 0; it < 2; it++) { average(); for (let k = 0; k < N; k++) for (let d = 0; d < 3; d++) P[k * 3 + d] += (avg[k * 3 + d] - P[k * 3 + d]) * 0.5; }
  for (let j = 0; j <= nz; j++) { const a = j * (na + 1), b = a + na; for (let d = 0; d < 3; d++) P[b * 3 + d] = P[a * 3 + d]; } // close the seam
  // convexity from the smoothed surface at a broad scale (two averaging rings), measured toward the open air
  average(); const a1 = P.slice(); P.set(avg); average(); P.set(a1);
  const col = new Float32Array(N * 3), v = new THREE.Vector3(), ax = new THREE.Vector3();
  for (let k = 0; k < N; k++) {
    v.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]); ax.set(drift(Z[k]), c.cy, Z[k]).sub(v).normalize();
    const conv = (v.x - avg[k * 3]) * ax.x + (v.y - avg[k * 3 + 1]) * ax.y + (v.z - avg[k * 3 + 2]) * ax.z;
    const floorness = THREE.MathUtils.smoothstep(0.45 - (v.y - c.floorY), 0, 0.4);
    const cc = rockColor(v, conv, floorness); col[k * 3] = cc.r; col[k * 3 + 1] = cc.g; col[k * 3 + 2] = cc.b;
  }
  const idx: number[] = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = painterly(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.BackSide, envMapIntensity: 0.1 }), paint);
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true;
  mesh.userData = { na, nz, P, c };
  return mesh;
}

// A point on the built (smoothed) surface and its normal into the air.
export function onWall(mesh: THREE.Mesh, a: number, z: number, out = 0) {
  const { na, nz, P, c } = mesh.userData as { na: number; nz: number; P: Float32Array; c: Cavern };
  const nrm = mesh.geometry.getAttribute("normal") as THREE.BufferAttribute;
  const fi = ((a + Math.PI / 2) / (Math.PI * 2)) * na, fj = ((z - c.z0) / (c.z1 - c.z0)) * nz;
  const i = Math.max(0, Math.min(na - 1, Math.floor(fi))), j = Math.max(0, Math.min(nz - 1, Math.floor(fj))), u = fi - i, w = fj - j;
  const p = new THREE.Vector3(), n = new THREE.Vector3(), t = new THREE.Vector3();
  for (const [ii, jj, wt] of [[i, j, (1 - u) * (1 - w)], [i + 1, j, u * (1 - w)], [i, j + 1, (1 - u) * w], [i + 1, j + 1, u * w]] as const) {
    const k = jj * (na + 1) + ii; p.addScaledVector(t.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]), wt); n.addScaledVector(t.fromBufferAttribute(nrm, k), wt);
  }
  n.normalize(); const toAxis = new THREE.Vector3(drift(z), c.cy, z).sub(p); if (n.dot(toAxis) < 0) n.negate();
  return { p: p.addScaledVector(n, out), n };
}

// Recolour the wall around a seam: a cream quartz band hugging it, an ochre-rust halo beyond.
export function mineralise(mesh: THREE.Mesh, pts: THREE.Vector3[], radius: number) {
  const g = mesh.geometry, p = g.getAttribute("position") as THREE.BufferAttribute, c = g.getAttribute("color") as THREE.BufferAttribute;
  const quartz = new THREE.Color("#E6D3AE"), halo = new THREE.Color("#C0743A"), v = new THREE.Vector3(), tmp = new THREE.Color();
  const box = new THREE.Box3().setFromPoints(pts).expandByScalar(radius * 1.4);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); if (!box.containsPoint(v)) continue;
    let d = 1e9; for (const q of pts) d = Math.min(d, q.distanceTo(v));
    const n = fbm(v.x * 6, v.y * 6, v.z * 6, 3), r = radius * (0.75 + 0.6 * (n + 0.5)); if (d > r) continue;
    tmp.setRGB(c.getX(i), c.getY(i), c.getZ(i));
    const qz = radius * 0.34 * (1 + n), t = d / r;
    tmp.lerp(halo, (1 - t) ** 2 * 0.55);                                                // stained halo
    tmp.lerp(quartz, 0.7 * (1 - THREE.MathUtils.smoothstep(d, qz * 0.5, qz * 1.1)));   // soft quartz band
    c.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  c.needsUpdate = true;
}

// Rounded rock mass: a displaced icosphere, smooth-shaded, painterly, for big formations and pebbles.
export function boulderGeo(seed: number, detail = 4, rough = 0.32, squash = 0.7) {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, detail).deleteAttribute("normal").deleteAttribute("uv")), p = g.getAttribute("position") as THREE.BufferAttribute, v = new THREE.Vector3(), col: number[] = [];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const d = 1 + rough * fbm(v.x * 1.1 + seed, v.y * 1.1, v.z * 1.1, 4) + rough * 0.6 * (ridged(v.x * 2.4 + seed, v.y * 2.4, v.z * 2.4, 3) - 0.5) + 0.04 * fbm(v.x * 6, v.y * 6, v.z * 6 + seed, 2);
    v.multiplyScalar(d); v.y *= squash; if (v.y < -0.2) v.y = -0.2 + (v.y + 0.2) * 0.3; p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const n = g.getAttribute("normal") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const up = n.getY(i);
    const cc = rockColor(v.clone().multiplyScalar(0.8).add(new THREE.Vector3(seed, 0.6, 0)), (up - 0.2) * 0.02 + fbm(v.x * 2, v.y * 2, v.z * 2 + seed, 2) * 0.02, 0); cc.multiplyScalar(0.8 + 0.3 * Math.max(0, up)); col.push(cc.r, cc.g, cc.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
}
export const rockPaint = (paint: Paint = {}) => painterly(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), paint);

// A few rounded stones, only where they help: wall bases and around the subject, never on the path.
export function pebbles(c: Cavern, seed: number, spots: [number, number, number][], paint: Paint = {}) {
  const R = rng(seed), geo = boulderGeo(seed, 2, 0.35, 0.65), n = spots.length, im = new THREE.InstancedMesh(geo, rockPaint(paint), n), d = new THREE.Object3D();
  spots.forEach(([x, z, s], i) => { d.position.set(x + drift(z), floorH(x + drift(z), z) - s * 0.15, z); d.rotation.set(0, R() * 6.28, (R() - 0.5) * 0.3); d.scale.set(s * (0.9 + R() * 0.5), s, s * (0.9 + R() * 0.4)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
  im.castShadow = true; im.receiveShadow = true; void c; return im;
}

// Gold formation: lumpy nuggets and wiry seams half buried in a quartz matrix, following a meandering
// fracture across the wall. Per-nugget colour from pale to deep gold, metallic, restrained glow.
export function goldFormation(wall: THREE.Mesh, seed: number, a0: number, zA: number, zB: number) {
  const R = rng(seed), grp = new THREE.Group(), pts: THREE.Vector3[] = [];
  const angAt = (k: number) => a0 + Math.sin(k * 2.6 + seed) * 0.22 + fbm(k * 5, seed, 0.3, 3) * 0.16;
  const zAt = (k: number) => zA + (zB - zA) * k;
  const thick = (k: number) => (0.35 + 0.65 * Math.max(0, fbm(k * 4 + seed, 1.7, 0.2, 3) + 0.35)) * Math.min(1, k * 5, (1 - k) * 5);
  for (let i = 0; i <= 80; i++) pts.push(onWall(wall, angAt(i / 80), zAt(i / 80)).p);
  const lump = mergeVertices(new THREE.IcosahedronGeometry(1, 2).deleteAttribute("normal").deleteAttribute("uv")), lp = lump.getAttribute("position") as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < lp.count; i++) { v.fromBufferAttribute(lp, i); v.multiplyScalar(1 + 0.35 * fbm(v.x * 2.2, v.y * 2.2, v.z * 2.2, 3)); lp.setXYZ(i, v.x, v.y, v.z); }
  lump.computeVertexNormals();
  const gold = new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 0.92, roughness: 0.34, emissive: "#5A3008", emissiveIntensity: 0.08, envMapIntensity: 1.4 });
  const quartzMat = rockPaint({ strokes: 0.4, bands: 4, step: 0.35 });
  const nG = 170, nQ = 90, G = new THREE.InstancedMesh(lump, gold, nG), Q = new THREE.InstancedMesh(boulderGeo(seed + 9, 2, 0.4, 0.6), quartzMat, nQ), d = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);
  const shades = ["#F6D985", "#EDBE55", "#E0A23A", "#C98A2A", "#F2CC6A", "#B8782A"].map((h) => new THREE.Color(h));
  let g = 0, q = 0; const glints: THREE.Vector3[] = [];
  for (let tries = 0; tries < 6000 && (g < nG || q < nQ); tries++) {
    const k = R(), w = thick(k), isGold = g < nG && (q >= nQ || R() < 0.72);
    if (R() > w) continue;
    const spread = (R() - 0.5) * (isGold ? 0.18 : 0.34) * (0.4 + w);
    const s = isGold ? 0.02 + Math.pow(R(), 1.8) * 0.075 * (0.5 + w) : 0.03 + R() * 0.06;
    const W = onWall(wall, angAt(k) + spread / 2.9, zAt(k) + (R() - 0.5) * 0.12, -s * (isGold ? 0.35 : 0.55));
    d.position.copy(W.p); d.quaternion.setFromUnitVectors(up, W.n); d.rotateY(R() * 6.28);
    d.scale.set(s * (1 + R() * 0.8), s * (isGold ? 0.55 : 0.45), s * (1 + R() * 0.8)); d.updateMatrix();
    if (isGold) { if (s > 0.06 && glints.length < 7) glints.push(W.p.clone().addScaledVector(W.n, s * 0.9)); G.setMatrixAt(g, d.matrix); G.setColorAt(g, shades[Math.floor(R() * shades.length)].clone().multiplyScalar(0.85 + R() * 0.3)); g++; }
    else { Q.setMatrixAt(q, d.matrix); q++; }
  }
  G.count = g; Q.count = q; G.receiveShadow = true; Q.receiveShadow = true; G.castShadow = true;
  grp.add(Q, G);
  const centre = pts[Math.floor(pts.length * 0.45)].clone(), n = onWall(wall, angAt(0.45), zAt(0.45)).n;
  return { group: grp, points: pts, centre, normal: n, glints };
}
