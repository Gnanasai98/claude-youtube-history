// Vector rig matching the owner's "Bodies after the rope" character sheet (Georgian pack, Dec 2026).
// 3/4 view facing right: big round head, ear on the left, eyes and nose on the right, long coat,
// waistcoat with buttons, white stock, breeches, stockings, buckled shoes. Everything is vector, so it
// stays sharp at any size. Pose is driven per frame: walk cycle, arm angles with elbow follow-through,
// head turn, blink, expression, mouth.
import React from "react";

export type SExpr = "neutral" | "worried" | "scheming" | "angry" | "shocked" | "smile" | "asleep" | "sad";
export type SHat = "none" | "tricorn" | "tophat" | "widebrim" | "coif" | "flatcap" | "bakerboy";
export type SHair = "short" | "periwig" | "judgewig" | "bald" | "long" | "slick" | "none";
export type SHold = "none" | "spade" | "sack" | "rope" | "book" | "quill" | "rods" | "baby" | "lantern" | "staff" | "cleaver" | "notebook";
export type SLook = {
  skin: string; hair: string; hat: SHat; hatColor?: string; hairStyle: SHair;
  coat: string; coatDark: string; waist: string; breeches: string; stockings: string; shoes?: string;
  dress?: string; apron?: string; fichu?: boolean; crossbelts?: boolean; robe?: boolean; chain?: boolean; collar?: "stock" | "falling" | "none";
  nose: "point" | "bulb" | "small"; beard?: boolean; stubble?: boolean; scale?: number; wide?: number; hold?: SHold; expr: SExpr;
};
export type SPose = {
  t: number; walk?: number; // walk phase in cycles (0 = standing)
  armF?: number; armB?: number; elbowF?: number; elbowB?: number; // degrees (0 = hanging down, + = forward/up)
  turn?: number; // -1 (looking back/left) .. 1 (towards camera-right)
  tilt?: number; blink?: number; expr?: SExpr; talk?: number; // 0..1 mouth open
  bob?: number;
};

const L = "#2A1A12", LW = 7;
const st = { stroke: L, strokeWidth: LW, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const shade = (hex: string, k: number) => { const n = parseInt(hex.slice(1), 16); const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, "0")).join("")}`; };

const Eye: React.FC<{ x: number; y: number; e: SExpr; blink: number; look: number; side: 0 | 1 }> = ({ x, y, e, blink, look, side }) => {
  if (e === "asleep" || blink > 0.85) return <path d={`M ${x - 22} ${y + 2} Q ${x} ${y + 16} ${x + 22} ${y + 2}`} stroke={L} strokeWidth={7} fill="none" strokeLinecap="round" />;
  if (e === "smile") return <path d={`M ${x - 22} ${y + 8} Q ${x} ${y - 16} ${x + 22} ${y + 8}`} stroke={L} strokeWidth={7} fill="none" strokeLinecap="round" />;
  const ry = (e === "shocked" ? 34 : 28) * (1 - blink * 0.9), rx = e === "shocked" ? 27 : 23;
  const lid = e === "scheming" ? 0.45 : e === "angry" ? 0.35 : e === "sad" || e === "worried" ? 0.15 : 0;
  return <g>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#FFFFFF" {...st} strokeWidth={5} />
    <circle cx={x + 6 + look * 6} cy={y + 3 + lid * 10} r={e === "shocked" ? 9 : 11} fill={L} />
    {lid > 0 ? <path d={e === "angry" ? (side ? `M ${x - rx - 4} ${y - ry * 0.9} L ${x + rx + 4} ${y - ry * 0.1} L ${x + rx + 4} ${y - ry - 8} L ${x - rx - 4} ${y - ry - 8} Z` : `M ${x - rx - 4} ${y - ry * 0.1} L ${x + rx + 4} ${y - ry * 0.9} L ${x + rx + 4} ${y - ry - 8} L ${x - rx - 4} ${y - ry - 8} Z`)
      : `M ${x - rx - 4} ${y - ry + ry * 2 * lid} L ${x + rx + 4} ${y - ry + ry * 2 * lid} L ${x + rx + 4} ${y - ry - 8} L ${x - rx - 4} ${y - ry - 8} Z`} fill="var(--skin)" stroke="none" /> : null}
    {lid > 0 ? <path d={e === "angry" ? (side ? `M ${x - rx} ${y - ry * 0.9} L ${x + rx} ${y - ry * 0.1}` : `M ${x - rx} ${y - ry * 0.1} L ${x + rx} ${y - ry * 0.9}`) : `M ${x - rx} ${y - ry + ry * 2 * lid} L ${x + rx} ${y - ry + ry * 2 * lid}`} stroke={L} strokeWidth={6} strokeLinecap="round" /> : null}
  </g>;
};
const Brow: React.FC<{ x: number; y: number; e: SExpr; side: 0 | 1; c: string }> = ({ x, y, e, side, c }) => {
  const r = e === "angry" ? (side ? 16 : -16) : e === "worried" || e === "sad" ? (side ? -14 : 14) : e === "scheming" ? (side ? 6 : -4) : 0;
  const dy = e === "shocked" ? -14 : e === "angry" ? 6 : 0;
  return <rect x={x - 22} y={y - 6 + dy} width={44} height={11} rx={5} fill={c} transform={`rotate(${r} ${x} ${y + dy})`} />;
};
const Mouth: React.FC<{ x: number; y: number; e: SExpr; talk: number }> = ({ x, y, e, talk }) => {
  if (talk > 0.05) return <g><ellipse cx={x} cy={y} rx={16 + talk * 6} ry={5 + talk * 16} fill="#5A1E16" {...st} strokeWidth={5} /><ellipse cx={x} cy={y + talk * 8} rx={9} ry={talk * 6} fill="#E46A5A" /></g>;
  switch (e) {
    case "smile": return <g><path d={`M ${x - 24} ${y - 6} Q ${x} ${y + 26} ${x + 26} ${y - 8} Z`} fill="#5A1E16" {...st} strokeWidth={5} /><path d={`M ${x - 8} ${y + 8} Q ${x + 4} ${y + 2} ${x + 12} ${y + 8}`} stroke="#E46A5A" strokeWidth={6} /></g>;
    case "shocked": return <ellipse cx={x} cy={y + 4} rx={13} ry={18} fill="#5A1E16" {...st} strokeWidth={5} />;
    case "angry": return <g><rect x={x - 26} y={y - 10} width={52} height={22} rx={6} fill="#FFFFFF" {...st} strokeWidth={5} /><path d={`M ${x - 13} ${y - 10} L ${x - 13} ${y + 12} M ${x} ${y - 10} L ${x} ${y + 12} M ${x + 13} ${y - 10} L ${x + 13} ${y + 12}`} stroke={L} strokeWidth={3} /></g>;
    case "worried": case "sad": return <path d={`M ${x - 18} ${y + 6} Q ${x - 6} ${y - 6} ${x + 4} ${y + 2} Q ${x + 12} ${y + 8} ${x + 20} ${y}`} stroke={L} strokeWidth={6} fill="none" strokeLinecap="round" />;
    case "scheming": return <path d={`M ${x - 22} ${y} Q ${x} ${y + 14} ${x + 24} ${y - 10}`} stroke={L} strokeWidth={6} fill="none" strokeLinecap="round" />;
    case "asleep": return <path d={`M ${x - 14} ${y + 2} L ${x + 14} ${y + 2}`} stroke={L} strokeWidth={6} strokeLinecap="round" />;
    default: return <path d={`M ${x - 16} ${y} Q ${x} ${y + 10} ${x + 18} ${y - 2}`} stroke={L} strokeWidth={6} fill="none" strokeLinecap="round" />;
  }
};

const HatArt: React.FC<{ hat: SHat; c: string }> = ({ hat, c }) => {
  const d = shade(c, 0.75), li = shade(c, 1.35);
  switch (hat) {
    case "tricorn": return <g>
      <path d="M -130 -890 C -140 -990 -60 -1030 10 -1030 C 90 -1030 150 -990 140 -890 Z" fill={c} {...st} />
      <path d="M -40 -1000 C -10 -1020 40 -1022 70 -1008" stroke={li} strokeWidth={12} fill="none" opacity={0.5} />
      <path d="M -230 -930 Q -190 -870 0 -878 Q 190 -870 240 -940 Q 230 -890 170 -860 Q 0 -826 -160 -860 Q -220 -880 -230 -930 Z" fill={c} {...st} />
      <path d="M -200 -900 Q -100 -866 0 -868 Q 110 -866 210 -906" stroke="#F2EADA" strokeWidth={8} fill="none" />
      <circle cx={180} cy={-900} r={11} fill="#E8D8B0" {...st} strokeWidth={4} /></g>;
    case "tophat": return <g>
      <path d="M -105 -900 L -115 -1160 Q 10 -1180 135 -1160 L 125 -900 Z" fill={c} {...st} />
      <path d="M 70 -1150 L 64 -920" stroke={li} strokeWidth={14} opacity={0.35} />
      <path d="M -112 -950 L 128 -950 L 126 -910 L -110 -910 Z" fill={d} {...st} />
      <path d="M -175 -905 Q 10 -930 195 -905 Q 190 -870 10 -878 Q -170 -870 -175 -905 Z" fill={c} {...st} /></g>;
    case "widebrim": return <g>
      <path d="M -110 -900 L -96 -1030 Q 10 -1050 116 -1030 L 130 -900 Z" fill={c} {...st} />
      <path d="M -112 -930 L 130 -930 L 130 -900 L -112 -900 Z" fill={d} {...st} />
      <path d="M -230 -890 Q 10 -930 250 -890 Q 240 -860 10 -868 Q -220 -860 -230 -890 Z" fill={c} {...st} /></g>;
    case "coif": return <g>
      <path d="M -165 -740 C -190 -960 -60 -1010 10 -1008 C 120 -1006 190 -940 165 -800 L 140 -800 C 150 -920 90 -960 10 -962 C -80 -960 -140 -900 -128 -740 Z" fill={c} {...st} />
      <path d="M -150 -760 Q -160 -640 -110 -620" stroke={L} strokeWidth={LW} fill={c} /></g>;
    case "flatcap": return <g>
      <path d="M -140 -860 C -150 -980 -40 -1010 20 -1008 C 110 -1006 160 -960 150 -870 Z" fill={c} {...st} />
      <path d="M 60 -880 Q 170 -890 230 -860 Q 180 -846 70 -858 Z" fill={d} {...st} /></g>;
    case "bakerboy": return <g>
      <path d="M -150 -860 C -170 -990 -60 -1030 10 -1030 C 110 -1030 180 -980 165 -870 Z" fill={c} {...st} />
      <path d="M -60 -1020 L -40 -880 M 40 -1026 L 60 -880" stroke={d} strokeWidth={6} />
      <circle cx={10} cy={-1032} r={12} fill={d} {...st} strokeWidth={4} />
      <path d="M 70 -880 Q 190 -886 240 -850 Q 180 -836 80 -856 Z" fill={d} {...st} /></g>;
    default: return null;
  }
};
const HairArt: React.FC<{ s: SHair; c: string; hatted: boolean }> = ({ s, c, hatted }) => {
  const li = shade(c, 1.3);
  if (s === "none") return null;
  if (s === "bald") return <g><path d="M -150 -800 Q -170 -720 -130 -680 L -110 -690 Q -130 -740 -120 -800 Z" fill={c} {...st} strokeWidth={5} /><path d="M 40 -910 Q 90 -905 120 -880" stroke="#FFFFFF" strokeWidth={10} opacity={0.35} fill="none" /></g>;
  if (s === "periwig") return <g><path d="M -160 -760 C -190 -930 -60 -960 20 -950 C 100 -945 140 -900 130 -860 C 60 -900 -20 -896 -80 -870 C -100 -820 -110 -780 -120 -720 Z" fill={c} {...st} />
    <ellipse cx={-155} cy={-760} rx={30} ry={22} fill={c} {...st} /><ellipse cx={-160} cy={-715} rx={28} ry={20} fill={c} {...st} /><path d="M -170 -700 L -176 -620" stroke={L} strokeWidth={10} /></g>;
  if (s === "judgewig") return <g><path d="M -170 -560 C -230 -900 -80 -980 20 -970 C 120 -960 170 -900 150 -820 L 120 -840 C 60 -900 -40 -900 -100 -860 L -110 -560 Z" fill={c} {...st} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M -180 ${-820 + i * 55} q 30 -20 60 0`} stroke={shade(c, 0.8)} strokeWidth={6} fill="none" />)}</g>;
  if (s === "long") return <path d="M -160 -620 C -200 -930 -60 -960 20 -950 C 110 -945 160 -900 150 -840 C 80 -880 0 -880 -60 -850 C -100 -780 -110 -700 -110 -600 Z" fill={c} {...st} />;
  if (hatted) return <path d="M -150 -780 C -160 -860 -120 -880 -60 -880 L -40 -850 C -90 -840 -110 -810 -112 -760 Z" fill={c} {...st} />;
  if (s === "slick") return <g><path d="M -160 -760 C -180 -920 -60 -960 30 -950 C 110 -942 160 -900 150 -850 C 100 -890 20 -890 -50 -860 C -90 -830 -110 -800 -118 -740 Z" fill={c} {...st} /><path d="M -80 -930 Q 0 -950 80 -930" stroke={li} strokeWidth={10} fill="none" opacity={0.6} /><path d="M -130 -770 L -120 -680" stroke={c} strokeWidth={26} /></g>;
  return <g><path d="M -160 -760 C -180 -940 -40 -970 40 -955 C 120 -940 165 -895 150 -845 C 110 -880 50 -885 0 -870 L -30 -900 L -50 -862 C -90 -840 -112 -800 -118 -740 Z" fill={c} {...st} /><path d="M -60 -930 Q 20 -955 100 -925" stroke={li} strokeWidth={10} fill="none" opacity={0.5} /></g>;
};

const HoldArt: React.FC<{ h: SHold; t: number }> = ({ h, t }) => {
  switch (h) {
    case "spade": return <g transform="translate(0 -360)"><rect x={-9} y={0} width={18} height={420} fill="#8E5733" {...st} strokeWidth={5} /><rect x={-36} y={-6} width={72} height={18} rx={6} fill="#8E5733" {...st} strokeWidth={5} /><path d="M -34 410 L 34 410 L 28 500 L -28 500 Z" fill="#9AA0A6" {...st} strokeWidth={5} /></g>;
    case "sack": return <g transform="translate(0 10)"><path d="M -60 0 Q -80 110 -40 150 L 50 150 Q 84 110 64 0 Z" fill="#E4D8BE" {...st} strokeWidth={5} /><text x={2} y={96} fontFamily="Poppins, sans-serif" fontWeight={800} fontSize={26} textAnchor="middle" fill={L}>LIME</text></g>;
    case "rope": return <g transform="translate(0 30)"><ellipse rx={56} ry={40} fill="none" stroke="#C99A5A" strokeWidth={16} /><ellipse rx={56} ry={40} fill="none" stroke={L} strokeWidth={3} /><path d="M 40 20 Q 60 80 40 130" stroke="#C99A5A" strokeWidth={14} fill="none" /></g>;
    case "book": case "notebook": return <g transform="translate(10 -40) rotate(-8)"><rect x={-10} y={-20} width={70} height={96} rx={6} fill={h === "book" ? "#7A2E22" : "#3E5A6E"} {...st} strokeWidth={5} /><rect x={-4} y={-14} width={10} height={84} fill={shade(h === "book" ? "#7A2E22" : "#3E5A6E", 0.7)} /></g>;
    case "quill": return <g transform="translate(10 -10) rotate(-30)"><path d="M 0 0 Q 30 -90 10 -170 Q -20 -90 0 0 Z" fill="#F7F3EA" {...st} strokeWidth={4} /><path d="M 0 0 L 8 -150" stroke={L} strokeWidth={3} /></g>;
    case "rods": return <g transform="translate(0 0) rotate(-35)">{[-10, 14].map((x) => <g key={x}><rect x={x} y={-150} width={10} height={180} fill="#B8B0A0" {...st} strokeWidth={4} /><circle cx={x + 5} cy={-156} r={9} fill="#E8C060" {...st} strokeWidth={4} /></g>)}
      {Math.sin(t * 20) > 0.3 ? <path d="M 0 -175 l 14 -20 l -8 0 l 14 -22" stroke="#FFE680" strokeWidth={5} fill="none" /> : null}</g>;
    case "baby": return <g transform="translate(-30 -40)"><ellipse cx={0} cy={40} rx={70} ry={46} fill="#F2EADA" {...st} strokeWidth={5} /><circle cx={-36} cy={18} r={30} fill="#F0C8A0" {...st} strokeWidth={5} /><circle cx={-26} cy={30} r={8} fill="#E8A888" /></g>;
    case "lantern": return <g transform="translate(0 20)"><path d="M 0 -20 L 0 10" stroke={L} strokeWidth={5} /><circle cx={0} cy={60} r={70} fill="#FFB257" opacity={0.22 + Math.sin(t * 9) * 0.04} /><rect x={-26} y={10} width={52} height={80} rx={8} fill="#FFD07A" {...st} strokeWidth={5} /><path d="M -26 10 L 0 -10 L 26 10" fill="#4A3A2A" {...st} strokeWidth={5} /></g>;
    case "staff": return <g transform="translate(0 -420)"><rect x={-8} y={0} width={16} height={560} fill="#4A3424" {...st} strokeWidth={5} /><circle cx={0} cy={-6} r={20} fill="#E8C060" {...st} strokeWidth={5} /></g>;
    case "cleaver": return <g transform="translate(0 0)"><rect x={-8} y={-10} width={16} height={60} fill="#5A3A26" {...st} strokeWidth={4} /><path d="M -10 -10 L -10 -90 L 60 -90 L 60 -10 Z" fill="#B8C0C8" {...st} strokeWidth={5} /></g>;
    default: return null;
  }
};

// arm: shoulder at (sx, sy); a = upper arm angle (0 = down, + = forward/right), e = elbow bend
const Arm: React.FC<{ sx: number; sy: number; a: number; e: number; coat: string; cuff: string; skin: string; hold?: SHold; t: number }> = ({ sx, sy, a, e, coat, cuff, skin, hold = "none", t }) => (
  <g transform={`translate(${sx} ${sy}) rotate(${-a})`}>
    <path d="M -34 -10 Q 0 -30 34 -10 L 30 170 L -30 170 Z" fill={coat} {...st} />
    <g transform={`translate(0 165) rotate(${-e})`}>
      <path d="M -30 0 L 30 0 L 26 140 L -26 140 Z" fill={coat} {...st} />
      <rect x={-32} y={118} width={64} height={30} rx={8} fill={cuff} {...st} strokeWidth={5} />
      <g transform="translate(0 182)">
        <g transform={`rotate(${a + e})`}><HoldArt h={hold} t={t} /></g>
        <ellipse cx={0} cy={0} rx={30} ry={33} fill={skin} {...st} />
        <path d="M 10 -14 Q 26 -2 14 16" stroke={shade(skin, 0.8)} strokeWidth={5} fill="none" />
      </g>
    </g>
  </g>
);

export const SheetRig: React.FC<{ look: SLook; pose: SPose; height: number; flip?: boolean }> = ({ look: k, pose: p, height, flip }) => {
  const w = k.wide ?? 1, e = p.expr ?? k.expr, ph = (p.walk ?? 0) * Math.PI * 2, walking = (p.walk ?? 0) !== 0;
  const swing = walking ? Math.sin(ph) : 0, lift = walking ? Math.abs(Math.cos(ph)) : 0;
  const bob = (p.bob ?? 0) + (walking ? -Math.abs(Math.sin(ph)) * 14 : 0);
  const hipL = swing * 26, hipR = -swing * 26;
  const kneeL = walking ? Math.max(0, -Math.sin(ph + 0.9)) * 38 : 0, kneeR = walking ? Math.max(0, Math.sin(ph + 0.9)) * 38 : 0;
  const armF = (p.armF ?? 6) + (walking ? -swing * 24 : 0), armB = (p.armB ?? -4) + (walking ? swing * 24 : 0);
  const elbF = (p.elbowF ?? 10) + (walking ? Math.max(0, -swing) * 26 : 0), elbB = (p.elbowB ?? 8) + (walking ? Math.max(0, swing) * 26 : 0);
  const turn = p.turn ?? 0, fx = turn * 34; // face features slide with head turn
  const skin = k.skin, coatD = k.coatDark, cuff = shade(k.coat, 1.15);
  const legs = (hip: number, knee: number, x: number, back: boolean) => (
    <g transform={`translate(${x} -330) rotate(${-hip})`}>
      <path d="M -36 0 L 36 0 L 34 140 L -34 140 Z" fill={back ? shade(k.breeches, 0.85) : k.breeches} {...st} />
      <g transform={`translate(0 134) rotate(${knee})`}>
        <path d="M -28 0 L 28 0 L 26 150 L -26 150 Z" fill={back ? shade(k.stockings, 0.85) : k.stockings} {...st} />
        <g transform="translate(0 150)"><path d="M -36 -10 L 30 -10 Q 80 -6 82 24 L -40 24 Q -44 6 -36 -10 Z" fill={k.shoes ?? "#1E1612"} {...st} /><rect x={-8} y={-8} width={22} height={14} rx={3} fill="#D8B040" {...st} strokeWidth={3} /></g>
      </g>
    </g>);
  const long = k.dress ? null : (
    <g>
      <path d={`M ${-118 * w} -600 Q ${-150 * w} -380 ${-170 * w} -150 Q -10 -130 ${150 * w} -160 Q ${140 * w} -380 ${118 * w} -600 Z`} fill={k.robe ? k.coat : coatD} {...st} />
    </g>);
  const g = (
    <g transform={`translate(0 ${bob}) scale(${(k.scale ?? 1)})`}>
      {/* back arm + back leg */}
      <Arm sx={-92 * w} sy={-570} a={armB} e={elbB} coat={coatD} cuff={shade(cuff, 0.85)} skin={shade(skin, 0.92)} t={p.t} />
      {k.dress ? null : legs(hipR, kneeR, -40, true)}
      {long}
      {k.dress ? null : legs(hipL, kneeL, 36, false)}
      {k.dress ? <g><path d={`M ${-110 * w} -560 L ${-160 * w} -20 Q 0 6 ${160 * w} -20 L ${110 * w} -560 Z`} fill={k.dress} {...st} />
        <path d={`M ${50 * w} -560 L ${160 * w} -20 Q ${120 * w} -10 ${80 * w} -8 L ${20 * w} -560 Z`} fill={shade(k.dress, 0.82)} />
        <g transform={`translate(0 ${-4 + lift * -6})`}><path d="M -60 4 Q -40 -16 0 -10 L 20 -10 Q 40 10 -10 24 L -60 24 Z" fill="#1E1612" {...st} /><path d="M 30 4 Q 50 -16 90 -10 Q 110 10 60 24 L 30 24 Z" fill="#1E1612" {...st} transform={`translate(${swing * 20} 0)`} /></g></g> : null}
      {/* torso */}
      <path d={`M ${-115 * w} -605 Q ${-128 * w} -450 ${-112 * w} -300 L ${112 * w} -300 Q ${128 * w} -450 ${115 * w} -605 Q 0 -630 ${-115 * w} -605 Z`} fill={k.dress ? k.dress : k.coat} {...st} />
      {k.dress ? null : <path d={`M ${70 * w} -605 Q ${90 * w} -450 ${80 * w} -300 L ${112 * w} -300 Q ${128 * w} -450 ${115 * w} -605 Z`} fill={coatD} opacity={0.6} />}
      {!k.dress ? <g><path d="M -48 -600 L 48 -600 L 52 -310 L -52 -310 Z" fill={k.waist} {...st} />
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={6} cy={-560 + i * 52} r={8} fill={shade(k.waist, 0.7)} {...st} strokeWidth={3} />)}</g> : null}
      {k.apron ? <path d="M -80 -440 L 80 -440 L 98 -40 Q 0 -24 -98 -40 Z" fill={k.apron} {...st} /> : null}
      {k.fichu ? <path d="M -110 -600 Q 0 -500 110 -600 L 60 -470 Q 0 -440 -60 -470 Z" fill="#F4EEE2" {...st} /> : null}
      {k.crossbelts ? <g><path d={`M ${-100 * w} -600 L ${92 * w} -330 L ${70 * w} -310 L ${-112 * w} -578 Z`} fill="#F4EEE2" {...st} strokeWidth={5} /><path d={`M ${100 * w} -600 L ${-92 * w} -330 L ${-70 * w} -310 L ${112 * w} -578 Z`} fill="#F4EEE2" {...st} strokeWidth={5} /><circle cx={0} cy={-466} r={16} fill="#D8B040" {...st} strokeWidth={4} /></g> : null}
      {k.chain ? <path d="M -90 -590 Q 0 -440 90 -590" stroke="#D8B040" strokeWidth={12} fill="none" strokeDasharray="14 8" /> : null}
      {k.collar === "falling" ? <path d="M -100 -610 Q 0 -540 100 -610 L 70 -560 Q 0 -520 -70 -560 Z" fill="#F7F3EA" {...st} /> :
        k.collar === "none" ? null : <path d="M -26 -612 L 26 -612 L 20 -530 L 0 -510 L -20 -530 Z" fill="#F7F3EA" {...st} strokeWidth={5} />}
      {/* head */}
      <g transform={`translate(0 0) rotate(${(p.tilt ?? 0)} 0 -620)`} style={{ ["--skin" as string]: skin } as React.CSSProperties}>
        <rect x={-30} y={-640} width={60} height={40} fill={shade(skin, 0.85)} {...st} strokeWidth={5} />
        <HairArt s={k.hairStyle} c={k.hair} hatted={k.hat !== "none" && k.hat !== "coif"} />
        <ellipse cx={-124 + fx * 0.6} cy={-760} rx={30} ry={38} fill={skin} {...st} />
        <path d="M 0 -930 C 110 -930 160 -850 158 -760 C 156 -660 90 -608 0 -606 C -100 -608 -150 -680 -150 -770 C -150 -870 -90 -930 0 -930 Z" fill={skin} {...st} />
        {k.stubble || k.beard ? <path d={`M -120 -700 Q -80 -610 20 -606 Q 120 -612 150 -700 Q 100 -650 20 -650 Q -70 -652 -120 -700 Z`} fill={k.beard ? k.hair : shade(skin, 0.82)} opacity={k.beard ? 1 : 0.55} /> : null}
        <circle cx={70 + fx} cy={-712} r={24} fill="#F2A0A0" opacity={0.6} />
        <Brow x={18 + fx} y={-845} e={e} side={0} c={k.hair === "#E8E4DC" || k.hairStyle === "bald" ? "#8A8278" : shade(k.hair, 0.8)} />
        <Brow x={92 + fx} y={-845} e={e} side={1} c={k.hair === "#E8E4DC" || k.hairStyle === "bald" ? "#8A8278" : shade(k.hair, 0.8)} />
        <Eye x={20 + fx} y={-792} e={e} blink={p.blink ?? 0} look={turn} side={0} />
        <Eye x={92 + fx} y={-792} e={e} blink={p.blink ?? 0} look={turn} side={1} />
        {k.nose === "bulb" ? <circle cx={168 + fx * 0.5} cy={-748} r={30} fill={skin} {...st} /> :
          k.nose === "small" ? <path d={`M ${140 + fx * 0.5} -790 Q ${185 + fx * 0.5} -750 ${146 + fx * 0.5} -730`} fill={skin} {...st} /> :
          <path d={`M ${136 + fx * 0.5} -800 Q ${230 + fx * 0.5} -748 ${150 + fx * 0.5} -728`} fill={skin} {...st} />}
        <Mouth x={78 + fx} y={-680} e={e} talk={p.talk ?? 0} />
        <HatArt hat={k.hat} c={k.hatColor ?? "#2A1E1A"} />
      </g>
      {/* front arm */}
      <Arm sx={96 * w} sy={-570} a={armF} e={elbF} coat={k.dress ? k.dress : k.coat} cuff={k.dress ? "#F4EEE2" : cuff} skin={skin} hold={k.hold} t={p.t} />
    </g>);
  // viewBox: feet at y=0, head top ~ -1180
  return <svg viewBox="-300 -1200 600 1230" style={{ height, width: height * 600 / 1230, overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>{g}</svg>;
};
