import React from "react";
import { Composition } from "remotion";
import { EpisodeVideo, episodeFrames } from "./Episode/Episode";
import { PaperStyleTest, STYLE_TEST_FRAMES } from "./Paper/StyleTest";
import { SheetCompare } from "./Paper/SheetCompare";
import { SiegeCastSheet } from "./Paper/SiegeCastSheet";
import { SiegeBoard } from "./Paper/SiegeBoard";
import { FaceTest } from "./Paper/FaceTest";
import { SiegeEpisode, siegeFrames } from "./Paper/SiegeEpisode";
import { WorldEpisode, worldFrames } from "./Paper/World";
import { RigSheet } from "./Paper/RigSheet";
import { Thumbnail } from "./Paper/Thumbnail";
import { GoldMine, GOLDMINE_FRAMES } from "./Cine/GoldMine";
import { PainterlyCave, PAINTERLY_FRAMES } from "./Cine/PainterlyCave";
import { IllustratedMine, MINE2_FRAMES } from "./Cine/IllustratedMine";
import type { Episode } from "./Episode/types";

// Both compositions take an episode JSON as props (pipeline passes --props=...).
const demo: Episode = {
  slug: "demo", format: "short", title: "Demo",
  scenes: [{ type: "title", narration: "", setting: "town", text: "PAST PAGES", start: 0, end: 3, crowd: 4, crowdAction: "dance" }],
  duration: 3,
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Short" component={EpisodeVideo} fps={30} width={1080} height={1920} durationInFrames={90}
      defaultProps={demo} calculateMetadata={({ props }) => ({ durationInFrames: episodeFrames(props) })} />
    <Composition id="Long" component={EpisodeVideo} fps={30} width={1920} height={1080} durationInFrames={90}
      defaultProps={{ ...demo, format: "long" }} calculateMetadata={({ props }) => ({ durationInFrames: episodeFrames(props) })} />
    <Composition id="PaperStyleTest" component={PaperStyleTest} fps={30} width={1920} height={1080} durationInFrames={STYLE_TEST_FRAMES} />
    <Composition id="SiegeBoard" component={SiegeBoard} fps={30} width={1920} height={1080} durationInFrames={1}
      defaultProps={{ frames: [] }} calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, (props as any).frames.length) })} />
    <Composition id="SiegeEpisode" component={SiegeEpisode as any} fps={30} width={1920} height={1080} durationInFrames={30}
      defaultProps={{ beats: [] }} calculateMetadata={({ props }) => ({ durationInFrames: (props as any).beats.length ? siegeFrames(props as any) : 30 })} />
    <Composition id="WorldEpisode" component={WorldEpisode as any} fps={30} width={1920} height={1080} durationInFrames={30}
      defaultProps={{ beats: [] }} calculateMetadata={({ props }) => ({ durationInFrames: (props as any).beats.length ? worldFrames(props as any) : 30 })} />
    <Composition id="RigSheet" component={RigSheet as any} fps={60} width={1920} height={1080} durationInFrames={120} defaultProps={{}} />
    <Composition id="Thumbnail" component={Thumbnail as any} fps={30} width={1920} height={1080} durationInFrames={1} defaultProps={{ c: 1 }} />
    <Composition id="FaceTest" component={FaceTest as any} fps={30} width={2160} height={1080} durationInFrames={1} defaultProps={{ id: "peasant" }} />
    <Composition id="SiegeCastSheet" component={SiegeCastSheet} fps={30} width={2560} height={1600} durationInFrames={1} />
    <Composition id="SheetCompare" component={SheetCompare} fps={30} width={1920} height={1080} durationInFrames={1} />
    {/* three.js benchmark scene (render with --gl=swangle when there is no GPU) */}
    <Composition id="GoldMine" component={GoldMine} fps={30} width={1920} height={1080} durationInFrames={GOLDMINE_FRAMES} />
    <Composition id="IllustratedMine" component={IllustratedMine} fps={30} width={1920} height={1080} durationInFrames={MINE2_FRAMES} />
    <Composition id="PainterlyCave" component={PainterlyCave} fps={30} width={1920} height={1080} durationInFrames={PAINTERLY_FRAMES} />
  </>
);
