import { continueRender, delayRender, staticFile } from "remotion";
export const FPS = 30;
/** Convert seconds to frames. */
export const sec = (s: number) => Math.round(s * FPS);

// The "Documentary Tone" palette from the character sheet
export const C = {
  paper: "#EFDDBA",
  paperLight: "#F7EBD3",
  sand: "#C9A273",
  brown: "#6B4128",
  olive: "#6F6A3B",
  steel: "#3D6A93",
  navy: "#1E2B47",
  brick: "#B44F2D",
  mustard: "#E3A62F",
  cream: "#FBF3E2",
  charcoal: "#2E2B29",
  skin: "#F2C9A0",
  skinShade: "#DDA77C",
  hair: "#5B3A22",
  white: "#FFFFFF",
};

// Fonts are bundled in public/fonts so renders work offline.
const faces: [string, string, string][] = [
  ["Poppins", "400", "Poppins-400"], ["Poppins", "600", "Poppins-600"], ["Poppins", "800", "Poppins-800"],
  ["Special Elite", "400", "SpecialElite-400"], ["Cinzel", "700", "Cinzel-700"], ["Cinzel", "900", "Cinzel-900"],
];
if (typeof document !== "undefined") {
  faces.forEach(([family, weight, file]) => {
    const h = delayRender(`font ${file}`);
    const ff = new FontFace(family, `url(${staticFile(`fonts/${file}.woff2`)}) format("woff2")`, { weight });
    ff.load().then((f) => { (document.fonts as unknown as Set<FontFace>).add(f); continueRender(h); }).catch(() => continueRender(h));
  });
}
export const sans = "Poppins, sans-serif";
export const typewriter = "'Special Elite', monospace";
export const serif = "Cinzel, serif";
