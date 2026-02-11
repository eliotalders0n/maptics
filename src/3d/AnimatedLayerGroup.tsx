import { useRef, ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';

/**
 * AnimatedLayerGroup - Provides fade-in animation for 3D layers
 *
 * Features:
 * - Smooth opacity transition on mount
 * - Scale animation for dramatic entrance
 * - Can be wrapped around any 3D layer
 */

interface AnimatedLayerGroupProps {
  children: ReactNode;
  visible?: boolean;
  delay?: number; // Delay in seconds before animation starts
}

function AnimatedLayerGroup({ children, visible = true, delay = 0 }: AnimatedLayerGroupProps) {
  const groupRef = useRef<Group>(null);
  const timeRef = useRef(0);
  const animatedRef = useRef(false);

  useFrame((state, delta) => {
    if (!groupRef.current || !visible) return;

    timeRef.current += delta;

    // Wait for delay period
    if (timeRef.current < delay) return;

    const animationProgress = Math.min((timeRef.current - delay) / 0.8, 1); // 0.8s animation duration

    // Smooth ease-out animation
    const eased = 1 - Math.pow(1 - animationProgress, 3);

    // Animate scale (subtle zoom in)
    const targetScale = 1;
    const startScale = 0.95;
    const scale = startScale + (targetScale - startScale) * eased;
    groupRef.current.scale.setScalar(scale);

    // Traverse and animate opacity of all materials
    groupRef.current.traverse((child: any) => {
      if (child.material) {
        // Store original opacity on first frame
        if (!child.userData.originalOpacity && child.material.opacity !== undefined) {
          child.userData.originalOpacity = child.material.opacity;
        }

        // Animate to original opacity
        const targetOpacity = child.userData.originalOpacity || 1;
        if (child.material.transparent !== false) {
          child.material.transparent = true;
          child.material.opacity = targetOpacity * eased;
          child.material.needsUpdate = true;
        }
      }
    });

    if (animationProgress >= 1) {
      animatedRef.current = true;
    }
  });

  if (!visible) return null;

  return <group ref={groupRef}>{children}</group>;
}

export default AnimatedLayerGroup;
