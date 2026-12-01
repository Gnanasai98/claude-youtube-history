// Brighter, clearer sets for the siege episode (v2). Each set gets build progress p (0-1) and frame f.
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { serif, typewriter } from "../PastPages/theme";
import { ART } from "./style";
import { INK, PageSurface, Lantern } from "./kit";
import { HeroShoe } from "./SiegeCastSheet";

const st = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>;
const sky = (a: string, b: string, c?: string) => <AbsoluteFill style={{ background: `linear-gradient(180deg, ${a} 0%, ${b} ${c ? 60 : 100}%${c ? `, ${c} 100%` : ""})` }} />;
const Floor: React.FC<{ top?: number }> = ({ top = 760 }) => <PageSurface top={top} />;
const cl = (v: number) => Math.max(0, Math.min(1, v));

// ---------- reusable props ----------
export const RatHanging: React.FC<{ x: number; y: number; f: number; seed?: number }> = ({ x, y, f, seed = 0 }) => {
  const sw = Math.sin(f / 14 + seed) * 7;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sw})`}>
      <path d="M 0 0 Q 10 20 0 40" stroke="#D99A8A" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M 0 0 L 0 -14" stroke={INK} strokeWidth={4} /><path d="M -8 -16 Q 0 -30 8 -16" stroke="#8A8F96" strokeWidth={6} fill="none" />
      <g transform="translate(0 90)">
        <ellipse rx={34} ry={56} fill="#8C7A6E" {...st} />
        <ellipse rx={18} ry={36} cy={6} fill="#B7A496" />
        <path d="M -30 46 Q 0 100 30 46" fill="#8C7A6E" {...st} />
        <circle cx={-30} cy={62} r={17} fill="#D99A8A" {...st} /><circle cx={30} cy={62} r={17} fill="#D99A8A" {...st} />
        <circle cx={0} cy={104} r={7} fill="#E36E6E" {...st} />
        <path d="M -16 70 l 10 10 m 0 -10 l -10 10 M 6 70 l 10 10 m 0 -10 l -10 10" stroke={INK} strokeWidth={4} />
        <path d="M -22 -30 l -14 -6 M -22 -14 l -16 0 M 22 -30 l 14 -6 M 22 -14 l 16 0" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};
export const HamHanging: React.FC<{ x: number; y: number; f: number; seed?: number }> = ({ x, y, f, seed = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(f / 17 + seed) * 4})`}>
    <path d="M 0 0 L 0 30" stroke={INK} strokeWidth={4} /><path d="M -8 -2 Q 0 -16 8 -2" stroke="#8A8F96" strokeWidth={6} fill="none" />
    <rect x={-12} y={28} width={24} height={44} rx={10} fill="#F3E6CF" {...st} />
    <circle cx={-12} cy={30} r={12} fill="#F3E6CF" {...st} /><circle cx={12} cy={30} r={12} fill="#F3E6CF" {...st} />
    <path d="M -56 92 Q -60 70 -20 66 L 20 66 Q 60 70 56 92 Q 64 170 0 186 Q -64 170 -56 92 Z" fill="#B8432F" {...st} />
    <path d="M -36 100 Q -30 160 0 170" stroke="#E07A62" strokeWidth={10} fill="none" />
    <ellipse cx={0} cy={84} rx={46} ry={14} fill="#F2B5A0" {...st} />
  </g>
);
const Torch: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => {
  const k = 1 + Math.sin(f / 3 + x) * 0.12 + Math.sin(f / 5.3) * 0.08;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-7} y={0} width={14} height={60} fill={ART.brown} {...st} />
      <circle cy={-14} r={60 * k} fill="rgba(255,170,70,0.18)" />
      <path d={`M -16 0 Q -20 ${-30 * k} 0 ${-56 * k} Q 20 ${-30 * k} 16 0 Z`} fill="#FFB347" stroke="#E0662A" strokeWidth={4} />
      <path d={`M -7 0 Q -8 ${-18 * k} 0 ${-32 * k} Q 8 ${-18 * k} 7 0 Z`} fill="#FFF0B0" />
    </g>
  );
};
const Flag: React.FC<{ x: number; y: number; f: number; color?: string }> = ({ x, y, f, color = ART.red }) => {
  const w = Math.sin(f / 6 + x) * 10;
  return <g transform={`translate(${x} ${y})`}><line x1={0} y1={0} x2={0} y2={-110} {...st} />
    <path d={`M 0 -110 Q 40 ${-120 + w} 80 ${-104 + w} L 80 ${-64 + w} Q 40 ${-80 + w} 0 -70 Z`} fill={color} {...st} /></g>;
};
const StoneWall: React.FC<{ y: number; h: number; gateX?: number; light?: string; dark?: string }> = ({ y, h, gateX, light = "#E2AE72", dark = "#C48A52" }) => {
  const rows = Math.floor(h / 44);
  return <g>
    <rect x={-20} y={y} width={1960} height={h} fill={light} {...st} />
    <rect x={-20} y={y + h - 40} width={1960} height={40} fill={dark} />
    {Array.from({ length: rows }, (_, r) => Array.from({ length: 22 }, (_, i) => <rect key={`${r}-${i}`} x={(r % 2 ? -50 : 0) + i * 96} y={y + 8 + r * 44} width={88} height={36} rx={6} fill={(i + r) % 3 ? light : "#EDBD86"} stroke="rgba(90,50,20,0.35)" strokeWidth={3} />))}
    {Array.from({ length: 21 }, (_, i) => <rect key={i} x={i * 96} y={y - 40} width={60} height={44} fill={light} {...st} />)}
    {gateX !== undefined ? <g>
      <path d={`M ${gateX - 150} ${y + h} L ${gateX - 150} ${y + 90} Q ${gateX} ${y - 30} ${gateX + 150} ${y + 90} L ${gateX + 150} ${y + h} Z`} fill="#7A4A2A" {...st} />
      {[-100, -50, 0, 50, 100].map((d) => <line key={d} x1={gateX + d} y1={y + 60} x2={gateX + d} y2={y + h} stroke="#5A3420" strokeWidth={6} />)}
      <rect x={gateX - 150} y={y + 160} width={300} height={22} fill="#4A4A50" {...st} />
    </g> : null}
  </g>;
};

// ---------- sets ----------
export const SETS2: Record<string, (p: number, f: number) => React.ReactNode> = {
  jerusalem: (p, f) => <>{sky("#2C2350", "#7A4A6A", "#E0906A")}<SVG>
    <circle cx={1540} cy={180} r={64} fill="#FFF1CF" /><circle cx={1520} cy={170} r={14} fill="#EAD9B0" /><circle cx={1560} cy={200} r={9} fill="#EAD9B0" />
    {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={(i * 397) % 1920} cy={40 + ((i * 131) % 260)} r={3} fill="#FFF1CF" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />)}
    <path d="M 0 470 L 260 420 L 520 460 L 900 400 L 1300 450 L 1920 410 L 1920 600 L 0 600 Z" fill="#5A3E5A" opacity={0.7} />
    <StoneWall y={480} h={280} />
    <rect x={300} y={300} width={190} height={190} fill="#D9A066" {...st} /><rect x={1440} y={330} width={170} height={160} fill="#D9A066" {...st} />
    {[300, 345, 390, 435].map((x) => <rect key={x} x={x} y={272} width={34} height={30} fill="#D9A066" {...st} />)}
    <rect x={375} y={360} width={40} height={60} rx={20} fill="#3A2418" {...st} /><rect x={1505} y={380} width={40} height={60} rx={20} fill="#FFC15E" {...st} />
    <Flag x={395} y={272} f={f} /><Flag x={1525} y={330} f={f} color="#E9A85A" />
    <Torch x={180} y={560} f={f} /><Torch x={1740} y={560} f={f} />
  </SVG><Floor top={760} /></>,
  jerusalem_gate: (p, f) => <>{sky("#2C2350", "#7A4A6A", "#E0906A")}<SVG>
    <circle cx={1540} cy={180} r={64} fill="#FFF1CF" />
    <StoneWall y={420} h={340} gateX={960} />
    <g transform="translate(960 500) rotate(-4)"><rect x={-120} y={-34} width={240} height={68} rx={6} fill="#F7EBD3" {...st} /><text y={16} textAnchor="middle" fontFamily={typewriter} fontSize={44} fill={ART.red}>CLOSED</text></g>
    <Torch x={720} y={560} f={f} /><Torch x={1200} y={560} f={f} />
  </SVG><Floor top={760} /></>,
  scroll: (p, f) => <>{sky("#5A3A26", "#3A2418")}<SVG>
    <rect x={0} y={700} width={1920} height={380} fill="#8E5733" /><path d="M 0 700 L 1920 700" {...st} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M 0 ${760 + i * 70} Q 960 ${740 + i * 70} 1920 ${770 + i * 70}`} stroke="#7A4A2A" strokeWidth={5} fill="none" />)}
    <g transform="translate(960 470)">
      <rect x={-440} y={-280} width={880} height={560} fill="#F2E2BC" {...st} />
      <rect x={-490} y={-310} width={70} height={620} rx={34} fill="#C9A273" {...st} /><rect x={420} y={-310} width={70} height={620} rx={34} fill="#C9A273" {...st} />
      <path d="M -360 -200 q 40 -30 80 0 t 80 0 t 80 0" stroke={ART.red} strokeWidth={10} fill="none" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M -360 ${-120 + i * 50} q 60 -10 120 0 t 120 0 t 120 0 t ${120 - (i % 3) * 60} 0`} stroke="#6B4128" strokeWidth={7} fill="none" opacity={cl(p * 9 - i)} />)}
    </g>
    <g transform="translate(1500 640)"><path d="M -50 0 L 50 0 L 40 70 L -40 70 Z" fill="#2A1C14" {...st} /><g transform={`rotate(${20 + Math.sin(f / 9) * 4})`}><path d="M 0 0 Q 30 -120 10 -220 Q -20 -120 0 0 Z" fill="#FFF8E8" {...st} /></g></g>
    <g transform="translate(330 600)"><rect x={-30} y={0} width={60} height={110} fill="#F3E2BF" {...st} /><path d={`M 0 0 Q -14 -30 0 ${-56 - Math.sin(f / 3) * 6} Q 14 -30 0 0`} fill="#FFB347" stroke="#E0662A" strokeWidth={3} /></g>
  </SVG><Lantern x="17%" y="55%" strength={1.3} /></>,
  heroshoe: (p, f) => <>{sky("#3A2418", "#1E120C")}<SVG>
    <ellipse cx={960} cy={820} rx={560} ry={80} fill="#7A4A2A" {...st} />
    <ellipse cx={960} cy={800} rx={330} ry={64} fill="#F3EBDD" {...st} /><ellipse cx={960} cy={796} rx={250} ry={44} fill="none" stroke="#D9CBB2" strokeWidth={5} />
    <g transform="translate(560 790) rotate(-8)"><rect x={-8} y={-130} width={16} height={150} rx={6} fill="#B7AE9F" {...st} />{[-14, -4, 6].map((d) => <rect key={d} x={d} y={-176} width={8} height={50} fill="#B7AE9F" {...st} />)}</g>
    <g transform="translate(1360 790) rotate(8)"><rect x={-8} y={-130} width={16} height={150} rx={6} fill="#B7AE9F" {...st} /><path d="M -14 -130 L -14 -230 Q 20 -200 14 -130 Z" fill="#D6D0C4" {...st} /></g>
    {[0, 1, 2].map((i) => { const t = ((f + i * 20) % 60) / 60; return <path key={i} d={`M ${900 + i * 60} ${560 - t * 160} q 20 -30 0 -60 q -20 -30 0 -60`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={(1 - t) * 0.5} strokeLinecap="round" />; })}
  </SVG><AbsoluteFill style={{ alignItems: "center", paddingTop: 420 }}><HeroShoe size={520} /></AbsoluteFill></>,
  title_live: (p, f) => <>{sky("#2A1810", "#120B08")}<SVG>
    <ellipse cx={960} cy={900} rx={360} ry={60} fill="#F3EBDD" {...st} />
    {[0, 1, 2].map((i) => { const t = ((f + i * 20) % 60) / 60; return <path key={i} d={`M ${900 + i * 60} ${700 - t * 140} q 20 -30 0 -60 q -20 -30 0 -60`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={(1 - t) * 0.45} strokeLinecap="round" />; })}
  </SVG><AbsoluteFill style={{ alignItems: "center", paddingTop: 560 }}><HeroShoe size={460} /></AbsoluteFill></>,
  siegemap: (p, f) => {
    const r = 470 - p * 150;
    const cart = interpolate(p, [0.45, 0.7, 0.85, 1], [1700, 1240 + 0, 1240, 1500], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return <><AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #F2DDB0 0%, #D9BE8E 100%)" }} /><SVG>
      <path d="M 0 900 Q 500 820 960 880 Q 1400 940 1920 860" stroke="#7FB2C9" strokeWidth={60} fill="none" opacity={0.8} />
      <circle cx={960} cy={540} r={190} fill="#D9A066" {...st} /><circle cx={960} cy={540} r={190} fill="none" stroke="#B47A44" strokeWidth={22} strokeDasharray="30 12" />
      {[[-80, -70], [0, -90], [80, -60], [-100, 20], [-20, 10], [70, 40], [-50, 90], [40, 110]].map(([dx, dy], i) => <g key={i} transform={`translate(${960 + dx} ${540 + dy})`}>
        <rect x={-26} y={-20} width={52} height={40} fill={["#E8B47E", "#F2C691", "#D28E56"][i % 3]} {...st} /><path d="M -32 -18 L 0 -44 L 32 -18 Z" fill={ART.red} {...st} /></g>)}
      {Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return <g key={i} transform={`translate(${960 + Math.cos(a) * r} ${540 + Math.sin(a) * r * 0.82})`}>
        <path d="M -26 20 L 0 -26 L 26 20 Z" fill={i % 2 ? "#F7EBD3" : "#C8473A"} {...st} /><line x1={0} y1={-26} x2={0} y2={-46} {...st} /><path d="M 0 -46 L 18 -40 L 0 -34" fill={ART.red} /></g>; })}
      <g transform={`translate(${cart} 300)`}><rect x={-50} y={-30} width={100} height={50} fill="#C9A273" {...st} /><text y={4} textAnchor="middle" fontFamily={typewriter} fontSize={24} fill={INK}>FOOD</text>
        <circle cx={-30} cy={28} r={16} fill="#7A4A2A" {...st} /><circle cx={30} cy={28} r={16} fill="#7A4A2A" {...st} />
        {p > 0.72 ? <text x={0} y={-50} textAnchor="middle" fontFamily={serif} fontWeight={900} fontSize={60} fill={ART.red}>!</text> : null}</g>
    </SVG></>;
  },
  kitchen_fridge: (p, f) => {
    const items = ["drum", "cheese", "milk", "apple", "bread", "carrot"];
    const gone = (i: number) => p > (i + 1) / 7;
    const pea = p > 0.97 ? interpolate(p, [0.97, 1], [0, 60]) : 0;
    return <>{sky("#F2D9A8", "#E3BF84")}<SVG>
      {Array.from({ length: 12 }, (_, i) => Array.from({ length: 6 }, (_, j) => <rect key={`${i}${j}`} x={i * 160} y={40 + j * 120} width={160} height={120} fill={(i + j) % 2 ? "#F5E4C3" : "#E9CFA0"} />))}
      <g transform="translate(330 300)"><rect x={-140} y={0} width={280} height={460} fill="#8E5733" {...st} /><circle cx={100} cy={240} r={14} fill={ART.brass} {...st} />
        <path d="M -150 180 L 150 260 M -150 260 L 150 180" stroke="#8A8F96" strokeWidth={14} />
        <g transform="translate(0 280)"><rect x={-44} y={-10} width={88} height={74} rx={10} fill="#E9A85A" {...st} /><path d="M -28 -10 Q -28 -60 0 -60 Q 28 -60 28 -10" stroke={INK} strokeWidth={14} fill="none" /><circle cy={22} r={9} fill={INK} /></g></g>
      <g transform="translate(1180 200)">
        <rect x={0} y={0} width={420} height={560} rx={24} fill="#EAF2F4" {...st} />
        <rect x={20} y={24} width={380} height={512} rx={12} fill="#FFF8D8" />
        <rect x={-180} y={0} width={180} height={560} rx={20} fill="#D6E2E6" {...st} />
        {[0, 1, 2].map((k) => <line key={k} x1={20} x2={400} y1={180 + k * 150} y2={180 + k * 150} stroke="#B7C4C8" strokeWidth={8} />)}
        {items.map((it, i) => gone(i) ? null : <g key={it} transform={`translate(${110 + (i % 2) * 190} ${140 + Math.floor(i / 2) * 150})`}>
          {it === "drum" ? <><ellipse cx={-10} cy={-20} rx={44} ry={32} fill="#D9893A" {...st} /><rect x={24} y={-24} width={46} height={14} fill="#F3EBDD" {...st} /></> : null}
          {it === "cheese" ? <><path d="M -50 0 L 50 0 L 50 -40 L -50 -10 Z" fill="#F7C948" {...st} /><circle cx={10} cy={-14} r={7} fill="#E0A82A" /></> : null}
          {it === "milk" ? <><rect x={-24} y={-90} width={48} height={90} rx={10} fill="#FFFFFF" {...st} /><rect x={-24} y={-50} width={48} height={22} fill="#7FB2C9" /></> : null}
          {it === "apple" ? <><circle cy={-30} r={30} fill="#D9443A" {...st} /><path d="M 0 -60 L 4 -76" {...st} /></> : null}
          {it === "bread" ? <path d="M -56 0 Q -60 -56 0 -56 Q 60 -56 56 0 Z" fill="#D99A4E" {...st} /> : null}
          {it === "carrot" ? <><path d="M -50 -20 L 40 -34 L 40 -6 Z" fill="#F08A2A" {...st} /><path d="M 40 -20 l 20 -14 m -20 14 l 22 0 m -22 0 l 20 14" stroke="#4E8B3A" strokeWidth={6} /></> : null}
        </g>)}
        <circle cx={210 + pea} cy={470} r={12} fill="#7BBF4A" {...st} />
      </g>
    </SVG><Floor top={780} /></>;
  },
  bookdesk: (p, f) => {
    const n = Math.min(8, Math.floor(1 + p * 8));
    return <>{sky("#6A4028", "#3A2418")}<SVG>
      <rect x={0} y={560} width={1920} height={520} fill="#8E5733" /><path d="M 300 560 L 1620 560 L 1760 780 L 160 780 Z" fill="#F2E6CE" {...st} />
      <path d="M 300 560 L 1620 560 L 1760 780 L 160 780 Z" fill="none" stroke={ART.red} strokeWidth={10} strokeDasharray="40 30" />
      {Array.from({ length: n }, (_, i) => <g key={i}><ellipse cx={1300} cy={700 - i * 46} rx={150} ry={34} fill="#F3EBDD" {...st} /></g>)}
      <g transform={`translate(1300 ${676 - (n - 1) * 46}) rotate(${Math.sin(f / 4) * 3})`}><path d="M -120 0 Q -120 -110 0 -110 Q 120 -110 120 0 Z" fill="#D6D0C4" {...st} /><circle cy={-118} r={12} fill="#D6D0C4" {...st} /><path d="M -80 -40 Q -60 -80 -20 -90" stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.7} /></g>
      <text x={1300} y={780 - n * 46 - 160} textAnchor="middle" fontFamily={serif} fontWeight={900} fontSize={64} fill={ART.glow}>{n}</text>
      <g transform="translate(1600 640)"><rect x={-20} y={-80} width={40} height={90} fill="#F3E2BF" {...st} /><path d={`M 0 -80 Q -12 -104 0 ${-128 - Math.sin(f / 3) * 5} Q 12 -104 0 -80`} fill="#FFB347" stroke="#E0662A" strokeWidth={3} /></g>
    </SVG><Lantern x="83%" y="52%" strength={1.2} /></>;
  },
  dig_teaser: (p, f) => <>{sky("#E8A86A", "#B86A4A")}<SVG>
    <path d="M 0 520 L 1920 500 L 1920 1080 L 0 1080 Z" fill="#9A6A3E" {...st} />
    {[600, 700, 820].map((y, i) => <path key={y} d={`M 0 ${y} Q 960 ${y - 20} 1920 ${y + 10}`} stroke={["#86592F", "#7A4E28", "#6A4222"][i]} strokeWidth={30} fill="none" />)}
    <path d="M 640 600 L 1280 600 L 1220 940 L 700 940 Z" fill="#4A3220" {...st} />
    {[740, 860, 980, 1100].map((x) => <line key={x} x1={x} y1={590} x2={x - (x - 960) * 0.1} y2={950} stroke="#F3E2BF" strokeWidth={3} opacity={0.8} />)}
    <line x1={620} y1={760} x2={1300} y2={760} stroke="#F3E2BF" strokeWidth={3} opacity={0.8} />
    {[620, 1300].map((x) => <rect key={x} x={x - 8} y={570} width={16} height={50} fill="#C9A273" {...st} />)}
    <g opacity={cl(p * 1.4)} transform="translate(960 860) scale(0.9)"><ellipse rx={170} ry={50} cy={40} fill="rgba(253,194,101,0.35)" /><path d="M -120 60 L -112 -80 Q -110 -96 -90 -96 L -40 -96 Q -24 -96 -24 -80 L -22 -10 Q 40 -6 96 18 Q 136 34 132 60 Z" fill="#7A4426" stroke={INK} strokeWidth={5} /></g>
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={880 + i * 50} cy={890 - (i % 2) * 16} rx={70} ry={26} fill="#5A3E24" opacity={cl(1 - p * 1.5 + i * 0.12)} />)}
    <g transform={`translate(1180 700) rotate(${-30 + 22 * Math.abs(Math.sin(p * 10))})`}><rect x={-8} y={-160} width={16} height={130} fill="#8E5733" {...st} /><path d="M -34 -30 L 34 -30 L 0 50 Z" fill="#B7BEC6" {...st} /></g>
    <g transform={`translate(${760 + Math.sin(f / 4) * 30} 760) rotate(20)`}><rect x={-10} y={-90} width={20} height={80} fill="#C9A273" {...st} /><rect x={-26} y={-12} width={52} height={36} rx={6} fill="#E9C46A" {...st} /></g>
  </SVG></>,
  vicksburg: (p, f) => <>{sky("#F7D79A", "#F0B070")}<SVG>
    <circle cx={1650} cy={170} r={80} fill="#FFF4C8" />
    <path d="M 0 480 Q 300 330 620 440 Q 900 330 1240 430 Q 1560 340 1920 450 L 1920 760 L 0 760 Z" fill="#A88A4E" {...st} />
    <path d="M 0 560 Q 400 480 960 540 Q 1500 480 1920 560 L 1920 760 L 0 760 Z" fill="#8E7240" />
    {[230, 1560, 1780].map((x) => <path key={x} d={`M ${x - 56} 600 Q ${x} 500 ${x + 56} 600 Z`} fill="#3A2818" {...st} />)}
    <g transform="translate(960 0)">
      <rect x={-460} y={330} width={18} height={430} fill="#7A4A2A" {...st} /><rect x={442} y={330} width={18} height={430} fill="#7A4A2A" {...st} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${-480 + i * 107} 300 L ${-373 + i * 107} 300 L ${-373 + i * 107} 350 Q ${-426 + i * 107} 380 ${-480 + i * 107} 350 Z`} fill={i % 2 ? "#F7EBD3" : "#C8473A"} {...st} />)}
      <rect x={-470} y={392} width={940} height={14} fill="#5A3A26" {...st} />
      {[-360, -250, -140].map((x, i) => <RatHanging key={x} x={x} y={406} f={f} seed={i} />)}
      {[80, 240].map((x, i) => <HamHanging key={x} x={x} y={406} f={f} seed={i + 4} />)}
      <rect x={-470} y={640} width={940} height={120} fill="#B06A3E" {...st} />
      <g transform="translate(330 560) rotate(5)"><rect x={-90} y={-50} width={180} height={110} fill="#2E3A30" stroke="#8E5733" strokeWidth={10} /><text y={-6} textAnchor="middle" fontFamily={typewriter} fontSize={34} fill="#F3EBDD">MULE</text><text y={38} textAnchor="middle" fontFamily={typewriter} fontSize={34} fill="#F3EBDD">RAT</text></g>
    </g>
  </SVG><Floor top={760} /></>,
  map_vicksburg: (p, f) => {
    const a = p * Math.PI * 2;
    const R = 300;
    return <><AbsoluteFill style={{ background: "#EAD6A8" }} /><SVG>
      <path d="M 380 -20 Q 560 260 470 540 Q 400 800 560 1100" stroke="#6FA6C4" strokeWidth={110} fill="none" />
      <path d="M 380 -20 Q 560 260 470 540 Q 400 800 560 1100" stroke="#9CC6DA" strokeWidth={50} fill="none" />
      <text x={330} y={220} fontFamily={typewriter} fontSize={30} fill="#2E5A72" transform="rotate(70 330 220)">MISSISSIPPI</text>
      {[[1020, 420], [1120, 600], [880, 660], [1180, 470]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><path d="M -50 20 Q 0 -40 50 20 Z" fill="#B89A5E" {...st} /><path d="M -14 20 Q 0 0 14 20 Z" fill="#3A2818" /></g>)}
      <circle cx={960} cy={540} r={40} fill={ART.red} {...st} /><circle cx={960} cy={540} r={14} fill="#F7EBD3" />
      <text x={1012} y={556} fontFamily={serif} fontWeight={900} fontSize={42} fill={INK}>VICKSBURG</text>
      {p >= 0.995 ? <circle cx={960} cy={540} r={R} stroke="#3E5A8A" strokeWidth={14} strokeDasharray="34 16" fill="none" /> : p > 0.001 ? <path d={`M ${960} ${540 - R} A ${R} ${R} 0 ${p > 0.5 ? 1 : 0} 1 ${960 + R * Math.sin(a)} ${540 - R * Math.cos(a)}`} stroke="#3E5A8A" strokeWidth={14} strokeDasharray="34 16" fill="none" /> : null}
      {Array.from({ length: 10 }, (_, i) => i / 10 < p ? <g key={i} transform={`translate(${960 + R * Math.sin((i / 10) * Math.PI * 2)} ${540 - R * Math.cos((i / 10) * Math.PI * 2)})`}><path d="M -20 14 L 0 -20 L 20 14 Z" fill="#3E5A8A" {...st} /></g> : null)}
      <g transform="translate(1320 260)"><line x1={0} y1={60} x2={0} y2={-60} {...st} /><path d={`M 0 -60 L 70 ${-48 + Math.sin(f / 6) * 4} L 0 -30 Z`} fill="#3E5A8A" {...st} /><text x={-10} y={100} textAnchor="middle" fontFamily={typewriter} fontSize={36} fill={INK}>GRANT</text></g>
    </SVG></>;
  },
  cave: (p, f) => <>{sky("#2A1C12", "#1A110B")}<SVG>
    <path d="M 120 1080 L 120 480 Q 960 0 1800 480 L 1800 1080 Z" fill="#9A6A3E" {...st} />
    <path d="M 220 1080 L 220 520 Q 960 120 1700 520 L 1700 1080 Z" fill="#7A5230" />
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${300 + (i * 97) % 1300} ${380 + (i * 53) % 300} q 30 -8 60 0`} stroke="#6A4626" strokeWidth={6} fill="none" />)}
    <g transform="translate(1000 260) rotate(-3) scale(0.8)"><rect x={-180} y={-100} width={360} height={200} fill="#F2E6CE" stroke="#8E5733" strokeWidth={14} /><text y={-14} textAnchor="middle" fontFamily={typewriter} fontSize={46} fill={ART.red}>HOME SWEET</text><text y={46} textAnchor="middle" fontFamily={typewriter} fontSize={46} fill={ART.red}>HOME</text></g>
    <rect x={1180} y={420} width={280} height={14} fill="#8E5733" {...st} />{[1210, 1280, 1350, 1420].map((x, i) => <rect key={x} x={x} y={370 - (i % 2) * 14} width={40} height={50 + (i % 2) * 14} rx={6} fill={["#C8473A", "#E9A85A", "#7BBF4A", "#7FB2C9"][i]} {...st} />)}
    <rect x={1150} y={640} width={380} height={24} fill="#8E5733" {...st} /><rect x={1170} y={664} width={16} height={110} fill="#8E5733" {...st} /><rect x={1494} y={664} width={16} height={110} fill="#8E5733" {...st} />
    <g transform="translate(1340 640)"><rect x={-12} y={-50} width={24} height={50} fill="#F3E2BF" {...st} /><path d={`M 0 -50 Q -10 -70 0 ${-90 - Math.sin(f / 3) * 5} Q 10 -70 0 -50`} fill="#FFB347" stroke="#E0662A" strokeWidth={3} /></g>
    <ellipse cx={900} cy={860} rx={420} ry={50} fill="#A9361D" opacity={0.85} />
  </SVG><Lantern x="70%" y="55%" strength={1.6} /><Floor top={800} /></>,
};
