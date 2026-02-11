import { useState, useEffect, useMemo, useContext } from 'react';
import { Html } from '@react-three/drei';
import { MapContext } from './MapContext';

/**
 * ZambiaLens 3D — Protected Areas & Wildlife Layer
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

function ProtectedAreasLayer({ visible = true }: { visible?: boolean }) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    fetch('/protected_areas.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('🦁 Protected areas loaded:', data.features?.length, 'areas');
        setGeoJson(data);
      })
      .catch((error) => console.error('Protected areas data error:', error));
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
      const color = feature.properties.popularity === 'major' ? '#2d5016' : '#4a7c2f';

      result.push(
        <group key={`park-${index}`} position={[x, y, 0.50]}>
          {/* Tree/forest icon representation */}
          <mesh position={[0, 0.03, 0]}>
            <coneGeometry args={[0.05, 0.08, 8]} />
            <meshBasicMaterial color={color} transparent opacity={0.85} />
          </mesh>
          <mesh position={[0, -0.01, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.03, 8]} />
            <meshBasicMaterial color="#5d4e37" transparent opacity={0.85} />
          </mesh>
          <Html
            position={[0, 0.12, 0]}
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
              🌲 {feature.properties.name}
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

export default ProtectedAreasLayer;
