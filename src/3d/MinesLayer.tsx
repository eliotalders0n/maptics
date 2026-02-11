import { useState, useEffect, useMemo, useContext } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { MapContext } from './MapContext';

/**
 * ZambiaLens 3D — Mining & Minerals Layer
 *
 * Renders mining sites with color-coded markers by commodity type.
 * Includes major copper, emerald, cobalt, gold, and coal mines.
 */

interface Mine {
  name: string;
  mineral: string;
  type: string;
  production: string;
  operator?: string;
  province: string;
  coordinates: [number, number];
}

interface GeoJSONFeature {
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
    coordinates: number[];
  };
}

interface GeoJSON {
  type: string;
  features: GeoJSONFeature[];
}

// Color coding by mineral type
const MINERAL_COLORS: Record<string, string> = {
  copper: '#d97842',      // Copper orange
  emerald: '#50c878',     // Emerald green
  cobalt: '#0047ab',      // Cobalt blue
  gold: '#ffd700',        // Gold yellow
  coal: '#3d3d3d',        // Charcoal gray
  lead_zinc: '#b8b8b8',   // Silver gray
  amethyst: '#9966cc',    // Purple
};

// Mine marker sizes by production level
const PRODUCTION_SIZES: Record<string, number> = {
  major: 0.10,
  medium: 0.07,
  small: 0.05,
  closed: 0.05,
};

function MinesLayer({ visible = true }: { visible?: boolean }) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    fetch('/mines.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('⛏️  Mines loaded:', data.features?.length, 'mining sites');
        setGeoJson(data);
      })
      .catch((error) => {
        console.warn('⚠️  Mines data not found');
        console.error(error);
      });
  }, []);

  const mineMarkers = useMemo(() => {
    if (!geoJson || !projection) return null;

    const markers: JSX.Element[] = [];
    const { center, scale } = projection;

    geoJson.features.forEach((feature, index) => {
      const [lon, lat] = feature.geometry.coordinates;
      if (lon === undefined || lat === undefined) return;

      const x = (lon - center[0]) * scale;
      const y = (lat - center[1]) * scale;

      const mine = feature.properties;
      const color = MINERAL_COLORS[mine.mineral] || '#888888';
      const size = PRODUCTION_SIZES[mine.production] || 0.06;

      markers.push(
        <group key={`mine-${index}`} position={[x, y, 0.55]}>
          {/* Mine marker - hexagonal shape for industrial aesthetic */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[size, size, 0.02, 6]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.9}
            />
          </mesh>

          {/* Inner core */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
            <cylinderGeometry args={[size * 0.5, size * 0.5, 0.02, 6]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={1.0}
            />
          </mesh>

          {/* Shadow ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
            <ringGeometry args={[size, size * 1.3, 6]} />
            <meshBasicMaterial
              color="#000000"
              transparent
              opacity={0.15}
            />
          </mesh>

          {/* Label */}
          <Html
            position={[0, 0, size + 0.1]}
            center
            distanceFactor={5}
            style={{
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          >
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(8px)',
                border: `2px solid ${color}`,
                borderRadius: '6px',
                padding: '4px 10px',
                color: '#2c3e50',
                fontSize: '9px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                textAlign: 'center',
                boxShadow: '0 2px 12px rgba(0, 0, 0, 0.15)',
                fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
              }}
            >
              <div style={{
                fontSize: '10px',
                fontWeight: '700',
                marginBottom: '2px',
                color: color
              }}>
                {mine.name}
              </div>
              <div style={{
                fontSize: '8px',
                opacity: 0.7,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                {mine.mineral.replace('_', '/')} • {mine.production}
              </div>
            </div>
          </Html>
        </group>
      );
    });

    console.log(`⛏️  Rendered ${markers.length} mine markers`);
    return markers;
  }, [geoJson, projection]);

  if (!visible) return null;

  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      {mineMarkers}
    </group>
  );
}

export default MinesLayer;
