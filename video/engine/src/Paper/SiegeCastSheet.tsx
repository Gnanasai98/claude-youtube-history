import React from "react";
import { AbsoluteFill } from "remotion";
import { serif } from "../PastPages/theme";
import { Peasant, Expr, PEASANT } from "./Peasant";
import { ART } from "./style";
import { SIEGE_LEADS, SIEGE_EXTRAS } from "./siegeCast";

const cream = "#F3E2BF";
const Label: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 30 }) => (
  <div style={{ fontFamily: serif, fontWeight: 700, fontSize: size, color: ART.glow, letterSpacing: 4, border: `2px solid ${ART.brass}`, borderRadius: 30, padding: "6px 26px", display: "inline-block" }}>{children}</div>
);
const Name: React.FC<{ n: string; t: string; s?: number }> = ({ n, t, s = 1 }) => (
  <div style={{ textAlign: "center", marginTop: 10 * s }}>
    <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 24 * s, color: cream, whiteSpace: "nowrap" }}>{n}</div>
    <div style={{ fontFamily: "Special Elite, monospace", fontSize: 17 * s, color: ART.brass, whiteSpace: "nowrap" }}>{t}</div>
  </div>
);

export const Head: React.FC<{ expr: Expr; size: number }> = ({ expr, size }) => {
  const u = size / 340;
  return (
    <div style={{ width: size, height: size * 0.98, position: "relative" }}>
      <div style={{ position: "absolute", left: -30 * u, top: 0, width: 400 * u, height: 330 * u, overflow: "hidden" }}>
        <Peasant expr={expr} look={PEASANT} height={825 * u} style={{ marginTop: -5 * u }} />
      </div>
    </div>
  );
};

// Hero object: the boiled leather shoe (running prop), with the amber halo.
export const HeroShoe: React.FC<{ size: number }> = ({ size }) => (
  <svg viewBox="-160 -120 320 220" style={{ width: size, height: size * 0.69, overflow: "visible", filter: ART.rimCss }}>
    <defs><radialGradient id="shoeHalo"><stop offset="0%" stopColor={ART.glow} stopOpacity={0.35} /><stop offset="100%" stopColor={ART.glow} stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={0} cy={0} rx={220} ry={160} fill="url(#shoeHalo)" />
    <path d="M -120 60 L -112 -80 Q -110 -96 -90 -96 L -40 -96 Q -24 -96 -24 -80 L -22 -10 Q 40 -6 96 18 Q 136 34 132 60 Z" fill={ART.leather} stroke={ART.line} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -24 -10 Q 40 -6 96 18 Q 136 34 132 60 L 60 60 Q 70 30 -24 22 Z" fill={ART.brown} opacity={0.6} />
    <path d="M -126 60 L 136 60 L 132 78 L -122 78 Z" fill={ART.dark} stroke={ART.line} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -112 -70 L -26 -70" stroke={ART.bootsCuff} strokeWidth={8} />
    {[-50, -34, -18].map((y, i) => <path key={i} d={`M -20 ${y + 30} L 10 ${y + 22}`} stroke={ART.glow} strokeWidth={4} strokeLinecap="round" />)}
    <path d="M 20 0 Q 30 -8 44 2 M 70 10 Q 78 4 90 14" stroke={ART.line} strokeWidth={3} fill="none" opacity={0.6} />
  </svg>
);
const Hen: React.FC<{ size: number }> = ({ size }) => (
  <svg viewBox="-100 -110 200 200" style={{ width: size, height: size, overflow: "visible", filter: "drop-shadow(5px 7px 0 rgba(20,10,5,0.3))" }}>
    <path d="M -70 30 Q -80 -40 -10 -50 Q 20 -90 50 -70 Q 70 -60 60 -30 Q 80 -10 50 40 Q 0 70 -70 30 Z" fill="#E8D6B0" stroke={ART.line} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -70 30 Q -100 0 -90 -40 Q -70 -20 -60 0 Z" fill="#C9B89A" stroke={ART.line} strokeWidth={4} />
    <path d="M 38 -84 Q 46 -100 54 -84 Q 62 -98 66 -80 Z" fill={ART.red} stroke={ART.line} strokeWidth={3} />
    <path d="M 62 -56 L 84 -50 L 62 -44 Z" fill={ART.brass} stroke={ART.line} strokeWidth={3} />
    <circle cx={50} cy={-60} r={9} fill={ART.eyeWhite} stroke={ART.line} strokeWidth={3} /><circle cx={52} cy={-59} r={4} fill={ART.pupil} />
    <path d="M -10 50 L -14 80 M 20 50 L 24 80" stroke={ART.brass} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

export const SiegeCastSheet: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #2A1A12 0%, ${ART.bg} 70%)`, padding: 40 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <Label size={34}>CAST SHEET</Label>
      <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 34, color: cream }}>8 Disgusting Things People Ate to Survive a Siege</div>
    </div>
    <div style={{ position: "absolute", left: 40, top: 120 }}><Label size={24}>LEADS</Label></div>
    <div style={{ position: "absolute", left: 30, top: 190, display: "flex", gap: 14 }}>
      {SIEGE_LEADS.map((c, i) => (
        <div key={c.id} style={{ width: 268, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ height: 520, display: "flex", alignItems: "flex-end" }}>
            <Peasant look={c.look} height={470} expr={(["happy", "neutral", "neutral", "neutral", "smug", "sad", "neutral", "neutral", "sad"] as Expr[])[i]} armR={i === 0 ? 40 : 6} />
          </div>
          <Name n={c.name} t={c.tag} />
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 40, top: 800 }}><Label size={24}>EXPRESSIONS</Label></div>
    <div style={{ position: "absolute", left: 40, top: 860, display: "flex", gap: 26 }}>
      {(["neutral", "happy", "smug", "shocked", "angry", "disgusted", "sad"] as Expr[]).map((e) => (
        <div key={e} style={{ textAlign: "center" }}>
          <Head expr={e} size={150} />
          <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 22, color: cream, marginTop: 4 }}>{e[0].toUpperCase() + e.slice(1)}</div>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 1500, top: 800 }}><Label size={24}>HERO OBJECT</Label></div>
    <div style={{ position: "absolute", left: 1500, top: 870, display: "flex", alignItems: "flex-end", gap: 70 }}>
      <div style={{ textAlign: "center" }}><HeroShoe size={330} /><Name n="The boiled shoe" t="running prop · open → #6 → #3 → #1" /></div>
      <div style={{ textAlign: "center" }}><Hen size={180} /><Name n="Mrs Milligan" t="#6 · hen" /></div>
    </div>
    <div style={{ position: "absolute", left: 40, top: 1120 }}><Label size={24}>EXTRAS</Label></div>
    <div style={{ position: "absolute", left: 20, top: 1170, display: "flex", gap: 6 }}>
      {SIEGE_EXTRAS.map((c) => (
        <div key={c.name} style={{ width: 226, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ height: 330, display: "flex", alignItems: "flex-end" }}><Peasant look={c.look} height={300} expr="neutral" /></div>
          <Name n={c.name} t={c.tag} s={0.85} />
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
