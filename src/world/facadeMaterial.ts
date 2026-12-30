import * as THREE from 'three'

/** Shared by every facade, lamp and road so the whole city reacts to time, weather and events together. */
export const cityUniforms = {
  uLights: { value: 0 }, // 0 = day, 1 = night
  uWet: { value: 0 },
  uOutage: { value: 0 },
  uTime: { value: 0 },
}

export interface FacadeUniforms {
  uTint: { value: THREE.Color }
  uTintAmount: { value: number }
  uDark: { value: number }
}

const shared = /* glsl */ `
  varying vec3 vCell;
  flat varying vec3 vSize;
  flat varying vec3 vFacing;
  flat varying vec4 vFacade;
  varying vec3 vSite;
`

/**
 * Draws floors, windows, mullions and interior lights in the fragment shader.
 * One box per building volume gives full facades without thousands of window meshes.
 */
export function createFacadeMaterial() {
  const own: FacadeUniforms = {
    uTint: { value: new THREE.Color('#ffb454') },
    uTintAmount: { value: 0 },
    uDark: { value: 0 },
  }
  const material = new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0 })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, cityUniforms, own)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec4 aFacade;\n${shared}`)
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vCell = (position + 0.5) * vSize;
        vFacing = normal;
        vFacade = aFacade;
        vSite = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        ${shared}
        uniform float uLights, uWet, uOutage, uTintAmount, uDark;
        uniform vec3 uTint;
        float cityHash(vec2 p) { return fract(sin(dot(p, vec2(41.31, 289.17))) * 43758.5453); }
        float paneBand(float f, float a, float b, float w) {
          return smoothstep(a - w, a + w, f) * (1.0 - smoothstep(b - w, b + w, f));
        }`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        float windowMask = 0.0;
        vec3 interior = vec3(0.0);
        float style = vFacade.x;
        bool isRoof = abs(vFacing.y) > 0.5;
        if (isRoof) {
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.42, 0.40), 0.72) * 0.8;
        } else {
          bool sideX = abs(vFacing.x) > 0.5;
          float across = sideX ? vCell.z : vCell.x;
          float span = sideX ? vSize.z : vSize.x;
          float columnWidth = style < 0.5 ? 0.34 : style < 1.5 ? 0.5 : style < 2.5 ? 0.62 : 0.3;
          float columns = max(2.0, floor(span / columnWidth + 0.5));
          float rows = max(1.0, floor(vSize.y / 0.5 + 0.5));
          vec2 grid = vec2(across / span * columns, vCell.y / vSize.y * rows);
          vec2 cell = floor(grid);
          vec2 f = fract(grid);
          vec2 w = clamp(fwidth(grid), 0.0001, 0.5);
          vec4 pane = style < 0.5 ? vec4(0.05, 0.95, 0.12, 0.97)
            : style < 1.5 ? vec4(0.22, 0.78, 0.24, 0.78)
            : style < 2.5 ? vec4(0.02, 0.98, 0.32, 0.86)
            : vec4(0.24, 0.80, 0.08, 0.98);
          float exact = paneBand(f.x, pane.x, pane.y, w.x) * paneBand(f.y, pane.z, pane.w, w.y);
          float average = (pane.y - pane.x) * (pane.w - pane.z);
          float blur = smoothstep(0.35, 0.95, max(w.x, w.y));
          windowMask = mix(exact, average, blur);

          // Glass picks up the sky; each pane sits at a slightly different angle and tint.
          float paneNoise = cityHash(cell + vFacade.y * 7.3);
          vec3 glass = mix(vec3(0.30, 0.40, 0.47), diffuseColor.rgb, style < 0.5 ? 0.5 : 0.18);
          glass *= mix(0.78 + paneNoise * 0.44, 1.0, blur);
          vec3 wall = style < 0.5 ? diffuseColor.rgb * 0.5 : diffuseColor.rgb;
          wall *= 0.94 + 0.12 * cityHash(vec2(cell.y, vFacade.y));

          // Interior lights: whole floors tend to be lit together in offices, single rooms in homes.
          float room = cityHash(cell * 1.7 + vFacade.y);
          float storey = cityHash(vec2(cell.y * 3.1, vFacade.y + (sideX ? 4.0 : 9.0)));
          float occupied = style > 0.5 && style < 1.5 ? room : mix(room, storey, 0.45);
          float share = 0.34 * uLights * (0.4 + vFacade.z);
          float lit = mix(step(1.0 - share, occupied), share, blur);
          vec3 lampColor = mix(vec3(1.0, 0.60, 0.26), vec3(0.72, 0.86, 1.0), step(0.72, cityHash(vec2(vFacade.y, floor(cell.y / 3.0)))) * step(style, 0.5));
          interior = lampColor * lit * (0.55 + 0.9 * cityHash(cell + 3.7)) * windowMask;
          // Ground floor shops and lobbies stay bright.
          float street = (1.0 - step(1.0, cell.y)) * step(vFacade.w, 0.5);
          interior += vec3(1.0, 0.72, 0.42) * street * uLights * 0.9 * windowMask;

          diffuseColor.rgb = mix(wall, glass, windowMask);
          diffuseColor.rgb *= mix(0.62, 1.0, smoothstep(0.0, 2.6, vSite.y));
        }`)
      .replace('#include <roughnessmap_fragment>', /* glsl */ `#include <roughnessmap_fragment>
        roughnessFactor = mix(mix(0.82, 0.5, uWet), 0.12, windowMask);`)
      .replace('#include <metalnessmap_fragment>', /* glsl */ `#include <metalnessmap_fragment>
        metalnessFactor = windowMask * 0.88;`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        float power = 1.0 - max(uDark, uOutage * step(vSite.x, 0.0));
        totalEmissiveRadiance += interior * power * 0.95;
        float edge = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 2.0);
        totalEmissiveRadiance += uTint * uTintAmount * (0.08 + edge * 0.9);`)
  }
  material.customProgramCacheKey = () => 'nexus-facade'
  return { material, uniforms: own }
}

/** Per-volume data read by the shader: style, seed, how busy the building is, and base height. */
export function setFacadeAttribute(geometry: THREE.BufferGeometry, rows: Array<[number, number, number, number]>) {
  geometry.setAttribute('aFacade', new THREE.InstancedBufferAttribute(new Float32Array(rows.flat()), 4))
}
