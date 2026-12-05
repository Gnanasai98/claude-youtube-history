import React from "react";
import { ART } from "./style";

// House character rig, matched to the approved character sheet.
// Layers: back hair, cape (sways), boots/legs, shorts, tunic, cowl, strap+satchel, belt, arms (rotate at shoulders),
// head: ears, face, eyes (blink), brows, mouth, hair (front). Origin = between the feet, 1 unit ~ 1px at height 820.
export type Expr = "neutral" | "angry" | "shocked" | "smug" | "happy" | "sad" | "disgusted" | "asleep";

export type PeasantLook = {
  skin: string; skinShade: string; hair: string; hairMid: string;
  tunic: string; tunicShade: string; cape: string; capeShade: string; capeLight: string;
  shorts: string; boots: string; helmet?: boolean;
  // period costume options (all optional; default = house peasant)
  hat?: Hat; hatColor?: string; hatBand?: string;
  collar?: "ruff" | "bowtie" | "tie" | "clerical";
  mustache?: boolean; beard?: boolean; facialHair?: string;
  skirt?: string; apron?: string; crossbelts?: string; noCape?: boolean; noSatchel?: boolean; glasses?: boolean; gaunt?: boolean;
};
export type Hat = "bonnet" | "pith" | "kepi" | "tophat" | "turban" | "scarf" | "skullcap" | "brim" | "slouch" | "cap" | "ushanka" | "peaked" | "tricorn" | "coif";

export const PEASANT: PeasantLook = {
  skin: ART.skin, skinShade: ART.skinShade, hair: ART.dark, hairMid: ART.hairMid,
  tunic: ART.tunic, tunicShade: ART.tunicShade, cape: ART.red, capeShade: ART.capeShade, capeLight: ART.capeLight,
  shorts: ART.shorts, boots: ART.boots,
};
export const BOLOGNA_SOLDIER: PeasantLook = {
  ...PEASANT, tunic: "#C8473A", tunicShade: "#A0332A", cape: "#E6D2A8", capeShade: "#BFA77C", capeLight: "#F3E4C2", helmet: true,
};
export const MODENA_SOLDIER: PeasantLook = {
  ...PEASANT, tunic: "#4A7896", tunicShade: "#345C78", cape: "#D9962A", capeShade: "#A86E16", capeLight: "#F0B54A", helmet: true,
};

const L = ART.line;
const W = ART.lineW;

// spiky hair outline: alternating valley/tip points joined by slightly bowed curves
const spiky = (pts: [number, number][], bow = 0.18) => {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i <= pts.length; i++) {
    const a = pts[i - 1], b = pts[i % pts.length];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const k = i % 2 ? bow : -bow;
    d += ` Q ${mx - dy * k} ${my + dx * k} ${b[0]} ${b[1]}`;
  }
  return d + " Z";
};

const HAIR: [number, number][] = [
  [-112, -598], [-104, -640], [-152, -660], [-116, -690], [-168, -728], [-104, -738], [-124, -782], [-58, -762],
  [-40, -808], [-2, -768], [38, -800], [58, -762], [126, -776], [104, -728], [166, -708], [118, -684],
  [150, -642], [110, -636], [116, -598], [94, -652], [64, -668], [50, -702], [22, -672], [2, -704],
  [-22, -672], [-40, -702], [-60, -668], [-82, -700], [-96, -662],
];
const HAIR_STRANDS = [
  "M -96 -700 Q -70 -740 -28 -756", "M -40 -706 Q -10 -742 30 -758", "M 30 -700 Q 70 -726 112 -716",
  "M -120 -660 Q -110 -690 -90 -704", "M 92 -660 Q 118 -680 130 -700",
];

const Arm: React.FC<{ x: number; side: 1 | -1; raise: number; look: PeasantLook; hold?: React.ReactNode }> = ({ x, side, raise, look, hold }) => {
  const r = side === -1 ? raise : -raise;
  return (
    <g transform={`translate(${x} -452) rotate(${r})`}>
      <path d="M -26 -6 L 26 -6 L 32 82 L -32 82 Z" fill={look.tunic} stroke={L} strokeWidth={W} strokeLinejoin="round" />
      <path d={side === -1 ? "M -26 -6 L -8 -6 L -12 82 L -32 82 Z" : "M 8 -6 L 26 -6 L 32 82 L 12 82 Z"} fill={look.tunicShade} />
      <path d="M -17 96 L 17 96 L 15 160 L -15 160 Z" fill={look.skin} stroke={L} strokeWidth={W} strokeLinejoin="round" />
      <rect x={-35} y={74} width={70} height={30} rx={10} fill={ART.tunicCuff} stroke={L} strokeWidth={W} />
      <path d="M -30 90 Q 0 96 30 90" stroke={look.tunicShade} strokeWidth={3} fill="none" />
      <ellipse cx={0} cy={178} rx={25} ry={27} fill={look.skin} stroke={L} strokeWidth={W} />
      <path d={side === -1 ? "M 8 168 Q 18 176 10 190" : "M -8 168 Q -18 176 -10 190"} stroke={look.skinShade} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      {hold ? <g transform={`translate(0 182) rotate(${-r})`}>{hold}</g> : null}
    </g>
  );
};

const EYE_Y = -594;
const Eye: React.FC<{ cx: number; expr: Expr; blink: number; lookX: number; look: PeasantLook; left: boolean }> = ({ cx, expr, blink, lookX, look, left }) => {
  const uid = React.useId().replace(/:/g, "");
  if (expr === "asleep") {
    return <path d={`M ${cx - 28} ${EYE_Y + 4} Q ${cx} ${EYE_Y + 22} ${cx + 28} ${EYE_Y + 4}`} stroke={ART.pupil} strokeWidth={7} fill="none" strokeLinecap="round" />;
  }
  if (expr === "happy") {
    return <path d={`M ${cx - 26} ${EYE_Y + 10} Q ${cx} ${EYE_Y - 26} ${cx + 26} ${EYE_Y + 10}`} stroke={ART.pupil} strokeWidth={8} fill="none" strokeLinecap="round" />;
  }
  const rx = expr === "shocked" ? 44 : 40, ry = expr === "shocked" ? 46 : 41;
  const inward = left ? 8 : -8;
  const px = inward + lookX * 12, py = expr === "smug" ? 14 : expr === "sad" ? 10 : 4;
  const pr = expr === "shocked" ? 6.5 : 8.5;
  const sy = Math.max(0.06, 1 - blink);
  // upper-lid edge (y at outer, middle, inner) in eye space; the lid is clipped to the eye so it never forms a box
  const m = left ? 1 : -1; // left eye: outer is -x
  const lidY: Partial<Record<Expr, [number, number, number]>> = {
    smug: [2, 6, 2], sad: [-ry * 0.2, -ry * 0.55, -ry * 0.8], disgusted: [-ry * 0.35, -ry * 0.15, -ry * 0.3], angry: [-ry * 0.6, -ry * 0.3, -ry * 0.02],
  };
  const ld = lidY[expr];
  let lidPath = "";
  if (ld) {
    const [o, mid, inn] = ld;
    const xo = -m * (rx + 4), xi = m * (rx + 4);
    lidPath = `M ${xo} ${o} Q 0 ${mid * 2 - (o + inn) / 2} ${xi} ${inn}`;
  }
  return (
    <g transform={`translate(${cx} ${EYE_Y}) scale(1 ${sy})`}>
      <defs><clipPath id={`e${uid}`}><ellipse rx={rx} ry={ry} /></clipPath></defs>
      <ellipse rx={rx} ry={ry} fill={ART.eyeWhite} />
      <g clipPath={`url(#e${uid})`}>
        <path d={`M ${-rx} ${ry * 0.45} Q 0 ${ry * 1.05} ${rx} ${ry * 0.45} L ${rx} ${ry} L ${-rx} ${ry} Z`} fill="#F0DCC0" />
        <ellipse cx={px} cy={py} rx={pr * 0.82} ry={pr * 1.2} fill={ART.pupil} />
        <circle cx={px - pr * 0.3} cy={py - pr * 0.5} r={pr * 0.28} fill="#FFFFFF" />
        {ld ? <><path d={`${lidPath} L ${m * (rx + 4)} ${-ry - 10} L ${-m * (rx + 4)} ${-ry - 10} Z`} fill={look.skin} />
          <path d={lidPath} stroke={L} strokeWidth={W + 1} fill="none" strokeLinecap="round" /></> : null}
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={L} strokeWidth={W} />
    </g>
  );
};

// thick tapered brows sitting just above the eyes, as on the character sheet (left brow given; right is mirrored unless set)
type BrowPts = [number, number, number, number, number, number];
const BROWS: Record<Expr, [BrowPts, BrowPts?]> = {
  neutral: [[-80, -646, -50, -664, -18, -650]],
  angry: [[-82, -664, -50, -656, -14, -632]],
  shocked: [[-80, -660, -50, -684, -18, -664]],
  smug: [[-80, -644, -50, -650, -18, -646], [20, -660, 50, -680, 82, -664]],
  sad: [[-82, -640, -52, -646, -18, -664]],
  disgusted: [[-80, -654, -50, -644, -16, -638], [18, -662, 52, -680, 84, -658]],
  happy: [[-78, -652, -50, -674, -20, -656]],
  asleep: [[-80, -640, -50, -648, -18, -642]],
};
const Brows: React.FC<{ expr: Expr }> = ({ expr }) => {
  const [l, r0] = BROWS[expr] ?? BROWS.neutral;
  const r: BrowPts = r0 ?? [-l[4], l[5], -l[2], l[3], -l[0], l[1]];
  const shape = ([x0, y0, cx, cy, x1, y1]: BrowPts, k: string) =>
    <path key={k} d={`M ${x0} ${y0} Q ${cx} ${cy - 11} ${x1} ${y1} Q ${cx} ${cy + 11} ${x0} ${y0} Z`} fill={ART.brow} stroke={ART.brow} strokeWidth={5} strokeLinejoin="round" />;
  return <>{shape(l, "l")}{shape(r, "r")}</>;
};

// talking mouths: 1 small o, 2 tall o, 3 wide open, 4 smile-open (0 = use the expression mouth)
const TalkMouth: React.FC<{ m: number }> = ({ m }) => {
  const sh: Record<number, [number, number]> = { 1: [10, 9], 2: [12, 18], 3: [22, 20], 4: [24, 12] };
  const [rx, ry] = sh[m] ?? [10, 9];
  return <g><ellipse cx={0} cy={-526} rx={rx} ry={ry} fill={ART.mouth} stroke={L} strokeWidth={W} />{ry > 12 ? <ellipse cx={0} cy={-526 + ry * 0.45} rx={rx * 0.55} ry={ry * 0.35} fill={ART.tongue} /> : null}</g>;
};

const Mouth: React.FC<{ expr: Expr; talk?: number }> = ({ expr, talk }) => {
  if (talk) return <TalkMouth m={talk} />;
  switch (expr) {
    case "shocked":
      return <g><path d="M -14 -540 Q 0 -556 14 -540 Q 18 -514 0 -510 Q -18 -514 -14 -540 Z" fill={ART.mouth} stroke={L} strokeWidth={W} /><ellipse cx={0} cy={-519} rx={9} ry={6} fill={ART.tongue} /></g>;
    case "angry":
      return <path d="M -16 -522 Q 0 -536 16 -522" stroke={ART.pupil} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case "sad":
      return <path d="M -20 -514 Q 0 -534 20 -514" stroke={ART.pupil} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case "disgusted":
      return <path d="M -26 -526 Q -13 -538 0 -526 Q 13 -514 26 -528" stroke={ART.pupil} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case "smug":
      return <path d="M -22 -534 Q 2 -518 24 -538" stroke={ART.pupil} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case "happy":
      return <g><path d="M -28 -540 Q 0 -536 28 -540 Q 24 -508 0 -506 Q -24 -508 -28 -540 Z" fill={ART.mouth} stroke={L} strokeWidth={W} strokeLinejoin="round" /><path d="M -13 -514 Q 0 -526 13 -514 Q 0 -506 -13 -514 Z" fill={ART.tongue} /></g>;
    default:
      return <path d="M -8 -528 L 8 -528" stroke={ART.pupil} strokeWidth={5} strokeLinecap="round" />;
  }
};

const HatArt: React.FC<{ kind: Hat; color: string; band: string }> = ({ kind, color, band }) => {
  const st = { stroke: L, strokeWidth: W, strokeLinejoin: "round" as const };
  switch (kind) {
    case "bonnet": // 1860s bonnet framing the face, ties under chin
      return <g>
        <path d="M -150 -560 C -170 -700 -120 -820 0 -826 C 120 -820 170 -700 150 -560 L 120 -560 C 128 -680 90 -760 0 -764 C -90 -760 -128 -680 -120 -560 Z" fill={color} {...st} />
        <path d="M -128 -640 C -120 -730 -70 -770 0 -772 C 70 -770 120 -730 128 -640" stroke={band} strokeWidth={10} fill="none" />
        <path d="M -118 -560 Q -60 -470 -14 -486 M 118 -560 Q 60 -470 14 -486" stroke={band} strokeWidth={9} fill="none" strokeLinecap="round" />
      </g>;
    case "pith": // colonial pith helmet (khaki)
      return <g>
        <path d="M -176 -664 Q 0 -700 176 -664 Q 160 -640 120 -646 Q 0 -670 -120 -646 Q -160 -640 -176 -664 Z" fill={color} {...st} />
        <path d="M -112 -670 C -116 -780 -60 -836 0 -836 C 60 -836 116 -780 112 -670 Z" fill={color} {...st} />
        <path d="M -112 -690 Q 0 -712 112 -690 L 112 -670 Q 0 -692 -112 -670 Z" fill={band} {...st} />
        <circle cx={0} cy={-836} r={10} fill={band} {...st} />
      </g>;
    case "kepi": // Civil War kepi (grey)
      return <g>
        <path d="M -104 -676 L -90 -800 Q 0 -822 90 -800 L 104 -676 Z" fill={color} {...st} />
        <path d="M -104 -700 L 104 -700 L 104 -676 L -104 -676 Z" fill={band} {...st} />
        <path d="M -104 -676 Q -30 -640 60 -664 L 100 -676 Z" fill={ART.dark} {...st} />
      </g>;
    case "tophat":
      return <g>
        <path d="M -150 -688 Q 0 -716 150 -688 Q 140 -666 0 -680 Q -140 -666 -150 -688 Z" fill={color} {...st} />
        <path d="M -96 -694 L -104 -890 Q 0 -904 104 -890 L 96 -694 Z" fill={color} {...st} />
        <path d="M -98 -730 L 98 -730 L 97 -706 L -97 -706 Z" fill={band} {...st} />
      </g>;
    case "turban":
      return <g>
        <path d="M -122 -650 C -140 -760 -70 -830 0 -832 C 70 -830 140 -760 122 -650 Q 0 -690 -122 -650 Z" fill={color} {...st} />
        <path d="M -116 -690 Q 0 -760 116 -700 M -110 -730 Q 10 -790 100 -760 M -60 -800 Q 20 -820 70 -800" stroke={band} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M -20 -700 L 0 -730 L 20 -700 Z" fill={band} {...st} />
      </g>;
    case "scarf": // headscarf, knotted under chin (Leningrad / Sancerre women)
      return <g>
        <path d="M -136 -560 C -160 -720 -110 -824 0 -828 C 110 -824 160 -720 136 -560 L 112 -562 C 118 -690 80 -740 0 -744 C -80 -740 -118 -690 -112 -562 Z" fill={color} {...st} />
        <path d="M -112 -566 Q -70 -500 -10 -488 L 10 -488 Q 70 -500 112 -566" stroke={color} strokeWidth={18} fill="none" />
        <path d="M -8 -490 L -30 -440 L 0 -450 L 26 -438 L 8 -490 Z" fill={color} {...st} />
        <path d="M -100 -700 Q 0 -790 100 -700" stroke={band} strokeWidth={6} fill="none" opacity={0.7} />
      </g>;
    case "skullcap": // pastor's black cap
      return <path d="M -110 -680 C -110 -790 -60 -830 0 -830 C 60 -830 110 -790 110 -680 Q 0 -714 -110 -680 Z" fill={color} {...st} />;
    case "brim": // modern archaeologist's wide-brim field hat
      return <g>
        <path d="M -180 -676 Q 0 -716 180 -676 Q 170 -650 0 -664 Q -170 -650 -180 -676 Z" fill={color} {...st} />
        <path d="M -100 -684 L -92 -790 Q 0 -812 92 -790 L 100 -684 Z" fill={color} {...st} />
        <path d="M -100 -712 Q 0 -724 100 -712 L 100 -690 Q 0 -702 -100 -690 Z" fill={band} {...st} />
      </g>;
    case "slouch": // 1600s felt hat with soft brim
      return <g>
        <path d="M -186 -664 Q -100 -720 0 -712 Q 100 -720 186 -664 Q 120 -650 0 -676 Q -120 -650 -186 -664 Z" fill={color} {...st} />
        <path d="M -96 -690 C -100 -810 -40 -846 0 -846 C 40 -846 100 -810 96 -690 Z" fill={color} {...st} />
        <path d="M -96 -716 Q 0 -736 96 -716 L 96 -694 Q 0 -712 -96 -694 Z" fill={band} {...st} />
      </g>;
    case "cap": // flat cloth cap (soldier/worker)
      return <g>
        <path d="M -110 -672 C -116 -770 -60 -812 0 -812 C 70 -812 120 -770 112 -672 Z" fill={color} {...st} />
        <path d="M -20 -680 Q 80 -690 150 -660 Q 90 -650 -10 -664 Z" fill={band} {...st} />
      </g>;
    case "ushanka":
      return <g>
        <path d="M -140 -560 L -150 -700 C -140 -810 -70 -840 0 -840 C 70 -840 140 -810 150 -700 L 140 -560 L 108 -566 L 110 -680 Q 0 -716 -110 -680 L -108 -566 Z" fill={color} {...st} />
        <path d="M -124 -700 Q 0 -748 124 -700 L 126 -670 Q 0 -716 -126 -670 Z" fill={band} {...st} />
      </g>;
    case "tricorn": // Georgian three-cornered hat
      return <g>
        <path d="M -104 -690 C -110 -790 -50 -820 0 -820 C 50 -820 110 -790 104 -690 Z" fill={color} {...st} />
        <path d="M -190 -700 Q -150 -760 -100 -730 Q 0 -790 100 -730 Q 150 -760 190 -700 Q 100 -650 0 -676 Q -100 -650 -190 -700 Z" fill={color} {...st} />
        <path d="M -186 -702 Q -100 -662 0 -686 Q 100 -662 186 -702" stroke={band} strokeWidth={8} fill="none" />
        <circle cx={-70} cy={-716} r={14} fill={band} {...st} />
      </g>;
    case "coif": // white linen cap for women, framing the face
      return <g>
        <path d="M -138 -560 C -158 -720 -110 -832 0 -836 C 110 -832 158 -720 138 -560 L 116 -566 C 124 -690 84 -748 0 -750 C -84 -748 -124 -690 -116 -566 Z" fill={color} {...st} />
        <path d="M -120 -700 Q 0 -760 120 -700" stroke={band} strokeWidth={6} fill="none" opacity={0.6} />
      </g>;
    case "peaked": // officer's peaked cap
      return <g>
        <path d="M -118 -700 C -130 -770 -70 -800 0 -800 C 70 -800 130 -770 118 -700 Z" fill={color} {...st} />
        <path d="M -108 -712 L 108 -712 L 108 -684 L -108 -684 Z" fill={band} {...st} />
        <path d="M -100 -684 Q 0 -650 100 -684 Q 0 -666 -100 -684 Z" fill={ART.dark} {...st} />
        <circle cx={0} cy={-740} r={13} fill={ART.brass} {...st} />
      </g>;
  }
};
const Collar: React.FC<{ kind: NonNullable<PeasantLook["collar"]> }> = ({ kind }) => {
  const st = { stroke: L, strokeWidth: W, strokeLinejoin: "round" as const };
  if (kind === "ruff") return <g>
    <ellipse cx={0} cy={-494} rx={118} ry={30} fill="#F5EBD8" {...st} />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-104 + i * 19} -514 Q ${-96 + i * 19} -494 ${-104 + i * 19} -474`} stroke="#C9B89A" strokeWidth={3} fill="none" />)}
  </g>;
  if (kind === "bowtie") return <g>
    <path d="M -24 -505 L 24 -505 L 0 -452 Z" fill="#F5EBD8" {...st} />
    <path d="M 0 -490 L -34 -506 L -34 -474 Z M 0 -490 L 34 -506 L 34 -474 Z" fill={ART.dark} {...st} />
  </g>;
  if (kind === "tie") return <g>
    <path d="M -24 -505 L 24 -505 L 0 -452 Z" fill="#E8DCC4" {...st} />
    <path d="M -9 -500 L 9 -500 L 12 -440 L 0 -424 L -12 -440 Z" fill="#6A2A1C" {...st} />
  </g>;
  return <g><path d="M -24 -505 L 24 -505 L 0 -452 Z" fill={ART.dark} {...st} /><rect x={-14} y={-504} width={28} height={16} fill="#F5EBD8" {...st} /></g>;
};

type Props = {
  expr?: Expr; blink?: number; armL?: number; armR?: number; cape?: number;
  look?: PeasantLook; lookX?: number; legSwing?: number; height?: number; glow?: boolean;
  style?: React.CSSProperties; holdRight?: React.ReactNode; flourish?: boolean; talk?: number;
};

export const Peasant: React.FC<Props> = ({
  expr = "neutral", blink = 0, armL = 6, armR = 6, cape = 0, look = PEASANT, lookX = 0, legSwing = 0,
  height = 600, glow = true, style, holdRight, flourish = true, talk = 0,
}) => {
  const lk = look;
  const st = { stroke: L, strokeWidth: W, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="-200 -815 400 825" style={{ height, width: (height * 400) / 825, overflow: "visible",
      filter: glow ? ART.rimCss : "drop-shadow(5px 7px 0 rgba(20,10,5,0.3))", ...style }}>
      {/* back hair */}
      <ellipse cx={0} cy={-650} rx={122} ry={100} fill={lk.hair} {...st} opacity={lk.hat && ["scarf", "bonnet", "turban", "ushanka", "coif"].includes(lk.hat) ? 0 : 1} />
      {/* cape (behind body) */}
      <g opacity={lk.noCape ? 0 : 1} transform={`translate(0 -470) skewX(${cape * 5}) translate(0 470)`}>
        <path d="M -84 -480 C -140 -420 -178 -270 -190 -118 L -168 -134 L -160 -96 L -134 -126 L -116 -100 L -96 -134 L 60 -134 L 92 -104 L 104 -138 L 128 -112 L 140 -150 L 150 -140 C 146 -280 128 -410 84 -480 Z" fill={lk.cape} {...st} />
        <path d="M -84 -480 C -130 -410 -150 -300 -158 -160 L -134 -126 C -126 -270 -110 -400 -70 -470 Z" fill={lk.capeLight} opacity={0.8} />
        <path d="M 84 -480 C 128 -410 146 -280 150 -140 L 128 -112 C 122 -260 110 -390 70 -470 Z" fill={lk.capeShade} />
      </g>
      {/* legs + boots */}
      <g transform={`rotate(${legSwing} -47 -215)`}>
        <rect x={-64} y={-140} width={32} height={66} fill={lk.skin} {...st} />
        <path d="M -98 -90 L -26 -90 L -22 -30 Q -20 0 -42 0 L -108 0 Q -120 -24 -96 -40 Z" fill={lk.boots} {...st} />
        <path d="M -60 -36 Q -30 -40 -22 -30 Q -20 0 -42 0 L -70 0 Z" fill={ART.brown} opacity={0.55} />
        <rect x={-102} y={-96} width={80} height={24} rx={7} fill={ART.bootsCuff} {...st} />
      </g>
      <g transform={`rotate(${-legSwing} 47 -215)`}>
        <rect x={32} y={-140} width={32} height={66} fill={lk.skin} {...st} />
        <path d="M 98 -90 L 26 -90 L 22 -30 Q 20 0 42 0 L 108 0 Q 120 -24 96 -40 Z" fill={lk.boots} {...st} />
        <path d="M 60 -36 Q 30 -40 22 -30 Q 20 0 42 0 L 108 0 Q 112 -10 104 -22 Z" fill={ART.brown} opacity={0.55} />
        <rect x={22} y={-96} width={80} height={24} rx={7} fill={ART.bootsCuff} {...st} />
      </g>
      {/* shorts */}
      <path d="M -88 -222 L 88 -222 L 92 -128 L 10 -128 L 0 -160 L -10 -128 L -92 -128 Z" fill={lk.shorts} {...st} />
      <path d="M 40 -222 L 88 -222 L 92 -128 L 50 -128 Z" fill={ART.shortsShade} />
      {lk.skirt ? (
        <g>
          <path d="M -98 -236 L 98 -236 L 128 -18 Q 0 4 -128 -18 Z" fill={lk.skirt} stroke={L} strokeWidth={W} strokeLinejoin="round" />
          <path d="M 40 -236 L 98 -236 L 128 -18 Q 90 -10 60 -8 Z" fill="#000" opacity={0.14} />
          <path d="M -50 -230 L -64 -14 M 0 -232 L 0 -6 M 50 -230 L 64 -14" stroke="#000" strokeOpacity={0.12} strokeWidth={5} />
        </g>
      ) : null}
      {/* tunic */}
      <path d="M -96 -470 L 96 -470 Q 104 -340 96 -212 L 8 -206 L 0 -244 L -8 -206 L -96 -212 Q -104 -340 -96 -470 Z" fill={lk.tunic} {...st} />
      <path d="M 50 -470 L 96 -470 Q 104 -340 96 -212 L 56 -209 Q 64 -340 50 -470 Z" fill={lk.tunicShade} />
      <path d="M -96 -320 L 96 -320 L 96 -300 L -96 -300 Z" fill={lk.tunicShade} opacity={0.5} />
      {/* V-neck + lacing */}
      <path d="M -24 -505 L 24 -505 L 0 -452 Z" fill={lk.skinShade} {...st} />
      <path d="M -14 -488 L 12 -470 M 14 -488 L -12 -470 M -12 -466 L 12 -450 M 12 -466 L -12 -450" stroke={ART.brown} strokeWidth={4.5} strokeLinecap="round" />
      {lk.apron ? <path d="M -70 -360 L 70 -360 L 84 -40 Q 0 -26 -84 -40 Z" fill={lk.apron} stroke={L} strokeWidth={W} strokeLinejoin="round" /> : null}
      <g opacity={lk.noSatchel ? 0 : 1}>
      {/* strap + satchel (strap: right shoulder -> left hip) */}
      <path d="M 52 -478 L -70 -300" stroke={ART.brown} strokeWidth={15} strokeLinecap="round" />
      <path d="M 52 -478 L -70 -300" stroke={L} strokeWidth={15} strokeOpacity={0} />
      <rect x={-128} y={-316} width={84} height={74} rx={12} fill={ART.leather} {...st} />
      <path d="M -128 -304 Q -128 -318 -114 -318 L -58 -318 Q -44 -318 -44 -304 L -44 -276 Q -86 -262 -128 -276 Z" fill={ART.brown} {...st} />
      <rect x={-92} y={-282} width={12} height={14} rx={3} fill={ART.brass} stroke={L} strokeWidth={2.5} />
      {/* belt */}
      <path d="M -100 -342 L 100 -342 L 100 -318 L -100 -318 Z" fill={ART.belt} {...st} />
      <rect x={-22} y={-350} width={44} height={40} rx={6} fill="none" stroke={ART.brass} strokeWidth={7} />
      <rect x={-22} y={-350} width={44} height={40} rx={6} fill="none" stroke={L} strokeWidth={1.5} />
      <line x1={-6} y1={-330} x2={14} y2={-330} stroke={ART.brass} strokeWidth={5} />
      </g>
      <g opacity={lk.noCape ? 0 : 1}>
      {/* cowl around shoulders, knot on wearer's left */}
      <path d="M -24 -506 Q -84 -512 -124 -456 Q -130 -430 -112 -420 Q -96 -448 -60 -452 Q -34 -470 -24 -506 Z" fill={lk.cape} {...st} />
      <path d="M -120 -440 Q -104 -455 -70 -458" stroke={lk.capeLight} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M 24 -506 Q 84 -512 124 -456 Q 130 -430 112 -420 Q 96 -448 60 -452 Q 42 -462 30 -480 Z" fill={lk.capeShade} {...st} />
      <path d="M 40 -474 L 32 -432 L 48 -440 L 58 -428 L 60 -470 Z" fill={lk.cape} {...st} />
      <circle cx={48} cy={-478} r={14} fill={lk.cape} {...st} />
      </g>
      {lk.crossbelts ? <g><path d="M -84 -470 L 84 -230 L 84 -196 L -84 -436 Z" fill={lk.crossbelts} {...st} /><path d="M 84 -470 L -84 -230 L -84 -196 L 84 -436 Z" fill={lk.crossbelts} {...st} /><circle cx={0} cy={-334} r={16} fill={ART.brass} {...st} /></g> : null}
      {lk.collar ? <Collar kind={lk.collar} /> : null}
      {/* arms */}
      <Arm x={-94} side={-1} raise={armL} look={lk} />
      <Arm x={94} side={1} raise={armR} look={lk} hold={holdRight} />
      {/* head */}
      <g>
        {[-1, 1].map((s) => (
          <g key={s}>
            <ellipse cx={s * 104} cy={-584} rx={24} ry={28} fill={lk.skin} {...st} />
            <path d={`M ${s * 100} -598 Q ${s * 112} -586 ${s * 102} -570`} stroke={lk.skinShade} strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        ))}
        <path d="M -98 -640 C -104 -548 -64 -496 0 -496 C 64 -496 104 -548 98 -640 C 92 -700 -92 -700 -98 -640 Z" fill={lk.skin} {...st} />
        <path d="M 60 -510 C 90 -530 102 -580 98 -640 L 92 -640 C 92 -584 80 -540 50 -514 Z" fill={lk.skinShade} opacity={0.7} />
        {expr === "happy" || expr === "shocked" ? (
          <>
            <ellipse cx={-66} cy={-540} rx={16} ry={9} fill={ART.blush} opacity={0.6} />
            <ellipse cx={66} cy={-540} rx={16} ry={9} fill={ART.blush} opacity={0.6} />
          </>
        ) : null}
        <Eye cx={-46} expr={expr} blink={blink} lookX={lookX} look={lk} left />
        <Eye cx={46} expr={expr} blink={blink} lookX={lookX} look={lk} left={false} />
        <path d="M -3 -560 Q 2 -553 5 -556" stroke={lk.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" />
        {lk.gaunt ? <path d="M -78 -580 Q -70 -540 -56 -520 M 78 -580 Q 70 -540 56 -520" stroke={lk.skinShade} strokeWidth={6} fill="none" strokeLinecap="round" /> : null}
        <Mouth expr={expr} talk={talk} />
        {lk.beard ? <path d="M -86 -590 C -90 -520 -50 -476 0 -472 C 50 -476 90 -520 86 -590 C 70 -540 40 -520 26 -540 Q 0 -548 -26 -540 C -40 -520 -70 -540 -86 -590 Z" fill={lk.facialHair ?? lk.hair} stroke={L} strokeWidth={W} strokeLinejoin="round" /> : null}
        {lk.mustache ? <path d="M -46 -548 Q -24 -566 0 -552 Q 24 -566 46 -548 Q 30 -540 0 -544 Q -30 -540 -46 -548 Z" fill={lk.facialHair ?? lk.hair} stroke={L} strokeWidth={3} strokeLinejoin="round" /> : null}
        {lk.glasses ? <g fill="none" stroke={L} strokeWidth={5}><circle cx={-46} cy={-596} r={36} /><circle cx={46} cy={-596} r={36} /><path d="M -10 -600 Q 0 -608 10 -600" /></g> : null}
        {/* front hair */}
        {lk.hat && ["scarf", "bonnet", "turban", "ushanka", "coif"].includes(lk.hat) ? (
          <path d="M -98 -640 Q -60 -690 0 -676 Q 60 -690 98 -640 Q 60 -660 0 -650 Q -60 -660 -98 -640 Z" fill={lk.hair} {...st} />
        ) : (<>
        <path d={spiky(HAIR)} fill={lk.hair} {...st} />
        {HAIR_STRANDS.map((d, i) => <path key={i} d={d} stroke={lk.hairMid} strokeWidth={9} fill="none" strokeLinecap="round" />)}
        </>)}
        <path d="M -150 -662 Q -130 -700 -164 -726 M -120 -780 Q -96 -770 -60 -762 M -38 -804 Q -24 -786 -4 -768 M 40 -796 Q 50 -782 58 -762 M 124 -774 Q 112 -752 104 -730"
          stroke={ART.hairRim} strokeWidth={3} fill="none" strokeLinecap="round" opacity={glow && !(lk.hat && ["scarf", "bonnet", "turban", "ushanka", "coif"].includes(lk.hat)) ? 0.9 : 0} />
        <Brows expr={expr} />
        {lk.helmet ? (
          <g>
            <path d="M -96 -700 Q -96 -800 0 -804 Q 96 -800 96 -700 Z" fill="#A9B0B8" {...st} />
            <path d="M 30 -800 Q 96 -790 96 -700 L 40 -700 Q 52 -760 30 -800 Z" fill="#7F878F" />
            <path d="M -150 -690 Q 0 -722 150 -690 L 140 -672 Q 0 -700 -140 -672 Z" fill="#8F979F" {...st} />
          </g>
        ) : null}
        {lk.hat ? <HatArt kind={lk.hat} color={lk.hatColor ?? ART.brown} band={lk.hatBand ?? ART.dark} /> : null}
        {expr === "shocked" && flourish ? (
          <path d="M 120 -760 L 136 -790 M 146 -742 L 176 -760 M 152 -712 L 186 -716" stroke={ART.glow} strokeWidth={7} strokeLinecap="round" />
        ) : null}
      </g>
    </svg>
  );
};
