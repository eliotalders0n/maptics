import * as THREE from 'three';

/**
 * Create elevation-based terrain material with color gradient
 * Low elevation = dark green (valleys)
 * Mid elevation = olive green (plateaus)
 * High elevation = tan/brown (peaks)
 */
export function createTerrainMaterial(
  heightmap: THREE.Texture | null,
  boundaryMask: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      heightmap: { value: heightmap },
      boundaryMask: { value: boundaryMask },
      // Dramatic elevation gradient inspired by reference image
      // Zambia: 114m (valleys) → 2953m (peaks)
      colorValley: { value: new THREE.Color('#d4c5a0') },    // Light tan - river valleys
      colorLow: { value: new THREE.Color('#9fb384') },       // Sage green - lowlands
      colorMid: { value: new THREE.Color('#6b8e4e') },       // Forest green - plateaus
      colorHigh: { value: new THREE.Color('#8b7355') },      // Brown - highlands
      colorPeak: { value: new THREE.Color('#5d4e37') },      // Dark brown - peaks
    },
    vertexShader: `
      uniform sampler2D heightmap;

      varying vec2 vUv;
      varying float vElevation;

      void main() {
        vUv = uv;

        // Sample heightmap for displacement
        float height = texture2D(heightmap, uv).r;
        vElevation = height;

        // Displace vertices along normal - increased for dramatic relief
        vec3 newPosition = position + normal * height * 0.5;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D boundaryMask;
      uniform vec3 colorValley;
      uniform vec3 colorLow;
      uniform vec3 colorMid;
      uniform vec3 colorHigh;
      uniform vec3 colorPeak;

      varying vec2 vUv;
      varying float vElevation;

      void main() {
        // Sample boundary mask for transparency
        float mask = texture2D(boundaryMask, vUv).r;
        if (mask < 0.5) discard;

        // Dramatic 5-stop gradient for heatmap effect
        vec3 color;
        if (vElevation < 0.2) {
          // Valley to lowlands (tan → sage green)
          color = mix(colorValley, colorLow, vElevation / 0.2);
        } else if (vElevation < 0.4) {
          // Lowlands to plateaus (sage → forest green)
          color = mix(colorLow, colorMid, (vElevation - 0.2) / 0.2);
        } else if (vElevation < 0.65) {
          // Plateaus to highlands (forest green → brown)
          color = mix(colorMid, colorHigh, (vElevation - 0.4) / 0.25);
        } else {
          // Highlands to peaks (brown → dark brown)
          color = mix(colorHigh, colorPeak, (vElevation - 0.65) / 0.35);
        }

        // Add subtle ambient occlusion for depth
        float ao = 1.0 - (vElevation * 0.15);
        color *= ao;

        gl_FragColor = vec4(color, 1.0);
      }
    `,
    side: THREE.DoubleSide,
  });
}
