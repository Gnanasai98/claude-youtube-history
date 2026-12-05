// Thumbnail stills drawn from the episode's own cast (SheetRig) and props (World PropArt).
// One composition, prop `c` picks the concept from the episode's thumbnail_brief.md.
import React from "react";
import { AbsoluteFill } from "remotion";
import { SheetRig, SLook, SPose } from "./SheetRig";
import { CAST } from "./sheetCast";
import { PropArt } from "./World";
import { WaxSeal, Vignette, Grain, Lantern } from "./kit";
import { serif } from "../PastPages/theme";

const INK = "#2A140A";
type Fig = { look: SLook; pose: Partial<SPose>; x: number; feet: number; h: number; flip?: boolean; rot?: number };
const Figure: React.FC<Fig> = ({ look, pose, x, feet, h, flip, rot = 0 }) => {
  const w = (h * 600) / 1230;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: feet - h, width: w, height: h, transformOrigin: "50% 100%", transform: `rotate(${rot}deg)`,
      filter: "drop-shadow(0 0 18px rgba(253,194,101,0.35)) drop-shadow(8px 10px 0 rgba(10,4,2,0.45))" }}>
      <SheetRig look={look} pose={{ t: 0, blink: 0, ...pose }} height={h} flip={flip} />
    </div>
  );
};
const Prop: React.FC<{ kind: string; x: number; bottom: number; s: number; rot?: number; style?: React.CSSProperties }> = ({ kind, x, bottom, s, rot = 0, style }) => {
  const p = PropArt[kind](s, 0);
  return <div style={{ position: "absolute", left: x - p.w / 2, top: bottom - p.h, width: p.w, height: p.h, transform: `rotate(${rot}deg)`, ...style }}>{p.el}</div>;
};
const Title: React.FC<{ lines: string[]; x: number; y: number; size: number; align?: "left" | "center" }> = ({ lines, x, y, size, align = "left" }) => (
  <div style={{ position: "absolute", left: align === "center" ? 0 : x, right: align === "center" ? 0 : undefined, top: y, textAlign: align,
    fontFamily: serif, fontWeight: 900, fontSize: size, lineHeight: 1.02, color: "#FFF3DF", WebkitTextStroke: `${Math.round(size / 9)}px ${INK}`, paintOrder: "stroke fill",
    textShadow: `0 10px 0 ${INK}, 0 0 40px rgba(253,194,101,0.55)`, letterSpacing: 2 }}>
    {lines.map((l, i) => <div key={i} style={{ color: i === lines.length - 1 && lines.length > 1 ? "#FDC265" : "#FFF3DF" }}>{l}</div>)}
  </div>
);
const Bricks: React.FC<{ color: string }> = ({ color }) => (
  <AbsoluteFill style={{ opacity: 0.22 }}>
    <svg width="1920" height="1080">{Array.from({ length: 14 }, (_, r) => Array.from({ length: 12 }, (_, c) => (
      <rect key={`${r}-${c}`} x={c * 180 - (r % 2) * 90} y={r * 80} width={172} height={72} rx={8} fill="none" stroke={color} strokeWidth={5} />)))}</svg>
  </AbsoluteFill>
);
const Tears: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={10} height={10}>
    {[0, 1].map((i) => <path key={i} d={`M ${i * 46} ${i * 20} q -14 26 0 34 q 14 -8 0 -34 Z`} fill="#9FD8FF" stroke={INK} strokeWidth={4} />)}
  </svg>
);

const C1: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 66% 30%, #5A3A22 0%, #2A211C 38%, #0F0D0F 85%)" }}>
    <Bricks color="#7A5A40" />
    <Lantern x="74%" y="18%" strength={1.6} />
    {/* hanging lantern */}
    <div style={{ position: "absolute", left: 1442, top: 0, width: 6, height: 120, background: "#2A2420" }} />
    <Prop kind="lantern" x={1445} bottom={260} s={1.9} />
    {/* Anne, sitting bolt upright behind the table, facing the surgeon */}
    <Figure look={{ ...CAST.anne, hat: "none", hairStyle: "long", hair: "#5A2E19", coat: "#E8DCC4", coatDark: "#CFC0A4", dress: "#E8DCC4", apron: undefined }}
      pose={{ expr: "shocked", armF: 70, elbowF: 30, armB: 40, talk: 1, turn: 0.3 }} x={1330} feet={1420} h={1250} flip />
    {/* the dissection table and shroud over her lap */}
    <Prop kind="table" x={1290} bottom={1130} s={1.35} />
    <svg style={{ position: "absolute", left: 900, top: 850, overflow: "visible" }} width={10} height={10}>
      <path d="M 0 60 Q 200 0 420 30 Q 620 10 780 70 L 800 200 Q 600 170 400 210 Q 200 180 -10 210 Z" fill="#F2EADA" stroke={INK} strokeWidth={7} />
      <path d="M 120 70 Q 140 140 110 200 M 380 50 Q 400 130 370 205 M 620 50 Q 640 130 620 190" stroke="#CFC0A4" strokeWidth={8} fill="none" />
    </svg>
    {/* the surgeon leaping back */}
    <Figure look={{ ...CAST.petty, hat: "none", hairStyle: "periwig", hair: "#E6E0D4" }}
      pose={{ expr: "shocked", armF: 150, elbowF: -20, armB: 120, elbowB: -10, talk: 1, turn: 0.4, tilt: -6 }} x={560} feet={1360} h={1050} rot={-11} />
    {/* scalpel flying */}
    <svg style={{ position: "absolute", left: 800, top: 470, overflow: "visible", transform: "rotate(-35deg)" }} width={10} height={10}>
      <rect x={0} y={0} width={110} height={18} rx={6} fill="#6A4028" stroke={INK} strokeWidth={5} />
      <path d="M 110 0 L 190 4 Q 205 12 110 18 Z" fill="#DCE4EA" stroke={INK} strokeWidth={5} />
      <path d="M -40 -20 l -30 -10 M -40 10 l -36 0 M -40 38 l -30 10" stroke="#FFF3DF" strokeWidth={6} strokeLinecap="round" />
    </svg>
    <Title lines={["SHE'S", "BREATHING?!"]} x={60} y={30} size={150} />
    <WaxSeal text="1650" at={-30} x={170} y={930} size={250} />
    <Vignette k={0.7} />
    <Grain />
  </AbsoluteFill>
);

const C2: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #22344A 0%, #4E6378 45%, #D98A55 78%, #6A4A30 78.2%, #3E2A1C 100%)" }}>
    <Lantern x="50%" y="70%" strength={1.2} />
    {/* gallows far behind, soft */}
    <div style={{ filter: "blur(6px) brightness(0.3)", opacity: 0.85 }}><Prop kind="gallows" x={960} bottom={850} s={0.75} /></div>
    {/* the tug rope */}
    <div style={{ position: "absolute", left: 330, top: 640, width: 1260, height: 22, background: "#B8894E", border: `4px solid ${INK}`, borderRadius: 11, transform: "rotate(-1deg)" }} />
    {/* sheeted body (feet only), held in the middle */}
    <svg style={{ position: "absolute", left: 640, top: 560, overflow: "visible" }} width={10} height={10}>
      <path d="M 0 60 Q -20 110 10 160 L 600 170 Q 640 110 610 50 Q 300 20 0 60 Z" fill="#F2EADA" stroke={INK} strokeWidth={8} />
      {[110, 230, 360, 480].map((x) => <path key={x} d={`M ${x} 50 Q ${x + 18} 110 ${x} 168`} stroke="#B8894E" strokeWidth={14} fill="none" />)}
      <ellipse cx={-8} cy={92} rx={26} ry={34} fill="#C9A27A" stroke={INK} strokeWidth={6} />
      <ellipse cx={-2} cy={140} rx={24} ry={30} fill="#C9A27A" stroke={INK} strokeWidth={6} />
    </svg>
    <Figure look={CAST.surgeonsman} pose={{ expr: "angry", armF: 85, elbowF: 10, armB: 80, elbowB: 10, talk: 0.6, turn: 0.3 }} x={330} feet={1300} h={1080} rot={-14} />
    <Figure look={CAST.mother} pose={{ expr: "angry", armF: 85, elbowF: 10, armB: 80, talk: 1, turn: 0.3 }} x={1600} feet={1300} h={1050} flip rot={13} />
    <Tears x={1700} y={615} />
    <Title lines={["WHO GETS HIM?"]} x={0} y={30} size={150} align="center" />
    <WaxSeal text="1752" at={-30} x={960} y={930} size={240} />
    <Vignette k={0.65} />
    <Grain />
  </AbsoluteFill>
);

const C3: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 40% 35%, #2A3458 0%, #1A2751 30%, #13192B 70%, #0A0C18 100%)" }}>
    <Bricks color="#3A4670" />
    <Lantern x="38%" y="22%" strength={1.5} />
    <div style={{ position: "absolute", left: 727, top: 0, width: 6, height: 120, background: "#2A2420" }} />
    <Prop kind="lantern" x={730} bottom={260} s={1.8} />
    <Figure look={CAST.burke} pose={{ expr: "scheming", armF: 60, elbowF: 40, turn: 0.6, talk: 0.2 }} x={430} feet={1380} h={1120} />
    <Figure look={CAST.hare} pose={{ expr: "scheming", armF: 50, elbowF: 50, turn: 0.6, talk: 0.3 }} x={880} feet={1400} h={1060} />
    <Prop kind="sack" x={690} bottom={1080} s={2.1} rot={-4} />
    {/* the anatomist's table edge and coins */}
    <svg style={{ position: "absolute", left: 1150, top: 860, overflow: "visible" }} width={10} height={10}>
      <rect x={0} y={0} width={800} height={60} fill="#8E5733" stroke={INK} strokeWidth={7} />
      <rect x={0} y={60} width={800} height={200} fill="#5A3420" stroke={INK} strokeWidth={7} />
      {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={`a${i}`} cx={260} cy={-10 - i * 16} rx={56} ry={18} fill="#FDC265" stroke={INK} strokeWidth={5} />)}
      {[0, 1, 2, 3].map((i) => <ellipse key={`b${i}`} cx={380} cy={-10 - i * 16} rx={56} ry={18} fill="#E9A85A" stroke={INK} strokeWidth={5} />)}
      <ellipse cx={170} cy={-6} rx={56} ry={18} fill="#FDC265" stroke={INK} strokeWidth={5} />
      {/* Knox's hand with a coin */}
      <path d="M 700 -150 Q 560 -150 520 -110 L 470 -100 Q 450 -80 480 -72 L 540 -76 Q 560 -40 620 -40 L 700 -40" fill="#FDB46F" stroke={INK} strokeWidth={7} />
      <rect x={690} y={-170} width={140} height={150} fill="#5A2E5A" stroke={INK} strokeWidth={7} />
      <rect x={680} y={-160} width={30} height={130} fill="#F2EADA" stroke={INK} strokeWidth={5} />
      <ellipse cx={470} cy={-112} rx={40} ry={16} fill="#FDC265" stroke={INK} strokeWidth={5} transform="rotate(-20 470 -112)" />
    </svg>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, background: "radial-gradient(circle at 76% 78%, rgba(253,194,101,0.35) 0%, rgba(0,0,0,0) 22%)", mixBlendMode: "screen" }} />
    <WaxSeal text="£10" sub="A BODY" at={-30} x={1560} y={360} size={440} rot={-10} />
    <Vignette k={0.7} />
    <Grain />
  </AbsoluteFill>
);


const RedFig: React.FC<Fig & { glow: string }> = ({ glow, ...f }) => {
  const w = (f.h * 600) / 1230;
  return (
    <div style={{ position: "absolute", left: f.x - w / 2, top: f.feet - f.h, width: w, height: f.h, transformOrigin: "50% 100%", transform: `rotate(${f.rot ?? 0}deg)`,
      filter: `drop-shadow(-6px 0 0 ${glow}) drop-shadow(0 0 30px ${glow}) brightness(0.92)` }}>
      <SheetRig look={f.look} pose={{ t: 0, blink: 0, ...f.pose }} height={f.h} flip={f.flip} />
    </div>
  );
};
const C4: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 17% 24%, #7A1410 0%, #3A0A08 24%, #12060A 55%, #050305 100%)" }}>
    {/* blood moon */}
    <div style={{ position: "absolute", left: 90, top: 50, width: 400, height: 400, borderRadius: "50%",
      background: "radial-gradient(circle at 40% 38%, #FF5A3C 0%, #C21E14 45%, #6E0A08 100%)", boxShadow: "0 0 120px 40px rgba(220,40,20,0.45)" }} />
    {[[150, 170, 60], [330, 300, 44], [240, 360, 30]].map(([x, y, r], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: "50%", background: "rgba(90,8,6,0.45)" }} />)}
    {/* storm cloud bands */}
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1920} height={1080}>
      <path d="M -50 300 Q 200 240 420 300 Q 600 250 820 310 L 820 360 Q 500 330 -50 380 Z" fill="#12060A" opacity={0.85} />
      <path d="M -50 120 Q 260 80 520 140 L 520 170 Q 260 130 -50 170 Z" fill="#12060A" opacity={0.7} />
    </svg>
    {/* gallows silhouette with empty noose */}
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1920} height={1080}>
      <g fill="#050305">
        <rect x={250} y={150} width={46} height={930} /><rect x={150} y={150} width={420} height={40} />
        <path d="M 296 260 L 400 190 L 412 204 L 306 280 Z" />
        <rect x={0} y={960} width={760} height={120} /><path d="M 120 960 L 200 860 L 220 870 L 150 960 Z" />
      </g>
      <line x1={520} y1={190} x2={520} y2={330} stroke="#C9A06A" strokeWidth={9} />
      <ellipse cx={520} cy={372} rx={30} ry={44} fill="none" stroke="#C9A06A" strokeWidth={9} />
      {[0, 1, 2].map((i) => <rect key={i} x={506} y={318 + i * 12} width={28} height={10} rx={4} fill="#A07A4A" />)}
    </svg>
    {/* the surgeon behind the table, lit by his lantern */}
    <RedFig glow="rgba(230,40,25,0.85)" look={{ ...CAST.hangman, hat: "tophat", hatColor: "#141014", coat: "#22181C", coatDark: "#140C10", hold: "lantern", stubble: true }}
      pose={{ expr: "scheming", armF: 140, elbowF: 30, armB: 10, turn: -0.3, talk: 0 }} x={1440} feet={1460} h={1480} flip />
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1920} height={1080}>
      <path d="M 1300 588 Q 1365 660 1440 580 Q 1368 622 1300 588 Z" fill="#5A1A10" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 1318 598 Q 1368 628 1424 594" stroke="#FFF3DF" strokeWidth={7} fill="none" strokeLinecap="round" />
    </svg>
    <div style={{ position: "absolute", left: 1250, top: 60, width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,170,70,0.35) 0%, rgba(0,0,0,0) 65%)", mixBlendMode: "screen" }} />
    {/* dissection table with a body under a sheet */}
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1920} height={1080}>
      <rect x={880} y={880} width={1100} height={50} fill="#5A3420" stroke={INK} strokeWidth={7} /><rect x={900} y={930} width={1060} height={160} fill="#2A160C" stroke={INK} strokeWidth={6} />
      <rect x={930} y={930} width={40} height={160} fill="#3A2214" stroke={INK} strokeWidth={6} /><rect x={1840} y={930} width={40} height={160} fill="#3A2214" stroke={INK} strokeWidth={6} />
      <path d="M 870 885 Q 880 800 960 790 Q 990 730 1060 760 Q 1120 790 1200 770 Q 1400 740 1600 770 Q 1700 720 1760 780 Q 1800 800 1810 860 L 1810 905 Q 1500 930 870 910 Z" fill="#E8DCC4" stroke={INK} strokeWidth={8} />
      {[1100, 1300, 1500, 1700].map((x) => <path key={x} d={`M ${x} 790 Q ${x + 20} 850 ${x} 905`} stroke="#B8A888" strokeWidth={7} fill="none" />)}
      {/* pale hand hanging off the table edge */}
      <g transform="translate(975 900)">
        <rect x={-26} y={0} width={52} height={70} fill="#D8D0BC" stroke={INK} strokeWidth={6} />
        <ellipse cx={0} cy={95} rx={40} ry={38} fill="#D8D0BC" stroke={INK} strokeWidth={6} />
        {[-27, -9, 9, 27].map((x, i) => <rect key={i} x={x - 8} y={110} width={16} height={i === 1 || i === 2 ? 62 : 50} rx={8} fill="#D8D0BC" stroke={INK} strokeWidth={5} />)}
        <path d="M -34 0 L 34 0 L 30 30 L -30 30 Z" fill="#E8DCC4" stroke={INK} strokeWidth={6} />
      </g>
    </svg>
    <div style={{ position: "absolute", left: 1870, top: 765, width: 34, height: 110 }}>
      <div style={{ position: "absolute", left: 0, top: 40, width: 34, height: 80, background: "#F2EADA", border: `4px solid ${INK}`, borderRadius: 6 }} />
      <div style={{ position: "absolute", left: 6, top: 0, width: 22, height: 40, borderRadius: "50% 50% 40% 40%", background: "#FFD07A", boxShadow: "0 0 50px 24px rgba(255,170,70,0.6)" }} />
    </div>
    {/* title */}
    <div style={{ position: "absolute", left: 50, top: 520, fontFamily: serif, fontWeight: 900, lineHeight: 0.95, textAlign: "center", transform: "rotate(-3deg)" }}>
      <div style={{ fontSize: 120, color: "#FFF3DF", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", textShadow: `0 10px 0 #000, 0 0 30px rgba(0,0,0,0.9)` }}>AFTER THE</div>
      <div style={{ fontSize: 250, color: "#E0261A", WebkitTextStroke: `20px #120404`, paintOrder: "stroke fill", textShadow: `0 14px 0 #000, 0 0 60px rgba(255,40,20,0.6)` }}>ROPE</div>
    </div>
    <Vignette k={0.85} />
    <Grain />
  </AbsoluteFill>
);


// Concept 5: hand-drawn, shaded cartoon (not the flat house rig): sinister surgeon lit from below.
const C5: React.FC = () => (
  <AbsoluteFill style={{ background: "#07040A" }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <radialGradient id="sky" cx="0.2" cy="0.25" r="0.9"><stop offset="0" stopColor="#5E0E10" /><stop offset="0.35" stopColor="#2A0810" /><stop offset="1" stopColor="#06040A" /></radialGradient>
        <radialGradient id="moon" cx="0.38" cy="0.35" r="0.7"><stop offset="0" stopColor="#FF7A50" /><stop offset="0.5" stopColor="#D0281A" /><stop offset="1" stopColor="#6A0A08" /></radialGradient>
        <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FF3A20" stopOpacity="0.55" /><stop offset="1" stopColor="#FF3A20" stopOpacity="0" /></radialGradient>
        <linearGradient id="face" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFD08A" /><stop offset="0.45" stopColor="#E89A60" /><stop offset="1" stopColor="#5A2A1A" /></linearGradient>
        <radialGradient id="faceSide" cx="0.25" cy="0.75" r="0.8"><stop offset="0" stopColor="#FFE2A8" stopOpacity="0.9" /><stop offset="0.6" stopColor="#FFB060" stopOpacity="0" /></radialGradient>
        <linearGradient id="hat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3A2A30" /><stop offset="0.25" stopColor="#120C10" /><stop offset="1" stopColor="#060406" /></linearGradient>
        <linearGradient id="coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2A1C20" /><stop offset="1" stopColor="#08050A" /></linearGradient>
        <linearGradient id="sheet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4E6CC" /><stop offset="0.6" stopColor="#C9B494" /><stop offset="1" stopColor="#6E5A44" /></linearGradient>
        <linearGradient id="hand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B8B4A4" /><stop offset="1" stopColor="#8A8C84" /></linearGradient>
        <radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE9A0" stopOpacity="1" /><stop offset="0.25" stopColor="#FFB040" stopOpacity="0.6" /><stop offset="1" stopColor="#FF8020" stopOpacity="0" /></radialGradient>
        <linearGradient id="txtW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E8D6B8" /></linearGradient>
        <linearGradient id="txtR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF4A30" /><stop offset="0.55" stopColor="#D01A10" /><stop offset="1" stopColor="#7A0806" /></linearGradient>
        <filter id="blur20"><feGaussianBlur stdDeviation="20" /></filter>
        <filter id="blur6"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect width={1920} height={1080} fill="url(#sky)" />
      {/* moon */}
      <g transform="translate(560 60)"><circle cx={330} cy={260} r={330} fill="url(#moonGlow)" />
      <circle cx={330} cy={260} r={190} fill="url(#moon)" />
      {[[270, 200, 34], [390, 300, 26], [300, 330, 18], [420, 190, 14]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#8A1410" opacity={0.45} />)}
      {/* clouds crossing the moon */}
      <g fill="#0C060C" opacity={0.92}>
        <path d="M -40 300 Q 80 250 200 290 Q 300 240 420 285 Q 540 250 700 300 L 700 340 Q 360 320 -40 350 Z" />
        <path d="M 120 120 Q 240 90 360 120 Q 460 95 560 130 L 560 150 Q 340 135 120 150 Z" opacity={0.7} />
      </g></g>
      {/* distant hill, gallows and crowd silhouettes */}
      <path d="M -20 820 Q 300 700 700 760 Q 1000 800 1200 740 L 1200 1080 L -20 1080 Z" fill="#0A060A" />
      <g transform="translate(440 -110)"><g fill="#050305">
        <rect x={380} y={430} width={22} height={360} /><rect x={330} y={430} width={250} height={20} />
        <path d="M 402 500 L 460 450 L 468 458 L 410 512 Z" />
      </g>
      <line x1={548} y1={450} x2={548} y2={530} stroke="#B08A58" strokeWidth={5} />
      <ellipse cx={548} cy={554} rx={16} ry={24} fill="none" stroke="#B08A58" strokeWidth={5} /><rect x={380} y={790} width={22} height={120} fill="#050305" /><rect x={280} y={890} width={360} height={30} fill="#050305" /></g>
      <g fill="#050305">{Array.from({ length: 14 }, (_, i) => <g key={i} transform={`translate(${200 + i * 52 + (i % 3) * 6} ${790 - (i % 2) * 8})`}><circle cx={0} cy={-34} r={13} /><path d="M -16 -20 Q 0 -26 16 -20 L 18 30 L -18 30 Z" /></g>)}</g>
      {/* fog */}
      <ellipse cx={500} cy={820} rx={700} ry={70} fill="#3A1A22" opacity={0.5} filter="url(#blur20)" />
      <ellipse cx={1300} cy={900} rx={800} ry={90} fill="#2A1A20" opacity={0.6} filter="url(#blur20)" />

      {/* lantern light pool */}
      <circle cx={1150} cy={560} r={520} fill="url(#lamp)" opacity={0.55} />

      {/* surgeon: coat and shoulders */}
      <path d="M 1180 1080 Q 1190 820 1350 760 L 1500 740 L 1650 760 Q 1840 820 1860 1080 Z" fill="url(#coat)" stroke="#000" strokeWidth={6} />
      <path d="M 1430 760 L 1500 900 L 1570 760 Z" fill="#E8DCC4" stroke="#1A0E0A" strokeWidth={5} />
      <path d="M 1460 770 Q 1500 830 1540 770 L 1525 800 Q 1500 850 1475 800 Z" fill="#F7EEDC" stroke="#1A0E0A" strokeWidth={4} />
      <path d="M 1350 760 L 1430 760 L 1470 960 Z M 1650 760 L 1570 760 L 1530 960 Z" fill="#160C10" />
      {/* head: long sinister face */}
      <g>
        <path d="M 1360 420 Q 1350 300 1500 290 Q 1650 300 1640 430 Q 1645 560 1600 660 Q 1560 750 1500 760 Q 1430 750 1395 660 Q 1360 560 1360 420 Z" fill="url(#face)" stroke="#1A0A06" strokeWidth={7} />
        <path d="M 1360 420 Q 1350 300 1500 290 Q 1650 300 1640 430 Q 1645 560 1600 660 Q 1560 750 1500 760 Q 1430 750 1395 660 Q 1360 560 1360 420 Z" fill="url(#faceSide)" />
        {/* ear */}
        <path d="M 1640 470 Q 1690 470 1680 530 Q 1670 575 1630 565" fill="#B06A40" stroke="#1A0A06" strokeWidth={6} />
        {/* sideburn hair */}
        <path d="M 1365 380 Q 1350 470 1380 540 L 1395 470 Q 1390 420 1400 380 Z M 1635 380 Q 1652 470 1622 540 L 1606 470 Q 1612 420 1600 380 Z" fill="#2A140C" />
        {/* eye sockets (shadow) */}
        <ellipse cx={1445} cy={470} rx={58} ry={40} fill="#3A160C" opacity={0.4} />
        <ellipse cx={1565} cy={470} rx={58} ry={40} fill="#3A160C" opacity={0.4} />
        {/* glowing eyes */}
        <ellipse cx={1450} cy={478} rx={30} ry={18} fill="#FFF2C8" stroke="#1A0A06" strokeWidth={5} />
        <ellipse cx={1560} cy={478} rx={30} ry={18} fill="#FFF2C8" stroke="#1A0A06" strokeWidth={5} />
        <circle cx={1440} cy={480} r={10} fill="#1A0A06" /><circle cx={1550} cy={480} r={10} fill="#1A0A06" />
        <circle cx={1437} cy={476} r={3} fill="#FFFFFF" /><circle cx={1547} cy={476} r={3} fill="#FFFFFF" />
        {/* heavy lids */}
        <path d="M 1416 470 Q 1450 452 1484 466 L 1484 458 Q 1450 440 1414 460 Z" fill="#7A3A20" stroke="#1A0A06" strokeWidth={4} />
        <path d="M 1526 466 Q 1560 452 1594 470 L 1596 460 Q 1560 440 1526 458 Z" fill="#7A3A20" stroke="#1A0A06" strokeWidth={4} />
        {/* angled brows */}
        <path d="M 1395 420 Q 1440 420 1488 448" stroke="#1A0A06" strokeWidth={16} strokeLinecap="round" fill="none" />
        <path d="M 1615 420 Q 1570 420 1522 448" stroke="#1A0A06" strokeWidth={16} strokeLinecap="round" fill="none" />
        {/* hooked nose, lit from below */}
        <path d="M 1500 480 Q 1480 560 1455 590 Q 1480 612 1510 600 Q 1530 590 1520 560 Z" fill="#F2B070" stroke="#1A0A06" strokeWidth={6} strokeLinejoin="round" />
        <path d="M 1470 600 Q 1490 606 1505 598" stroke="#7A3A20" strokeWidth={5} fill="none" />
        {/* wicked grin */}
        <path d="M 1405 625 Q 1500 720 1605 618 Q 1590 650 1500 690 Q 1420 655 1405 625 Z" fill="#3A0A08" stroke="#1A0A06" strokeWidth={6} strokeLinejoin="round" />
        <path d="M 1420 636 Q 1500 690 1592 630 L 1585 650 Q 1500 696 1425 652 Z" fill="#FFF2D8" />
        {[1450, 1475, 1500, 1525, 1550].map((x) => <line key={x} x1={x} y1={652 + Math.abs(x - 1500) * -0.25 + 12} x2={x} y2={672 - Math.abs(x - 1500) * 0.3} stroke="#B8A080" strokeWidth={3} />)}
        <path d="M 1398 618 Q 1405 625 1410 640 M 1612 612 Q 1605 620 1600 636" stroke="#1A0A06" strokeWidth={6} strokeLinecap="round" fill="none" />
        {/* cheekbone shadows */}
        <path d="M 1380 560 Q 1400 610 1430 640" stroke="#7A3A20" strokeWidth={8} fill="none" opacity={0.5} />
        <path d="M 1620 560 Q 1600 610 1572 640" stroke="#7A3A20" strokeWidth={8} fill="none" opacity={0.5} />
      </g>
      {/* top hat */}
      <path d="M 1300 380 Q 1500 330 1700 380 Q 1720 405 1690 410 Q 1500 370 1310 410 Q 1280 405 1300 380 Z" fill="url(#hat)" stroke="#000" strokeWidth={6} />
      <path d="M 1380 380 L 1395 90 Q 1500 70 1610 90 L 1622 380 Q 1500 360 1380 380 Z" fill="url(#hat)" stroke="#000" strokeWidth={6} />
      <path d="M 1386 330 Q 1500 312 1618 330 L 1620 372 Q 1500 352 1382 372 Z" fill="#5A0A0A" stroke="#000" strokeWidth={4} />
      <path d="M 1410 110 L 1402 320" stroke="#6A5A60" strokeWidth={10} strokeLinecap="round" opacity={0.6} />
      {/* raised hand and lantern */}
      <path d="M 1300 1080 Q 1250 860 1185 720 L 1260 690 Q 1330 840 1390 1080 Z" fill="url(#coat)" stroke="#000" strokeWidth={6} />
      <ellipse cx={1215} cy={690} rx={48} ry={40} fill="#E8A066" stroke="#1A0A06" strokeWidth={6} />
      <path d="M 1185 670 Q 1215 640 1245 670" stroke="#1A0A06" strokeWidth={6} fill="none" />
      <line x1={1205} y1={655} x2={1185} y2={600} stroke="#2A2020" strokeWidth={7} />
      <g transform="translate(1180 560)">
        <circle cx={0} cy={0} r={220} fill="url(#lamp)" />
        <path d="M -48 -60 L 48 -60 L 38 -80 L -38 -80 Z" fill="#2A2020" stroke="#000" strokeWidth={5} />
        <path d="M -20 -80 Q 0 -110 20 -80" stroke="#2A2020" strokeWidth={7} fill="none" />
        <rect x={-44} y={-60} width={88} height={110} rx={10} fill="#FFD27A" stroke="#2A2020" strokeWidth={7} />
        <line x1={-15} y1={-60} x2={-15} y2={50} stroke="#2A2020" strokeWidth={5} /><line x1={15} y1={-60} x2={15} y2={50} stroke="#2A2020" strokeWidth={5} />
        <path d="M 0 30 Q -14 0 0 -30 Q 14 0 0 30 Z" fill="#FFFFFF" />
        <path d="M -52 50 L 52 50 L 42 70 L -42 70 Z" fill="#2A2020" stroke="#000" strokeWidth={5} />
      </g>
      {/* dissection table and sheeted body in the foreground */}
      <rect x={760} y={905} width={1200} height={40} fill="#4A2A18" stroke="#000" strokeWidth={6} />
      <rect x={760} y={945} width={1200} height={140} fill="#1E120C" />
      <path d="M 740 915 Q 760 830 860 820 Q 900 760 990 790 Q 1060 815 1150 800 Q 1400 770 1600 800 Q 1700 750 1790 805 Q 1900 820 1960 860 L 1960 925 Q 1350 960 740 935 Z" fill="url(#sheet)" stroke="#120806" strokeWidth={7} />
      {[[930, 820], [1150, 806], [1400, 790], [1640, 800], [1820, 820]].map(([x, y], i) => <path key={i} d={`M ${x} ${y + 6} Q ${x + 30} ${y + 60} ${x - 6} ${y + 116}`} stroke="#8A7458" strokeWidth={8} fill="none" opacity={0.7} />)}
      <path d="M 860 822 Q 900 790 960 800" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.6} />
      {/* the dangling pale hand */}
      <g transform="translate(860 925) rotate(6)">
        <path d="M -34 0 L 34 0 L 30 34 L -30 34 Z" fill="#DCCCAC" stroke="#120806" strokeWidth={6} />
        <path d="M -24 30 L 24 30 L 26 90 Q 0 104 -26 90 Z" fill="url(#hand)" stroke="#120806" strokeWidth={6} />
        {[-20, -7, 7, 20].map((x, i) => <path key={i} d={`M ${x} 92 L ${x + (i - 1.5) * 2} ${150 + (i === 1 || i === 2 ? 14 : 0)}`} stroke="#120806" strokeWidth={17} strokeLinecap="round" />)}
        {[-20, -7, 7, 20].map((x, i) => <path key={`f${i}`} d={`M ${x} 92 L ${x + (i - 1.5) * 2} ${150 + (i === 1 || i === 2 ? 14 : 0)}`} stroke="#A8A898" strokeWidth={10} strokeLinecap="round" />)}
        <path d="M -26 60 Q -44 80 -38 104" stroke="#120806" strokeWidth={17} strokeLinecap="round" fill="none" />
        <path d="M -26 60 Q -44 80 -38 104" stroke="#A8A898" strokeWidth={10} strokeLinecap="round" fill="none" />
      </g>
      {/* title with extrusion */}
      <g fontFamily={serif} fontWeight={900} transform="rotate(-4 520 300)">
        {[10, 8, 6, 4, 2].map((d) => <text key={`a${d}`} x={60 + d} y={190 + d} fontSize={130} fill="#000">AFTER THE</text>)}
        <text x={60} y={190} fontSize={130} fill="url(#txtW)" stroke="#120806" strokeWidth={8} style={{ paintOrder: "stroke" }}>AFTER THE</text>
        {[16, 13, 10, 7, 4].map((d) => <text key={`b${d}`} x={40 + d} y={420 + d} fontSize={270} fill="#2A0404">ROPE</text>)}
        <text x={40} y={420} fontSize={270} fill="url(#txtR)" stroke="#120404" strokeWidth={12} style={{ paintOrder: "stroke" }}>ROPE</text>
      </g>
    </svg>
    <Vignette k={0.8} />
    <Grain />
  </AbsoluteFill>
);

export const Thumbnail: React.FC<{ c: number }> = ({ c }) => (c === 5 ? <C5 /> : c === 4 ? <C4 /> : c === 2 ? <C2 /> : c === 3 ? <C3 /> : <C1 />);
