import { useState, useEffect, useMemo, useContext } from 'react';
import { Html } from '@react-three/drei';
import { MapContext } from './MapContext';

/**
 * ZambiaLens 3D — Energy & Power Infrastructure Layer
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

const ENERGY_COLORS: Record<string, string> = {
  hydroelectric: '#1e88e5',
  coal: '#424242',
  thermal: '#f57c00',
  solar: '#ffd54f',
};

function EnergyLayer({ visible = true }: { visible?: boolean }) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    fetch('/energy.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('⚡ Energy facilities loaded:', data.features?.length, 'facilities');
        setGeoJson(data);
      })
      .catch((error) => console.error('Energy data error:', error));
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
      const color = ENERGY_COLORS[feature.properties.type] || '#ffd54f';
      const size = feature.properties.size === 'major' ? 0.08 : 0.05;

      result.push(
        <group key={`energy-${index}`} position={[x, y, 0.52]}>
          {/* Lightning bolt / power symbol */}
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[size, size * 1.5, 0.02]} />
            <meshBasicMaterial color={color} transparent opacity={0.9} />
          </mesh>
          <mesh position={[size * 0.3, -0.02, 0]}>
            <boxGeometry args={[size * 0.4, size * 0.8, 0.02]} />
            <meshBasicMaterial color={color} transparent opacity={0.9} />
          </mesh>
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
                padding: '4px 8px',
                fontSize: '8px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              ⚡ {feature.properties.name}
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

export default EnergyLayer;
