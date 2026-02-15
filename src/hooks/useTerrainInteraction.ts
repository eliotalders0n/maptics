import { useCallback, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { StatItem } from '@/3d/utils/layerStatsMapper';

interface TerrainInteractionCallbacks {
  onStatHover?: (stat: StatItem | null) => void;
  onStatClick?: (stat: StatItem) => void;
}

/**
 * Hook for handling interactions with 3D text on terrain
 * Provides raycasting for hover detection and click handling
 *
 * @param callbacks - Callbacks for interaction events
 * @returns Interaction handlers
 */
export function useTerrainInteraction(callbacks: TerrainInteractionCallbacks) {
  const { camera, scene, raycaster, pointer } = useThree();
  const hoveredStatRef = useRef<StatItem | null>(null);

  /**
   * Handle pointer move for hover detection
   */
  const handlePointerMove = useCallback(
    (event: PointerEvent) => {
      // Update raycaster
      raycaster.setFromCamera(pointer, camera);

      // Raycast against text objects
      // Note: Text components handle their own hover events
      // This is a fallback for custom raycasting if needed
    },
    [camera, pointer, raycaster]
  );

  /**
   * Handle stat hover
   */
  const handleStatHover = useCallback(
    (stat: StatItem | null) => {
      if (hoveredStatRef.current !== stat) {
        hoveredStatRef.current = stat;
        if (callbacks.onStatHover) {
          callbacks.onStatHover(stat);
        }
      }
    },
    [callbacks]
  );

  /**
   * Handle stat click
   */
  const handleStatClick = useCallback(
    (stat: StatItem) => {
      if (callbacks.onStatClick) {
        callbacks.onStatClick(stat);
      }
    },
    [callbacks]
  );

  /**
   * Handle touch events for mobile support
   */
  const handleTouchStart = useCallback(
    (event: TouchEvent) => {
      // Convert touch to pointer coordinates
      if (event.touches.length === 1) {
        const touch = event.touches[0];
        const rect = (event.target as HTMLElement).getBoundingClientRect();
        const x = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -((touch.clientY - rect.top) / rect.height) * 2 + 1;

        // Update pointer for raycasting
        pointer.set(x, y);
        raycaster.setFromCamera(pointer, camera);

        // Touch events are handled by individual Text components
      }
    },
    [camera, pointer, raycaster]
  );

  return {
    handlePointerMove,
    handleStatHover,
    handleStatClick,
    handleTouchStart,
    hoveredStat: hoveredStatRef.current,
  };
}

/**
 * Helper to check if a point is within terrain bounds
 */
export function isWithinTerrainBounds(
  point: THREE.Vector3,
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number }
): boolean {
  return (
    point.x >= bounds.minX &&
    point.x <= bounds.maxX &&
    point.z >= bounds.minZ &&
    point.z <= bounds.maxZ
  );
}

/**
 * Helper to get the closest stat text to a point
 */
export function getClosestStat(
  point: THREE.Vector3,
  stats: Array<{ position: THREE.Vector3; stat: StatItem }>,
  maxDistance: number = 1.0
): StatItem | null {
  let closest: StatItem | null = null;
  let minDistance = maxDistance;

  for (const { position, stat } of stats) {
    const distance = point.distanceTo(position);
    if (distance < minDistance) {
      minDistance = distance;
      closest = stat;
    }
  }

  return closest;
}
