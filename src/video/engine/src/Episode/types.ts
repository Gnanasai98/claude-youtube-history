// The data an episode is made of. The pipeline writes this as JSON;
// Remotion turns it into a video. Same format for Shorts and long videos.
import type { Expression } from "../PastPages/Character";

export type Look =
  | "peasantM" | "peasantF" | "noble" | "nobleF" | "priest" | "doctor" | "soldier"
  | "king" | "narrator" | "merchant" | "child" | "sailor" | "scholar";

export type Action =
  | "stand" | "talk" | "explain" | "point" | "think" | "wave" | "walk" | "run"
  | "crouch" | "dance" | "cheer" | "shrug" | "brace";

export type CastMember = {
  look: Look;
  x: number; // 0..1 across the screen
  action?: Action;
  expression?: Expression;
  flip?: boolean;
  scale?: number; // 1 = normal size
  talking?: boolean; // mouth moves with the narration
  name?: string; // small label above the head
};

export type Setting = "town" | "field" | "interior" | "church" | "castle" | "night" | "sea" | "desert" | "plain";
export type SceneType = "story" | "title" | "stat" | "map" | "list" | "end";
export type Transition = "cut" | "fade" | "wipe" | "zoom" | "iris" | "slide";
export type CameraMove = "in" | "out" | "left" | "right" | "shake" | "still";

export type Word = { text: string; start: number; end: number };

export type Scene = {
  type: SceneType;
  narration: string;
  setting?: Setting;
  cast?: CastMember[];
  crowd?: number; // extra background figures
  crowdAction?: Action;
  text?: string; // headline
  sub?: string; // small line under the headline
  stamp?: string; // rubber-stamp word that slams in
  number?: string; // stat scenes
  place?: string; // map scenes
  year?: string;
  items?: string[]; // list scenes
  camera?: CameraMove;
  transition?: Transition;
  // filled in by the voice step
  start?: number;
  end?: number;
};

export type Episode = {
  slug: string;
  format: "short" | "long";
  title: string;
  scenes: Scene[];
  words?: Word[];
  audio?: string; // path under public/
  duration?: number; // seconds
  music?: string;
};
