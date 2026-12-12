// Shader patches shared by every material: world-space macro variation (hides texture tiling),
// roughness variation, and a ground-contact darkening for character cards.
import * as THREE from "three";

const NOISE = `
float pp_h(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float pp_n(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(pp_h(i), pp_h(i + vec3(1,0,0)), f.x), mix(pp_h(i + vec3(0,1,0)), pp_h(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(pp_h(i + vec3(0,0,1)), pp_h(i + vec3(1,0,1)), f.x), mix(pp_h(i + vec3(0,1,1)), pp_h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float pp_fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * pp_n(p); p *= 2.03; a *= 0.5; } return s; }
`;
export type Enhance = { macro?: number; macroScale?: number; rough?: number; roughScale?: number; groundAO?: [number, number] };
export function enhance<M extends THREE.MeshStandardMaterial>(mat: M, o: Enhance): M {
  const key = JSON.stringify(o);
  mat.customProgramCacheKey = () => key;
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPPW;")
      .replace("#include <project_vertex>", `#include <project_vertex>
      vec4 ppw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        ppw = instanceMatrix * ppw;
      #endif
      vPPW = (modelMatrix * ppw).xyz;`);
    let fs = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPPW;\n" + NOISE);
    if (o.macro) fs = fs.replace("#include <map_fragment>", `#include <map_fragment>
      float ppm = pp_fbm(vPPW * ${(o.macroScale ?? 0.6).toFixed(3)});
      diffuseColor.rgb *= 1.0 + (ppm - 0.5) * ${(o.macro * 2).toFixed(3)};
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.92, 0.96, 1.06), smoothstep(0.45, 0.75, pp_fbm(vPPW * 0.23 + 7.0)) * ${o.macro.toFixed(3)});`);
    if (o.rough) fs = fs.replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor * (1.0 + (pp_fbm(vPPW * ${(o.roughScale ?? 2.5).toFixed(3)} + 3.1) - 0.5) * ${(o.rough * 2).toFixed(3)}), 0.05, 1.0);`);
    if (o.groundAO) fs = fs.replace("#include <map_fragment>", `#include <map_fragment>
      diffuseColor.rgb *= mix(${o.groundAO[0].toFixed(3)}, 1.0, smoothstep(0.0, ${o.groundAO[1].toFixed(3)}, vMapUv.y));`);
    sh.fragmentShader = fs;
  };
  return mat;
}
