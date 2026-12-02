// Past Pages house art style tokens. Source of truth: src/channels/past-pages/art/ART_STYLE.md
// Swatches sampled from the approved character sheet (character-sheet-peasant.png).
export const SWATCH = {
  skin: "#FDB46F",      // 1 lit skin
  tan: "#D28E56",       // 2 skin shade / tunic shade
  brown: "#67351C",     // 3 leather: strap, satchel, boots shade
  dark: "#422214",      // 4 hair, shorts
  red: "#8B2012",       // 5 cape
  glow: "#FDC265",      // 6 rim light / lantern
} as const;

export const ART = {
  ...SWATCH,
  line: "#2A140A",          // outline ink (warm near-black, never pure black)
  lineW: 3.5,
  skinShade: "#E39A5C",
  skinDeep: "#C47A42",
  blush: "#F28A6A",
  eyeWhite: "#FFF3DF",
  pupil: "#1E0F07",
  brow: "#3A1C0E",
  mouth: "#5A1A10",
  tongue: "#E0675A",
  hairMid: "#5A2E19",
  hairHi: "#8A4A26",
  hairRim: "#E0954E",
  tunic: "#E8B47E",
  tunicShade: "#CC9160",
  tunicCuff: "#F2C691",
  capeLight: "#A9361D",
  capeShade: "#661408",
  shorts: "#4E2B18",
  shortsShade: "#3A1F11",
  boots: "#8E5733",
  bootsCuff: "#A8693E",
  leather: "#7A4426",
  belt: "#55290F",
  brass: "#E9A85A",
  bg: "#0F0D0F",
  rimCss: "drop-shadow(0 0 2.5px rgba(253,194,101,0.95)) drop-shadow(0 0 16px rgba(253,140,50,0.55)) drop-shadow(0 0 40px rgba(253,120,40,0.25))",
} as const;
