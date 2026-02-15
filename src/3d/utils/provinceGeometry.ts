/**
 * Utility functions for working with province geometry
 */

interface GeoJSONFeature {
  type: string;
  geometry: {
    type: string;
    coordinates: number[][][] | number[][][][];
  };
  properties: Record<string, any>;
}

/**
 * Calculate the centroid of a polygon
 */
export function calculatePolygonCentroid(polygon: number[][]): { lon: number; lat: number } {
  const ring = polygon;
  let totalLon = 0;
  let totalLat = 0;
  let count = 0;

  ring.forEach((coord) => {
    if (coord && coord.length >= 2 && coord[0] !== undefined && coord[1] !== undefined) {
      totalLon += coord[0];
      totalLat += coord[1];
      count++;
    }
  });

  return {
    lon: count > 0 ? totalLon / count : 0,
    lat: count > 0 ? totalLat / count : 0,
  };
}

/**
 * Calculate province centroids from GeoJSON data
 */
export async function calculateProvinceCentroids(
  projection: { center: [number, number]; scale: number }
): Promise<Record<string, { x: number; z: number }>> {
  try {
    const response = await fetch('/provincial_boundaries.geojson');
    const geoJson = await response.json();

    const centroids: Record<string, { x: number; z: number }> = {};
    const { center, scale } = projection;

    geoJson.features.forEach((feature: GeoJSONFeature) => {
      const provinceName =
        feature.properties.NAME_1 ||
        feature.properties.shapeName ||
        feature.properties.name;

      if (!provinceName) return;

      // Handle MultiPolygon or Polygon
      let polygon: number[][] | undefined;

      if (feature.geometry.type === 'MultiPolygon') {
        // For MultiPolygon, use the first (largest) polygon's exterior ring
        const coords = feature.geometry.coordinates as number[][][][];
        polygon = coords[0]?.[0];
      } else if (feature.geometry.type === 'Polygon') {
        // For Polygon, get the exterior ring
        const coords = feature.geometry.coordinates as number[][][];
        polygon = coords[0];
      }

      if (!polygon) return;

      // Calculate centroid
      const centroid = calculatePolygonCentroid(polygon);

      // Transform to 3D coordinates
      // With rotation [-Math.PI/2, 0, 0], local y maps to world z with inverted sign.
      const x = (centroid.lon - center[0]) * scale;
      const z = -(centroid.lat - center[1]) * scale;

      centroids[provinceName] = { x, z };
      console.log(`Province ${provinceName} centroid:`, { x, z });
    });

    return centroids;
  } catch (error) {
    console.error('Failed to calculate province centroids:', error);
    return {};
  }
}
