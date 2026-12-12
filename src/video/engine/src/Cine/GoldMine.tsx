// Benchmark scene: a gold-mine discovery. Everything is generated in code from seeds.
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CAST } from "../Paper/sheetCast";
import { SLook } from "../Paper/SheetRig";
import { MINE, buildFloor, buildTunnel, bend, tintNear } from "./cave";
import { barrel, cart, crate, lantern, pickaxe, shovel, supportFrame } from "./props";
import { goldVein, oreHeap, rails, rocks, sleepers } from "./scatter";
import { CharacterCard, useRigTexture } from "./character";
import { Post } from "./post";
import { dotTex } from "./textures";
import { fbm, lerp, rng, smoother } from "./rng";

export const GOLDMINE_FRAMES = 150;
// Persistent character: one id, one look, reused in every scene.
export const EXPLORER: SLook = { ...CAST.watchman, coat: "#7A5634", coatDark: "#5A3C22", waist: "#B89A6A", hat: "widebrim", hatColor: "#4E3A28", stubble: true, hold: "none", expr: "shocked" };

type Key = { f: number; pos: [number, number, number]; look: [number, number, number]; fov: number };
const CAM: Key[] = [
  { f: 0, pos: [-0.55, 1.45, 3.3], look: [0.5, 1.15, -2.8], fov: 42 },
  { f: 96, pos: [-0.25, 1.36, 1.75], look: [0.62, 0.98, -2.6], fov: 40 }, // lands on explorer + vein, then a slow drift
  { f: 150, pos: [-0.22, 1.37, 1.65], look: [0.64, 0.99, -2.6], fov: 40 },
];
function camAt(f: number) {
  for (let i = 0; i < CAM.length - 1; i++) { const a = CAM[i], b = CAM[i + 1]; if (f <= b.f) { const t = smoother((f - a.f) / (b.f - a.f)); return { pos: a.pos.map((v, k) => lerp(v, b.pos[k], t)) as [number, number, number], look: a.look.map((v, k) => lerp(v, b.look[k], t)) as [number, number, number], fov: lerp(a.fov, b.fov, t) }; } }
  const l = CAM[CAM.length - 1]; return { pos: l.pos, look: l.look, fov: l.fov };
}
const EXP_AT: [number, number, number] = [-0.7, 0, -1.85];

const World: React.FC = () => {
  const { gl, scene } = useThree();
  return useMemo(() => {
    const T = MINE, root = new THREE.Group(), R = rng(42);
    const tunnel = buildTunnel(T); root.add(tunnel, buildFloor(T), rails(T), sleepers(T, 5));
    root.add(rocks(T, 260, [0.08, 0.4], 7, true), rocks(T, 900, [0.02, 0.07], 9, false));
    for (const [i, z] of [0.9, -5.8, -9.2, -12.6, -16.0, -19.4, -22.8].entries()) { const f = supportFrame(1.5, 2.45, 100 + i); f.position.set(bend(T, z), 0, z); f.rotation.y = Math.atan((bend(T, z - 0.01) - bend(T, z + 0.01)) / 0.02) * -1; root.add(f); }
    const vein = goldVein(T, tunnel, 3, -2.0, -5.0, 0.12); root.add(vein.group); tintNear(tunnel, vein.points, 0.38);
    const add = (o: THREE.Object3D, x: number, z: number, ry = 0, y = 0) => { o.position.set(x + bend(T, z), y, z); o.rotation.y = ry; root.add(o); return o; };
    add(barrel(0.98, 0.34, 1), -1.45, 0.35, 0.3); add(barrel(0.78, 0.29, 2, "#5E3A22"), -1.62, -0.35, 1.2); add(crate(0.66, 3), -1.2, 0.95, 0.35);
    add(crate(0.58, 4, "#6E4A2E"), -1.5, -3.8, 0.6); add(barrel(0.86, 0.3, 5, "#6A4428"), -1.3, -4.5, 0.2); add(crate(0.55, 6), 1.45, -6.6, -0.4);
    const pk = add(pickaxe(1), 1.45, -5.3, -1.2); pk.rotation.z = 0.3; const sh = add(shovel(2), -1.75, -2.6, 0.4); sh.rotation.z = -0.24;
    const ct = add(cart(4), 0, -6.4, 0); ct.add(oreHeap(8));
    // hanging lanterns (the near one is the key light; its body is drawn here, its light in <Lights>)
    const l1 = lantern(1.1); add(l1.group, 1.2, -2.35, 0, 1.95); const l2 = lantern(1.0); add(l2.group, -0.6, -9.2, 0, 1.98);
    for (const [x, z, y, l] of [[1.2, -2.35, 2.75, 1.3], [-0.6, -9.2, 2.55, 0.42]]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, l, 4), new THREE.MeshStandardMaterial({ color: "#3A2A1A" })); rope.position.set(x + bend(T, z), y, z); root.add(rope); }
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.35;
    void R; return <primitive object={root} />;
  }, [gl, scene]);
};

const Lights: React.FC<{ f: number }> = ({ f }) => {
  const flick = 1 + 0.06 * fbm(f * 0.21, 1.3, 0.2, 2) + 0.025 * Math.sin(f * 0.9);
  const flick2 = 1 + 0.07 * fbm(f * 0.17, 5.1, 0.7, 2);
  const T = MINE;
  return <>
    {/* cool ambient: shadows stay blue-grey, not orange */}
    <hemisphereLight args={["#5A6A8E", "#211C1A", 0.22]} />
    {/* key: the hanging lantern by the vein, the only light that casts shadows */}
    <pointLight position={[1.2 + bend(T, -2.35), 2.1, -2.35]} intensity={15 * flick} color="#FFC890" decay={2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.0015} shadow-normalBias={0.02} shadow-radius={5} shadow-camera-near={0.05} shadow-camera-far={20} />
    {/* cool fill from down the tunnel: rim on the explorer, separation from the background */}
    <directionalLight position={[-1.5, 2.5, -9]} intensity={0.55} color="#8EA4D8" />
    <pointLight position={[-0.6 + bend(T, -9.2), 2.13, -9.2]} intensity={4 * flick2} color="#FFC080" decay={2} distance={9} />
    <pointLight position={[bend(T, -17), 1.8, -17]} intensity={60} color="#7A96DA" decay={2} distance={14} />
  </>;
};

const Dust: React.FC<{ f: number }> = ({ f }) => {
  const N = 700, base = useMemo(() => { const R = rng(77), a = new Float32Array(N * 3); for (let i = 0; i < N; i++) { a[i * 3] = (R() - 0.5) * 3.6; a[i * 3 + 1] = R() * 2.9; a[i * 3 + 2] = 2.2 - R() * 9; } return a; }, []);
  const g = useMemo(() => { const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(base.slice(), 3)); return gg; }, [base]);
  const tex = useMemo(() => dotTex(), []);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < N; i++) { p.setX(i, base[i * 3] + Math.sin(f / 50 + i) * 0.08 + f * 0.0015); p.setY(i, base[i * 3 + 1] + Math.sin(f / 37 + i * 1.7) * 0.06 - f * 0.0008); }
  p.needsUpdate = true;
  return <points geometry={g}><pointsMaterial map={tex} size={0.035} color="#E8D8C0" transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} /></points>;
};

const CamRig: React.FC<{ f: number; aspect: number }> = ({ f, aspect }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera; const c = camAt(f);
  camera.position.set(...c.pos); camera.fov = c.fov; camera.aspect = aspect; camera.near = 0.05; camera.far = 80; camera.lookAt(new THREE.Vector3(...c.look)); camera.updateProjectionMatrix();
  return null;
};

export const GoldMine: React.FC = () => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig();
  const reveal = f > 40; // the take: worried -> shocked as the camera lands
  const k = smoother((f - 40) / 10); // pose snaps into the take over 10 frames
  const tex = useRigTexture(EXPLORER, { t: f / 30, blink: ((f + 40) % 80) < 4 ? 1 : 0, expr: reveal ? "shocked" : "worried", armF: lerp(8, 118, k), elbowF: lerp(12, 4, k), armB: lerp(-4, -28, k), turn: 0.5, tilt: lerp(0, -4, k), talk: 0 });
  const c = camAt(f); const cam = new THREE.Vector3(...c.pos);
  const yaw = Math.atan2(cam.x - EXP_AT[0], cam.z - EXP_AT[2]);
  const focus = cam.distanceTo(new THREE.Vector3(EXP_AT[0], 1.2, EXP_AT[2]));
  return <div style={{ width, height, background: "#000" }}>
    <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFSoftShadowMap }} gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12 }}>
      <color attach="background" args={["#141820"]} />
      <fog attach="fog" args={["#161B24", 5, 22]} />
      <World />
      <Lights f={f} />
      <CharacterCard art={tex} at={EXP_AT} height={1.72} yaw={yaw} lift={0.03} />
      <Dust f={f} />
      <CamRig f={f} aspect={width / height} />
      <Post frame={f} focus={focus} aperture={0.0006} maxblur={0.004} bloom={[0.16, 0.35, 0.96]} ao
        grade={{ lift: [0.012, 0.018, 0.03], gain: [1.0, 0.985, 0.96], sat: 1.0, contrast: 1.08, vignette: 0.24, grain: 0.025 }} />
    </ThreeCanvas>
  </div>;
};
