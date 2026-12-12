// Instanced rocks, pebbles, sleepers and ore: thousands of pieces in a few draw calls.
import * as THREE from "three";
import { fbm, rng } from "./rng";
import { jitter, woodMat, ironMat, goldMat } from "./props";
import { rockTex } from "./textures";
import { Tunnel, bend, wallPoint } from "./cave";

const rockVariants = (n: number, seed: number) => Array.from({ length: n }, (_, i) => {
  const g = new THREE.IcosahedronGeometry(1, 1); const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let k = 0; k < p.count; k++) { const v = new THREE.Vector3().fromBufferAttribute(p, k); const d = 1 + 0.55 * fbm(v.x * 1.6 + i * 7 + seed, v.y * 1.6, v.z * 1.6, 3) - 0.2 * Math.abs(fbm(v.x * 4, v.y * 4 + i, v.z * 4, 2)); v.multiplyScalar(d); v.y *= 0.62; p.setXYZ(k, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
});
export function rocks(t: Tunnel, count: number, size: [number, number], seed: number, nearWalls = true) {
  const R = rng(seed), grp = new THREE.Group(), vars = rockVariants(3, seed), tx = rockTex(256, [1, 1]);
  const m = new THREE.MeshStandardMaterial({ map: tx.map, normalMap: tx.normalMap, roughness: 1, flatShading: true, envMapIntensity: 0.05 });
  const palette = ["#5A3E2C", "#6E5038", "#46322A", "#7A5A40", "#503A2E"].map((h) => new THREE.Color(h));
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
  const R = rng(seed), n = Math.floor((t.z0 - t.z1) / 0.62), g = jitter(new THREE.BoxGeometry(1.7, 0.1, 0.2, 4, 1, 1), 0.012, seed, 3);
  const im = new THREE.InstancedMesh(g, woodMat("#5A3A24"), n), d = new THREE.Object3D(); im.castShadow = im.receiveShadow = true;
  for (let i = 0; i < n; i++) { const z = t.z0 - i * 0.62 - R() * 0.06; d.position.set(bend(t, z) + (R() - 0.5) * 0.06, 0.02, z); d.rotation.set(0, (R() - 0.5) * 0.12 + Math.atan(bendSlope(t, z)), (R() - 0.5) * 0.03); d.scale.set(1, 1, 0.9 + R() * 0.3); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
  return im;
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
// Gold vein: a jagged tube pressed into the wall, branches, and nuggets that catch the light.
export function goldVein(t: Tunnel, seed: number, zA: number, zB: number, a0: number) {
  const R = rng(seed), grp = new THREE.Group();
  const path = (za: number, zb: number, a: number, amp: number, n: number) => Array.from({ length: n }, (_, i) => { const k = i / (n - 1); const z = za + (zb - za) * k; const ang = a + Math.sin(k * 3.5 + seed) * amp + Math.sin(k * 13 + seed) * amp * 0.25 + (R() - 0.5) * amp * 0.5; return wallPoint(t, ang, z, -0.012); });
  const tube = (pts: THREE.Vector3[], r: number) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 6, r, 7); jitter(g, r * 0.5, seed, 18); const m = new THREE.Mesh(g, goldMat()); m.castShadow = false; m.receiveShadow = true; grp.add(m); return pts; };
  const main = tube(path(zA, zB, a0, 0.2, 22), 0.05);
  for (let b = 0; b < 4; b++) { const s = main[2 + b * 4]; const zz = s.z; tube(path(zz, zz - 0.25 - R() * 0.5, a0 + (R() - 0.5) * 0.7, 0.08, 6), 0.012 + R() * 0.012); }
  const ng = new THREE.IcosahedronGeometry(1, 0), n = 70, im = new THREE.InstancedMesh(ng, goldMat(), n), d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const k = R(); const z = zA + (zB - zA) * k; const p = wallPoint(t, a0 + Math.sin(k * 3.5 + seed) * 0.2 + Math.sin(k * 13 + seed) * 0.05 + (R() - 0.5) * 0.09, z, 0.0); const s = 0.012 + Math.pow(R(), 3) * 0.05; d.position.copy(p); d.rotation.set(R() * 6, R() * 6, R() * 6); d.scale.setScalar(s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
  grp.add(im);
  return { group: grp, points: main };
}
// Ore heap for the cart.
export function oreHeap(seed: number) {
  const R = rng(seed), grp = new THREE.Group(), g = new THREE.IcosahedronGeometry(1, 0), rock = new THREE.MeshStandardMaterial({ color: "#5A4434", roughness: 1, flatShading: true }), d = new THREE.Object3D();
  const a = new THREE.InstancedMesh(g, rock, 60), b = new THREE.InstancedMesh(g, goldMat(), 18);
  for (let i = 0; i < 60; i++) { d.position.set((R() - 0.5) * 0.9, 0.78 + R() * 0.2 * (1 - Math.abs(R() - 0.5)), (R() - 0.5) * 1.25); d.rotation.set(R() * 6, R() * 6, R() * 6); d.scale.setScalar(0.07 + R() * 0.08); d.updateMatrix(); a.setMatrixAt(i, d.matrix); }
  for (let i = 0; i < 18; i++) { d.position.set((R() - 0.5) * 0.8, 0.9 + R() * 0.12, (R() - 0.5) * 1.1); d.rotation.set(R() * 6, R() * 6, R() * 6); d.scale.setScalar(0.04 + R() * 0.05); d.updateMatrix(); b.setMatrixAt(i, d.matrix); }
  a.castShadow = true; grp.add(a, b); return grp;
}
