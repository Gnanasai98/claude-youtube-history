import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { serif, typewriter } from "../PastPages/theme";
import { Peasant, PeasantLook, Expr, PEASANT } from "./Peasant";
import { ART } from "./style";
import { INK, Wall, Tower, PageSurface, Dust, Lantern, Vignette, Grain, WaxSeal } from "./kit";
import { SIEGE_LEADS, SIEGE_EXTRAS } from "./siegeCast";
import { HeroShoe } from "./SiegeCastSheet";

export const LOOK: Record<string, PeasantLook> = { peasant: PEASANT };
SIEGE_LEADS.forEach((c) => (LOOK[c.id] = c.look));
SIEGE_EXTRAS.forEach((c) => (LOOK[c.name.toLowerCase().split(" ")[0]] = c.look));
// short ids for extras: starving, confederate, british, indian, gunner, voisin, national, sancerre, gravedigger, jamestown, archaeologist

export type CastSpec = { id: string; expr?: Expr; x: number; s?: number; flip?: boolean; armR?: number; y?: number };
export type BoardFrame = {
  set: string; cast?: CastSpec[]; props?: string[]; tag?: string; seal?: string; card?: string; chapter?: string;
  title?: boolean; zoom?: number; fx?: number; fy?: number; phase?: number; label: string; beat: number; time: string;
};

const Floor: React.FC<{ top?: number }> = ({ top = 760 }) => <PageSurface top={top} />;
const sky = (a: string, b: string) => <AbsoluteFill style={{ background: `linear-gradient(180deg, ${a} 0%, ${b} 100%)` }} />;
export const Card: React.FC<{ text: string; light?: boolean }> = ({ text, light }) => (
  <AbsoluteFill style={{ background: light ? "#E9D6AE" : "radial-gradient(ellipse at 50% 45%, #2B1D15 0%, #120B08 80%)", alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: typewriter, fontSize: 96, color: light ? INK : "#F3E2BF", letterSpacing: 2, textAlign: "center", maxWidth: 1500, lineHeight: 1.2 }}>{text}</div>
  </AbsoluteFill>
);
export const HangTag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", right: 120, top: 70, transform: "rotate(-4deg)", transformOrigin: "50% -60px" }}>
    <div style={{ position: "absolute", left: "50%", top: -70, width: 3, height: 70, background: INK }} />
    <div style={{ background: "#F7EBD3", border: `4px solid ${INK}`, padding: "12px 28px", fontFamily: typewriter, fontSize: 40, color: INK, whiteSpace: "nowrap", boxShadow: "7px 9px 0 rgba(20,8,4,0.4)" }}>{text}</div>
  </div>
);

const SVG: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>{children}</svg>;
const st = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const };

// ---------- prop art ----------
export const Rat: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <line x1={0} y1={-60} x2={0} y2={0} stroke={INK} strokeWidth={4} />
    <path d="M -6 0 Q 0 -10 6 0 L 8 70 Q 0 86 -8 70 Z" fill="#C98E7A" {...st} />
    <path d="M 0 84 Q 6 120 -4 150" stroke="#C98E7A" strokeWidth={5} fill="none" />
  </g>
);
export const Meat: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><line x1={0} y1={-60} x2={0} y2={0} stroke={INK} strokeWidth={4} />
    <path d="M -40 0 Q 0 -14 40 0 Q 50 60 0 90 Q -50 60 -40 0 Z" fill="#A9432F" {...st} /><path d="M -20 20 Q 0 40 20 20" stroke="#E8B0A0" strokeWidth={6} fill="none" /></g>
);
export const Plate: React.FC<{ x: number; y: number; w?: number; children?: React.ReactNode }> = ({ x, y, w = 160, children }) => (
  <g transform={`translate(${x} ${y})`}><ellipse rx={w} ry={w * 0.28} fill="#EDE2CC" {...st} /><ellipse rx={w * 0.72} ry={w * 0.19} fill="none" stroke="#C9B89A" strokeWidth={4} />{children}</g>
);
export const Cloche: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}><path d="M -110 0 Q -110 -120 0 -120 Q 110 -120 110 0 Z" fill="#C9C2B4" {...st} /><circle cx={0} cy={-130} r={12} fill="#C9C2B4" {...st} /><path d="M -130 0 L 130 0" stroke={INK} strokeWidth={6} /></g>
);

// ---------- sets ----------
export const SETS: Record<string, (p: number) => React.ReactNode> = {
  jerusalem: () => <>{sky("#1A1220", "#3A2230")}<SVG><circle cx={1500} cy={200} r={70} fill="#F3E2BF" opacity={0.85} /></SVG>
    <SVG><Tower x={360} base={760} w={180} h={360} lit={1} /><Tower x={1560} base={760} w={160} h={300} lit={1} /><Wall x0={0} x1={1920} base={760} h={170} /></SVG><Floor top={760} /></>,
  jerusalem_gate: () => <>{sky("#1A1220", "#3A2230")}<SVG><Wall x0={0} x1={1920} base={760} h={260} gateX={960} /></SVG><Floor top={760} /></>,
  siegemap: (p) => <><AbsoluteFill style={{ background: "#D9BE8E" }} /><SVG>
    <circle cx={960} cy={540} r={230} fill="#C9A273" {...st} />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={860 + (i % 3) * 70} y={460 + Math.floor(i / 3) * 90} width={50} height={60} fill="#B7AE9F" {...st} />)}
    {Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2, r = 420 - p * 90; return <g key={i} transform={`translate(${960 + Math.cos(a) * r} ${540 + Math.sin(a) * r * 0.8})`}><polygon points="0,-26 14,10 -14,10" fill={ART.red} {...st} /></g>; })}
    <path d="M 760 380 L 1160 700 M 1160 380 L 760 700" stroke={ART.red} strokeWidth={10} opacity={p > 0.6 ? 0.8 : 0} /></SVG></>,
  kitchen_fridge: (p) => <>{sky("#2A1C14", "#4A3020")}<SVG>
    <rect x={1100} y={240} width={360} height={520} rx={20} fill="#D9D2C4" {...st} /><line x1={1100} y1={420} x2={1460} y2={420} stroke={INK} strokeWidth={4} />
    {[0, 1, 2].map((i) => <rect key={i} x={1140} y={460 + i * 90} width={280} height={14} fill="#B7AE9F" />)}
    {[0, 1, 2, 3, 4, 5].map((i) => i >= p * 6 ? <circle key={i} cx={1170 + (i % 3) * 110} cy={445 + Math.floor(i / 3) * 90} r={26} fill={["#C8473A", "#E9A85A", "#7A9A4A"][i % 3]} {...st} /> : null)}
    <g transform="translate(600 560)"><rect x={-60} y={-40} width={120} height={100} rx={14} fill={ART.brass} {...st} /><path d="M -40 -40 Q -40 -110 0 -110 Q 40 -110 40 -40" stroke={INK} strokeWidth={16} fill="none" /></g></SVG><Floor top={760} /></>,
  bookdesk: (p) => <>{sky("#21140E", "#3A2418")}<SVG>{Array.from({ length: 8 }, (_, i) => i < 1 + p * 7 ? <g key={i}><Plate x={1300} y={720 - i * 44} w={150} /></g> : null)}<Cloche x={1300} y={720 - Math.floor(1 + p * 7) * 44 + 30} /></SVG><Floor top={780} /></>,
  dig_teaser: (p) => <>{sky("#2A1C14", "#140C08")}<SVG><path d="M 0 600 L 1920 600 L 1920 1080 L 0 1080 Z" fill="#5A3E24" /><path d="M 700 640 L 1220 640 L 1160 960 L 760 960 Z" fill="#2A1C12" {...st} />
    <g opacity={Math.min(1, p * 1.6)} transform="translate(960 870) scale(0.9)"><path d="M -120 60 L -112 -80 Q -110 -96 -90 -96 L -40 -96 Q -24 -96 -24 -80 L -22 -10 Q 40 -6 96 18 Q 136 34 132 60 Z" fill="#1A120C" stroke="#8E6E4A" strokeWidth={4} /></g>
    {[0, 1, 2].map((i) => <ellipse key={i} cx={900 + i * 60} cy={900 - (i % 2) * 20} rx={70} ry={26} fill="#5A3E24" opacity={Math.max(0, 1 - p * 1.4 + i * 0.1)} />)}
    <g transform={`translate(1300 560) rotate(${30 - 18 * Math.abs(Math.sin(p * 9))})`}><rect x={-10} y={-120} width={20} height={130} fill={ART.brown} {...st} /><path d="M -40 10 L 40 10 L 0 90 Z" fill="#A9B0B8" {...st} /></g></SVG></>,
  title: () => <>{sky("#140C08", "#2A1A10")}<Floor top={700} /><AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120 }}><HeroShoe size={520} /></AbsoluteFill>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 110 }}><div style={{ fontFamily: serif, fontWeight: 900, fontSize: 76, color: "#F3E2BF", textAlign: "center", textShadow: "0 0 24px rgba(253,194,101,0.7)", maxWidth: 1500, lineHeight: 1.1 }}>8 DISGUSTING THINGS PEOPLE ATE TO SURVIVE A SIEGE</div></AbsoluteFill></>,
  title_live: () => <>{sky("#140C08", "#2A1A10")}<Floor top={760} /><AbsoluteFill style={{ alignItems: "center", paddingTop: 470 }}><HeroShoe size={440} /></AbsoluteFill></>,
  heroshoe: () => <>{sky("#120B08", "#241610")}<Floor top={760} /><AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 60 }}><HeroShoe size={640} /></AbsoluteFill></>,
  heroshoe_pot: () => <>{sky("#21140E", "#3A2418")}<SVG><path d="M 640 560 L 1280 560 L 1220 900 Q 960 960 700 900 Z" fill="#3A3330" {...st} /><ellipse cx={960} cy={560} rx={320} ry={50} fill="#6E5A40" {...st} />
    <path d="M 760 980 Q 800 920 840 980 Q 880 920 920 980 Q 960 920 1000 980 Q 1040 920 1080 980 Q 1120 920 1160 980" fill="#E9A85A" stroke="#C8473A" strokeWidth={6} /></SVG>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 240 }}><div style={{ transform: "rotate(18deg)" }}><HeroShoe size={420} /></div></AbsoluteFill></>,
  chapter: () => <AbsoluteFill style={{ background: "#E9D6AE" }} />,
  card: () => null,
  vicksburg: () => <>{sky("#3A2A20", "#7A5A3A")}<SVG>
    <path d="M 0 520 Q 300 380 600 470 Q 900 360 1200 460 Q 1500 380 1920 480 L 1920 760 L 0 760 Z" fill="#8E6E4A" {...st} />
    {[300, 820, 1500].map((x) => <path key={x} d={`M ${x - 60} 640 Q ${x} 540 ${x + 60} 640 Z`} fill="#2A1C12" {...st} />)}
    <rect x={560} y={380} width={800} height={30} fill={ART.brown} {...st} /><rect x={580} y={410} width={16} height={350} fill={ART.brown} {...st} /><rect x={1324} y={410} width={16} height={350} fill={ART.brown} {...st} />
    {[700, 800, 900].map((x) => <Rat key={x} x={x} y={470} />)}{[1060, 1180].map((x) => <Meat key={x} x={x} y={470} />)}
    <rect x={560} y={640} width={800} height={120} fill="#A0603C" {...st} /></SVG><Floor top={760} /></>,
  map_vicksburg: (p) => <><AbsoluteFill style={{ background: "#E3CDA0" }} /><SVG>
    <path d="M 300 0 Q 500 300 420 540 Q 360 800 520 1080" stroke="#6E8FA0" strokeWidth={70} fill="none" opacity={0.8} />
    <circle cx={900} cy={540} r={40} fill={ART.red} {...st} /><text x={960} y={555} fontFamily={serif} fontSize={44} fill={INK}>VICKSBURG</text>
    <path d={`M 900 220 A 320 320 0 ${p > 0.5 ? 1 : 0} 1 ${900 + 320 * Math.sin(p * 6.28)} ${540 - 320 * Math.cos(p * 6.28)}`} stroke="#3E4A66" strokeWidth={12} strokeDasharray="30 18" fill="none" />
    <g transform="translate(1250 300)"><path d="M 0 0 Q 30 -40 0 -80 Q -30 -40 0 0 Z" fill={ART.red} {...st} /><text x={30} y={-40} fontFamily={typewriter} fontSize={40} fill={INK}>GRANT</text></g></SVG></>,
  cave: () => <>{sky("#140C08", "#2A1C12")}<SVG><path d="M 160 1080 L 160 500 Q 960 40 1760 500 L 1760 1080 Z" fill="#5A3E24" {...st} /><path d="M 260 1080 L 260 540 Q 960 150 1660 540 L 1660 1080 Z" fill="#3A2818" />
    <rect x={1150} y={640} width={360} height={30} fill={ART.brown} {...st} /><rect x={1300} y={590} width={20} height={50} fill="#F3E2BF" {...st} /><path d="M 1310 590 Q 1300 560 1310 545 Q 1322 565 1310 590" fill={ART.glow} /></SVG><Lantern x="68%" y="52%" strength={1.4} /><Floor top={800} /></>,
  bakery: (p) => <>{sky("#3A2418", "#5A3A26")}<SVG><g transform="translate(560 600)"><path d="M -110 160 L -90 -40 Q 0 -70 90 -40 L 110 160 Z" fill="#C9B07A" {...st} /><text y={60} textAnchor="middle" fontFamily={typewriter} fontSize={40} fill={INK}>PEAS</text></g>
    <g transform="translate(1360 600)"><path d="M -110 160 L -90 -40 Q 0 -70 90 -40 L 110 160 Z" fill="#E6CB7A" {...st} /><text y={60} textAnchor="middle" fontFamily={typewriter} fontSize={36} fill={INK}>CORNMEAL</text></g>
    <g transform="translate(960 650)"><path d="M -160 60 Q -170 -70 0 -80 Q 170 -70 160 60 Z" fill="#D99A4E" {...st} />{p > 0.5 ? <path d="M 0 -80 L -20 60 L 20 60 Z" fill="#F3E2BF" {...st} /> : null}</g></SVG><Floor top={780} /></>,
  camp: () => <>{sky("#3A2A20", "#6A4A30")}<SVG><path d="M 200 760 L 520 380 L 840 760 Z" fill="#D9C9A0" {...st} /><path d="M 1100 760 L 1400 420 L 1700 760 Z" fill="#C9B890" {...st} /></SVG><Floor top={760} /></>,
  shed: (p) => <>{sky("#21140E", "#3A2418")}<SVG><path d="M 100 200 L 960 60 L 1820 200 L 1820 760 L 100 760 Z" fill="#5A3E2C" {...st} />{[300, 700, 1100, 1500].map((x) => <rect key={x} x={x} y={260} width={180} height={120} fill="#2A1C14" {...st} />)}
    {[560, 1360].map((x, i) => <g key={x} transform={`translate(${x} 700)`}><path d="M -170 40 L -150 -120 L 150 -120 L 170 40 Z" fill={i / 2 < p ? "#8E5733" : "#6A6A6A"} {...st} /><path d="M -140 80 Q -100 30 -60 80 Q -20 30 20 80 Q 60 30 100 80 Q 140 30 160 80" fill="#E9A85A" stroke="#C8473A" strokeWidth={6} /></g>)}</SVG><Lantern x="30%" y="70%" strength={1.3} /><Lantern x="70%" y="70%" strength={1.3} /><Floor top={780} /></>,
  kut: () => <>{sky("#6A4A30", "#C98E5A")}<SVG><path d="M 0 560 L 1920 520 L 1920 760 L 0 760 Z" fill="#6E8FA0" opacity={0.7} />{[200, 520, 1300, 1620].map((x) => <rect key={x} x={x} y={360} width={240} height={220} fill="#C9A06A" {...st} />)}
    <rect x={700} y={700} width={520} height={30} fill={ART.brown} {...st} /><Plate x={960} y={690} w={130}><path d="M -60 -10 Q -30 -40 0 -14 Q 30 -40 60 -10" stroke="#4E6B3A" strokeWidth={14} fill="none" /></Plate></SVG><Floor top={780} /></>,
  restaurant: () => <>{sky("#2A1810", "#4A2A1A")}<SVG><rect x={200} y={120} width={1520} height={560} fill="#6A2A1C" {...st} />{[400, 960, 1520].map((x) => <g key={x}><rect x={x - 6} y={140} width={12} height={160} fill={ART.brass} /><circle cx={x} cy={320} r={26} fill={ART.glow} /></g>)}
    <rect x={500} y={680} width={920} height={40} fill="#F2E6CE" {...st} /><Plate x={960} y={668} w={170}><path d="M -70 -6 Q -40 -40 0 -20 Q 40 -40 70 -6" stroke="#8E6E4A" strokeWidth={18} fill="none" /><path d="M -150 -6 Q -130 -30 -110 -6 M 110 -6 Q 130 -30 150 -6" stroke="#C98E7A" strokeWidth={12} /></Plate></SVG><Lantern x="50%" y="30%" strength={1.2} /><Floor top={790} /></>,
  flat: () => <>{sky("#1E1A22", "#33303A")}<SVG><rect x={1200} y={180} width={400} height={300} fill="#A9B7C4" {...st} /><path d="M 1200 330 L 1600 330 M 1400 180 L 1400 480" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={1230 + i * 38} cy={200 + (i % 3) * 20} r={6} fill="#FFFFFF" opacity={0.7} />)}
    <rect x={200} y={180} width={700} height={500} fill="#8E8070" /><path d="M 260 220 L 560 600 L 820 260" stroke="#6A5E52" strokeWidth={40} opacity={0.6} fill="none" />
    <rect x={1260} y={560} width={160} height={200} fill="#3A3330" {...st} /><circle cx={1340} cy={640} r={30} fill="#C8473A" opacity={0.6} /></SVG><Lantern x="70%" y="58%" strength={0.7} /><Floor top={780} /></>,
  kitchen: () => <>{sky("#2A1810", "#4A2E1C")}<SVG><rect x={0} y={120} width={1920} height={640} fill="#8E6E4A" /><path d="M 1300 300 Q 1500 160 1700 300 L 1700 760 L 1300 760 Z" fill="#2A1C14" {...st} /><path d="M 1360 760 Q 1500 620 1640 760" fill="#E9A85A" />
    <rect x={500} y={660} width={600} height={30} fill={ART.brown} {...st} /><rect x={640} y={610} width={260} height={50} fill="#F2E6CE" {...st} /></SVG><Lantern x="78%" y="66%" strength={1.4} /><Floor top={790} /></>,
  cemetery: () => <>{sky("#2A2028", "#4A3A40")}<SVG>{[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`M ${150 + i * 360} 760 L ${150 + i * 360} 330 Q ${330 + i * 360} 180 ${510 + i * 360} 330 L ${510 + i * 360} 760`} fill="none" stroke="#B7AE9F" strokeWidth={36} />
      {[0, 1, 2].map((k) => <circle key={k} cx={250 + i * 360 + k * 70} cy={460} r={22} fill="#E8DCC4" {...st} />)}</g>)}</SVG><Dust n={30} /><Floor top={790} /></>,
  fort: () => <>{sky("#3A4250", "#6A7480")}<SVG>{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M ${i * 76} 760 L ${i * 76} 380 L ${i * 76 + 36} 340 L ${i * 76 + 72} 380 L ${i * 76 + 72} 760 Z`} fill="#7A5A3A" {...st} />)}
    <path d="M 760 600 L 1160 600 L 1120 760 L 800 760 Z" fill="#3A3330" {...st} /><path d="M 820 760 Q 900 690 960 760 Q 1020 690 1100 760" fill="#E9A85A" /></SVG>
    <AbsoluteFill>{Array.from({ length: 70 }, (_, i) => <div key={i} style={{ position: "absolute", left: (i * 977) % 1920, top: (i * 331) % 1080, width: 8, height: 8, borderRadius: 4, background: "#FFFFFF", opacity: 0.7 }} />)}</AbsoluteFill><Floor top={790} /></>,
  scroll: () => <>{sky("#21140E", "#3A2418")}<SVG><g transform="translate(960 520)"><rect x={-420} y={-260} width={840} height={520} fill="#EAD7AE" {...st} /><rect x={-460} y={-290} width={60} height={580} rx={28} fill="#C9A273" {...st} /><rect x={400} y={-290} width={60} height={580} rx={28} fill="#C9A273" {...st} />
    {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-340} x2={300 - (i % 3) * 80} y1={-190 + i * 46} y2={-190 + i * 46} stroke="#8E6E4A" strokeWidth={8} />)}
    <g transform="translate(300 160) rotate(35)"><path d="M 0 -200 Q 40 -120 0 0 Q -40 -120 0 -200 Z" fill="#F3E2BF" {...st} /><line x1={0} y1={0} x2={0} y2={60} stroke={INK} strokeWidth={6} /></g></g></SVG></>,
  book_close: () => <>{sky("#120B08", "#241610")}<AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><div style={{ width: 860, height: 600, background: "#6A1C12", border: `6px solid ${INK}`, borderRadius: 14, boxShadow: "0 0 80px rgba(253,194,101,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 96, color: ART.glow, letterSpacing: 8 }}>PAST PAGES</div></div></AbsoluteFill></>,
};

export const BoardFrameView: React.FC<{ fr: BoardFrame }> = ({ fr }) => {
  const p = fr.phase ?? 0.5;
  const z = fr.zoom ?? 1;
  const isCard = fr.set === "card";
  return (
    <AbsoluteFill style={{ background: ART.bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${fr.fx ?? 50}% ${fr.fy ?? 55}%` }}>
        {SETS[fr.set] ? SETS[fr.set](p) : sky("#2A1C14", "#4A3020")}
        {(fr.cast ?? []).map((c, i) => (
          <div key={i} style={{ position: "absolute", left: c.x * 1920 - 150 * (c.s ?? 1), top: (c.y ?? 0.93) * 1080 - 620 * (c.s ?? 1), transform: c.flip ? "scaleX(-1)" : undefined }}>
            <Peasant look={LOOK[c.id] ?? PEASANT} expr={c.expr ?? "neutral"} height={620 * (c.s ?? 1)} armR={c.armR ?? 6} />
          </div>
        ))}
        {fr.chapter ? <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><div style={{ fontFamily: serif, fontWeight: 900, fontSize: 110, color: INK, textAlign: "center", maxWidth: 1500 }}>{fr.chapter}</div></AbsoluteFill> : null}
        {!isCard ? <><Dust n={26} /><Lantern x="25%" y="30%" strength={0.6} /></> : null}
      </AbsoluteFill>
      {isCard && fr.card ? <Card text={fr.card} /> : null}
      {fr.tag ? <HangTag text={fr.tag} /> : null}
      {fr.seal ? <WaxSeal text={fr.seal} at={-30} x={260} y={230} size={230} /> : null}
      <Vignette k={0.7} /><Grain />
      <div style={{ position: "absolute", left: 0, bottom: 0, right: 0, background: "rgba(0,0,0,0.72)", color: "#F3E2BF", fontFamily: "Poppins, sans-serif", fontSize: 26, padding: "8px 18px", display: "flex", justifyContent: "space-between" }}>
        <span>Beat {fr.beat} · {fr.time}</span><span>{fr.label}</span>
      </div>
    </AbsoluteFill>
  );
};

export const SiegeBoard: React.FC<{ frames: BoardFrame[] }> = ({ frames }) => {
  const f = useCurrentFrame();
  const fr = frames[Math.min(f, frames.length - 1)];
  return fr ? <BoardFrameView fr={fr} /> : null;
};
