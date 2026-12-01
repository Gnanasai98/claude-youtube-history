import React from "react";
import { AbsoluteFill, random } from "remotion";
import { C } from "../PastPages/theme";
import type { Setting } from "./types";

// Flat, painted backdrops in the Past Pages palette.
// Everything is drawn relative to the canvas size and the ground line.

const Sky: React.FC<{ top: string; bottom: string }> = ({ top, bottom }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)` }} />
);

const Ground: React.FC<{ y: number; color: string; edge?: string }> = ({ y, color, edge }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, bottom: 0, background: color, borderTop: edge ? `8px solid ${edge}` : undefined }} />
);

const Hills: React.FC<{ w: number; y: number; color: string; seed: string; amp?: number }> = ({ w, y, color, seed, amp = 70 }) => {
  const pts: string[] = [`M 0 ${y + 200}`, `L 0 ${y}`];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const x0 = (w / n) * i;
    const x1 = (w / n) * (i + 1);
    const peak = y - amp * (0.5 + random(`${seed}${i}`));
    pts.push(`Q ${(x0 + x1) / 2} ${peak} ${x1} ${y}`);
  }
  pts.push(`L ${w} ${y + 200} Z`);
  return (
    <svg width={w} height={y + 220} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={pts.join(" ")} fill={color} />
    </svg>
  );
};

const House: React.FC<{ x: number; base: number; w: number; h: number; wall: string; roof: string; seed: number; dark?: boolean }> = ({ x, base, w, h, wall, roof, seed, dark }) => {
  const roofH = w * 0.55;
  const win = dark ? "#E9B34A" : "#4E6B86";
  const beam = dark ? "#2a2420" : C.brown;
  return (
    <svg width={w + 20} height={h + roofH + 10} style={{ position: "absolute", left: x - 10, top: base - h - roofH }} viewBox={`-10 0 ${w + 20} ${h + roofH + 10}`}>
      <rect x={0} y={roofH} width={w} height={h} fill={wall} />
      {/* timber frame */}
      <rect x={0} y={roofH} width={w} height={h} fill="none" stroke={beam} strokeWidth={6} />
      <line x1={0} y1={roofH + h * 0.45} x2={w} y2={roofH + h * 0.45} stroke={beam} strokeWidth={5} />
      <line x1={0} y1={roofH} x2={w * 0.3} y2={roofH + h * 0.45} stroke={beam} strokeWidth={4} />
      <line x1={w} y1={roofH} x2={w * 0.7} y2={roofH + h * 0.45} stroke={beam} strokeWidth={4} />
      <path d={`M -10 ${roofH + 4} L ${w / 2} 0 L ${w + 10} ${roofH + 4} Z`} fill={roof} />
      <rect x={w * 0.38} y={roofH * 0.45} width={w * 0.24} height={roofH * 0.3} rx={6} fill={win} />
      <rect x={w * 0.14} y={roofH + h * 0.12} width={w * 0.22} height={h * 0.22} rx={4} fill={win} />
      <rect x={w * 0.64} y={roofH + h * 0.12} width={w * 0.22} height={h * 0.22} rx={4} fill={win} />
      {seed % 2 === 0 ? <rect x={w * 0.38} y={roofH + h * 0.58} width={w * 0.24} height={h * 0.42} rx={w * 0.12} fill={beam} /> : <rect x={w * 0.2} y={roofH + h * 0.6} width={w * 0.6} height={h * 0.2} rx={4} fill={win} />}
    </svg>
  );
};

const Town: React.FC<{ w: number; h: number; g: number; night?: boolean }> = ({ w, h, g, night }) => {
  const walls = night ? ["#5a5248", "#4f4840", "#625849"] : [C.cream, C.paperLight, "#E8D2AA"];
  const roofs = night ? ["#4a2a22", "#3a2a2a"] : [C.brick, "#8E3F25", C.brown];
  const count = Math.ceil(w / 260) + 1;
  return (
    <>
      {night ? <Sky top="#141c30" bottom="#33415f" /> : <Sky top={C.paperLight} bottom={C.sand} />}
      {night ? <div style={{ position: "absolute", left: w * 0.72, top: h * 0.12, width: 120, height: 120, borderRadius: "50%", background: "#F4E7C5", boxShadow: "0 0 80px rgba(244,231,197,0.5)" }} /> : null}
      {/* cathedral spire in the distance */}
      <svg width={w} height={g} style={{ position: "absolute", left: 0, top: 0 }}>
        <g fill={night ? "#26304a" : "#C7A67A"}>
          <rect x={w * 0.6} y={g - 620} width={110} height={620} />
          <path d={`M ${w * 0.6 - 10} ${g - 620} L ${w * 0.6 + 55} ${g - 900} L ${w * 0.6 + 120} ${g - 620} Z`} />
          <rect x={w * 0.6 - 160} y={g - 360} width={430} height={360} />
        </g>
      </svg>
      <Hills w={w} y={g - 160} color={night ? "#2a3550" : "#B99566"} seed="town" amp={60} />
      {Array.from({ length: count }).map((_, i) => {
        const hw = 200 + random(`hw${i}`) * 80;
        const hh = 220 + random(`hh${i}`) * 180;
        return <House key={i} x={i * 250 - 60} base={g} w={hw} h={hh} wall={walls[i % 3]} roof={roofs[i % roofs.length]} seed={i} dark={night} />;
      })}
      <Ground y={g} color={night ? "#3a3029" : C.brown} edge={night ? "#2a221d" : "#55331F"} />
      {/* cobbles */}
      <svg width={w} height={h - g} style={{ position: "absolute", left: 0, top: g }}>
        {Array.from({ length: 40 }).map((_, i) => (
          <ellipse key={i} cx={random(`cx${i}`) * w} cy={30 + random(`cy${i}`) * (h - g - 60)} rx={18 + random(`r${i}`) * 10} ry={7} fill="rgba(0,0,0,0.12)" />
        ))}
      </svg>
    </>
  );
};

const Field: React.FC<{ w: number; h: number; g: number }> = ({ w, h, g }) => (
  <>
    <Sky top="#F6E6C4" bottom={C.sand} />
    <div style={{ position: "absolute", left: w * 0.68, top: h * 0.14, width: 160, height: 160, borderRadius: "50%", background: "#F7D88A", opacity: 0.85 }} />
    <Hills w={w} y={g - 120} color="#A9A06A" seed="far" amp={90} />
    <Hills w={w} y={g - 30} color={C.olive} seed="near" amp={50} />
    <Ground y={g} color="#7B744A" />
  </>
);

const Interior: React.FC<{ w: number; h: number; g: number }> = ({ w, h, g }) => (
  <>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.paperLight}, #E4CDA3)` }} />
    {/* beams */}
    {Array.from({ length: Math.ceil(w / 360) + 1 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: i * 360 + 40, top: 0, width: 34, height: g, background: C.brown, opacity: 0.85 }} />
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: g * 0.18, height: 30, background: C.brown }} />
    {/* window */}
    <div style={{ position: "absolute", left: w * 0.5 - 130, top: g * 0.3, width: 260, height: 320, borderRadius: "130px 130px 8px 8px", background: "#9FB7C9", border: `14px solid ${C.brown}` }} />
    <Ground y={g} color="#8A5A3A" edge="#5E3B24" />
  </>
);

const Church: React.FC<{ w: number; h: number; g: number }> = ({ w, h, g }) => (
  <>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #D9C7A6, #BFA57E)` }} />
    {[0.2, 0.5, 0.8].map((p, i) => (
      <div key={i} style={{ position: "absolute", left: w * p - 70, top: g * 0.22, width: 140, height: 380, borderRadius: "70px 70px 0 0", background: i === 1 ? "#C9824A" : "#7D97B0", border: `10px solid ${C.brown}`, opacity: 0.95 }} />
    ))}
    <svg width={w} height={g} style={{ position: "absolute", top: 0, left: 0 }}>
      <g stroke={C.mustard} strokeWidth={14} strokeLinecap="round">
        <line x1={w * 0.5} y1={g * 0.22 + 70} x2={w * 0.5} y2={g * 0.22 + 230} />
        <line x1={w * 0.5 - 50} y1={g * 0.22 + 120} x2={w * 0.5 + 50} y2={g * 0.22 + 120} />
      </g>
    </svg>
    <Ground y={g} color="#6E5640" edge="#4E3C2C" />
  </>
);

const Castle: React.FC<{ w: number; h: number; g: number }> = ({ w, h, g }) => (
  <>
    <Sky top={C.paperLight} bottom={C.sand} />
    <Hills w={w} y={g - 80} color="#B99566" seed="castle" amp={50} />
    <svg width={w} height={g} style={{ position: "absolute", top: 0, left: 0 }}>
      <g fill="#9C8466">
        <rect x={w * 0.15} y={g - 520} width={w * 0.7} height={520} />
        <rect x={w * 0.08} y={g - 720} width={170} height={720} />
        <rect x={w * 0.92 - 170} y={g - 720} width={170} height={720} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={w * 0.15 + i * (w * 0.7) / 12} y={g - 560} width={(w * 0.7) / 24} height={40} />
        ))}
      </g>
      <path d={`M ${w * 0.5 - 90} ${g} L ${w * 0.5 - 90} ${g - 200} Q ${w * 0.5} ${g - 300} ${w * 0.5 + 90} ${g - 200} L ${w * 0.5 + 90} ${g} Z`} fill={C.brown} />
      <rect x={w * 0.08 + 60} y={g - 620} width={50} height={80} rx={25} fill={C.charcoal} />
      <rect x={w * 0.92 - 110} y={g - 620} width={50} height={80} rx={25} fill={C.charcoal} />
    </svg>
    <Ground y={g} color={C.olive} />
  </>
);

const Sea: React.FC<{ w: number; h: number; g: number }> = ({ w, h, g }) => (
  <>
    <Sky top="#E7E2CF" bottom="#BFD0D6" />
    <div style={{ position: "absolute", left: 0, right: 0, top: g - 260, bottom: 0, background: `linear-gradient(180deg, ${C.steel}, ${C.navy})` }} />
    <Ground y={g} color={C.brown} edge="#55331F" />
  </>
);

const Desert: React.FC<{ w: number; h: number; g: number }> = ({ w, h, g }) => (
  <>
    <Sky top="#F7E3B5" bottom="#E9B872" />
    <Hills w={w} y={g - 60} color="#D79F5A" seed="dunes" amp={110} />
    <Ground y={g} color="#C98B48" />
  </>
);

const Plain: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${C.paperLight}, ${C.paper})` }} />
);

export const SetPiece: React.FC<{ setting?: Setting; w: number; h: number; g: number }> = ({ setting = "plain", w, h, g }) => {
  switch (setting) {
    case "town": return <Town w={w} h={h} g={g} />;
    case "night": return <Town w={w} h={h} g={g} night />;
    case "field": return <Field w={w} h={h} g={g} />;
    case "interior": return <Interior w={w} h={h} g={g} />;
    case "church": return <Church w={w} h={h} g={g} />;
    case "castle": return <Castle w={w} h={h} g={g} />;
    case "sea": return <Sea w={w} h={h} g={g} />;
    case "desert": return <Desert w={w} h={h} g={g} />;
    default: return <Plain />;
  }
};
