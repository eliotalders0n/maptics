import { useState, useEffect, useMemo, useContext } from 'react';
import * as THREE from 'three';
import { MapContext } from './MapContext';

/**
 * ZambiaLens 3D — Electoral Region Layer
 *
 * Province-sized overlays derived from constituency electoral points:
 * - Fill color: dominant party in the province
 * - Fill opacity: turnout (lower opacity = higher apathy)
 */

interface ElectoralFeature {
  type: string;
  properties: {
    province: string;
    registered_voters: number;
    voter_turnout: number;
    dominant_party: string;
    vote_share: number;
  };
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
}

interface ElectoralGeoJSON {
  type: string;
  features: ElectoralFeature[];
}

interface ProvinceBoundaryFeature {
  type: string;
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: number[][][] | number[][][][];
  };
  properties: Record<string, any>;
}

interface ProvinceBoundaryGeoJSON {
  type: string;
  features: ProvinceBoundaryFeature[];
}

interface ProvinceElectoralSummary {
  dominantParty: string;
  turnout: number;
}

const PARTY_COLORS: Record<string, string> = {
  UPND: '#a89080',
  PF: '#8b9aaa',
  Independent: '#8a8a8a',
};

const APATHY_BORDER_COLORS = {
  low: '#666666',
  moderate: '#707070',
  high: '#787878',
} as const;

function getApathyBand(turnout: number): keyof typeof APATHY_BORDER_COLORS {
  if (turnout >= 70) return 'low';
  if (turnout >= 60) return 'moderate';
  return 'high';
}

function turnoutToOpacity(turnout: number): number {
  const normalizedTurnout = THREE.MathUtils.clamp(turnout / 100, 0, 1);
  return 0.05 + normalizedTurnout * 0.12;
}

function ElectoralLayer({ visible = true }: { visible?: boolean }) {
  const [electoralGeoJson, setElectoralGeoJson] = useState<ElectoralGeoJSON | null>(null);
  const [provinceGeoJson, setProvinceGeoJson] = useState<ProvinceBoundaryGeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    fetch('/electoral.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('🗳️ Electoral points loaded:', data.features?.length, 'constituencies');
        setElectoralGeoJson(data);
      })
      .catch((error) => console.error('Electoral data error:', error));

    fetch('/provincial_boundaries.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('🗺️ Province boundaries loaded:', data.features?.length, 'regions');
        setProvinceGeoJson(data);
      })
      .catch((error) => console.error('Province boundary error:', error));
  }, []);

  const provinceSummary = useMemo(() => {
    if (!electoralGeoJson) return new Map<string, ProvinceElectoralSummary>();

    const buckets = new Map<
      string,
      {
        totalWeight: number;
        weightedTurnout: number;
        partySupport: Record<string, number>;
      }
    >();

    electoralGeoJson.features.forEach((feature) => {
      const props = feature.properties;
      if (!props.province) return;

      const weight = props.registered_voters > 0 ? props.registered_voters : 1;
      const current = buckets.get(props.province) ?? {
        totalWeight: 0,
        weightedTurnout: 0,
        partySupport: {},
      };

      current.totalWeight += weight;
      current.weightedTurnout += props.voter_turnout * weight;
      current.partySupport[props.dominant_party] =
        (current.partySupport[props.dominant_party] ?? 0) + Math.max(props.vote_share, 0) * weight;

      buckets.set(props.province, current);
    });

    const summary = new Map<string, ProvinceElectoralSummary>();

    buckets.forEach((bucket, provinceName) => {
      const turnout = bucket.totalWeight > 0 ? bucket.weightedTurnout / bucket.totalWeight : 0;

      let dominantParty = 'Independent';
      let maxSupport = -Infinity;
      Object.entries(bucket.partySupport).forEach(([party, support]) => {
        if (support > maxSupport) {
          maxSupport = support;
          dominantParty = party;
        }
      });

      summary.set(provinceName, {
        dominantParty,
        turnout,
      });
    });

    return summary;
  }, [electoralGeoJson]);

  const regionMeshes = useMemo(() => {
    if (!provinceGeoJson || !projection) return null;

    const { center, scale } = projection;
    const fills: JSX.Element[] = [];
    const borders: JSX.Element[] = [];

    const pushPolygon = (ring: number[][], key: string, fillColor: string, fillOpacity: number, borderColor: string) => {
      if (!ring || ring.length < 3) return;

      const shape = new THREE.Shape();
      const borderPoints: THREE.Vector3[] = [];

      ring.forEach(([lon, lat], index) => {
        const x = (lon - center[0]) * scale;
        const y = (lat - center[1]) * scale;

        if (index === 0) {
          shape.moveTo(x, y);
        } else {
          shape.lineTo(x, y);
        }

        borderPoints.push(new THREE.Vector3(x, y, 0));
      });

      const shapeGeometry = new THREE.ShapeGeometry(shape);
      fills.push(
        <mesh key={`${key}-fill`} geometry={shapeGeometry}>
          <meshStandardMaterial
            color={fillColor}
            transparent
            opacity={fillOpacity}
            roughness={0.9}
            metalness={0.0}
            side={THREE.DoubleSide}
          />
        </mesh>
      );

      if (borderPoints.length > 2) {
        const borderGeometry = new THREE.BufferGeometry().setFromPoints(borderPoints);
        borders.push(
          <line key={`${key}-border`} geometry={borderGeometry}>
            <lineBasicMaterial color={borderColor} transparent opacity={0.9} />
          </line>
        );
      }
    };

    provinceGeoJson.features.forEach((feature, featureIndex) => {
      const provinceName =
        feature.properties.NAME_1 ||
        feature.properties.shapeName ||
        feature.properties.name ||
        `Province ${featureIndex}`;

      const electoral = provinceSummary.get(provinceName);
      const dominantParty = electoral?.dominantParty ?? 'Independent';
      const turnout = electoral?.turnout ?? 0;
      const apathyBand = getApathyBand(turnout);

      const fillColor = PARTY_COLORS[dominantParty] || PARTY_COLORS.Independent;
      const fillOpacity = turnoutToOpacity(turnout);
      const borderColor = APATHY_BORDER_COLORS[apathyBand];

      if (feature.geometry.type === 'Polygon') {
        const polygon = feature.geometry.coordinates as number[][][];
        pushPolygon(polygon[0], `province-${featureIndex}`, fillColor, fillOpacity, borderColor);
      } else if (feature.geometry.type === 'MultiPolygon') {
        const polygons = feature.geometry.coordinates as number[][][][];
        polygons.forEach((polygon, polygonIndex) => {
          pushPolygon(
            polygon[0],
            `province-${featureIndex}-${polygonIndex}`,
            fillColor,
            fillOpacity,
            borderColor
          );
        });
      }
    });

    console.log(`🗳️ Rendered ${fills.length} electoral regions`);
    return { fills, borders };
  }, [projection, provinceGeoJson, provinceSummary]);

  if (!visible || !regionMeshes) return null;

  return (
    <>
      <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.395, 0]}>
        {regionMeshes.borders}
      </group>
    </>
  );
}

export default ElectoralLayer;
