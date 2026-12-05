// Sets for "What Really Happened to Hanged Criminals' Bodies" (Georgian Britain, Dec 2026).
// Same rules as SiegeSets: dark backgrounds, warm rim light, papercraft layers on the book page.
// p = build progress (0..1 over the beat's build window), f = frame within the beat.
import React from "react";
import { AbsoluteFill } from "remotion";
import { serif, typewriter } from "../PastPages/theme";
import { ART } from "./style";
import { INK, PageSurface, Lantern } from "./kit";

const st = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>;
const sky = (a: string, b: string) => <AbsoluteFill style={{ background: `linear-gradient(180deg, ${a} 0%, ${b} 100%)` }} />;
const Floor: React.FC<{ top?: number }> = ({ top = 760 }) => <PageSurface top={top} />;
const cl = (v: number) => Math.max(0, Math.min(1, v));
const T: React.FC<{ x: number; y: number; s?: number; c?: string; children: React.ReactNode; f?: string }> = ({ x, y, s = 40, c = INK, children, f = typewriter }) =>
  <text x={x} y={y} fontFamily={f} fontSize={s} fill={c} textAnchor="middle">{children}</text>;

const Moon = () => <g><circle cx={1580} cy={170} r={70} fill="#F3E2BF" opacity={0.9} /><circle cx={1580} cy={170} r={110} fill="#F3E2BF" opacity={0.12} /></g>;
const Stone: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) =>
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${r})`}><path d="M -50 0 L -50 -110 Q 0 -160 50 -110 L 50 0 Z" fill="#8A8078" {...st} /><path d="M -24 -90 L 24 -90 M -24 -70 L 24 -70" stroke="#5E5650" strokeWidth={5} /></g>;
const Sack: React.FC<{ x: number; y: number; label?: string; tilt?: number }> = ({ x, y, label, tilt = 0 }) =>
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}><path d="M -70 0 Q -84 -110 -40 -150 L -20 -170 L 20 -170 L 40 -150 Q 84 -110 70 0 Z" fill="#D9C9A6" {...st} />
    <path d="M -26 -168 Q 0 -150 26 -168" stroke={INK} strokeWidth={6} fill="none" />{label ? <T x={0} y={-60} s={30}>{label}</T> : null}</g>;
const Rope: React.FC<{ x: number; y: number; s?: number; glow?: boolean }> = ({ x, y, s = 1, glow }) =>
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow ? <circle cx={0} cy={60} r={230} fill={ART.glow} opacity={0.22} /> : null}
    <path d="M 0 -300 L 0 -40" stroke="#B8894E" strokeWidth={22} {...{ strokeLinecap: "round" }} />
    <path d="M 0 -300 L 0 -40" stroke="#8E6234" strokeWidth={22} strokeDasharray="10 16" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-26} y={-60 + i * 18} width={52} height={18} rx={8} fill="#C99A5A" {...st} />)}
    <ellipse cx={0} cy={140} rx={78} ry={96} fill="none" stroke="#B8894E" strokeWidth={22} />
    <ellipse cx={0} cy={140} rx={78} ry={96} fill="none" stroke="#8E6234" strokeWidth={22} strokeDasharray="10 16" />
  </g>;
const Crowd: React.FC<{ y: number; n?: number; f: number; c?: string }> = ({ y, n = 14, f, c = "#3A2A24" }) =>
  <g>{Array.from({ length: n }, (_, i) => { const x = 40 + i * (1840 / n) + (i % 2) * 30, b = Math.sin(f / 5 + i) * 4; return <g key={i} transform={`translate(${x} ${y + b})`}>
    <circle cy={-118} r={28} fill={c} /><path d="M -40 0 L -32 -90 Q 0 -104 32 -90 L 40 0 Z" fill={c} />{i % 3 === 0 ? <path d="M -36 -136 L 36 -136 L 24 -150 L -24 -150 Z" fill={c} /> : null}</g>; })}</g>;
const Gallows: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) =>
  // the "Tyburn tree": three posts joined by three beams, seen from the front
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-330} y={-520} width={34} height={520} fill="#6A4A30" {...st} /><rect x={296} y={-520} width={34} height={520} fill="#6A4A30" {...st} />
    <rect x={-17} y={-560} width={34} height={560} fill="#5A3E28" {...st} />
    <rect x={-360} y={-560} width={720} height={40} fill="#7A5638" {...st} />
    <path d="M -330 -520 L -200 -400 M 330 -520 L 200 -400" stroke="#6A4A30" strokeWidth={18} />
    {[-200, 140].map((rx) => <g key={rx}><line x1={rx} y1={-520} x2={rx} y2={-380} stroke="#B8894E" strokeWidth={8} /><ellipse cx={rx} cy={-356} rx={22} ry={28} fill="none" stroke="#B8894E" strokeWidth={8} /></g>)}
  </g>;
const Skeleton: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) =>
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#5A4A3A" strokeWidth={10} strokeLinecap="round" fill="none">
    <circle cx={0} cy={-300} r={46} fill="#F2EADA" {...st} /><line x1={0} y1={-250} x2={0} y2={-80} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M -60 ${-220 + i * 34} Q 0 ${-236 + i * 34} 60 ${-220 + i * 34}`} />)}
    <path d="M -60 -230 L -100 -100 M 60 -230 L 100 -100 M -40 -80 L -60 80 M 40 -80 L 60 80" />
  </g>;

export const SETS4: Record<string, (p: number, f: number) => React.ReactNode> = {
  // cold open: night churchyard, the open grave, lime sacks. build p pours the lime in.
  grave_night: (p, f) => <>{sky("#1E1A2A", "#3A2E3E")}<SVG>
    <Moon />
    <path d="M 0 560 Q 300 520 640 560 Q 1100 610 1920 540 L 1920 760 L 0 760 Z" fill="#2E2A30" />
    <Stone x={180} y={700} s={0.9} r={-4} /><Stone x={380} y={690} s={0.7} r={3} /><Stone x={1620} y={700} s={0.95} r={5} /><Stone x={1800} y={690} s={0.7} r={-6} />
    <g transform="translate(1000 700)"><ellipse rx={300} ry={64} fill="#1A1210" {...st} /><path d="M -260 -10 Q 0 30 260 -10" stroke="#4A3626" strokeWidth={10} fill="none" />
      {/* lime fills the hole as p rises */}
      <ellipse cx={0} cy={8} rx={280 * cl(p * 1.2)} ry={50 * cl(p * 1.2)} fill="#EDE8DC" opacity={0.95} />
      {p > 0 && p < 1 ? Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-220 + ((i * 47 + f * 5) % 140)} cy={-140 + ((i * 29 + f * 9) % 150)} r={6} fill="#F7F3EA" />) : null}
    </g>
    <path d="M 640 700 Q 700 620 790 640 L 800 700 Z" fill="#4A3626" {...st} />
    <g transform="translate(1380 740)"><rect x={-8} y={-260} width={16} height={240} fill="#8E5733" {...st} /><path d="M -40 -20 L 40 -20 L 30 30 L -30 30 Z" fill="#9A9288" {...st} /></g>
    <Sack x={1500} y={760} label="LIME" tilt={-4} /><Sack x={1640} y={770} tilt={6} />
    <g transform={`translate(${720 + 40 * cl(p * 2)} ${560 - 60 * cl(p * 2)}) rotate(${-40 * cl(p * 2)})`}><Sack x={0} y={0} label="LIME" /></g>
  </SVG><Lantern x="38%" y="58%" strength={1.1} /><Floor top={780} /></>,

  // hero object: the rope, amber glow
  rope_hero: (p, f) => <>{sky("#1E120C", "#120B08")}<SVG>
    <g transform={`rotate(${Math.sin(f / 18) * 3} 960 120)`}><Rope x={960} y={420} s={1.2} glow /></g>
    {Array.from({ length: 18 }, (_, i) => { const a = i * 0.9 + f / 40; return <circle key={i} cx={960 + Math.cos(a) * (240 + (i % 4) * 30)} cy={560 + Math.sin(a) * 200} r={4 + (i % 3)} fill={ART.glow} opacity={0.55} />; })}
  </SVG></>,

  // three-panel teaser: hand, eye, coffin; panels flip up with p
  teaser_tri: (p, f) => <>{sky("#1E120C", "#120B08")}<SVG>{[0, 1, 2].map((i) => {
    const k = cl(p * 3.3 - i); return <g key={i} opacity={k} transform={`translate(${70 + i * 600} ${150 + (1 - k) * 60})`}>
      <rect width={560} height={720} fill={["#3E2A2A", "#2E2A3A", "#3A2E22"][i]} {...st} />
      {i === 0 ? <g transform="translate(280 380)"><path d="M -60 120 L -60 -20 Q -60 -40 -40 -40 L -40 -140 Q -20 -160 0 -140 L 0 -40 L 10 -150 Q 30 -170 50 -150 L 40 -30 L 70 -110 Q 90 -126 104 -104 L 70 40 Q 50 120 0 130 Z" fill="#B9BDB4" {...st} /></g> : null}
      {i === 1 ? <g transform="translate(280 380)"><ellipse rx={150} ry={90} fill="#F7F1E4" {...st} /><circle r={52} fill={INK} /><circle cx={-16} cy={-18} r={14} fill="#FFF" />
        <path d={`M -152 0 Q 0 ${-120 + 110 * Math.abs(Math.sin(f / 10))} 152 0`} fill="#9A9E96" stroke={INK} strokeWidth={5} /></g> : null}
      {i === 2 ? <g transform="translate(280 400)"><path d="M -70 -240 L 70 -240 L 120 -120 L 80 240 L -80 240 L -120 -120 Z" fill="#6A4A30" {...st} />
        <path d="M -70 -240 L 70 -240 L 120 -120 L 80 240 L -80 240 L -120 -120 Z" fill="none" stroke="#8E6A44" strokeWidth={6} transform={`translate(${Math.sin(f) * 3} 0)`} /></g> : null}
    </g>; })}</SVG></>,

  // Tyburn: the triple tree, London skyline, crowd
  tyburn: (p, f) => <>{sky("#6A4A3A", "#C9946A")}<SVG>
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 170} y={420 - (i % 3) * 50} width={140} height={300} fill="#8E6A54" opacity={0.6} />)}
    <path d="M 0 640 L 1920 640 L 1920 760 L 0 760 Z" fill="#8E7A54" />
    <Gallows x={960} y={700} />
    <Crowd y={780} f={f} n={16} />
  </SVG><Lantern x="50%" y="40%" strength={0.6} /><Floor top={790} /></>,

  // the tug-of-war: a shrouded body pulled two ways; p sways it
  tug: (p, f) => { const sway = Math.sin(f / 4) * 40; return <>{sky("#6A4A3A", "#C9946A")}<SVG>
    <path d="M 0 640 L 1920 640 L 1920 760 L 0 760 Z" fill="#8E7A54" />
    <g transform="translate(-320 0)"><Gallows x={960} y={700} s={0.7} /></g>
    <g transform={`translate(${960 + sway} 600)`}><path d="M -170 -40 Q -180 0 -170 40 L 170 40 Q 180 0 170 -40 Z" fill="#E8DCC4" {...st} /><path d="M -110 -40 L -110 40 M 0 -40 L 0 40 M 110 -40 L 110 40" stroke="#B8A890" strokeWidth={6} /></g>
    <line x1={360} y1={610} x2={790 + sway} y2={600} stroke="#B8894E" strokeWidth={12} /><line x1={1130 + sway} y1={600} x2={1560} y2={610} stroke="#B8894E" strokeWidth={12} />
    {/* a hat flies off at the peak of the pull */}
    <g transform={`translate(${960 + f * 6} ${380 - f * 3}) rotate(${f * 8})`} opacity={p > 0 ? 1 : 0}><path d="M -60 0 Q -40 -40 0 -30 Q 40 -40 60 0 Q 0 16 -60 0 Z" fill="#2A1C16" {...st} /></g>
  </SVG><Floor top={790} /></>; },

  // surgeons' anatomy room: table, skeleton, candles
  anatomy: (p, f) => <>{sky("#3A2418", "#1E120C")}<SVG>
    <rect x={0} y={80} width={1920} height={680} fill="#4A2E1E" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={80 + i * 310} y={120} width={240} height={320} fill="#5A3A26" stroke="#3A2418" strokeWidth={6} />)}
    <Skeleton x={1460} y={660} s={1.1} />
    <g transform="translate(1460 300)"><rect x={-180} y={-150} width={360} height={240} fill="#F2E2BC" {...st} opacity={cl(p * 2)} /><T x={0} y={-90} s={40} f={serif} c={ART.red}>ANATOMY</T>
      <path d="M -120 -40 L 120 -40 M -120 0 L 80 0 M -120 40 L 100 40" stroke="#8E7A5A" strokeWidth={6} opacity={cl(p * 2)} /></g>
    <rect x={500} y={600} width={700} height={36} fill="#8E5733" {...st} /><rect x={540} y={636} width={24} height={124} fill="#6A4028" /><rect x={1136} y={636} width={24} height={124} fill="#6A4028" />
    <path d="M 560 600 Q 850 560 1140 600 Z" fill="#E8DCC4" {...st} />
    {[620, 1080].map((x) => <g key={x}><rect x={x - 10} y={540} width={20} height={60} fill="#F2EADA" {...st} /><path d={`M ${x} 540 q ${-10 + Math.sin(f / 3 + x) * 3} -20 0 -36 q 10 16 0 36`} fill="#FFCE6A" /></g>)}
  </SVG><Lantern x="40%" y="55%" strength={1.0} /><Floor top={780} /></>,

  // families: a cottage doorway with a candle in the window
  families: (p, f) => <>{sky("#2E2030", "#4A3236")}<SVG>
    <path d="M 560 760 L 560 360 L 960 160 L 1360 360 L 1360 760 Z" fill="#7A5A44" {...st} /><path d="M 520 380 L 960 140 L 1400 380" fill="none" stroke="#4A3226" strokeWidth={30} />
    <rect x={860} y={520} width={200} height={240} fill="#3A2418" {...st} />
    <rect x={640} y={460} width={140} height={120} fill="#FFCE6A" {...st} /><rect x={1140} y={460} width={140} height={120} fill="#FFCE6A" {...st} />
    <path d="M 710 460 L 710 580 M 640 520 L 780 520 M 1210 460 L 1210 580 M 1140 520 L 1280 520" stroke={INK} strokeWidth={8} />
  </SVG><Lantern x="38%" y="48%" strength={1.0} /><Floor top={780} /></>,
};
