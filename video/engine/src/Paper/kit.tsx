import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, Easing } from "remotion";
import { serif } from "../PastPages/theme";

export const INK = "#2B1B12";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1) });
export const back = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });

// ---------- low-poly pieces (two-tone facets + ink outline) ----------
export const Mountain: React.FC<{ x: number; base: number; w: number; h: number; light: string; dark: string; snow?: boolean }> = ({ x, base, w, h, light, dark, snow }) => {
  const px = x + w * 0.08, py = base - h;
  return (
    <g>
      <polygon points={`${x - w / 2},${base} ${px},${py} ${x + w / 2},${base}`} fill={light} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={`${px},${py} ${x + w / 2},${base} ${x + w * 0.12},${base}`} fill={dark} />
      <polygon points={`${px},${py} ${x - w * 0.18},${base} ${x - w * 0.02},${base - h * 0.45}`} fill={light} opacity={0.6} />
      {snow ? <polygon points={`${px},${py} ${px - w * 0.12},${py + h * 0.26} ${px - w * 0.03},${py + h * 0.2} ${px + w * 0.04},${py + h * 0.3} ${px + w * 0.1},${py + h * 0.22}`} fill="#F7EBD3" stroke={INK} strokeWidth={3} strokeLinejoin="round" /> : null}
    </g>
  );
};

export const Pine: React.FC<{ x: number; base: number; h: number; light?: string; dark?: string }> = ({ x, base, h, light = "#4E6B3A", dark = "#344A27" }) => {
  const w = h * 0.5;
  return (
    <g>
      <rect x={x - h * 0.04} y={base - h * 0.18} width={h * 0.08} height={h * 0.18} fill="#5A3A26" stroke={INK} strokeWidth={3} />
      {[0, 1, 2].map((i) => {
        const tb = base - h * 0.15 - i * h * 0.25, tw = w * (1 - i * 0.22), th = h * 0.42;
        return (
          <g key={i}>
            <polygon points={`${x - tw / 2},${tb} ${x},${tb - th} ${x + tw / 2},${tb}`} fill={light} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
            <polygon points={`${x},${tb - th} ${x + tw / 2},${tb} ${x + tw * 0.06},${tb}`} fill={dark} />
          </g>
        );
      })}
    </g>
  );
};

export const Tower: React.FC<{ x: number; base: number; w: number; h: number; light?: string; dark?: string; lit?: number }> = ({ x, base, w, h, light = "#C9774A", dark = "#9A5434", lit = 0 }) => {
  const top = base - h;
  const cren = [];
  for (let i = 0; i < 4; i++) cren.push(<rect key={i} x={x - w / 2 + (i * w) / 3.5} y={top - w * 0.18} width={w / 7} height={w * 0.2} fill={light} stroke={INK} strokeWidth={3} />);
  return (
    <g>
      {cren}
      <rect x={x - w / 2} y={top} width={w} height={h} fill={light} stroke={INK} strokeWidth={4} />
      <rect x={x + w * 0.08} y={top} width={w * 0.42} height={h} fill={dark} />
      {[0.2, 0.45, 0.7].map((k, i) => (
        <rect key={i} x={x - w * 0.12} y={top + h * k} width={w * 0.16} height={w * 0.3} rx={w * 0.08} fill={lit > 0 ? `rgba(255,${190 - i * 20},80,${0.5 + lit * 0.5})` : INK} stroke={INK} strokeWidth={2.5} />
      ))}
    </g>
  );
};

export const Wall: React.FC<{ x0: number; x1: number; base: number; h: number; gateX?: number }> = ({ x0, x1, base, h, gateX }) => {
  const merl = [];
  for (let x = x0; x < x1 - 10; x += 44) merl.push(<rect key={x} x={x} y={base - h - 22} width={24} height={24} fill="#D69A62" stroke={INK} strokeWidth={3} />);
  return (
    <g>
      {merl}
      <rect x={x0} y={base - h} width={x1 - x0} height={h} fill="#D69A62" stroke={INK} strokeWidth={4} />
      <rect x={x0} y={base - h * 0.35} width={x1 - x0} height={h * 0.35} fill="#B9774A" />
      {gateX !== undefined ? (
        <g>
          <path d={`M ${gateX - 60} ${base} L ${gateX - 60} ${base - h * 0.62} Q ${gateX} ${base - h * 0.98} ${gateX + 60} ${base - h * 0.62} L ${gateX + 60} ${base} Z`} fill="#3A2418" stroke={INK} strokeWidth={4} />
          <path d={`M ${gateX - 60} ${base - h * 0.62} Q ${gateX} ${base - h * 0.98} ${gateX + 60} ${base - h * 0.62}`} fill="none" stroke="#F3B45A" strokeWidth={3} opacity={0.6} />
        </g>
      ) : null}
    </g>
  );
};

export const Bucket: React.FC<{ size?: number; glow?: number }> = ({ size = 1, glow = 0 }) => (
  <g transform={`scale(${size})`} style={{ filter: glow ? `drop-shadow(0 0 ${30 * glow}px rgba(255,190,90,${0.9 * glow}))` : undefined }}>
    <path d="M -46 -84 Q 0 -150 46 -84" stroke="#4B4F55" strokeWidth={7} fill="none" />
    <polygon points="-52,-84 52,-84 40,0 -40,0" fill="#B07A45" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <polygon points="8,-84 52,-84 40,0 6,0" fill="#8E5C30" />
    {[-30, -12, 8, 26].map((x) => <line key={x} x1={x} y1={-84} x2={x * 0.8} y2={0} stroke="#6E4524" strokeWidth={3} />)}
    <polygon points="-50,-70 50,-70 49,-60 -49,-60" fill="#4B4F55" stroke={INK} strokeWidth={3} />
    <polygon points="-43,-20 43,-20 42,-10 -42,-10" fill="#4B4F55" stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={-84} rx={52} ry={10} fill="#5E3A1F" stroke={INK} strokeWidth={4} />
  </g>
);

export const Well: React.FC<{ x: number; base: number }> = ({ x, base }) => (
  <g transform={`translate(${x} ${base})`}>
    <rect x={-150} y={-330} width={22} height={240} fill="#7A4E2C" stroke={INK} strokeWidth={4} />
    <rect x={128} y={-330} width={22} height={240} fill="#5E3A1F" stroke={INK} strokeWidth={4} />
    <polygon points="-190,-320 0,-420 190,-320 170,-300 0,-388 -170,-300" fill="#A8301F" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <polygon points="0,-420 190,-320 170,-300 0,-388" fill="#7A1F14" />
    <rect x={-150} y={-270} width={300} height={14} fill="#5E3A1F" stroke={INK} strokeWidth={3} />
    {[0, 1, 2].map((r) =>
      [0, 1, 2, 3, 4].map((c) => {
        const w = 68, h = 40, ox = -170 + c * w + (r % 2 ? 34 : 0) - (r % 2 ? 34 : 0) * (c === 4 ? 1 : 0);
        return <polygon key={`${r}${c}`} points={`${ox},${-h * (r + 1)} ${ox + w - 4},${-h * (r + 1) + 2} ${ox + w - 2},${-h * r - 2} ${ox + 2},${-h * r}`}
          fill={(r + c) % 2 ? "#9C9488" : "#B7AE9F"} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />;
      })
    )}
    <ellipse cx={0} cy={-122} rx={172} ry={20} fill="#2A1C14" stroke={INK} strokeWidth={4} />
  </g>
);

// ---------- book ----------
export const PageSurface: React.FC<{ top: number }> = ({ top }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F3E2BF" /><stop offset="1" stopColor="#D9BE8E" /></linearGradient>
      <linearGradient id="spine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="rgba(80,45,20,0)" /><stop offset="0.5" stopColor="rgba(80,45,20,0.45)" /><stop offset="1" stopColor="rgba(80,45,20,0)" /></linearGradient>
    </defs>
    <polygon points={`-40,1100 260,${top} 1660,${top} 1960,1100`} fill="url(#pg)" stroke={INK} strokeWidth={5} />
    <polygon points={`-40,1100 260,${top} 250,${top - 12} -60,1100`} fill="#C9A273" stroke={INK} strokeWidth={3} />
    <polygon points={`1960,1100 1660,${top} 1670,${top - 12} 1980,1100`} fill="#C9A273" stroke={INK} strokeWidth={3} />
    <polygon points={`900,1100 940,${top} 980,${top} 1020,1100`} fill="url(#spine)" />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const y = top + 40 + i * 28;
      return <line key={i} x1={360 - i * 25} y1={y} x2={860} y2={y} stroke="rgba(90,58,38,0.18)" strokeWidth={3} />;
    })}
  </svg>
);

// pop-up layer: folds up from the page like a paper standee
export const PopUp: React.FC<{ at: number; children: React.ReactNode; originY?: number; depth?: number; drift?: number }> = ({ at, children, originY = 900, depth = 0, drift = 0 }) => {
  const f = useCurrentFrame();
  const p = back(f, at, at + 20);
  return (
    <AbsoluteFill style={{ transformOrigin: `50% ${originY}px`, transform: `translateX(${drift * depth}px) perspective(1400px) rotateX(${(1 - p) * 88}deg)`, opacity: f < at ? 0 : 1 }}>
      {children}
    </AbsoluteFill>
  );
};

// ---------- wax seal ----------
export const WaxSeal: React.FC<{ text: string; sub?: string; size?: number; at: number; x: number; y: number; rot?: number }> = ({ text, sub, size = 200, at, x, y, rot = -8 }) => {
  const f = useCurrentFrame();
  const p = back(f, at, at + 12);
  if (f < at) return null;
  const pts: string[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2, r = 100 + (i % 2 ? 6 : -4) + random(`s${i}${text}`) * 8;
    pts.push(`${Math.cos(a) * r},${Math.sin(a) * r}`);
  }
  const sc = interpolate(p, [0, 1], [1.7, 1]);
  return (
    <svg viewBox="-120 -120 240 240" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, overflow: "visible",
      transform: `scale(${sc}) rotate(${rot}deg)`, opacity: Math.min(1, p * 2), filter: "drop-shadow(5px 7px 0 rgba(20,8,4,0.4)) drop-shadow(0 0 14px rgba(255,120,60,0.35))" }}>
      <defs><radialGradient id={`wx${text}`} cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#D8432F" /><stop offset="0.6" stopColor="#A3221C" /><stop offset="1" stopColor="#6E1410" /></radialGradient></defs>
      <polygon points={pts.join(" ")} fill={`url(#wx${text})`} stroke="#4A0E0A" strokeWidth={3} />
      <circle r={74} fill="none" stroke="#6E1410" strokeWidth={6} />
      <circle r={74} fill="none" stroke="#E8735E" strokeWidth={2} opacity={0.6} transform="translate(-2 -2)" />
      <text y={sub ? 6 : 18} textAnchor="middle" fontFamily={serif} fontWeight={900} fontSize={text.length > 3 ? 46 : 58} fill="#F6C7A8" style={{ paintOrder: "stroke" }} stroke="#5A0E0A" strokeWidth={3}>{text}</text>
      {sub ? <text y={44} textAnchor="middle" fontFamily={serif} fontWeight={700} fontSize={20} fill="#F6C7A8" letterSpacing={3}>{sub}</text> : null}
    </svg>
  );
};

// ---------- atmosphere ----------
export const Dust: React.FC<{ n?: number; color?: string; seed?: string }> = ({ n = 46, color = "255,196,110", seed = "d" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const r1 = random(`${seed}x${i}`), r2 = random(`${seed}y${i}`), r3 = random(`${seed}s${i}`);
        const speed = 0.4 + r3 * 1.1;
        const y = ((r2 * 1200 - f * speed) % 1200 + 1200) % 1200 - 60;
        const x = r1 * 1920 + Math.sin(f / (30 + r3 * 40) + i) * 30;
        const s = 3 + r3 * 7;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(f / (12 + r1 * 20) + i));
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%",
          background: `rgba(${color},${tw})`, boxShadow: `0 0 ${s * 3}px ${s}px rgba(${color},${tw * 0.6})` }} />;
      })}
    </AbsoluteFill>
  );
};

export const Lantern: React.FC<{ x?: string; y?: string; strength?: number }> = ({ x = "30%", y = "35%", strength = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen",
    background: `radial-gradient(circle at ${x} ${y}, rgba(255,170,70,${0.35 * strength}) 0%, rgba(255,120,40,${0.12 * strength}) 30%, rgba(0,0,0,0) 60%)` }} />
);

export const Vignette: React.FC<{ k?: number }> = ({ k = 0.75 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(15,6,2,${k}) 100%)` }} />
);

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.13, mixBlendMode: "multiply" }}>
      <svg width="100%" height="100%">
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(f / 3) % 6} /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.1  0 0 0 1.4 -0.2" /></filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

// page-turn: reveals the incoming scene behind a sweeping page edge with a curl band
export const PageTurn: React.FC<{ p: number }> = ({ p }) => {
  if (p <= 0 || p >= 1) return null;
  const ex = interpolate(p, [0, 1], [2150, -350]);
  const tilt = 160;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: ex - 200, top: -200, width: 220, height: 1480, transformOrigin: "50% 50%", transform: `rotate(${Math.atan2(2 * tilt, 1080) * 57.3}deg)`,
        background: "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(40,20,8,0.45) 30%, #F7EBD3 55%, #D9BE8E 80%, rgba(40,20,8,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};
export const turnClip = (p: number) => {
  const ex = interpolate(p, [0, 1], [2150, -350]);
  const tilt = 160;
  return `polygon(${ex + tilt}px 0px, 2000px 0px, 2000px 1080px, ${ex - tilt}px 1080px)`;
};
