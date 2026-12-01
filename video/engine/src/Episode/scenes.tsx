import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera, Cam, Stamp } from "../PastPages/props";
import { C, FPS, sans, typewriter } from "../PastPages/theme";
import { CastFigure } from "./cast";
import { SetPiece } from "./sets";
import type { CastMember, Look, Scene, Word } from "./types";

export const ease = (frame: number, start: number, dur = 12) =>
  interpolate(frame, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

export type Layout = { w: number; h: number; vertical: boolean; ground: number; figure: number; headTop: number };
export const useLayout = (): Layout => {
  const { width: w, height: h } = useVideoConfig();
  const vertical = h > w;
  return vertical
    ? { w, h, vertical, ground: 1420, figure: 720, headTop: 250 }
    : { w, h, vertical, ground: 900, figure: 480, headTop: 70 };
};

const cams: Record<string, [Cam, Cam]> = {
  in: [{ zoom: 1.0, x: 0, y: 0 }, { zoom: 1.12, x: 0, y: 20 }],
  out: [{ zoom: 1.14, x: 0, y: 20 }, { zoom: 1.0, x: 0, y: 0 }],
  left: [{ zoom: 1.1, x: 60, y: 0 }, { zoom: 1.1, x: -60, y: 0 }],
  right: [{ zoom: 1.1, x: -60, y: 0 }, { zoom: 1.1, x: 60, y: 0 }],
  shake: [{ zoom: 1.06, x: 0, y: 0 }, { zoom: 1.1, x: 0, y: 0 }],
  still: [{ zoom: 1.0, x: 0, y: 0 }, { zoom: 1.02, x: 0, y: 0 }],
};

const CROWD_LOOKS: Look[] = ["peasantM", "peasantF", "merchant", "peasantF", "peasantM", "child", "nobleF", "peasantM"];

const Headline: React.FC<{ text?: string; sub?: string; f: number; L: Layout; big?: boolean }> = ({ text, sub, f, L, big }) => {
  if (!text && !sub) return null;
  const p = ease(f, 3, 14);
  const size = (big ? 1.25 : 1) * (L.vertical ? 84 : 72);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: L.headTop, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
      {text ? (
        <div style={{ display: "inline-block", fontFamily: sans, fontWeight: 800, fontSize: size, lineHeight: 1.08, color: C.charcoal, background: "rgba(251,243,226,0.92)", padding: "14px 34px", borderRadius: 18, boxShadow: "0 10px 30px rgba(60,35,15,0.2)" }}>
          {text}
        </div>
      ) : null}
      {sub ? (
        <div style={{ marginTop: 18, fontFamily: typewriter, fontSize: L.vertical ? 46 : 40, color: C.cream, opacity: ease(f, 10, 12) }}>
          <span style={{ background: C.brown, padding: "6px 18px", borderRadius: 8 }}>{sub}</span>
        </div>
      ) : null}
    </div>
  );
};

const Stage: React.FC<{ scene: Scene; f: number; L: Layout; speaking: boolean; dur: number }> = ({ scene, f, L, speaking, dur }) => {
  const crowd = scene.crowd ?? 0;
  const crowdMembers: CastMember[] = Array.from({ length: crowd }).map((_, i) => ({
    look: CROWD_LOOKS[i % CROWD_LOOKS.length],
    x: 0.06 + (0.88 * (i + 0.5)) / Math.max(crowd, 1) + (random(`cx${i}`) - 0.5) * 0.04,
    action: scene.crowdAction ?? "stand",
    expression: scene.crowdAction === "dance" ? (i % 2 ? "surprised" : "worried") : "neutral",
    flip: random(`cf${i}`) > 0.5,
    scale: 0.55 + random(`cs${i}`) * 0.1,
  }));
  const [from, to] = cams[scene.camera ?? "in"] ?? cams.in;
  return (
    <Camera from={from} to={to} duration={dur} shake={scene.camera === "shake" ? 8 : 0}>
      <SetPiece setting={scene.setting} w={L.w} h={L.h} g={L.ground} />
      {crowdMembers.map((m, i) => (
        <CastFigure key={`c${i}`} m={m} frame={f} width={L.w} groundY={L.ground - 60} baseHeight={L.figure} seed={i + 20} speaking={false} enter={ease(f, 2 + i * 2, 12)} />
      ))}
      {(scene.cast ?? []).map((m, i) => (
        <CastFigure key={i} m={m} frame={f} width={L.w} groundY={L.ground + 40} baseHeight={L.figure} seed={i * 3 + 1} speaking={speaking} enter={ease(f, i * 4, 12)} />
      ))}
    </Camera>
  );
};

const StampLayer: React.FC<{ text?: string; f: number; dur: number; L: Layout }> = ({ text, f, dur, L }) => {
  if (!text) return null;
  const at = Math.round(dur * 0.35);
  const p = ease(f, at, 8);
  return (
    <>
      <Stamp text={text} progress={p} size={L.vertical ? 76 : 64} style={{ left: "50%", top: L.vertical ? 760 : 380, marginLeft: L.vertical ? -330 : -300 }} />
      <Sfx at={at} src="sfx/pop.wav" />
    </>
  );
};

const Sfx: React.FC<{ at: number; src: string; volume?: number }> = ({ at, src, volume = 0.5 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <Audio src={staticFile(src)} startFrom={0} volume={volume} />;
};

// ── Scene types ──────────────────────────────────────────────
const StoryScene: React.FC<SceneProps> = ({ scene, f, L, speaking, dur, title }) => (
  <AbsoluteFill>
    <Stage scene={scene} f={f} L={L} speaking={speaking} dur={dur} />
    <Headline text={scene.text} sub={scene.sub} f={f} L={L} big={title} />
    <StampLayer text={scene.stamp} f={f} dur={dur} L={L} />
  </AbsoluteFill>
);

const StatScene: React.FC<SceneProps> = ({ scene, f, L, dur }) => {
  const { fps } = useVideoConfig();
  const raw = scene.number ?? "";
  const num = parseFloat(raw.replace(/[^0-9.]/g, ""));
  const count = interpolate(f, [4, Math.min(dur * 0.6, 40)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const shown = Number.isFinite(num) ? raw.replace(/[0-9][0-9,.]*/, Math.round(num * count).toLocaleString("en-US")) : raw;
  const s = spring({ frame: f - 2, fps, config: { damping: 12 } });
  const icons = Number.isFinite(num) ? Math.min(40, Math.max(3, Math.round(Math.log2(num + 1) * 4))) : 0;
  const perRow = L.vertical ? 8 : 14;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${C.paperLight}, ${C.paper})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: L.vertical ? 380 : 170, textAlign: "center" }}>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: L.vertical ? 260 : 220, color: C.brick, transform: `scale(${s})`, lineHeight: 1 }}>{shown}</div>
        <div style={{ fontFamily: typewriter, fontSize: L.vertical ? 56 : 48, color: C.charcoal, marginTop: 20, opacity: ease(f, 10, 12), padding: "0 60px" }}>{scene.text}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: L.vertical ? 900 : 640, display: "flex", flexWrap: "wrap", justifyContent: "center", padding: "0 80px", gap: 14 }}>
        {Array.from({ length: icons }).map((_, i) => {
          const p = ease(f, 6 + (i * Math.min(dur * 0.6, 40)) / icons, 6);
          return (
            <svg key={i} width={L.vertical ? 90 : 70} height={L.vertical ? 110 : 86} viewBox="0 0 90 110" style={{ opacity: p, transform: `scale(${p})`, flexBasis: `calc(${100 / perRow}% - 14px)` }}>
              <circle cx={45} cy={26} r={20} fill={i % 3 === 0 ? C.brick : C.brown} />
              <path d="M 15 108 Q 15 52 45 52 Q 75 52 75 108 Z" fill={i % 3 === 0 ? C.brick : C.brown} />
            </svg>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const MapScene: React.FC<SceneProps> = ({ scene, f, L, dur }) => {
  const draw = interpolate(f, [0, 30], [0, 1], { extrapolateRight: "clamp" });
  const pin = ease(f, 18, 14);
  const cx = L.w / 2;
  const cy = L.vertical ? 820 : 520;
  const r = L.vertical ? 380 : 330;
  const blob = Array.from({ length: 18 }).map((_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const rr = r * (0.75 + random(`m${scene.place}${i}`) * 0.35);
    return `${cx + Math.cos(a) * rr * 1.2},${cy + Math.sin(a) * rr * 0.9}`;
  });
  return (
    <Camera from={{ zoom: 1.0, x: 0, y: 0 }} to={{ zoom: 1.15, x: 0, y: 0 }} duration={dur}>
      <AbsoluteFill style={{ background: "#9FB7C9" }} />
      <svg width={L.w} height={L.h} style={{ position: "absolute" }}>
        <polygon points={blob.join(" ")} fill={C.paper} stroke={C.brown} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M ${cx - r} ${cy + 60} C ${cx - r / 2} ${cy - 40}, ${cx} ${cy + 80}, ${cx + r} ${cy - 30}`} stroke={C.steel} strokeWidth={8} fill="none" strokeDasharray={`${1600 * draw} 2000`} />
        <path d={`M ${cx - r * 0.2} ${cy - r * 0.8} L ${cx + r * 0.1} ${cy + r * 0.8}`} stroke={C.brown} strokeWidth={4} strokeDasharray="14 12" fill="none" opacity={0.6} />
        <g transform={`translate(${cx} ${cy - (1 - pin) * 200}) scale(${0.6 + pin * 0.4})`} opacity={pin}>
          <path d="M 0 0 C -40 -50, -40 -100, 0 -100 C 40 -100, 40 -50, 0 0 Z" fill={C.brick} />
          <circle cx={0} cy={-68} r={14} fill={C.cream} />
        </g>
        {/* compass */}
        <g transform={`translate(${L.w - 140} ${L.vertical ? 1180 : 900})`} opacity={0.7}>
          <circle r={60} fill="none" stroke={C.brown} strokeWidth={4} />
          <path d="M 0 -70 L 12 0 L 0 70 L -12 0 Z" fill={C.brown} />
          <text y={-80} textAnchor="middle" fontFamily={typewriter} fontSize={34} fill={C.brown}>N</text>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: cy + 40, textAlign: "center", opacity: ease(f, 26, 12) }}>
        <span style={{ fontFamily: sans, fontWeight: 800, fontSize: L.vertical ? 84 : 70, color: C.charcoal, background: "rgba(251,243,226,0.9)", padding: "8px 28px", borderRadius: 14 }}>{scene.place}</span>
        {scene.year ? <div style={{ fontFamily: typewriter, fontSize: L.vertical ? 56 : 46, color: C.brick, marginTop: 18 }}>{scene.year}</div> : null}
      </div>
      <Headline text={scene.text} f={f} L={L} />
    </Camera>
  );
};

const ListScene: React.FC<SceneProps> = ({ scene, f, L, dur, words, startSec }) => {
  const items = scene.items ?? [];
  // show each item when the narrator says its first word, else spread them out
  const times = items.map((it, i) => {
    const key = it.replace(/[^a-z ]/gi, "").split(" ").find((w) => w.length > 3)?.toLowerCase();
    const hit = key ? words.find((w) => w.start >= startSec - 0.05 && w.text.toLowerCase().replace(/[^a-z]/g, "").startsWith(key.slice(0, 5))) : undefined;
    return hit ? Math.max(0, Math.round((hit.start - startSec) * FPS)) : Math.round(dur * (0.15 + (0.6 * i) / Math.max(1, items.length)));
  });
  return (
    <AbsoluteFill>
      <Stage scene={scene} f={f} L={L} speaking={false} dur={dur} />
      <Headline text={scene.text} f={f} L={L} />
      <div style={{ position: "absolute", left: 70, right: 70, top: L.vertical ? 520 : 240, display: "flex", flexDirection: "column", gap: 22, alignItems: L.vertical ? "center" : "flex-start" }}>
        {items.map((it, i) => {
          const p = ease(f, times[i], 10);
          return (
            <div key={i} style={{ fontFamily: sans, fontWeight: 800, fontSize: L.vertical ? 58 : 50, color: C.charcoal, background: "rgba(251,243,226,0.94)", border: `4px solid ${C.brown}`, borderRadius: 14, padding: "10px 26px", opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
              <span style={{ color: C.brick, marginRight: 14 }}>{i + 1}.</span>{it}
            </div>
          );
        })}
      </div>
      {times.map((t, i) => <Sfx key={i} at={t} src="sfx/pop.wav" volume={0.35} />)}
    </AbsoluteFill>
  );
};

const EndScene: React.FC<SceneProps> = ({ scene, f, L }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 4, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ background: C.charcoal, justifyContent: "center", alignItems: "center", flexDirection: "column", padding: 60 }}>
      {scene.text ? <div style={{ fontFamily: sans, fontWeight: 800, fontSize: L.vertical ? 82 : 70, color: C.mustard, textAlign: "center", marginBottom: 60, opacity: ease(f, 0, 12), lineHeight: 1.1 }}>{scene.text}</div> : null}
      <div style={{ fontFamily: sans, fontWeight: 800, fontSize: L.vertical ? 120 : 120, color: C.cream, background: "#3D3936", padding: "6px 40px", borderRadius: 14, transform: `scale(${s}) rotate(-2deg)` }}>PAST PAGES</div>
      <div style={{ fontFamily: typewriter, fontSize: 44, color: C.sand, marginTop: 30, opacity: ease(f, 14, 12), textAlign: "center" }}>{scene.sub ?? "Follow for more forgotten history"}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 12, background: C.brick, transform: `scaleX(${ease(f, 0, 40)})`, transformOrigin: "0 0" }} />
    </AbsoluteFill>
  );
};

type SceneProps = { scene: Scene; f: number; L: Layout; speaking: boolean; dur: number; words: Word[]; startSec: number; title?: boolean };

export const SceneView: React.FC<{ scene: Scene; dur: number; words: Word[]; startSec: number }> = ({ scene, dur, words, startSec }) => {
  const f = useCurrentFrame();
  const L = useLayout();
  const t = startSec + f / FPS;
  const speaking = words.some((w) => t >= w.start && t <= w.end + 0.05);
  const props: SceneProps = { scene, f, L, speaking, dur, words, startSec };
  switch (scene.type) {
    case "title": return <StoryScene {...props} title />;
    case "stat": return <StatScene {...props} />;
    case "map": return <MapScene {...props} />;
    case "list": return <ListScene {...props} />;
    case "end": return <EndScene {...props} />;
    default: return <StoryScene {...props} />;
  }
};
