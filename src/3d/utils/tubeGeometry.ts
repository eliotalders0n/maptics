import * as THREE from 'three';

/**
 * Create a tube geometry from a line (array of Vector3 points)
 * This replaces thin WebGL lines with actual 3D tubes that are visible
 */
export function createTubeFromPoints(
  points: THREE.Vector3[],
  radius: number = 0.02
): THREE.BufferGeometry {
  if (points.length < 2) {
    return new THREE.BufferGeometry();
  }

  // Create a curve from the points
  const curve = new THREE.CatmullRomCurve3(points);

  // Create tube geometry along the curve
  const tubeGeometry = new THREE.TubeGeometry(
    curve,
    points.length * 2, // tubular segments
    radius,
    8, // radial segments
    false // closed
  );

  return tubeGeometry;
}
