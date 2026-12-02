import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { serif, typewriter } from "../PastPages/theme";
import { Peasant, BOLOGNA_SOLDIER, MODENA_SOLDIER, Expr } from "./Peasant";
import {
  INK, ease, back, Mountain, Pine, Tower, Wall, Bucket, Well, PageSurface, PopUp, WaxSeal,
  Dust, Lantern, Vignette, Grain, PageTurn, turnClip,
} from "./kit";

export const STYLE_TEST_FRAMES = 890;

const blinkAt = (f: number, off = 0) => {
  const ph = (f + off) % 97;
  return ph < 7 ? Math.sin((ph / 7) * Math.PI) : 0;
};

// slow push + float so nothing is ever static
const Cam: React.FC<{ children: React.ReactNode; zoom?: [number, number]; len: number; pan?: number }> = ({ children, zoom = [1.02, 1.1], len, pan = 20 }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], zoom, { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ transform: `scale(${z}) translate(${Math.sin(f / 70) * pan}px, ${Math.cos(f / 90) * pan * 0.5}px)` }}>{children}</AbsoluteFill>
  );
};

const Tag: React.FC<{ at: number; x: number; y: number; text: string; rot?: number; size?: number }> = ({ at, x, y, text, rot = -4, size = 40 }) => {
  const f = useCurrentFrame();
  const p = back(f, at, at + 14);
  if (f < at) return null;
  const swing = Math.sin((f - at) / 9) * 3 * Math.exp(-(f - at) / 40);
  return (
    <div style={{ position: "absolute", left: x, top: y, transformOrigin: "50% -60px", transform: `rotate(${rot + swing}deg) scale(${p})` }}>
      <div style={{ position: "absolute", left: "50%", top: -60, width: 3, height: 60, background: INK }} />
      <div style={{ background: "#F7EBD3", border: `4px solid ${INK}`, padding: "14px 30px", fontFamily: typewriter, fontSize: size, color: INK, whiteSpace: "nowrap",
        boxShadow: "7px 9px 0 rgba(20,8,4,0.4)", clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }}>{text}</div>
    </div>
  );
};

// ---------- book (scene 1 + finale) ----------
const Book: React.FC<{ open: number; left?: React.ReactNode; right?: React.ReactNode }> = ({ open, left, right }) => {
  const W = 620, H = 820, cx = 960, top = 130;
  const ang = -open * 180;
  return (
    <AbsoluteFill style={{ perspective: 2200 }}>
      {/* back board */}
      <div style={{ position: "absolute", left: open > 0.5 ? cx - W - 12 : cx - 12, top: top - 18, width: open > 0.5 ? 2 * W + 24 : W + 24, height: H + 36,
        background: "#4A1C12", border: `5px solid ${INK}`, borderRadius: 10, boxShadow: "18px 24px 0 rgba(0,0,0,0.45)" }} />
      {/* pages */}
      <div style={{ position: "absolute", left: cx, top, width: W, height: H, background: "linear-gradient(90deg,#C9A97A,#F5E6C6 15%,#EEDBB4)", border: `4px solid ${INK}`, overflow: "hidden" }}>{right}</div>
      {/* cover */}
      <div style={{ position: "absolute", left: cx, top: top - 18, width: W + 24, height: H + 36, transformOrigin: "0 50%", transformStyle: "preserve-3d", transform: `rotateY(${ang}deg)` }}>
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", background: "radial-gradient(circle at 40% 35%, #7A2E1E, #4A1C12 75%)", border: `5px solid ${INK}`, borderRadius: 10,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
          <div style={{ position: "absolute", inset: 28, border: "4px solid #D9A441", borderRadius: 6 }} />
          <div style={{ position: "absolute", inset: 40, border: "2px solid #D9A441", borderRadius: 4, opacity: 0.6 }} />
          <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 96, color: "#E8B84D", textAlign: "center", lineHeight: 1.05, textShadow: "0 0 24px rgba(255,190,80,0.5), 3px 4px 0 #2A0E08" }}>PAST<br />PAGES</div>
          <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 28, color: "#E8B84D", letterSpacing: 6 }}>WEIRD &amp; DARK HISTORY</div>
        </div>
        <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)", background: "#8A4A2C", border: `5px solid ${INK}`, borderRadius: 10 }}>
          <div style={{ position: "absolute", left: 24, top: 18, width: W - 4, height: H, background: "linear-gradient(90deg,#E9D4A8,#F5E6C6 85%,#C9A97A)", border: `4px solid ${INK}`, overflow: "hidden" }}>{left}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Desk: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#24140C,#3A2214 60%,#24140C)" }}>
    {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: i * 190 + 40, height: 4, background: "rgba(0,0,0,0.35)" }} />)}
  </AbsoluteFill>
);

const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const open = ease(f, 8, 46);
  return (
    <AbsoluteFill>
      <Desk />
      <Lantern x="20%" y="20%" strength={1.3} />
      <Cam zoom={[1, 1.12]} len={140} pan={8}>
        <Book open={open}
          left={
            <svg viewBox="0 0 620 820" width={620} height={820}>
              <rect x={60} y={120} width={500} height={420} fill="#3E2A3C" stroke={INK} strokeWidth={4} />
              <circle cx={420} cy={420} r={60} fill="#F3B45A" opacity={0.9} />
              <Mountain x={200} base={540} w={300} h={260} light="#7A5A6A" dark="#5A3E52" snow />
              <Mountain x={440} base={540} w={260} h={190} light="#8A6A5A" dark="#6A4A42" />
              <g transform="translate(310 520)"><Bucket size={1.2} glow={0.7 + 0.3 * Math.sin(f / 8)} /></g>
              <text x={310} y={640} textAnchor="middle" fontFamily={typewriter} fontSize={30} fill={INK}>fig. 7 — one wooden bucket</text>
            </svg>
          }
          right={
            <div style={{ padding: "110px 56px", textAlign: "center", opacity: ease(f, 40, 56) }}>
              <div style={{ fontFamily: typewriter, fontSize: 34, color: "#6B4128" }}>Chapter</div>
              <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 150, color: "#A3221C", lineHeight: 1, textShadow: "3px 4px 0 rgba(0,0,0,0.15)" }}>VII</div>
              <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 70, color: INK, lineHeight: 1.1, marginTop: 30 }}>THE WAR<br />OF THE<br />BUCKET</div>
              <div style={{ width: 200, height: 4, background: INK, margin: "34px auto" }} />
              <div style={{ fontFamily: typewriter, fontSize: 30, color: "#6B4128" }}>Modena vs. Bologna</div>
            </div>
          }
        />
        <WaxSeal text="No.7" at={62} x={1560} y={930} size={180} />
      </Cam>
      <Dust n={30} seed="s1" />
      <Vignette k={0.85} />
    </AbsoluteFill>
  );
};

// ---------- scene 2: sunset pop-up diorama ----------
const Sky: React.FC<{ stops: string; sun?: [number, number] }> = ({ stops, sun }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${stops})` }}>
    {sun ? <div style={{ position: "absolute", left: sun[0] - 110, top: sun[1] - 110, width: 220, height: 220, borderRadius: "50%", background: "#FFD27A", boxShadow: "0 0 120px 60px rgba(255,170,70,0.55)" }} /> : null}
  </AbsoluteFill>
);

const Runner: React.FC<{ x: number; base: number; h: number; ph: number }> = ({ x, base, h, ph }) => {
  const f = useCurrentFrame();
  const s = Math.sin(f * 0.55 + ph);
  return (
    <div style={{ position: "absolute", left: x - h * 0.32, top: base - h - Math.abs(s) * 14, transform: "rotate(7deg)" }}>
      <Peasant look={BOLOGNA_SOLDIER} height={h} expr="shocked" legSwing={s * 24} armL={40 + s * 35} armR={40 - s * 35} cape={-s * 2} lookX={1} glow={false} />
    </div>
  );
};

const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const drift = Math.sin(f / 60) * 30;
  return (
    <AbsoluteFill>
      <Sky stops="#2B1E3F 0%, #7A3A4E 35%, #E2763A 70%, #F3B45A 90%" sun={[1450, 560]} />
      <PageSurface top={770} />
      <PopUp at={6} originY={790} depth={0.25} drift={drift}>
        <svg width={1920} height={1080}>
          <Mountain x={200} base={790} w={520} h={330} light="#7A4A5E" dark="#5A324A" snow />
          <Mountain x={620} base={790} w={460} h={250} light="#8A5260" dark="#64384A" />
          <Mountain x={1840} base={790} w={520} h={300} light="#7A4A5E" dark="#5A324A" snow />
        </svg>
      </PopUp>
      <PopUp at={16} originY={810} depth={0.45} drift={drift}>
        <svg width={1920} height={1080}>
          <Wall x0={980} x1={1900} base={810} h={150} gateX={1450} />
          <Tower x={1250} base={700} w={70} h={430} lit={1} />
          <g transform="rotate(4 1360 700)"><Tower x={1360} base={700} w={80} h={300} light="#B9774A" dark="#8A4A2E" lit={1} /></g>
          <Tower x={1700} base={680} w={90} h={220} lit={1} />
        </svg>
      </PopUp>
      <PopUp at={26} originY={860} depth={0.7} drift={drift}>
        <svg width={1920} height={1080}>
          <Pine x={880} base={860} h={230} /><Pine x={960} base={850} h={170} /><Pine x={1900} base={880} h={260} />
        </svg>
      </PopUp>
      {f > 40 ? [0, 1, 2, 3, 4].map((i) => (
        <Runner key={i} x={-120 + (f - 40) * 5.2 - i * 150 + (i % 2) * 40} base={905 + (i % 2) * 22} h={190} ph={i * 1.3} />
      )) : null}
      <PopUp at={34} originY={1080} depth={1} drift={drift}>
        <div style={{ position: "absolute", left: 120, top: 470, transform: `rotate(${Math.sin(f / 25) * 1.5}deg)`, transformOrigin: "50% 100%" }}>
          <Peasant height={600} expr={f < 150 ? "neutral" : "shocked"} lookX={1} blink={blinkAt(f, 20)} armL={10 + (f > 150 ? 30 : 0)} armR={f > 150 ? 70 + Math.sin(f / 4) * 6 : 12} cape={Math.sin(f / 18)} />
        </div>
      </PopUp>
      <Tag at={50} x={1230} y={120} text="NORTHERN ITALY" />
      <WaxSeal text="1325" sub="15 NOV" at={82} x={1650} y={330} size={230} />
      <Lantern x="75%" y="55%" strength={1} />
      <Dust n={40} seed="s2" />
      <Vignette k={0.7} />
    </AbsoluteFill>
  );
};

// ---------- scene 3: close-up reaction ----------
const Bar: React.FC<{ at: number; w: number; color: string; label: string; y: number }> = ({ at, w, color, label, y }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, at + 22);
  return (
    <div style={{ position: "absolute", left: 1000, top: y }}>
      <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 44, color: "#F7EBD3", textShadow: `3px 3px 0 ${INK}`, marginBottom: 10, opacity: p }}>{label}</div>
      <div style={{ width: w * p, height: 70, background: color, border: `5px solid ${INK}`, boxShadow: "7px 9px 0 rgba(20,8,4,0.45)",
        backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 8px, rgba(0,0,0,0) 8px 46px)" }} />
    </div>
  );
};

const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const angry = f > 80;
  const shake = angry ? Math.sin(f * 1.3) * 4 : 0;
  return (
    <AbsoluteFill>
      <Sky stops="#3A1E36 0%, #9A4A42 55%, #E8904A 100%" />
      <svg width={1920} height={1080} style={{ position: "absolute", filter: "blur(5px)", opacity: 0.7 }}>
        <Tower x={300} base={1080} w={140} h={760} lit={1} />
        <Tower x={1600} base={1080} w={160} h={620} lit={1} />
        <Mountain x={900} base={1080} w={1100} h={420} light="#7A4A5E" dark="#5A324A" />
      </svg>
      <Cam zoom={[1.0, 1.06]} len={150} pan={10}>
        <div style={{ position: "absolute", left: 140 + shake, top: 150 }}>
          <Peasant height={1300} expr={angry ? "angry" : "shocked"} blink={angry ? 0 : blinkAt(f, 40)} lookX={angry ? 0 : 1}
            armL={angry ? 75 + Math.sin(f / 3) * 10 : 15} armR={angry ? 75 - Math.sin(f / 3) * 10 : 15} cape={Math.sin(f / 15)} />
        </div>
        <Bar at={10} w={760} color="#C8473A" label="BOLOGNA" y={250} />
        <Bar at={26} w={170} color="#3E6E8E" label="MODENA" y={470} />
        <WaxSeal text="LOST" sub="ANYWAY" at={84} x={1560} y={760} size={260} rot={-14} />
      </Cam>
      <Dust n={34} seed="s3" />
      <Vignette k={0.75} />
    </AbsoluteFill>
  );
};

// ---------- scene 4: the well and the bucket ----------
const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const drift = Math.sin(f / 60) * 26;
  const grab = 108;
  const rise = ease(f, 40, 95);
  const raise = f < grab ? interpolate(f, [80, grab], [10, 60], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 150 + Math.sin((f - grab) / 6) * 12;
  const expr: Expr = f < grab ? "neutral" : f < 140 ? "smug" : "happy";
  return (
    <AbsoluteFill>
      <Sky stops="#22344A 0%, #4E6378 40%, #D98A55 85%, #F0B66A 100%" sun={[380, 640]} />
      <PageSurface top={780} />
      <PopUp at={4} originY={800} depth={0.25} drift={drift}>
        <svg width={1920} height={1080}>
          <Mountain x={400} base={800} w={900} h={220} light="#6F6A3B" dark="#55512C" />
          <Mountain x={1400} base={800} w={1000} h={260} light="#7A7444" dark="#5E5A33" />
          <Pine x={1780} base={800} h={200} /><Pine x={1700} base={800} h={150} />
        </svg>
      </PopUp>
      <PopUp at={14} originY={930} depth={0.6} drift={drift}>
        <svg width={1920} height={1080}>
          <Well x={960} base={930} />
          <line x1={960} y1={-260 + 930} x2={960} y2={930 - 150 - (1 - rise) * 30 - rise * 70} stroke="#8A6A44" strokeWidth={5} />
          {f < grab ? <g transform={`translate(960 ${930 - 120 - rise * 95})`}><Bucket size={0.9} /></g> : null}
        </svg>
      </PopUp>
      <PopUp at={22} originY={1060} depth={0.9} drift={drift}>
        <div style={{ position: "absolute", left: 1270, top: 470 }}>
          <Peasant look={MODENA_SOLDIER} height={590} expr={expr} blink={blinkAt(f, 10)} lookX={f < grab ? -1 : 0} armL={f > 140 ? 20 + Math.sin(f / 5) * 18 : 10} armR={raise}
            cape={Math.sin(f / 16)} holdRight={f >= grab ? <g transform="translate(0 70)"><Bucket size={0.9} glow={0.6} /></g> : undefined} />
        </div>
      </PopUp>
      <PopUp at={30} originY={1080} depth={1.1} drift={drift}>
        <div style={{ position: "absolute", left: 40, top: 520 }}>
          <Peasant look={BOLOGNA_SOLDIER} height={560} expr={f < grab ? "shocked" : "angry"} blink={blinkAt(f, 60)} lookX={1} armL={f >= grab ? 60 + Math.sin(f / 3) * 8 : 20} armR={30} cape={Math.sin(f / 14)} />
        </div>
      </PopUp>
      <Tag at={60} x={760} y={110} text="one plain wooden bucket" rot={3} />
      <Lantern x="50%" y="55%" strength={0.9} />
      <Dust n={36} seed="s4" />
      <Vignette k={0.7} />
    </AbsoluteFill>
  );
};

// ---------- scene 5: the relic ----------
const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const glow = ease(f, 10, 50);
  const blocks = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const x = c * 240 - (r % 2) * 120, y = r * 125;
    blocks.push(<rect key={`${r}${c}`} x={x + 4} y={y + 4} width={232} height={117} fill={(r * 3 + c) % 4 === 0 ? "#3A2E28" : "#33281F"} stroke="#1A120D" strokeWidth={6} />);
  }
  return (
    <AbsoluteFill style={{ background: "#2A211C" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>{blocks}</svg>
      <Cam zoom={[1.08, 1.0]} len={150} pan={6}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <defs><radialGradient id="niche" cx="0.5" cy="0.6" r="0.6"><stop offset="0" stopColor={`rgba(255,200,110,${0.95 * glow})`} /><stop offset="1" stopColor="#3A2214" /></radialGradient></defs>
          <path d="M 760 900 L 760 420 Q 960 200 1160 420 L 1160 900 Z" fill="url(#niche)" stroke={INK} strokeWidth={8} />
          <rect x={730} y={890} width={460} height={40} fill="#6B5A4C" stroke={INK} strokeWidth={5} />
          <g transform={`translate(960 ${880 + Math.sin(f / 20) * 6})`}><Bucket size={2.1} glow={glow} /></g>
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: serif, fontWeight: 900, fontSize: 84, color: "#F3C66A",
          textShadow: "0 0 30px rgba(255,180,70,0.6), 4px 5px 0 #1A0C06", opacity: ease(f, 30, 50), transform: `translateY(${(1 - ease(f, 30, 50)) * 30}px)` }}>STILL IN MODENA</div>
        <WaxSeal text="700" sub="YEARS" at={70} x={1430} y={620} size={240} />
      </Cam>
      <Lantern x="50%" y="62%" strength={1.4 * glow} />
      <Dust n={60} seed="s5" />
      <Vignette k={0.85} />
    </AbsoluteFill>
  );
};

const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const open = 1 - ease(f, 6, 50);
  return (
    <AbsoluteFill>
      <Desk />
      <Lantern x="20%" y="20%" strength={1.3} />
      <Cam zoom={[1.15, 1]} len={60} pan={6}>
        <Book open={open} left={<div />} right={<div />} />
      </Cam>
      <WaxSeal text="PP" at={56} x={1300} y={780} size={170} />
      <Dust n={30} seed="s6" />
      <Vignette k={0.9} />
      <AbsoluteFill style={{ background: "#000", opacity: ease(f, 90, 105) }} />
    </AbsoluteFill>
  );
};

// ---------- timeline ----------
const T = 30; // page-turn length
const SCENES: { from: number; to: number; C: React.FC }[] = [
  { from: 0, to: 135, C: Scene1 },
  { from: 120, to: 370, C: Scene2 },
  { from: 340, to: 505, C: Scene3 },
  { from: 475, to: 675, C: Scene4 },
  { from: 645, to: 790, C: Scene5 },
  { from: 770, to: STYLE_TEST_FRAMES, C: Finale },
];

export const PaperStyleTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#120804" }}>
      {SCENES.map(({ from, to, C }, i) => {
        const p = i === 0 ? 1 : interpolate(f, [from, from + T], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <AbsoluteFill style={{ clipPath: p < 1 ? turnClip(p) : undefined }}><C /></AbsoluteFill>
            {i > 0 ? <PageTurn p={p} /> : null}
          </Sequence>
        );
      })}
      <Grain />
      <Sequence from={30}><Audio src={staticFile("episodes/styletest/narration.wav")} /></Sequence>
      <Audio src={staticFile("sfx/music_bed.mp3")} volume={0.09} loop />
      {SCENES.slice(1).map((s, i) => <Sequence key={`w${i}`} from={s.from} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} /></Sequence>)}
      {[62, 120 + 82, 340 + 84, 645 + 70, 770 + 56].map((t, i) => <Sequence key={`p${i}`} from={t} durationInFrames={20}><Audio src={staticFile("sfx/pop.wav")} volume={0.5} /></Sequence>)}
    </AbsoluteFill>
  );
};
