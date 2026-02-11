import React, { useState, useEffect, useMemo, useContext } from 'react';
import * as THREE from 'three';
import { MapContext } from './MapContext';

/**
 * ZambiaLens 3D — Water Layer (Rivers + Lakes)
 *
 * Renders water bodies with blue coloring for hydrological context.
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
}

function WaterLayer({ visible = true, showRivers = true, showLakes = true }: WaterLayerProps) {
  const [rivers, setRivers] = useState<GeoJSON | null>(null);
  const [lakes, setLakes] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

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

  const riverLines = useMemo(() => {
    if (!rivers || !projection || !showRivers) return null;

    console.log('🌊 Starting river tube generation...', {
      totalRivers: rivers.features.length,
      projection
    });

    const lines: JSX.Element[] = [];
    const { center, scale } = projection;

    rivers.features.forEach((feature, index) => {
      if (feature.geometry.type !== 'LineString') return;

      const coords = feature.geometry.coordinates as number[][];
      const points = coords.map(([lon, lat]) => {
        const x = (lon - center[0]) * scale;
        const y = (lat - center[1]) * scale;
        return new THREE.Vector3(x, y, 0);
      });

      if (points.length < 2) return;

      // Create tube geometry for rivers
      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeometry = new THREE.TubeGeometry(
        curve,
        Math.max(points.length * 2, 20),
        0.015, // radius - thinner for cleaner look
        6,
        false
      );

      lines.push(
        <mesh key={`river-${index}`} geometry={tubeGeometry}>
          <meshStandardMaterial
            color="#048eea"
            roughness={0.9}
            metalness={0.0}
            transparent
            opacity={0.8}
          />
        </mesh>
      );
    });

    console.log('🌊 River generation complete:', {
      totalTubes: lines.length
    });

    return lines;
  }, [rivers, projection, showRivers]);

  const lakePolygons = useMemo(() => {
    if (!lakes || !projection || !showLakes) return null;

    console.log('💧 Starting lake generation...', {
      totalLakes: lakes.features.length,
      projection
    });

    const polygons: JSX.Element[] = [];
    const { center, scale } = projection;

    lakes.features.forEach((feature, featureIndex) => {
      const drawPolygon = (coords: number[][][], key: string) => {
        const ring = coords[0];
        const points2D = ring.map(([lon, lat]) => {
          const x = (lon - center[0]) * scale;
          const y = (lat - center[1]) * scale;
          return new THREE.Vector2(x, y);
        });

        if (points2D.length < 3) return;

        // Create filled shape for lakes
        const shape = new THREE.Shape(points2D);
        const geometry = new THREE.ShapeGeometry(shape);

        polygons.push(
          <mesh key={key} geometry={geometry}>
            <meshStandardMaterial
              color="#007de3"
              roughness={0.9}
              metalness={0.0}
              transparent
              opacity={0.7}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      };

      if (feature.geometry.type === 'Polygon') {
        const coords = feature.geometry.coordinates as number[][][];
        drawPolygon(coords, `lake-${featureIndex}`);
      } else if (feature.geometry.type === 'MultiPolygon') {
        const coords = feature.geometry.coordinates as number[][][][];
        coords.forEach((polygon, polyIndex) => {
          drawPolygon(polygon, `lake-${featureIndex}-${polyIndex}`);
        });
      }
    });

    console.log('💧 Lake generation complete:', {
      totalShapes: polygons.length
    });

    return polygons;
  }, [lakes, projection, showLakes]);

  if (!visible) return null;

  // Position water flush with terrain surface (below roads)
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.32, 0]}>
      {riverLines}
      {lakePolygons}
    </group>
  );
}

export default WaterLayer;
