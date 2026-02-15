import { useState, useEffect, useMemo, useContext } from 'react';
import { useLoader } from '@react-three/fiber';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import * as THREE from 'three';
import { MapContext } from './MapContext';

/**
 * AgricultureLayer - Places 3D agriculture models at farming/processing locations
 *
 * Samples heightmap to place agriculture assets on terrain surface.
 * Uses different colored models based on agriculture type/sector.
 */

interface AgricultureFeature {
  type: string;
  properties: {
    name: string;
    type: string;
    province: string;
    sector: string;
    crops?: string;
  };
  geometry: {
    type: string;
    coordinates: [number, number];
  };
}

interface AgricultureGeoJSON {
  type: string;
  features: AgricultureFeature[];
}

// Zambia bounds (must match ZambiaMap.tsx)
const ZAMBIA_BOUNDS = {
  minLon: 21.999371,
  maxLon: 33.705704,
  minLat: -18.079473,
  maxLat: -8.224257,
};

// Colors for different agriculture types
const AGRICULTURE_COLORS: Record<string, string> = {
  livestock: '#8b7355',      // Brown for livestock
  dairy: '#f5f5dc',          // Cream for dairy
  sugar: '#d4a574',          // Light brown for sugar
  grains: '#e8d896',         // Wheat yellow for grains
  cotton: '#ffffff',         // White for cotton
  tobacco: '#a0826d',        // Brown for tobacco
  mixed_farming: '#9acd32',  // Yellow-green for mixed
  commercial_farming: '#6b8e23', // Olive for commercial
  processing: '#cd853f',     // Peru brown for processing
  default: '#228b22',        // Forest green default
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

interface AgricultureLayerProps {
  visible?: boolean;
  scale?: number;
}

function AgricultureLayer({ visible = true, scale = 0.035 }: AgricultureLayerProps) {
  const [agriculture, setAgriculture] = useState<AgricultureGeoJSON | null>(null);
  const [heightmapData, setHeightmapData] = useState<ImageData | null>(null);
  const { projection } = useContext(MapContext);

  // Load OBJ models
  const grassObj = useLoader(OBJLoader, '/models/environment/Grass.obj');
  const leavesObj = useLoader(OBJLoader, '/models/environment/Leaves.obj');
  const woodObj = useLoader(OBJLoader, '/models/environment/Wood.obj');
  const dirtObj = useLoader(OBJLoader, '/models/environment/Dirt.obj');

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
      console.log('✓ Heightmap loaded for agriculture placement:', img.width, 'x', img.height);
    };
    img.src = '/zambia_heightmap.png';
  }, []);

  // Load agriculture data
  useEffect(() => {
    fetch('/agriculture.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Agriculture loaded:', data.features?.length, 'locations');
        setAgriculture(data);
      })
      .catch((err) => console.warn('⚠ Agriculture not found:', err));
  }, []);

  // Create agriculture placements
  const agricultureObjects = useMemo(() => {
    if (!agriculture || !projection || !heightmapData || !grassObj || !leavesObj || !woodObj || !dirtObj) return [];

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
            roughness: 0.8,
            metalness: 0.1,
          });
        }
      });
      return clone;
    };

    // Select model and color based on agriculture type
    const getModelAndColor = (agriType: string, sector: string): { model: THREE.Group; color: string } => {
      const typeLower = agriType.toLowerCase();
      const sectorLower = sector.toLowerCase();

      // Processing facilities
      if (typeLower.includes('processing') || typeLower.includes('mill') || typeLower.includes('ginnery')) {
        return { model: leavesObj, color: AGRICULTURE_COLORS.processing };
      }

      // Livestock related
      if (sectorLower === 'livestock') {
        return { model: grassObj, color: AGRICULTURE_COLORS.livestock };
      }
      if (sectorLower === 'dairy') {
        return { model: grassObj, color: AGRICULTURE_COLORS.dairy };
      }

      // Sector-based colors
      if (AGRICULTURE_COLORS[sectorLower]) {
        return { model: dirtObj, color: AGRICULTURE_COLORS[sectorLower] };
      }

      // Commercial farms and zones
      if (typeLower.includes('farm') || typeLower.includes('zone')) {
        return { model: dirtObj, color: AGRICULTURE_COLORS.commercial_farming };
      }

      // Default
      return { model: woodObj, color: AGRICULTURE_COLORS.default };
    };

    agriculture.features.forEach((item, idx) => {
      const { type: agriType, sector, name } = item.properties;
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

      // Get model and color
      const { model, color } = getModelAndColor(agriType, sector);
      const rotation = Math.random() * Math.PI * 2;
      const yPosition = terrainHeight + 0.01;

      // Add a small cluster of models for larger facilities
      const isZone = agriType.toLowerCase().includes('zone') || agriType.toLowerCase().includes('farm');
      const count = isZone ? 3 : 1;

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const radius = isZone ? 0.015 * (i + 1) : 0;
        const offsetX = Math.cos(angle) * radius;
        const offsetZ = Math.sin(angle) * radius;

        const coloredModel = createColoredModel(model, color);

        placements.push(
          <primitive
            key={`agri-${name}-${idx}-${i}`}
            object={coloredModel}
            position={[x + offsetX, yPosition, -z - offsetZ]}
            rotation={[0, rotation + i * 0.5, 0]}
            scale={[scale, scale, scale]}
          />
        );
      }
    });

    console.log('🌾 Agriculture placed on terrain:', placements.length, 'total');
    return placements;
  }, [agriculture, projection, scale, heightmapData, grassObj, leavesObj, woodObj, dirtObj]);

  if (!visible || !projection) return null;

  return <group>{agricultureObjects}</group>;
}

export default AgricultureLayer;
