// Painterly material system. Surfaces read as hand painted, not mechanically generated:
//  - a seeded brush-stroke atlas drawn on a canvas (value strokes, colour patches, stroke height),
//  - triplanar sampling in world space at two scales, so nothing visibly repeats and nothing needs UVs,
//  - vertex colours carry the geology (strata, patches, cavity and edge tones),
//  - a stylised normal from the stroke heights,
//  - painted light: soft-stepped shading with brush-jittered band edges, and shadows that fall to a
//    deep warm tone instead of black.
import * as THREE from "three";
import { rng } from "./rng";

const S = 1024;
type Stroke = { x: number; y: number; a: number; len: number; w: number; v: number; al: number; bend: number };
function strokes(seed: number, n: number, len: [number, number], w: [number, number], spread: number): Stroke[] {
  const R = rng(seed), out: Stroke[] = [];
  for (let i = 0; i < n; i++) out.push({ x: R() * S, y: R() * S, a: (R() - 0.5) * spread + (R() < 0.15 ? Math.PI / 2 : 0), len: len[0] + R() * (len[1] - len[0]), w: w[0] + R() * (w[1] - w[0]), v: R(), al: 0.18 + R() * 0.4, bend: (R() - 0.5) * 0.6 });
  return out;
}
// Draw strokes with wrap-around so the atlas tiles without seams.
function draw(g: CanvasRenderingContext2D, list: Stroke[], tone: (s: Stroke) => number) {
  g.lineCap = "round";
  for (const s of list) {
    const c = Math.round(tone(s)), dx = Math.cos(s.a) * s.len / 2, dy = Math.sin(s.a) * s.len / 2;
    g.strokeStyle = `rgba(${c},${c},${c},${s.al})`; g.lineWidth = s.w;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const x = s.x + ox, y = s.y + oy; if (x < -s.len || x > S + s.len || y < -s.len || y > S + s.len) continue;
      g.beginPath(); g.moveTo(x - dx, y - dy); g.quadraticCurveTo(x - dy * s.bend, y + dx * s.bend, x + dx, y + dy); g.stroke();
    }
  }
}
function layer(fill: number, passes: [Stroke[], (s: Stroke) => number][], blur = 0) {
  const c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!;
  g.fillStyle = `rgb(${fill},${fill},${fill})`; g.fillRect(0, 0, S, S);
  for (const [l, t] of passes) draw(g, l, t);
  if (blur) { const d = document.createElement("canvas"); d.width = d.height = S; const gd = d.getContext("2d")!; gd.filter = `blur(${blur}px)`; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) gd.drawImage(c, ox, oy); return gd.getImageData(0, 0, S, S).data; }
  return g.getImageData(0, 0, S, S).data;
}

let atlas: { brush: THREE.Texture; normal: THREE.Texture } | null = null;
// R: stroke value, G: large colour patches, B: stroke height. Plus a normal map from B.
export function brushAtlas() {
  if (atlas) return atlas;
  const big = strokes(11, 320, [150, 450], [50, 130], 0.6), mid = strokes(12, 1300, [60, 180], [16, 40], 0.7), fine = strokes(13, 800, [20, 60], [5, 12], 0.9);
  const R = layer(128, [[big, (s) => 96 + s.v * 64], [mid, (s) => 104 + s.v * 48], [fine, (s) => 108 + s.v * 40]], 1.6);
  const G = layer(128, [[strokes(14, 120, [200, 600], [90, 240], 0.8), (s) => 20 + s.v * 215]], 18);
  const B = layer(110, [[mid, (s) => 150 + s.v * 60], [fine, (s) => 140 + s.v * 80]], 1.2);
  const c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!, im = g.createImageData(S, S);
  for (let i = 0; i < S * S; i++) { im.data[i * 4] = R[i * 4]; im.data[i * 4 + 1] = G[i * 4]; im.data[i * 4 + 2] = B[i * 4]; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
  // stylised normal: stroke ridges only, softened
  const n = document.createElement("canvas"); n.width = n.height = S; const gn = n.getContext("2d")!, nm = gn.createImageData(S, S);
  const H = (x: number, y: number) => B[(((y + S) % S) * S + ((x + S) % S)) * 4] / 255;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * 2.2, dy = (H(x, y + 1) - H(x, y - 1)) * 2.2, l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4;
    nm.data[i] = (-dx / l * 0.5 + 0.5) * 255; nm.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; nm.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; nm.data[i + 3] = 255;
  }
  gn.putImageData(nm, 0, 0);
  const brush = new THREE.CanvasTexture(c), normal = new THREE.CanvasTexture(n);
  for (const t of [brush, normal]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.generateMipmaps = true; }
  atlas = { brush, normal };
  return atlas;
}

export type Paint = {
  scale?: [number, number];        // world metres per atlas tile, two octaves
  patchScale?: number;             // metres per colour-patch tile
  patchA?: string; patchB?: string;// colour patches multiplied in (e.g. sienna, ochre)
  strokes?: number;                // stroke value contrast
  bumps?: number;                  // stylised normal strength
  bands?: number; step?: number;   // light steps and how strongly to snap to them
  shadow?: string; shadowMix?: number; shadowEnd?: number; // warm shadow floor
  jitter?: number;                 // how much brush strokes break up the light-band edges
  strata?: number;                 // painted strata lines per metre of height (0 = none)
  atlas?: { brush: THREE.Texture; normal: THREE.Texture }; // another atlas (same channels, A = crack mask)
  cracks?: number;                 // how dark the atlas cracks paint (0 = ignore A)
  edge?: number;                   // band edge softness: small = crisp illustrated light shapes
};
const lin = (h: string) => new THREE.Color(h); // THREE.Color is linear internally

export function painterly<M extends THREE.MeshStandardMaterial>(mat: M, o: Paint = {}): M {
  const { brush, normal } = o.atlas ?? brushAtlas();
  const sc = o.scale ?? [1.6, 0.45], pa = lin(o.patchA ?? "#B0603A"), pb = lin(o.patchB ?? "#E0B070"), sh = lin(o.shadow ?? "#3A1E12");
  mat.customProgramCacheKey = () => "paint" + JSON.stringify(o);
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uBrush: { value: brush }, uBNorm: { value: normal }, uPA: { value: pa }, uPB: { value: pb }, uSh: { value: sh } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPW; varying vec3 vPN;")
      .replace("#include <project_vertex>", `#include <project_vertex>
        vec4 pw4 = vec4(transformed, 1.0); vec3 pn = objectNormal;
        #ifdef USE_INSTANCING
          pw4 = instanceMatrix * pw4; pn = mat3(instanceMatrix) * pn;
        #endif
        vPW = (modelMatrix * pw4).xyz; vPN = normalize(mat3(modelMatrix) * pn);`);
    let fs = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vPW; varying vec3 vPN; uniform sampler2D uBrush; uniform sampler2D uBNorm; uniform vec3 uPA; uniform vec3 uPB; uniform vec3 uSh;
      float ppVal; float ppPatch;
      vec4 tri(sampler2D t, vec3 p, vec3 w){ return texture2D(t, p.zy) * w.x + texture2D(t, p.xz) * w.y + texture2D(t, p.xy) * w.z; }`);
    fs = fs.replace("#include <color_fragment>", `#include <color_fragment>
      vec3 tw = pow(abs(vPN), vec3(4.0)); tw /= (tw.x + tw.y + tw.z);
      vec4 b1 = tri(uBrush, vPW / ${sc[0].toFixed(3)}, tw), b2 = tri(uBrush, vPW / ${sc[1].toFixed(3)} + 0.37, tw);
      ppVal = mix(b1.r, b2.r, 0.45);
      ppPatch = tri(uBrush, vPW / ${(o.patchScale ?? 5).toFixed(3)} + 0.11, tw).g;
      vec3 pc = diffuseColor.rgb;
      pc = mix(pc, pc * uPA * 1.6, smoothstep(0.52, 0.85, ppPatch) * 0.55);
      pc = mix(pc, pc * uPB * 1.5, smoothstep(0.45, 0.15, ppPatch) * 0.45);
      float flatG = smoothstep(0.6, 0.95, abs(vPN.y));            // ground reads calmer than walls
      float sv = (ppVal - 0.5) * 2.0 * ${(o.strokes ?? 0.9).toFixed(3)} * (1.0 - 0.5 * flatG);
      pc *= 1.0 + sv * 0.6;                                                   // value
      pc *= mix(vec3(0.94, 0.98, 1.05), vec3(1.06, 1.0, 0.93), clamp(sv + 0.5, 0.0, 1.0)); // warm/cool temperature of each stroke
      // painted strata: thin darker seams with a lit lip, wandering with the patch noise (walls only)
      float sw = vPW.y * ${(o.strata ?? 0).toFixed(3)} + (ppPatch - 0.5) * 1.6 + (b1.g - 0.5) * 0.5;
      float sd = abs(fract(sw) - 0.5);
      float brk = smoothstep(0.25, 0.6, tri(uBrush, vPW / 2.3 + 0.7, tw).g);     // seams break up and fade
      float seam = smoothstep(0.455, 0.49, sd) * brk * (1.0 - flatG) * ${(o.strata ?? 0) > 0 ? "1.0" : "0.0"};
      float lip = smoothstep(0.36, 0.43, sd) * (1.0 - smoothstep(0.43, 0.46, sd)) * step(0.5, fract(sw)) * (1.0 - flatG) * ${(o.strata ?? 0) > 0 ? "1.0" : "0.0"};
      pc = mix(pc, pc * vec3(0.62, 0.48, 0.38), seam * 0.6);
      pc = mix(pc, pc * vec3(1.18, 1.12, 1.02), lip * 0.5);
      ${(o.cracks ?? 0) > 0 ? `float ck = max(tri(uBrush, vPW / ${sc[0].toFixed(3)}, tw).a, tri(uBrush, vPW / ${sc[1].toFixed(3)} + 0.37, tw).a * 0.8);
      pc = mix(pc, pc * vec3(0.32, 0.22, 0.17), ck * ${(o.cracks ?? 0).toFixed(3)} * (1.0 - 0.6 * smoothstep(0.6, 0.95, abs(vPN.y))));` : ""}
      diffuseColor.rgb = pc;`);
    // stylised normal: perturb the geometric normal with the stroke-height normals (triplanar, view space)
    fs = fs.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      {
        vec3 nx = tri(uBNorm, vPW / ${sc[0].toFixed(3)}, tw).xyz * 2.0 - 1.0;
        vec3 wn = normalize(vPN + vec3(nx.x * tw.z + nx.x * tw.y, nx.y * tw.z + nx.y * tw.x, nx.x * tw.x + nx.y * tw.y) * ${(o.bumps ?? 0.35).toFixed(3)});
        vec3 pv = normalize((viewMatrix * vec4(wn, 0.0)).xyz); pv *= sign(dot(pv, normal) + 1e-4); // match the shading side
        normal = normalize(normal + (pv - normalize((viewMatrix * vec4(vPN, 0.0)).xyz) * sign(dot(normalize((viewMatrix * vec4(vPN, 0.0)).xyz), normal) + 1e-4)));
      }`);
    fs = fs.replace("#include <opaque_fragment>", `
      {
        float L = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
        float Ls = sqrt(max(L, 0.0)) * ${(o.bands ?? 5).toFixed(1)} + (ppVal - 0.5) * ${(o.jitter ?? 0.4).toFixed(3)};   // perceptual, brush-jittered
        float q = (floor(Ls) + smoothstep(0.5 - ${(o.edge ?? 0.2).toFixed(3)}, 0.5 + ${(o.edge ?? 0.2).toFixed(3)}, fract(Ls))) / ${(o.bands ?? 5).toFixed(1)};
        float Lp = mix(L, q * q, ${(o.step ?? 0.5).toFixed(3)});
        outgoingLight *= Lp / max(L, 1e-4);
        float sh = 1.0 - smoothstep(0.0, ${(o.shadowEnd ?? 0.06).toFixed(3)}, L);
        outgoingLight = mix(outgoingLight, uSh * (0.55 + 0.9 * diffuseColor.rgb), sh * ${(o.shadowMix ?? 0.8).toFixed(3)});
      }
      #include <opaque_fragment>`);
    s.fragmentShader = fs;
  };
  return mat;
}
