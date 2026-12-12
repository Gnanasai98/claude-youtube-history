// Post-processing: depth of field, subtle bloom, tone mapping, colour grade, vignette, grain, anti-aliasing.
import React, { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { SMAAPass } from "three/examples/jsm/postprocessing/SMAAPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";

export type Grade = { lift: [number, number, number]; gain: [number, number, number]; sat: number; contrast: number; vignette: number; grain: number };
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uLift: { value: new THREE.Vector3() }, uGain: { value: new THREE.Vector3(1, 1, 1) }, uSat: { value: 1 }, uCon: { value: 1 }, uVig: { value: 0.3 }, uGrain: { value: 0.03 }, uFrame: { value: 0 }, uAspect: { value: 16 / 9 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 uLift; uniform vec3 uGain; uniform float uSat, uCon, uVig, uGrain, uFrame, uAspect; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uFrame*0.618) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      c = uLift + c * (uGain - uLift);                       // lift shadows toward a tint, gain highlights
      float l = dot(c, vec3(0.2126,0.7152,0.0722)); c = mix(vec3(l), c, uSat);
      c = (c - 0.5) * uCon + 0.5;
      vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0); float v = smoothstep(1.15, 0.35, length(q)); c *= mix(1.0 - uVig, 1.0, v);
      c += (h(vUv*1000.0) - 0.5) * uGrain;
      gl_FragColor = vec4(clamp(c,0.0,1.0), 1.0); }`,
};

export const Post: React.FC<{ frame: number; focus: number; aperture: number; maxblur: number; bloom: [number, number, number]; grade: Grade; ao?: boolean }> = ({ frame, focus, aperture, maxblur, bloom, grade, ao }) => {
  const { gl, scene, camera, size } = useThree();
  const P = useMemo(() => {
    const composer = new EffectComposer(gl, new THREE.WebGLRenderTarget(size.width, size.height, { type: THREE.HalfFloatType }));
    composer.setPixelRatio(1); composer.setSize(size.width, size.height);
    const bokeh = new BokehPass(scene, camera, { focus, aperture, maxblur });
    const bl = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), bloom[0], bloom[1], bloom[2]);
    const g = new ShaderPass(GradeShader);
    composer.addPass(new RenderPass(scene, camera));
    if (ao) { const g = new GTAOPass(scene, camera, size.width, size.height); g.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1, scale: 1.2, samples: 12 }); g.blendIntensity = 0.85; composer.addPass(g); }
    composer.addPass(bokeh); composer.addPass(bl); composer.addPass(new OutputPass()); composer.addPass(g); composer.addPass(new SMAAPass(size.width, size.height));
    return { composer, bokeh, g };
  }, [gl, scene, camera, size.width, size.height, ao]);
  useFrame(() => {
    const u = P.bokeh.uniforms as any; u.focus.value = focus; u.aperture.value = aperture; u.maxblur.value = maxblur;
    const gu = P.g.uniforms as any; gu.uLift.value.set(...grade.lift); gu.uGain.value.set(...grade.gain); gu.uSat.value = grade.sat; gu.uCon.value = grade.contrast; gu.uVig.value = grade.vignette; gu.uGrain.value = grade.grain; gu.uFrame.value = frame; gu.uAspect.value = size.width / size.height;
    P.composer.render();
  }, 1);
  return null;
};
