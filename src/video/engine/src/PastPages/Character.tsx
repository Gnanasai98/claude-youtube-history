import React from "react";
import { C } from "./theme";

// ─────────────────────────────────────────────────────────────
// A stickman character in the "Past Pages" style:
// big head, expressive face, simple clothes, bendy arms & legs.
// Everything is drawn with SVG so it stays sharp at any size.
// ─────────────────────────────────────────────────────────────

export type Expression =
  | "neutral"
  | "smile"
  | "worried"
  | "concerned"
  | "surprised"
  | "determined"
  | "thoughtful";

export type Hair = "sidePart" | "messy" | "bun" | "wavyLong" | "none";

export type Outfit = {
  jacket: string; // torso + sleeves
  shirt?: string; // shown in the middle of an open jacket
  tie?: string;
  pants: string;
  shoes?: string;
  skirt?: boolean;
  scarf?: string;
  cuffStripes?: boolean; // gold stripes on sleeves (captain)
  epaulettes?: boolean;
  shortSleeves?: boolean;
  belt?: string;
  reflective?: boolean; // responder stripes
  skirtColor?: string;
};

/** Angles in degrees. 0 = pointing straight down, positive = towards screen right. */
export type Pose = {
  la: [number, number]; // left arm: upper, forearm (relative)
  ra: [number, number];
  ll: [number, number]; // left leg: thigh, shin (relative)
  rl: [number, number];
  drop?: number; // how far the body sinks (crouching)
  lean?: number; // body lean in degrees
  head?: number; // head tilt in degrees
};

export type Hat = "captain" | "helmet" | "headset" | "crown" | "hood" | "cap" | "kettle" | "brim" | "skullcap" | "kerchief" | "none";

export type CharacterProps = {
  x: number; // where the feet are, in px
  y: number;
  height: number; // total height in px
  outfit: Outfit;
  hair?: Hair;
  hat?: Hat;
  glasses?: boolean;
  mustache?: boolean;
  earrings?: boolean;
  expression?: Expression;
  pose: Pose;
  talking?: boolean;
  frame: number; // used for blinking and talking
  flip?: boolean; // face the other way
  seed?: number; // makes blinking differ between characters
  prop?: "clipboard" | "napkin" | "none";
  silhouette?: string; // draw the whole character in one colour
  style?: React.CSSProperties;
};

const VB_W = 240;
const VB_H = 320;

const rad = (d: number) => (d * Math.PI) / 180;
const limb = (x: number, y: number, a1: number, l1: number, a2: number, l2: number) => {
  const x1 = x + Math.sin(rad(a1)) * l1;
  const y1 = y + Math.cos(rad(a1)) * l1;
  const x2 = x1 + Math.sin(rad(a1 + a2)) * l2;
  const y2 = y1 + Math.cos(rad(a1 + a2)) * l2;
  return { x1, y1, x2, y2, d: `M ${x} ${y} L ${x1} ${y1} L ${x2} ${y2}` };
};

// ── Ready-made poses ─────────────────────────────────────────
export const poses = {
  stand: (): Pose => ({ la: [-10, 4], ra: [10, -4], ll: [-4, 0], rl: [4, 0] }),
  talk: (f: number): Pose => ({
    la: [-10, 4],
    ra: [35 + Math.sin(f / 7) * 12, 70 + Math.sin(f / 5) * 20],
    ll: [-4, 0],
    rl: [4, 0],
    head: Math.sin(f / 11) * 3,
  }),
  explain: (f: number): Pose => ({
    la: [-30 - Math.sin(f / 6) * 8, -60],
    ra: [40 + Math.sin(f / 7) * 10, 70],
    ll: [-5, 0],
    rl: [5, 0],
    head: Math.sin(f / 13) * 4,
  }),
  point: (up = 0): Pose => ({ la: [-10, 4], ra: [95 + up, 5], ll: [-4, 0], rl: [5, 0], lean: 3 }),
  handOut: (): Pose => ({ la: [-10, 4], ra: [55, 35], ll: [-4, 0], rl: [5, 0], lean: 4 }),
  think: (): Pose => ({ la: [15, 120], ra: [-25, 160], ll: [-4, 0], rl: [4, 0], head: 6 }),
  clipboard: (f: number): Pose => ({
    la: [-5, 115],
    ra: [20, 80 + Math.sin(f / 9) * 6],
    ll: [-4, 0],
    rl: [4, 0],
    head: -4,
  }),
  walk: (f: number, speed = 1, amp = 1): Pose => {
    const s = Math.sin((f / 30) * Math.PI * 2 * 1.6 * speed);
    return {
      la: [-6 - 22 * s * amp, 10],
      ra: [6 + 22 * s * amp, -10],
      ll: [-4 + 24 * s * amp, Math.max(0, -30 * s) * amp],
      rl: [4 - 24 * s * amp, Math.max(0, 30 * s) * amp],
      drop: Math.abs(s) * -3,
      lean: 4 * amp,
    };
  },
  run: (f: number): Pose => {
    const s = Math.sin((f / 30) * Math.PI * 2 * 2.4);
    return {
      la: [-40 * s, 70],
      ra: [40 * s, 70],
      ll: [-40 * s, Math.max(0, -60 * s)],
      rl: [40 * s, Math.max(0, 60 * s)],
      drop: 4 + Math.abs(s) * -6,
      lean: 10,
    };
  },
  crouch: (f: number, cough = true): Pose => ({
    la: [-25, 30],
    ra: cough ? [15, 165 + Math.sin(f / 4) * 4] : [25, -30],
    ll: [-45, 85],
    rl: [45, -85],
    drop: 20,
    lean: 6,
    head: 8 + (cough ? Math.sin(f / 4) * 3 : 0),
  }),
  brace: (): Pose => ({ la: [-150, -40], ra: [150, 40], ll: [-40, 80], rl: [40, -80], drop: 20, head: 18, lean: 18 }),
  wave: (f: number): Pose => ({ la: [-10, 4], ra: [140, 25 + Math.sin(f / 3) * 25], ll: [-4, 0], rl: [4, 0] }),
};

/** Smoothly blend between two poses (t = 0..1). */
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const m = (p: number, q: number) => p + (q - p) * t;
  const m2 = (p: [number, number], q: [number, number]): [number, number] => [m(p[0], q[0]), m(p[1], q[1])];
  return {
    la: m2(a.la, b.la),
    ra: m2(a.ra, b.ra),
    ll: m2(a.ll, b.ll),
    rl: m2(a.rl, b.rl),
    drop: m(a.drop ?? 0, b.drop ?? 0),
    lean: m(a.lean ?? 0, b.lean ?? 0),
    head: m(a.head ?? 0, b.head ?? 0),
  };
};

// ── Ready-made characters from the design sheet ──────────────
export const outfits = {
  narrator: { jacket: C.brown, shirt: C.cream, pants: C.charcoal } as Outfit,
  captain: { jacket: C.navy, shirt: C.white, tie: C.charcoal, pants: C.navy, cuffStripes: true } as Outfit,
  firstOfficer: { jacket: C.white, tie: C.charcoal, pants: C.charcoal, epaulettes: true, shortSleeves: true } as Outfit,
  investigator: { jacket: "#A98458", shirt: C.cream, tie: C.brick, pants: C.charcoal } as Outfit,
  crew: { jacket: C.navy, shirt: C.white, scarf: C.brick, pants: C.navy, skirt: true } as Outfit,
  passengerF: { jacket: C.cream, pants: C.steel, shortSleeves: true } as Outfit,
  passengerM: { jacket: C.steel, pants: C.charcoal, belt: C.brown } as Outfit,
  passengerOlive: { jacket: C.olive, shirt: C.cream, pants: C.charcoal } as Outfit,
  mechanic: { jacket: "#5C7FA3", pants: "#5C7FA3", belt: C.brown } as Outfit,
  responder: { jacket: "#F2C230", pants: "#F2C230", reflective: true, belt: C.charcoal } as Outfit,
};

export const Character: React.FC<CharacterProps> = ({
  x,
  y,
  height,
  outfit,
  hair = "sidePart",
  hat = "none",
  glasses,
  mustache,
  earrings,
  expression = "neutral",
  pose,
  talking,
  frame,
  flip,
  seed = 0,
  prop = "none",
  silhouette,
  style,
}) => {
  const width = (height * VB_W) / VB_H;
  const sil = silhouette;
  const col = (c: string) => sil ?? c;
  const skin = col(C.skin);
  const hairC = col(C.hair);
  const ink = sil ?? "#2A1A12";
  const shoe = col(outfit.shoes ?? "#2B2422");

  const drop = pose.drop ?? 0;
  const hipY = -78 + drop;
  const shoulderY = -158 + drop;
  const headY = -212 + drop;

  // Blinking: closes eyes for 4 frames every ~3.5 s
  const blinkCycle = (frame + seed * 37) % 105;
  const eyeOpen = blinkCycle < 4 ? 0.12 : 1;

  // Mouth opening while talking
  const talkOpen = talking ? Math.max(0, Math.sin(frame * 1.3 + seed) * 0.5 + Math.sin(frame * 0.7) * 0.5) : 0;

  const legL = limb(-12, hipY, pose.ll[0], 40, pose.ll[1], 40);
  const legR = limb(12, hipY, pose.rl[0], 40, pose.rl[1], 40);
  const armL = limb(-27, shoulderY + 8, pose.la[0], 36, pose.la[1], 34);
  const armR = limb(27, shoulderY + 8, pose.ra[0], 36, pose.ra[1], 34);

  const legColor = outfit.skirt ? col(outfit.skirtColor ?? C.navy) : col(outfit.pants);
  const sleeve = col(outfit.jacket);
  const lower = outfit.shortSleeves ? skin : sleeve;

  const arm = (a: ReturnType<typeof limb>, key: string, front: boolean) => (
    <g key={key}>
      <path d={`M ${a.d.split("L")[0].slice(2)} L ${a.x1} ${a.y1}`} stroke={sleeve} strokeWidth={15} strokeLinecap="round" fill="none" />
      <path d={`M ${a.x1} ${a.y1} L ${a.x2} ${a.y2}`} stroke={lower} strokeWidth={outfit.shortSleeves ? 11 : 14} strokeLinecap="round" fill="none" />
      {outfit.shortSleeves ? (
        <circle cx={a.x1} cy={a.y1} r={7.5} fill={sleeve} />
      ) : null}
      {outfit.cuffStripes && !sil ? (
        <circle cx={a.x1 + (a.x2 - a.x1) * 0.78} cy={a.y1 + (a.y2 - a.y1) * 0.78} r={7.5} fill="none" stroke={C.mustard} strokeWidth={2.5} />
      ) : null}
      <circle cx={a.x2} cy={a.y2} r={front ? 8 : 7.5} fill={skin} />
    </g>
  );

  const leg = (l: ReturnType<typeof limb>, key: string) => (
    <g key={key}>
      <path d={l.d} stroke={legColor} strokeWidth={outfit.skirt ? 11 : 16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx={l.x2 + (l.x2 < 0 ? -3 : 3)} cy={l.y2 + 3} rx={11} ry={6} fill={shoe} />
    </g>
  );

  const hx = 0;
  const brow = (() => {
    switch (expression) {
      case "worried":
      case "concerned":
        return { l: `M -27 ${headY - 14} L -10 ${headY - 20}`, r: `M 27 ${headY - 14} L 10 ${headY - 20}` };
      case "determined":
        return { l: `M -27 ${headY - 21} L -9 ${headY - 15}`, r: `M 27 ${headY - 21} L 9 ${headY - 15}` };
      case "surprised":
        return { l: `M -27 ${headY - 22} Q -18 ${headY - 29} -9 ${headY - 23}`, r: `M 27 ${headY - 22} Q 18 ${headY - 29} 9 ${headY - 23}` };
      case "thoughtful":
        return { l: `M -27 ${headY - 17} L -9 ${headY - 17}`, r: `M 27 ${headY - 24} Q 18 ${headY - 26} 9 ${headY - 21}` };
      default:
        return { l: `M -27 ${headY - 18} Q -18 ${headY - 22} -9 ${headY - 19}`, r: `M 27 ${headY - 18} Q 18 ${headY - 22} 9 ${headY - 19}` };
    }
  })();

  const mouthY = headY + 27;
  const mouth = (() => {
    if (talkOpen > 0.15 || expression === "surprised") {
      const o = expression === "surprised" ? 1 : talkOpen;
      return <ellipse cx={hx + 2} cy={mouthY + 1} rx={6 + o * 2} ry={2 + o * 6} fill="#7A2E22" />;
    }
    switch (expression) {
      case "smile":
        return <path d={`M -9 ${mouthY - 2} Q 2 ${mouthY + 9} 12 ${mouthY - 2}`} stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
      case "worried":
      case "concerned":
        return <path d={`M -7 ${mouthY + 4} Q 2 ${mouthY - 3} 10 ${mouthY + 4}`} stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
      case "determined":
        return <path d={`M -7 ${mouthY + 1} L 10 ${mouthY}`} stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
      default:
        return <path d={`M -7 ${mouthY} Q 2 ${mouthY + 5} 10 ${mouthY - 1}`} stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
    }
  })();

  const hairBack =
    hair === "wavyLong" ? (
      <path
        d={`M -50 ${headY - 10} C -70 ${headY + 40}, -45 ${headY + 70}, -62 ${headY + 110} C -40 ${headY + 120}, -20 ${headY + 95}, -20 ${headY + 60}
            L 20 ${headY + 60} C 20 ${headY + 95}, 40 ${headY + 120}, 62 ${headY + 110} C 45 ${headY + 70}, 70 ${headY + 40}, 50 ${headY - 10} Z`}
        fill={hairC}
      />
    ) : null;

  const hairFront = (() => {
    const t = headY;
    switch (hair) {
      case "sidePart":
        return (
          <path
            d={`M -50 ${t + 8} C -58 ${t - 45}, -10 ${t - 70}, 30 ${t - 52} C 58 ${t - 40}, 60 ${t - 10}, 50 ${t + 10}
                C 44 ${t - 14}, 30 ${t - 26}, 8 ${t - 27} C -6 ${t - 26}, -20 ${t - 20}, -28 ${t - 8} C -34 ${t - 16}, -42 ${t - 6}, -50 ${t + 8} Z`}
            fill={hairC}
          />
        );
      case "messy":
        return (
          <path
            d={`M -50 ${t + 6} C -60 ${t - 30}, -40 ${t - 62}, -10 ${t - 58} L -2 ${t - 70} L 10 ${t - 56} L 30 ${t - 64} L 30 ${t - 48}
                C 55 ${t - 40}, 60 ${t - 10}, 50 ${t + 8} C 42 ${t - 16}, 26 ${t - 30}, 0 ${t - 28} C -20 ${t - 24}, -40 ${t - 12}, -50 ${t + 6} Z`}
            fill={hairC}
          />
        );
      case "bun":
        return (
          <g>
            <circle cx={4} cy={t - 56} r={19} fill={hairC} />
            <path
              d={`M -50 ${t + 8} C -56 ${t - 40}, -20 ${t - 56}, 6 ${t - 52} C 40 ${t - 50}, 58 ${t - 30}, 50 ${t + 8}
                  C 40 ${t - 18}, 20 ${t - 30}, 2 ${t - 30} C -18 ${t - 28}, -40 ${t - 14}, -50 ${t + 8} Z`}
              fill={hairC}
            />
          </g>
        );
      case "wavyLong":
        return (
          <path
            d={`M -52 ${t + 14} C -62 ${t - 40}, -20 ${t - 60}, 8 ${t - 54} C 46 ${t - 50}, 62 ${t - 20}, 52 ${t + 14}
                C 44 ${t - 12}, 30 ${t - 26}, 14 ${t - 30} C 0 ${t - 18}, -24 ${t - 16}, -38 ${t - 4} C -44 ${t + 2}, -48 ${t + 8}, -52 ${t + 14} Z`}
            fill={hairC}
          />
        );
      default:
        return null;
    }
  })();

  const hatEl = (() => {
    const t = headY;
    switch (hat) {
      case "captain":
        return (
          <g>
            <path d={`M -48 ${t - 26} C -52 ${t - 62}, 52 ${t - 62}, 48 ${t - 26} Z`} fill={col(C.navy)} />
            <rect x={-48} y={t - 32} width={96} height={12} rx={4} fill={col("#141c30")} />
            <path d={`M -38 ${t - 20} Q 8 ${t - 8} 50 ${t - 22} L 48 ${t - 26} L -40 ${t - 26} Z`} fill={col("#0d1220")} />
            {!sil ? <path d={`M -8 ${t - 46} L 0 ${t - 38} L 8 ${t - 46} L 14 ${t - 44} L 0 ${t - 32} L -14 ${t - 44} Z`} fill={C.mustard} /> : null}
          </g>
        );
      case "helmet":
        return (
          <g>
            <path d={`M -50 ${t - 14} C -54 ${t - 72}, 54 ${t - 72}, 50 ${t - 14} Z`} fill={col("#F2C230")} />
            <rect x={-60} y={t - 20} width={120} height={10} rx={5} fill={col("#D9A81C")} />
          </g>
        );
      case "crown":
        return (
          <g>
            <path d={`M -40 ${t - 30} L -44 ${t - 74} L -22 ${t - 52} L 0 ${t - 82} L 22 ${t - 52} L 44 ${t - 74} L 40 ${t - 30} Z`} fill={col(C.mustard)} />
            {!sil ? <circle cx={0} cy={t - 44} r={6} fill={C.brick} /> : null}
          </g>
        );
      case "hood":
        return (
          <path d={`M -56 ${t + 30} C -66 ${t - 40}, -30 ${t - 74}, 4 ${t - 72} C 44 ${t - 70}, 66 ${t - 36}, 56 ${t + 30}
                    C 50 ${t - 10}, 36 ${t - 32}, 2 ${t - 34} C -32 ${t - 32}, -50 ${t - 10}, -56 ${t + 30} Z`} fill={col("#7A5A3A")} />
        );
      case "cap":
        return <path d={`M -50 ${t - 14} C -56 ${t - 66}, 52 ${t - 70}, 50 ${t - 14} C 20 ${t - 26}, -20 ${t - 26}, -50 ${t - 14} Z`} fill={col(C.olive)} />;
      case "kerchief":
        return <path d={`M -52 ${t - 4} C -56 ${t - 64}, 54 ${t - 66}, 52 ${t - 4} C 30 ${t - 26}, -30 ${t - 26}, -52 ${t - 4} Z`} fill={col(C.cream)} />;
      case "skullcap":
        return <path d={`M -34 ${t - 40} C -30 ${t - 64}, 30 ${t - 64}, 34 ${t - 40} Z`} fill={col(C.brick)} />;
      case "kettle":
        return (
          <g>
            <path d={`M -42 ${t - 24} C -44 ${t - 76}, 44 ${t - 76}, 42 ${t - 24} Z`} fill={col("#8C8F94")} />
            <ellipse cx={0} cy={t - 24} rx={68} ry={9} fill={col("#6E7176")} />
          </g>
        );
      case "brim":
        return (
          <g>
            <path d={`M -36 ${t - 30} L -30 ${t - 84} L 30 ${t - 84} L 36 ${t - 30} Z`} fill={col(C.charcoal)} />
            <ellipse cx={0} cy={t - 30} rx={74} ry={10} fill={col("#1F1C1A")} />
          </g>
        );
      case "headset":
        return (
          <g>
            <path d={`M -48 ${t} C -50 ${t - 70}, 50 ${t - 70}, 48 ${t}`} stroke={col("#2B2B2B")} strokeWidth={6} fill="none" />
            <rect x={-58} y={t - 10} width={16} height={26} rx={7} fill={col("#2B2B2B")} />
            <rect x={42} y={t - 10} width={16} height={26} rx={7} fill={col("#2B2B2B")} />
          </g>
        );
      default:
        return null;
    }
  })();

  // torso shape
  const narrow = outfit.skirt ? 4 : 0;
  const torso = `M ${-28 + narrow} ${shoulderY} Q 0 ${shoulderY - 6} ${28 - narrow} ${shoulderY}
                 L ${24 - narrow} ${hipY + 4} Q 0 ${hipY + 8} ${-24 + narrow} ${hipY + 4} Z`;

  const lean = pose.lean ?? 0;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`${-VB_W / 2} ${-VB_H + 12} ${VB_W} ${VB_H}`}
      style={{
        position: "absolute",
        left: x - width / 2,
        top: y - height * ((VB_H - 12) / VB_H),
        overflow: "visible",
        transform: flip ? "scaleX(-1)" : undefined,
        ...style,
      }}
    >
      {/* soft ground shadow */}
      {!sil ? <ellipse cx={0} cy={4} rx={40} ry={7} fill="rgba(60,35,20,0.18)" /> : null}

      {leg(legL, "ll")}
      {leg(legR, "rl")}

      <g transform={`rotate(${lean} 0 ${hipY})`}>
        {hairBack ? <g transform={`rotate(${pose.head ?? 0} 0 ${headY + 40})`}>{hairBack}</g> : null}
        {arm(armL, "la", false)}

        {/* body */}
        <path d={torso} fill={sleeve} />
        {outfit.shirt && !sil ? (
          <path d={`M -9 ${shoulderY - 2} L 9 ${shoulderY - 2} L 4 ${shoulderY + 44} L -4 ${shoulderY + 44} Z`} fill={outfit.shirt} />
        ) : null}
        {outfit.tie && !sil ? (
          <path d={`M -3 ${shoulderY} L 3 ${shoulderY} L 5 ${shoulderY + 36} L 0 ${shoulderY + 44} L -5 ${shoulderY + 36} Z`} fill={outfit.tie} />
        ) : null}
        {outfit.epaulettes && !sil ? (
          <>
            <rect x={-28} y={shoulderY - 1} width={14} height={6} rx={2} fill={C.navy} />
            <rect x={14} y={shoulderY - 1} width={14} height={6} rx={2} fill={C.navy} />
          </>
        ) : null}
        {outfit.cuffStripes && !sil ? (
          <>
            <circle cx={-13} cy={shoulderY + 22} r={2.5} fill={C.mustard} />
            <circle cx={-13} cy={shoulderY + 38} r={2.5} fill={C.mustard} />
            <circle cx={13} cy={shoulderY + 22} r={2.5} fill={C.mustard} />
            <circle cx={13} cy={shoulderY + 38} r={2.5} fill={C.mustard} />
          </>
        ) : null}
        {outfit.belt && !sil ? <rect x={-25} y={hipY - 6} width={50} height={8} fill={outfit.belt} /> : null}
        {outfit.reflective && !sil ? (
          <>
            <rect x={-26} y={shoulderY + 40} width={52} height={7} fill="#D8D8D0" />
            <rect x={-26} y={shoulderY + 55} width={52} height={7} fill="#D8D8D0" />
          </>
        ) : null}
        {outfit.skirt ? (
          <path d={`M -24 ${hipY - 4} L 24 ${hipY - 4} L 30 ${hipY + 30} L -30 ${hipY + 30} Z`} fill={col(outfit.skirtColor ?? C.navy)} />
        ) : null}
        {outfit.scarf && !sil ? (
          <path d={`M -12 ${shoulderY - 2} L 12 ${shoulderY - 2} L 2 ${shoulderY + 10} L 10 ${shoulderY + 24} L 0 ${shoulderY + 14} L -8 ${shoulderY + 22} L -2 ${shoulderY + 10} Z`} fill={outfit.scarf} />
        ) : null}

        {/* neck + head */}
        <g transform={`rotate(${pose.head ?? 0} 0 ${headY + 40})`}>
          <rect x={-7} y={headY + 36} width={14} height={14} fill={skin} />
          <ellipse cx={-46} cy={headY + 2} rx={7} ry={9} fill={col(C.skinShade)} />
          <ellipse cx={46} cy={headY + 2} rx={7} ry={9} fill={col(C.skinShade)} />
          {earrings && !sil ? (
            <>
              <circle cx={-46} cy={headY + 14} r={4} fill="none" stroke={C.mustard} strokeWidth={2.5} />
              <circle cx={46} cy={headY + 14} r={4} fill="none" stroke={C.mustard} strokeWidth={2.5} />
            </>
          ) : null}
          <ellipse cx={0} cy={headY} rx={46} ry={48} fill={skin} />
          {!sil ? (
            <>
              {/* eyes */}
              <g transform={`translate(0 ${headY - 4}) scale(1 ${eyeOpen}) translate(0 ${-(headY - 4)})`}>
                <ellipse cx={-17} cy={headY - 4} rx={7} ry={9.5} fill={ink} />
                <ellipse cx={19} cy={headY - 4} rx={7} ry={9.5} fill={ink} />
                <circle cx={-15} cy={headY - 8} r={2.6} fill="white" />
                <circle cx={21} cy={headY - 8} r={2.6} fill="white" />
              </g>
              <path d={brow.l} stroke={ink} strokeWidth={4} strokeLinecap="round" fill="none" />
              <path d={brow.r} stroke={ink} strokeWidth={4} strokeLinecap="round" fill="none" />
              <path d={`M 3 ${headY + 8} Q 7 ${headY + 14} 2 ${headY + 15}`} stroke={C.skinShade} strokeWidth={2.5} fill="none" strokeLinecap="round" />
              {mustache ? <path d={`M -14 ${headY + 22} Q 2 ${headY + 14} 18 ${headY + 22} Q 2 ${headY + 20} -14 ${headY + 22} Z`} fill={hairC} stroke={hairC} strokeWidth={5} /> : null}
              {mouth}
              <ellipse cx={-28} cy={headY + 14} rx={6} ry={3.5} fill="#E9A48A" opacity={0.5} />
              <ellipse cx={30} cy={headY + 14} rx={6} ry={3.5} fill="#E9A48A" opacity={0.5} />
              {glasses ? (
                <g stroke={ink} strokeWidth={3} fill="none">
                  <circle cx={-17} cy={headY - 4} r={13} />
                  <circle cx={19} cy={headY - 4} r={13} />
                  <path d={`M -4 ${headY - 6} L 6 ${headY - 6}`} />
                </g>
              ) : null}
            </>
          ) : null}
          {hairFront}
          {hatEl}
        </g>

        {arm(armR, "ra", true)}
        {prop === "clipboard" ? (
          <g transform={`translate(${armR.x2 - 4} ${armR.y2 - 30}) rotate(-8)`}>
            <rect x={-20} y={0} width={42} height={54} rx={3} fill={col("#9B6B3C")} />
            {!sil ? (
              <>
                <rect x={-15} y={6} width={32} height={42} fill={C.cream} />
                <rect x={-8} y={-4} width={18} height={8} rx={2} fill="#777" />
                <path d="M -10 16 H 12 M -10 24 H 12 M -10 32 H 6" stroke="#999" strokeWidth={2} />
              </>
            ) : null}
          </g>
        ) : null}
        {prop === "napkin" ? (
          <rect x={armR.x2 - 2} y={armR.y2 - 16} width={20} height={16} rx={2} fill={col(C.white)} stroke="#ccc" strokeWidth={1} transform={`rotate(-10 ${armR.x2} ${armR.y2})`} />
        ) : null}
      </g>
    </svg>
  );
};
