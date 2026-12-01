import React from "react";
import { AbsoluteFill } from "remotion";
import { Peasant, Expr, PEASANT } from "./Peasant";
import { LOOK } from "./SiegeBoard";
const EX: Expr[] = ["neutral", "angry", "shocked", "smug", "happy", "sad", "disgusted"];
export const FaceTest: React.FC<{ id?: string }> = ({ id = "peasant" }) => (
  <AbsoluteFill style={{ background: "#141010", flexDirection: "row", flexWrap: "wrap" }}>
    {EX.map((e) => <div key={e} style={{ width: 540, height: 540, overflow: "hidden", position: "relative" }}>
      <div style={{ position: "absolute", left: 270 - 0.485 * 1400 / 2, top: 30 }}><Peasant look={LOOK[id] ?? PEASANT} expr={e} height={1400} /></div>
      <div style={{ position: "absolute", bottom: 8, left: 12, color: "#fff", fontSize: 30 }}>{e}</div></div>)}
  </AbsoluteFill>
);
