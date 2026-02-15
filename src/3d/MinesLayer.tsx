import { useState, useEffect, useMemo, useContext } from 'react';
import { useLoader } from '@react-three/fiber';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import * as THREE from 'three';
import { MapContext } from './MapContext';

/**
 * MinesLayer - Places 3D mine models at mining locations
 *
 * Samples heightmap to place mines on terrain surface.
 * Uses different colored cubes based on mineral type.
 */

interface MineFeature {
  type: string;
  properties: {
    name: string;
    mineral: string;
    type: string;
    production: string;
    operator?: string;
    province: string;
    notes?: string;
  };
  geometry: {
    type: string;
    coordinates: [number, number];
  };
}

interface MinesGeoJSON {
  type: string;
  features: MineFeature[];
}

// Zambia bounds (must match ZambiaMap.tsx)
const ZAMBIA_BOUNDS = {
  minLon: 21.999371,
  maxLon: 33.705704,
  minLat: -18.079473,
  maxLat: -8.224257,
};

// Colors for different mineral types
const MINERAL_COLORS: Record<string, string> = {
  coal: '#2d2d2d',       // Dark gray/black for coal
  copper: '#b87333',     // Copper orange
  emerald: '#50c878',    // Emerald green
  diamond: '#b9f2ff',    // Light blue diamond
  gold: '#ffd700',       // Gold yellow
  amethyst: '#9966cc',   // Purple amethyst
  cobalt: '#0047ab',     // Cobalt blue
  lead_zinc: '#7f8c8d',  // Gray for lead/zinc
  default: '#8b7355',    // Brown default
};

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
  return (imageData.data[idx] ?? 0) / 255;
}

interface MinesLayerProps {
  visible?: boolean;
  scale?: number;
}

function MinesLayer({ visible = true, scale = 0.04 }: MinesLayerProps) {
  const [mines, setMines] = useState<MinesGeoJSON | null>(null);
  const [heightmapData, setHeightmapData] = useState<ImageData | null>(null);
  const { projection } = useContext(MapContext);

  // Load OBJ model for cube shape
  const coalObj = useLoader(OBJLoader, '/models/environment/Coal.obj');
  const stoneObj = useLoader(OBJLoader, '/models/environment/Stone.obj');
  const diamondObj = useLoader(OBJLoader, '/models/environment/Diamond.obj');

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
      console.log('✓ Heightmap loaded for mine placement:', img.width, 'x', img.height);
    };
    img.src = '/zambia_heightmap.png';
  }, []);

  // Load mines data
  useEffect(() => {
    fetch('/mines.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Mines loaded:', data.features?.length, 'locations');
        setMines(data);
      })
      .catch((err) => console.warn('⚠ Mines not found:', err));
  }, []);

  // Create mine placements
  const mineObjects = useMemo(() => {
    if (!mines || !projection || !heightmapData || !coalObj || !stoneObj || !diamondObj) return [];

    const { center, scale: projScale } = projection;
    const placements: JSX.Element[] = [];
    const heightScale = 1.0;

    // Helper to create a colored clone of an OBJ
    const createColoredModel = (obj: THREE.Group, color: string) => {
      const clone = obj.clone();
      clone.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.material = new THREE.MeshStandardMaterial({
            color: new THREE.Color(color),
            roughness: 0.7,
            metalness: 0.3,
          });
        }
      });
      return clone;
    };

    // Select base model based on mineral type
    const getBaseModel = (mineral: string): THREE.Group => {
      const m = mineral.toLowerCase();
      if (m === 'coal') return coalObj;
      if (['emerald', 'diamond', 'amethyst', 'gold'].includes(m)) return diamondObj;
      return stoneObj;
    };

    mines.features.forEach((mine, idx) => {
      const { mineral, production, name } = mine.properties;
      const coords = mine.geometry.coordinates;
      const lon = coords[0] ?? 0;
      const lat = coords[1] ?? 0;

      // Convert to 3D coordinates
      const x = (lon - center[0]) * projScale;
      const z = (lat - center[1]) * projScale;

      // Calculate UV coordinates for heightmap sampling
      const u = (lon - ZAMBIA_BOUNDS.minLon) / (ZAMBIA_BOUNDS.maxLon - ZAMBIA_BOUNDS.minLon);
      const v = (ZAMBIA_BOUNDS.maxLat - lat) / (ZAMBIA_BOUNDS.maxLat - ZAMBIA_BOUNDS.minLat);

      // Sample terrain height
      const terrainHeight = sampleHeightmap(heightmapData, u, v) * heightScale;

      // Determine scale based on production level
      let modelScale = scale;
      if (production === 'major') {
        modelScale = scale * 1.5;
      } else if (production === 'medium') {
        modelScale = scale * 1.2;
      } else if (production === 'small' || production === 'artisanal') {
        modelScale = scale * 0.8;
      }

      // Get color for mineral type
      const color = MINERAL_COLORS[mineral.toLowerCase()] || MINERAL_COLORS.default;
      const baseModel = getBaseModel(mineral);
      const coloredModel = createColoredModel(baseModel, color);

      const rotation = Math.random() * Math.PI * 2;
      const yPosition = terrainHeight + 0.01;

      placements.push(
        <primitive
          key={`mine-${name}-${idx}`}
          object={coloredModel}
          position={[x, yPosition, -z]}
          rotation={[0, rotation, 0]}
          scale={[modelScale, modelScale, modelScale]}
        />
      );
    });

    console.log('⛏️ Mines placed on terrain:', placements.length, 'total');
    return placements;
  }, [mines, projection, scale, heightmapData, coalObj, stoneObj, diamondObj]);

  if (!visible || !projection) return null;

  return <group>{mineObjects}</group>;
}

export default MinesLayer;
