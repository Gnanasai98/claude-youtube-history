// Procedural props. Each returns an Object3D built from shared geometries and materials,
// with size, tone, wear and a seed, so the same call always gives the same prop.
import * as THREE from "three";
import { fbm, rng } from "./rng";
import { ironTex, plankTex, woodTex } from "./textures";
import { enhance } from "./shading";

const shadowy = (o: THREE.Object3D) => { o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
// Roughen a geometry so nothing looks like a perfect primitive.
export function jitter(g: THREE.BufferGeometry, amt: number, seed: number, freq = 3) {
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setXYZ(i, x + fbm(x * freq, y * freq, z * freq + seed, 2) * amt, y + fbm(x * freq + 5, y * freq, z * freq + seed, 2) * amt, z + fbm(x * freq, y * freq + 9, z * freq + seed, 2) * amt); }
  g.computeVertexNormals(); return g;
}
const mats = new Map<string, THREE.Material>();
const mat = (k: string, f: () => THREE.Material) => { if (!mats.has(k)) mats.set(k, f()); return mats.get(k)!; };
export const woodMat = (tone = "#7A4E30") => mat(`wood${tone}`, () => { const t = woodTex(tone); return enhance(new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, roughness: 1, envMapIntensity: 0.15 }), { macro: 0.18, macroScale: 1.3, rough: 0.2 }); });
export const ironMat = () => mat("iron", () => { const t = ironTex(); return enhance(new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, metalness: 0.75, roughness: 0.75, envMapIntensity: 0.5 }), { macro: 0.15, macroScale: 2, rough: 0.3, roughScale: 6 }); });
export const goldMat = () => mat("gold", () => enhance(new THREE.MeshStandardMaterial({ color: "#E8B04A", metalness: 1, roughness: 0.3, emissive: "#3A2000", emissiveIntensity: 0.12, envMapIntensity: 1.3, side: THREE.DoubleSide }), { rough: 0.45, roughScale: 30 }));

// Timber: a box with chamfer-like wobble and grain along its length.
export function timber(len: number, w = 0.22, seed = 1, tone = "#6A4428") {
  const g = jitter(new THREE.BoxGeometry(w, len, w, 2, Math.max(2, Math.round(len * 4)), 2), w * 0.12, seed, 2.5);
  const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.3 + seed * 0.17, uv.getY(i) * len * 0.4);
  return shadowy(new THREE.Mesh(g, woodMat(tone)));
}
// Mine support set: two leaning posts, a header beam, a brace, nails of iron.
export function supportFrame(halfW: number, h: number, seed: number) {
  const R = rng(seed), grp = new THREE.Group();
  const tones = ["#6A4428", "#5E3E26", "#74502E", "#56402C", "#6E4A2A"], tone = () => tones[Math.floor(R() * tones.length)];
  const lean = 0.03 + R() * 0.07, pw = 0.2 + R() * 0.09, hw = halfW * (0.92 + R() * 0.14);
  const posts: number[] = [];
  for (const s of [-1, 1]) { const ph = h + 0.1 + (R() - 0.5) * 0.12; const p = timber(ph, pw * (0.9 + R() * 0.2), seed + s * 3, tone()); p.position.set(s * hw, ph / 2 - 0.05, (R() - 0.5) * 0.08); p.rotation.z = s * lean + (R() - 0.5) * 0.04; p.rotation.y = (R() - 0.5) * 0.3; grp.add(p); posts.push(ph); }
  const top = timber(hw * 2 + 0.4 + R() * 0.5, 0.22 + R() * 0.08, seed + 7, tone()); top.rotation.z = Math.PI / 2 + (R() - 0.5) * 0.06; top.position.set((R() - 0.5) * 0.15, Math.min(...posts) - 0.02, 0); grp.add(top);
  if (R() > 0.45) { const lag = timber(hw * 2 + 0.2, 0.09, seed + 9, tone()); lag.rotation.z = Math.PI / 2; lag.rotation.x = (R() - 0.5) * 0.1; lag.position.set(0, top.position.y + 0.17, (R() - 0.5) * 0.3); grp.add(lag); }
  if (R() > 0.35) { const sd = R() > 0.5 ? 1 : -1, br = timber(0.8 + R() * 0.4, 0.11 + R() * 0.05, seed + 11, tone()); br.rotation.z = sd * -Math.PI / 4 * (0.8 + R() * 0.4); br.position.set(sd * (hw - 0.34), h - 0.35, 0.04); grp.add(br); }
  return grp;
}
// Barrel: lathe profile with bulge, staves, three iron hoops, a lid.
export function barrel(h = 0.9, r = 0.32, seed = 1, tone = "#7A4A2A") {
  const pts: THREE.Vector2[] = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(r * (0.82 + 0.18 * Math.sin(t * Math.PI)), t * h)); }
  const g = jitter(new THREE.LatheGeometry(pts, 28), 0.008, seed, 6);
  const st = plankTex(tone, 14, 512, true);
  const body = new THREE.Mesh(g, enhance(new THREE.MeshStandardMaterial({ map: st.map, normalMap: st.normalMap, roughnessMap: st.roughnessMap, roughness: 1, envMapIntensity: 0.15 }), { macro: 0.2, macroScale: 3, rough: 0.2 }));
  const grp = new THREE.Group(); grp.add(body);
  for (const t of [0.1, 0.5, 0.9]) { const rr = r * (0.82 + 0.18 * Math.sin(t * Math.PI)) + 0.012; const hoop = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.018, 6, 40), ironMat()); hoop.rotation.x = Math.PI / 2; hoop.position.y = t * h; hoop.scale.z = 1.8; grp.add(hoop); }
  const lid = new THREE.Mesh(new THREE.CircleGeometry(r * 0.8, 28), woodMat(tone)); lid.rotation.x = -Math.PI / 2; lid.position.y = h - 0.02; grp.add(lid);
  return shadowy(grp);
}
// Crate: plank faces plus a raised frame along every edge.
export function crate(s = 0.7, seed = 1, tone = "#8A5A34") {
  const grp = new THREE.Group(), pt = plankTex(tone, 5, 512, false);
  const box = new THREE.Mesh(jitter(new THREE.BoxGeometry(s, s, s, 3, 3, 3), 0.006, seed, 4), enhance(new THREE.MeshStandardMaterial({ map: pt.map, normalMap: pt.normalMap, roughnessMap: pt.roughnessMap, roughness: 1, envMapIntensity: 0.15 }), { macro: 0.2, macroScale: 3, rough: 0.2 }));
  grp.add(box); const e = s / 2 + 0.012, b = 0.07;
  const edge = (x: number, y: number, z: number, ax: "x" | "y" | "z") => { const m = timber(s + 0.02, b, seed + x * 3 + y * 5 + z * 7, "#5A3A22"); if (ax === "x") m.rotation.z = Math.PI / 2; if (ax === "z") m.rotation.x = Math.PI / 2; m.position.set(x, y, z); grp.add(m); };
  for (const a of [-e, e]) for (const c of [-e, e]) { edge(0, a, c, "x"); edge(a, 0, c, "y"); edge(a, c, 0, "z"); }
  grp.position.y = s / 2; const o = new THREE.Group(); o.add(grp); return shadowy(o);
}
// Lantern: iron frame, glowing glass, cap and bail handle. Returns the glass for emissive control.
export function lantern(scale = 1) {
  const grp = new THREE.Group(), iron = ironMat();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.2, 16), new THREE.MeshStandardMaterial({ color: "#FFD27A", emissive: "#FFC070", emissiveIntensity: 2.2, roughness: 0.3 }));
  glass.position.y = 0.14; grp.add(glass);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4, bar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 5), iron); bar.position.set(Math.cos(a) * 0.088, 0.14, Math.sin(a) * 0.088); grp.add(bar); }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 16), iron); base.position.y = 0.02; grp.add(base);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.09, 16), iron); cap.position.y = 0.29; grp.add(cap);
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.007, 5, 20, Math.PI), iron); bail.position.y = 0.33; grp.add(bail);
  grp.scale.setScalar(scale); grp.traverse((c) => { if ((c as THREE.Mesh).isMesh && c !== glass) c.castShadow = true; });
  return { group: grp, glass };
}
// Pickaxe and shovel, leaning.
export function pickaxe(seed = 1) {
  const grp = new THREE.Group(); const handle = timber(0.95, 0.045, seed, "#8A6038"); handle.position.y = 0.47; grp.add(handle);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.32, 0.9, 0), new THREE.Vector3(0, 1.02, 0), new THREE.Vector3(0.32, 0.9, 0));
  const head = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.03, 6), ironMat()); grp.add(head);
  for (const s of [-1, 1]) { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 6), ironMat()); tip.position.set(s * 0.36, 0.88, 0); tip.rotation.z = s * (Math.PI / 2 + 0.5); grp.add(tip); }
  return shadowy(grp);
}
export function shovel(seed = 2) {
  const grp = new THREE.Group(); const handle = timber(1.1, 0.04, seed, "#8A6038"); handle.position.y = 0.55 + 0.25; grp.add(handle);
  const blade = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), ironMat()); blade.scale.set(1, 1.6, 0.25); blade.rotation.x = Math.PI; blade.position.y = 0.26; grp.add(blade);
  return shadowy(grp);
}
// Mine cart: tapered iron tub on wheels, filled with ore.
export function cart(seed = 4) {
  const grp = new THREE.Group(); const g = new THREE.BoxGeometry(0.9, 0.55, 1.3, 2, 2, 2); const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 1.18); p.setZ(i, p.getZ(i) * 1.12); }
  g.computeVertexNormals(); const tub = new THREE.Mesh(jitter(g, 0.01, seed, 3), ironMat()); tub.position.y = 0.55; grp.add(tub);
  for (const x of [-0.42, 0.42]) for (const z of [-0.45, 0.45]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 14), ironMat()); w.rotation.z = Math.PI / 2; w.position.set(x * 1.3, 0.16, z); grp.add(w); }
  return shadowy(grp);
}
