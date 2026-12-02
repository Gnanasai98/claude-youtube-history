import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { serif } from "../PastPages/theme";
import { Peasant, Expr } from "./Peasant";
import { ART } from "./style";

export const Head: React.FC<{ expr: Expr; size: number }> = ({ expr, size }) => {
  const u = size / 340;
  return (
    <div style={{ width: size, height: size * 0.98, overflow: "visible", position: "relative" }}>
      <div style={{ position: "absolute", left: -30 * u, top: 0, width: 400 * u, height: 330 * u, overflow: "hidden" }}>
        <Peasant expr={expr} height={825 * u} style={{ marginTop: -5 * u }} />
      </div>
    </div>
  );
};

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 30, color: ART.glow, letterSpacing: 4, border: `2px solid ${ART.brass}`, borderRadius: 30, padding: "6px 26px", display: "inline-block" }}>{children}</div>
);

export const SheetCompare: React.FC = () => (
  <AbsoluteFill style={{ background: ART.bg }}>
    <div style={{ position: "absolute", left: 30, top: 40 }}><Label>REFERENCE SHEET</Label></div>
    <Img src={staticFile("art/character-sheet.png")} style={{ position: "absolute", left: 20, top: 270, width: 920 }} />
    <div style={{ position: "absolute", left: 960, top: 0, width: 2, height: 1080, background: ART.brass, opacity: 0.5 }} />
    <div style={{ position: "absolute", left: 1000, top: 40 }}><Label>ENGINE RIG</Label></div>
    <div style={{ position: "absolute", left: 1010, top: 150 }}><Peasant height={880} /></div>
    {(["angry", "shocked", "smug", "happy"] as Expr[]).map((e, i) => (
      <div key={e} style={{ position: "absolute", left: 1450 + (i % 2) * 230, top: 170 + Math.floor(i / 2) * 420, textAlign: "center" }}>
        <Head expr={e} size={200} />
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 28, color: "#F3E2BF", marginTop: 14 }}>{e[0].toUpperCase() + e.slice(1)}</div>
      </div>
    ))}
  </AbsoluteFill>
);
