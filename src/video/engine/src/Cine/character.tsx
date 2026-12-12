// Characters: our SheetRig (the owner's character sheet, unchanged) rasterised every frame onto a card
// that faces the camera. The card gets a soft "pillow" normal map built from the art's silhouette, so the
// scene's lights shade it like a rounded paper cut-out, plus ground occlusion, a contact shadow and real
// shadows from directional and point lights.
import React, { useEffect, useMemo } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { continueRender, delayRender } from "remotion";
import * as THREE from "three";
import { SheetRig, SLook, SPose } from "../Paper/SheetRig";
import { enhance } from "./shading";

const RIG_H = 1024, RIG_W = Math.round(RIG_H * 600 / 1230);
const NW = 128, NH = Math.round(NW * RIG_H / RIG_W); // normal map size

// Silhouette -> blurred height -> normals. Edges tilt away, the middle stays flat to the camera.
function pillowNormals(src: HTMLCanvasElement, out: HTMLCanvasElement, strength: number) {
  const g = out.getContext("2d")!; g.clearRect(0, 0, NW, NH); g.drawImage(src, 0, 0, NW, NH);
  const px = g.getImageData(0, 0, NW, NH); let h = new Float32Array(NW * NH);
  for (let i = 0; i < NW * NH; i++) h[i] = px.data[i * 4 + 3] / 255;
  const blur = (a: Float32Array, r: number) => { // separable box blur, 3 passes ~ gaussian
    const b = new Float32Array(a.length);
    for (let y = 0; y < NH; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * NW + Math.min(NW - 1, Math.max(0, x))];
      for (let x = 0; x < NW; x++) { b[y * NW + x] = s / (2 * r + 1); s += a[y * NW + Math.min(NW - 1, x + r + 1)] - a[y * NW + Math.max(0, x - r)]; } }
    for (let x = 0; x < NW; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[Math.min(NH - 1, Math.max(0, y)) * NW + x];
      for (let y = 0; y < NH; y++) { a[y * NW + x] = s / (2 * r + 1); s += b[Math.min(NH - 1, y + r + 1) * NW + x] - b[Math.max(0, y - r) * NW + x]; } }
  };
  for (let k = 0; k < 3; k++) blur(h, 7);
  for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) {
    const H = (xx: number, yy: number) => h[Math.min(NH - 1, Math.max(0, yy)) * NW + Math.min(NW - 1, Math.max(0, xx))];
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * NW + x) * 4;
    px.data[i] = (-dx / l * 0.5 + 0.5) * 255; px.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; px.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; px.data[i + 3] = 255;
  }
  g.putImageData(px, 0, 0);
}

// Must be called OUTSIDE the ThreeCanvas: the canvas mounts late, and frames would be captured before the art loads.
export function useRigTexture(look: SLook, pose: SPose) {
  const canvas = useMemo(() => { const c = document.createElement("canvas"); c.width = RIG_W; c.height = RIG_H; return c; }, []);
  const ncan = useMemo(() => { const c = document.createElement("canvas"); c.width = NW; c.height = NH; return c; }, []);
  const tex = useMemo(() => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [canvas]);
  const ntex = useMemo(() => new THREE.CanvasTexture(ncan), [ncan]);
  const svg = renderToStaticMarkup(<SheetRig look={look} pose={pose} height={RIG_H} />).replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${RIG_W}" height="${RIG_H}" `);
  useEffect(() => {
    const h = delayRender("rig");
    const img = new Image();
    img.onload = () => { const g = canvas.getContext("2d")!; g.clearRect(0, 0, RIG_W, RIG_H); g.drawImage(img, 0, 0, RIG_W, RIG_H); tex.needsUpdate = true; pillowNormals(canvas, ncan, 14); ntex.needsUpdate = true; continueRender(h); };
    img.onerror = () => continueRender(h);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }, [svg, canvas, tex, ncan, ntex]);
  return { tex, ntex };
}

export const CharacterCard: React.FC<{ art: { tex: THREE.Texture; ntex: THREE.Texture }; at: [number, number, number]; height: number; yaw: number; lift?: number }> = ({ art, at, height, yaw, lift = 0.03 }) => {
  const { tex, ntex } = art;
  const w = height * 600 / 1230, foot = height * 30 / 1230;
  const mat = useMemo(() => enhance(new THREE.MeshStandardMaterial({ map: tex, normalMap: ntex, normalScale: new THREE.Vector2(1, 1), alphaTest: 0.5, roughness: 0.85, side: THREE.DoubleSide,
    emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: lift, envMapIntensity: 0.15 }), { groundAO: [0.45, 0.1] }), [tex, ntex, lift]);
  const depth = useMemo(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }), [tex]);
  const dist = useMemo(() => new THREE.MeshDistanceMaterial({ map: tex, alphaTest: 0.5 }), [tex]);
  // two-layer contact shadow: a tight dark core under the feet and a wide soft falloff
  const blob = useMemo(() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(0.35, "rgba(0,0,0,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }, []);
  return <group position={at}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.03, 0.02, 0]} renderOrder={1}><planeGeometry args={[w * 1.25, w * 0.55]} /><meshBasicMaterial map={blob} transparent opacity={0.55} depthWrite={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.02, 0.021, 0]} renderOrder={2}><planeGeometry args={[w * 0.6, w * 0.2]} /><meshBasicMaterial map={blob} transparent opacity={0.8} depthWrite={false} /></mesh>
    <group rotation={[0, yaw, 0]}>
      <mesh position={[0, height / 2 - foot, 0]} castShadow material={mat} customDepthMaterial={depth} customDistanceMaterial={dist}><planeGeometry args={[w, height]} /></mesh>
    </group>
  </group>;
};
