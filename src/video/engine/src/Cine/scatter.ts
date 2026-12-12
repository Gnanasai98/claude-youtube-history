// Instanced rocks, pebbles, sleepers and ore: thousands of pieces in a few draw calls.
import * as THREE from "three";
import { fbm, rng } from "./rng";
import { jitter, woodMat, ironMat, goldMat } from "./props";
import { rockTex } from "./textures";
import { enhance } from "./shading";
import { Tunnel, bend, surfacePoint } from "./cave";

const rockVariants = (n: number, seed: number) => Array.from({ length: n }, (_, i) => {
  const g = new THREE.IcosahedronGeometry(1, i % 2 ? 1 : 2); const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let k = 0; k < p.count; k++) { const v = new THREE.Vector3().fromBufferAttribute(p, k); const d = 1 + 0.55 * fbm(v.x * 1.6 + i * 7 + seed, v.y * 1.6, v.z * 1.6, 3) - 0.2 * Math.abs(fbm(v.x * 4, v.y * 4 + i, v.z * 4, 2)); v.multiplyScalar(d); v.y *= 0.45 + (i % 3) * 0.15; v.x *= 1 + (i % 2) * 0.3; p.setXYZ(k, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
});
export function rocks(t: Tunnel, count: number, size: [number, number], seed: number, nearWalls = true) {
  const R = rng(seed), grp = new THREE.Group(), vars = rockVariants(6, seed), tx = rockTex(256, [1, 1]);
  const m = enhance(new THREE.MeshStandardMaterial({ map: tx.map, normalMap: tx.normalMap, roughnessMap: tx.roughnessMap, roughness: 1, flatShading: true, envMapIntensity: 0.1 }), { macro: 0.2, macroScale: 3, rough: 0.2 });
  const palette = ["#4E443C", "#625448", "#3E3632", "#6E6052", "#564A40", "#5A4C3C"].map((h) => new THREE.Color(h));
  const per = Math.ceil(count / vars.length), d = new THREE.Object3D();
  vars.forEach((g, vi) => {
    const im = new THREE.InstancedMesh(g, m, per); im.castShadow = true; im.receiveShadow = true;
    for (let i = 0; i < per; i++) {
      const z = t.z0 - 1 - R() * (t.z0 - t.z1 - 4);
      const side = R() < 0.5 ? -1 : 1, edge = nearWalls ? Math.pow(R(), 0.45) : R();
      const x0 = side * (0.85 + edge * 1.25); // keep the track clear
      const s = size[0] + Math.pow(R(), 3) * (size[1] - size[0]) * (nearWalls ? 0.6 + edge : 1);
      d.position.set(x0 + bend(t, z), s * 0.25, z); d.rotation.set(R() * 0.6, R() * 6.3, R() * 0.6); d.scale.set(s * (0.8 + R() * 0.5), s, s * (0.8 + R() * 0.5)); d.updateMatrix();
      im.setMatrixAt(i, d.matrix); im.setColorAt(i, palette[Math.floor(R() * palette.length)].clone().multiplyScalar(0.8 + R() * 0.4));
    }
    grp.add(im);
  });
  return grp;
}
export function sleepers(t: Tunnel, seed: number) {
  const R = rng(seed), n = Math.floor((t.z0 - t.z1) / 0.62), g = jitter(new THREE.BoxGeometry(1.7, 0.1, 0.2, 6, 1, 2), 0.014, seed, 3);
  const im = new THREE.InstancedMesh(g, woodMat("#5A3A24"), n), d = new THREE.Object3D(); im.castShadow = im.receiveShadow = true;
  let k = 0;
  for (let i = 0; i < n; i++) {
    if (R() < 0.05) continue; // a missing sleeper now and then
    const z = t.z0 - i * 0.62 - (R() - 0.5) * 0.12, sunk = R() * 0.05;
    d.position.set(bend(t, z) + (R() - 0.5) * 0.1, 0.03 - sunk, z);
    d.rotation.set((R() - 0.5) * 0.04, (R() - 0.5) * 0.16 + Math.atan(bendSlope(t, z)), (R() - 0.5) * 0.05);
    d.scale.set(0.88 + R() * 0.22, 0.8 + R() * 0.5, 0.8 + R() * 0.5); d.updateMatrix(); im.setMatrixAt(k, d.matrix);
    im.setColorAt(k++, new THREE.Color().setHSL(0.07 + R() * 0.03, 0.25 + R() * 0.2, 0.55 + R() * 0.35));
  }
  im.count = k; return im;
}
const bendSlope = (t: Tunnel, z: number) => (bend(t, z - 0.01) - bend(t, z + 0.01)) / 0.02;
export function rails(t: Tunnel) {
  const grp = new THREE.Group();
  for (const s of [-0.55, 0.55]) {
    const pts: THREE.Vector3[] = []; for (let z = t.z0; z >= t.z1; z -= 0.5) pts.push(new THREE.Vector3(bend(t, z) + s, 0.1, z));
    const shape = new THREE.Shape([new THREE.Vector2(-0.035, 0), new THREE.Vector2(0.035, 0), new THREE.Vector2(0.012, 0.03), new THREE.Vector2(0.012, 0.07), new THREE.Vector2(0.03, 0.08), new THREE.Vector2(0.03, 0.1), new THREE.Vector2(-0.03, 0.1), new THREE.Vector2(-0.03, 0.08), new THREE.Vector2(-0.012, 0.07), new THREE.Vector2(-0.012, 0.03)]);
    const g = new THREE.ExtrudeGeometry(shape, { steps: pts.length * 2, extrudePath: new THREE.CatmullRomCurve3(pts), bevelEnabled: false });
    const m = new THREE.Mesh(g, ironMat()); m.castShadow = m.receiveShadow = true; m.position.y = -0.05; grp.add(m);
  }
  return grp;
}
// Gold vein: a ribbon that follows the rock surface with ragged edges sunk into the wall, varying
// thickness, and half-buried flakes clustered where the seam is thickest. No glow, just metal.
export function goldVein(t: Tunnel, wall: THREE.Mesh, seed: number, zA: number, zB: number, a0: number) {
  const R = rng(seed), grp = new THREE.Group();
  const ribbon = (angAt: (k: number) => number, zAt: (k: number) => number, thick: (k: number) => number, N: number, sd: number) => {
    const pos: number[] = [], idx: number[] = [], pts: THREE.Vector3[] = [], W = t.R * t.sx;
    for (let i = 0; i <= N; i++) {
      const k = i / N, a = angAt(k), z = zAt(k), w = thick(k);
      const S = surfacePoint(wall, a, z, 0.006), C = S.p;
      const e1 = 1 + 0.7 * fbm(k * 40, 1, sd, 2), e2 = 1 + 0.7 * fbm(k * 40, 2, sd, 2);
      const L = surfacePoint(wall, a + (w * e1) / W, z, -0.004).p, Rr = surfacePoint(wall, a - (w * e2) / W, z, -0.004).p, M = C.clone().addScaledVector(S.n, w * 0.18);
      pos.push(L.x, L.y, L.z, M.x, M.y, M.z, Rr.x, Rr.y, Rr.z); pts.push(C);
      if (i < N) { const b = i * 3; idx.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5); }
    }
    const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, goldMat()); m.receiveShadow = true; grp.add(m); return pts;
  };
  const angAt = (k: number) => a0 + Math.sin(k * 3.2 + seed) * 0.16 + fbm(k * 6, seed, 0.3, 3) * 0.12;
  const zAt = (k: number) => zA + (zB - zA) * k;
  const taper = (k: number) => Math.min(1, k * 7, (1 - k) * 7);
  const thick = (k: number) => Math.max(0, 0.03 + 0.12 * (fbm(k * 5 + seed, 1.7, 0.2, 3) + 0.25)) * taper(k);
  const main = ribbon(angAt, zAt, thick, 200, seed);
  // branches: thinner seams splitting off up or down the wall
  const branches: THREE.Vector3[][] = [];
  for (let b = 0; b < 3; b++) {
    const k0 = 0.2 + b * 0.25 + R() * 0.08, len = 0.07 + R() * 0.08, dir = R() < 0.5 ? 1 : -1, drift = (0.18 + R() * 0.2) * dir;
    branches.push(ribbon((k) => angAt(k0 + k * len) + drift * k, (k) => zAt(k0 + k * len), (k) => (0.02 + 0.04 * (fbm(k * 6, b, seed, 2) + 0.3)) * Math.min(1, (1 - k) * 3, 0.6 + k * 4), 50, seed + b));
  }
  // flakes and nuggets, mostly half buried, oriented to the wall, denser where the seam is thick
  const fg = new THREE.IcosahedronGeometry(1, 0), n = 140, im = new THREE.InstancedMesh(fg, goldMat(), n), d = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);
  let placed = 0;
  for (let tries = 0; placed < n && tries < n * 8; tries++) {
    const k = R(), w = thick(k); if (R() > w / 0.07) continue;
    const spread = (R() - 0.5) * (0.03 + w * 2.0);
    const a = angAt(k) + spread / (t.R * t.sx), z = zAt(k) + (R() - 0.5) * 0.06;
    const s = 0.008 + Math.pow(R(), 2.5) * 0.035, S = surfacePoint(wall, a, z, -s * 0.15);
    d.position.copy(S.p); d.quaternion.setFromUnitVectors(up, S.n); d.rotateY(R() * 6.28); d.scale.set(s * (1 + R()), s * 0.35, s * (1 + R())); d.updateMatrix(); im.setMatrixAt(placed++, d.matrix);
  }
  im.count = placed; im.receiveShadow = true; grp.add(im);
  return { group: grp, points: main.concat(...branches) };
}
// Ore heap for the cart.
export function oreHeap(seed: number) {
  const R = rng(seed), grp = new THREE.Group(), g = new THREE.IcosahedronGeometry(1, 0), rock = new THREE.MeshStandardMaterial({ color: "#55493E", roughness: 1, flatShading: true }), d = new THREE.Object3D();
  const a = new THREE.InstancedMesh(g, rock, 60), b = new THREE.InstancedMesh(g, goldMat(), 18);
  for (let i = 0; i < 60; i++) { d.position.set((R() - 0.5) * 0.9, 0.78 + R() * 0.2 * (1 - Math.abs(R() - 0.5)), (R() - 0.5) * 1.25); d.rotation.set(R() * 6, R() * 6, R() * 6); d.scale.setScalar(0.07 + R() * 0.08); d.updateMatrix(); a.setMatrixAt(i, d.matrix); }
  for (let i = 0; i < 18; i++) { d.position.set((R() - 0.5) * 0.8, 0.9 + R() * 0.12, (R() - 0.5) * 1.1); d.rotation.set(R() * 6, R() * 6, R() * 6); d.scale.setScalar(0.04 + R() * 0.05); d.updateMatrix(); b.setMatrixAt(i, d.matrix); }
  a.castShadow = true; grp.add(a, b); return grp;
}
