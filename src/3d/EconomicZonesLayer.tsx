import { useState, useEffect, useMemo, useContext } from 'react';
import { Html } from '@react-three/drei';
import { MapContext } from './MapContext';

/**
 * ZambiaLens 3D — Economic Zones & Industrial Areas Layer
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

const ZONE_COLORS: Record<string, string> = {
  mfez: '#5e35b1',
  industrial_park: '#3949ab',
  technology_park: '#00897b',
  free_trade_zone: '#43a047',
  industrial_area: '#6d4c41',
};

function EconomicZonesLayer({ visible = true }: { visible?: boolean }) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    fetch('/economic_zones.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('🏭 Economic zones loaded:', data.features?.length, 'zones');
        setGeoJson(data);
      })
      .catch((error) => console.error('Economic zones data error:', error));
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
      const color = ZONE_COLORS[feature.properties.type] || '#5e35b1';

      result.push(
        <group key={`economic-${index}`} position={[x, y, 0.52]}>
          {/* Factory/industrial building representation */}
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.08, 0.06, 0.02]} />
            <meshBasicMaterial color={color} transparent opacity={0.85} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.04, 6]} />
            <meshBasicMaterial color={color} transparent opacity={0.85} />
          </mesh>
          <Html
            position={[0, 0.10, 0]}
            center
            distanceFactor={5}
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          >
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.98)',
                border: `2px solid ${color}`,
                borderRadius: '6px',
                padding: '4px 8px',
                fontSize: '8px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              🏭 {feature.properties.name}
            </div>
          </Html>
        </group>
      );
    });

    return result;
  }, [geoJson, projection]);

  if (!visible) return null;

  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      {markers}
    </group>
  );
}

export default EconomicZonesLayer;
