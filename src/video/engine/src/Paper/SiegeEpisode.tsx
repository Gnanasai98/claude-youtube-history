// Siege episode player. Everything on screen comes from the editable episode JSON
// (automation/scripts/siege-food/episode.json). Change a beat there and re-render only its time range.
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { SPRITES } from "./castSprites";
import { serif, typewriter } from "../PastPages/theme";
import { Peasant, Expr, PEASANT } from "./Peasant";
import { ART } from "./style";
import { INK, Dust, Lantern, Vignette, Grain, WaxSeal, PageTurn, turnClip } from "./kit";
import { SETS, LOOK } from "./SiegeBoard";
import { HeroShoe } from "./SiegeCastSheet";
import { SETS2 } from "./SiegeSets";
import { SETS3 } from "./SiegeSets2";
import { SETS4 } from "./HangedSets";
const ALLSETS = { ...SETS2, ...SETS3, ...SETS4 };

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.bezier(0.45, 0, 0.25, 1);
const out = Easing.bezier(0.2, 0.7, 0.3, 1);

export type Cam = { at?: number; z0?: number; z1?: number; x0?: number; x1?: number; y0?: number; y1?: number; fx?: number; fy?: number; timing?: "creep" | "punch" | "settle" | "still" | "snap"; punchAt?: number; punch?: number };
export type Hold = "shield" | "strip" | "shoe" | "none";
export type Actor = { id: string; expr?: Expr; x: number; s?: number; y?: number; flip?: boolean; armR?: number; armR1?: number; armAt?: number; hold?: Hold;
  talk?: [number, number][]; enter?: "slide" | "drop" | "none"; exprAt?: [number, Expr][]; acts?: [number, Act][]; lookX?: number };
export type Act = "hop" | "shiver" | "nod" | "chew" | "lean" | "gesture" | "shake";
export type Prop = { kind: "shoe" | "strip" | "shield"; x: number; y: number; size?: number; at?: number; enter?: "slide" | "drop" | "none"; from?: "left" | "right"; rot?: number };
export type Beat = {
  n: number; start: number; end: number; words: string; set: string; enter?: "cut" | "popup" | "pageturn";
  build?: [number, number]; cast?: Actor[]; props?: Prop[]; tag?: { text: string; at?: number }; seal?: { text: string; at?: number; x?: number; y?: number };
  card?: string; chapter?: string; title?: string[]; compare?: { items: { label: string; value: number; at: number; color?: string; show?: string }[]; unit?: string }; cams?: Cam[]; fx?: ("dust" | "lantern")[];
};
export type SiegeEp = { beats: Beat[]; env?: number[]; from?: number; to?: number };

// ---------- camera ----------
const camAt = (c: Cam, t: number, dur: number) => {
  const z0 = c.z0 ?? 1, z1 = c.z1 ?? z0, x0 = c.x0 ?? 0, x1 = c.x1 ?? x0, y0 = c.y0 ?? 0, y1 = c.y1 ?? y0;
  let k = 0;
  const tim = c.timing ?? "creep";
  if (tim === "creep") k = t / dur;
  else if (tim === "settle") k = interpolate(t, [0, Math.min(0.9, dur / 3)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) + 0.04 * (t / dur) - 0.04;
  else if (tim === "snap") k = 1 - Math.pow(1 - Math.min(1, t / 0.6), 4) * 1;
  else if (tim === "punch") {
    const pa = c.punchAt ?? dur * 0.7;
    k = interpolate(t, [0, pa], [0, 0.35], clamp) + interpolate(t, [pa, pa + 0.3], [0, 0.65], { ...clamp, easing: Easing.out(Easing.exp) });
  }
  k = Math.max(0, Math.min(1, k));
  return { z: z0 + (z1 - z0) * k, x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k };
};

// ---------- small animated pieces ----------
const Tag: React.FC<{ text: string; f: number }> = ({ text, f }) => {
  if (f < 0) return null;
  const drop = interpolate(f, [0, 8], [-260, 0], { ...clamp, easing: out });
  const swing = 9 * Math.exp(-f / 14) * Math.cos(f / 3.2) - 3;
  return (
    <div style={{ position: "absolute", right: 120, top: 70 + drop, transform: `rotate(${swing}deg)`, transformOrigin: "50% -70px" }}>
      <div style={{ position: "absolute", left: "50%", top: -70, width: 3, height: 70, background: INK }} />
      <div style={{ background: "#F7EBD3", border: `4px solid ${INK}`, padding: "12px 28px", fontFamily: typewriter, fontSize: 40, color: INK, whiteSpace: "nowrap", boxShadow: "7px 9px 0 rgba(20,8,4,0.4)" }}>{text}</div>
    </div>
  );
};

const TypedCard: React.FC<{ text: string; f: number; dur: number }> = ({ text, f, dur }) => {
  const cps = Math.max(19, text.length / Math.max(0.5, dur / FPS - 0.45));
  const n = Math.floor((f / FPS) * cps);
  const shown = text.slice(0, n);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #2B1D15 0%, #120B08 80%)", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: typewriter, fontSize: 84, color: "#F3E2BF", letterSpacing: 2, textAlign: "center", maxWidth: 1560, lineHeight: 1.22, position: "relative" }}>
        <span>{shown}</span><span style={{ opacity: 0 }}>{text.slice(n)}</span>
      </div>
    </AbsoluteFill>
  );
};

const Strip: React.FC = () => <svg width={120} height={60} viewBox="-60 -30 120 60" style={{ overflow: "visible" }}><path d="M -50 -12 Q 0 -24 50 -10 L 46 12 Q 0 2 -48 14 Z" fill={ART.leather} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></svg>;
const Shield: React.FC = () => <svg width={170} height={210} viewBox="-85 -105 170 210" style={{ overflow: "visible" }}><path d="M -75 -90 L 75 -90 L 70 30 Q 40 90 0 100 Q -40 90 -70 30 Z" fill="#8E5733" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M -55 -70 L 55 -70 L 50 20 Q 26 66 0 76 Q -26 66 -50 20 Z" fill="#A86A40" /><path d="M -20 -60 L 30 -66 L 24 -20 L -26 -14 Z" fill="#5E3A22" opacity={0.8} /><circle r={16} fill="#B7AE9F" stroke={INK} strokeWidth={4} /></svg>;
const holdArt = (h?: Hold) => h === "shield" ? <g transform="translate(-60 -40) scale(0.9)"><foreignObject x={0} y={0} width={170} height={210}><Shield /></foreignObject></g>
  : h === "strip" ? <g transform="translate(-40 -20)"><foreignObject x={0} y={0} width={120} height={60}><Strip /></foreignObject></g> : null;

const mouthFor = (env: number[] | undefined, g: number, salt: number) => {
  if (!env) return 0;
  const s = Math.floor(g / 3) * 3;
  const v = env[s] ?? 0;
  if (v < 0.12) return 0;
  let m = v < 0.35 ? 1 : v < 0.6 ? 2 : v < 0.8 ? 3 : 4;
  const prev = env[s - 3] ?? 0;
  const pm = prev < 0.12 ? 0 : prev < 0.35 ? 1 : prev < 0.6 ? 2 : prev < 0.8 ? 3 : 4;
  if (pm === m) m = (m % 4) + 1;
  return m + 0 * salt;
};

const sp = (f: number, damping = 12, stiffness = 180) => spring({ frame: f, fps: FPS, config: { damping, stiffness, mass: 0.6 } });

const ActorView: React.FC<{ a: Actor; t: number; g: number; env?: number[]; i: number }> = ({ a, t, g, env, i }) => {
  const s = a.s ?? 1, h = 620 * s;
  const f = t * FPS;
  // idle: blink ~3.2 s (never on frame 0), breathing, weight shift
  const per = 96 + Math.floor(random(`b${a.id}${i}`) * 20);
  const ph = (g + Math.floor(random(`o${a.id}${i}`) * per)) % per;
  let blink = g > 4 && ph < 4 ? [0.5, 1, 1, 0.5][ph] : 0;
  const breathe = Math.sin(g / 20 + i * 2);
  let sx = 1 - breathe * 0.006, sy = 1 + breathe * 0.012, dx = Math.sin(g / 53 + i) * 3 * s, dy = 0, rot = 0;
  // entrances: snappy with a squash on arrival
  if (a.enter === "slide") { const k = sp(f, 14, 200); dx += (1 - k) * (a.x < 0.5 ? -1 : 1) * 800; rot += (1 - k) * (a.x < 0.5 ? 8 : -8); }
  if (a.enter === "drop") { const k = Math.min(1, f / 7); dy += -(1 - k * k) * 500; if (f > 7 && f < 15) { const q = Math.sin(((f - 7) / 8) * Math.PI); sy -= q * 0.12; sx += q * 0.08; } }
  // a "take" whenever the expression changes: anticipation squash, stretch, settle
  let expr = a.expr ?? "neutral";
  (a.exprAt ?? []).forEach(([at, e]) => { if (t >= at) expr = e;
    const k = (t - at) * FPS; if (k >= 0 && k < 14) { const pop = Math.sin((k / 14) * Math.PI * 2) * Math.exp(-k / 6); sy += pop * 0.1; sx -= pop * 0.06; dy -= Math.max(0, Math.sin((k / 14) * Math.PI)) * 22 * s; if (k < 3) blink = 1; } });
  // acts
  let chew = false; let arm = a.armR ?? 6; let armL = 6;
  (a.acts ?? []).forEach(([at, act]) => {
    const k = (t - at) * FPS; if (k < 0) return;
    if (act === "hop" && k < 16) { const q = Math.sin((k / 16) * Math.PI); dy -= q * 60 * s; sy += (k < 3 ? -0.1 : q * 0.06); }
    if (act === "shiver" && k < 30) dx += Math.sin(k * 2.2) * 6 * s * (1 - k / 30);
    if (act === "shake" && k < 20) rot += Math.sin(k * 1.4) * 5 * (1 - k / 20);
    if (act === "nod" && k < 14) rot += Math.sin((k / 14) * Math.PI) * 4;
    if (act === "lean") rot += -6 * sp(k, 14, 160) * (a.flip ? -1 : 1);
    if (act === "chew" && k < 45) chew = true;
    if (act === "gesture" && k < 26) armL = 6 + 70 * Math.sin((Math.min(k, 26) / 26) * Math.PI);
  });
  if (a.armR1 !== undefined) { const k = sp(f - (a.armAt ?? 0) * FPS, 10, 220); arm = (a.armR ?? 6) + (a.armR1 - (a.armR ?? 6)) * k; }
  const talking = (a.talk ?? []).some(([x, y]) => t >= x && t < y);
  let talk = talking ? mouthFor(env, g, i) : 0;
  if (chew) talk = [1, 3, 1, 2][Math.floor(g / 4) % 4];
  if (talking) { // one gesture per line + head bob
    const st0 = (a.talk ?? []).find(([x, y]) => t >= x && t < y)![0];
    const k = (t - st0) * FPS; armL = Math.max(armL, 6 + 55 * Math.sin(Math.min(1, k / 22) * Math.PI));
    rot += Math.sin(g / 7) * 2.5;
  }
  if (chew) { sy += Math.sin(g / 2) * 0.01; }
  // characters cut from the owner's character sheet (public/cast/<id>.png) are drawn as sprites
  const asp = (SPRITES as Record<string, number>)[a.id];
  if (asp) {
    const sh = h * 1.05, sw = sh * asp;
    if (talking) { sy += Math.abs(Math.sin(g / 3)) * 0.025; sx -= Math.abs(Math.sin(g / 3)) * 0.012; }
    return (
      <div style={{ position: "absolute", left: a.x * 1920 - sw / 2 + dx, top: (a.y ?? 0.95) * 1080 - sh + dy, width: sw, height: sh,
        transform: `${a.flip ? "scaleX(-1)" : ""} rotate(${rot}deg) scale(${sx}, ${sy})`, transformOrigin: "50% 100%", filter: "drop-shadow(0 0 14px rgba(253,194,101,0.35))" }}>
        <Img src={staticFile(`cast/${a.id}.png`)} style={{ width: "100%", height: "100%" }} />
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: a.x * 1920 - 150 * s + dx, top: (a.y ?? 0.93) * 1080 - h + dy,
      transform: `${a.flip ? "scaleX(-1)" : ""} rotate(${rot}deg) scale(${sx}, ${sy})`, transformOrigin: "50% 100%" }}>
      <Peasant look={LOOK[a.id] ?? PEASANT} expr={expr} height={h} armR={arm} armL={armL} blink={blink} talk={talk} lookX={a.lookX ?? 0} holdRight={holdArt(a.hold)} />
    </div>
  );
};

const PropView: React.FC<{ p: Prop; t: number }> = ({ p, t }) => {
  const f = (t - (p.at ?? 0)) * FPS;
  if (f < 0) return null;
  let dx = 0, dy = 0, puff = 0;
  let sq = 1;
  if (p.enter === "slide") dx = (1 - spring({ frame: f, fps: FPS, config: { damping: 18, stiffness: 260, mass: 0.6 } })) * (p.from === "left" ? -1 : 1) * 1200;
  if (p.enter === "drop") { dy = interpolate(f, [0, 7], [-700, 0], { ...clamp, easing: Easing.in(Easing.quad) }); puff = f >= 7 ? interpolate(f, [7, 15], [1, 0], clamp) : 0; if (f >= 7 && f < 13) sq = 1 - Math.sin(((f - 7) / 6) * Math.PI) * 0.12; }
  const size = p.size ?? 300;
  return (
    <div style={{ position: "absolute", left: p.x * 1920 - size / 2 + dx, top: p.y * 1080 - size * 0.5 + dy, transform: `rotate(${p.rot ?? 0}deg) scale(${2 - sq}, ${sq})`, transformOrigin: "50% 100%" }}>
      {p.kind === "shoe" ? <HeroShoe size={size} /> : p.kind === "strip" ? <Strip /> : <Shield />}
      {puff > 0 ? [-1, 0, 1].map((k) => <div key={k} style={{ position: "absolute", left: size / 2 + k * size * 0.4 - 30, top: size * 0.55 - 20, width: 60, height: 40, borderRadius: 30, background: `rgba(233,214,174,${puff * 0.8})`, transform: `scale(${2 - puff})` }} />) : null}
    </div>
  );
};

const Compare: React.FC<{ c: NonNullable<Beat["compare"]>; t: number }> = ({ c, t }) => {
  const max = Math.max(...c.items.map((i) => i.value));
  const n = c.items.length, W = 1300 / n;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #F7EBD3 0%, #E2C99A 100%)" }}>
      <svg width={1920} height={1080}>
        <line x1={260} x2={1660} y1={860} y2={860} stroke={INK} strokeWidth={6} />
        {c.items.map((it, i) => {
          const k = spring({ frame: (t - it.at) * FPS, fps: FPS, config: { damping: 16, stiffness: 200, mass: 0.6 } });
          if (t < it.at) return null;
          const h = Math.max(14, (it.value / max) * 560);
          const cnt = interpolate(t - it.at, [0, 0.6], [0, it.value], clamp);
          const x = 310 + i * W + W * 0.15, w = W * 0.7;
          const txt = it.show ?? `${Math.round(cnt * 10) / 10}${c.unit ?? ""}`;
          return <g key={i}>
            <rect x={x} y={860 - h * k} width={w} height={h * k} fill={it.color ?? (i === n - 1 ? ART.red : "#8E5733")} stroke={INK} strokeWidth={5} />
            <text x={x + w / 2} y={860 - h * k - 24} textAnchor="middle" fontFamily={serif} fontWeight={900} fontSize={84} fill={INK}>{t - it.at > 0.6 ? (it.show ?? `${it.value}${c.unit ?? ""}`) : txt}</text>
            <text x={x + w / 2} y={930} textAnchor="middle" fontFamily={typewriter} fontSize={44} fill={INK}>{it.label}</text>
          </g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const TitleOverlay: React.FC<{ lines: string[]; t: number }> = ({ lines, t }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: 90 }}>
    {lines.map((l, i) => {
      const k = interpolate(t, [0.2 + i * 0.35, 0.45 + i * 0.35], [0, 1], { ...clamp, easing: out });
      return <div key={i} style={{ fontFamily: serif, fontWeight: 900, fontSize: 92, letterSpacing: 3, color: i === 1 ? ART.glow : "#F3E2BF", opacity: k, transform: `translateY(${(1 - k) * 24}px)`, textShadow: "0 0 26px rgba(253,194,101,0.65), 4px 6px 0 rgba(20,8,4,0.5)", lineHeight: 1.12 }}>{l}</div>;
    })}
  </AbsoluteFill>
);

const ChapterPage: React.FC<{ name: string }> = ({ name }) => {
  const [num, ...rest] = name.split(" · ");
  return (
    <AbsoluteFill style={{ background: "#E9D6AE", alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 58px, rgba(120,84,50,0.13) 58px 61px)" }} />
      <div style={{ position: "absolute", left: 960, top: 0, bottom: 0, width: 4, background: "rgba(90,58,38,0.25)" }} />
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 64, color: ART.red, letterSpacing: 10 }}>{num}</div>
        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 108, color: INK, maxWidth: 1500, lineHeight: 1.1 }}>{rest.join(" · ")}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- one beat ----------
const BeatView: React.FC<{ b: Beat; dur: number; env?: number[]; g0: number }> = ({ b, dur, env, g0 }) => {
  const f = useCurrentFrame();
  const t = f / FPS, D = dur / FPS;
  const g = g0 + f;
  const [ba, bb] = b.build ?? [0, D];
  const p = interpolate(t, [ba, bb], [0, 1], { ...clamp, easing: io });
  const cams = b.cams ?? [{ z0: 1, z1: 1.12 }];
  let ci = 0; cams.forEach((c, i) => { if (t >= (c.at ?? 0)) ci = i; });
  const cam = cams[ci];
  const cs = cam.at ?? 0, ce = cams[ci + 1]?.at ?? D;
  const { z, x, y } = camAt(cam, t - cs, ce - cs);
  const drift = Math.sin(g / 47) * 2;
  const pop = b.enter === "popup" ? interpolate(f, [0, 16], [0, 1], { ...clamp, easing: out }) : 1;
  const turn = b.enter === "pageturn" ? interpolate(f, [0, 18], [0, 1], { ...clamp, easing: io }) : 1;

  let body: React.ReactNode;
  if (b.card) body = <TypedCard text={b.card} f={f} dur={dur} />;
  else if (b.chapter) body = <ChapterPage name={b.chapter} />;
  else if (b.compare) body = <Compare c={b.compare} t={t} />;
  else body = (
    <AbsoluteFill style={{ overflow: "hidden", background: ART.bg }}>
      <AbsoluteFill style={{ transform: `translate(${-x + drift}px, ${-y}px) scale(${z})`, transformOrigin: `${cam.fx ?? 50}% ${cam.fy ?? 55}%` }}>
        <AbsoluteFill style={{ transformOrigin: "50% 760px", transform: `perspective(1400px) rotateX(${(1 - pop) * 85}deg)` }}>
          {ALLSETS[b.set] ? ALLSETS[b.set](p, g) : SETS[b.set] ? SETS[b.set](p) : null}
          {(b.props ?? []).map((pr, i) => <PropView key={i} p={pr} t={t} />)}
          {(b.cast ?? []).map((a, i) => <ActorView key={i} a={a} t={t} g={g} env={env} i={i} />)}
        </AbsoluteFill>
        {(b.fx ?? []).includes("dust") ? <Dust n={22} seed={`d${b.n}`} /> : null}
        {(b.fx ?? []).includes("lantern") ? <Lantern x="25%" y="30%" strength={0.6} /> : null}
      </AbsoluteFill>
      {b.title ? <TitleOverlay lines={b.title} t={t} /> : null}
      {b.tag ? <Tag text={b.tag.text} f={f - (b.tag.at ?? 0.3) * FPS} /> : null}
      {b.seal ? <WaxSeal text={b.seal.text} at={(b.seal.at ?? 0.5) * FPS} x={b.seal.x ?? 280} y={b.seal.y ?? 250} size={220} /> : null}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ clipPath: turn < 1 ? turnClip(turn) : undefined }}>
      {body}
      <Vignette k={0.5} /><Grain />
    </AbsoluteFill>
  );
};

export const SiegeEpisode: React.FC<SiegeEp> = ({ beats, env, from = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#120B08" }}>
      {beats.map((b, i) => {
        const s = Math.round((i === 0 ? 0 : b.start - from) * FPS);
        const nx = beats[i + 1];
        const e = Math.round(((nx ? nx.start : b.end + 0.4) - from) * FPS);
        const tail = nx?.enter === "pageturn" ? 18 : 0;
        return (
          <Sequence key={b.n} from={s} durationInFrames={Math.max(1, e - s + tail)} name={`${b.n} ${b.set}`}>
            <BeatView b={b} dur={e - s} env={env} g0={s + Math.round(from * FPS)} />
          </Sequence>
        );
      })}
      {beats.map((b, i) => b.enter === "pageturn" ? <PageTurn key={`pt${i}`} p={interpolate(f, [(b.start - from) * FPS, (b.start - from) * FPS + 18], [0, 1], clamp)} /> : null)}
    </AbsoluteFill>
  );
};
export const siegeFrames = (ep: SiegeEp) => Math.ceil(((ep.to ?? ep.beats[ep.beats.length - 1].end + 0.4) - (ep.from ?? 0)) * FPS);
