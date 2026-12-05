// "World" renderer: 2.5D diorama worlds built with CSS 3D (no WebGL needed).
// Style target (owner's reference, Dec 2026): flat cardboard characters standing in a deep 3D set,
// perspective floor, long cast shadows, low-poly faceted backdrops, warm point light, crowds of extras,
// slow camera dollies, close-ups, thought bubbles, almost no on-screen text.
// Coordinates: x right, y up (we negate for CSS), z towards the camera. Units ~ px at depth 0.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { SPRITES } from "./castSprites";
import { serif } from "../PastPages/theme";

const FPS = 30;
const P = 1400; // CSS perspective
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.bezier(0.45, 0, 0.35, 1);

export type WCam = { x?: number; y?: number; z?: number; pitch?: number; yaw?: number };
export type WActor = { id: string; x: number; z: number; h?: number; flip?: boolean; at?: number; acts?: [number, "hop" | "nod" | "shake" | "lean" | "shiver"][]; talk?: [number, number][] };
export type WProp = { kind: string; x: number; z: number; s?: number; at?: number; drop?: boolean };
export type WBeat = {
  n: number; start: number; end: number; words: string;
  scene: string; cam0: WCam; cam1?: WCam; ease?: "io" | "lin" | "out";
  actors?: WActor[]; props?: WProp[]; crowd?: { n: number; z0: number; z1: number; x0?: number; x1?: number; seed?: string; ids?: string[]; h?: number };
  bubble?: { icon: string; x: number; z: number; y: number; at: number };
  title?: { top: string; main: string; at?: number };
  build?: [number, number];
};
export type WorldEp = { beats: WBeat[]; from?: number; to?: number };

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const camAt = (c0: WCam, c1: WCam | undefined, k: number) => {
  const c = c1 ?? c0; const g = (key: keyof WCam, d: number) => lerp(c0[key] ?? d, c[key] ?? c0[key] ?? d, k);
  return { x: g("x", 0), y: g("y", 170), z: g("z", 1100), pitch: g("pitch", 0), yaw: g("yaw", 0) };
};

// ---------- scene palettes ----------
type Pal = { sky: [string, string]; floor: string; floorDark: string; fog: string; light: string; lx: number; lz: number; ly: number; shadow: number; snow?: boolean; embers?: boolean; sun: [number, number] };
const PAL: Record<string, Pal> = {
  grave: { sky: ["#141A33", "#3A3550"], floor: "#3E3A44", floorDark: "#26232C", fog: "rgba(40,38,62,", light: "#FFB257", lx: 260, lz: -120, ly: 120, shadow: 0.55, sun: [-0.6, -1] },
  tyburn: { sky: ["#E9A36A", "#F6D2A0"], floor: "#A98A5C", floorDark: "#7E6644", fog: "rgba(240,190,140,", light: "#FFD9A0", lx: 0, lz: -2000, ly: 600, shadow: 0.45, sun: [0.9, -1.6] },
  anatomy: { sky: ["#2A1810", "#3E2416"], floor: "#5A3A26", floorDark: "#3A2418", fog: "rgba(40,22,14,", light: "#FFB257", lx: 0, lz: -300, ly: 260, shadow: 0.55, embers: true, sun: [0.4, -0.8] },
  cottage: { sky: ["#1E1A33", "#4A3A4A"], floor: "#4A4038", floorDark: "#2E2620", fog: "rgba(40,30,50,", light: "#FFC069", lx: 0, lz: -500, ly: 200, shadow: 0.5, sun: [-0.4, -1] },
  dark: { sky: ["#120B08", "#1E120C"], floor: "#2A1A12", floorDark: "#160E0A", fog: "rgba(18,11,8,", light: "#FDC265", lx: 0, lz: 0, ly: 300, shadow: 0.5, embers: true, sun: [0, -1] },
  wall: { sky: ["#5A3420", "#3A2014"], floor: "#4A2E1E", floorDark: "#2E1C12", fog: "rgba(30,16,10,", light: "#FFB257", lx: 0, lz: -200, ly: 300, shadow: 0.5, embers: true, sun: [0, -1] },
};

// ---------- 3D helpers ----------
const Obj: React.FC<{ x: number; y?: number; z: number; w: number; h: number; ry?: number; rx?: number; children?: React.ReactNode; style?: React.CSSProperties; origin?: string }> = ({ x, y = 0, z, w, h, ry = 0, rx = 0, children, style, origin = "50% 100%" }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: origin, transformStyle: "preserve-3d",
    transform: `translate3d(${x - w / 2}px, ${-y - h}px, ${z}px) rotateY(${ry}deg) rotateX(${rx}deg)`, ...style }}>{children}</div>
);
// a flat thing lying on the floor (x,z centre)
const FloorQuad: React.FC<{ x: number; z: number; w: number; d: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, z, w, d, children, style }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: w, height: d, transformOrigin: "50% 50%",
    transform: `translate3d(${x - w / 2}px, ${-d / 2}px, ${z}px) rotateX(90deg)`, ...style }}>{children}</div>
);
const svg = (w: number, h: number, inner: React.ReactNode) => <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{inner}</svg>;
const INK = "#2B1B12";

// low-poly faceted ridge (mountains / rock walls) drawn on a big far plane
const Ridge: React.FC<{ w: number; h: number; seed: string; base: string; light: string; dark: string; peaks?: number; snow?: boolean }> = ({ w, h, seed, base, light, dark, peaks = 7, snow }) => {
  const pts: [number, number][] = [[0, h]];
  for (let i = 0; i <= peaks * 2; i++) { const x = (i / (peaks * 2)) * w; const up = i % 2 === 1; pts.push([x, up ? h * (0.1 + random(`${seed}${i}`) * 0.35) : h * (0.45 + random(`${seed}v${i}`) * 0.25)]); }
  pts.push([w, h]);
  const facets = [];
  for (let i = 1; i < pts.length - 2; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const mx = (x0 + x1) / 2;
    facets.push(<polygon key={`a${i}`} points={`${x0},${y0} ${x1},${y1} ${mx},${h}`} fill={i % 2 ? light : base} />);
    facets.push(<polygon key={`b${i}`} points={`${x0},${y0} ${mx},${h} ${x0 - (x1 - x0) / 2},${h}`} fill={i % 2 ? base : dark} />);
    if (snow && y0 < h * 0.3) facets.push(<polygon key={`s${i}`} points={`${x0},${y0} ${x0 + 50},${y0 + 70} ${x0 - 40},${y0 + 60}`} fill="#EDE6DA" />);
  }
  return svg(w, h, <><polygon points={pts.map((p) => p.join(",")).join(" ")} fill={base} />{facets}</>);
};

// billboard character from the owner's sheet, with a long cast shadow on the floor
const Billboard: React.FC<{ a: WActor; t: number; pal: Pal; i: number; yaw: number }> = ({ a, t, pal, i, yaw }) => {
  const asp = SPRITES[a.id] ?? 0.5, h = a.h ?? 520, w = h * asp;
  const f = t * FPS; let dy = 0, rot = 0, dx = 0, sy = 1;
  if (a.at !== undefined) { const k = (t - a.at) * FPS; if (k < 0) return null; if (k < 10) { const q = Math.min(1, k / 7); dy += (1 - q * q) * 260; } }
  const br = Math.sin(f / 22 + i * 1.7); sy += br * 0.008;
  (a.acts ?? []).forEach(([at, act]) => { const k = (t - at) * FPS; if (k < 0) return;
    if (act === "hop" && k < 16) dy += Math.sin((k / 16) * Math.PI) * 50;
    if (act === "nod" && k < 14) rot += Math.sin((k / 14) * Math.PI) * 4;
    if (act === "shake" && k < 20) rot += Math.sin(k * 1.4) * 5 * (1 - k / 20);
    if (act === "shiver" && k < 30) dx += Math.sin(k * 2.2) * 5 * (1 - k / 30);
    if (act === "lean") rot += -7 * Math.min(1, k / 12) * (a.flip ? -1 : 1); });
  if ((a.talk ?? []).some(([x, y]) => t >= x && t < y)) { sy += Math.abs(Math.sin(f / 3)) * 0.03; rot += Math.sin(f / 7) * 2; }
  const src = staticFile(`cast/${a.id}.png`);
  const sx = pal.sun[0]; const len = 1.6;
  return <>
    {/* shadow: the sprite, blackened, laid on the floor and stretched away from the light */}
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "50% 100%", opacity: pal.shadow,
      transform: `translate3d(${a.x - w / 2}px, ${-h}px, ${a.z}px) rotateX(${-90}deg) scaleY(${len}) skewX(${-sx * 30}deg)` }}>
      <Img src={src} style={{ width: "100%", height: "100%", filter: "brightness(0) blur(2px)", transform: a.flip ? "scaleX(-1)" : undefined }} />
    </div>
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "50% 100%",
      transform: `translate3d(${a.x - w / 2 + dx}px, ${-h - dy}px, ${a.z}px) rotateY(${-yaw}deg) rotate(${rot}deg) scaleY(${sy})` }}>
      <Img src={src} style={{ width: "100%", height: "100%", transform: a.flip ? "scaleX(-1)" : undefined, filter: `drop-shadow(0 0 10px ${pal.light}55)` }} />
    </div>
  </>;
};

// ---------- props ----------
const PropArt: Record<string, (s: number, t: number) => { w: number; h: number; el: React.ReactNode; flat?: boolean }> = {
  stone: (s) => ({ w: 120 * s, h: 170 * s, el: svg(120 * s, 170 * s, <g transform={`scale(${s})`}><path d="M 8 170 L 8 50 Q 60 -10 112 50 L 112 170 Z" fill="#8A8290" stroke={INK} strokeWidth={5} /><path d="M 8 170 L 8 50 Q 30 22 60 18 L 60 170 Z" fill="#9C94A2" /><path d="M 35 80 L 85 80 M 35 104 L 85 104" stroke="#5E5666" strokeWidth={6} /></g>) }),
  cross: (s) => ({ w: 110 * s, h: 200 * s, el: svg(110 * s, 200 * s, <g transform={`scale(${s})`}><rect x={44} y={10} width={22} height={190} fill="#7A6A5A" stroke={INK} strokeWidth={5} /><rect x={10} y={50} width={90} height={22} fill="#7A6A5A" stroke={INK} strokeWidth={5} /></g>) }),
  sack: (s) => ({ w: 150 * s, h: 170 * s, el: svg(150 * s, 170 * s, <g transform={`scale(${s})`}><path d="M 8 170 Q -6 60 40 24 L 56 6 L 94 6 L 110 24 Q 156 60 142 170 Z" fill="#DCCCA8" stroke={INK} strokeWidth={5} /><path d="M 56 10 Q 75 26 94 10" stroke={INK} strokeWidth={6} fill="none" /><text x={75} y={112} fontFamily="Special Elite, monospace" fontSize={30} textAnchor="middle" fill={INK}>LIME</text></g>) }),
  spade: (s) => ({ w: 60 * s, h: 300 * s, el: svg(60 * s, 300 * s, <g transform={`scale(${s})`}><rect x={24} y={0} width={12} height={230} fill="#8E5733" stroke={INK} strokeWidth={4} /><path d="M 6 226 L 54 226 L 48 296 L 12 296 Z" fill="#9A9288" stroke={INK} strokeWidth={4} /></g>) }),
  lantern: (s, t) => ({ w: 70 * s, h: 110 * s, el: svg(70 * s, 110 * s, <g transform={`scale(${s})`}><circle cx={35} cy={62} r={60} fill="#FFB257" opacity={0.25 + Math.sin(t * 9) * 0.04} /><rect x={14} y={30} width={42} height={70} rx={6} fill="#FFD07A" stroke={INK} strokeWidth={5} /><path d="M 14 30 L 35 10 L 56 30" fill="#4A3A2A" stroke={INK} strokeWidth={5} /></g>) }),
  tree: (s) => ({ w: 300 * s, h: 520 * s, el: svg(300 * s, 520 * s, <g transform={`scale(${s})`}><rect x={136} y={360} width={28} height={160} fill="#4A3424" stroke={INK} strokeWidth={4} /><path d="M 150 0 L 290 380 L 10 380 Z" fill="#2E4434" stroke={INK} strokeWidth={4} /><path d="M 150 0 L 150 380 L 10 380 Z" fill="#3A5442" /></g>) }),
  deadtree: (s) => ({ w: 300 * s, h: 520 * s, el: svg(300 * s, 520 * s, <g transform={`scale(${s})`} stroke="#2A2030" strokeWidth={16} strokeLinecap="round" fill="none"><path d="M 150 520 L 150 200 L 90 90 M 150 260 L 230 140 L 260 80 M 150 320 L 70 250" /></g>) }),
  gallows: (s) => ({ w: 900 * s, h: 700 * s, el: svg(900 * s, 700 * s, <g transform={`scale(${s})`}>
    <rect x={60} y={80} width={46} height={620} fill="#6A4A30" stroke={INK} strokeWidth={6} /><rect x={794} y={80} width={46} height={620} fill="#6A4A30" stroke={INK} strokeWidth={6} />
    <rect x={428} y={40} width={46} height={660} fill="#5A3E28" stroke={INK} strokeWidth={6} /><rect x={30} y={40} width={840} height={56} fill="#7A5638" stroke={INK} strokeWidth={6} />
    <rect x={30} y={40} width={840} height={18} fill="#8E6A44" />
    {[220, 640].map((x) => <g key={x}><line x1={x} y1={96} x2={x} y2={260} stroke="#C99A5A" strokeWidth={10} /><ellipse cx={x} cy={290} rx={24} ry={32} fill="none" stroke="#C99A5A" strokeWidth={10} /></g>)}</g>) }),
  table: (s) => ({ w: 700 * s, h: 230 * s, el: svg(700 * s, 230 * s, <g transform={`scale(${s})`}><rect x={0} y={60} width={700} height={40} fill="#8E5733" stroke={INK} strokeWidth={6} /><rect x={30} y={100} width={30} height={130} fill="#6A4028" stroke={INK} strokeWidth={5} /><rect x={640} y={100} width={30} height={130} fill="#6A4028" stroke={INK} strokeWidth={5} /><path d="M 40 60 Q 350 10 660 60 Z" fill="#E8DCC4" stroke={INK} strokeWidth={5} /></g>) }),
  candle: (s, t) => ({ w: 60 * s, h: 140 * s, el: svg(60 * s, 140 * s, <g transform={`scale(${s})`}><circle cx={30} cy={40} r={44} fill="#FFB257" opacity={0.3} /><rect x={20} y={60} width={20} height={80} fill="#F2EADA" stroke={INK} strokeWidth={4} /><path d={`M 30 60 q ${-10 + Math.sin(t * 13) * 3} -22 0 -40 q 10 18 0 40`} fill="#FFCE6A" /></g>) }),
  skeleton: (s) => ({ w: 240 * s, h: 520 * s, el: svg(240 * s, 520 * s, <g transform={`scale(${s}) translate(120 0)`} stroke="#5A4A3A" strokeWidth={12} strokeLinecap="round" fill="none"><line x1={0} y1={-10} x2={0} y2={520} stroke="#4A3424" strokeWidth={8} /><circle cx={0} cy={70} r={50} fill="#F2EADA" stroke={INK} strokeWidth={6} /><line x1={0} y1={120} x2={0} y2={300} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M -64 ${150 + i * 34} Q 0 ${134 + i * 34} 64 ${150 + i * 34}`} />)}<path d="M -64 140 L -100 280 M 64 140 L 100 280 M -40 300 L -60 480 M 40 300 L 60 480" /></g>) }),
  cottage: (s) => ({ w: 900 * s, h: 700 * s, el: svg(900 * s, 700 * s, <g transform={`scale(${s})`}><path d="M 100 700 L 100 300 L 450 80 L 800 300 L 800 700 Z" fill="#7A5A44" stroke={INK} strokeWidth={6} /><path d="M 450 80 L 800 300 L 800 700 L 450 700 Z" fill="#6A4C38" /><path d="M 60 320 L 450 60 L 840 320" fill="none" stroke="#4A3226" strokeWidth={40} />
    <rect x={370} y={450} width={160} height={250} fill="#3A2418" stroke={INK} strokeWidth={6} />{[180, 600].map((x) => <g key={x}><rect x={x} y={400} width={120} height={110} fill="#FFCE6A" stroke={INK} strokeWidth={6} /><path d={`M ${x + 60} 400 L ${x + 60} 510 M ${x} 455 L ${x + 120} 455`} stroke={INK} strokeWidth={8} /></g>)}</g>) }),
  rope: (s, t) => ({ w: 400 * s, h: 900 * s, el: svg(400 * s, 900 * s, <g transform={`scale(${s}) rotate(${Math.sin(t * 1.6) * 3} 200 0)`}>
    <circle cx={200} cy={640} r={260} fill="#FDC265" opacity={0.18} />
    <path d="M 200 0 L 200 480" stroke="#B8894E" strokeWidth={26} strokeLinecap="round" /><path d="M 200 0 L 200 480" stroke="#8E6234" strokeWidth={26} strokeDasharray="12 18" />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={168} y={440 + i * 22} width={64} height={22} rx={10} fill="#C99A5A" stroke={INK} strokeWidth={4} />)}
    <ellipse cx={200} cy={690} rx={96} ry={118} fill="none" stroke="#B8894E" strokeWidth={26} /><ellipse cx={200} cy={690} rx={96} ry={118} fill="none" stroke="#8E6234" strokeWidth={26} strokeDasharray="12 18" /></g>) }),
  shroud: (s, t) => ({ w: 380 * s, h: 120 * s, el: svg(380 * s, 120 * s, <g transform={`scale(${s})`}><path d="M 10 30 Q 0 60 10 90 L 370 90 Q 380 60 370 30 Z" fill="#E8DCC4" stroke={INK} strokeWidth={5} /><path d="M 90 30 L 90 90 M 190 30 L 190 90 M 290 30 L 290 90" stroke="#B8A890" strokeWidth={6} /></g>) }),
  tugrope: (s) => ({ w: 1500 * s, h: 20 * s, el: <div style={{ width: "100%", height: "100%", background: "#B8894E", border: `3px solid ${INK}`, borderRadius: 10 }} /> }),
  hat: (s, t) => ({ w: 150 * s, h: 70 * s, el: svg(150 * s, 70 * s, <g transform={`scale(${s})`}><path d="M 0 60 Q 20 0 75 14 Q 130 0 150 60 Q 75 74 0 60 Z" fill="#2A1C16" stroke={INK} strokeWidth={5} /></g>) }),
};

const Particles: React.FC<{ f: number; kind: "snow" | "embers" | "dust" }> = ({ f, kind }) => <AbsoluteFill style={{ pointerEvents: "none" }}>{Array.from({ length: kind === "snow" ? 70 : 40 }, (_, i) => {
  const sp = 0.6 + random(`p${i}`) * 1.4, x = (random(`x${i}`) * 2000 + Math.sin(f / 30 + i) * 30) % 1920;
  const y = kind === "embers" ? (1080 - ((f * sp * 2 + random(`y${i}`) * 1080) % 1180)) : ((f * sp * 1.6 + random(`y${i}`) * 1080) % 1180) - 50;
  const r = kind === "snow" ? 3 + random(`r${i}`) * 4 : 2 + random(`r${i}`) * 3;
  return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: kind === "snow" ? "#F4F0F8" : "#FFC46A", opacity: kind === "snow" ? 0.8 : 0.4 + random(`o${i}`) * 0.5, boxShadow: kind === "snow" ? undefined : "0 0 8px #FFB257" }} />; })}</AbsoluteFill>;

const Bubble: React.FC<{ icon: string; f: number }> = ({ icon, f }) => {
  const k = Math.min(1, f / 8), sc = k < 1 ? k * 1.15 : 1 + Math.sin(f / 10) * 0.02;
  return <div style={{ transform: `scale(${sc})`, transformOrigin: "20% 100%" }}>{svg(260, 220, <g>
    <path d="M 70 150 C 20 150 10 90 50 76 C 40 30 100 10 130 36 C 160 6 230 20 222 70 C 262 90 240 150 196 146 C 180 172 110 176 70 150 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} />
    <circle cx={50} cy={182} r={14} fill="#FFFFFF" stroke={INK} strokeWidth={5} /><circle cx={28} cy={210} r={8} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
    <text x={136} y={118} fontSize={70} textAnchor="middle">{icon}</text></g>)}</div>;
};

// ---------- scenes: the fixed geometry of each world ----------
const SceneGeo: React.FC<{ scene: string; t: number; p: number }> = ({ scene, t, p }) => {
  const props = (list: WProp[]) => list.map((q, i) => { const a = PropArt[q.kind](q.s ?? 1, t); return <Obj key={i} x={q.x} z={q.z} w={a.w} h={a.h}>{a.el}</Obj>; });
  if (scene === "grave") return <>
    <Obj x={0} z={-4200} w={9000} h={1700} y={-120}><Ridge w={9000} h={1700} seed="gr" base="#2C2A44" light="#3A3858" dark="#22203A" snow /></Obj>
    <Obj x={-300} z={-2400} w={6000} h={700} y={-60}><Ridge w={6000} h={700} seed="gh" base="#2A2834" light="#36343F" dark="#201E28" peaks={9} /></Obj>
    {props([{ kind: "deadtree", x: -1300, z: -1500, s: 1.6 }, { kind: "stone", x: -900, z: -700 }, { kind: "cross", x: -620, z: -1100 }, { kind: "stone", x: 820, z: -900, s: 1.2 }, { kind: "cross", x: 1150, z: -500 }, { kind: "stone", x: 1300, z: -1400 }, { kind: "stone", x: -1250, z: -200, s: 0.9 }, { kind: "spade", x: 330, z: -60 }, { kind: "sack", x: 520, z: 60 }, { kind: "sack", x: 660, z: -60, s: 0.9 }, { kind: "lantern", x: -380, z: 40 }])}
    <FloorQuad x={60} z={-120} w={520} d={300}><div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#0E0A0A", border: `6px solid ${INK}` }}>
      <div style={{ position: "absolute", inset: `${50 - 46 * p}%`, borderRadius: "50%", background: "#EDE8DC", opacity: p > 0 ? 0.95 : 0 }} /></div></FloorQuad>
    <FloorQuad x={-120} z={-120} w={180} d={300}><div style={{ width: "100%", height: "100%", borderRadius: "40%", background: "#2A2018" }} /></FloorQuad>
  </>;
  if (scene === "tyburn") return <>
    <Obj x={0} z={-5000} w={11000} h={1300} y={-80}><Ridge w={11000} h={1300} seed="ty" base="#C9906A" light="#D9A47A" dark="#B07A58" peaks={10} /></Obj>
    {Array.from({ length: 14 }, (_, i) => <Obj key={i} x={-3200 + i * 480} z={-3000 - (i % 3) * 200} w={360} h={500 + (i % 4) * 120}><div style={{ width: "100%", height: "100%", background: "#B48466", border: `4px solid #8E6248`, clipPath: "polygon(0 22%, 50% 0, 100% 22%, 100% 100%, 0 100%)" }} /></Obj>)}
    {props([{ kind: "gallows", x: 0, z: -900, s: 1.3 }, { kind: "tree", x: -1700, z: -1800 }, { kind: "tree", x: 1900, z: -2000, s: 1.2 }])}
  </>;
  if (scene === "anatomy" || scene === "wall") return <>
    <Obj x={0} z={-1300} w={5000} h={1800}><div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg,#4A2C1C,#5A3622)", borderTop: `8px solid ${INK}` }}>
      {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: 120 + i * 400, top: 360, width: 300, height: 700, background: "#5E3A26", border: "8px solid #3A2418" }} />)}
      {Array.from({ length: 40 }, (_, i) => <div key={`c${i}`} style={{ position: "absolute", left: random(`cx${i}`) * 5000, top: random(`cy${i}`) * 1700, width: 60 + random(`cw${i}`) * 140, height: 30 + random(`ch${i}`) * 60, borderRadius: "50%", background: "rgba(30,16,10,0.18)" }} />)}
    </div></Obj>
    {scene === "anatomy" ? props([{ kind: "table", x: 0, z: -400, s: 1.2 }, { kind: "candle", x: -330, z: -380 }, { kind: "candle", x: 330, z: -380 }, { kind: "skeleton", x: 760, z: -900, s: 1.2 }]) : null}
  </>;
  if (scene === "cottage") return <>
    <Obj x={0} z={-4000} w={9000} h={1400} y={-100}><Ridge w={9000} h={1400} seed="co" base="#2C2A44" light="#3A3858" dark="#22203A" /></Obj>
    {props([{ kind: "cottage", x: 0, z: -900, s: 1.1 }, { kind: "tree", x: -900, z: -1300 }, { kind: "tree", x: 1000, z: -1500, s: 1.1 }])}
  </>;
  if (scene === "dark") return <Obj x={0} z={-2500} w={8000} h={3000}><div style={{ width: "100%", height: "100%", background: "radial-gradient(circle at 50% 70%, #3A2418 0%, #120B08 60%)" }} /></Obj>;
  return null;
};

const BeatView: React.FC<{ b: WBeat; dur: number }> = ({ b, dur }) => {
  const f = useCurrentFrame(); const t = f / FPS;
  const pal = PAL[b.scene] ?? PAL.dark;
  const k0 = Math.min(1, f / Math.max(1, dur)); const k = b.ease === "lin" ? k0 : b.ease === "out" ? Easing.out(Easing.cubic)(k0) : io(k0);
  const c = camAt(b.cam0, b.cam1, k);
  const p = b.build ? interpolate(t, b.build, [0, 1], clamp) : 1;
  const crowd: WActor[] = [];
  if (b.crowd) { const ids = b.crowd.ids ?? ["ned", "moll", "watchman", "hare", "grebell", "willis", "lamb", "breads"];
    for (let i = 0; i < b.crowd.n; i++) { const r = (s: string) => random(`${b.crowd!.seed ?? "c"}${s}${i}`);
      crowd.push({ id: ids[Math.floor(r("id") * ids.length)], x: lerp(b.crowd.x0 ?? -1600, b.crowd.x1 ?? 1600, r("x")), z: lerp(b.crowd.z0, b.crowd.z1, r("z")), h: (b.crowd.h ?? 440) * (0.9 + r("h") * 0.2), flip: r("f") > 0.5 }); } }
  const actors = [...crowd, ...(b.actors ?? [])].sort((a1, a2) => a1.z - a2.z);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${pal.sky[0]} 0%, ${pal.sky[1]} 70%)` }} />
      {b.scene === "grave" || b.scene === "cottage" ? <div style={{ position: "absolute", left: 1450, top: 120, width: 120, height: 120, borderRadius: 60, background: "#F3E2BF", boxShadow: "0 0 80px 30px rgba(243,226,191,0.25)" }} /> : null}
      <AbsoluteFill style={{ perspective: P, perspectiveOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", left: 960, top: 540, transformStyle: "preserve-3d",
          transform: `translateZ(${P}px) rotateX(${-c.pitch}deg) rotateY(${c.yaw}deg) translate3d(${-c.x}px, ${c.y}px, ${-c.z}px)` }}>
          <FloorQuad x={0} z={-3200} w={12000} d={7600}><div style={{ width: "100%", height: "100%", background: `radial-gradient(ellipse at 50% 75%, ${pal.floor} 0%, ${pal.floorDark} 70%)` }}>
            {Array.from({ length: 70 }, (_, i) => <div key={i} style={{ position: "absolute", left: random(`fx${i}`) * 12000, top: random(`fy${i}`) * 9000, width: 80 + random(`fw${i}`) * 220, height: 40 + random(`fh${i}`) * 90, borderRadius: "50%", background: "rgba(0,0,0,0.12)" }} />)}
          </div></FloorQuad>
          {/* warm pool of light on the floor */}
          <FloorQuad x={pal.lx} z={pal.lz} w={2600} d={2000}><div style={{ width: "100%", height: "100%", background: `radial-gradient(circle, ${pal.light}55 0%, ${pal.light}00 65%)` }} /></FloorQuad>
          <SceneGeo scene={b.scene} t={t} p={p} />
          {(b.props ?? []).map((q, i) => { const a = PropArt[q.kind](q.s ?? 1, t); const tt = t - (q.at ?? -9); if (tt < 0) return null;
            const dy = q.drop ? Math.max(0, 1 - tt * 4) ** 2 * 500 : 0; return <Obj key={`p${i}`} x={q.x} y={dy} z={q.z} w={a.w} h={a.h}>{a.el}</Obj>; })}
          {actors.map((a, i) => <Billboard key={`${a.id}${i}`} a={a} t={t} pal={pal} i={i} yaw={c.yaw} />)}
          {b.bubble && t >= b.bubble.at ? <Obj x={b.bubble.x} y={b.bubble.y} z={b.bubble.z} w={260} h={220}><Bubble icon={b.bubble.icon} f={(t - b.bubble.at) * FPS} /></Obj> : null}
        </div>
      </AbsoluteFill>
      {/* depth fog + vignette + warm grade */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${pal.fog}0) 0%, ${pal.fog}0.35) 38%, ${pal.fog}0) 60%)` }} />
      {pal.embers ? <Particles f={f} kind="embers" /> : b.scene === "grave" || b.scene === "cottage" ? <Particles f={f} kind="dust" /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      {b.title ? <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: serif, fontSize: 70, color: "#E0702A", textShadow: "0 5px 0 #6A2A10", opacity: interpolate(t, [(b.title.at ?? 0), (b.title.at ?? 0) + 0.25], [0, 1], clamp) }}>{b.title.top}</div>
        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 170, color: "#E0702A", letterSpacing: 4, WebkitTextStroke: "4px #5A2410",
          textShadow: "0 4px 0 #A8441A, 0 8px 0 #8A3414, 0 12px 0 #6A2A10, 0 18px 30px rgba(0,0,0,0.6)",
          transform: `scale(${interpolate(t, [(b.title.at ?? 0) + 0.1, (b.title.at ?? 0) + 0.4], [1.4, 1], { ...clamp, easing: Easing.out(Easing.back(2)) })})`,
          opacity: interpolate(t, [(b.title.at ?? 0) + 0.1, (b.title.at ?? 0) + 0.3], [0, 1], clamp) }}>{b.title.main}</div></AbsoluteFill> : null}
    </AbsoluteFill>
  );
};

export const WorldEpisode: React.FC<WorldEp> = ({ beats, from = 0 }) => (
  <AbsoluteFill style={{ background: "#120B08" }}>
    {beats.map((b, i) => {
      const s = Math.round((i === 0 ? 0 : b.start - from) * FPS); const nx = beats[i + 1];
      const e = Math.round(((nx ? nx.start : b.end + 0.4) - from) * FPS);
      return <Sequence key={b.n} from={s} durationInFrames={Math.max(1, e - s)} name={`${b.n} ${b.scene}`}><BeatView b={b} dur={e - s} /></Sequence>;
    })}
  </AbsoluteFill>
);
export const worldFrames = (ep: WorldEp) => Math.ceil(((ep.to ?? ep.beats[ep.beats.length - 1].end + 0.4) - (ep.from ?? 0)) * FPS);
