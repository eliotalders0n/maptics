import { useState } from 'react';
import { Html, HtmlProps } from '@react-three/drei';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AdaptiveHtmlProps extends Omit<HtmlProps, 'distanceFactor'> {
  position: [number, number, number];
  minDistanceFactor?: number;
  maxDistanceFactor?: number;
  hideDistance?: number;
  children: React.ReactNode;
}

/**
 * HTML overlay that automatically scales based on camera distance
 * Prevents label overlap by adjusting size dynamically
 */
export function AdaptiveHtml({
  position,
  minDistanceFactor = 2,
  maxDistanceFactor = 12,
  hideDistance = 30,
  children,
  ...props
}: AdaptiveHtmlProps) {
  const [cameraDistance, setCameraDistance] = useState(10);
  const { camera } = useThree();

  // Track camera distance
  useFrame(() => {
    const labelPosition = new THREE.Vector3(...position);
    const distance = camera.position.distanceTo(labelPosition);
    setCameraDistance(distance);
  });

  // Hide labels when too far to prevent clutter
  if (cameraDistance > hideDistance) {
    return null;
  }

  // Calculate adaptive distance factor: scale labels based on zoom level
  const adaptiveDistanceFactor = Math.max(
    minDistanceFactor,
    Math.min(maxDistanceFactor, cameraDistance * 0.5)
  );

  return (
    <Html
      position={position}
      distanceFactor={adaptiveDistanceFactor}
      {...props}
    >
      {children}
    </Html>
  );
}
