// Illustrated documentary world, revision 2: layered geology, painted rock atlas, crisp illustrated light,
// the explorer variant, a continuous gold vein and story props.
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CAST } from "../Paper/sheetCast";
import { SLook } from "../Paper/SheetRig";
import { CAVERN, Cavern, boulderGeo, drift, floorH, pebbles, rockPaint } from "./cavern";
import { buildStrataCave, goldVein2, measuringTape, rubble, veinHalo } from "./geology";
import { rockAtlas } from "./rockpaint";
import { painterly, Paint } from "./painterly";
import { barrel, cart, crate, lantern, supportFrame } from "./props";
import { oreHeap } from "./scatter";
import { FlatCard, useRigTexture } from "./character";
import { ExplorerRig } from "../Paper/ExplorerRig";
import { Post } from "./post";
import { dotTex } from "./textures";
import { fbm, lerp, rng, smoother } from "./rng";

export const MINE2_FRAMES = 150;
const CAVE: Cavern = { ...CAVERN, z0: 3, z1: -18 };
// Same persistent explorer as the benchmark, now carrying the lantern that lights the find.
export const EXPLORER: SLook = { ...CAST.watchman, coat: "#7A5634", coatDark: "#5A3C22", waist: "#B89A6A", hat: "widebrim", hatColor: "#4E3A28", stubble: true, hold: "lantern", expr: "shocked" };
const WALL0: Paint = { scale: [4.0, 1.3], patchScale: 7, strokes: 1.1, bumps: 0.4, jitter: 0.3, strata: 1.6, bands: 4, step: 0.65, shadow: "#4A2818", shadowMix: 0.7, shadowEnd: 0.035 };

const WALL: Paint = { atlas: rockAtlas(), cracks: 0.5, scale: [2.2, 0.7], patchScale: 6, strokes: 1.0, bumps: 0.5, jitter: 0.2, strata: 0, edge: 0.06, bands: 4, step: 0.55, shadow: "#5A3220", shadowMix: 0.55, shadowEnd: 0.03 };

type Key = { f: number; pos: [number, number, number]; look: [number, number, number]; fov: number };
// over-the-shoulder push: explorer large on the left, the seam on the right, the passage behind them
const CAM: Key[] = [
  { f: 0, pos: [-0.95, 1.3, 1.6], look: [1.3, 0.95, -2.8], fov: 42 },
  { f: 100, pos: [-0.7, 1.12, 0.75], look: [1.45, 0.98, -2.9], fov: 40 },
  { f: 150, pos: [-0.66, 1.11, 0.68], look: [1.47, 0.98, -2.9], fov: 40 },
];
function camAt(f: number) {
  for (let i = 0; i < CAM.length - 1; i++) { const a = CAM[i], b = CAM[i + 1]; if (f <= b.f) { const t = smoother((f - a.f) / (b.f - a.f)); return { pos: a.pos.map((v, k) => lerp(v, b.pos[k], t)) as [number, number, number], look: a.look.map((v, k) => lerp(v, b.look[k], t)) as [number, number, number], fov: lerp(a.fov, b.fov, t) }; } }
  const l = CAM[CAM.length - 1]; return { pos: l.pos, look: l.look, fov: l.fov };
}
const EXP_AT: [number, number, number] = [0.55, 0.02, -2.0];
const GOLD = { a0: -0.12, zA: -1.7, zB: -4.4 };

// Props keep their shapes but take the painterly treatment so nothing reads as PBR-plastic.
const repaint = (o: THREE.Object3D, p: Paint) => { const seen = new Map<THREE.Material, THREE.Material>(); o.traverse((c) => { const m = c as THREE.Mesh; if (!m.isMesh) return; const src = m.material as THREE.MeshStandardMaterial; if (!src.isMeshStandardMaterial || src.emissiveIntensity > 1) return; if (!seen.has(src)) seen.set(src, painterly(src.clone(), p)); m.material = seen.get(src)!; }); return o; };

// Built once and cached: everything is seeded, so every frame and every render sees the same world.
let built: { root: THREE.Group; gold: { c: THREE.Vector3; n: THREE.Vector3; glints: THREE.Vector3[] } } | null = null;
function world() {
  if (built) return built;
  {
    const C = CAVE, root = new THREE.Group();
    const cave = buildStrataCave(C, 300, 420, WALL); root.add(cave);
    const gold = goldVein2(cave, 7, GOLD.a0, GOLD.zA, GOLD.zB); root.add(gold.group);
    veinHalo(cave, gold.samples);
    // large formations: a foreground mass framing the right edge, a fallen block behind the explorer
    const mass = (seed: number, x: number, z: number, s: [number, number, number], ry: number) => { const m = new THREE.Mesh(boulderGeo(seed, 5, 0.34, 0.75), rockPaint(WALL)); m.position.set(x + drift(z), 0, z); m.scale.set(...s); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; root.add(m); return m; };
    mass(3, -0.75, -0.55, [0.42, 0.34, 0.5], 0.4);   // foreground rock, bottom-left of frame
    root.add(rubble(9, new THREE.Vector3(-0.45, 0, -0.75), 22, 0.3, { ...WALL, cracks: 0, strata: 0 }));
    mass(8, -1.9, -3.6, [0.7, 0.55, 0.9], 1.1);
    mass(12, 1.7, -7.0, [0.8, 1.1, 0.9], 0.2);
    // stones only where they help the read: wall bases and a few near the find
    root.add(pebbles(C, 21, [[-1.5, -1.6, 0.1], [-1.35, -0.6, 0.07], [-1.7, -4.4, 0.18], [1.3, -5.6, 0.12], [-1.2, -6.4, 0.09], [1.55, -4.9, 0.1]], WALL));
    // story props: rubble under the seam, the tape measuring it, tools set down, supplies behind
    const under = new THREE.Vector3(1.7 + drift(-2.9), 0, -2.9);
    root.add(rubble(5, under, 46, 0.45, { ...WALL, cracks: 0, strata: 0 }));
    root.add(measuringTape(cave, -0.62, -0.16, -3.25, new THREE.Vector3(1.2 + drift(-2.75), floorH(1.2, -2.75), -2.75)));
    const P0 = { ...WALL0, strata: 0, strokes: 0.55, scale: [0.9, 0.3] as [number, number] };
    const put = (o: THREE.Object3D, x: number, z: number, ry = 0, rz = 0, y = 0) => { o.position.set(x + drift(z), floorH(x + drift(z), z) + y, z); o.rotation.set(0, ry, rz); root.add(repaint(o, P0)); return o; };
    put(barrel(0.82, 0.3, 3, "#6A4428"), -1.45, -5.0, 0.3); put(crate(0.55, 4, "#7A5232"), -1.1, -5.6, 0.5);
    const l2 = lantern(1.0); put(l2.group, -1.45, -5.0, 0, 0, 0.84);
    // the mine, kept in the background: timbering and an ore cart down the passage
    for (const [i, z] of [-6.2, -9.6, -13.0].entries()) { const f = repaint(supportFrame(1.45, 2.4, 200 + i), { ...WALL0, strata: 0, strokes: 0.6, scale: [0.9, 0.3] }); f.position.set(drift(z), 0, z); f.rotation.y = 0.1; root.add(f); }
    const ct = repaint(cart(4), { ...WALL0, strata: 0, strokes: 0.5 }); ct.position.set(drift(-8.4) - 0.3, 0, -8.4); ct.rotation.y = 0.25; ct.add(repaint(oreHeap(8), { ...WALL0, strata: 0 })); root.add(ct);
    built = { root, gold: { c: gold.centre, n: gold.normal, glints: gold.glints } };
    return built;
  }
}
const World: React.FC = () => {
  const { gl, scene } = useThree();
  return useMemo(() => {
    // only metals get an environment (gold glints); rock and wood are lit by the scene lights alone
    const pm = new THREE.PMREMGenerator(gl), env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    world().root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && m.isMeshStandardMaterial && m.metalness > 0.5) { m.envMap = env; m.needsUpdate = true; } });
    void scene;
    return <primitive object={world().root} />;
  }, [gl, scene]);
};

const Lights: React.FC<{ f: number; lamp: THREE.Vector3; gold: THREE.Vector3 | null; goldN: THREE.Vector3 | null }> = ({ f, lamp, gold, goldN }) => {
  const flick = 1 + 0.05 * fbm(f * 0.21, 1.3, 0.2, 2) + 0.02 * Math.sin(f * 0.9);
  const bounce = gold && goldN ? gold.clone().addScaledVector(goldN, 0.35) : new THREE.Vector3(1, 1, -2.5);
  return <>
    {/* warm ambient: shadows stay earthy, never blue-grey */}
    <hemisphereLight args={["#E0A878", "#9A6A40", 0.55]} />
    {/* soft directional: a broad warm wash from high camera-left, as if from a shaft further back */}
    <directionalLight position={[-2.5, 5, 2.5]} intensity={0.9} color="#FFE2BC" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0008} shadow-normalBias={0.03} shadow-radius={6} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-near={0.5} shadow-camera-far={20} />
    {/* the explorer's lantern: the key, the only shadow caster */}
    <pointLight position={lamp.toArray()} intensity={4 * flick} color="#FFD2A0" decay={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} shadow-normalBias={0.03} shadow-radius={8} shadow-camera-near={0.05} shadow-camera-far={20} />
    {/* the lantern on the barrel behind: separates the explorer from the background */}
    <pointLight position={[-1.45 + drift(-5.0), 1.1, -5.0]} intensity={3 * flick} color="#FFC27A" decay={2} distance={5} />
    {/* golden bounce off the seam */}
    <pointLight position={bounce.toArray()} intensity={0.8 * flick} color="#FFC860" decay={2} distance={2.2} />
    {/* atmospheric depth: warm haze glow down the passage */}
    <pointLight position={[drift(-11), 1.8, -11]} intensity={30} color="#E89A52" decay={2} distance={12} />
    <pointLight position={[drift(-18), 2.0, -18]} intensity={40} color="#D6A46E" decay={2} distance={14} />
  </>;
};

const Motes: React.FC<{ f: number }> = ({ f }) => {
  const N = 260, base = useMemo(() => { const R = rng(77), a = new Float32Array(N * 3); for (let i = 0; i < N; i++) { a[i * 3] = (R() - 0.5) * 3.4; a[i * 3 + 1] = 0.2 + R() * 2.6; a[i * 3 + 2] = 1.4 - R() * 6; } return a; }, []);
  const g = useMemo(() => { const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(base.slice(), 3)); return gg; }, [base]);
  const tex = useMemo(() => dotTex(), []);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < N; i++) { p.setX(i, base[i * 3] + Math.sin(f / 60 + i) * 0.06 + f * 0.001); p.setY(i, base[i * 3 + 1] + Math.sin(f / 45 + i * 1.7) * 0.05 + f * 0.0006); }
  p.needsUpdate = true;
  return <points geometry={g}><pointsMaterial map={tex} size={0.03} color="#FFD69A" transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
};

// A few star glints on the biggest nuggets, crisp (overlay layer), twinkling out of phase.
const Glints: React.FC<{ f: number; pts: THREE.Vector3[]; tex: THREE.Texture }> = ({ f, pts, tex }) => <>
  {pts.map((p, i) => { const tw = Math.max(0, Math.sin(f * 0.11 + i * 2.3)) ** 6; return <sprite key={i} layers={1} position={p.toArray()} scale={[0.05 + 0.07 * tw, 0.05 + 0.07 * tw, 1]}><spriteMaterial map={tex} color="#FFF2C8" transparent opacity={0.25 + 0.75 * tw} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>; })}
</>;

const CamRig: React.FC<{ f: number; aspect: number }> = ({ f, aspect }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera; const c = camAt(f);
  camera.position.set(...c.pos); camera.fov = c.fov; camera.aspect = aspect; camera.near = 0.05; camera.far = 80; camera.lookAt(new THREE.Vector3(...c.look)); camera.updateProjectionMatrix();
  return null;
};

export const IllustratedMine: React.FC = () => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig();
  const gold = world().gold;
  const glow = useMemo(() => dotTex(), []);
  const k = smoother((f - 40) / 12);
  const tex = useRigTexture(EXPLORER, { t: f / 30, blink: ((f + 40) % 80) < 4 ? 1 : 0, expr: f > 40 ? "shocked" : "worried", armF: lerp(25, 55, k), elbowF: lerp(15, 10, k), armB: lerp(-4, -22, k), turn: 0.5, tilt: lerp(0, -4, k), talk: 0 }, 1.6, ExplorerRig);
  const c = camAt(f); const cam = new THREE.Vector3(...c.pos);
  const yaw = Math.atan2(cam.x - EXP_AT[0], cam.z - EXP_AT[2]);
  const H = 1.72;
  // the lantern's light sits exactly where the rig draws the lantern glass
  const aF = lerp(25, 55, k), eF = lerp(15, 10, k), rad = Math.PI / 180;
  const hx = 84 + 150 * Math.sin(aF * rad) + 135 * Math.sin((aF + eF) * rad), hy = -650 + 150 * Math.cos(aF * rad) + 135 * Math.cos((aF + eF) * rad) + 82;
  const u = H / 1230, right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const lamp = new THREE.Vector3(EXP_AT[0], EXP_AT[1] + 0.045 - hy * u, EXP_AT[2]).addScaledVector(right, hx * u).add(new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(0.05));
  const focus = cam.distanceTo(new THREE.Vector3(EXP_AT[0], 1.2, EXP_AT[2]));
  return <div style={{ width, height, background: "#000" }}>
    <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFSoftShadowMap }} gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}>
      <color attach="background" args={["#24140C"]} />
      <fog attach="fog" args={["#2E1A10", 7, 24]} />
      <World />
      <Lights f={f} lamp={lamp} gold={gold.c} goldN={gold.n} />
      <FlatCard art={tex} at={[EXP_AT[0], EXP_AT[1] + 0.045, EXP_AT[2]]} height={H} pad={1.6} layer={1} cast={[-0.9, 0.4]} yaw={yaw} tint="#FFE8CC" lightSide={1} shade={0.18} />
      <sprite layers={1} position={lamp.toArray()} scale={[0.36, 0.36, 1]}><spriteMaterial map={glow} color="#FFC070" transparent depthTest={false} opacity={0.45 * (0.95 + 0.05 * Math.sin(f * 0.7))} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      <Glints f={f} pts={gold.glints} tex={glow} />
      <Motes f={f} />
      <CamRig f={f} aspect={width / height} />
      <Post frame={f} focus={focus} aperture={0} maxblur={0} bloom={[0.1, 0.35, 0.95]} paint={0} overlay={1}
        grade={{ lift: [0.03, 0.018, 0.01], gain: [1.0, 0.98, 0.93], sat: 0.92, contrast: 1.03, vignette: 0.3, grain: 0.02 }} />
    </ThreeCanvas>
  </div>;
};
