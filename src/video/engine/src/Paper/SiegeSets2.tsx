// Sets for chapters 8 (cont.) to 1 and the ending. Same rules as SiegeSets: bright, readable, a small gag where it fits.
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
const T: React.FC<{ x: number; y: number; s?: number; c?: string; children: React.ReactNode; f?: string; a?: "middle" | "start" }> = ({ x, y, s = 40, c = INK, children, f = typewriter, a = "middle" }) => <text x={x} y={y} fontFamily={f} fontSize={s} fill={c} textAnchor={a}>{children}</text>;
const Steam: React.FC<{ x: number; y: number; f: number; n?: number }> = ({ x, y, f, n = 3 }) => <>{Array.from({ length: n }, (_, i) => { const t = ((f + i * 20) % 60) / 60; return <path key={i} d={`M ${x + (i - 1) * 50} ${y - t * 140} q 18 -26 0 -52 q -18 -26 0 -52`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={(1 - t) * 0.5} strokeLinecap="round" />; })}</>;
const Fire: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => { const k = 1 + Math.sin(f / 3 + x) * 0.12; return <g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d={`M -60 0 Q -70 ${-60 * k} -20 ${-110 * k} Q -10 -50 0 ${-130 * k} Q 20 -60 30 ${-100 * k} Q 70 ${-50 * k} 60 0 Z`} fill="#FF9F3A" stroke="#D9531E" strokeWidth={5} />
  <path d={`M -30 0 Q -30 ${-40 * k} 0 ${-70 * k} Q 30 ${-40 * k} 30 0 Z`} fill="#FFE07A" /></g>; };
export const Pot: React.FC<{ x: number; y: number; w?: number; f: number; fire?: boolean; children?: React.ReactNode }> = ({ x, y, w = 1, f, fire = true, children }) => <g transform={`translate(${x} ${y}) scale(${w})`}>
  {fire ? <Fire x={0} y={150} f={f} s={1.2} /> : null}
  <path d="M -180 0 L 180 0 L 150 160 Q 0 200 -150 160 Z" fill="#4A4448" {...st} /><ellipse rx={182} ry={34} fill="#7A6A50" {...st} />
  <ellipse rx={150} ry={22} fill="#A08A5A" />{children}<Steam x={0} y={-30} f={f} /></g>;
const Window: React.FC<{ x: number; y: number; w: number; h: number; c?: string; snow?: number }> = ({ x, y, w, h, c = "#9CC6DA", snow }) => <g>
  <rect x={x} y={y} width={w} height={h} fill={c} {...st} /><path d={`M ${x + w / 2} ${y} L ${x + w / 2} ${y + h} M ${x} ${y + h / 2} L ${x + w} ${y + h / 2}`} stroke={INK} strokeWidth={10} />
  {snow !== undefined ? Array.from({ length: 12 }, (_, i) => <circle key={i} cx={x + 10 + ((i * 53) % (w - 20))} cy={y + (((i * 37) + snow * (2 + (i % 3))) % h)} r={5} fill="#FFF" />) : null}</g>;
const Person: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#6A5A4E" }) => <g transform={`translate(${x} ${y}) scale(${s})`}><circle cy={-120} r={24} fill="#E9B88A" {...st} /><path d="M -30 -92 L 30 -92 L 36 0 L -36 0 Z" fill={c} {...st} /></g>;
const Hen: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => <g transform={`translate(${x} ${y + Math.abs(Math.sin(f / 6)) * -6}) scale(${s})`}>
  <ellipse rx={60} ry={46} fill="#F7F1E4" {...st} /><circle cx={50} cy={-46} r={28} fill="#F7F1E4" {...st} /><path d="M 40 -76 q 8 -18 16 0 q 8 -18 16 0" fill="#D9443A" {...st} />
  <path d="M 76 -48 L 96 -40 L 76 -34 Z" fill="#F2B84A" {...st} /><circle cx={58} cy={-52} r={5} fill={INK} /><path d="M -60 -10 Q -90 -40 -70 -60 Q -60 -30 -40 -30" fill="#F7F1E4" {...st} />
  <path d="M -10 44 L -14 70 M 20 44 L 24 70" stroke="#F2B84A" strokeWidth={6} /></g>;
export const SETS3: Record<string, (p: number, f: number) => React.ReactNode> = {
  bakery: (p, f) => <>{sky("#E7B57C", "#C8854C")}<SVG>
    <path d="M 1100 760 L 1100 300 Q 1400 120 1700 300 L 1700 760 Z" fill="#B65A3A" {...st} /><path d="M 1220 760 L 1220 520 Q 1400 420 1580 520 L 1580 760 Z" fill="#2A1C14" {...st} /><Fire x={1400} y={740} f={f} s={1.3} />
    <g transform="translate(400 600)"><path d="M -120 160 L -100 -50 Q 0 -80 100 -50 L 120 160 Z" fill="#9CB86A" {...st} /><T x={0} y={60} s={46}>PEAS</T></g>
    <g transform="translate(720 600)"><path d="M -120 160 L -100 -50 Q 0 -80 100 -50 L 120 160 Z" fill="#F2CF6A" {...st} /><T x={0} y={60} s={40}>CORNMEAL</T></g>
    <g transform={`translate(${560} ${620}) rotate(${p * 10})`} opacity={cl(p * 3)}><ellipse rx={90} ry={50} fill="#C9A06A" {...st} /><ellipse rx={70} ry={30} cy={-8} fill="#B9C06A" /></g>
  </SVG><Floor top={760} /></>,
  bread_cut: (p, f) => <>{sky("#6A4028", "#3A2418")}<SVG>
    <rect x={0} y={600} width={1920} height={480} fill="#8E5733" />
    <g transform="translate(960 640)"><path d="M -320 0 Q -330 -220 0 -230 Q 330 -220 320 0 Z" fill="#C98A3E" {...st} />
      <path d={`M ${-40 + 0} -228 L ${-40 + 0} 0`} stroke={INK} strokeWidth={6} />
      <path d="M -300 -10 Q -290 -200 -40 -210 L -40 -10 Z" fill="#F2D48A" /><path d="M 300 -10 Q 290 -200 -40 -210 L -40 -10 Z" fill="#E8E2B0" opacity={0.9} />
      <path d="M 40 -150 q 40 -10 80 10 q 30 20 70 0 M 40 -80 q 60 20 140 -10" stroke="#C9C08A" strokeWidth={14} fill="none" />
      <g opacity={cl(p * 2)}><T x={150} y={-250} s={54} c={ART.red}>RAW!</T></g></g>
    <g transform="translate(1500 560) rotate(-30)"><rect x={-10} y={-200} width={20} height={240} fill="#B7AE9F" {...st} /><rect x={-14} y={40} width={28} height={120} rx={8} fill="#5A3A26" {...st} /></g>
  </SVG></>,
  rat_pan: (p, f) => <>{sky("#3A2818", "#1E140C")}<SVG>
    <Fire x={960} y={820} f={f} s={1.4} />
    <g transform="translate(960 680)"><ellipse rx={260} ry={60} fill="#3A3A40" {...st} /><ellipse rx={220} ry={44} fill="#5A5A60" /><rect x={250} y={-16} width={300} height={32} rx={14} fill="#3A3A40" {...st} />
      {[-90, 60].map((x, i) => <g key={x} transform={`translate(${x} ${-14 + Math.sin(f / 3 + i) * 3})`}><ellipse rx={70} ry={30} fill="#A0703E" {...st} /><path d="M 60 0 q 40 -10 60 10" stroke="#D99A8A" strokeWidth={6} fill="none" /><circle cx={-50} cy={-20} r={14} fill="#A0703E" {...st} /></g>)}
      {[0, 1, 2, 3].map((k) => <circle key={k} cx={-150 + k * 100} cy={-30 - ((f * 3 + k * 20) % 60)} r={6} fill="#FFE07A" opacity={0.8} />)}</g>
  </SVG></>,
  camp: (p, f) => <>{sky("#F2C27A", "#E09A5A")}<SVG>
    <path d="M 0 520 Q 500 420 1000 500 Q 1500 420 1920 500 L 1920 760 L 0 760 Z" fill="#A88A4E" {...st} />
    <path d="M 1200 760 L 1480 380 L 1760 760 Z" fill="#E8DCC0" {...st} /><path d="M 1480 380 L 1480 760" stroke={INK} strokeWidth={4} /><path d="M 1420 760 L 1480 600 L 1540 760 Z" fill="#5A4030" />
    <Fire x={960} y={760} f={f} s={0.8} /><g transform="translate(960 640)"><path d="M -80 0 L 80 0 L 66 70 L -66 70 Z" fill="#4A4448" {...st} /></g>
    {[0, 1, 2].map((i) => <rect key={i} x={300 + i * 40} y={650 + (i % 2) * 20} width={20} height={110} fill="#8E5733" {...st} transform={`rotate(${(i - 1) * 12} ${310 + i * 40} 760)`} />)}
  </SVG><Floor top={760} /></>,
  vicksburg_flag: (p, f) => <>{sky("#E8D2A8", "#C9A06A")}<SVG>
    <path d="M 0 520 Q 500 420 1000 500 Q 1500 420 1920 500 L 1920 760 L 0 760 Z" fill="#A88A4E" {...st} />
    <g transform="translate(1400 760)"><line x1={0} y1={0} x2={0} y2={-420} {...st} strokeWidth={8} /><path d={`M 0 -420 Q 80 ${-440 + Math.sin(f / 6) * 12} 170 ${-410 + Math.sin(f / 6) * 12} L 170 ${-300 + Math.sin(f / 6) * 12} Q 80 -330 0 -310 Z`} fill="#FFFFFF" {...st} /></g>
  </SVG><Floor top={760} /></>,
  shed: (p, f) => <>{sky("#3A2A20", "#5A3E2C")}<SVG>
    <path d="M 60 760 L 60 220 L 960 80 L 1860 220 L 1860 760 Z" fill="#7A5236" {...st} />
    {[260, 660, 1060, 1460].map((x) => <g key={x}><rect x={x} y={260} width={200} height={130} fill="#F2D49A" {...st} /><path d={`M ${x + 100} 260 L ${x + 100} 390 M ${x} 325 L ${x + 200} 325`} stroke={INK} strokeWidth={6} /></g>)}
    <rect x={0} y={700} width={1920} height={18} fill="#5A5A60" /><rect x={0} y={740} width={1920} height={18} fill="#5A5A60" />
    {Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 100} y={690} width={40} height={80} fill="#6A4A30" opacity={0.7} />)}
    <g transform={`translate(${interpolate(p, [0, 0.4], [-500, 520], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} 0)`}>
      <rect x={-300} y={430} width={560} height={260} fill="#8E2A1C" {...st} />{[-240, -120, 0, 120].map((x) => <rect key={x} x={x} y={470} width={90} height={60} fill="#5A1A10" />)}
      <circle cx={-200} cy={700} r={34} fill="#3A3330" {...st} /><circle cx={160} cy={700} r={34} fill="#3A3330" {...st} />
      <path d="M -280 430 Q 0 380 240 430" fill="#9A8A6A" {...st} /><T x={-20} y={630} s={36} c="#F3E2BF">HORSES</T></g>
    {[1250, 1600].map((x, i) => <Pot key={x} x={x} y={560} w={0.75} f={f + i * 10} fire={p > 0.5} />)}
  </SVG><Lantern x="70%" y="60%" strength={1.2} /><Floor top={790} /></>,
  stockcube: (p, f) => <>{sky("#F2E2BC", "#E2C99A")}<SVG>
    <g transform="translate(700 600)"><rect x={-110} y={-110} width={220} height={220} rx={16} fill="#C98A3E" {...st} /><rect x={-110} y={-110} width={220} height={50} fill="#E9A85A" /><T x={0} y={20} s={40}>STOCK</T></g>
    <g opacity={cl(p * 2.5)} transform={`translate(1260 600) rotate(${(1 - cl(p * 2.5)) * -20})`}><rect x={-120} y={-120} width={240} height={240} rx={16} fill="#8E5733" {...st} />
      <path d="M -60 -10 Q 0 -30 50 -10 L 70 -60 Q 90 -70 100 -50 L 90 -10 Q 80 20 60 30 L -50 30 Q -70 20 -60 -10 Z" fill="#E9C48A" transform="scale(0.9) translate(-20 10)" />
      {[-40, -10, 30, 50].map((lx) => <rect key={lx} x={lx * 0.9 - 18} y={36} width={10} height={40} fill="#E9C48A" />)}</g>
    <Pot x={960} y={300} w={0.6} f={f} fire={false} />
  </SVG></>,
  jar: (p, f) => <>{sky("#5A3A26", "#3A2418")}<SVG>
    <rect x={0} y={700} width={1920} height={380} fill="#8E5733" />
    <g transform="translate(960 470)"><path d="M -150 -150 L 150 -150 L 170 230 Q 0 270 -170 230 Z" fill="#B8D8D8" opacity={0.8} {...st} /><rect x={-170} y={-210} width={340} height={70} rx={12} fill="#8E8A80" {...st} />
      <path d="M -160 80 L 165 80 L 170 230 Q 0 270 -170 230 Z" fill="#6A3A20" />
      <rect x={-140} y={-80} width={280} height={130} rx={10} fill="#F7EBD3" {...st} /><T x={0} y={-8} s={58} c={ART.red} f={serif}>CHEVRIL</T>
      <g transform="translate(0 30)"><path d="M -40 0 Q 0 -10 30 0 L 40 -24 Q 50 -30 56 -20 L 50 0 Q 44 14 34 18 L -30 18 Q -42 12 -40 0 Z" fill={INK} /></g></g>
    <g transform="translate(1400 600)"><rect x={-90} y={-130} width={180} height={230} rx={20} fill="#3A2418" {...st} /><rect x={-70} y={-80} width={140} height={60} fill="#F3E2BF" /><T x={0} y={-38} s={34}>BOVRIL</T></g>
  </SVG><Lantern x="50%" y="40%" strength={1} /></>,
  kut: (p, f) => <>{sky("#F7D79A", "#E8A060")}<SVG>
    <circle cx={1600} cy={180} r={90} fill="#FFF4C8" />
    <path d="M 0 560 L 1920 520 L 1920 760 L 0 760 Z" fill="#7FB2C9" opacity={0.9} /><path d="M 0 600 Q 960 580 1920 610" stroke="#B8DCE8" strokeWidth={8} fill="none" />
    {[160, 480, 1300, 1620].map((x, i) => <g key={x}><rect x={x} y={340} width={240} height={230} fill={i % 2 ? "#E2B880" : "#D9A066"} {...st} /><rect x={x + 90} y={460} width={60} height={110} fill="#5A3A26" {...st} /><rect x={x + 30} y={380} width={50} height={50} fill="#3A2418" {...st} /></g>)}
    <g transform="translate(860 300)"><rect x={-40} y={0} width={80} height={270} fill="#E2B880" {...st} /><path d="M -50 0 Q 0 -80 50 0 Z" fill="#7BAF9A" {...st} /></g>
    {[1100, 1180].map((x) => <g key={x} transform={`translate(${x} 560)`}><rect x={-6} y={-140} width={12} height={140} fill="#8E5733" /><path d={`M 0 -140 q -60 10 -80 50 M 0 -140 q 60 10 80 50 M 0 -140 q -30 -30 -70 -20 M 0 -140 q 30 -30 70 -20`} stroke="#4E8B3A" strokeWidth={12} fill="none" /></g>)}
  </SVG><Floor top={760} /></>,
  kut_plates: (p, f) => { const n = p < 0.33 ? 1 : p < 0.66 ? 0.5 : 0.25; return <>{sky("#F2D49A", "#E2B070")}<SVG>
    <rect x={0} y={640} width={1920} height={440} fill="#8E5733" />
    <ellipse cx={960} cy={620} rx={300} ry={80} fill="#F3EBDD" {...st} /><ellipse cx={960} cy={612} rx={230} ry={56} fill="none" stroke="#D9CBB2" strokeWidth={6} />
    <path d={`M 960 612 L 960 ${612 - 50} A 220 52 0 ${n > 0.5 ? 1 : 0} 1 ${960 + 220 * Math.sin(n * 2 * Math.PI)} ${612 - 52 * Math.cos(n * 2 * Math.PI)} Z`} fill="#C98A3E" {...st} />
    {n < 1 ? <path d={`M 960 612 L 960 560`} stroke={INK} strokeWidth={4} /> : null}
    <T x={960} y={300} s={120} c={ART.red} f={serif}>{n === 1 ? "1" : n === 0.5 ? "½" : "¼"}</T>
  </SVG></>; },
  heroshoe_shelf: (p, f) => <>{sky("#6A4028", "#3A2418")}<SVG>
    <rect x={500} y={640} width={920} height={30} fill="#8E5733" {...st} /><path d="M 560 670 L 600 760 M 1360 670 L 1320 760" stroke={INK} strokeWidth={10} />
    {[[700, 560, "#C8473A"], [820, 540, "#7BAF9A"], [1240, 560, "#E9A85A"]].map(([x, y, c], i) => <rect key={i} x={(x as number) - 40} y={y as number} width={80} height={80} rx={10} fill={c as string} {...st} />)}
    <g transform={`translate(1600 ${360 + Math.sin(f / 8) * 20})`}><Hedgehog /></g>
  </SVG><AbsoluteFill style={{ alignItems: "center", paddingTop: 390 }}><HeroShoe size={360} /></AbsoluteFill></>,
  kut_river: (p, f) => <>{sky("#F7D79A", "#E8A060")}<SVG>
    <path d="M 0 420 Q 960 380 1920 430 L 1920 620 Q 960 580 0 620 Z" fill="#7FB2C9" {...st} />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${i * 340} ${500 + (i % 2) * 40} q 40 -10 80 0`} stroke="#DDF0F6" strokeWidth={6} fill="none" transform={`translate(${(f * 1.5) % 340} 0)`} />)}
    <path d="M 0 620 Q 960 600 1920 630 L 1920 760 L 0 760 Z" fill="#9A8A4E" />
    {[[1040, "#4E8B3A", "SPINACH"], [1340, "#4E8B3A", "POISON"]].map(([x, c, lab], i) => <g key={i} transform={`translate(${x} 740)`}>
      {[-40, -10, 20, 50].map((d, k) => <path key={k} d={`M 0 0 Q ${d} -80 ${d * 1.6} -150`} stroke={c as string} strokeWidth={10} fill="none" />)}
      {[-60, 0, 60].map((d, k) => <ellipse key={k} cx={d} cy={-150 + Math.abs(d) * 0.5} rx={40} ry={22} fill="#6AAF4A" {...st} />)}
      {i === 1 && p > 0.5 ? <g transform="translate(70 -230) rotate(8)"><rect x={-90} y={-36} width={180} height={64} fill="#F7EBD3" {...st} /><T x={0} y={12} s={36} c={ART.red}>POISON</T></g> : null}</g>)}
  </SVG><Floor top={760} /></>,
  kut_gunpit: (p, f) => <>{sky("#E8C08A", "#D09A5A")}<SVG>
    <path d="M 0 480 L 1920 480 L 1920 760 L 0 760 Z" fill="#B89060" {...st} />
    {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={70 + i * 140} cy={500} rx={80} ry={36} fill="#E2D0A0" {...st} />)}
    <g transform="translate(560 520)"><rect x={-40} y={-20} width={520} height={60} rx={20} fill="#5A5A60" {...st} transform="rotate(-14)" /><circle cx={0} cy={80} r={90} fill="#6A4A30" {...st} /><circle cx={0} cy={80} r={20} fill={INK} /></g>
    {p > 0.2 ? <g transform={`translate(1500 ${440 - Math.abs(Math.sin(f / 5)) * 10})`}><circle r={60 + Math.sin(f / 2) * 6} fill="#FFB347" opacity={0.6} /><circle r={30} fill="#FFF0B0" /></g> : null}
    <Hen x={960} y={690} f={f} />
    {[0, 1, 2].map((i) => (p > 0.3 + i * 0.2 ? <ellipse key={i} cx={1060 + i * 46} cy={735} rx={20} ry={26} fill="#FFF8E8" {...st} /> : null))}
  </SVG><Floor top={760} /></>,
  kut_flag: (p, f) => <>{sky("#B8A890", "#8E7A6A")}<SVG>
    {[160, 480, 1300, 1620].map((x) => <rect key={x} x={x} y={340} width={240} height={420} fill="#B8966A" {...st} />)}
    <g transform="translate(960 760)"><line x1={0} y1={0} x2={0} y2={-520} {...st} strokeWidth={8} /><path d={`M 0 -520 Q 80 ${-540 + Math.sin(f / 6) * 12} 170 ${-510 + Math.sin(f / 6) * 12} L 170 ${-400 + Math.sin(f / 6) * 12} Q 80 -430 0 -410 Z`} fill="#FFFFFF" {...st} /></g>
    <g transform="translate(1500 700)"><ellipse rx={90} ry={30} fill="#C9A06A" {...st} /><path d="M -80 -6 Q 0 -40 80 -6" stroke="#8E6E4A" strokeWidth={10} fill="none" /></g>
  </SVG><Floor top={760} /></>,
  restaurant: (p, f) => { const lid = cl(p * 2.5); return <>{sky("#5A2418", "#3A160E")}<SVG>
    <rect x={120} y={80} width={1680} height={640} fill="#8E2A1C" {...st} />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={160 + i * 186} y={110} width={120} height={580} fill="#A63A26" />)}
    {[420, 960, 1500].map((x) => <g key={x}><line x1={x} y1={80} x2={x} y2={180} stroke={ART.brass} strokeWidth={6} /><circle cx={x} cy={200} r={34} fill={ART.glow} {...st} /><circle cx={x} cy={200} r={70} fill="rgba(253,194,101,0.25)" /></g>)}
    <g transform="translate(340 300)"><rect x={-110} y={-140} width={220} height={280} fill="#E9C48A" stroke={ART.brass} strokeWidth={14} /><ellipse cy={-10} rx={70} ry={90} fill="#C9A06A" /></g>
    <rect x={460} y={660} width={1000} height={40} fill="#FFFFFF" {...st} /><path d="M 460 700 L 1460 700 L 1440 760 L 480 760 Z" fill="#F2E6CE" {...st} />
    <g transform="translate(960 640)"><ellipse rx={200} ry={40} fill="#D6D0C4" {...st} />
      <g opacity={cl(p * 3)}><ellipse cx={-30} cy={-24} rx={70} ry={36} fill="#E9A85A" {...st} /><path d="M -90 -40 l -14 -26 l 26 10 z M -40 -54 l 6 -28 l 16 22 z" fill="#E9A85A" {...st} /><path d="M -70 -24 l 10 0 m 10 0 l 10 0" stroke={INK} strokeWidth={4} />
        <ellipse cx={90} cy={-16} rx={34} ry={20} fill="#8C7A6E" {...st} /><ellipse cx={140} cy={-10} rx={30} ry={18} fill="#8C7A6E" {...st} /><path d="M 160 -10 q 30 -10 40 10" stroke="#D99A8A" strokeWidth={5} fill="none" /></g>
      <g transform={`translate(${lid * 140} ${-lid * 220}) rotate(${lid * 30})`}><path d="M -190 0 Q -190 -150 0 -150 Q 190 -150 190 0 Z" fill="#DADDE2" {...st} /><circle cy={-160} r={16} fill="#DADDE2" {...st} /><path d="M -130 -40 Q -110 -100 -40 -120" stroke="#FFFFFF" strokeWidth={12} fill="none" /></g></g>
  </SVG><Lantern x="50%" y="20%" strength={1.1} /><Floor top={780} /></>; },
  menu: (p, f) => { const items = ["Stuffed donkey's head", "Roast camel", "Kangaroo stew", "Bear chops", "Elephant soup"]; return <>{sky("#3A1A10", "#2A120A")}<SVG>
    <g transform="translate(960 540) rotate(-2)"><rect x={-420} y={-470} width={840} height={940} fill="#F7EBD3" stroke={ART.brass} strokeWidth={16} /><rect x={-390} y={-440} width={780} height={880} fill="none" stroke="#C9A06A" strokeWidth={4} />
      <T x={0} y={-340} s={84} f={serif} c={ART.red}>VOISIN</T><T x={0} y={-280} s={30}>25 · XII · 1870</T><line x1={-200} y1={-250} x2={200} y2={-250} stroke={INK} strokeWidth={3} />
      {items.map((it, i) => <g key={it} opacity={cl(p * 6 - i * 1.1)}><T x={0} y={-160 + i * 110} s={46} f={serif}>{it}</T></g>)}</g>
  </SVG><Lantern x="50%" y="40%" strength={0.9} /></>; },
  zoo: (p, f) => <>{sky("#B8D8E8", "#E8E0C8")}<SVG>
    <path d="M 0 560 L 1920 560 L 1920 760 L 0 760 Z" fill="#C9B07A" />
    {Array.from({ length: 22 }, (_, i) => <rect key={i} x={i * 90} y={360} width={14} height={400} fill="#3A3A40" />)}<rect x={0} y={360} width={1920} height={14} fill="#3A3A40" />
    {[[620, 1, "CASTOR"], [1240, -1, "POLLUX"]].map(([x, d, n], i) => <g key={i} transform={`translate(${x} 730) scale(${d} 1)`}>
      <path d="M -200 -40 Q -210 -260 0 -270 Q 170 -270 190 -150 Q 230 -100 220 20 L 190 20 Q 190 -60 160 -90 L 150 0 L 100 0 L 100 -60 L -100 -60 L -100 0 L -150 0 L -160 -60 Q -200 -40 -200 -40 Z" fill="#9A9AA6" {...st} />
      <path d={`M 190 -150 Q 270 -120 250 ${-20 + Math.sin(f / 8 + i) * 20} Q 240 ${10 + Math.sin(f / 8 + i) * 20} 225 ${-20 + Math.sin(f / 8 + i) * 20}`} stroke="#9A9AA6" strokeWidth={36} fill="none" strokeLinecap="round" />
      <ellipse cx={90} cy={-170} rx={60} ry={80} fill="#B8B8C4" {...st} /><circle cx={150} cy={-190} r={8} fill={INK} /></g>)}
    {[[620, "CASTOR"], [1240, "POLLUX"]].map(([x, n]) => <g key={n as string} transform={`translate(${x} 300)`}><rect x={-110} y={-40} width={220} height={64} fill="#F7EBD3" {...st} /><T x={0} y={8} s={38}>{n}</T></g>)}
  </SVG><Floor top={760} /></>,
  paris_street: (p, f) => <>{sky("#5A6A80", "#8E9AAA")}<SVG>
    {[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={-40 + i * 400} y={160 - (i % 2) * 60} width={380} height={600} fill={["#D9C9A8", "#C9B898", "#E2D2B2"][i % 3]} {...st} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={i * 400 + c * 110} y={220 - (i % 2) * 60 + r * 160} width={70} height={100} fill="#3A4A5A" {...st} />))}
      <path d={`M ${-40 + i * 400} ${160 - (i % 2) * 60} l 190 -80 l 190 80`} fill="#5A6070" {...st} /></g>)}
    {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={(i * 211 + Math.sin(f / 20 + i) * 30) % 1920} cy={((i * 97) + f * (1.5 + (i % 3))) % 1080} r={4 + (i % 3)} fill="#FFFFFF" opacity={0.85} />)}
    {[300, 520, 760, 1000, 1240, 1480, 1700].map((x, i) => <Person key={x} x={x} y={760} s={1.1 + (i % 2) * 0.15} c={["#4A4A5A", "#5A4A3A", "#3A3A4A"][i % 3]} />)}
  </SVG><Floor top={760} /></>,
  flat: (p, f) => <>{sky("#3A4250", "#2A2E38")}<SVG>
    <rect x={0} y={60} width={1920} height={700} fill="#8E9AAA" />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M ${i * 200 + 40} 60 l 0 700`} stroke="#7A8698" strokeWidth={40} />)}
    <path d="M 240 180 L 640 180 L 640 640 L 240 640 Z" fill="#B8A890" {...st} /><path d="M 240 180 L 640 640 M 640 180 L 240 640" stroke="#8E8070" strokeWidth={5} opacity={0.4} />
    <Window x={1240} y={170} w={420} h={300} c="#C8DCEA" snow={f} />
    <g transform="translate(1080 560)"><rect x={-70} y={-80} width={140} height={200} fill="#3A3330" {...st} /><rect x={-20} y={-280} width={40} height={200} fill="#5A5050" {...st} /><circle cy={20} r={30} fill={p > 0.5 ? "#C8473A" : "#5A2A20"} opacity={0.8} /></g>
    <rect x={260} y={620} width={360} height={24} fill="#8E5733" {...st} /><rect x={280} y={644} width={16} height={116} fill="#8E5733" /><rect x={584} y={644} width={16} height={116} fill="#8E5733" />
    <g transform="translate(430 600)"><rect x={-70} y={-16} width={140} height={20} fill="#F3E2BF" {...st} /><path d="M -50 -6 l 80 0" stroke={INK} strokeWidth={3} /></g>
    <g transform="translate(1500 760)"><ellipse rx={50} ry={16} fill="#E9E2D4" {...st} /></g>
  </SVG><Floor top={780} /></>,
  ration: (p, f) => <>{sky("#2A2E38", "#1A1E26")}<SVG>
    <g transform="translate(960 520) rotate(-3)"><rect x={-360} y={-240} width={720} height={480} fill="#E8DCC4" {...st} />
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}${c}`} x={-320 + c * 110} y={-120 + r * 80} width={100} height={70} fill="none" stroke="#8E8070" strokeWidth={3} strokeDasharray="8 6" />))}
      <T x={0} y={-160} s={44} f={serif}>ХЛЕБ · 125 г</T>
      <g opacity={cl(p * 3)} transform={`rotate(-14) scale(${1 + (1 - cl(p * 3)) * 0.6})`}><rect x={-260} y={-40} width={520} height={110} fill="none" stroke={ART.red} strokeWidth={12} /><T x={0} y={40} s={74} c={ART.red} f={serif}>СМЕРТНИК</T></g></g>
  </SVG></>,
  bread_fibre: (p, f) => <>{sky("#3A4250", "#2A2E38")}<SVG>
    <rect x={0} y={700} width={1920} height={380} fill="#6A5A4E" />
    <g transform="translate(560 640) scale(1.6)"><path d="M -170 0 Q -180 -150 0 -160 Q 180 -150 170 0 Z" fill="#7A6A50" {...st} /><path d="M -130 -110 l 250 20 M -150 -60 l 280 -10 M -140 -20 l 270 10" stroke="#C9B898" strokeWidth={6} /><text y={60} textAnchor="middle" fontFamily={typewriter} fontSize={34} fill="#F3E2BF">BREAD</text></g>
    <text x={960} y={560} textAnchor="middle" fontFamily={serif} fontSize={150} fill="#F3E2BF">=</text>
    <g transform="translate(1380 640) scale(1.6)" opacity={cl(p * 2)}>{[0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${-i * 50})`}><rect x={-160} y={-40} width={320} height={44} rx={8} fill={["#B8865A", "#C9965E", "#A8784E"][i]} {...st} /><circle cx={-160} cy={-18} r={22} fill="#E2C08A" {...st} /><circle cx={-160} cy={-18} r={10} fill="none" stroke="#A8784E" strokeWidth={3} /></g>)}<text y={60} textAnchor="middle" fontFamily={typewriter} fontSize={34} fill="#F3E2BF">WOOD</text></g>
  </SVG></>,
  sugar: (p, f) => <>{sky("#8E5A3A", "#5A3422")}<SVG>
    <path d="M 200 520 L 200 260 L 700 200 L 1200 260 L 1200 520 Z" fill="#3A2A22" {...st} />{[300, 520, 760, 1000].map((x) => <rect key={x} x={x} y={300} width={110} height={160} fill="#1A120C" />)}
    {[0, 1, 2].map((i) => { const t = ((f + i * 25) % 75) / 75; return <circle key={i} cx={500 + i * 220 + t * 60} cy={200 - t * 200} r={50 + t * 60} fill="#5A5050" opacity={(1 - t) * 0.5} />; })}
    <path d="M 0 580 L 1920 560 L 1920 1080 L 0 1080 Z" fill="#6A3E22" />
    <path d="M 300 640 Q 800 600 1300 650" stroke="#C98A3E" strokeWidth={30} opacity={0.6} fill="none" />
    <g transform="translate(1440 700) scale(1.7)"><rect x={-130} y={-50} width={260} height={20} fill="#8E5733" {...st} />
      {[-80, 0, 80].map((x, i) => <g key={x} transform={`translate(${x} -50)`}><path d="M -28 0 L -32 -90 L 32 -90 L 28 0 Z" fill="#D9E8EE" opacity={0.6} {...st} /><path d={`M -28 0 L -30 ${-30 - i * 14} L 30 ${-30 - i * 14} L 28 0 Z`} fill="#5A3A22" /></g>)}
      <g transform="translate(0 -170)"><rect x={-80} y={-34} width={160} height={56} fill="#F7EBD3" {...st} /><T x={0} y={8} s={30}>1 GLASS</T></g></g>
    <g transform={`translate(${700 + Math.sin(f / 6) * 20} 640) rotate(${-30 + Math.abs(Math.sin(f / 6)) * 20})`}><rect x={-8} y={-150} width={16} height={120} fill="#8E5733" {...st} /><path d="M -40 -30 L 40 -30 L 30 40 L -30 40 Z" fill="#8A8F96" {...st} /></g>
  </SVG><Floor top={800} /></>,
  diary: (p, f) => <>{sky("#2A2420", "#1A1612")}<SVG>
    <g transform="translate(960 560) rotate(-2)"><path d="M -620 -340 L 0 -320 L 620 -340 L 620 340 L 0 360 L -620 340 Z" fill="#F2E6CE" {...st} /><line x1={0} y1={-320} x2={0} y2={360} stroke="#C9B898" strokeWidth={6} />
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={-560} x2={-60} y1={-260 + i * 60} y2={-260 + i * 60} stroke="#C9D4E0" strokeWidth={3} />)}
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={60} x2={560} y1={-260 + i * 60} y2={-260 + i * 60} stroke="#C9D4E0" strokeWidth={3} />)}
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M -540 ${-270 + i * 60} q 60 -14 120 0 t 120 0 t 120 0 t ${80 + (i % 3) * 30} 0`} stroke="#5A6A80" strokeWidth={5} fill="none" opacity={0.6} />)}</g>
  </SVG><Lantern x="40%" y="40%" strength={0.8} /></>,
  book_subscribe: (p, f) => <>{sky("#2A1810", "#120B08")}<SVG>
    <g transform="translate(960 600)"><path d="M -700 0 Q -350 -60 0 0 Q 350 -60 700 0 L 700 220 Q 350 160 0 220 Q -350 160 -700 220 Z" fill="#F2E6CE" {...st} /><line x1={0} y1={0} x2={0} y2={220} stroke="#C9B898" strokeWidth={6} />
      <circle r={300 + Math.sin(f / 10) * 10} cy={-60} fill="rgba(253,194,101,0.18)" /></g>
    <g transform={`translate(960 ${400 - p * 40})`} opacity={cl(p * 3)}><rect x={-200} y={-60} width={400} height={120} rx={60} fill={ART.red} {...st} /><T x={0} y={18} s={52} c="#FFF4DD" f={serif}>SUBSCRIBE</T></g>
  </SVG></>,
  kitchen: (p, f) => <>{sky("#7A4A2A", "#5A3420")}<SVG>
    <rect x={0} y={100} width={1920} height={660} fill="#B88A5A" />{Array.from({ length: 30 }, (_, i) => <rect key={i} x={(i % 10) * 200 + ((Math.floor(i / 10) % 2) * 100)} y={120 + Math.floor(i / 10) * 70} width={180} height={60} fill="none" stroke="#9A6A3E" strokeWidth={4} />)}
    <path d="M 1380 760 L 1380 300 Q 1560 200 1740 300 L 1740 760 Z" fill="#3A2418" {...st} />
    <Pot x={1560} y={560} w={0.8} f={f} />
    <rect x={260} y={620} width={700} height={30} fill="#8E5733" {...st} /><rect x={290} y={650} width={20} height={110} fill="#8E5733" /><rect x={910} y={650} width={20} height={110} fill="#8E5733" />
    <g transform="translate(560 600)"><rect x={-90} y={-14} width={180} height={18} fill="#EAD7AE" {...st} /><path d="M -70 -4 q 30 -6 60 0 t 60 0" stroke="#5A6A80" strokeWidth={3} fill="none" /></g>
    {[0, 1, 2].map((i) => <rect key={i} x={300 + i * 40} y={380} width={30} height={70} fill={["#C9A06A", "#8E5733", "#E9A85A"][i]} {...st} />)}<rect x={280} y={450} width={200} height={14} fill="#8E5733" {...st} />
  </SVG><Lantern x="80%" y="55%" strength={1.3} /><Floor top={780} /></>,
  leather_list: (p, f) => { const items = ["HORSES", "CATS", "DOGS", "RATS", "LEATHER"]; return <>{sky("#7A4A2A", "#5A3420")}<SVG>
    <g transform="translate(960 520) rotate(-1)"><rect x={-360} y={-420} width={720} height={840} fill="#F2E2BC" {...st} />
      <T x={0} y={-320} s={56} f={serif} c={ART.red}>SANCERRE</T>
      {items.map((it, i) => <g key={it} opacity={cl(p * 5.5 - i)}><T x={-200} y={-200 + i * 120} s={54} a="start">{`${i + 1}. ${it}`}</T>{i < Math.floor(p * 5.5) - 0 && i < 4 ? <line x1={-210} x2={160} y1={-216 + i * 120} y2={-216 + i * 120} stroke={ART.red} strokeWidth={6} /> : null}</g>)}</g>
  </SVG></>; },
  heroshoe_pot: (p, f) => <>{sky("#7A4A2A", "#4A2A1A")}<SVG><Pot x={960} y={600} w={1.4} f={f} /></SVG>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 360 }}><div style={{ transform: `rotate(${12 + Math.sin(f / 8) * 6}deg) translateY(${Math.sin(f / 5) * 10}px)` }}><HeroShoe size={380} /></div></AbsoluteFill></>,
  parchment_pot: (p, f) => { const items = ["LETTERS", "DEEDS", "BOOKS"]; return <>{sky("#7A4A2A", "#4A2A1A")}<SVG><Pot x={960} y={640} w={1.3} f={f}>
    {items.map((it, i) => <g key={it} opacity={cl(p * 4 - i)} transform={`translate(${-120 + i * 120} ${-40 + Math.sin(f / 7 + i) * 8}) rotate(${(i - 1) * 18})`}><rect x={-60} y={-80} width={120} height={90} fill="#F2E2BC" {...st} /><T x={0} y={-24} s={22}>{it}</T></g>)}</Pot></SVG></>; },
  cemetery: (p, f) => <>{sky("#4A4050", "#7A6A70")}<SVG>
    {[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`M ${120 + i * 360} 760 L ${120 + i * 360} 360 Q ${300 + i * 360} 220 ${480 + i * 360} 360 L ${480 + i * 360} 760`} fill="none" stroke="#C9C0B0" strokeWidth={40} />
      {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={210 + i * 360 + (k % 2) * 90} cy={480 + Math.floor(k / 2) * 60} rx={32} ry={20} fill="#F2EADA" {...st} />)}</g>)}
    {[1500, 1680].map((x) => <g key={x} transform={`translate(${x} 760)`}><rect x={-8} y={-200} width={16} height={200} fill="#8E5733" {...st} /><path d="M -30 -200 L 30 -200 L 0 -260 Z" fill="#8E5733" {...st} /></g>)}
    <g transform="translate(1660 420)"><circle r={110} fill="#B8A890" {...st} />{[0, 1, 2, 3].map((k) => <line key={k} x1={0} y1={0} x2={Math.cos(f / 20 + k * 1.57) * 100} y2={Math.sin(f / 20 + k * 1.57) * 100} stroke="#5A3A26" strokeWidth={14} />)}</g>
  </SVG><Floor top={760} /></>,
  map_paris: (p, f) => <><AbsoluteFill style={{ background: "#EAD6A8" }} /><SVG>
    <path d="M 0 560 Q 500 480 960 560 Q 1400 640 1920 540" stroke="#6FA6C4" strokeWidth={70} fill="none" />
    <circle cx={960} cy={540} r={240} fill="#D9A066" {...st} /><T x={960} y={556} s={56} f={serif}>PARIS</T>
    {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; const x1 = 960 + Math.cos(a) * 250, y1 = 540 + Math.sin(a) * 250, x2 = 960 + Math.cos(a) * 520, y2 = 540 + Math.sin(a) * 520; return <g key={i}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#B8966A" strokeWidth={18} />
      {p > i / 9 ? <g transform={`translate(${960 + Math.cos(a) * 330} ${540 + Math.sin(a) * 330})`}><path d="M -26 -26 L 26 26 M 26 -26 L -26 26" stroke={ART.red} strokeWidth={14} strokeLinecap="round" /></g> : null}</g>; })}
    <g transform="translate(1520 220)"><line x1={0} y1={60} x2={0} y2={-60} {...st} /><path d={`M 0 -60 L 70 ${-48 + Math.sin(f / 6) * 4} L 0 -30 Z`} fill="#3E5A8A" {...st} /><T x={0} y={100} s={30}>HENRI</T></g>
  </SVG></>,
  council: (p, f) => <>{sky("#6A3A26", "#4A2418")}<SVG>
    <rect x={0} y={80} width={1920} height={680} fill="#7A4A2A" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={60 + i * 240} y={110} width={180} height={300} fill="#8E5733" stroke="#5A3420" strokeWidth={6} />)}
    <rect x={560} y={600} width={800} height={36} fill="#5A3420" {...st} /><rect x={560} y={636} width={800} height={124} fill="#2E5A3A" {...st} />
    <g transform="translate(960 590) rotate(-10)"><rect x={-70} y={-12} width={140} height={24} rx={12} fill="#F2EADA" {...st} /><circle cx={-70} cy={-12} r={16} fill="#F2EADA" {...st} /><circle cx={-70} cy={12} r={16} fill="#F2EADA" {...st} /><circle cx={70} cy={-12} r={16} fill="#F2EADA" {...st} /><circle cx={70} cy={12} r={16} fill="#F2EADA" {...st} /></g>
    <g transform="translate(1200 560)"><rect x={-24} y={-20} width={48} height={60} fill="#3A3330" {...st} /><path d="M 10 -20 Q 30 -80 60 -110" stroke="#F7F1E4" strokeWidth={5} fill="none" /></g>
  </SVG><Lantern x="50%" y="30%" strength={0.8} /><Floor top={780} /></>,
  table: (p, f) => <>{sky("#6A4028", "#3A2418")}<SVG>
    <rect x={360} y={600} width={1200} height={40} fill="#8E5733" {...st} /><rect x={400} y={640} width={24} height={120} fill="#8E5733" /><rect x={1496} y={640} width={24} height={120} fill="#8E5733" />
    {[480, 720, 960, 1200, 1440].map((x, i) => <g key={x}><ellipse cx={x} cy={596} rx={70} ry={14} fill="#F3EBDD" {...st} />
      <rect x={x - 50} y={440} width={100} height={150} rx={10} fill={i === 2 ? "#5A3A26" : "#8E5733"} {...st} />
      {i !== 2 ? <g><circle cx={x} cy={410} r={42} fill="#E9B88A" {...st} /><path d={`M ${x - 30} 452 L ${x + 30} 452 L ${x + 36} 560 L ${x - 36} 560 Z`} fill={["#6A5A8A", "#8A5A4A", "#4A7A6A", "#7A6A4A", "#5A6A8A"][i]} {...st} /><circle cx={x - 12} cy={406} r={5} fill={INK} /><circle cx={x + 12} cy={406} r={5} fill={INK} /><path d={`M ${x - 10} 428 q 10 -6 20 0`} stroke={INK} strokeWidth={3} fill="none" /></g> : null}</g>)}
    {p > 0.4 ? <g transform="translate(960 380)"><circle r={60} fill="none" stroke={ART.glow} strokeWidth={6} opacity={0.7} /></g> : null}
  </SVG><Lantern x="50%" y="35%" strength={1} /><Floor top={780} /></>,
  fort: (p, f) => <>{sky("#6A7A90", "#B8C4D0")}<SVG>
    {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M ${i * 76} 760 L ${i * 76} 360 L ${i * 76 + 36} 320 L ${i * 76 + 72} 360 L ${i * 76 + 72} 760 Z`} fill={i % 2 ? "#8E6A44" : "#7A5A3A"} {...st} />)}
    {Array.from({ length: 26 }, (_, i) => <path key={`s${i}`} d={`M ${i * 76} 362 L ${i * 76 + 36} 322 L ${i * 76 + 72} 362 Q ${i * 76 + 36} 350 ${i * 76} 362 Z`} fill="#FFFFFF" />)}
    <rect x={0} y={640} width={1920} height={120} fill="#F2F4F8" opacity={0.9} />
    <Pot x={960} y={620} w={0.6} f={f} />
    {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={(i * 977 + Math.sin(f / 15 + i) * 20) % 1920} cy={((i * 331) + f * (1 + (i % 3))) % 1080} r={4 + (i % 3)} fill="#FFFFFF" opacity={0.85} />)}
  </SVG><Floor top={780} /></>,
  percy_list: (p, f) => { const items = ["HORSES", "DOGS", "CATS", "RATS · MICE", "BOOTS · SHOES"]; return <>{sky("#6A7A90", "#3A4250")}<SVG>
    <g transform="translate(960 520) rotate(1)"><rect x={-380} y={-430} width={760} height={860} fill="#F2E2BC" {...st} />
      <T x={0} y={-330} s={52} f={serif} c={ART.red}>JAMESTOWN · 1609</T>
      {items.map((it, i) => <g key={it} opacity={cl(p * 5.5 - i)}><T x={-260} y={-210 + i * 120} s={54} a="start">{`${i + 1}. ${it}`}</T></g>)}</g>
  </SVG></>; },
  heroshoe_tri: (p, f) => <>{sky("#1E120C", "#120B08")}<SVG>{[0, 1, 2].map((i) => <g key={i} opacity={cl(p * 4 - i)}><rect x={60 + i * 610} y={140} width={580} height={760} fill={["#5A3E5A", "#7A4A2A", "#6A7A90"][i]} {...st} />
    <T x={350 + i * 610} y={230} s={44} c="#F3E2BF" f={serif}>{["JERUSALEM", "SANCERRE", "JAMESTOWN"][i]}</T>{i === 2 && p > 0.9 ? <path d={`M ${120 + i * 610} 300 L ${580 + i * 610} 820 M ${580 + i * 610} 300 L ${120 + i * 610} 820`} stroke={ART.red} strokeWidth={16} opacity={0.7} /> : null}</g>)}</SVG>
    <AbsoluteFill style={{ flexDirection: "row", justifyContent: "space-around", alignItems: "center", paddingTop: 120 }}>{[0, 1, 2].map((i) => <div key={i} style={{ opacity: cl(p * 4 - i) }}><HeroShoe size={300} /></div>)}</AbsoluteFill></>,
  fort_woods: (p, f) => <>{sky("#8A9AB0", "#C4CCD8")}<SVG>
    {Array.from({ length: 9 }, (_, i) => <g key={i} transform={`translate(${100 + i * 220} 760)`}><rect x={-14} y={-500} width={28} height={500} fill="#5A3E2A" {...st} />{[0, 1, 2].map((k) => <path key={k} d={`M 0 ${-460 + k * 80} l ${k % 2 ? 80 : -80} -40`} stroke="#5A3E2A" strokeWidth={10} />)}</g>)}
    <path d="M 0 660 L 1920 660 L 1920 760 L 0 760 Z" fill="#F2F4F8" />
    <g transform={`translate(${1300 + Math.sin(f / 10) * 40} 720)`}><path d="M -80 0 q 20 -20 40 0 t 40 0 t 40 0 t 30 -10" stroke="#6A7A3A" strokeWidth={14} fill="none" strokeLinecap="round" /><circle cx={84} cy={-12} r={6} fill={INK} /></g>
    <g transform="translate(760 740)">{[0, 1, 2].map((k) => <path key={k} d={`M ${k * 30} 0 q ${10 - k * 5} 40 ${-10 + k * 8} 70`} stroke="#8E6A44" strokeWidth={8} fill="none" />)}</g>
  </SVG><Floor top={780} /></>,
  classroom: (p, f) => { const left = Math.round(interpolate(p, [0, 1], [30, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })); return <>{sky("#E8D2A8", "#D2B888")}<SVG>
    <rect x={460} y={70} width={1000} height={260} fill="#2E4A3A" stroke="#8E5733" strokeWidth={14} /><T x={960} y={230} s={120} c="#F3EBDD">{left}</T>
    {Array.from({ length: 30 }, (_, i) => { const r = Math.floor(i / 10), c = i % 10; const x = 250 + c * 160 + r * 20, y = 520 + r * 130; return <g key={i}>
      <rect x={x - 50} y={y} width={100} height={50} fill="#C98A3E" {...st} />
      {i < left ? <g><circle cx={x} cy={y - 34} r={24} fill="#E9B88A" {...st} /><circle cx={x - 8} cy={y - 36} r={3} fill={INK} /><circle cx={x + 8} cy={y - 36} r={3} fill={INK} /></g> : null}</g>; })}
  </SVG><Floor top={900} /></>; },
  dig: (p, f) => <>{sky("#E8B87A", "#C88A5A")}<SVG>
    <path d="M 0 500 L 1920 480 L 1920 1080 L 0 1080 Z" fill="#9A6A3E" {...st} />
    <path d="M 560 560 L 1360 560 L 1300 900 L 620 900 Z" fill="#5A3E26" {...st} />{[760, 960, 1160].map((x) => <line key={x} x1={x} y1={556} x2={x} y2={904} stroke="#F3E2BF" strokeWidth={3} />)}<line x1={560} y1={730} x2={1360} y2={730} stroke="#F3E2BF" strokeWidth={3} />
    <g opacity={cl(p * 2)}><rect x={880} y={800} width={160} height={40} rx={20} fill="#F2EADA" {...st} /><circle cx={880} cy={820} r={24} fill="#F2EADA" {...st} /></g>
    <g transform="translate(1600 500)"><rect x={-110} y={-50} width={220} height={80} fill="#F7EBD3" {...st} /><T x={0} y={8} s={34}>JAMESTOWN</T></g>
  </SVG><Floor top={940} /></>,
  lab: (p, f) => <>{sky("#E8ECEE", "#C8D0D4")}<SVG>
    <rect x={0} y={600} width={1920} height={480} fill="#8E9AA0" /><rect x={300} y={560} width={1320} height={40} fill="#5A6A70" {...st} />
    <g transform="translate(960 520)"><rect x={-60} y={10} width={120} height={30} rx={15} fill="#F2EADA" {...st} /></g>
    <g transform={`translate(${960 + Math.sin(f / 15) * 40} 470)`}><circle r={90} fill="rgba(200,230,255,0.35)" stroke={INK} strokeWidth={10} /><rect x={60} y={60} width={24} height={150} rx={10} fill="#5A3A26" {...st} transform="rotate(-45 60 60)" /></g>
    {[1400, 1520].map((x, i) => <g key={x}><rect x={x - 30} y={420} width={60} height={140} rx={10} fill={["#9CC6DA", "#C9E0A0"][i]} opacity={0.8} {...st} /></g>)}
  </SVG><Floor top={800} /></>,
  portrait: (p, f) => <>{sky("#3A2A30", "#1E1418")}<SVG>
    <g transform="translate(960 470)"><rect x={-260} y={-330} width={520} height={660} fill="#C9A06A" stroke={ART.brass} strokeWidth={26} />
      <rect x={-220} y={-290} width={440} height={580} fill="#3A3A48" />
      <ellipse cy={-60} rx={110} ry={140} fill="#5A5A6A" opacity={0.9} /><path d="M -170 290 Q -160 80 0 70 Q 160 80 170 290 Z" fill="#5A5A6A" opacity={0.9} />
      <circle cy={-60} r={200} fill="rgba(253,194,101,0.12)" /></g>
    <g transform="translate(960 880)"><rect x={-130} y={-36} width={260} height={64} fill="#E9C48A" {...st} /><T x={0} y={12} s={40} f={serif}>JANE</T></g>
  </SVG><Lantern x="50%" y="25%" strength={1} /></>,
  book_close: (p, f) => { const shut = cl((p - 0.35) / 0.4); return <>{sky("#1E120C", "#0E0806")}<AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <div style={{ position: "relative", width: 1200, height: 700, perspective: 2000 }}>
      <div style={{ position: "absolute", left: 600, top: 0, width: 600, height: 700, background: "#6A1C12", border: `6px solid ${INK}`, borderRadius: "0 14px 14px 0" }} />
      <div style={{ position: "absolute", left: 600, top: 0, width: 600, height: 700, transformOrigin: "0 50%", transform: `rotateY(${-180 + shut * 180}deg)`, background: shut > 0.5 ? "#7A2414" : "#F2E6CE", border: `6px solid ${INK}`, borderRadius: "0 14px 14px 0", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${60 + shut * 40}px rgba(253,194,101,${0.2 + shut * 0.3})` }}>
        {shut > 0.5 ? <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 80, color: ART.glow, letterSpacing: 6, textAlign: "center", lineHeight: 1.1, textShadow: "0 0 20px rgba(253,194,101,0.7)" }}>PAST<br />PAGES</div> : null}
      </div>
      {shut < 0.5 ? <div style={{ position: "absolute", left: 0, top: 0, width: 600, height: 700, background: "#F2E6CE", border: `6px solid ${INK}`, borderRadius: "14px 0 0 14px" }} /> : null}
    </div></AbsoluteFill></>; },
};

const Hedgehog: React.FC = () => <g>
  <path d="M -90 30 Q -100 -70 0 -80 Q 80 -80 100 0 L 120 20 Q 90 40 60 30 Z" fill="#6A4A30" {...st} />
  {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${-80 + i * 18} ${-50 - Math.sin(i / 2) * 20} l ${-10} -30 l 20 10`} fill="#4A3020" />)}
  <path d="M 70 0 Q 110 0 126 20 Q 100 36 70 30 Z" fill="#E9C48A" {...st} /><circle cx={126} cy={20} r={8} fill={INK} /><circle cx={96} cy={10} r={5} fill={INK} /></g>;
