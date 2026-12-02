import React from "react";
import { Character, Hair, Hat, Outfit, Pose, outfits, poses } from "../PastPages/Character";
import { C, typewriter } from "../PastPages/theme";
import type { Action, CastMember, Look } from "./types";

type LookDef = { outfit: Outfit; hair?: Hair; hat?: Hat; glasses?: boolean; mustache?: boolean; earrings?: boolean };

// Era-neutral wardrobe in the Past Pages palette. Add new looks here.
export const LOOKS: Record<Look, LookDef> = {
  peasantM: { outfit: { jacket: C.olive, shirt: C.cream, pants: C.brown, belt: C.hair }, hair: "messy", hat: "cap" },
  peasantF: { outfit: { jacket: C.brick, shirt: C.cream, pants: C.brown, skirt: true, skirtColor: C.brown }, hair: "bun", hat: "kerchief" },
  noble: { outfit: { jacket: C.navy, shirt: C.cream, pants: C.charcoal, belt: C.mustard }, hair: "sidePart", mustache: true },
  nobleF: { outfit: { jacket: "#7B3F61", pants: "#7B3F61", skirt: true, skirtColor: "#7B3F61", scarf: C.mustard }, hair: "wavyLong", earrings: true },
  priest: { outfit: { jacket: C.charcoal, shirt: C.white, pants: C.charcoal, skirt: true, skirtColor: C.charcoal }, hair: "none", hat: "skullcap" },
  doctor: { outfit: { jacket: C.charcoal, shirt: C.cream, pants: C.charcoal, skirt: true, skirtColor: C.charcoal }, hair: "sidePart", hat: "brim", glasses: true },
  soldier: { outfit: { jacket: C.brick, shirt: "#8C8F94", pants: C.charcoal, belt: C.brown }, hair: "none", hat: "kettle" },
  king: { outfit: { jacket: "#7B1E2B", shirt: C.mustard, pants: C.charcoal, skirt: true, skirtColor: "#7B1E2B", belt: C.mustard }, hair: "wavyLong", hat: "crown", mustache: true },
  narrator: { outfit: outfits.narrator, hair: "sidePart" },
  merchant: { outfit: { jacket: C.steel, shirt: C.cream, pants: C.brown, belt: C.brown }, hair: "sidePart", hat: "hood" },
  child: { outfit: { jacket: C.mustard, pants: C.brown, shortSleeves: true }, hair: "messy" },
  sailor: { outfit: { jacket: C.navy, shirt: C.white, pants: C.cream, belt: C.brown }, hair: "messy", hat: "kerchief" },
  scholar: { outfit: { jacket: C.brown, shirt: C.cream, pants: C.charcoal, skirt: true, skirtColor: C.brown }, hair: "messy", glasses: true },
};

const dance = (f: number, seed: number): Pose => {
  const s = Math.sin((f / 30) * Math.PI * 2 * 1.3 + seed);
  const c = Math.cos((f / 30) * Math.PI * 2 * 0.65 + seed * 2);
  return {
    la: [-120 - 30 * c, -40 + 30 * s],
    ra: [120 + 30 * s, 40 - 30 * c],
    ll: [-10 + 30 * s, Math.max(0, -50 * s)],
    rl: [10 + 30 * s, Math.max(0, 50 * s)],
    drop: Math.abs(s) * -10,
    lean: 10 * c,
    head: 12 * s,
  };
};

export const poseFor = (a: Action | undefined, f: number, seed: number): Pose => {
  switch (a) {
    case "talk": return poses.talk(f);
    case "explain": return poses.explain(f);
    case "point": return poses.point();
    case "think": return poses.think();
    case "wave": return poses.wave(f);
    case "walk": return poses.walk(f + seed * 7);
    case "run": return poses.run(f + seed * 5);
    case "crouch": return poses.crouch(f, false);
    case "brace": return poses.brace();
    case "dance": return dance(f, seed);
    case "cheer": {
      const s = Math.sin(f / 5 + seed);
      return { la: [-150, -20 + 10 * s], ra: [150, 20 - 10 * s], ll: [-4, 0], rl: [4, 0], drop: -Math.abs(s) * 8 };
    }
    case "shrug": return { la: [-55, -100], ra: [55, 100], ll: [-4, 0], rl: [4, 0], head: 8 };
    default: return poses.stand();
  }
};

export const CastFigure: React.FC<{
  m: CastMember; frame: number; width: number; groundY: number; baseHeight: number; seed: number; speaking: boolean; enter: number;
}> = ({ m, frame, width, groundY, baseHeight, seed, speaking, enter }) => {
  const def = LOOKS[m.look] ?? LOOKS.peasantM;
  const h = baseHeight * (m.scale ?? 1) * (m.look === "child" ? 0.72 : 1);
  const x = m.x * width;
  return (
    <>
      <Character
        x={x}
        y={groundY + (1 - enter) * 40}
        height={h}
        frame={frame}
        seed={seed}
        outfit={def.outfit}
        hair={def.hair}
        hat={def.hat}
        glasses={def.glasses}
        mustache={def.mustache}
        earrings={def.earrings}
        expression={m.expression ?? "neutral"}
        pose={poseFor(m.action, frame, seed)}
        talking={!!m.talking && speaking}
        flip={m.flip}
        style={{ opacity: enter }}
      />
      {m.name ? (
        <div style={{
          position: "absolute", left: x - 300, width: 600, top: groundY - h * 1.12, textAlign: "center",
          fontFamily: typewriter, fontSize: h * 0.075, color: C.charcoal, opacity: enter,
        }}>
          <span style={{ background: "rgba(251,243,226,0.85)", padding: "4px 14px", borderRadius: 8 }}>{m.name}</span>
        </div>
      ) : null}
    </>
  );
};
