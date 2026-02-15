import * as THREE from 'three';

/**
 * Terrain material with realistic lighting, textures, and integrated overlays
 * Features: PBR-style lighting, fractal noise terrain detail, atmospheric effects
 * Water, roads, agriculture, mines, energy, parks, transport, zones, and admin
 * are drawn directly onto terrain surface
 */
export function createFlatTerrainMaterial(
  heightmap: THREE.Texture | null,
  boundaryMask: THREE.Texture | null,
  waterMask: THREE.Texture | null = null,
  roadsMask: THREE.Texture | null = null,
  agricultureMask: THREE.Texture | null = null,
  minesMask: THREE.Texture | null = null,
  energyMask: THREE.Texture | null = null,
  parksMask: THREE.Texture | null = null,
  transportMask: THREE.Texture | null = null,
  zonesMask: THREE.Texture | null = null,
  adminMask: THREE.Texture | null = null
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      heightmap: { value: heightmap },
      boundaryMask: { value: boundaryMask },
      waterMask: { value: waterMask },
      roadsMask: { value: roadsMask },
      agricultureMask: { value: agricultureMask },
      minesMask: { value: minesMask },
      energyMask: { value: energyMask },
      parksMask: { value: parksMask },
      transportMask: { value: transportMask },
      zonesMask: { value: zonesMask },
      adminMask: { value: adminMask },
      time: { value: 0 },
      lightDirection: { value: new THREE.Vector3(0.5, 0.8, 0.3).normalize() },
      ambientStrength: { value: 0.4 },
      diffuseStrength: { value: 0.7 },
      texelSize: { value: new THREE.Vector2(1.0 / 256.0, 1.0 / 256.0) },
      heightScale: { value: 1.0 },
    },
    vertexShader: `
      uniform sampler2D heightmap;
      uniform vec2 texelSize;
      uniform float heightScale;

      varying vec2 vUv;
      varying float vElevation;
      varying vec3 vNormal;
      varying vec3 vWorldPosition;
      varying float vSlope;

      void main() {
        vUv = uv;
        float height = texture2D(heightmap, uv).r;
        height = min(height, 0.9);
        vElevation = height;

        float hL = texture2D(heightmap, uv - vec2(texelSize.x, 0.0)).r;
        float hR = texture2D(heightmap, uv + vec2(texelSize.x, 0.0)).r;
        float hD = texture2D(heightmap, uv - vec2(0.0, texelSize.y)).r;
        float hU = texture2D(heightmap, uv + vec2(0.0, texelSize.y)).r;

        vec3 calcNormal = normalize(vec3(
          (hL - hR) * heightScale,
          2.0 * texelSize.x,
          (hD - hU) * heightScale
        ));

        vNormal = normalize(normalMatrix * calcNormal);
        vSlope = 1.0 - calcNormal.y;
        vec3 newPosition = position + normal * height * heightScale;
        vWorldPosition = (modelMatrix * vec4(newPosition, 1.0)).xyz;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D heightmap;
      uniform sampler2D boundaryMask;
      uniform sampler2D waterMask;
      uniform sampler2D roadsMask;
      uniform sampler2D agricultureMask;
      uniform sampler2D minesMask;
      uniform sampler2D energyMask;
      uniform sampler2D parksMask;
      uniform sampler2D transportMask;
      uniform sampler2D zonesMask;
      uniform sampler2D adminMask;
      uniform float time;
      uniform vec3 lightDirection;
      uniform float ambientStrength;
      uniform float diffuseStrength;
      uniform vec2 texelSize;
      uniform float heightScale;

      varying vec2 vUv;
      varying float vElevation;
      varying vec3 vNormal;
      varying vec3 vWorldPosition;
      varying float vSlope;

      // Simplex noise
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

      float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
        vec2 i = floor(v + dot(v, C.yy));
        vec2 x0 = v - i + dot(i, C.xx);
        vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod289(i);
        vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
        m = m*m; m = m*m;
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

      // Fractal Brownian Motion for realistic terrain texture
      float fbm(vec2 p, int octaves) {
        float value = 0.0;
        float amplitude = 0.5;
        float frequency = 1.0;
        for (int i = 0; i < 6; i++) {
          if (i >= octaves) break;
          value += amplitude * snoise(p * frequency);
          frequency *= 2.0;
          amplitude *= 0.5;
        }
        return value;
      }

      // Fresnel effect for realistic edge lighting
      float fresnel(vec3 viewDir, vec3 normal, float power) {
        return pow(1.0 - max(dot(viewDir, normal), 0.0), power);
      }

      // Soft shadow approximation using AO
      float calcAO(float elevation, vec3 normal) {
        float ao = 1.0;
        ao *= 0.5 + 0.5 * normal.y;
        ao *= 0.7 + 0.3 * elevation;
        return ao;
      }

      void main() {
        float mask = texture2D(boundaryMask, vUv).r;
        if (mask < 0.5) discard;

        // Sample all masks
        vec4 water = texture2D(waterMask, vUv);
        vec4 roads = texture2D(roadsMask, vUv);
        vec4 agri = texture2D(agricultureMask, vUv);
        vec4 mines = texture2D(minesMask, vUv);
        vec4 energy = texture2D(energyMask, vUv);
        vec4 parks = texture2D(parksMask, vUv);
        vec4 transport = texture2D(transportMask, vUv);
        vec4 zones = texture2D(zonesMask, vUv);
        vec4 admin = texture2D(adminMask, vUv);

        float isWater = max(water.r, water.g);
        float isRoad = max(roads.r, roads.g);
        float isAgriculture = max(max(agri.r, agri.g), agri.b);
        float isMine = max(max(mines.r, mines.g), mines.b);
        float isEnergy = max(max(energy.r, energy.g), energy.b);
        float isPark = max(parks.r, parks.g);
        float isTransport = max(max(transport.r, transport.g), transport.b);
        float isZone = max(max(zones.r, zones.g), zones.b);
        float isAdmin = max(max(admin.r, admin.g), admin.b);

        // Calculate enhanced normal
        float hL = texture2D(heightmap, vUv - vec2(texelSize.x, 0.0)).r;
        float hR = texture2D(heightmap, vUv + vec2(texelSize.x, 0.0)).r;
        float hD = texture2D(heightmap, vUv - vec2(0.0, texelSize.y)).r;
        float hU = texture2D(heightmap, vUv + vec2(0.0, texelSize.y)).r;
        vec3 normal = normalize(vec3((hL - hR) * heightScale * 8.0, 2.0, (hD - hU) * heightScale * 8.0));

        float elevation = clamp(vElevation, 0.0, 0.9);
        vec2 worldUv = vWorldPosition.xz;
        vec3 viewDir = normalize(cameraPosition - vWorldPosition);
        float ao = calcAO(elevation, normal);
        vec3 finalColor;

        // Warm sunlight color
        vec3 sunColor = vec3(1.0, 0.95, 0.85);
        // Cool sky/ambient color
        vec3 skyColor = vec3(0.6, 0.7, 0.9);

        // Priority: Water > Roads > Transport > Admin > Zones > Mines > Energy > Parks > Agriculture > Terrain

        if (isWater > 0.3) {
          // === WATER - Enhanced with subsurface scattering and realistic reflections ===
          vec2 wUv = worldUv * 2.0;

          // Multi-layered wave patterns
          float wave1 = snoise(wUv * 1.5 + time * 0.2) * 0.4;
          float wave2 = snoise(wUv * 3.0 - time * 0.15) * 0.25;
          float wave3 = snoise(wUv * 6.0 + time * 0.3) * 0.15;
          float waves = wave1 + wave2 + wave3;

          // Realistic water colors based on depth
          vec3 deepWater = vec3(0.01, 0.08, 0.18);
          vec3 midWater = vec3(0.02, 0.15, 0.30);
          vec3 shallowWater = vec3(0.08, 0.30, 0.45);
          vec3 surfaceWater = vec3(0.15, 0.42, 0.55);

          float depth = isWater;
          vec3 waterColor;
          if (depth < 0.33) {
            waterColor = mix(surfaceWater, shallowWater, depth * 3.0);
          } else if (depth < 0.66) {
            waterColor = mix(shallowWater, midWater, (depth - 0.33) * 3.0);
          } else {
            waterColor = mix(midWater, deepWater, (depth - 0.66) * 3.0);
          }

          // Subsurface scattering effect
          float sss = pow(max(0.0, dot(viewDir, -lightDirection)), 4.0) * 0.3;
          vec3 sssColor = vec3(0.1, 0.4, 0.5) * sss;

          // Fresnel reflection
          float fresnelTerm = fresnel(viewDir, normal, 3.0);
          vec3 reflectionColor = mix(skyColor, sunColor, 0.3) * fresnelTerm * 0.4;

          // Specular highlights
          vec3 halfDir = normalize(lightDirection + viewDir);
          float spec = pow(max(dot(normal + vec3(waves * 0.1), halfDir), 0.0), 128.0);
          vec3 specular = sunColor * spec * 0.6;

          // Caustic-like shimmer
          float caustics = pow(abs(snoise(wUv * 8.0 + time * 0.5)), 2.0) * 0.15;

          waterColor = waterColor + sssColor + reflectionColor + specular;
          waterColor += vec3(caustics * 0.5, caustics * 0.8, caustics);
          waterColor *= (0.5 + 0.5 * max(dot(normal, lightDirection), 0.0));
          waterColor *= ao;
          finalColor = waterColor;

        } else if (isRoad > 0.3) {
          // === ROADS - Enhanced asphalt texture ===
          vec3 majorRoadColor = vec3(0.18, 0.18, 0.20);
          vec3 minorRoadColor = vec3(0.38, 0.36, 0.32);
          vec3 roadColor = roads.r > 0.5 ? majorRoadColor : minorRoadColor;

          // Asphalt texture with aggregate
          float asphaltNoise = fbm(worldUv * 50.0, 4) * 0.08;
          float aggregateNoise = snoise(worldUv * 200.0) * 0.03;
          roadColor += vec3(asphaltNoise + aggregateNoise);

          // Worn lane markings hint (for major roads)
          if (roads.r > 0.5) {
            float centerLine = smoothstep(0.48, 0.5, abs(fract(worldUv.x * 20.0) - 0.5));
            roadColor = mix(roadColor, vec3(0.6, 0.6, 0.4), centerLine * 0.15);
          }

          float NdotL = max(dot(normal, lightDirection), 0.0);
          vec3 ambient = 0.35 * roadColor * skyColor;
          vec3 diffuse = 0.65 * NdotL * roadColor * sunColor;
          finalColor = (ambient + diffuse) * ao;

        } else if (isTransport > 0.2) {
          // === TRANSPORT (Railway stations, borders, bridges) ===
          vec3 railwayColor = vec3(0.30, 0.26, 0.22);
          vec3 borderColor = vec3(0.55, 0.48, 0.32);
          vec3 bridgeColor = vec3(0.45, 0.45, 0.48);

          vec3 transportColor;
          if (transport.r > transport.g && transport.r > transport.b) {
            float railLines = sin(worldUv.x * 150.0) * 0.5 + 0.5;
            railLines = smoothstep(0.4, 0.6, railLines);
            transportColor = mix(railwayColor * 0.85, railwayColor * 1.15, railLines);
            // Add gravel texture
            transportColor += vec3(fbm(worldUv * 80.0, 3) * 0.05);
          } else if (transport.g > transport.b) {
            float checker = mod(floor(worldUv.x * 50.0) + floor(worldUv.y * 50.0), 2.0);
            transportColor = mix(borderColor, vec3(0.85, 0.80, 0.65), checker * 0.25);
          } else {
            float rivets = smoothstep(0.7, 0.8, sin(worldUv.x * 80.0) * sin(worldUv.y * 80.0));
            transportColor = mix(bridgeColor, vec3(0.35, 0.35, 0.40), rivets * 0.4);
            // Metallic sheen
            float metalSpec = pow(max(dot(normal, normalize(lightDirection + viewDir)), 0.0), 64.0);
            transportColor += vec3(metalSpec * 0.15);
          }

          float strength = smoothstep(0.2, 0.4, isTransport);
          float NdotL = max(dot(normal, lightDirection), 0.0);
          vec3 lit = 0.4 * transportColor * skyColor + 0.6 * NdotL * transportColor * sunColor;

          // Blend with terrain
          vec3 terrainBase = mix(vec3(0.32, 0.24, 0.18), vec3(0.50, 0.40, 0.28), elevation / 0.5);
          terrainBase += vec3(fbm(worldUv * 30.0, 4) * 0.06);
          finalColor = mix(terrainBase * (0.4 + 0.6 * NdotL) * ao, lit * ao, strength);

        } else if (isAdmin > 0.2) {
          // === ADMIN (Government buildings, embassies) ===
          vec3 nationalColor = vec3(0.65, 0.12, 0.12);
          vec3 provincialColor = vec3(0.18, 0.32, 0.55);
          vec3 diplomaticColor = vec3(0.55, 0.50, 0.28);

          vec3 adminColor;
          if (admin.r > admin.g && admin.r > admin.b) {
            float pattern = smoothstep(0.3, 0.7, sin(worldUv.x * 60.0 + worldUv.y * 60.0));
            adminColor = mix(nationalColor * 0.9, nationalColor * 1.1, pattern);
          } else if (admin.g > admin.b) {
            adminColor = provincialColor + vec3(snoise(worldUv * 30.0) * 0.06);
          } else {
            float elegance = smoothstep(0.4, 0.6, snoise(worldUv * 25.0));
            adminColor = mix(diplomaticColor * 0.88, diplomaticColor * 1.12, elegance);
          }

          float strength = smoothstep(0.2, 0.5, isAdmin);
          float NdotL = max(dot(normal, lightDirection), 0.0);
          vec3 lit = 0.35 * adminColor * skyColor + 0.65 * NdotL * adminColor * sunColor;
          vec3 terrainBase = mix(vec3(0.32, 0.24, 0.18), vec3(0.50, 0.40, 0.28), elevation / 0.5);
          finalColor = mix(terrainBase * (0.4 + 0.6 * NdotL) * ao, lit * ao, strength);

        } else if (isZone > 0.2) {
          // === ECONOMIC ZONES ===
          vec3 mfezColor = vec3(0.45, 0.42, 0.55);
          vec3 industrialColor = vec3(0.50, 0.47, 0.42);
          vec3 techColor = vec3(0.28, 0.45, 0.55);

          vec3 zoneColor;
          if (zones.r > zones.g && zones.r > zones.b) {
            float gridX = smoothstep(0.9, 1.0, abs(sin(worldUv.x * 40.0)));
            float gridY = smoothstep(0.9, 1.0, abs(sin(worldUv.y * 40.0)));
            float grid = max(gridX, gridY);
            zoneColor = mix(mfezColor, vec3(0.60, 0.55, 0.65), grid * 0.35);
          } else if (zones.g > zones.b) {
            float concrete = fbm(worldUv * 40.0, 3) * 0.08;
            zoneColor = industrialColor + vec3(concrete);
          } else {
            float modern = smoothstep(0.3, 0.7, snoise(worldUv * 20.0));
            zoneColor = mix(techColor * 0.92, techColor * 1.08, modern);
          }

          float strength = smoothstep(0.2, 0.5, isZone);
          float NdotL = max(dot(normal, lightDirection), 0.0);
          vec3 lit = 0.4 * zoneColor * skyColor + 0.6 * NdotL * zoneColor * sunColor;
          vec3 terrainBase = mix(vec3(0.32, 0.24, 0.18), vec3(0.50, 0.40, 0.28), elevation / 0.5);
          finalColor = mix(terrainBase * (0.4 + 0.6 * NdotL) * ao, lit * ao, strength);

        } else if (isMine > 0.2) {
          // === MINES - Enhanced excavation detail ===
          vec3 copperColor = vec3(0.68, 0.42, 0.18);
          vec3 emeraldColor = vec3(0.28, 0.72, 0.44);
          vec3 coalColor = vec3(0.15, 0.15, 0.15);

          vec3 mineColor;
          if (mines.r > mines.g && mines.r > mines.b) {
            // Copper - terraced pit mining texture
            float terraces = sin(length(worldUv - floor(worldUv + 0.5)) * 60.0);
            float excavation = fbm(worldUv * 25.0, 4) * 0.12;
            mineColor = copperColor + vec3(excavation, excavation * 0.4, 0.0);
            mineColor = mix(mineColor, copperColor * 0.6, smoothstep(0.5, 0.7, terraces) * 0.25);
            // Ore veins
            float veins = smoothstep(0.6, 0.65, snoise(worldUv * 100.0));
            mineColor = mix(mineColor, vec3(0.85, 0.55, 0.25), veins * 0.3);
          } else if (mines.g > mines.b) {
            // Gems - sparkle effect
            float sparkle = pow(max(0.0, snoise(worldUv * 80.0 + time * 0.5)), 6.0);
            mineColor = emeraldColor + vec3(sparkle * 0.4);
            // Crystal facets
            float facets = abs(snoise(worldUv * 120.0));
            mineColor += vec3(facets * 0.1, facets * 0.2, facets * 0.1);
          } else {
            // Coal - layered sediment
            float layers = sin(worldUv.y * 100.0) * 0.5 + 0.5;
            float sediment = fbm(worldUv * 50.0, 3) * 0.1;
            mineColor = mix(coalColor, coalColor * 1.4, layers * 0.25);
            mineColor += vec3(sediment * 0.5);
          }

          float strength = smoothstep(0.2, 0.5, isMine);
          float NdotL = max(dot(normal, lightDirection), 0.0);
          vec3 lit = 0.35 * mineColor * skyColor + 0.65 * NdotL * mineColor * sunColor;
          vec3 terrainBase = mix(vec3(0.32, 0.24, 0.18), vec3(0.50, 0.40, 0.28), elevation / 0.5);
          finalColor = mix(terrainBase * (0.4 + 0.6 * NdotL) * ao, lit * ao, strength);

        } else if (isEnergy > 0.2) {
          // === ENERGY - Enhanced facility rendering ===
          vec3 hydroColor = vec3(0.10, 0.48, 0.85);
          vec3 solarColor = vec3(0.90, 0.80, 0.28);
          vec3 coalPowerColor = vec3(0.32, 0.30, 0.28);

          vec3 energyColor;
          if (energy.r > energy.g && energy.r > energy.b) {
            // Hydro - turbulent water
            float turbulence = fbm(worldUv * 20.0 + vec2(time * 0.8, 0.0), 4);
            float flow = sin(worldUv.x * 30.0 + time * 2.5 + turbulence) * 0.5 + 0.5;
            energyColor = mix(hydroColor * 0.75, hydroColor * 1.25, flow);
            // Spray mist
            float spray = pow(snoise(worldUv * 60.0 + time), 3.0) * 0.2;
            energyColor += vec3(spray);
          } else if (energy.g > energy.b) {
            // Solar - reflective panels
            float panelX = smoothstep(0.88, 0.92, abs(sin(worldUv.x * 80.0)));
            float panelY = smoothstep(0.88, 0.92, abs(sin(worldUv.y * 80.0)));
            float panels = max(panelX, panelY);
            energyColor = mix(solarColor * 0.9, vec3(0.15, 0.15, 0.20), panels);
            // Sun reflection
            float sunReflect = pow(max(0.0, dot(reflect(-lightDirection, normal), viewDir)), 32.0);
            energyColor += vec3(1.0, 0.95, 0.8) * sunReflect * 0.4;
          } else {
            // Thermal - heat shimmer
            float heat = snoise(worldUv * 15.0 + vec2(0.0, time * 0.3)) * 0.1;
            energyColor = coalPowerColor + vec3(heat * 0.5, heat * 0.3, 0.0);
            // Smoke plumes
            float smoke = smoothstep(0.3, 0.7, snoise(worldUv * 8.0 + vec2(time * 0.2, time * 0.5)));
            energyColor = mix(energyColor, vec3(0.5, 0.48, 0.45), smoke * 0.2);
          }

          float strength = smoothstep(0.2, 0.5, isEnergy);
          float NdotL = max(dot(normal, lightDirection), 0.0);
          vec3 lit = 0.35 * energyColor * skyColor + 0.65 * NdotL * energyColor * sunColor;
          vec3 terrainBase = mix(vec3(0.32, 0.24, 0.18), vec3(0.50, 0.40, 0.28), elevation / 0.5);
          finalColor = mix(terrainBase * (0.4 + 0.6 * NdotL) * ao, lit * ao, strength);

        } else if (isPark > 0.1) {
          // === NATIONAL PARKS - Enhanced vegetation ===
          vec3 forestDark = vec3(0.08, 0.28, 0.10);
          vec3 forestMid = vec3(0.15, 0.38, 0.14);
          vec3 forestLight = vec3(0.22, 0.48, 0.18);
          vec3 savannaGold = vec3(0.60, 0.55, 0.32);
          vec3 savannaGreen = vec3(0.45, 0.50, 0.28);
          vec3 wetlandColor = vec3(0.22, 0.38, 0.32);

          float isMajorPark = parks.r;
          float isGameArea = parks.g;

          vec3 parkColor;
          float treeNoise = fbm(worldUv * 20.0, 4);
          float grassDetail = fbm(worldUv * 60.0, 3);
          float variation = snoise(worldUv * 6.0);

          if (isMajorPark > isGameArea) {
            // Dense forest with canopy layers
            float canopyHeight = smoothstep(-0.3, 0.4, treeNoise);
            parkColor = mix(forestDark, forestMid, canopyHeight);
            parkColor = mix(parkColor, forestLight, smoothstep(0.3, 0.6, treeNoise) * 0.5);

            // Undergrowth shadows
            float undergrowth = fbm(worldUv * 80.0, 3) * 0.08;
            parkColor -= vec3(undergrowth * 0.3, undergrowth * 0.1, undergrowth * 0.3);

            // Clearings with grass
            float clearing = smoothstep(0.55, 0.75, variation);
            vec3 clearingColor = mix(savannaGreen, savannaGold, grassDetail * 0.5);
            parkColor = mix(parkColor, clearingColor, clearing * 0.5);
          } else {
            // Open savanna with scattered trees
            float grass = smoothstep(-0.2, 0.5, grassDetail);
            parkColor = mix(savannaGold, savannaGreen, grass * 0.6);

            // Tree clusters
            float trees = smoothstep(0.4, 0.6, treeNoise);
            parkColor = mix(parkColor, forestMid, trees * 0.4);

            // Watering holes
            float waterHole = smoothstep(0.72, 0.82, variation);
            parkColor = mix(parkColor, wetlandColor, waterHole * 0.6);
          }

          // Wind animation on grass
          float wind = sin(worldUv.x * 12.0 + time * 1.2) * cos(worldUv.y * 8.0 + time * 0.8) * 0.015;
          parkColor += vec3(wind * 0.3, wind * 0.6, wind * 0.2);

          float strength = smoothstep(0.1, 0.4, isPark);
          float NdotL = max(dot(normal, lightDirection), 0.0);

          // Subsurface scattering for leaves
          float leafSSS = pow(max(0.0, dot(viewDir, -lightDirection)), 3.0) * 0.15;
          vec3 sssContrib = vec3(0.2, 0.5, 0.1) * leafSSS;

          vec3 lit = 0.3 * parkColor * skyColor + 0.7 * NdotL * parkColor * sunColor + sssContrib;
          vec3 terrainBase = mix(vec3(0.32, 0.24, 0.18), vec3(0.50, 0.40, 0.28), elevation / 0.5);
          finalColor = mix(terrainBase * (0.4 + 0.6 * NdotL) * ao, lit * ao, strength);

        } else if (isAgriculture > 0.1) {
          // === AGRICULTURE - Enhanced crop textures ===
          vec3 wheatGold = vec3(0.78, 0.72, 0.38);
          vec3 wheatGreen = vec3(0.52, 0.62, 0.28);
          vec3 pastureLight = vec3(0.42, 0.58, 0.26);
          vec3 pastureDark = vec3(0.32, 0.48, 0.20);
          vec3 soilBrown = vec3(0.38, 0.30, 0.18);
          vec3 soilRich = vec3(0.28, 0.22, 0.14);

          vec3 agriColor;
          float fieldNoise = fbm(worldUv * 12.0, 3);
          float rowPattern = sin(worldUv.x * 100.0 + fieldNoise * 3.0) * 0.5 + 0.5;
          float cropHeight = fbm(worldUv * 40.0, 4);

          if (agri.r > agri.g && agri.r > agri.b) {
            // Grain crops - wheat/maize fields
            float cropVariation = smoothstep(-0.3, 0.3, fieldNoise);
            agriColor = mix(wheatGold, wheatGreen, cropVariation);

            // Crop rows
            float rows = smoothstep(0.25, 0.75, rowPattern);
            agriColor = mix(agriColor * 0.88, agriColor * 1.12, rows);

            // Crop height variation
            agriColor = mix(agriColor * 0.9, agriColor * 1.1, cropHeight * 0.3);

            // Wind animation
            float wind = sin(worldUv.x * 15.0 + time * 2.5) * 0.02;
            agriColor += vec3(wind * 0.4, wind * 0.5, wind * 0.2);
          } else if (agri.g > agri.b) {
            // Pasture - grazing land
            float grassVariation = smoothstep(-0.25, 0.35, fieldNoise);
            agriColor = mix(pastureDark, pastureLight, grassVariation);

            // Grazing patterns
            float grazed = snoise(worldUv * 25.0);
            agriColor = mix(agriColor, agriColor * 0.85, smoothstep(0.3, 0.5, grazed) * 0.3);

            // Clumps of grass
            float clumps = fbm(worldUv * 70.0, 3) * 0.06;
            agriColor += vec3(clumps * 0.3, clumps * 0.6, clumps * 0.2);
          } else {
            // Commercial farming - tilled soil
            float fieldBoundary = step(0.0, sin(worldUv.x * 8.0) * sin(worldUv.y * 8.0));
            agriColor = mix(soilBrown, soilRich, fieldBoundary * 0.3);

            // Furrows
            float furrows = smoothstep(0.3, 0.7, sin(worldUv.x * 120.0) * 0.5 + 0.5);
            agriColor = mix(agriColor * 0.9, agriColor * 1.1, furrows);

            // Soil moisture variation
            float moisture = fbm(worldUv * 30.0, 3);
            agriColor = mix(agriColor, agriColor * 0.85, smoothstep(0.2, 0.5, moisture) * 0.2);
          }

          float strength = smoothstep(0.1, 0.3, isAgriculture);
          float NdotL = max(dot(normal, lightDirection), 0.0);
          vec3 lit = 0.4 * agriColor * skyColor + 0.6 * NdotL * agriColor * sunColor;
          vec3 terrainBase = mix(vec3(0.32, 0.24, 0.18), vec3(0.50, 0.40, 0.28), elevation / 0.5);
          finalColor = mix(terrainBase * (0.4 + 0.6 * NdotL) * ao, lit * ao, strength);

        } else {
          // === TERRAIN - Enhanced with realistic coloring and detail ===

          // Natural terrain colors - African savanna palette
          vec3 valleyGreen = vec3(0.28, 0.35, 0.20);
          vec3 lowlandBrown = vec3(0.45, 0.35, 0.25);
          vec3 plainsTan = vec3(0.58, 0.48, 0.35);
          vec3 highlandOchre = vec3(0.65, 0.52, 0.38);
          vec3 ridgeGray = vec3(0.55, 0.50, 0.45);
          vec3 peakLight = vec3(0.72, 0.68, 0.62);

          // Multi-octave terrain texture
          float terrainDetail = fbm(worldUv * 25.0, 5);
          float microDetail = fbm(worldUv * 100.0, 3) * 0.5;
          float macroVariation = snoise(worldUv * 3.0) * 0.5 + 0.5;

          // Elevation-based color with smooth transitions
          vec3 baseColor;
          float e = elevation;
          float slope = vSlope;

          if (e < 0.2) {
            // Valleys and lowlands - more vegetation
            baseColor = mix(valleyGreen, lowlandBrown, e / 0.2);
            baseColor = mix(baseColor, valleyGreen, smoothstep(0.0, 0.15, e) * macroVariation * 0.4);
          } else if (e < 0.4) {
            // Plains - tan/brown savanna
            baseColor = mix(lowlandBrown, plainsTan, (e - 0.2) / 0.2);
          } else if (e < 0.6) {
            // Highlands - ochre tones
            baseColor = mix(plainsTan, highlandOchre, (e - 0.4) / 0.2);
          } else if (e < 0.8) {
            // Ridges - grayer, rockier
            baseColor = mix(highlandOchre, ridgeGray, (e - 0.6) / 0.2);
          } else {
            // Peaks - light exposed rock
            baseColor = mix(ridgeGray, peakLight, (e - 0.8) / 0.1);
          }

          // Add slope-based variation (steeper = more rock exposure)
          vec3 rockColor = vec3(0.48, 0.45, 0.42);
          baseColor = mix(baseColor, rockColor, smoothstep(0.3, 0.7, slope) * 0.4);

          // Apply terrain detail noise
          baseColor *= (0.92 + terrainDetail * 0.16 + microDetail * 0.08);

          // Vegetation hints in valleys
          float vegMask = smoothstep(0.35, 0.15, e) * smoothstep(0.4, 0.2, slope);
          vec3 vegTint = vec3(0.25, 0.35, 0.18);
          baseColor = mix(baseColor, vegTint, vegMask * macroVariation * 0.3);

          // Lighting calculation
          float NdotL = max(dot(normal, lightDirection), 0.0);

          // Ambient with sky color influence
          vec3 ambient = ambientStrength * baseColor * mix(skyColor, vec3(1.0), 0.5);

          // Diffuse with warm sunlight
          vec3 diffuse = diffuseStrength * NdotL * baseColor * sunColor;

          // Subtle specular for wet/rocky areas
          vec3 halfDir = normalize(lightDirection + viewDir);
          float spec = pow(max(dot(normal, halfDir), 0.0), 24.0);
          float specMask = smoothstep(0.5, 0.8, e) * 0.15 + smoothstep(0.3, 0.5, slope) * 0.1;
          vec3 specular = spec * vec3(0.9, 0.85, 0.75) * specMask;

          // Rim lighting for depth
          float rim = fresnel(viewDir, normal, 4.0) * 0.08;
          vec3 rimColor = skyColor * rim;

          finalColor = ambient + diffuse + specular + rimColor;
          finalColor *= ao;

          // Subtle atmospheric perspective (distance fade)
          float distFade = 1.0 - smoothstep(0.0, 0.9, e) * 0.1;
          finalColor = mix(finalColor, finalColor * vec3(0.95, 0.97, 1.0), 1.0 - distFade);
        }

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
    side: THREE.DoubleSide,
    transparent: true,
    lights: false,
  });
}
