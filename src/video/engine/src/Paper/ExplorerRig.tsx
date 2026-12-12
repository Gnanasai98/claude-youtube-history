// Explorer variant (optional style, the house character sheet is unchanged): the same explorer
// (brown duster, waistcoat, wide-brim hat, stubble, lantern) redrawn in a graphic protagonist language:
// a large circular head, small torso, thin articulated limbs with round joints, heavy consistent outline,
// big expressive eyes and brows, simple flat clothing shapes, and accessories that tell the story
// (neckerchief, satchel, measuring-tape case on the belt). Same viewBox and pose type as SheetRig,
// so it drops into the same card pipeline.
import React from "react";
import { SExpr, SLook, SPose } from "./SheetRig";

const INK = "#22140C", LW = 11;
const st = { stroke: INK, strokeWidth: LW, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, "0")).join("")}`; };

const Eye: React.FC<{ x: number; y: number; e: SExpr; blink: number; look: number; big: number }> = ({ x, y, e, blink, look, big }) => {
  const ry = 56 * big * (1 - blink * 0.92) * (e === "shocked" ? 1.08 : e === "scheming" ? 0.6 : 1), rx = 46 * big;
  const px = x + 12 + look * 10, py = y + (e === "sad" ? 10 : 2), pr = e === "shocked" ? 13 : 17;
  return <g>
    <ellipse cx={x} cy={y} rx={rx} ry={Math.max(4, ry)} fill="#FFFFFF" {...st} strokeWidth={9} />
    {blink < 0.6 ? <g><circle cx={px} cy={py} r={pr} fill={INK} /><circle cx={px + 6} cy={py - 7} r={5} fill="#FFFFFF" /></g> : null}
  </g>;
};
const Brow: React.FC<{ x: number; y: number; e: SExpr; side: 0 | 1 }> = ({ x, y, e, side }) => {
  const lift = e === "shocked" ? -16 : e === "worried" || e === "sad" ? -12 : e === "angry" ? 10 : 0;
  const tilt = e === "worried" || e === "sad" ? (side ? -14 : 14) : e === "angry" ? (side ? 16 : -16) : e === "shocked" ? (side ? -9 : 9) : 0;
  return <path d={`M ${x - 44} ${y + lift + tilt} Q ${x} ${y + lift - 26 - (e === "shocked" ? 14 : 0)} ${x + 44} ${y + lift - tilt}`} stroke={INK} strokeWidth={20} strokeLinecap="round" fill="none" />;
};
const Mouth: React.FC<{ x: number; y: number; e: SExpr; talk: number }> = ({ x, y, e, talk }) => {
  if (e === "shocked") return <g><ellipse cx={x} cy={y} rx={26} ry={34} fill="#5A1A14" {...st} strokeWidth={9} /><ellipse cx={x} cy={y + 18} rx={14} ry={9} fill="#C8584A" /></g>;
  if (e === "smile") return <path d={`M ${x - 40} ${y - 6} Q ${x} ${y + 36 + talk * 20} ${x + 40} ${y - 8}`} fill="#5A1A14" {...st} strokeWidth={9} />;
  if (e === "worried" || e === "sad") return <path d={`M ${x - 32} ${y + 10} Q ${x} ${y - 14} ${x + 32} ${y + 8}`} fill="none" {...st} strokeWidth={10} />;
  return talk > 0.1 ? <ellipse cx={x} cy={y} rx={22} ry={8 + talk * 22} fill="#5A1A14" {...st} strokeWidth={9} /> : <path d={`M ${x - 28} ${y} L ${x + 28} ${y - 4}`} {...st} strokeWidth={10} />;
};

// thin two-segment limb with round joints; a/e in degrees (0 = straight down, + = forward)
const Limb: React.FC<{ x: number; y: number; a: number; e: number; l1: number; l2: number; w: number; c1: string; c2: string; end: React.ReactNode; endUp?: React.ReactNode }> = ({ x, y, a, e, l1, l2, w, c1, c2, end, endUp }) => (
  <g transform={`translate(${x} ${y}) rotate(${-a})`}>
    <path d={`M ${-w} 0 L ${w} 0 L ${w * 0.9} ${l1} L ${-w * 0.9} ${l1} Z`} fill={c1} {...st} />
    <g transform={`translate(0 ${l1}) rotate(${-e})`}>
      <path d={`M ${-w * 0.9} 0 L ${w * 0.9} 0 L ${w * 0.8} ${l2} L ${-w * 0.8} ${l2} Z`} fill={c2} {...st} />
      <circle cx={0} cy={0} r={w * 0.95} fill={c1} {...st} strokeWidth={8} />
      <g transform={`translate(0 ${l2})`}><g transform={`rotate(${a + e})`}>{endUp}</g>{end}</g>
    </g>
  </g>
);
const Lantern: React.FC<{ t: number }> = ({ t }) => (
  <g transform="translate(0 26)">
    <path d="M 0 -26 L 0 6" stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={70} r={92} fill="#FFC060" opacity={0.18 + Math.sin(t * 9) * 0.03} />
    <path d="M -40 6 L 40 6 L 30 -8 L -30 -8 Z" fill="#3A2A1C" {...st} strokeWidth={8} />
    <rect x={-34} y={6} width={68} height={92} rx={10} fill="#FFD884" {...st} strokeWidth={8} />
    <path d="M -34 40 L 34 40 M -34 72 L 34 72 M 0 6 L 0 98" stroke="#3A2A1C" strokeWidth={6} />
    <ellipse cx={0} cy={56} rx={12} ry={18} fill="#FFF4D0" />
    <path d="M -40 98 L 40 98 L 34 112 L -34 112 Z" fill="#3A2A1C" {...st} strokeWidth={8} />
  </g>);
const Hand: React.FC<{ skin: string }> = ({ skin }) => <path d="M -22 -6 Q -30 22 -8 34 Q 16 40 26 18 Q 30 -2 18 -10 Z" fill={skin} {...st} strokeWidth={8} />;
const Boot: React.FC<{ c: string }> = ({ c }) => <g><path d="M -30 -40 L 26 -40 L 30 -8 Q 84 -6 86 22 L -36 22 Q -40 -10 -30 -40 Z" fill={c} {...st} strokeWidth={10} /><path d="M -34 8 L 84 8" stroke={shade(c, 1.6)} strokeWidth={5} /></g>;

export const ExplorerRig: React.FC<{ look: SLook; pose: SPose; height: number }> = ({ look: k, pose: p, height }) => {
  const e = p.expr ?? k.expr, turn = p.turn ?? 0, fx = turn * 26, skin = k.skin;
  const coat = k.coat, coatD = k.coatDark, boot = "#2E1E14", trouser = "#4A3A30";
  const armF = p.armF ?? 8, armB = p.armB ?? -6, elbF = p.elbowF ?? 10, elbB = p.elbowB ?? 8;
  const g = <g transform={`translate(0 ${p.bob ?? 0})`}>
    {/* back arm and back leg */}
    <Limb x={-70} y={-650} a={armB} e={elbB} l1={150} l2={135} w={22} c1={coatD} c2={coatD} end={<Hand skin={shade(skin, 0.9)} />} />
    <Limb x={-34} y={-360} a={-3} e={4} l1={170} l2={150} w={22} c1={shade(trouser, 0.85)} c2={shade(trouser, 0.85)} end={<Boot c={shade(boot, 0.85)} />} />
    {/* coat tails: one simple flared shape */}
    <path d="M -118 -640 L -150 -300 Q -10 -270 140 -300 L 112 -640 Z" fill={coatD} {...st} />
    <Limb x={36} y={-360} a={3} e={-2} l1={170} l2={150} w={22} c1={trouser} c2={trouser} end={<Boot c={boot} />} />
    {/* satchel on the back hip, strap across the chest */}
    <path d="M -150 -470 L -60 -470 L -56 -360 Q -100 -340 -150 -362 Z" fill="#6A4A2A" {...st} strokeWidth={9} />
    <path d="M -146 -440 L -62 -440" stroke={INK} strokeWidth={6} />
    {/* torso: small, a flat trapezoid coat with open front */}
    <path d="M -110 -690 Q -128 -520 -118 -380 L 118 -380 Q 128 -520 110 -690 Q 0 -716 -110 -690 Z" fill={coat} {...st} />
    <path d="M -40 -690 L 46 -690 L 50 -392 L -44 -392 Z" fill={k.waist} {...st} strokeWidth={9} />
    {[0, 1, 2].map((i) => <circle key={i} cx={4} cy={-640 + i * 72} r={9} fill={shade(k.waist, 0.65)} {...st} strokeWidth={4} />)}
    <path d="M -40 -690 L -78 -560 L -96 -680 Z" fill={shade(coat, 1.12)} {...st} strokeWidth={8} />
    <path d="M 46 -690 L 84 -560 L 100 -680 Z" fill={shade(coat, 1.12)} {...st} strokeWidth={8} />
    <path d="M -120 -404 L 120 -404 L 120 -380 L -120 -380 Z" fill="#3A2618" {...st} strokeWidth={8} />
    <rect x={-14} y={-412} width={30} height={36} rx={4} fill="#D8B040" {...st} strokeWidth={6} />
    {/* measuring-tape case on the belt */}
    <g transform="translate(86 -392)"><circle cx={0} cy={0} r={30} fill="#C89A3A" {...st} strokeWidth={8} /><circle cx={0} cy={0} r={9} fill={INK} /><path d="M 26 10 L 40 52 L 30 54 L 18 16" fill="#E8D070" {...st} strokeWidth={5} /></g>
    <path d="M -78 -688 L 70 -500" stroke="#4A321C" strokeWidth={22} {...{ strokeLinecap: "round" as const }} />
    {/* neck and neckerchief */}
    <rect x={-26} y={-730} width={52} height={46} fill={shade(skin, 0.85)} {...st} strokeWidth={8} />
    <path d="M -64 -700 L 64 -700 L 8 -620 Z" fill="#A8322A" {...st} strokeWidth={9} />
    {/* head: one big circle, ear, stubble, face */}
    <g transform={`rotate(${p.tilt ?? 0} 0 -720)`}>
      <ellipse cx={-190 + fx * 0.5} cy={-870} rx={34} ry={44} fill={skin} {...st} />
      <circle cx={0} cy={-890} r={205} fill={skin} {...st} strokeWidth={12} />
      {k.stubble ? <path d="M -170 -800 Q -110 -690 20 -686 Q 150 -694 190 -800 Q 120 -740 20 -742 Q -100 -744 -170 -800 Z" fill={shade(skin, 0.8)} opacity={0.55} /> : null}
      <circle cx={130 + fx} cy={-800} r={30} fill="#F09A8A" opacity={0.55} />
      <Brow x={20 + fx} y={-972} e={e} side={0} /><Brow x={130 + fx} y={-972} e={e} side={1} />
      <Eye x={22 + fx} y={-895} e={e} blink={p.blink ?? 0} look={turn} big={1} />
      <Eye x={130 + fx} y={-895} e={e} blink={p.blink ?? 0} look={turn} big={0.94} />
      <path d={`M ${178 + fx * 0.6} -880 Q ${236 + fx * 0.6} -836 ${186 + fx * 0.6} -812`} fill={skin} {...st} strokeWidth={10} />
      <Mouth x={98 + fx} y={-770} e={e} talk={p.talk ?? 0} />
      {/* wide-brim hat with band */}
      <path d="M -150 -1060 Q -140 -1196 0 -1200 Q 140 -1196 150 -1060 Z" fill={k.hatColor ?? "#4E3A28"} {...st} strokeWidth={12} />
      <path d="M -148 -1086 L 148 -1086 L 150 -1056 L -150 -1056 Z" fill="#8A2E22" {...st} strokeWidth={8} />
      <ellipse cx={8} cy={-1052} rx={290} ry={40} fill={k.hatColor ?? "#4E3A28"} {...st} strokeWidth={12} />
      <path d="M -250 -1050 Q 8 -1020 270 -1050" stroke={shade(k.hatColor ?? "#4E3A28", 1.35)} strokeWidth={7} fill="none" />
    </g>
    {/* front arm with the lantern */}
    <Limb x={84} y={-650} a={armF} e={elbF} l1={150} l2={135} w={22} c1={coat} c2={coat} endUp={k.hold === "lantern" ? <Lantern t={p.t} /> : null} end={<Hand skin={skin} />} />
  </g>;
  return <svg viewBox="-300 -1200 600 1230" style={{ height, width: height * 600 / 1230, overflow: "visible" }}>{g}</svg>;
};
