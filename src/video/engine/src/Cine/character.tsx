// Characters: our SheetRig (the owner's character sheet, unchanged) rasterised every frame onto a card
// that faces the camera, takes the scene light and casts real shadows from directional and point lights.
import React, { useEffect, useMemo } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { continueRender, delayRender } from "remotion";
import * as THREE from "three";
import { SheetRig, SLook, SPose } from "../Paper/SheetRig";

const RIG_H = 1024, RIG_W = Math.round(RIG_H * 600 / 1230);
// Must be called OUTSIDE the ThreeCanvas: the canvas mounts late, and frames would be captured before the art loads.
export function useRigTexture(look: SLook, pose: SPose) {
  const canvas = useMemo(() => { const c = document.createElement("canvas"); c.width = RIG_W; c.height = RIG_H; return c; }, []);
  const tex = useMemo(() => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [canvas]);
  const svg = renderToStaticMarkup(<SheetRig look={look} pose={pose} height={RIG_H} />).replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${RIG_W}" height="${RIG_H}" `);
  useEffect(() => {
    const h = delayRender("rig");
    const img = new Image();
    img.onload = () => { const g = canvas.getContext("2d")!; g.clearRect(0, 0, RIG_W, RIG_H); g.drawImage(img, 0, 0, RIG_W, RIG_H); tex.needsUpdate = true; continueRender(h); };
    img.onerror = () => continueRender(h);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }, [svg, canvas, tex]);
  return tex;
}

export const CharacterCard: React.FC<{ tex: THREE.Texture; at: [number, number, number]; height: number; yaw: number; lift?: number }> = ({ tex, at, height, yaw, lift = 0.22 }) => {
  const w = height * 600 / 1230, foot = height * 30 / 1230;
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 0.8, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: lift, envMapIntensity: 0 }), [tex, lift]);
  const depth = useMemo(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 }), [tex]);
  const dist = useMemo(() => new THREE.MeshDistanceMaterial({ map: tex, alphaTest: 0.5 }), [tex]);
  const blob = useMemo(() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,0.75)"); gr.addColorStop(0.6, "rgba(0,0,0,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }, []);
  return <group position={at}>
    {/* contact shadow so the feet sit on the ground */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.02, 0.012, 0]}><planeGeometry args={[w * 1.1, w * 0.45]} /><meshBasicMaterial map={blob} transparent depthWrite={false} /></mesh>
    <group rotation={[0, yaw, 0]}>
      <mesh position={[0, height / 2 - foot, 0]} castShadow material={mat} customDepthMaterial={depth} customDistanceMaterial={dist}><planeGeometry args={[w, height]} /></mesh>
    </group>
  </group>;
};
