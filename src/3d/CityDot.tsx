import { useState, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Interactive city dot with hover effects
 * Features smooth animations and detailed tooltips
 */

interface CityDotProps {
  position: [number, number, number];
  name: string;
  population: number;
  fclass: 'city' | 'town';
  showLabel: boolean;
}

function CityDot({ position, name, population, fclass, showLabel }: CityDotProps) {
  const [isHovered, setIsHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  // Animate scale on hover
  useFrame(() => {
    if (!meshRef.current || !ringRef.current) return;

    const targetScale = isHovered ? 1.4 : 1;
    const currentScale = meshRef.current.scale.x;
    meshRef.current.scale.setScalar(currentScale + (targetScale - currentScale) * 0.15);
    ringRef.current.scale.setScalar(currentScale + (targetScale - currentScale) * 0.15);
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    setIsHovered(true);
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'auto';
    setIsHovered(false);
  };

  // Size based on population
  let dotRadius: number;
  let dotColor: string;

  if (population > 500000) {
    // Major cities
    dotRadius = 0.08;
    dotColor = '#ff9b71'; // Soft orange
  } else if (population > 200000) {
    dotRadius = 0.06;
    dotColor = '#7fb069'; // Soft green
  } else if (population > 100000) {
    dotRadius = 0.05;
    dotColor = '#6c9bcf'; // Soft blue
  } else if (population > 50000) {
    dotRadius = 0.04;
    dotColor = '#b5bfc6'; // Soft gray-blue
  } else {
    dotRadius = 0.03;
    dotColor = '#e4ebf1'; // Very light blue-gray
  }

  const formatPopulation = (pop: number) => {
    if (pop >= 1000000) return `${(pop / 1000000).toFixed(1)}M`;
    if (pop >= 1000) return `${(pop / 1000).toFixed(0)}K`;
    return pop.toString();
  };

  return (
    <group position={position}>
      {/* Interactive flat circle */}
      <mesh
        ref={meshRef}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <circleGeometry args={[dotRadius, 32]} />
        <meshBasicMaterial
          color={dotColor}
          transparent
          opacity={isHovered ? 1 : 0.9}
        />
      </mesh>

      {/* Animated shadow ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <ringGeometry args={[dotRadius, dotRadius * 1.2, 32]} />
        <meshBasicMaterial
          color="#161b1d"
          transparent
          opacity={isHovered ? 0.2 : 0.1}
        />
      </mesh>

      {/* Minimal label (always visible for cities) */}
      {showLabel && !isHovered && (
        <Html
          position={[0, 0, dotRadius + 0.1]}
          center
          distanceFactor={5}
          style={{
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          <div
            style={{
              color: '#6e7f8d',
              fontSize: fclass === 'city' ? '11px' : '9px',
              fontWeight: fclass === 'city' ? '600' : '500',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif',
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
            }}
          >
            {name}
          </div>
        </Html>
      )}

      {/* Enhanced tooltip on hover */}
      {isHovered && (
        <Html
          position={[0, 0, dotRadius + 0.15]}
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
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(0, 0, 0, 0.08)',
              borderRadius: '12px',
              padding: '10px 14px',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
              minWidth: '120px',
              animation: 'fadeIn 0.2s ease-out',
            }}
          >
            <div
              style={{
                color: '#1a202c',
                fontSize: '13px',
                fontWeight: '700',
                marginBottom: '4px',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif',
                letterSpacing: '-0.01em',
              }}
            >
              {name}
            </div>
            <div
              style={{
                color: '#718096',
                fontSize: '11px',
                fontWeight: '600',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif',
              }}
            >
              Pop: {formatPopulation(population)}
            </div>
            <div
              style={{
                color: '#a0aec0',
                fontSize: '9px',
                fontWeight: '600',
                marginTop: '4px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif',
              }}
            >
              {fclass}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

export default CityDot;
