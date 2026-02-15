import { useState, useEffect, useMemo, useContext } from 'react';
import { useGLTF } from '@react-three/drei';
import { MapContext } from './MapContext';

/**
 * BuildingsLayer - Places 3D building models at city/town/village locations
 *
 * Samples heightmap to place buildings on terrain surface.
 * Generates procedural settlements across Zambia for villages and compounds.
 */

interface CityFeature {
  type: string;
  properties: {
    name: string;
    fclass: string;
    population: number;
  };
  geometry: {
    type: string;
    coordinates: [number, number];
  };
}

interface CitiesGeoJSON {
  type: string;
  features: CityFeature[];
}

interface GeoJSONFeature {
  type: string;
  geometry: {
    type: string;
    coordinates: number[][][] | number[][][][];
  };
  properties: Record<string, unknown>;
}

interface GeoJSON {
  type: string;
  features: GeoJSONFeature[];
}

interface Bounds {
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
}

// Preload all building models
const BUILDING_MODELS = {
  large: [
    '/models/glb/Building1_Large.glb',
    '/models/glb/Building2_Large.glb',
    '/models/glb/Building3_Big.glb',
  ],
  small: [
    '/models/glb/Building1_Small.glb',
    '/models/glb/Building2_Small.glb',
    '/models/glb/Building3_Small.glb',
    '/models/glb/Building4.glb',
  ],
  house: [
    '/models/glb/House1.glb',
    '/models/glb/House2.glb',
  ],
};

// Preload models
BUILDING_MODELS.large.forEach(useGLTF.preload);
BUILDING_MODELS.small.forEach(useGLTF.preload);
BUILDING_MODELS.house.forEach(useGLTF.preload);

/**
 * Simple seeded random number generator for deterministic procedural generation
 */
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

/**
 * Calculate bounds from GeoJSON
 */
function calculateBounds(geoJson: GeoJSON): Bounds {
  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;

  const processCoords = (coords: number[][]) => {
    coords.forEach((coord) => {
      const lon = coord[0] ?? 0;
      const lat = coord[1] ?? 0;
      minLon = Math.min(minLon, lon);
      minLat = Math.min(minLat, lat);
      maxLon = Math.max(maxLon, lon);
      maxLat = Math.max(maxLat, lat);
    });
  };

  geoJson.features.forEach((feature) => {
    if (feature.geometry.type === 'Polygon') {
      const coords = feature.geometry.coordinates as number[][][];
      coords.forEach((ring) => processCoords(ring));
    } else if (feature.geometry.type === 'MultiPolygon') {
      const coords = feature.geometry.coordinates as number[][][][];
      coords.forEach((polygon) => polygon.forEach((ring) => processCoords(ring)));
    }
  });

  return { minLon, minLat, maxLon, maxLat };
}

/**
 * Check if a point is inside a polygon using ray casting algorithm
 */
function isPointInPolygon(lon: number, lat: number, polygon: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0], yi = polygon[i][1];
    const xj = polygon[j][0], yj = polygon[j][1];

    if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

/**
 * Check if point is inside Zambia boundary
 */
function isInsideZambia(lon: number, lat: number, boundaryGeoJson: GeoJSON | null): boolean {
  if (!boundaryGeoJson) return true;

  for (const feature of boundaryGeoJson.features) {
    if (feature.geometry.type === 'Polygon') {
      const coords = feature.geometry.coordinates as number[][][];
      if (isPointInPolygon(lon, lat, coords[0])) return true;
    } else if (feature.geometry.type === 'MultiPolygon') {
      const coords = feature.geometry.coordinates as number[][][][];
      for (const polygon of coords) {
        if (isPointInPolygon(lon, lat, polygon[0])) return true;
      }
    }
  }
  return false;
}

/**
 * Sample heightmap at given UV coordinates
 */
function sampleHeightmap(
  imageData: ImageData,
  u: number,
  v: number
): number {
  const clampedU = Math.max(0, Math.min(1, u));
  const clampedV = Math.max(0, Math.min(1, v));

  const x = Math.floor(clampedU * (imageData.width - 1));
  const y = Math.floor(clampedV * (imageData.height - 1));

  const idx = (y * imageData.width + x) * 4;
  return imageData.data[idx] / 255;
}

interface Settlement {
  lon: number;
  lat: number;
  type: 'city' | 'town' | 'village' | 'compound';
  name?: string;
  population?: number;
}

/**
 * Generate procedural settlements across Zambia
 */
function generateProceduralSettlements(
  heightmapData: ImageData,
  boundaryGeoJson: GeoJSON | null,
  bounds: Bounds,
  existingCities: CityFeature[]
): Settlement[] {
  const settlements: Settlement[] = [];
  const random = seededRandom(42);

  const { minLon, maxLon, minLat, maxLat } = bounds;
  const lonRange = maxLon - minLon;
  const latRange = maxLat - minLat;

  // Create a set of existing city positions to avoid duplicates
  const existingPositions = new Set<string>();
  existingCities.forEach(city => {
    const [lon, lat] = city.geometry.coordinates;
    const key = `${Math.round(lon * 10)}_${Math.round(lat * 10)}`;
    existingPositions.add(key);
  });

  // Generate villages on a grid with some randomization
  const gridSpacingVillage = 0.3; // ~30km between villages
  const gridSpacingCompound = 0.18; // ~18km between compounds

  // Villages - larger settlements, sparser
  for (let lon = minLon + 0.5; lon < maxLon - 0.5; lon += gridSpacingVillage) {
    for (let lat = minLat + 0.5; lat < maxLat - 0.5; lat += gridSpacingVillage) {
      const offsetLon = (random() - 0.5) * gridSpacingVillage * 0.8;
      const offsetLat = (random() - 0.5) * gridSpacingVillage * 0.8;
      const actualLon = lon + offsetLon;
      const actualLat = lat + offsetLat;

      // Skip if outside Zambia
      if (!isInsideZambia(actualLon, actualLat, boundaryGeoJson)) continue;

      // Skip if too close to existing city
      const key = `${Math.round(actualLon * 10)}_${Math.round(actualLat * 10)}`;
      if (existingPositions.has(key)) continue;

      // Sample terrain height - avoid placing in water or mountains
      const u = (actualLon - minLon) / lonRange;
      const v = (maxLat - actualLat) / latRange;
      const height = sampleHeightmap(heightmapData, u, v);
      if (height < 0.05 || height > 0.7) continue;

      // Random chance to skip
      if (random() > 0.55) continue;

      settlements.push({
        lon: actualLon,
        lat: actualLat,
        type: 'village',
      });
      existingPositions.add(key);
    }
  }

  // Compounds - smaller settlements, denser
  for (let lon = minLon + 0.3; lon < maxLon - 0.3; lon += gridSpacingCompound) {
    for (let lat = minLat + 0.3; lat < maxLat - 0.3; lat += gridSpacingCompound) {
      const offsetLon = (random() - 0.5) * gridSpacingCompound * 0.9;
      const offsetLat = (random() - 0.5) * gridSpacingCompound * 0.9;
      const actualLon = lon + offsetLon;
      const actualLat = lat + offsetLat;

      if (!isInsideZambia(actualLon, actualLat, boundaryGeoJson)) continue;

      const key = `${Math.round(actualLon * 15)}_${Math.round(actualLat * 15)}`;
      if (existingPositions.has(key)) continue;

      const u = (actualLon - minLon) / lonRange;
      const v = (maxLat - actualLat) / latRange;
      const height = sampleHeightmap(heightmapData, u, v);
      if (height < 0.03 || height > 0.75) continue;

      if (random() > 0.35) continue;

      settlements.push({
        lon: actualLon,
        lat: actualLat,
        type: 'compound',
      });
      existingPositions.add(key);
    }
  }

  return settlements;
}

interface BuildingsLayerProps {
  visible?: boolean;
  scale?: number;
}

function BuildingsLayer({ visible = true, scale = 0.003 }: BuildingsLayerProps) {
  const [cities, setCities] = useState<CitiesGeoJSON | null>(null);
  const [boundary, setBoundary] = useState<GeoJSON | null>(null);
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [heightmapData, setHeightmapData] = useState<ImageData | null>(null);
  const { projection } = useContext(MapContext);

  // Load all building models
  const largeBldg1 = useGLTF(BUILDING_MODELS.large[0]);
  const largeBldg2 = useGLTF(BUILDING_MODELS.large[1]);
  const largeBldg3 = useGLTF(BUILDING_MODELS.large[2]);
  const smallBldg1 = useGLTF(BUILDING_MODELS.small[0]);
  const smallBldg2 = useGLTF(BUILDING_MODELS.small[1]);
  const smallBldg3 = useGLTF(BUILDING_MODELS.small[2]);
  const smallBldg4 = useGLTF(BUILDING_MODELS.small[3]);
  const house1 = useGLTF(BUILDING_MODELS.house[0]);
  const house2 = useGLTF(BUILDING_MODELS.house[1]);

  const models = useMemo(() => ({
    large: [largeBldg1, largeBldg2, largeBldg3],
    small: [smallBldg1, smallBldg2, smallBldg3, smallBldg4],
    house: [house1, house2],
  }), [largeBldg1, largeBldg2, largeBldg3, smallBldg1, smallBldg2, smallBldg3, smallBldg4, house1, house2]);

  // Load national boundary for bounds calculation and point-in-polygon checks
  useEffect(() => {
    fetch('/national_boundary.geojson')
      .then((res) => res.json())
      .then((data: GeoJSON) => {
        setBoundary(data);
        const calculatedBounds = calculateBounds(data);
        setBounds(calculatedBounds);
        console.log('✓ Boundary loaded for buildings:', calculatedBounds);
      })
      .catch((err) => console.warn('⚠ Boundary not found:', err));
  }, []);

  // Load heightmap for terrain sampling
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, img.width, img.height);
      setHeightmapData(data);
      console.log('✓ Heightmap loaded for building placement:', img.width, 'x', img.height);
    };
    img.src = '/zambia_heightmap.png';
  }, []);

  // Load cities data
  useEffect(() => {
    fetch('/cities.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Cities loaded for buildings:', data.features?.length, 'locations');
        setCities(data);
      })
      .catch((err) => console.warn('⚠ Cities not found:', err));
  }, []);

  // Create building placements
  const buildings = useMemo(() => {
    if (!cities || !projection || !heightmapData || !bounds) return [];

    const { center, scale: projScale } = projection;
    const placements: JSX.Element[] = [];
    const heightScale = 1.0;
    const { minLon, maxLon, minLat, maxLat } = bounds;
    const lonRange = maxLon - minLon;
    const latRange = maxLat - minLat;

    // Generate procedural settlements
    const proceduralSettlements = generateProceduralSettlements(
      heightmapData,
      boundary,
      bounds,
      cities.features
    );

    console.log('🏘️ Generated', proceduralSettlements.length, 'procedural settlements');

    // Process official cities and towns
    // Buildings are positioned in XY plane, then the group is rotated to XZ plane
    cities.features.forEach((city, idx) => {
      const { fclass, population, name } = city.properties;
      const [lon, lat] = city.geometry.coordinates;

      // XY plane coordinates (will be rotated to XZ by parent group)
      const x = (lon - center[0]) * projScale;
      const y = (lat - center[1]) * projScale;

      const u = (lon - minLon) / lonRange;
      const v = (maxLat - lat) / latRange;

      const terrainHeight = sampleHeightmap(heightmapData, u, v) * heightScale;

      // Determine building type and count
      let modelCategory: 'large' | 'small' | 'house';
      let buildingCount: number;
      let buildingScale: number;

      if (fclass === 'city') {
        modelCategory = 'large';
        buildingCount = Math.min(Math.max(Math.floor(population / 100000), 3), 8);
        buildingScale = scale * 1.2;
      } else if (population > 50000) {
        modelCategory = 'small';
        buildingCount = Math.min(Math.max(Math.floor(population / 50000), 2), 6);
        buildingScale = scale * 1.0;
      } else {
        modelCategory = 'house';
        buildingCount = Math.min(Math.max(Math.floor(population / 20000), 2), 4);
        buildingScale = scale * 0.8;
      }

      if (population === 0) {
        buildingCount = fclass === 'city' ? 4 : 2;
      }

      const categoryModels = models[modelCategory];
      for (let i = 0; i < buildingCount; i++) {
        const angle = (i / buildingCount) * Math.PI * 2 + (idx * 0.7);
        const radius = 0.008 * (1 + i * 0.5);
        const offsetX = Math.cos(angle) * radius;
        const offsetY = Math.sin(angle) * radius;

        const offsetU = u + (offsetX / projScale) / lonRange;
        const offsetV = v - (offsetY / projScale) / latRange;
        const offsetHeight = sampleHeightmap(heightmapData, offsetU, offsetV) * heightScale;

        const modelData = categoryModels[i % categoryModels.length];
        const buildingRotation = (idx * 1.3 + i * 2.1) % (Math.PI * 2);

        // Z is elevation in XY plane (becomes Y after group rotation)
        const zPosition = offsetHeight + 0.002;

        placements.push(
          <primitive
            key={`city-${name}-${idx}-${i}`}
            object={modelData.scene.clone()}
            position={[x + offsetX, y + offsetY, zPosition]}
            rotation={[Math.PI / 2, buildingRotation, 0]}
            scale={[buildingScale, buildingScale, buildingScale]}
          />
        );
      }
    });

    // Process procedural settlements (villages and compounds)
    proceduralSettlements.forEach((settlement, idx) => {
      const { lon, lat, type } = settlement;

      // XY plane coordinates (will be rotated to XZ by parent group)
      const x = (lon - center[0]) * projScale;
      const y = (lat - center[1]) * projScale;

      const u = (lon - minLon) / lonRange;
      const v = (maxLat - lat) / latRange;

      const terrainHeight = sampleHeightmap(heightmapData, u, v) * heightScale;

      let buildingCount: number;
      let buildingScale: number;

      if (type === 'village') {
        buildingCount = 2 + Math.floor((idx * 7) % 3);
        buildingScale = scale * 0.6;
      } else {
        buildingCount = 1 + Math.floor((idx * 11) % 2);
        buildingScale = scale * 0.4;
      }

      const categoryModels = models.house;
      for (let i = 0; i < buildingCount; i++) {
        const angle = (i / buildingCount) * Math.PI * 2 + (idx * 0.5);
        const radius = 0.004 * (1 + i * 0.3);
        const offsetX = Math.cos(angle) * radius;
        const offsetY = Math.sin(angle) * radius;

        const offsetU = u + (offsetX / projScale) / lonRange;
        const offsetV = v - (offsetY / projScale) / latRange;
        const offsetHeight = sampleHeightmap(heightmapData, offsetU, offsetV) * heightScale;

        const modelData = categoryModels[i % categoryModels.length];
        const buildingRotation = (idx * 2.7 + i * 1.9) % (Math.PI * 2);

        // Z is elevation in XY plane (becomes Y after group rotation)
        const zPosition = offsetHeight + 0.001;

        placements.push(
          <primitive
            key={`${type}-${idx}-${i}`}
            object={modelData.scene.clone()}
            position={[x + offsetX, y + offsetY, zPosition]}
            rotation={[Math.PI / 2, buildingRotation, 0]}
            scale={[buildingScale, buildingScale, buildingScale]}
          />
        );
      }
    });

    console.log('🏢 Total buildings placed:', placements.length);
    return placements;
  }, [cities, projection, models, scale, heightmapData, bounds, boundary]);

  if (!visible || !projection) return null;

  // Rotate group to match terrain orientation (XY plane -> XZ plane)
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
      {buildings}
    </group>
  );
}

export default BuildingsLayer;
