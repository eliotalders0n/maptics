import { useState, useEffect, useMemo, useContext } from 'react';
import { Html } from '@react-three/drei';
import { MapContext } from './MapContext';

/**
 * ZambiaLens 3D — Political Landscape Layer
 *
 * Renders government buildings, embassies, and administrative centers.
 */

interface GeoJSONFeature {
  type: string;
  properties: Record<string, any>;
  geometry: { type: string; coordinates: number[] };
}

interface GeoJSON {
  type: string;
  features: GeoJSONFeature[];
}

const CATEGORY_COLORS: Record<string, string> = {
  executive: '#8b0000',           // Dark red
  legislative: '#1565c0',         // Deep blue
  judicial: '#4a148c',            // Deep purple
  provincial_admin: '#d32f2f',    // Red
  district_admin: '#e57373',      // Light red
  diplomatic: '#00695c',          // Teal
  electoral: '#f57c00',           // Orange
  oversight: '#5d4037',           // Brown
  financial: '#0288d1',           // Light blue
  revenue: '#388e3c',             // Green
};

const CATEGORY_ICONS: Record<string, string> = {
  executive: '🏛️',
  legislative: '⚖️',
  judicial: '⚖️',
  provincial_admin: '🏢',
  district_admin: '🏢',
  diplomatic: '🏳️',
  electoral: '🗳️',
  oversight: '👁️',
  financial: '💰',
  revenue: '💼',
};

function PoliticalLayer({ visible = true }: { visible?: boolean }) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    fetch('/political.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('🏛️  Political sites loaded:', data.features?.length, 'sites');
        setGeoJson(data);
      })
      .catch((error) => console.error('Political data error:', error));
  }, []);

  const markers = useMemo(() => {
    if (!geoJson || !projection) return null;

    const result: JSX.Element[] = [];
    const { center, scale } = projection;

    geoJson.features.forEach((feature, index) => {
      const [lon, lat] = feature.geometry.coordinates;
      if (lon === undefined || lat === undefined) return;

      const x = (lon - center[0]) * scale;
      const y = (lat - center[1]) * scale;
      const category = feature.properties.category;
      const color = CATEGORY_COLORS[category] || '#8b0000';
      const icon = CATEGORY_ICONS[category] || '🏛️';

      // Size based on importance
      let size = 0.06;
      if (feature.properties.importance === 'national') size = 0.08;
      if (feature.properties.importance === 'provincial') size = 0.07;
      if (feature.properties.importance === 'district') size = 0.05;

      result.push(
        <group key={`political-${index}`} position={[x, y, 0.58]}>
          {/* Government building representation - classical column style */}
          <group>
            {/* Base platform */}
            <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[size * 1.2, size * 1.2, 0.01, 8]} />
              <meshBasicMaterial color={color} transparent opacity={0.3} />
            </mesh>

            {/* Main building - pentagonal shape for government */}
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[size, size, 0.04, 5]} />
              <meshBasicMaterial color={color} transparent opacity={0.9} />
            </mesh>

            {/* Dome/capitol top for national importance */}
            {feature.properties.importance === 'national' && (
              <mesh position={[0, 0.06, 0]}>
                <sphereGeometry args={[size * 0.5, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshBasicMaterial color={color} transparent opacity={0.9} />
              </mesh>
            )}

            {/* Flag pole for embassies */}
            {category === 'diplomatic' && (
              <>
                <mesh position={[0, 0.06, 0]}>
                  <cylinderGeometry args={[0.005, 0.005, 0.08, 6]} />
                  <meshBasicMaterial color="#333333" />
                </mesh>
                <mesh position={[size * 0.4, 0.09, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <planeGeometry args={[0.03, 0.02]} />
                  <meshBasicMaterial color={color} />
                </mesh>
              </>
            )}
          </group>

          {/* Label */}
          <Html
            position={[0, size + 0.08, 0]}
            center
            distanceFactor={5}
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          >
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.98)',
                border: `2px solid ${color}`,
                borderRadius: '6px',
                padding: '4px 10px',
                color: '#2c3e50',
                fontSize: '9px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                textAlign: 'center',
                boxShadow: '0 2px 12px rgba(0, 0, 0, 0.15)',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              <div style={{
                fontSize: '10px',
                fontWeight: '700',
                marginBottom: '2px',
                color: color
              }}>
                {icon} {feature.properties.name}
              </div>
              {feature.properties.importance && (
                <div style={{
                  fontSize: '7px',
                  opacity: 0.7,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  {feature.properties.importance}
                </div>
              )}
            </div>
          </Html>
        </group>
      );
    });

    console.log(`🏛️  Rendered ${result.length} political markers`);
    return result;
  }, [geoJson, projection]);

  if (!visible) return null;

  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      {markers}
    </group>
  );
}

export default PoliticalLayer;
