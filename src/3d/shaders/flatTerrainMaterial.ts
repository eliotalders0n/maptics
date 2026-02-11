import * as THREE from 'three';

/**
 * Flat terrain material with enhanced elevation shading and grid overlay
 * Modern minimal style with visible topographic features
 */
export function createFlatTerrainMaterial(
  heightmap: THREE.Texture | null,
  boundaryMask: THREE.Texture | null,
  baseColor: string = '#e4ebf1' // Ultra light blue-white from reference palette
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      heightmap: { value: heightmap },
      boundaryMask: { value: boundaryMask },
      baseColor: { value: new THREE.Color(baseColor) },
      gridScale: { value: 50.0 }, // Grid frequency
      gridOpacity: { value: 0.08 }, // Subtle grid lines
    },
    vertexShader: `
      uniform sampler2D heightmap;
      varying vec2 vUv;
      varying float vElevation;
      varying vec3 vWorldPosition;

      void main() {
        vUv = uv;

        // Sample height from texture
        float height = texture2D(heightmap, uv).r;
        vElevation = height;

        // Displace vertices for 3D relief
        vec3 newPosition = position + normal * height * 0.5;
        vWorldPosition = newPosition;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D boundaryMask;
      uniform vec3 baseColor;
      uniform float gridScale;
      uniform float gridOpacity;
      varying vec2 vUv;
      varying float vElevation;
      varying vec3 vWorldPosition;

      void main() {
        // Check boundary mask
        float mask = texture2D(boundaryMask, vUv).r;
        if (mask < 0.5) discard;

        // Topographic color gradient (beige to gray based on elevation)
        // Low elevations: warm beige/cream
        vec3 lowColor = vec3(0.961, 0.953, 0.941); // #f5f3f0 - light beige
        // Mid elevations: light gray with beige undertones
        vec3 midColor = vec3(0.831, 0.816, 0.792); // #d4d0ca - light gray-beige
        // High elevations: medium gray
        vec3 highColor = vec3(0.420, 0.400, 0.376); // #6b6660 - medium gray
        // Peak elevations: dark charcoal
        vec3 peakColor = vec3(0.227, 0.212, 0.196); // #3a3632 - charcoal

        // Create smooth gradient based on elevation
        vec3 color;
        if (vElevation < 0.33) {
          // Low to mid elevations
          float t = vElevation / 0.33;
          color = mix(lowColor, midColor, t);
        } else if (vElevation < 0.66) {
          // Mid to high elevations
          float t = (vElevation - 0.33) / 0.33;
          color = mix(midColor, highColor, t);
        } else {
          // High to peak elevations
          float t = (vElevation - 0.66) / 0.34;
          color = mix(highColor, peakColor, t);
        }

        // Subtle grid overlay for spatial reference
        vec2 gridPos = vWorldPosition.xy * gridScale;
        vec2 grid = abs(fract(gridPos - 0.5) - 0.5) / fwidth(gridPos);
        float gridLine = min(grid.x, grid.y);
        float gridMask = 1.0 - min(gridLine, 1.0);

        // Apply grid with subtle opacity
        color = mix(color, color * 0.7, gridMask * gridOpacity);

        gl_FragColor = vec4(color, 1.0);
      }
    `,
    side: THREE.DoubleSide,
    transparent: true,
  });
}
