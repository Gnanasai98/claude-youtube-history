import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PaperOverlay } from "../PastPages/props";
import { C, FPS, sans } from "../PastPages/theme";
import { SceneView } from "./scenes";
import type { Episode, Transition, Word } from "./types";

const OVERLAP = 10;

const Enter: React.FC<{ type: Transition; children: React.ReactNode }> = ({ type, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = interpolate(frame, [0, OVERLAP], [0, 1], { extrapolateRight: "clamp" });
  const e = 1 - Math.pow(1 - t, 3);
  let style: React.CSSProperties = {};
  if (type === "fade") style = { opacity: e };
  if (type === "wipe") style = { clipPath: `inset(0 ${100 - e * 100}% 0 0)` };
  if (type === "zoom") style = { opacity: e, transform: `scale(${1.15 - 0.15 * e})` };
  if (type === "iris") style = { clipPath: `circle(${e * Math.hypot(width, height) * 0.55}px at 50% 50%)` };
  if (type === "slide") style = { transform: `translateX(${(1 - e) * width}px)` };
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

// Word-by-word captions, 3-5 words per line (Shorts) or up to 7 (long).
const buildLines = (words: Word[], max: number) => {
  const lines: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const gap = next ? next.start - w.end > 0.4 : true;
    if (cur.length >= max || gap || /[.?!,;:]$/.test(w.text)) {
      lines.push(cur);
      cur = [];
    }
  });
  if (cur.length) lines.push(cur);
  return lines;
};

const Captions: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const lines = React.useMemo(() => buildLines(words, vertical ? 4 : 7), [words, vertical]);
  const t = frame / FPS;
  const idx = lines.findIndex((l, i) => {
    const end = Math.min(l[l.length - 1].end + 0.3, lines[i + 1]?.[0].start ?? 999);
    return t >= l[0].start - 0.05 && t < end;
  });
  if (idx < 0) return null;
  const line = lines[idx];
  const pop = Math.min(1, (t - line[0].start + 0.05) / 0.12);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, ...(vertical ? { top: 1500 } : { bottom: 70 }), display: "flex", justifyContent: "center" }}>
      <div style={{
        fontFamily: sans, fontWeight: 800, fontSize: vertical ? 68 : 50, color: C.cream, background: "rgba(36,28,22,0.82)",
        padding: vertical ? "14px 30px" : "12px 30px", borderRadius: 16, transform: `scale(${0.92 + 0.08 * pop})`, opacity: pop,
        boxShadow: "0 8px 30px rgba(0,0,0,0.25)", textAlign: "center", lineHeight: 1.15,
      }}>
        {line.map((w, i) => {
          const active = t >= w.start && t < (line[i + 1]?.start ?? w.end + 0.3);
          return (
            <span key={i} style={{ color: active ? C.mustard : C.cream, margin: "0 0.16em", display: "inline-block", transform: active ? "scale(1.08)" : "none" }}>
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const EpisodeVideo: React.FC<Episode> = (ep) => {
  const words = ep.words ?? [];
  const scenes = ep.scenes;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {scenes.map((sc, i) => {
        const from = Math.round((sc.start ?? 0) * FPS);
        const to = Math.round((sc.end ?? 0) * FPS);
        const last = i === scenes.length - 1;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from + (last ? 0 : OVERLAP))} name={`${i + 1} ${sc.type}`}>
            <Enter type={i === 0 ? "cut" : sc.transition ?? "fade"}>
              <SceneView scene={sc} dur={to - from} words={words} startSec={sc.start ?? 0} />
            </Enter>
          </Sequence>
        );
      })}
      <PaperOverlay />
      <Captions words={words} />
      {ep.audio ? <Audio src={staticFile(ep.audio)} /> : null}
      {ep.music !== "none" ? <Audio src={staticFile(ep.music ?? "sfx/music_bed.mp3")} volume={0.1} loop /> : null}
    </AbsoluteFill>
  );
};

export const episodeFrames = (ep: Episode) => Math.max(30, Math.ceil((ep.duration ?? 10) * FPS));
