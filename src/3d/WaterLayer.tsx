import { useState, useEffect, useMemo, useContext, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MapContext } from './MapContext';
import { createRiverMaterial, createLakeMaterial } from './shaders/waterMaterial';

/**
 * WaterLayer - Volumetric water rendering with depth and flow
 *
 * Features:
 * - Rivers: Extruded geometry with depth, animated flow
 * - Lakes: Extruded basins with depth gradient
 * - Water fills terrain crevices visually
 * - Realistic animations and reflections
 */

interface GeoJSONFeature {
  type: string;
  geometry: {
    type: string;
    coordinates: number[][] | number[][][] | number[][][][];
  };
  properties: Record<string, any>;
}

interface GeoJSON {
  type: string;
  features: GeoJSONFeature[];
}

interface WaterLayerProps {
  visible?: boolean;
  showRivers?: boolean;
  showLakes?: boolean;
  waterHeight?: number;
  riverWidth?: number;
  riverDepth?: number;
  lakeDepth?: number;
}

function WaterLayer({
  visible = true,
  showRivers = true,
  showLakes = true,
  waterHeight = 0.95, // Above terrain (terrain max height is ~0.9)
  riverWidth = 0.03,
  riverDepth = 0.04,
  lakeDepth = 0.06,
}: WaterLayerProps) {
  const [rivers, setRivers] = useState<GeoJSON | null>(null);
  const [lakes, setLakes] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  // Material refs for animation
  const riverMaterialRef = useRef<THREE.ShaderMaterial | null>(null);
  const lakeMaterialRef = useRef<THREE.ShaderMaterial | null>(null);

  // Load river data
  useEffect(() => {
    if (showRivers) {
      fetch('/rivers.geojson')
        .then((response) => response.json())
        .then((data) => {
          console.log('✓ Rivers loaded:', data.features?.length, 'river segments');
          setRivers(data);
        })
        .catch((error) => {
          console.warn('⚠ Rivers not found');
          console.error(error);
        });
    }
  }, [showRivers]);

  // Load lake data
  useEffect(() => {
    if (showLakes) {
      fetch('/lakes.geojson')
        .then((response) => response.json())
        .then((data) => {
          console.log('✓ Lakes loaded:', data.features?.length, 'lakes');
          setLakes(data);
        })
        .catch((error) => {
          console.warn('⚠ Lakes not found');
          console.error(error);
        });
    }
  }, [showLakes]);

  // Animate water shaders
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    if (riverMaterialRef.current) {
      riverMaterialRef.current.uniforms.time.value = time;
    }
    if (lakeMaterialRef.current) {
      lakeMaterialRef.current.uniforms.time.value = time;
    }
  });

  // Create river meshes as tubes on surface
  const riverMeshes = useMemo(() => {
    if (!rivers || !projection || !showRivers) return null;

    const meshes: JSX.Element[] = [];
    const { center, scale } = projection;

    // Create shared material
    const material = createRiverMaterial();
    material.uniforms.waterDepth.value = riverDepth;
    riverMaterialRef.current = material;

    rivers.features.forEach((feature, index) => {
      const createRiverTube = (coords: number[][], key: string) => {
        if (coords.length < 2) return;

        // Convert to 3D points
        const points = coords.map(([lon, lat]) => {
          const x = (lon - center[0]) * scale;
          const y = (lat - center[1]) * scale;
          return new THREE.Vector3(x, y, 0);
        });

        // Create smooth curve
        const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);

        // Create tube geometry - circular cross-section
        const tubeSegments = Math.max(points.length * 3, 24);
        const geometry = new THREE.TubeGeometry(
          curve,
          tubeSegments,
          riverWidth,
          8,
          false
        );

        meshes.push(
          <mesh key={key} geometry={geometry} material={material} />
        );
      };

      if (feature.geometry.type === 'LineString') {
        const coords = feature.geometry.coordinates as number[][];
        createRiverTube(coords, `river-${index}`);
      } else if (feature.geometry.type === 'MultiLineString') {
        const coordsArray = feature.geometry.coordinates as number[][][];
        coordsArray.forEach((coords, lineIdx) => {
          createRiverTube(coords, `river-${index}-${lineIdx}`);
        });
      }
    });

    console.log('🌊 Rivers generated:', meshes.length, 'segments');
    return meshes;
  }, [rivers, projection, showRivers, riverWidth, riverDepth]);

  // Create lake meshes as flat shapes on surface (depth simulated in shader)
  const lakeMeshes = useMemo(() => {
    if (!lakes || !projection || !showLakes) return null;

    const meshes: JSX.Element[] = [];
    const { center, scale } = projection;

    // Create shared material
    const material = createLakeMaterial();
    material.uniforms.waterDepth.value = lakeDepth;
    lakeMaterialRef.current = material;

    lakes.features.forEach((feature, featureIndex) => {
      const createLakeShape = (coords: number[][][], key: string) => {
        const ring = coords[0];
        if (ring.length < 3) return;

        // Create shape from coordinates
        const shape = new THREE.Shape();
        ring.forEach(([lon, lat], i) => {
          const x = (lon - center[0]) * scale;
          const y = (lat - center[1]) * scale;
          if (i === 0) {
            shape.moveTo(x, y);
          } else {
            shape.lineTo(x, y);
          }
        });
        shape.closePath();

        // Flat shape geometry - depth effect handled by shader
        const geometry = new THREE.ShapeGeometry(shape);

        meshes.push(
          <mesh key={key} geometry={geometry} material={material} />
        );
      };

      if (feature.geometry.type === 'Polygon') {
        const coords = feature.geometry.coordinates as number[][][];
        createLakeShape(coords, `lake-${featureIndex}`);
      } else if (feature.geometry.type === 'MultiPolygon') {
        const multiCoords = feature.geometry.coordinates as number[][][][];
        multiCoords.forEach((polygon, polyIndex) => {
          createLakeShape(polygon, `lake-${featureIndex}-${polyIndex}`);
        });
      }
    });

    console.log('💧 Lakes generated:', meshes.length, 'shapes');
    return meshes;
  }, [lakes, projection, showLakes, lakeDepth]);

  if (!visible) return null;

  return (
    <>
      {/* Lakes - positioned above terrain surface */}
      {lakeMeshes && (
        <group rotation={[-Math.PI / 2, 0, 0]} position={[0, waterHeight, 0]}>
          {lakeMeshes}
        </group>
      )}

      {/* Rivers - positioned above terrain surface */}
      {riverMeshes && (
        <group rotation={[-Math.PI / 2, 0, 0]} position={[0, waterHeight + 0.01, 0]}>
          {riverMeshes}
        </group>
      )}
    </>
  );
}

export default WaterLayer;
