import { useState, useEffect, useMemo, useContext } from 'react';
import { Html } from '@react-three/drei';
import { MapContext } from './MapContext';

/**
 * ZambiaLens 3D — Electoral Data Layer
 *
 * Visualizes voter bias (party affiliation) and apathy (turnout rates).
 * - Color: Party dominance (UPND orange, PF blue)
 * - Opacity: Voter turnout (high turnout = opaque, low = transparent = apathy)
 * - Pattern: Stronghold vs swing constituencies
 */

interface GeoJSONFeature {
  type: string;
  properties: {
    name: string;
    constituency: string;
    province: string;
    registered_voters: number;
    voter_turnout: number;
    dominant_party: string;
    vote_share: number;
    margin_of_victory: number;
    pattern: 'stronghold' | 'leaning' | 'swing';
    apathy_level: 'low' | 'moderate' | 'high';
  };
  geometry: { type: string; coordinates: number[] };
}

interface GeoJSON {
  type: string;
  features: GeoJSONFeature[];
}

const PARTY_COLORS: Record<string, string> = {
  UPND: '#ff8c42',    // Orange - United Party for National Development
  PF: '#1e3a8a',      // Blue - Patriotic Front
  Independent: '#6b7280', // Gray
};

function ElectoralLayer({ visible = true }: { visible?: boolean }) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    fetch('/electoral.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('🗳️  Electoral data loaded:', data.features?.length, 'constituencies');
        setGeoJson(data);
      })
      .catch((error) => console.error('Electoral data error:', error));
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

      const props = feature.properties;
      const color = PARTY_COLORS[props.dominant_party] || PARTY_COLORS.Independent;

      // Map turnout to opacity (40-90% turnout → 0.4-1.0 opacity)
      // Low turnout = more transparent = shows apathy
      const turnoutOpacity = Math.max(0.3, Math.min(1.0, props.voter_turnout / 100));

      // Size based on pattern: stronghold larger, swing smaller
      let size = 0.08;
      if (props.pattern === 'stronghold') size = 0.10;
      if (props.pattern === 'leaning') size = 0.08;
      if (props.pattern === 'swing') size = 0.06;

      // Ring indicator for swing constituencies
      const isSwing = props.pattern === 'swing';

      result.push(
        <group key={`electoral-${index}`} position={[x, y, 0.60]}>
          {/* Main voting marker - circle */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[size, size, 0.03, 32]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={turnoutOpacity}
            />
          </mesh>

          {/* Inner core showing vote share strength */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
            <cylinderGeometry args={[size * (props.vote_share / 100), size * (props.vote_share / 100), 0.03, 32]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={Math.min(1.0, turnoutOpacity + 0.2)}
            />
          </mesh>

          {/* Swing indicator ring */}
          {isSwing && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
              <ringGeometry args={[size * 1.1, size * 1.3, 32]} />
              <meshBasicMaterial
                color="#fbbf24"
                transparent
                opacity={0.7}
              />
            </mesh>
          )}

          {/* Apathy indicator - shadow for low turnout */}
          {props.apathy_level === 'high' && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
              <ringGeometry args={[size, size * 1.5, 32]} />
              <meshBasicMaterial
                color="#dc2626"
                transparent
                opacity={0.3}
              />
            </mesh>
          )}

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
                padding: '5px 10px',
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
                marginBottom: '3px',
                color: color
              }}>
                {props.name}
              </div>
              <div style={{
                fontSize: '8px',
                opacity: 0.8,
                marginBottom: '2px'
              }}>
                {props.dominant_party} {props.vote_share.toFixed(1)}%
              </div>
              <div style={{
                fontSize: '7px',
                opacity: 0.7,
                display: 'flex',
                gap: '8px',
                justifyContent: 'center'
              }}>
                <span style={{
                  color: turnoutOpacity > 0.7 ? '#16a34a' : '#dc2626',
                  fontWeight: '700'
                }}>
                  ↗ {props.voter_turnout.toFixed(1)}%
                </span>
                <span style={{
                  background: isSwing ? '#fef3c7' : 'transparent',
                  padding: '0 4px',
                  borderRadius: '3px',
                  textTransform: 'uppercase',
                  fontWeight: '700',
                  fontSize: '6px'
                }}>
                  {props.pattern}
                </span>
              </div>
            </div>
          </Html>
        </group>
      );
    });

    console.log(`🗳️  Rendered ${result.length} electoral markers`);
    return result;
  }, [geoJson, projection]);

  if (!visible) return null;

  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      {markers}
    </group>
  );
}

export default ElectoralLayer;
