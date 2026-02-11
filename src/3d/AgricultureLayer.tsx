import { useState, useEffect, useMemo, useContext } from 'react';
import { Html } from '@react-three/drei';
import { MapContext } from './MapContext';

/**
 * ZambiaLens 3D — Agriculture & Land Use Layer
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

const SECTOR_COLORS: Record<string, string> = {
  livestock: '#8b7355',
  sugar: '#d4a574',
  grains: '#e8d896',
  cotton: '#f5f5dc',
  tobacco: '#a0826d',
  dairy: '#f0e68c',
  mixed_farming: '#9acd32',
  commercial_farming: '#6b8e23',
};

function AgricultureLayer({ visible = true }: { visible?: boolean }) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    fetch('/agriculture.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('🌾 Agriculture loaded:', data.features?.length, 'sites');
        setGeoJson(data);
      })
      .catch((error) => console.error('Agriculture data error:', error));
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
      const color = SECTOR_COLORS[feature.properties.sector] || '#9acd32';

      result.push(
        <group key={`agri-${index}`} position={[x, y, 0.50]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.02, 4]} />
            <meshBasicMaterial color={color} transparent opacity={0.85} />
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
              {feature.properties.name}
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

export default AgricultureLayer;
