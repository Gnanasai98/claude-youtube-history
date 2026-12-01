import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { C, sans, typewriter } from "./theme";

// ── Paper texture + vignette laid over every scene ──────────
export const PaperOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  // tiny "film" jitter of the grain so it feels alive
  const seed = Math.floor(frame / 3) % 4;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", mixBlendMode: "multiply", opacity: 0.35 }}>
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} />
          <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.2  0 0 0 0.55 0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(60,35,15,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};

// ── Camera: slowly zooms / pans its children ─────────────────
export type Cam = { zoom: number; x: number; y: number };
export const Camera: React.FC<{
  from: Cam;
  to: Cam;
  duration: number;
  shake?: number;
  children: React.ReactNode;
}> = ({ from, to, duration, shake = 0, children }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.ease),
  });
  const zoom = from.zoom + (to.zoom - from.zoom) * t;
  const x = from.x + (to.x - from.x) * t + (shake ? (random(`sx${frame}`) - 0.5) * shake : 0);
  const y = from.y + (to.y - from.y) * t + (shake ? (random(`sy${frame}`) - 0.5) * shake : 0);
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom}) translate(${x}px, ${y}px)`, transformOrigin: "50% 50%" }}>
      {children}
    </AbsoluteFill>
  );
};

// ── A DC-9 style jet seen from the side (nose on the right) ──
export const Plane: React.FC<{
  width: number;
  gearDown?: boolean;
  windowGlow?: number; // 0..1 orange fire glow in windows
  rearGlow?: number; // 0..1 glow near the rear lavatory
  doorsOpen?: number; // 0..1
  style?: React.CSSProperties;
}> = ({ width, gearDown, windowGlow = 0, rearGlow = 0, doorsOpen = 0, style }) => {
  const frame = useCurrentFrame();
  const windows = [];
  for (let x = 120; x <= 470; x += 18) {
    const flick = windowGlow > 0 ? 0.75 + random(`w${x}-${Math.floor(frame / 2)}`) * 0.25 : 0;
    windows.push(
      <rect key={x} x={x} y={80} width={9} height={11} rx={4}
        fill={windowGlow > 0 ? `rgba(255,${150 + flick * 60},40,${windowGlow * flick})` : "#3B4A5E"} />,
    );
    if (windowGlow > 0 && windowGlow < 1) {
      windows.push(<rect key={`b${x}`} x={x} y={80} width={9} height={11} rx={4} fill="#3B4A5E" opacity={1 - windowGlow} />);
    }
  }
  return (
    <svg width={width} height={(width * 170) / 600} viewBox="0 0 600 170" style={{ overflow: "visible", ...style }}>
      <defs>
        <radialGradient id="rearglow">
          <stop offset="0%" stopColor="#FFB23E" stopOpacity={0.95} />
          <stop offset="60%" stopColor="#E2582A" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#E2582A" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* far wing */}
      <path d="M 300 100 L 345 100 L 290 74 L 268 74 Z" fill="#9AA0A6" />
      {gearDown ? (
        <g stroke="#333" strokeWidth={4}>
          <line x1={300} y1={112} x2={300} y2={140} />
          <line x1={520} y1={112} x2={520} y2={140} />
          <circle cx={300} cy={145} r={8} fill="#222" />
          <circle cx={520} cy={145} r={7} fill="#222" />
        </g>
      ) : null}
      {/* fuselage */}
      <path d="M 40 70 L 470 70 Q 560 72 595 96 Q 565 116 470 116 L 70 116 Q 25 110 8 92 Q 18 74 40 70 Z" fill="#F4F1EA" stroke="#B9B2A3" strokeWidth={2} />
      <path d="M 20 96 L 590 96 L 585 104 L 30 104 Z" fill={C.brick} />
      {windows}
      <path d="M 548 80 L 572 82 L 580 92 L 552 90 Z" fill="#2E3B4E" />
      {/* doors */}
      <rect x={505} y={74} width={20} height={36} rx={3} fill="none" stroke="#B9B2A3" strokeWidth={2} />
      <rect x={505} y={74} width={20} height={36} rx={3} fill="#F4F1EA" stroke="#9c9586" strokeWidth={2}
        style={{ transform: `translateX(${doorsOpen * 24}px)` }} />
      {doorsOpen > 0 ? <rect x={505} y={74} width={20 * Math.min(1, doorsOpen)} height={36} fill="#FFDFA0" opacity={0.9} /> : null}
      {/* rear lavatory glow */}
      {rearGlow > 0 ? <circle cx={78} cy={92} r={46} fill="url(#rearglow)" opacity={rearGlow} /> : null}
      {/* tail */}
      <path d="M 30 72 L 92 72 L 58 8 L 30 8 Z" fill={C.brick} />
      <rect x={10} y={4} width={80} height={9} rx={4} fill="#D9D4C8" />
      {/* engine */}
      <ellipse cx={118} cy={60} rx={44} ry={13} fill="#C9C4B8" stroke="#9c9586" strokeWidth={2} />
      <rect x={150} y={52} width={10} height={16} rx={3} fill="#6E6A62" />
      <rect x={110} y={68} width={18} height={8} fill="#C9C4B8" />
      {/* near wing */}
      <path d="M 280 104 L 350 104 L 262 150 L 232 150 Z" fill="#B8B3A8" stroke="#9c9586" strokeWidth={2} />
    </svg>
  );
};

// ── Smoke layer coming down from the ceiling ─────────────────
export const Smoke: React.FC<{ bottom: number; opacity?: number; top?: number; color?: string }> = ({
  bottom,
  opacity = 0.88,
  top = -200,
  color = "60,55,52",
}) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const puffs = [];
  for (let i = 0; i < 16; i++) {
    const px = ((i * 157 + frame * (0.8 + (i % 3) * 0.4)) % (width + 400)) - 200;
    const r = 110 + (i % 4) * 40;
    puffs.push(
      <div key={i} style={{
        position: "absolute", left: px - r, top: bottom - r * 0.9 + Math.sin(frame / 20 + i) * 15,
        width: r * 2, height: r * 1.6, borderRadius: "50%", background: `rgba(${color},${opacity * 0.9})`, filter: "blur(28px)",
      }} />,
    );
  }
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top, height: Math.max(0, bottom - top), background: `linear-gradient(rgba(${color},${opacity}) 0%, rgba(${color},${opacity * 0.95}) 85%, rgba(${color},0) 100%)`, filter: "blur(6px)" }} />
      {puffs}
    </AbsoluteFill>
  );
};

// ── EXIT sign ────────────────────────────────────────────────
export const ExitSign: React.FC<{ scale?: number; glow?: number; style?: React.CSSProperties }> = ({ scale = 1, glow = 1, style }) => (
  <div style={{
    position: "absolute", width: 170 * scale, height: 64 * scale, background: "#1D1A18", borderRadius: 8 * scale,
    display: "flex", alignItems: "center", justifyContent: "center", border: `${3 * scale}px solid #555`,
    boxShadow: `0 0 ${50 * scale * glow}px rgba(230,70,50,${0.7 * glow})`, ...style,
  }}>
    <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 42 * scale, letterSpacing: 6 * scale, color: `rgba(240,80,60,${0.4 + 0.6 * glow})` }}>EXIT</span>
  </div>
);

// ── Inside the cabin: wall, windows, bins, floor ─────────────
export const CabinInterior: React.FC<{ floorY?: number; seats?: boolean; door?: "left" | "none"; exitGlow?: number; floorLights?: number }> = ({
  floorY = 900,
  seats = true,
  door = "none",
  exitGlow = 1,
  floorLights = 0,
}) => {
  const windows = [];
  for (let x = 120; x < 1920; x += 230) {
    windows.push(
      <div key={x} style={{ position: "absolute", left: x, top: 330, width: 70, height: 95, borderRadius: 34, background: "linear-gradient(#9FC3DA, #E8D6A8)", border: "8px solid #D8CBB0" }} />,
    );
  }
  const seatEls = [];
  if (seats) {
    for (let x = 60; x < 1920; x += 230) {
      seatEls.push(
        <div key={x} style={{ position: "absolute", left: x, top: floorY - 330, width: 120, height: 260, borderRadius: "40px 40px 10px 10px", background: C.steel, boxShadow: "inset -14px 0 0 rgba(0,0,0,0.15)" }} />,
      );
    }
  }
  const lights = [];
  for (let i = 0; i < 24; i++) {
    const x = 1880 - i * 80;
    const on = floorLights * 24 > i ? 1 : 0;
    lights.push(<div key={i} style={{ position: "absolute", left: x, top: floorY - 8, width: 36, height: 8, borderRadius: 4, background: on ? "#FFE28A" : "#6b5a46", boxShadow: on ? "0 0 22px 6px rgba(255,210,110,0.9)" : "none" }} />);
  }
  return (
    <AbsoluteFill style={{ background: "#E9DCC0" }}>
      {/* overhead bins */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 230, background: "#D4C4A2", borderBottom: "14px solid #BCA982" }} />
      {[...Array(9)].map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 20 + i * 230, top: 40, width: 200, height: 150, borderRadius: 16, border: "4px solid #BCA982" }} />
      ))}
      {windows}
      {door === "left" ? (
        <>
          <div style={{ position: "absolute", left: 40, top: 290, width: 230, height: floorY - 290, background: "linear-gradient(#FFF4D6, #FFE3A3)", border: "12px solid #B9A57E", borderRadius: "30px 30px 0 0", boxShadow: "0 0 80px rgba(255,220,150,0.8)" }} />
          <ExitSign scale={1.1} glow={exitGlow} style={{ left: 60, top: 240 }} />
        </>
      ) : null}
      {seatEls}
      <div style={{ position: "absolute", left: 0, right: 0, top: floorY, bottom: 0, background: C.brown }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: floorY, height: 10, background: "#4E2F1D" }} />
      {lights}
    </AbsoluteFill>
  );
};

// ── Text helpers ─────────────────────────────────────────────
export const Stamp: React.FC<{ text: string; progress: number; color?: string; style?: React.CSSProperties; size?: number }> = ({
  text, progress, color = C.brick, style, size = 56,
}) => {
  const s = interpolate(progress, [0, 1], [2.2, 1]);
  return (
    <div style={{
      position: "absolute", fontFamily: typewriter, fontSize: size, color, border: `6px solid ${color}`, padding: "10px 26px",
      borderRadius: 10, transform: `scale(${s}) rotate(-8deg)`, opacity: Math.min(1, progress * 1.5), letterSpacing: 3,
      background: "rgba(251,243,226,0.6)", whiteSpace: "nowrap", ...style,
    }}>{text}</div>
  );
};

export const Label: React.FC<{ children: React.ReactNode; progress: number; style?: React.CSSProperties; size?: number; color?: string }> = ({
  children, progress, style, size = 44, color = C.charcoal,
}) => (
  <div style={{
    position: "absolute", fontFamily: typewriter, fontSize: size, color, opacity: progress,
    transform: `translateY(${(1 - progress) * 20}px)`, whiteSpace: "nowrap", ...style,
  }}>{children}</div>
);
