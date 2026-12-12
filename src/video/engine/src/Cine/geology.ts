// Geological cave surface: one continuous mesh whose walls are built from stacked rock layers.
// Each layer steps in or out, has an eroded top lip and an undercut base, and is split into blocks
// by vertical joints. Cracks are cut in. Colour comes per layer (ochre, beige, sienna, dark brown,
// neutral) with cavity darkening and lit lips, so rock boundaries are drawn by deliberate shading.
import * as THREE from "three";
import { fbm, ridged, rng } from "./rng";
import { Cavern, drift, floorH, onWall, radiusAt, smax } from "./cavern";
import { painterly, Paint } from "./painterly";

type Layer = { y0: number; h: number; off: number; tint: THREE.Color; block: number };
const PAL = ["#B5844C", "#CDB08A", "#8E4E2E", "#5E3E28", "#A07440", "#9C8A72", "#C29A64", "#7A4A2E"].map((h) => new THREE.Color(h));
function layers(seed: number): Layer[] {
  const R = rng(seed), out: Layer[] = []; let y = -1.2, prev = -1;
  while (y < 4.5) {
    const h = 0.22 + R() * 0.6; let k = Math.floor(R() * PAL.length); if (k === prev) k = (k + 3) % PAL.length; prev = k;
    out.push({ y0: y, h, off: R() < 0.45 ? (R() - 0.5) * 0.025 : (R() - 0.5) * 0.12, tint: PAL[k].clone().multiplyScalar(0.92 + R() * 0.16), block: 0.5 + R() * 1.3 }); y += h;
  }
  return out;
}
const hash = (a: number, b: number) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

export function strataSample(c: Cavern, L: Layer[], a: number, z: number) {
  const cs = Math.cos(a), sn = Math.sin(a), k = c.seed * 7.1;
  const wx = cs + 0.4 * fbm(cs * 0.7 + 3, sn * 0.7, z * 0.12, 3), wy = sn + 0.4 * fbm(cs * 0.7, sn * 0.7 + 5, z * 0.12 + 2, 3), wz = z + 1.2 * fbm(cs, sn, z * 0.1 + 9, 2);
  const big = 0.22 * fbm(wx * 0.55 + k, wy * 0.55, wz * 0.13, 3) + 0.07 * fbm(wx * 1.3, wy * 1.3 + k, wz * 0.3, 3)
    + 0.16 * Math.max(0, fbm(wz * 0.22 + 4, cs * 1.4, sn * 1.4, 3) - 0.08);
  // height on the wall, with a gentle dip and wander so layers are not ruler-straight
  const yy = c.cy + sn * c.R + 0.3 * Math.sin(z * 0.16 + 1.3 + cs * 0.8) + 0.4 * fbm(z * 0.12, cs * 0.9, 3.3, 3) + 0.12 * fbm(z * 0.5, cs * 2.5, 6.1, 2);
  let i = 0; while (i < L.length - 1 && yy > L[i].y0 + L[i].h) i++;
  const ly = L[i], f = THREE.MathUtils.clamp((yy - ly.y0) / ly.h, 0, 1);
  // block jointing along the passage
  const bz = (z + 0.25 * fbm(yy * 2, i, 1.7, 2)) / ly.block + hash(i, 3) * 5, bi = Math.floor(bz), bf = bz - bi;
  const jd = Math.min(bf, 1 - bf) * ly.block; // metres to the nearest joint
  const blockOff = (hash(i, bi) - 0.5) * 0.04;
  const lipE = THREE.MathUtils.smoothstep(f, 0.8, 0.97);                 // eroded, rounded-back top
  const under = 1 - THREE.MathUtils.smoothstep(f, 0.0, 0.14);            // undercut base
  const joint = 1 - THREE.MathUtils.smoothstep(jd, 0.0, 0.035);
  const crk = THREE.MathUtils.smoothstep(ridged(wx * 3.2, wy * 3.2 + k, wz * 0.9, 3), 0.86, 0.94);
  const pinch = THREE.MathUtils.clamp(0.5 + 1.4 * fbm(z * 0.22 + i * 3.7, i * 1.3, 0.7, 2), 0, 1); // ledges come and go along the wall
  const d = big + ly.off * pinch + blockOff - lipE * 0.03 * pinch - under * 0.016 * pinch - joint * 0.025 - crk * 0.012 + 0.006 * fbm(cs * 7, sn * 7, z * 2.4, 2);
  const lip = THREE.MathUtils.smoothstep(f, 0.66, 0.82) * (1 - lipE);     // the lit shelf just below the rounded edge
  return { d, lip: lip * pinch, cav: Math.max(under * 0.6 * pinch, joint * 0.8, crk * 0.7), layer: ly, block: hash(i, bi + 17) };
}

export function buildStrataCave(c: Cavern, na = 300, nz = 380, paint: Paint = {}) {
  const L = layers(c.seed * 13 + 1), N = (na + 1) * (nz + 1), P = new Float32Array(N * 3), col = new Float32Array(N * 3);
  const DUST = new THREE.Color("#A8845E"), DUST2 = new THREE.Color("#8A6646"), DEEP = new THREE.Color("#3A2216"), tmp = new THREE.Color();
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= na; i++) {
    const a = -Math.PI / 2 + (i / na) * Math.PI * 2, z = c.z0 + (c.z1 - c.z0) * (j / nz), k = j * (na + 1) + i;
    const s = strataSample(c, L, a, z), r = radiusAt(c, z) * (1 + s.d);
    const x = drift(z) + Math.cos(a) * r * c.sx, y0 = c.cy + Math.sin(a) * r, fy = c.floorY + floorH(x, z), y = smax(y0, fy, 0.45);
    P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z;
    const floorness = THREE.MathUtils.smoothstep(0.35 - (y - fy), 0, 0.3);
    tmp.copy(s.layer.tint).multiplyScalar(0.94 + s.block * 0.12);
    tmp.lerp(DEEP, s.cav * 0.38);
    tmp.multiplyScalar(1 + s.lip * 0.22);
    tmp.lerp(DUST, floorness * 0.85).lerp(DUST2, floorness * THREE.MathUtils.clamp(fbm(x * 0.8, z * 0.8, 2.2, 3) * 2 + 0.2, 0, 0.6));
    col[k * 3] = tmp.r; col[k * 3 + 1] = tmp.g; col[k * 3 + 2] = tmp.b;
  }
  for (let j = 0; j <= nz; j++) { const a = j * (na + 1), b = a + na; for (let d = 0; d < 3; d++) { P[b * 3 + d] = P[a * 3 + d]; col[b * 3 + d] = col[a * 3 + d]; } }
  const idx: number[] = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = painterly(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.BackSide }), paint);
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true;
  mesh.userData = { na, nz, P, c };
  return mesh;
}

// Gold vein: one continuous seam that meanders along a fracture, with tapering branches. Each section is
// a lens across the wall surface: edges sunk into the rock, crown standing a few millimetres proud.
// Colour varies along and across the seam (pale to deep gold, darker tarnish at the edges). A dark rock
// rim, then a cream quartz halo and an ochre stain are painted into the wall around it.
export function goldVein2(wall: THREE.Mesh, seed: number, a0: number, zA: number, zB: number) {
  const R = rng(seed), grp = new THREE.Group(), samples: { p: THREE.Vector3; w: number }[] = [], glints: THREE.Vector3[] = [];
  const gold = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.95, roughness: 0.36, emissive: "#4A2806", emissiveIntensity: 0.14, envMapIntensity: 0.8, side: THREE.DoubleSide });
  const pale = new THREE.Color("#F0C860"), rich = new THREE.Color("#D8962A"), deep = new THREE.Color("#94581A"), tarn = new THREE.Color("#5A3A1A");
  const seam = (ang: (k: number) => number, zz: (k: number) => number, wid: (k: number) => number, N: number, sd: number) => {
    const X = 7, pos: number[] = [], col: number[] = [], idx: number[] = [], c = new THREE.Color();
    for (let i = 0; i <= N; i++) {
      const k = i / N, a = ang(k), z = zz(k), w = wid(k);
      const eL = 1 + 0.6 * fbm(k * 30, 1, sd, 2), eR = 1 + 0.6 * fbm(k * 30, 2, sd, 2);
      const centre = onWall(wall, a, z); samples.push({ p: centre.p, w });
      for (let x = 0; x < X; x++) {
        const u = x / (X - 1) * 2 - 1, half = u < 0 ? w * eL : w * eR;
        const crown = (1 - u * u) * (0.008 + w * 0.15) * (0.6 + 0.8 * Math.max(0, fbm(k * 70, u * 3, sd + 2, 2) + 0.5)) - 0.002; // lumpy crown      // edges sunk, middle proud
        const q = onWall(wall, a + (u * half) / 2.4, z + u * half * 0.25, crown);
        pos.push(q.p.x, q.p.y, q.p.z);
        const t = 0.5 + 0.5 * fbm(k * 18 + u * 2, sd, 3.1, 2);
        c.copy(pale).lerp(rich, THREE.MathUtils.clamp(t * 1.4, 0, 1)).lerp(deep, THREE.MathUtils.clamp(t * 2 - 1.1, 0, 1)).lerp(tarn, Math.abs(u) ** 3 * 0.7);
        col.push(c.r, c.g, c.b);
      }
      if (w > 0.07 && R() < 0.08 && glints.length < 8) glints.push(centre.p.clone().addScaledVector(centre.n, 0.012));
    }
    for (let i = 0; i < N; i++) for (let x = 0; x < X - 1; x++) { const a = i * X + x, b = a + X; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, gold); m.receiveShadow = true; grp.add(m);
  };
  const ang = (k: number) => a0 + Math.sin(k * 2.4 + seed) * 0.12 + fbm(k * 4, seed, 0.3, 3) * 0.18;
  const zz = (k: number) => zA + (zB - zA) * k;
  const wid = (k: number) => (0.035 + 0.075 * THREE.MathUtils.clamp(fbm(k * 3.5 + seed, 1.7, 0.2, 3) * 1.6 + 0.55, 0, 1)) * Math.min(1, k * 8, (1 - k) * 8);
  seam(ang, zz, wid, 220, seed);
  for (let b = 0; b < 4; b++) {
    const k0 = 0.15 + b * 0.21 + R() * 0.06, len = 0.12 + R() * 0.12, dir = b % 2 ? 1 : -1, sweep = (0.22 + R() * 0.25) * dir;
    seam((k) => ang(k0 + k * len) + sweep * k * (1 + 0.3 * Math.sin(k * 6)), (k) => zz(k0 + k * len), (k) => wid(k0) * 0.55 * Math.min(1, (1 - k) * 1.6) * Math.min(1, 0.4 + k * 6), 60, seed + b + 1);
  }
  // a few embedded nuggets where the seam swells, flattened against the wall
  const lump = new THREE.IcosahedronGeometry(1, 2), nug = new THREE.MeshStandardMaterial({ color: "#EBC064", metalness: 0.95, roughness: 0.28, emissive: "#4A2806", emissiveIntensity: 0.12, envMapIntensity: 1.5 });
  const im = new THREE.InstancedMesh(lump, nug, 26), d = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0); let n = 0;
  for (let t = 0; t < 400 && n < 26; t++) { const k = R(), w = wid(k); if (w < 0.075) continue; const S = onWall(wall, ang(k) + (R() - 0.5) * w / 2.4, zz(k), -0.006); const s = 0.014 + R() * 0.02; d.position.copy(S.p); d.quaternion.setFromUnitVectors(up, S.n); d.rotateY(R() * 6); d.scale.set(s * 1.3, s * 0.6, s); d.updateMatrix(); im.setMatrixAt(n++, d.matrix); }
  im.count = n; grp.add(im);
  const mid = samples[Math.floor(220 * 0.45)];
  return { group: grp, samples, glints, centre: mid.p.clone(), normal: onWall(wall, ang(0.45), zz(0.45)).n };
}

// Paint the wall around the seam: dark rock rim hugging it, cream quartz beyond, then an ochre stain.
export function veinHalo(mesh: THREE.Mesh, samples: { p: THREE.Vector3; w: number }[]) {
  const g = mesh.geometry, p = g.getAttribute("position") as THREE.BufferAttribute, c = g.getAttribute("color") as THREE.BufferAttribute;
  const rim = new THREE.Color("#3E2616"), quartz = new THREE.Color("#E2D2B0"), stain = new THREE.Color("#B8762E"), v = new THREE.Vector3(), tmp = new THREE.Color();
  const box = new THREE.Box3().setFromPoints(samples.map((s) => s.p)).expandByScalar(0.5);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); if (!box.containsPoint(v)) continue;
    let best = 1e9; for (const s of samples) { const dd = v.distanceTo(s.p) - s.w; if (dd < best) best = dd; }
    if (best > 0.4) continue;
    const n = fbm(v.x * 9, v.y * 9, v.z * 9, 2) * 0.03, d = best + n;
    tmp.setRGB(c.getX(i), c.getY(i), c.getZ(i));
    tmp.lerp(stain, (1 - THREE.MathUtils.smoothstep(d, 0.05, 0.4)) * 0.45);
    tmp.lerp(quartz, (1 - THREE.MathUtils.smoothstep(d, 0.03, 0.12)) * 0.6);
    tmp.lerp(rim, 1 - THREE.MathUtils.smoothstep(d, 0.0, 0.035));
    c.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  c.needsUpdate = true;
}

// Measuring tape: a brass case on the floor and a yellow tape run up the wall to the seam (the explorer
// has been sizing the find). Ticks are painted on a canvas strip.
export function measuringTape(wall: THREE.Mesh, a0: number, a1: number, z: number, caseAt: THREE.Vector3) {
  const grp = new THREE.Group(), c = document.createElement("canvas"); c.width = 32; c.height = 512; const g = c.getContext("2d")!;
  g.fillStyle = "#E6C24A"; g.fillRect(0, 0, 32, 512); g.fillStyle = "#2A1A0E";
  for (let i = 0; i < 64; i++) { const y = i * 8; g.fillRect(0, y, i % 5 === 0 ? 20 : 10, 2); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapT = THREE.RepeatWrapping;
  const N = 40, pos: number[] = [], uv: number[] = [], idx: number[] = [], W = 0.026;
  let len = 0, prev: THREE.Vector3 | null = null;
  for (let i = 0; i <= N; i++) {
    const k = i / N, a = a0 + (a1 - a0) * k, s = onWall(wall, a, z + Math.sin(k * 3) * 0.04, 0.006);
    const side = new THREE.Vector3(0, 0, 1).cross(s.n).normalize().cross(s.n).normalize(); void side;
    const L = s.p.clone().add(new THREE.Vector3(0, 0, -W)), R = s.p.clone().add(new THREE.Vector3(0, 0, W));
    if (prev) len += prev.distanceTo(s.p); prev = s.p;
    pos.push(L.x, L.y, L.z, R.x, R.y, R.z); uv.push(0, len * 4, 1, len * 4);
    if (i < N) { const b = i * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
  }
  // the run across the floor from the case to the wall foot
  const foot = new THREE.Vector3(pos[0] * 0.5 + pos[3] * 0.5, pos[1], pos[2] * 0.5 + pos[5] * 0.5);
  const fg = new THREE.PlaneGeometry(W * 2, caseAt.distanceTo(foot)); fg.rotateX(-Math.PI / 2);
  const fm = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  fm.position.copy(caseAt.clone().add(foot).multiplyScalar(0.5)).setY(Math.min(caseAt.y, foot.y) + 0.012); fm.lookAt(foot.x, fm.position.y, foot.z); fm.rotateX(-Math.PI / 2); fm.rotateX(Math.PI / 2);
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  grp.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, side: THREE.DoubleSide })));
  const brass = new THREE.MeshStandardMaterial({ color: "#C8963A", metalness: 0.8, roughness: 0.35 });
  const cs = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.035, 24), brass); cs.rotation.z = Math.PI / 2; cs.position.copy(caseAt).setY(caseAt.y + 0.055); cs.castShadow = true;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 12), new THREE.MeshStandardMaterial({ color: "#2A1A0E" })); hub.rotation.z = Math.PI / 2; hub.position.copy(cs.position);
  grp.add(cs, hub);
  return grp;
}
// Broken rock chips under the seam (some flecked with gold): what fell when the explorer struck the wall.
export function rubble(seed: number, centre: THREE.Vector3, n: number, spread: number, paint: Paint) {
  const R = rng(seed), grp = new THREE.Group(), chip = new THREE.IcosahedronGeometry(1, 0), d = new THREE.Object3D();
  const rock = new THREE.InstancedMesh(chip, painterly(new THREE.MeshStandardMaterial({ color: "#B08458", roughness: 1, flatShading: true }), paint), n);
  const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: "#E8B24A", metalness: 0.9, roughness: 0.3, emissive: "#4A2806", emissiveIntensity: 0.15 }), Math.ceil(n / 4));
  let f = 0;
  for (let i = 0; i < n; i++) {
    const r = Math.pow(R(), 0.7) * spread, a = R() * Math.PI * 2, s = 0.015 + Math.pow(R(), 2) * 0.07;
    d.position.set(centre.x + Math.cos(a) * r, floorH(centre.x + Math.cos(a) * r, centre.z + Math.sin(a) * r) + s * 0.35, centre.z + Math.sin(a) * r * 1.6);
    d.rotation.set(R() * 6, R() * 6, R() * 6); d.scale.set(s * (0.8 + R() * 0.6), s * (0.5 + R() * 0.4), s * (0.8 + R() * 0.5)); d.updateMatrix(); rock.setMatrixAt(i, d.matrix);
    if (R() < 0.25 && f < fl.count) { d.scale.multiplyScalar(0.35); d.position.y += s * 0.3; d.updateMatrix(); fl.setMatrixAt(f++, d.matrix); }
  }
  fl.count = f; rock.castShadow = rock.receiveShadow = true; grp.add(rock, fl); return grp;
}
