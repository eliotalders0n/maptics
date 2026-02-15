import * as THREE from 'three';

/**
 * Volumetric water material for rivers
 * Features: depth-based coloring, flow animation, edge foam, transparency gradient
 */
export function createRiverMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      deepColor: { value: new THREE.Color('#0a3d5c') },
      shallowColor: { value: new THREE.Color('#1a8cba') },
      foamColor: { value: new THREE.Color('#c8e4f0') },
      flowSpeed: { value: 0.6 },
      waterDepth: { value: 0.15 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPosition;
      varying vec3 vNormal;
      varying vec3 vLocalPosition;

      void main() {
        vUv = uv;
        vLocalPosition = position;
        vNormal = normalize(normalMatrix * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform vec3 deepColor;
      uniform vec3 shallowColor;
      uniform vec3 foamColor;
      uniform float flowSpeed;
      uniform float waterDepth;

      varying vec2 vUv;
      varying vec3 vWorldPosition;
      varying vec3 vNormal;
      varying vec3 vLocalPosition;

      // Simplex noise for water turbulence
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

      float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                           -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy));
        vec2 x0 = v - i + dot(i, C.xx);
        vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod289(i);
        vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                + i.x + vec3(0.0, i1.x, 1.0));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
                  dot(x12.zw,x12.zw)), 0.0);
        m = m*m;
        m = m*m;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox;
        m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
        vec3 g;
        g.x = a0.x * x0.x + h.x * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }

      void main() {
        // Depth factor based on local Y position (deeper = darker)
        float depthFactor = clamp((vLocalPosition.y + waterDepth) / (waterDepth * 2.0), 0.0, 1.0);

        // Surface detection (top of water volume)
        float isSurface = smoothstep(0.8, 1.0, depthFactor);

        // Animated flow
        vec2 flowUv = vWorldPosition.xz * 3.0;
        flowUv.x += time * flowSpeed;

        // Multi-octave noise
        float noise1 = snoise(flowUv * 1.0 + time * 0.3) * 0.5;
        float noise2 = snoise(flowUv * 2.5 - time * 0.2) * 0.25;
        float noise3 = snoise(flowUv * 5.0 + time * 0.5) * 0.125;
        float combinedNoise = noise1 + noise2 + noise3;

        // Fresnel effect
        vec3 viewDir = normalize(cameraPosition - vWorldPosition);
        float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.5);

        // Base color based on depth
        vec3 baseColor = mix(deepColor, shallowColor, depthFactor);

        // Add foam on surface
        float foamAmount = isSurface * smoothstep(0.2, 0.5, combinedNoise + fresnel * 0.2);
        baseColor = mix(baseColor, foamColor, foamAmount * 0.5);

        // Surface highlights
        vec3 lightDir = normalize(vec3(0.5, 0.8, 0.3));
        float spec = pow(max(dot(reflect(-lightDir, vNormal), viewDir), 0.0), 48.0);
        baseColor += vec3(1.0) * spec * 0.4 * isSurface;

        // Edge foam along riverbanks
        float edgeFactor = 1.0 - abs(vUv.y - 0.5) * 2.0;
        float edgeFoam = smoothstep(0.7, 1.0, edgeFactor) * combinedNoise * 0.3;
        baseColor = mix(baseColor, foamColor, edgeFoam * isSurface);

        // Opacity: more opaque at depth, slightly transparent at edges
        float alpha = mix(0.95, 0.75, fresnel * 0.5);
        alpha *= mix(0.6, 1.0, depthFactor); // Fade sides

        gl_FragColor = vec4(baseColor, alpha);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
  });
}

/**
 * Volumetric water material for lakes
 * Features: depth-based coloring, ripples, underwater caustics effect
 */
export function createLakeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      deepColor: { value: new THREE.Color('#052942') },
      midColor: { value: new THREE.Color('#0d5a7c') },
      shallowColor: { value: new THREE.Color('#2d9ac4') },
      highlightColor: { value: new THREE.Color('#a8dff0') },
      waterDepth: { value: 0.2 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPosition;
      varying vec3 vNormal;
      varying vec3 vLocalPosition;

      void main() {
        vUv = uv;
        vLocalPosition = position;
        vNormal = normalize(normalMatrix * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform vec3 deepColor;
      uniform vec3 midColor;
      uniform vec3 shallowColor;
      uniform vec3 highlightColor;
      uniform float waterDepth;

      varying vec2 vUv;
      varying vec3 vWorldPosition;
      varying vec3 vNormal;
      varying vec3 vLocalPosition;

      // Simplex noise
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

      float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                           -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy));
        vec2 x0 = v - i + dot(i, C.xx);
        vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod289(i);
        vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                + i.x + vec3(0.0, i1.x, 1.0));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
                  dot(x12.zw,x12.zw)), 0.0);
        m = m*m;
        m = m*m;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox;
        m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
        vec3 g;
        g.x = a0.x * x0.x + h.x * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }

      void main() {
        // Depth from local position
        float depthFactor = clamp((vLocalPosition.z + waterDepth) / (waterDepth * 2.0), 0.0, 1.0);
        float isSurface = smoothstep(0.85, 1.0, depthFactor);

        // Gentle ripples
        vec2 rippleUv = vWorldPosition.xz * 0.8;
        float ripple1 = snoise(rippleUv + time * 0.15) * 0.4;
        float ripple2 = snoise(rippleUv * 2.0 - time * 0.1) * 0.3;
        float ripple3 = snoise(rippleUv * 3.5 + time * 0.08) * 0.15;
        float combinedRipple = ripple1 + ripple2 + ripple3;

        // Fresnel
        vec3 viewDir = normalize(cameraPosition - vWorldPosition);
        float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.0);

        // Depth-based color gradient
        vec3 baseColor;
        if (depthFactor < 0.3) {
          baseColor = mix(deepColor, midColor, depthFactor / 0.3);
        } else if (depthFactor < 0.7) {
          baseColor = mix(midColor, shallowColor, (depthFactor - 0.3) / 0.4);
        } else {
          baseColor = mix(shallowColor, highlightColor, (depthFactor - 0.7) / 0.3);
        }

        // Surface effects
        float highlightAmount = isSurface * smoothstep(0.1, 0.4, combinedRipple);
        baseColor = mix(baseColor, highlightColor, highlightAmount * 0.3);

        // Fresnel reflection on surface
        baseColor = mix(baseColor, highlightColor, fresnel * 0.35 * isSurface);

        // Specular highlights
        vec3 lightDir = normalize(vec3(0.5, 0.8, 0.3));
        float spec = pow(max(dot(reflect(-lightDir, vNormal), viewDir), 0.0), 64.0);
        baseColor += vec3(1.0) * spec * 0.5 * isSurface;

        // Subtle caustics pattern (underwater light)
        float caustics = snoise(vWorldPosition.xz * 4.0 + time * 0.2) * 0.5 + 0.5;
        caustics *= snoise(vWorldPosition.xz * 6.0 - time * 0.15) * 0.5 + 0.5;
        baseColor += vec3(0.1, 0.2, 0.3) * caustics * 0.15 * (1.0 - depthFactor);

        // Opacity based on depth and view angle
        float alpha = mix(0.98, 0.8, fresnel * 0.4);
        alpha *= mix(0.5, 1.0, depthFactor);

        gl_FragColor = vec4(baseColor, alpha);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
  });
}
