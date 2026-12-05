// 30-second background test for "The Most Ridiculous Flying Machines Before the Wright Brothers".
// Mixes (1) richer code-drawn multiplane worlds (parallax layers, god rays, fog, dust, grain, camera moves)
// with (2) real public-domain art from Wikimedia Commons, restyled to the channel's amber duotone and
// animated with parallax. Characters are the sharp vector SheetRig. Placeholder TTS voice.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { SheetRig, SExpr, SLook } from "./SheetRig";
import { CAST } from "./sheetCast";
import { serif, typewriter } from "../PastPages/theme";

const FPS = 30;
export const FLY_TEST_FRAMES = Math.round(32.6 * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.bezier(0.45, 0, 0.35, 1);
const INK = "#2A1A12";
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
const pop = (t: number, at: number) => Easing.out(Easing.back(2.2))(ramp(t, at, at + 0.35));

// ---------- extra looks for this episode (one line each) ----------
const base = { skin: "#F1C9A0", hair: "#3A2A20", hat: "none", hairStyle: "short", waist: "#E8DCC0", breeches: "#D8CCB0", stockings: "#EEE8DC", nose: "point", expr: "neutral" } as const;
const LOOK: Record<string, SLook> = {
  reporter: { ...CAST.scott, coat: "#3E4A5A", coatDark: "#2C3644", expr: "neutral" },
  degen: { ...base, coat: "#6A4A34", coatDark: "#4E3626", waist: "#C8A860", breeches: "#4A3A2C", stockings: "#3E3630", hairStyle: "slick", hair: "#2A1E16", expr: "scheming", nose: "bulb" },
  noble: { ...CAST.wild, hold: "none", expr: "smile" },
  monk: { ...base, coat: "#6A5440", coatDark: "#4A3A2C", robe: true, hairStyle: "bald", hair: "#5A4A3A", collar: "none", expr: "neutral" },
  abbot: { ...base, coat: "#2E2A2E", coatDark: "#1E1A1E", robe: true, chain: true, hairStyle: "bald", hair: "#8A8278", collar: "none", expr: "smile", nose: "bulb" },
  langley: { ...base, coat: "#2E2A2E", coatDark: "#1E1A1E", waist: "#3E3A3E", breeches: "#2A262A", stockings: "#2A262A", hairStyle: "bald", hair: "#D8D2C8", beard: true, expr: "worried", nose: "bulb" },
  ned: CAST.ned,
};

// ---------- multiplane camera ----------
type Cam = { x: number; y: number; z: number; r?: number };
const camAt = (c0: Cam, c1: Cam, k: number): Cam => ({ x: lerp(c0.x, c1.x, k), y: lerp(c0.y, c1.y, k), z: lerp(c0.z, c1.z, k), r: lerp(c0.r ?? 0, c1.r ?? 0, k) });
const Layer: React.FC<{ d: number; cam: Cam; children: React.ReactNode; style?: React.CSSProperties }> = ({ d, cam, children, style }) => (
  <AbsoluteFill style={{ transformOrigin: "50% 62%", transform: `translate(${-cam.x * d}px, ${-cam.y * d}px) scale(${1 + cam.z * d}) rotate(${(cam.r ?? 0) * d}deg)`, ...style }}>{children}</AbsoluteFill>
);
const S: React.FC<{ w: number; h: number; x?: number; y?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, x = 0, y = 0, children, style }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: x, top: y, overflow: "visible", ...style }}>{children}</svg>
);

// ---------- atmosphere ----------
const Sky: React.FC<{ top: string; mid: string; low: string; sun?: [number, number, string, number] }> = ({ top, mid, low, sun }) => <>
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${mid} 55%, ${low} 78%)` }} />
  {sun ? <div style={{ position: "absolute", left: sun[0] - sun[3], top: sun[1] - sun[3], width: sun[3] * 2, height: sun[3] * 2, borderRadius: "50%", background: sun[2], boxShadow: `0 0 120px 60px ${sun[2]}66, 0 0 400px 200px ${sun[2]}33` }} /> : null}
</>;
const Rays: React.FC<{ x: number; y: number; t: number; color?: string; op?: number }> = ({ x, y, t, color = "255,214,150", op = 0.13 }) => (
  <AbsoluteFill style={{ mixBlendMode: "screen", filter: "blur(10px)", opacity: 1,
    background: `repeating-conic-gradient(from ${t * 2.5}deg at ${x}px ${y}px, rgba(${color},${op}) 0deg 2.2deg, rgba(${color},0) 2.2deg 7deg, rgba(${color},${op * 0.6}) 7deg 8deg, rgba(${color},0) 8deg 13deg)`,
    WebkitMaskImage: `radial-gradient(circle at ${x}px ${y}px, black 0%, rgba(0,0,0,0.6) 35%, transparent 75%)` }} />
);
const Fog: React.FC<{ y: number; h: number; color: string; t: number; speed?: number; op?: number }> = ({ y, h, color, t, speed = 20, op = 0.55 }) => (
  <div style={{ position: "absolute", left: -600 + ((t * speed) % 600), top: y, width: 3200, height: h, opacity: op, filter: "blur(18px)",
    background: `radial-gradient(ellipse 18% 50% at 12% 50%, ${color} 0%, transparent 100%), radial-gradient(ellipse 22% 45% at 38% 55%, ${color} 0%, transparent 100%), radial-gradient(ellipse 20% 50% at 63% 45%, ${color} 0%, transparent 100%), radial-gradient(ellipse 24% 50% at 88% 52%, ${color} 0%, transparent 100%), linear-gradient(180deg, transparent, ${color} 50%, transparent)` }} />
);
// dust / sparks with depth: far ones small and sharp, near ones big, soft bokeh
const Dust: React.FC<{ t: number; cam: Cam; n?: number; color?: string; rise?: boolean; seed?: string }> = ({ t, cam, n = 46, color = "#FFC878", rise = false, seed = "d" }) => <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
  {Array.from({ length: n }, (_, i) => {
    const r = (s: string) => random(`${seed}${s}${i}`); const d = 0.2 + r("d") * 1.4;
    const sp = (rise ? -1 : 0.35) * (14 + r("s") * 30) * d;
    const x = ((r("x") * 2300 + Math.sin(t * 0.6 + i) * 40 * d - cam.x * d) % 2300 + 2300) % 2300 - 190;
    const y = ((r("y") * 1300 + t * sp - cam.y * d) % 1300 + 1300) % 1300 - 110;
    const sz = 2 + d * d * 7, blur = d > 1.2 ? (d - 1.2) * 14 : 0, tw = 0.55 + 0.45 * Math.sin(t * (2 + r("w") * 3) + i);
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: sz * 2, height: sz * 2, borderRadius: "50%", background: color, opacity: (0.25 + r("o") * 0.55) * tw * (d > 1.2 ? 0.45 : 1), filter: blur ? `blur(${blur}px)` : undefined, boxShadow: `0 0 ${6 + sz * 2}px ${color}` }} />;
  })}</AbsoluteFill>;
const Grain: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.22, pointerEvents: "none" }}>
    <svg width={1920} height={1080}><filter id={`gr${f % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 6} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1920} height={1080} filter={`url(#gr${f % 6})`} /></svg>
  </AbsoluteFill>
);
const Grade: React.FC<{ warm?: number }> = ({ warm = 0.12 }) => <>
  <AbsoluteFill style={{ background: `rgba(255,150,60,${warm})`, mixBlendMode: "soft-light" }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 50%, rgba(10,5,2,0.62) 100%)" }} />
</>;

// low-poly ridge
const Ridge: React.FC<{ w: number; h: number; seed: string; base: string; light: string; dark: string; peaks?: number; y?: number; x?: number; amp?: number }> = ({ w, h, seed, base, light, dark, peaks = 8, y = 0, x = -200, amp = 0.4 }) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= peaks * 2; i++) { const px = (i / (peaks * 2)) * w; const up = i % 2 === 1; pts.push([px, up ? h * (0.08 + random(`${seed}${i}`) * amp) : h * (0.35 + random(`${seed}v${i}`) * 0.25)]); }
  const facets: React.ReactNode[] = [];
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; const mx = (x0 + x1) / 2 + (random(`${seed}m${i}`) - 0.5) * 60;
    facets.push(<polygon key={`a${i}`} points={`${x0},${y0} ${x1},${y1} ${mx},${h}`} fill={y1 < y0 ? light : base} />);
    facets.push(<polygon key={`b${i}`} points={`${x0},${y0} ${mx},${h} ${x0},${h}`} fill={y1 < y0 ? base : dark} />); }
  return <S w={w} h={h} x={x} y={y}><polygon points={`0,${h} ${pts.map((p) => p.join(",")).join(" ")} ${w},${h}`} fill={base} />{facets}<polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="rgba(255,210,150,0.35)" strokeWidth={4} /></S>;
};
// folded-paper low-poly cloud
const Cloud: React.FC<{ x: number; y: number; s: number; seed: string; lit: string; mid: string; shade: string }> = ({ x, y, s, seed, lit, mid, shade }) => {
  const n = 14, pts: [number, number][] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const rr = (0.75 + random(`${seed}${i}`) * 0.5) * (a > Math.PI ? 1 : 0.55); pts.push([Math.cos(a) * 200 * rr, Math.sin(-a) * 90 * rr]); }
  return <S w={1} h={1} x={x} y={y}><g transform={`scale(${s})`}>
    <polygon points={pts.map((p) => p.join(",")).join(" ")} fill={mid} />
    {pts.map((p, i) => { const q = pts[(i + 1) % n]; return <polygon key={i} points={`0,0 ${p.join(",")} ${q.join(",")}`} fill={p[1] < -20 ? (i % 2 ? lit : mid) : shade} opacity={0.95} />; })}
  </g></S>;
};
const Birds: React.FC<{ t: number; x: number; y: number; n?: number; s?: number; color?: string }> = ({ t, x, y, n = 5, s = 1, color = "#2A1A12" }) => <S w={1} h={1} x={x + t * 40} y={y}>{Array.from({ length: n }, (_, i) => {
  const fl = Math.sin(t * 9 + i * 1.7) * 10; const bx = i * 70 * s + Math.sin(t + i) * 10, by = (i % 3) * 30 * s + Math.cos(t * 1.3 + i) * 8;
  return <path key={i} d={`M ${bx - 18 * s} ${by + fl * s * 0.6} Q ${bx - 8 * s} ${by - 6 * s} ${bx} ${by} Q ${bx + 8 * s} ${by - 6 * s} ${bx + 18 * s} ${by + fl * s * 0.6}`} stroke={color} strokeWidth={4 * s} fill="none" strokeLinecap="round" />; })}</S>;

// red wax seal for dates and punchlines
const Seal: React.FC<{ t: number; at: number; x: number; y: number; top?: string; main: string; r?: number }> = ({ t, at, x, y, top, main, r = 120 }) => {
  if (t < at) return null; const k = pop(t, at); const pts = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; const rr = r * (1 + (random(`sl${i}`) - 0.5) * 0.12); return `${Math.cos(a) * rr},${Math.sin(a) * rr}`; }).join(" ");
  return <div style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2, width: r * 2.4, height: r * 2.4, transform: `scale(${k}) rotate(${-8 + (1 - k) * 30}deg)`, filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.55))" }}>
    <S w={r * 2.4} h={r * 2.4}><g transform={`translate(${r * 1.2} ${r * 1.2})`}><polygon points={pts} fill="#9E2A1E" /><circle r={r * 0.82} fill="#B8342A" stroke="#7A1E16" strokeWidth={6} /><circle r={r * 0.7} fill="none" stroke="#D85A44" strokeWidth={3} opacity={0.7} />
      <ellipse cx={-r * 0.3} cy={-r * 0.45} rx={r * 0.35} ry={r * 0.12} fill="#FFFFFF" opacity={0.18} transform="rotate(-25)" /></g></S>
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#FBE3C4", fontFamily: serif, textShadow: "0 3px 0 #6A160E", textAlign: "center", lineHeight: 1 }}>
      {top ? <div style={{ fontSize: r * 0.2, fontWeight: 700, letterSpacing: 2 }}>{top}</div> : null}
      <div style={{ fontSize: r * (main.length > 6 ? 0.3 : 0.42), fontWeight: 900, marginTop: 6, maxWidth: r * 1.6 }}>{main}</div></div>
  </div>;
};
const Bubble: React.FC<{ t: number; at: number; x: number; y: number; icon: string }> = ({ t, at, x, y, icon }) => t < at ? null : (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${pop(t, at) * (1 + Math.sin(t * 5) * 0.02)})`, transformOrigin: "15% 100%" }}>
    <S w={260} h={220}><path d="M 70 150 C 20 150 10 90 50 76 C 40 30 100 10 130 36 C 160 6 230 20 222 70 C 262 90 240 150 196 146 C 180 172 110 176 70 150 Z" fill="#FFF7EA" stroke={INK} strokeWidth={6} /><circle cx={50} cy={182} r={14} fill="#FFF7EA" stroke={INK} strokeWidth={5} /><circle cx={28} cy={210} r={8} fill="#FFF7EA" stroke={INK} strokeWidth={4} />
      <text x={136} y={124} fontSize={84} textAnchor="middle" fontFamily={serif} fontWeight={900} fill="#B8342A">{icon}</text></S></div>
);

// sharp vector character with idle life, blink, rim light and contact shadow
type Act = { arm?: [number, number, number, number?][]; exprAt?: [number, SExpr][]; hop?: number[]; turn?: number };
const Char: React.FC<{ id: string; x: number; y: number; h: number; t: number; flip?: boolean; act?: Act; rim?: string; shadow?: boolean; wings?: boolean }> = ({ id, x, y, h, t, flip, act = {}, rim = "#FFB257", shadow = true, wings }) => {
  const look = LOOK[id] ?? CAST[id]; const f = t * FPS;
  let expr = look.expr; (act.exprAt ?? []).forEach(([at, e]) => { if (t >= at) expr = e; });
  let armF = 6, elbowF = 10, armB = -4; (act.arm ?? []).forEach(([at, af, ef, ab]) => { const k = Easing.out(Easing.back(1.6))(ramp(t, at, at + 0.35)); armF = lerp(armF, af, k); elbowF = lerp(elbowF, ef, k); if (ab !== undefined) armB = lerp(armB, ab, k); });
  let dy = 0; (act.hop ?? []).forEach((at) => { const k = (t - at) * FPS; if (k > 0 && k < 18) dy += Math.sin((k / 18) * Math.PI) * 40; });
  const per = 160, ph = (Math.floor(f) + Math.floor(random(`bl${id}`) * per) + 40) % per; const blink = ph < 8 && f > 2 ? [0.4, 0.9, 1, 1, 0.9, 0.6, 0.3, 0.1][ph] : 0;
  const bob = Math.sin(f / 22 + x) * 5; const w = h * 600 / 1230;
  const flap = Math.sin(t * 7) * 18;
  return <div style={{ position: "absolute", left: x - w / 2, top: y - h - dy, width: w, height: h }}>
    {shadow ? <div style={{ position: "absolute", left: -w * 0.25, top: h - h * 0.05 + dy, width: w * 1.6, height: h * 0.1, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,5,2,0.6) 0%, rgba(10,5,2,0) 70%)", transform: "skewX(-30deg)" }} /> : null}
    {wings ? [-1, 1].map((sd) => <S key={sd} w={1} h={1} x={w / 2} y={h * 0.42}><g transform={`rotate(${sd * (-25 - flap)}) scale(${sd},1)`}>{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M 0 0 Q ${60 + i * 34} ${-70 - i * 6} ${110 + i * 40} ${-20 + i * 16} Q ${70 + i * 30} ${10 + i * 6} 0 ${8 + i * 4} Z`} fill={i % 2 ? "#F4EADA" : "#E2D2B8"} stroke={INK} strokeWidth={4} />)}</g></S>) : null}
    <div style={{ position: "absolute", inset: 0, filter: `drop-shadow(-5px -2px 0 ${rim}55) drop-shadow(0 0 10px ${rim}44)` }}>
      <SheetRig look={look} pose={{ t, armF, elbowF, armB, blink, expr, bob, turn: act.turn ?? 0, tilt: 0 }} height={h} flip={flip} /></div>
  </div>;
};

// restyled real art as a deckle-edged print in the world
const Print: React.FC<{ src: string; x: number; y: number; w: number; rot?: number; t: number; pin?: boolean; ry?: number }> = ({ src, x, y, w, rot = 0, t, pin = true, ry = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, transform: `perspective(1600px) rotateY(${ry}deg) rotate(${rot + Math.sin(t * 1.3 + x) * 0.4}deg)`, filter: "drop-shadow(14px 22px 18px rgba(0,0,0,0.6))" }}>
    <Img src={staticFile(`ft/${src}.png`)} style={{ width: "100%", display: "block" }} />
    <AbsoluteFill style={{ background: `linear-gradient(${110 + Math.sin(t) * 10}deg, rgba(255,220,160,0) 30%, rgba(255,220,160,0.22) 45%, rgba(255,220,160,0) 60%)`, mixBlendMode: "screen" }} />
    {pin ? <div style={{ position: "absolute", left: "50%", top: 10, width: 26, height: 26, marginLeft: -13, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #E8644E, #8A1E14)", boxShadow: "0 4px 6px rgba(0,0,0,0.5)" }} /> : null}
  </div>
);
const Wood: React.FC<{ c1: string; c2: string }> = ({ c1, c2 }) => <AbsoluteFill style={{ background: `repeating-linear-gradient(90deg, ${c1} 0 230px, ${c2} 230px 236px), ${c1}` }}>
  <AbsoluteFill style={{ background: "repeating-linear-gradient(180deg, rgba(0,0,0,0.05) 0 9px, rgba(0,0,0,0) 9px 23px)" }} /></AbsoluteFill>;
const Glow: React.FC<{ x: number; y: number; r: number; c: string; t?: number; op?: number }> = ({ x, y, r, c, t = 0, op = 0.55 }) => <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${c} 0%, transparent 65%)`, opacity: op * (0.92 + Math.sin(t * 11) * 0.04 + Math.sin(t * 7.3) * 0.04), mixBlendMode: "screen" }} />;
const Gear: React.FC<{ x: number; y: number; r: number; teeth: number; a: number; c: string }> = ({ x, y, r, teeth, a, c }) => {
  const d = Array.from({ length: teeth * 2 }, (_, i) => { const ang = (i / (teeth * 2)) * Math.PI * 2; const rr = i % 2 ? r : r * 0.86; return `${Math.cos(ang) * rr},${Math.sin(ang) * rr}`; }).join(" ");
  return <S w={1} h={1} x={x} y={y}><g transform={`rotate(${a})`}><polygon points={d} fill={c} stroke={INK} strokeWidth={6} /><circle r={r * 0.62} fill="none" stroke={INK} strokeWidth={5} opacity={0.6} />{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * 1.2566) * r * 0.62} y2={Math.sin(i * 1.2566) * r * 0.62} stroke={c} strokeWidth={r * 0.12} />)}<circle r={r * 0.16} fill={INK} /></g></S>;
};

// ---------- the nine shots ----------
type ShotP = { t: number; dur: number; f: number };
const cam = (t: number, dur: number, c0: Cam, c1: Cam) => camAt(c0, c1, io(Math.min(1, t / dur)));

// 1. New York at dusk, a paper flies in
const S1: React.FC<ShotP> = ({ t, dur, f }) => {
  const c = cam(t, dur, { x: -80, y: 20, z: 0, r: -0.6 }, { x: 70, y: -10, z: 0.16, r: 0.4 });
  const bld = (n: number, seed: string, y: number, hMin: number, hVar: number, col: string, win: number) => Array.from({ length: n }, (_, i) => {
    const r = (s: string) => random(`${seed}${s}${i}`); const w = 110 + r("w") * 150, h = hMin + r("h") * hVar, x = -300 + i * (2500 / n);
    return <div key={i} style={{ position: "absolute", left: x, top: y - h, width: w, height: h + 400, background: col, borderTop: `4px solid rgba(255,200,140,0.25)` }}>
      {r("t") > 0.6 ? <div style={{ position: "absolute", left: w * 0.3, top: -50, width: 44, height: 50, background: col, borderRadius: "6px 6px 0 0" }} /> : null}
      {Array.from({ length: Math.floor(h / 46) * 3 }, (_, k) => random(`${seed}w${i}${k}`) < win ? <div key={k} style={{ position: "absolute", left: 14 + (k % 3) * (w - 40) / 3, top: 20 + Math.floor(k / 3) * 46, width: 16, height: 22, background: "#FFC46A", boxShadow: "0 0 10px #FFB257", opacity: 0.6 + 0.4 * Math.sin(t * 2 + k) }} /> : null)}</div>; });
  const pk = Easing.out(Easing.cubic)(ramp(t, 3.15, 4.2));
  return <AbsoluteFill>
    <Sky top="#141A33" mid="#3A3550" low="#C8784A" sun={[1480, 210, "#F3E2BF", 70]} />
    <Layer d={0.06} cam={c}><Cloud x={300} y={240} s={1.3} seed="c1" lit="#5A5470" mid="#48425E" shade="#383250" /><Cloud x={1150} y={330} s={1} seed="c2" lit="#6A5A70" mid="#544A62" shade="#403852" /></Layer>
    <Layer d={0.15} cam={c}>{bld(16, "fa", 760, 160, 260, "#2A2840", 0.12)}</Layer>
    <Layer d={0.18} cam={c}><Fog y={560} h={260} color="rgba(200,130,90,0.55)" t={t} /></Layer>
    <Layer d={0.32} cam={c}>{bld(11, "mi", 860, 260, 300, "#1E1A2C", 0.22)}</Layer>
    <Layer d={0.55} cam={c}><AbsoluteFill style={{ top: 820, background: "linear-gradient(180deg,#3A2A26,#1A120E)" }} />
      <div style={{ position: "absolute", left: 1640, top: 300, width: 16, height: 560, background: "#1A120E" }} /><div style={{ position: "absolute", left: 1612, top: 270, width: 72, height: 70, background: "#2A1E16", border: `5px solid #120A06`, borderRadius: 8 }} />
      <Glow x={1648} y={305} r={260} c="rgba(255,190,100,0.9)" t={t} /><Glow x={1648} y={840} r={300} c="rgba(255,170,90,0.45)" t={t} />
      <Char id="reporter" x={1260} y={900} h={560} t={t} act={{ arm: [[0.2, 70, 60]], exprAt: [[4.1, "shocked"]], turn: -0.3 }} />
    </Layer>
    {t > 3.15 ? <Layer d={0.8} cam={c}><div style={{ position: "absolute", left: lerp(-700, 330, pk), top: lerp(-400, 260, pk), transform: `rotate(${lerp(-60, -4, pk)}deg) scale(${lerp(0.6, 1, pk)})`, filter: "drop-shadow(18px 26px 20px rgba(0,0,0,0.6))" }}><Paper w={620} /></div></Layer> : null}
    <Dust t={t} cam={c} seed="s1" />
    <Seal t={t} at={1.3} x={250} y={870} top="OCT 9" main="1903" />
  </AbsoluteFill>;
};
// code-drawn 1903 editorial page (period newspaper typography)
const Paper: React.FC<{ w: number; hi?: number }> = ({ w, hi = 0 }) => <div style={{ width: w, padding: w * 0.05, background: "linear-gradient(160deg,#F3E4C4,#E2CDA2)", color: INK, fontFamily: serif, boxShadow: "inset 0 0 60px rgba(120,80,30,0.35)" }}>
  <div style={{ textAlign: "center", fontWeight: 900, fontSize: w * 0.075, borderBottom: `${w * 0.006}px double ${INK}`, paddingBottom: w * 0.01 }}>THE DAILY PRESS</div>
  <div style={{ textAlign: "center", fontFamily: typewriter, fontSize: w * 0.028, margin: `${w * 0.012}px 0`, borderBottom: `2px solid ${INK}` }}>NEW YORK · FRIDAY, OCTOBER 9, 1903</div>
  <div style={{ textAlign: "center", fontWeight: 900, fontSize: w * 0.062, lineHeight: 1.05, margin: `${w * 0.02}px 0` }}>FLYING MACHINES WHICH DO NOT FLY</div>
  <div style={{ fontFamily: typewriter, fontSize: w * 0.03, lineHeight: 1.45, textAlign: "justify" }}>
    ...the flying machine which will really fly might be evolved by the combined and continuous efforts of mathematicians and mechanicians in from{" "}
    <span style={{ position: "relative", whiteSpace: "nowrap" }}><span style={{ position: "absolute", left: -4, right: -4, top: "15%", bottom: "5%", background: "rgba(214,72,40,0.55)", transformOrigin: "0 50%", transform: `scaleX(${hi})` }} /><span style={{ position: "relative", fontWeight: 700 }}>one million to ten million years</span></span>...
    {Array.from({ length: 5 }, (_, i) => <div key={i} style={{ height: w * 0.016, margin: `${w * 0.018}px 0`, width: `${70 + random(`pl${i}`) * 30}%`, background: "rgba(42,26,18,0.35)", borderRadius: 3 }} />)}
  </div></div>;

// 2. lamp-lit desk, close on the quote
const S2: React.FC<ShotP> = ({ t, dur, f }) => {
  const c = cam(t, dur, { x: 40, y: -40, z: 0.02, r: -1 }, { x: -30, y: 60, z: 0.22, r: 0.5 });
  return <AbsoluteFill style={{ background: "#120B08" }}>
    <Layer d={0.1} cam={c}><Wood c1="#3A2418" c2="#24160E" /><AbsoluteFill style={{ background: "radial-gradient(circle at 78% 22%, rgba(255,180,90,0.35) 0%, rgba(0,0,0,0.65) 60%)" }} />
      {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 60 + i * 210, top: 70, width: 160 + (i % 3) * 20, height: 260, background: ["#6A2A1E", "#3E4A3A", "#5A4630"][i % 3], border: `5px solid ${INK}`, filter: "blur(3px)", opacity: 0.7 }} />)}</Layer>
    <Layer d={0.4} cam={c}><AbsoluteFill style={{ top: 520, background: "linear-gradient(180deg,#5A3A24,#2E1C12)", borderTop: `6px solid ${INK}` }} />
      <div style={{ position: "absolute", left: 500, top: 140, transform: "perspective(1800px) rotateX(18deg) rotate(-3deg)", filter: "drop-shadow(20px 30px 24px rgba(0,0,0,0.65))" }}><Paper w={900} hi={Easing.inOut(Easing.cubic)(ramp(t, 1.5, 3.0))} /></div></Layer>
    <Layer d={0.4} cam={c}><Glow x={1560} y={170} r={600} c="rgba(255,190,100,0.55)" t={t} /></Layer>
    <Rays x={1560} y={120} t={t} op={0.1} />
    <Layer d={1.3} cam={c}><div style={{ position: "absolute", left: -120, top: 640, width: 340, height: 600, borderRadius: 40, background: "#1A100A", filter: "blur(10px)" }} />
      <div style={{ position: "absolute", left: 1700, top: 520, width: 70, height: 280, background: "#EFE6D2", filter: "blur(6px)" }} /><Glow x={1735} y={490} r={160} c="rgba(255,200,110,1)" t={t} /></Layer>
    <Dust t={t} cam={c} seed="s2" n={60} />
    <Seal t={t} at={2.95} x={1500} y={770} top="1 TO 10" main="MILLION YEARS" r={150} />
  </AbsoluteFill>;
};

// 3. the real Wright photo, split into sky and ground planes, with code clouds, rays and blowing sand
const S3: React.FC<ShotP> = ({ t, dur, f }) => {
  const c = cam(t, dur, { x: 140, y: 30, z: 0.0 }, { x: -90, y: -10, z: 0.14 });
  const img = (mask?: string) => <Img src={staticFile("ft/wright.png")} style={{ position: "absolute", left: -160, top: -150, width: 2240, WebkitMaskImage: mask }} />;
  return <AbsoluteFill style={{ background: "#2A1A12" }}>
    <Layer d={0.12} cam={c}>{img()}</Layer>
    <Layer d={0.08} cam={c} style={{ mixBlendMode: "screen", opacity: 0.55 }}><Cloud x={200 + t * 30} y={120} s={1.6} seed="w1" lit="#F6DEB6" mid="#C89A6A" shade="#8A6040" /><Cloud x={1300 + t * 20} y={180} s={1.2} seed="w2" lit="#F6DEB6" mid="#C89A6A" shade="#8A6040" /></Layer>
    <Rays x={1750} y={-80} t={t} op={0.16} />
    <Layer d={0.45} cam={c}>{img("linear-gradient(180deg, transparent 44%, black 50%)")}</Layer>
    <Layer d={0.5} cam={c}><Fog y={520} h={140} color="rgba(246,222,182,0.6)" t={t} speed={60} op={0.35} /></Layer>
    <Layer d={1.2} cam={c}><Ridge w={2600} h={420} x={-300} y={960} seed="dn" base="#8A6040" light="#B88A5A" dark="#5A3A24" peaks={6} amp={0.3} />
      {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ position: "absolute", left: 80 + i * 140 + Math.sin(t * 3 + i) * 6, top: 900 + (i % 3) * 18, width: 6, height: 70, background: "#5A3A24", transformOrigin: "50% 100%", transform: `rotate(${-18 + Math.sin(t * 4 + i) * 8}deg)` }} />)}</Layer>
    <Dust t={t} cam={c} seed="s3" n={70} color="#F6DEB6" />
    <Seal t={t} at={2.5} x={1560} y={300} top="IT TOOK" main="69 DAYS" r={150} />
  </AbsoluteFill>;
};

// 4. study wall of real failed-flyer prints (Lilienthal 1895, Maxim 1894)
const S4: React.FC<ShotP> = ({ t, dur, f }) => {
  const c = cam(t, dur, { x: 120, y: 0, z: 0.04 }, { x: -60, y: 0, z: 0.14 });
  return <AbsoluteFill>
    <Layer d={0.1} cam={c}><Wood c1="#4A2E1E" c2="#2E1C12" /></Layer>
    <Layer d={0.3} cam={c}><Print src="lilienthal" x={80} y={110} w={760} rot={-4} t={t} ry={8} /><Print src="maxim" x={960} y={170} w={800} rot={3} t={t} ry={-8} />
      <S w={1920} h={1080}><path d={`M 460 125 Q 920 ${260 + Math.sin(t * 2) * 6} 1360 185`} stroke="#B8342A" strokeWidth={5} fill="none" /></S></Layer>
    <Layer d={0.3} cam={c}><Glow x={960} y={-100} r={900} c="rgba(255,190,110,0.5)" t={t} /></Layer>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(14,8,4,0.85) 100%)" }} />
    <Layer d={0.9} cam={c}><Char id="ned" x={1500} y={1180} h={760} t={t} flip act={{ arm: [[0.5, 120, 40, 60]], exprAt: [[0.4, "shocked"]], hop: [0.45] }} rim="#FFC878" shadow={false} />
      <Bubble t={t} at={0.7} x={1080} y={250} icon="?" /></Layer>
    <Dust t={t} cam={c} seed="s4" />
  </AbsoluteFill>;
};

// 5. watchmaker's workshop with turning gears and Degen's real 1810 print
const S5: React.FC<ShotP> = ({ t, dur, f }) => {
  const c = cam(t, dur, { x: -40, y: 20, z: 0.02 }, { x: 60, y: -10, z: 0.16 });
  return <AbsoluteFill style={{ background: "#1A100A" }}>
    <Layer d={0.06} cam={c}><AbsoluteFill style={{ opacity: 0.55, filter: "blur(2px)" }}><Gear x={260} y={260} r={260} teeth={20} a={t * 12} c="#6A4A28" /><Gear x={640} y={120} r={150} teeth={12} a={-t * 21 + 7} c="#5A3E22" /><Gear x={1650} y={300} r={320} teeth={24} a={-t * 9} c="#6A4A28" /><Gear x={1250} y={80} r={120} teeth={10} a={t * 25} c="#5A3E22" /></AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(255,170,80,0.25) 0%, rgba(10,6,3,0.7) 70%)" }} /></Layer>
    <Layer d={0.3} cam={c}><Print src="degen" x={560} y={130} w={980} rot={-1.5} t={t} /></Layer>
    <Layer d={0.75} cam={c}><Char id="degen" x={420} y={1000} h={620} t={t} act={{ arm: [[0.3, 150, 120]], turn: 0.4 }} />
      <div style={{ position: "absolute", left: -100, top: 930, width: 2200, height: 300, background: "linear-gradient(180deg,#6A4028,#3A2418)", borderTop: `8px solid ${INK}` }} />
      <Gear x={1300} y={930} r={60} teeth={10} a={t * 40} c="#C8963A" /><Gear x={1385} y={905} r={36} teeth={8} a={-t * 66} c="#B8863A" />
      <div style={{ position: "absolute", left: 1560, top: 780, width: 40, height: 150, background: "#F2EADA", border: `4px solid ${INK}` }} /><Glow x={1580} y={760} r={260} c="rgba(255,190,100,0.9)" t={t} /></Layer>
    <Rays x={1580} y={760} t={t} op={0.08} />
    <Dust t={t} cam={c} seed="s5" rise />
  </AbsoluteFill>;
};

// 6. Paris rooftops at sunset, a nobleman on the ridge
const S6: React.FC<ShotP> = ({ t, dur, f }) => {
  const c = cam(t, dur, { x: 0, y: 80, z: 0.0 }, { x: -40, y: -60, z: 0.12 });
  const roofs = (n: number, seed: string, y: number, col: string, edge: string, sc: number) => Array.from({ length: n }, (_, i) => {
    const r = (s: string) => random(`${seed}${s}${i}`); const w = (220 + r("w") * 160) * sc, h = (140 + r("h") * 160) * sc, x = -250 + i * (2450 / n);
    return <S key={i} w={w} h={h + 600} x={x} y={y - h}><polygon points={`0,${h * 0.45} ${w * 0.15},0 ${w * 0.85},0 ${w},${h * 0.45} ${w},${h + 600} 0,${h + 600}`} fill={col} /><polygon points={`0,${h * 0.45} ${w * 0.15},0 ${w * 0.85},0 ${w},${h * 0.45}`} fill={edge} />
      {[0.3, 0.62].map((k) => <rect key={k} x={w * k} y={-40 * sc} width={26 * sc} height={60 * sc} fill={col} />)}<rect x={w * 0.42} y={h * 0.15} width={30 * sc} height={40 * sc} fill={r("l") > 0.5 ? "#FFC46A" : edge} /></S>; });
  return <AbsoluteFill>
    <Sky top="#4A3050" mid="#C8604A" low="#F6B870" sun={[1200, 640, "#FFE2A8", 120]} />
    <Rays x={1200} y={640} t={t} op={0.12} />
    <Layer d={0.05} cam={c}><Cloud x={400} y={260} s={1.4} seed="p1" lit="#F6A878" mid="#C8705A" shade="#8A4A50" /><Cloud x={1600} y={200} s={1.1} seed="p2" lit="#F6A878" mid="#C8705A" shade="#8A4A50" /><Birds t={t} x={500} y={330} /></Layer>
    <Layer d={0.15} cam={c}>{roofs(13, "r1", 760, "#7A4048", "#9A5A58", 0.8)}<Fog y={640} h={220} color="rgba(246,170,120,0.6)" t={t} /></Layer>
    <Layer d={0.35} cam={c}>{roofs(9, "r2", 880, "#4A2632", "#6A3A40", 1.1)}</Layer>
    <Layer d={0.8} cam={c}><S w={2400} h={500} x={-200} y={760}><polygon points="0,500 0,120 2400,60 2400,500" fill="#2A1A20" /><polygon points="0,120 2400,60 2400,100 0,160" fill="#5A3A3A" /></S>
      <div style={{ position: "absolute", left: 1500, top: 620, width: 90, height: 170, background: "#3A2228", border: `5px solid ${INK}` }} />
      <Char id="noble" x={820} y={835} h={500} t={t} act={{ arm: [[0.4, 150, 20, 140]], exprAt: [[0, "smile"]], turn: 0.6 }} rim="#FFB070" /></Layer>
    <Dust t={t} cam={c} seed="s6" n={30} />
  </AbsoluteFill>;
};

// 7. a monk atop a stone tower, misty low-poly hills
const S7: React.FC<ShotP> = ({ t, dur, f }) => {
  const c = cam(t, dur, { x: 0, y: 160, z: 0.0 }, { x: 30, y: -80, z: 0.12 });
  return <AbsoluteFill>
    <Sky top="#2A3048" mid="#6A6E80" low="#C8B49A" sun={[420, 380, "#F6E6C8", 60]} />
    <Layer d={0.06} cam={c}><Ridge w={2600} h={500} x={-340} y={480} seed="m1" base="#5A6072" light="#6E7486" dark="#4A5062" /><Birds t={t} x={1100} y={260} n={4} s={0.8} /></Layer>
    <Layer d={0.14} cam={c}><Fog y={600} h={200} color="rgba(220,210,200,0.7)" t={t} speed={14} /><Ridge w={2600} h={460} x={-300} y={640} seed="m2" base="#3E4456" light="#525A6C" dark="#30364A" peaks={6} /></Layer>
    <Layer d={0.35} cam={c}>
      <S w={300} h={900} x={830} y={260}><polygon points="20,900 50,90 250,90 280,900" fill="#6A6260" /><polygon points="150,90 250,90 280,900 150,900" fill="#524A4A" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={40 + i * 46} y={40} width={30} height={56} fill="#6A6260" stroke={INK} strokeWidth={4} />)}<polygon points="20,900 50,90 250,90 280,900" fill="none" stroke={INK} strokeWidth={6} />{[260, 420, 600].map((y) => <rect key={y} x={130} y={y} width={36} height={60} rx={18} fill="#FFC46A" />)}</S>
      <Glow x={978} y={470} r={140} c="rgba(255,190,100,0.8)" t={t} />
      <Char id="monk" x={980} y={350} h={240} t={t} act={{ arm: [[0.3, 160, 10, 160]], hop: [1.2] }} rim="#F6E6C8" shadow={false} /></Layer>
    <Layer d={0.7} cam={c}><Fog y={760} h={300} color="rgba(200,190,180,0.8)" t={t} speed={30} /><Ridge w={2800} h={400} x={-400} y={830} seed="m3" base="#2A2A36" light="#3A3A48" dark="#1E1E2A" peaks={5} amp={0.25} /></Layer>
    <Dust t={t} cam={c} seed="s7" color="#F0E8DC" n={36} />
  </AbsoluteFill>;
};

// 8. an abbot with feathered wings on castle battlements at dawn
const S8: React.FC<ShotP> = ({ t, dur, f }) => {
  const c = cam(t, dur, { x: -60, y: -20, z: 0.04 }, { x: 40, y: 20, z: 0.16 });
  return <AbsoluteFill>
    <Sky top="#3A4A6A" mid="#D8906A" low="#FFD8A0" sun={[1500, 700, "#FFF0C8", 110]} />
    <Rays x={1500} y={700} t={t} op={0.15} />
    <Layer d={0.06} cam={c}><Ridge w={2600} h={420} x={-340} y={620} seed="a1" base="#8A6A70" light="#A07E80" dark="#6A5260" /><Birds t={t} x={300} y={300} n={6} s={0.9} /></Layer>
    <Layer d={0.18} cam={c}><Fog y={720} h={200} color="rgba(255,210,170,0.7)" t={t} /><Ridge w={2600} h={380} x={-300} y={780} seed="a2" base="#5A4652" light="#6E5662" dark="#463640" peaks={7} /></Layer>
    <Layer d={0.75} cam={c}><S w={2400} h={600} x={-240} y={700}><rect x={0} y={80} width={2400} height={520} fill="#6A5A54" />{Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 180} y={0} width={110} height={90} fill="#6A5A54" stroke={INK} strokeWidth={5} />)}<rect x={0} y={80} width={2400} height={520} fill="none" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 40 }, (_, i) => <rect key={`b${i}`} x={(i % 10) * 240 + ((Math.floor(i / 10) % 2) * 120)} y={120 + Math.floor(i / 10) * 110} width={230} height={100} fill="none" stroke="#4A3E3A" strokeWidth={4} />)}</S>
      <Char id="abbot" x={1000} y={705} h={470} t={t} act={{ arm: [[0.2, 120, 10, 120]], exprAt: [[1.2, "shocked"]], hop: [1.0, 1.6] }} rim="#FFD8A0" wings /></Layer>
    <Dust t={t} cam={c} seed="s8" n={40} />
  </AbsoluteFill>;
};

// 9. Langley's machine goes into the Potomac, twice
const Aerodrome: React.FC<{ s?: number }> = ({ s = 1 }) => <S w={1} h={1}><g transform={`scale(${s})`} stroke={INK} strokeWidth={5}>
  <rect x={-260} y={-8} width={520} height={14} fill="#8A6A44" /><polygon points="-250,-10 -150,-10 -170,-80 -230,-80" fill="#F2E6CC" /><polygon points="40,-10 220,-10 200,-90 60,-90" fill="#F2E6CC" />
  <polygon points="-250,-10 -150,-10 -130,40 -270,40" fill="#E2D2B4" /><polygon points="40,-10 220,-10 250,44 10,44" fill="#E2D2B4" /><polygon points="250,-6 310,-30 310,20" fill="#D8C8A8" /><circle cx={-20} cy={0} r={18} fill="#5A5A5A" /></g></S>;
const S9: React.FC<ShotP> = ({ t, dur, f }) => {
  const c = cam(t, dur, { x: -60, y: 0, z: 0.02 }, { x: 80, y: 20, z: 0.18 });
  const fall = (t0: number) => { const k = ramp(t, t0, t0 + 0.9); return { x: lerp(0, 260, k), y: lerp(0, 260, Easing.in(Easing.quad)(k)), r: lerp(0, 38, k), gone: t > t0 + 0.9 }; };
  const a1 = fall(2.55), a2 = fall(4.05); const second = t > 3.7; const a = second ? a2 : a1;
  const splash = (t0: number) => { const k = (t - t0); if (k < 0 || k > 1.2) return null; return Array.from({ length: 26 }, (_, i) => { const ang = -Math.PI * (0.15 + random(`sp${i}`) * 0.7); const v = 300 + random(`sv${i}`) * 500; const x = Math.cos(ang) * v * k, y = Math.sin(ang) * v * k + 900 * k * k;
    return <div key={i} style={{ position: "absolute", left: 1600 + x, top: 800 + y, width: 16, height: 16, borderRadius: "50%", background: "#E8F0F0", opacity: 1 - k / 1.2 }} />; }); };
  const wob = Math.sin(t * 1.6) * 6;
  return <AbsoluteFill>
    <Sky top="#2A2A44" mid="#8A6A70" low="#F0B080" sun={[460, 560, "#FFE0A8", 80]} />
    <Rays x={460} y={560} t={t} op={0.1} />
    <Layer d={0.08} cam={c}><Ridge w={2600} h={300} x={-340} y={480} seed="po" base="#3A3A48" light="#4A4A5A" dark="#2E2E3A" peaks={12} amp={0.3} /><Birds t={t} x={1000} y={300} n={3} s={0.7} /></Layer>
    <Layer d={0.25} cam={c}><AbsoluteFill style={{ top: 640, background: "linear-gradient(180deg,#C8906A,#5A4A5A 60%,#2A2A3A)" }} />
      {Array.from({ length: 22 }, (_, i) => <div key={i} style={{ position: "absolute", left: ((i * 173 + t * (30 + (i % 4) * 12)) % 2300) - 200, top: 660 + (i % 11) * 38, width: 120 + (i % 5) * 50, height: 5, borderRadius: 3, background: "rgba(255,220,170,0.45)" }} />)}
      <Fog y={600} h={120} color="rgba(240,190,150,0.6)" t={t} /></Layer>
    <Layer d={0.45} cam={c}><div style={{ position: "absolute", left: 1000, top: 560 + wob, width: 0 }}>
      <S w={1} h={1}><g stroke={INK} strokeWidth={6}><polygon points="0,200 520,200 490,260 30,260" fill="#4A3426" /><rect x={40} y={90} width={440} height={110} fill="#7A5A3E" /><polygon points="20,90 500,90 470,60 50,60" fill="#5A3E2A" />{[90, 190, 290, 390].map((x) => <rect key={x} x={x} y={120} width={44} height={40} fill="#FFC46A" />)}<polygon points="200,60 470,60 470,20 200,40" fill="#6A4A32" /></g></S>
      {!(a.gone) && !(second && t < 3.9) ? <div style={{ position: "absolute", left: 330 + a.x, top: 0 + a.y, transform: `rotate(${a.r}deg)` }}><Aerodrome s={0.9} /></div> : null}
      {second && t < 3.9 ? <div style={{ position: "absolute", left: 330, top: 0, transform: `scale(${pop(t, 3.7)})` }}><Aerodrome s={0.9} /></div> : null}
    </div>
      <div style={{ position: "absolute", left: 0, top: 0 }}>{splash(3.45)}{splash(4.95)}</div></Layer>
    <Layer d={0.9} cam={c}><S w={1200} h={400} x={-200} y={860}><polygon points="0,400 0,60 300,20 700,80 1000,140 1200,400" fill="#2E2A22" /><polygon points="0,60 300,20 700,80 1000,140 980,170 680,110 300,50 0,90" fill="#4A4232" /></S>
      {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 40 + i * 70, top: 830 + Math.sin(i) * 20, width: 8, height: 90, background: "#3A3A22", transformOrigin: "50% 100%", transform: `rotate(${Math.sin(t * 2 + i) * 6}deg)` }} />)}
      <Char id="langley" x={460} y={930} h={600} t={t} act={{ arm: [[0.4, 60, 70], [3.5, 150, 20, 120]], exprAt: [[3.45, "shocked"], [5.0, "sad"]], hop: [3.5], turn: 0.5 }} rim="#FFC890" /></Layer>
    <Dust t={t} cam={c} seed="s9" n={30} />
    <Seal t={t} at={5.15} x={1560} y={280} main="TWICE" r={140} />
  </AbsoluteFill>;
};

const SHOTS: [number, number, React.FC<ShotP>][] = [
  [0, 5.94, S1], [5.94, 10.22, S2], [10.22, 14.93, S3], [14.93, 17.47, S4], [17.47, 19.82, S5],
  [19.82, 21.96, S6], [21.96, 23.9, S7], [23.9, 26.1, S8], [26.1, 32.6, S9],
];
const ShotWrap: React.FC<{ C: React.FC<ShotP>; dur: number }> = ({ C, dur }) => { const f = useCurrentFrame(); const t = f / FPS;
  return <AbsoluteFill style={{ overflow: "hidden" }}><C t={t} dur={dur} f={f} /><Grade /><Grain f={f} /></AbsoluteFill>; };

export const FlyTest: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#120B08" }}>
    {SHOTS.map(([s, e, C], i) => <Sequence key={i} from={Math.round(s * FPS)} durationInFrames={Math.round((e - s) * FPS)}><ShotWrap C={C} dur={e - s} /></Sequence>)}
    {SHOTS.slice(1).map(([s], i) => <Sequence key={`w${i}`} from={Math.round(s * FPS) - 4} durationInFrames={20}><Audio src={staticFile("ft/whoosh.wav")} volume={0.18} /></Sequence>)}
    <Audio src={staticFile("ft/vo.mp3")} />
    <Audio src={staticFile("ft/music_bed.mp3")} volume={(fr) => 0.11 * Math.min(1, fr / 20) * Math.min(1, (FLY_TEST_FRAMES - fr) / 30)} />
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 8, FLY_TEST_FRAMES - 18, FLY_TEST_FRAMES], [1, 0, 0, 1], clamp), pointerEvents: "none" }} />
    <div style={{ position: "absolute", right: 28, bottom: 22, fontFamily: "Poppins, sans-serif", fontSize: 20, color: "rgba(255,240,220,0.55)" }}>TEST · placeholder voice</div>
  </AbsoluteFill>;
};
