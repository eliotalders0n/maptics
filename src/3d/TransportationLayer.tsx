import { useState, useEffect, useMemo, useContext } from 'react';
import { Html } from '@react-three/drei';
import { MapContext } from './MapContext';

/**
 * ZambiaLens 3D — Transportation Infrastructure Layer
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

const TYPE_COLORS: Record<string, string> = {
  railway_station: '#795548',
  border_crossing: '#e53935',
  bridge: '#607d8b',
};

function TransportationLayer({ visible = true }: { visible?: boolean }) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    fetch('/transportation.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('🚂 Transportation loaded:', data.features?.length, 'sites');
        setGeoJson(data);
      })
      .catch((error) => console.error('Transportation data error:', error));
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
      const color = TYPE_COLORS[feature.properties.type] || '#795548';

      let icon = '🚂';
      if (feature.properties.type === 'border_crossing') icon = '🚧';
      if (feature.properties.type === 'bridge') icon = '🌉';

      result.push(
        <group key={`transport-${index}`} position={[x, y, 0.52]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <boxGeometry args={[0.06, 0.06, 0.02]} />
            <meshBasicMaterial color={color} transparent opacity={0.9} />
          </mesh>
          <Html
            position={[0, 0, 0.1]}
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
              {icon} {feature.properties.name}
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

export default TransportationLayer;
