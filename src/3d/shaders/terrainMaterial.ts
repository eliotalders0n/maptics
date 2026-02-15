import * as THREE from "three";

/**
 * Improved elevation + slope terrain shader:
 * - Smooth 5-stop gradient (no harsh bands)
 * - Slope-based darkening + rock tint
 * - Simple lighting (directional + hemi ambient)
 * - Edge feathering via boundary mask (no jagged discard)
 * - Optional height contrast + fog
 */
export function createTerrainMaterial(
  heightmap: THREE.Texture | null,
  boundaryMask: THREE.Texture
): THREE.ShaderMaterial {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      heightmap: { value: heightmap },
      boundaryMask: { value: boundaryMask },

      // Colors (tune these to taste)
      colorValley: { value: new THREE.Color("#d4c5a0") },
      colorLow: { value: new THREE.Color("#9fb384") },
      colorMid: { value: new THREE.Color("#6b8e4e") },
      colorHigh: { value: new THREE.Color("#8b7355") },
      colorPeak: { value: new THREE.Color("#5d4e37") },

      // Terrain shaping
      displacementScale: { value: 0.7 },  // overall vertical exaggeration
      heightContrast: { value: 1.15 },    // >1 boosts differences, 1 = original

      // Lighting
      lightDir: { value: new THREE.Vector3(0.35, 0.85, 0.4).normalize() },
      lightIntensity: { value: 1.1 },
      ambientIntensity: { value: 0.55 },
      hemiUp: { value: new THREE.Color("#ffffff") },
      hemiDown: { value: new THREE.Color("#2a2a2a") },

      // Slope styling
      slopeRockColor: { value: new THREE.Color("#6f6456") }, // rocky tint
      slopeStart: { value: 0.35 }, // when slope effects begin
      slopeEnd: { value: 0.80 },   // when fully rocky/steep

      // Boundary feathering (soft edge)
      maskThreshold: { value: 0.5 },
      maskFeather: { value: 0.08 }, // bigger = softer edges

      // Optional fog/haze (set fogDensity=0 to disable)
      fogColor: { value: new THREE.Color("#e7e2d6") },
      fogDensity: { value: 0.18 },
      fogHeightStart: { value: 0.15 }, // starts in lowlands
    },

    vertexShader: `
      uniform sampler2D heightmap;
      uniform float displacementScale;
      uniform float heightContrast;

      varying vec2 vUv;
      varying float vElevation;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      // Cheap contrast curve for height
      float contrastHeight(float h, float c) {
        // keep in [0..1], simple power curve
        return pow(clamp(h, 0.0, 1.0), 1.0 / max(c, 0.0001));
      }

      void main() {
        vUv = uv;

        float h = 0.0;
        if (heightmap != sampler2D(0)) { // harmless guard; GLSL ignores this pattern on some drivers
          h = texture2D(heightmap, uv).r;
        } else {
          h = 0.0;
        }

        h = contrastHeight(h, heightContrast);
        vElevation = h;

        // Displace along normal
        vec3 displaced = position + normal * (h * displacementScale);

        // World-space varyings for nicer lighting
        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
        vWorldPos = worldPos.xyz;

        // Approx world normal
        vWorldNormal = normalize(mat3(modelMatrix) * normal);

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,

    fragmentShader: `
      uniform sampler2D boundaryMask;

      uniform vec3 colorValley;
      uniform vec3 colorLow;
      uniform vec3 colorMid;
      uniform vec3 colorHigh;
      uniform vec3 colorPeak;

      uniform vec3 lightDir;
      uniform float lightIntensity;
      uniform float ambientIntensity;
      uniform vec3 hemiUp;
      uniform vec3 hemiDown;

      uniform vec3 slopeRockColor;
      uniform float slopeStart;
      uniform float slopeEnd;

      uniform float maskThreshold;
      uniform float maskFeather;

      uniform vec3 fogColor;
      uniform float fogDensity;
      uniform float fogHeightStart;

      varying vec2 vUv;
      varying float vElevation;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;

      // 5-stop smooth gradient using smoothstep blending
      vec3 elevationColor(float e) {
        // Stops (feel free to tweak)
        float s0 = 0.18;
        float s1 = 0.38;
        float s2 = 0.62;
        float s3 = 0.82;

        vec3 c01 = mix(colorValley, colorLow, smoothstep(0.0, s0, e));
        vec3 c12 = mix(colorLow, colorMid, smoothstep(s0, s1, e));
        vec3 c23 = mix(colorMid, colorHigh, smoothstep(s1, s2, e));
        vec3 c34 = mix(colorHigh, colorPeak, smoothstep(s2, 1.0, e));

        // Blend segments progressively (smooth transitions)
        vec3 c = c01;
        c = mix(c, c12, smoothstep(0.0, s1, e));
        c = mix(c, c23, smoothstep(s0, s2, e));
        c = mix(c, c34, smoothstep(s1, 1.0, e));
        return c;
      }

      void main() {
        // Boundary mask feathering
        float mask = texture2D(boundaryMask, vUv).r;

        // Soft alpha edge instead of discard (still discards far outside)
        float alpha = smoothstep(maskThreshold - maskFeather, maskThreshold + maskFeather, mask);
        if (alpha <= 0.001) discard;

        vec3 base = elevationColor(vElevation);

        // --- Lighting ---
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(lightDir);

        // Diffuse (Lambert)
        float ndl = max(dot(N, L), 0.0);

        // Hemisphere ambient based on normal Y (up/down)
        float hemiFactor = N.y * 0.5 + 0.5;
        vec3 hemi = mix(hemiDown, hemiUp, hemiFactor);

        vec3 lit = base * (ambientIntensity * hemi + lightIntensity * ndl);

        // --- Slope styling ---
        // Steepness: 0 when flat (N.y ~ 1), 1 when vertical (N.y ~ 0)
        float slope = 1.0 - clamp(N.y, 0.0, 1.0);
        float slopeMask = smoothstep(slopeStart, slopeEnd, slope);

        // Darken steep areas + tint toward rock
        vec3 rocky = mix(lit, lit * 0.75, slopeMask);
        rocky = mix(rocky, slopeRockColor, slopeMask * 0.35);

        // --- Subtle AO-ish depth ---
        float ao = 1.0 - (vElevation * 0.10) - (slopeMask * 0.10);
        rocky *= ao;

        // --- Height haze/fog (optional) ---
        // More fog in lowlands, less in highlands
        float fogAmt = 0.0;
        if (fogDensity > 0.0) {
          float lowland = 1.0 - smoothstep(fogHeightStart, 0.85, vElevation);
          fogAmt = clamp(lowland * fogDensity, 0.0, 1.0);
        }

        vec3 finalCol = mix(rocky, fogColor, fogAmt);

        gl_FragColor = vec4(finalCol, alpha);
      }
    `,

    side: THREE.DoubleSide,
    transparent: true, // needed because we use alpha from mask feathering
    depthWrite: true,
  });

  // Important: heightmaps should not be filtered too aggressively if you want crisp terrain features
  if (heightmap) {
    heightmap.wrapS = heightmap.wrapT = THREE.ClampToEdgeWrapping;
  }
  boundaryMask.wrapS = boundaryMask.wrapT = THREE.ClampToEdgeWrapping;

  return mat;
}