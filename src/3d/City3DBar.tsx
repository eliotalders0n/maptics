import { Html } from '@react-three/drei';
import * as THREE from 'three';

/**
 * 3D Bar visualization for a city
 * Height represents population, with segmented colors for different data tiers
 */

interface City3DBarProps {
  position: [number, number, number];
  name: string;
  population: number;
  fclass: 'city' | 'town';
  showLabel: boolean;
}

function City3DBar({ position, name, population, fclass, showLabel }: City3DBarProps) {
  // Calculate bar height based on population (logarithmic scale for better visualization)
  const minHeight = 0.1;
  const maxHeight = 0.8;
  const normalizedPop = Math.log10(Math.max(population, 1000)) / Math.log10(2000000); // Max ~2M (Lusaka)
  const barHeight = minHeight + (maxHeight - minHeight) * Math.min(normalizedPop, 1);

  // Bar radius based on city importance
  const barRadius = fclass === 'city' ? 0.06 : 0.04;

  // Flat minimal colors (modern editorial style - inspired by reference images)
  let barColor: string;

  if (population > 500000) {
    // Major city (>500k) - Coral red (flat)
    barColor = '#ff6b6b';
  } else if (population > 200000) {
    // Large city (200k-500k) - Peach
    barColor = '#ffa07a';
  } else if (population > 100000) {
    // Medium city (100k-200k) - Golden
    barColor = '#ffd93d';
  } else if (population > 50000) {
    // Small city (50k-100k) - Mint green
    barColor = '#6bcf7f';
  } else if (population > 20000) {
    // Town (20k-50k) - Sky blue
    barColor = '#6c9bcf';
  } else {
    // Small town (<20k) - Lavender
    barColor = '#a29bfe';
  }

  // Create segmented bar for visual interest (3 segments)
  const segments = 3;
  const segmentHeight = barHeight / segments;
  const segmentGap = 0.02;

  return (
    <group position={position}>
      {/* Segmented bar chart - flat minimal style */}
      {Array.from({ length: segments }).map((_, i) => {
        const segmentY = (i * segmentHeight) + (i * segmentGap) + segmentHeight / 2;

        return (
          <mesh key={i} position={[0, segmentY, 0]}>
            <cylinderGeometry args={[barRadius, barRadius, segmentHeight, 8]} />
            <meshStandardMaterial
              color={barColor}
              roughness={0.9}
              metalness={0.0}
            />
          </mesh>
        );
      })}

      {/* Subtle base circle - minimal */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[barRadius * 1.2, 16]} />
        <meshBasicMaterial
          color={barColor}
          transparent
          opacity={0.2}
        />
      </mesh>

      {/* Flat top cap */}
      <mesh position={[0, barHeight, 0]}>
        <sphereGeometry args={[barRadius * 0.7, 12, 12]} />
        <meshStandardMaterial
          color={barColor}
          roughness={0.9}
          metalness={0.0}
        />
      </mesh>

      {/* Label */}
      {showLabel && (
        <Html
          position={[0, barHeight + 0.15, 0]}
          center
          distanceFactor={5}
          style={{
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(0, 0, 0, 0.08)',
              borderRadius: '4px',
              padding: '3px 8px',
              color: '#2c3e50',
              fontSize: fclass === 'city' ? '11px' : '9px',
              fontWeight: fclass === 'city' ? '600' : '500',
              whiteSpace: 'nowrap',
              textAlign: 'center',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            }}
          >
            <div>{name}</div>
            {population > 50000 && (
              <div
                style={{
                  fontSize: '8px',
                  opacity: 0.6,
                  marginTop: '2px',
                  color: '#7f8c8d',
                  fontWeight: '400',
                }}
              >
                {(population / 1000).toFixed(0)}k
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

export default City3DBar;
