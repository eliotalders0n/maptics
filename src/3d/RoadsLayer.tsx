import React, { useState, useEffect, useMemo, useContext } from 'react';
import * as THREE from 'three';
import { MapContext } from './MapContext';

/**
 * ZambiaLens 3D — Roads Layer
 *
 * Renders major road network (primary, secondary, tertiary) as 3D lines.
 * Color-coded by road type for visual hierarchy.
 */

interface GeoJSONFeature {
  type: string;
  geometry: {
    type: string;
    coordinates: number[][] | number[][][];
  };
  properties: {
    fclass?: string;
    type?: string;
    name?: string;
  };
}

interface GeoJSON {
  type: string;
  features: GeoJSONFeature[];
}

const ROAD_COLORS = {
  trunk: '#ff9b71',      // Soft orange - trunk roads (M-series)
  primary: '#ffc796',    // Very light orange - primary highways
  secondary: '#6e7f8d',  // Soft gray-blue - secondary roads
  tertiary: '#b5bfc6',   // Very light gray - tertiary roads
  default: '#e4ebf1',    // Ultra light - other
};

const ROAD_WIDTHS = {
  trunk: 1.5,
  primary: 1.2,
  secondary: 1.0,
  tertiary: 0.8,
  default: 0.6,
};

function RoadsLayer({ visible = true }: { visible?: boolean }) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    fetch('/roads.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('✓ Roads loaded:', data.features?.length, 'road segments');
        setGeoJson(data);
      })
      .catch((error) => {
        console.warn('⚠ Roads not found');
        console.error(error);
      });
  }, []);

  const roadGroups = useMemo(() => {
    if (!geoJson || !projection) return null;

    console.log('🚗 Starting road tube generation...', {
      totalFeatures: geoJson.features.length,
      projection
    });

    const groups: { [key: string]: JSX.Element[] } = {
      primary: [],
      secondary: [],
      tertiary: [],
      trunk: [],
      default: [],
    };

    const { center, scale } = projection;

    geoJson.features.forEach((feature, featureIndex) => {
      if (feature.geometry.type !== 'LineString') return;

      const coords = feature.geometry.coordinates as number[][];
      const roadType = feature.properties.fclass || feature.properties.type || 'default';
      const category = roadType in ROAD_COLORS ? roadType : 'default';

      const points = coords.map(([lon, lat]) => {
        const x = (lon - center[0]) * scale;
        const y = (lat - center[1]) * scale;
        return new THREE.Vector3(x, y, 0);
      });

      if (points.length < 2) return;

      const color = ROAD_COLORS[category as keyof typeof ROAD_COLORS];
      const width = ROAD_WIDTHS[category as keyof typeof ROAD_WIDTHS] * 0.008; // Much thinner tubes

      // Create tube geometry from points
      if (points.length >= 2) {
        try {
          if (featureIndex < 3) {
            console.log(`Creating tube for road ${featureIndex}:`, {
              category,
              points: points.length,
              width,
              firstPoint: points[0],
              lastPoint: points[points.length - 1]
            });
          }

          const curve = new THREE.CatmullRomCurve3(points);
          const tubeGeometry = new THREE.TubeGeometry(
            curve,
            Math.max(points.length * 2, 20), // segments
            width, // radius - now 2x larger
            6, // radial segments (reduced for performance)
            false // closed
          );

          groups[category].push(
            <mesh key={`road-${category}-${featureIndex}`} geometry={tubeGeometry}>
              <meshStandardMaterial
                color={color}
                roughness={0.9}
                metalness={0.0}
              />
            </mesh>
          );
        } catch (error) {
          console.error(`❌ Failed to create road tube for ${category}:`, error);
        }
      } else {
        if (featureIndex < 3) {
          console.warn(`Skipping road ${featureIndex}: only ${points.length} points`);
        }
      }
    });

    // Debug: Log how many tubes were created per category
    const totalTubes = Object.values(groups).reduce((sum, arr) => sum + arr.length, 0);
    console.log('🚗 Road generation complete:', {
      trunk: groups.trunk.length,
      primary: groups.primary.length,
      secondary: groups.secondary.length,
      tertiary: groups.tertiary.length,
      default: groups.default.length,
      totalTubes
    });

    return groups;
  }, [geoJson, projection]);

  if (!roadGroups || !visible) return null;

  // Positioned very close to terrain surface
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.35, 0]}>
      {Object.values(roadGroups).flat()}
    </group>
  );
}

export default RoadsLayer;
