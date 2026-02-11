import { useState, useEffect, useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { TextureLoader } from 'three';
import * as THREE from 'three';
import { MapContext, MapProjection } from './MapContext';
import ProvincialBorders from './ProvincialBorders';
import { createFlatTerrainMaterial } from './shaders/flatTerrainMaterial';

/**
 * ZambiaLens 3D — Main Terrain Component
 *
 * Renders the 3D base map of Zambia using authoritative GeoJSON data
 * and SRTM elevation data. Prioritizes geographic accuracy.
 *
 * Architecture:
 * 1. Load national boundary GeoJSON (WGS84/EPSG:4326)
 * 2. Calculate accurate bounding box and projection
 * 3. Create terrain mesh with proper vertex density for displacement
 * 4. Apply SRTM heightmap as displacement texture
 * 5. Provide projection context for child layers (borders, roads, etc.)
 */

interface GeoJSONFeature {
  type: string;
  geometry: {
    type: string;
    coordinates: number[][][] | number[][][][];
  };
  properties: Record<string, any>;
}

interface GeoJSON {
  type: string;
  features: GeoJSONFeature[];
}

/**
 * Calculate bounding box from GeoJSON coordinates
 */
function calculateBounds(geoJson: GeoJSON): [number, number, number, number] {
  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;

  const processCoords = (coords: number[][]) => {
    coords.forEach(([lon, lat]) => {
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

  return [minLon, minLat, maxLon, maxLat];
}

/**
 * Create a boundary mask texture from GeoJSON polygon
 * This allows us to make areas outside Zambia transparent
 */
function createBoundaryMask(
  geoJson: GeoJSON,
  bounds: [number, number, number, number],
  resolution = 512
): THREE.Texture {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  // Fill with black (transparent areas)
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, resolution, resolution);

  // Draw white for Zambia boundary (opaque areas)
  ctx.fillStyle = 'white';

  const lonToX = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * resolution;
  const latToY = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * resolution;

  geoJson.features.forEach((feature) => {
    const drawPolygon = (coords: number[][]) => {
      ctx.beginPath();
      coords.forEach(([lon, lat], i) => {
        const x = lonToX(lon);
        const y = latToY(lat);
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.closePath();
      ctx.fill();
    };

    if (feature.geometry.type === 'Polygon') {
      const coords = feature.geometry.coordinates as number[][][];
      coords.forEach(drawPolygon);
    } else if (feature.geometry.type === 'MultiPolygon') {
      const coords = feature.geometry.coordinates as number[][][][];
      coords.forEach((polygon) => polygon.forEach(drawPolygon));
    }
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

interface ZambiaMapProps {
  showTerrain?: boolean;
  showProvincialBorders?: boolean;
  onProvinceSelect?: (provinceName: string | null) => void;
}

function ZambiaMap({ showTerrain = true, showProvincialBorders = true, onProvinceSelect }: ZambiaMapProps) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const [heightmap, setHeightmap] = useState<THREE.Texture | null>(null);

  // Load heightmap
  useEffect(() => {
    const loader = new TextureLoader();
    loader.load(
      '/zambia_heightmap.png',
      (texture) => {
        console.log('✓ Heightmap loaded');
        setHeightmap(texture);
      },
      undefined,
      (error) => {
        console.warn('⚠ Heightmap not found - rendering without terrain elevation');
        console.error(error);
      }
    );
  }, []);

  // Load GeoJSON boundary
  useEffect(() => {
    fetch('/national_boundary.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('✓ GeoJSON loaded:', data.features?.length, 'features');
        setGeoJson(data);
      })
      .catch((error) => {
        console.error('✗ Failed to load GeoJSON:', error);
      });
  }, []);

  const { geometry, projection, boundaryMask, material } = useMemo(() => {
    if (!geoJson) return { geometry: null, projection: null, boundaryMask: null, material: null };

    // Calculate accurate bounding box
    const bounds = calculateBounds(geoJson);
    const [minLon, minLat, maxLon, maxLat] = bounds;

    console.log('Zambia bounds (WGS84):', {
      minLon: minLon.toFixed(3),
      minLat: minLat.toFixed(3),
      maxLon: maxLon.toFixed(3),
      maxLat: maxLat.toFixed(3),
    });

    // Calculate dimensions in degrees
    const lonSpan = maxLon - minLon;
    const latSpan = maxLat - minLat;
    const centerLon = (minLon + maxLon) / 2;
    const centerLat = (minLat + maxLat) / 2;

    // Scale to reasonable size in Three.js units (1 degree ≈ 1 unit)
    // This maintains aspect ratio while fitting in viewport
    const scale = 0.8;
    const width = lonSpan * scale;
    const height = latSpan * scale;

    // Create high-density plane geometry for displacement
    // More segments = better terrain detail from heightmap
    const widthSegments = 256;
    const heightSegments = 256;

    const planeGeometry = new THREE.PlaneGeometry(
      width,
      height,
      widthSegments,
      heightSegments
    );

    // Create boundary mask for transparency
    const mask = createBoundaryMask(geoJson, bounds, 512);

    // Create flat minimal terrain material (ultra minimal style - reference palette)
    const terrainMaterial = createFlatTerrainMaterial(heightmap, mask, '#e4ebf1');

    const proj: MapProjection = {
      center: [centerLon, centerLat],
      scale,
    };

    console.log('Projection:', proj);
    console.log('Terrain mesh: ', widthSegments * heightSegments, 'vertices');

    return {
      geometry: planeGeometry,
      projection: proj,
      boundaryMask: mask,
      material: terrainMaterial,
    };
  }, [geoJson, heightmap]);

  // Return null if no data loaded yet
  if (!geoJson) {
    return null;
  }

  return (
    <>
      {showTerrain && geometry && material && (
        <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} material={material} />
      )}
      {showProvincialBorders && <ProvincialBorders onProvinceSelect={onProvinceSelect} />}
    </>
  );
}

// Export projection data hook for external use
export function useZambiaProjection() {
  const [projection, setProjection] = useState<MapProjection | null>(null);
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);

  useEffect(() => {
    fetch('/national_boundary.geojson')
      .then((response) => response.json())
      .then((data) => {
        setGeoJson(data);
        const bounds = calculateBounds(data);
        const [minLon, minLat, maxLon, maxLat] = bounds;
        const lonSpan = maxLon - minLon;
        const latSpan = maxLat - minLat;
        const centerLon = (minLon + maxLon) / 2;
        const centerLat = (minLat + maxLat) / 2;
        const scale = 0.8;

        setProjection({
          center: [centerLon, centerLat],
          scale,
        });
      });
  }, []);

  return projection;
}

export default ZambiaMap;
