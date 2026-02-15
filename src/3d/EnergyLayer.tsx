import { useState, useEffect, useMemo, useContext } from 'react';
import { useLoader } from '@react-three/fiber';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import * as THREE from 'three';
import { MapContext } from './MapContext';

/**
 * EnergyLayer - Places 3D energy infrastructure models at power generation sites
 *
 * Samples heightmap to place energy assets on terrain surface.
 * Uses different colored models based on energy type.
 */

interface EnergyFeature {
  type: string;
  properties: {
    name: string;
    type: string;
    capacity_mw: number;
    operator: string;
    province: string;
    river?: string;
    fuel?: string;
    status: string;
    size: string;
  };
  geometry: {
    type: string;
    coordinates: [number, number];
  };
}

interface EnergyGeoJSON {
  type: string;
  features: EnergyFeature[];
}

// Zambia bounds (must match ZambiaMap.tsx)
const ZAMBIA_BOUNDS = {
  minLon: 21.999371,
  maxLon: 33.705704,
  minLat: -18.079473,
  maxLat: -8.224257,
};

// Colors for different energy types
const ENERGY_COLORS: Record<string, string> = {
  hydroelectric: '#1e88e5',  // Blue for hydro
  coal: '#424242',           // Dark gray for coal
  thermal: '#f57c00',        // Orange for thermal
  solar: '#ffd54f',          // Yellow for solar
  default: '#9e9e9e',        // Gray default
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

interface EnergyLayerProps {
  visible?: boolean;
  scale?: number;
}

function EnergyLayer({ visible = true, scale = 0.045 }: EnergyLayerProps) {
  const [energy, setEnergy] = useState<EnergyGeoJSON | null>(null);
  const [heightmapData, setHeightmapData] = useState<ImageData | null>(null);
  const { projection } = useContext(MapContext);

  // Load OBJ models
  const iceObj = useLoader(OBJLoader, '/models/environment/Ice.obj');
  const bricksObj = useLoader(OBJLoader, '/models/environment/Bricks_Red.obj');
  const blockObj = useLoader(OBJLoader, '/models/environment/Block_Blank.obj');
  const coalObj = useLoader(OBJLoader, '/models/environment/Coal.obj');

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
      console.log('✓ Heightmap loaded for energy placement:', img.width, 'x', img.height);
    };
    img.src = '/zambia_heightmap.png';
  }, []);

  // Load energy data
  useEffect(() => {
    fetch('/energy.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Energy loaded:', data.features?.length, 'locations');
        setEnergy(data);
      })
      .catch((err) => console.warn('⚠ Energy not found:', err));
  }, []);

  // Create energy placements
  const energyObjects = useMemo(() => {
    if (!energy || !projection || !heightmapData || !iceObj || !bricksObj || !blockObj || !coalObj) return [];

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
            roughness: 0.6,
            metalness: 0.2,
          });
        }
      });
      return clone;
    };

    // Select model and color based on energy type
    const getModelAndColor = (energyType: string, fuel?: string): { model: THREE.Group; color: string } => {
      const typeLower = energyType.toLowerCase();

      if (typeLower === 'hydroelectric') {
        return { model: iceObj, color: ENERGY_COLORS.hydroelectric };
      }

      if (typeLower === 'coal' || fuel === 'coal') {
        return { model: coalObj, color: ENERGY_COLORS.coal };
      }

      if (typeLower === 'solar') {
        return { model: blockObj, color: ENERGY_COLORS.solar };
      }

      if (typeLower === 'thermal') {
        return { model: bricksObj, color: ENERGY_COLORS.thermal };
      }

      return { model: bricksObj, color: ENERGY_COLORS.default };
    };

    energy.features.forEach((item, idx) => {
      const { type: energyType, size, name, fuel, capacity_mw } = item.properties;
      const coords = item.geometry.coordinates;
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

      // Determine scale based on size and capacity
      let modelScale = scale;
      if (size === 'major' || capacity_mw > 500) {
        modelScale = scale * 1.8;
      } else if (size === 'medium' || capacity_mw > 100) {
        modelScale = scale * 1.3;
      } else {
        modelScale = scale * 0.9;
      }

      // Get model and color
      const { model, color } = getModelAndColor(energyType, fuel);
      const rotation = Math.random() * Math.PI * 2;
      const yPosition = terrainHeight + 0.01;

      // Larger facilities get multiple models
      const isMajor = size === 'major' || capacity_mw > 500;
      const count = isMajor ? 2 : 1;

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const radius = isMajor ? 0.02 : 0;
        const offsetX = Math.cos(angle) * radius;
        const offsetZ = Math.sin(angle) * radius;

        const coloredModel = createColoredModel(model, color);

        placements.push(
          <primitive
            key={`energy-${name}-${idx}-${i}`}
            object={coloredModel}
            position={[x + offsetX, yPosition, -z - offsetZ]}
            rotation={[0, rotation + i * 0.8, 0]}
            scale={[modelScale, modelScale, modelScale]}
          />
        );
      }
    });

    console.log('⚡ Energy placed on terrain:', placements.length, 'total');
    return placements;
  }, [energy, projection, scale, heightmapData, iceObj, bricksObj, blockObj, coalObj]);

  if (!visible || !projection) return null;

  return <group>{energyObjects}</group>;
}

export default EnergyLayer;
