// Contact sheet of every SheetRig cast member (for checking looks against the owner's sheet).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SheetRig } from "./SheetRig";
import { CAST } from "./sheetCast";
export const RigSheet: React.FC<{ ids?: string[]; walk?: boolean }> = ({ ids, walk }) => {
  const f = useCurrentFrame(); const list = ids ?? Object.keys(CAST);
  return <AbsoluteFill style={{ background: "#E8DCC4", flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start", padding: 20 }}>
    {list.map((id, i) => <div key={id} style={{ width: 1880 / Math.min(list.length, 8), height: 480, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
      <SheetRig look={CAST[id]} pose={{ t: f / 60, walk: walk ? f / 36 + i * 0.13 : 0, blink: 0 }} height={420} />
      <div style={{ fontFamily: "sans-serif", fontSize: 18 }}>{id}</div></div>)}
  </AbsoluteFill>;
};
