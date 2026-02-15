import React, { useState, useEffect, useMemo, useContext, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { MapContext } from './MapContext';
import { getProvinceData } from './provinceData';

/**
 * ZambiaLens 3D — Provincial Border Overlay (Interactive)
 *
 * Renders provincial boundaries as interactive 3D meshes.
 * Features:
 * - Click to select province and view details
 * - Hover effects with smooth animations
 * - Color-coded provinces with transparency
 */

interface GeoJSONFeature {
  type: string;
  geometry: {
    type: string;
    coordinates: number[][][] | number[][][][];
  };
  properties: Record<string, any>;
}

interface GeoJSON {
  type: string;
  features: GeoJSONFeature[];
}

interface ProvincialBordersProps {
  onProvinceSelect?: (provinceName: string | null) => void;
}

function ProvincialBorders({ onProvinceSelect }: ProvincialBordersProps) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const [hoveredProvince, setHoveredProvince] = useState<string | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    fetch('/provincial_boundaries.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('✓ Provincial boundaries loaded:', data.features?.length, 'provinces');
        setGeoJson(data);
      })
      .catch((error) => {
        console.warn('⚠ Provincial boundaries not found');
        console.error(error);
      });
  }, []);

  const handleProvinceClick = (provinceName: string) => {
    const newSelection = selectedProvince === provinceName ? null : provinceName;
    console.log('Province clicked:', provinceName, '→ Selection:', newSelection);
    setSelectedProvince(newSelection);
    onProvinceSelect?.(newSelection);
  };

  const provinceMeshes = useMemo(() => {
    if (!geoJson || !projection) return null;

    const meshes: JSX.Element[] = [];
    const borderLines: JSX.Element[] = [];
    const { center, scale } = projection;

    geoJson.features.forEach((feature, featureIndex) => {
      const provinceName = feature.properties.NAME_1 || feature.properties.shapeName || feature.properties.name || `Province ${featureIndex}`;
      const provinceData = getProvinceData(provinceName);

      const createProvinceMesh = (polygon: number[][][], key: string) => {
        const ring = polygon[0]; // Exterior ring

        // Create 2D shape for the province
        const shape = new THREE.Shape();
        ring.forEach(([lon, lat], i) => {
          const x = (lon - center[0]) * scale;
          const y = (lat - center[1]) * scale;
          if (i === 0) {
            shape.moveTo(x, y);
          } else {
            shape.lineTo(x, y);
          }
        });

        // Create border line
        const points = ring.map(([lon, lat]) => {
          const x = (lon - center[0]) * scale;
          const y = (lat - center[1]) * scale;
          return new THREE.Vector3(x, y, 0);
        });

        if (points.length >= 2) {
          const curve = new THREE.CatmullRomCurve3(points);
          const tubeGeometry = new THREE.TubeGeometry(
            curve,
            Math.max(points.length * 2, 30),
            0.015,
            6,
            false
          );

          borderLines.push(
            <mesh key={`${key}-border`} geometry={tubeGeometry}>
              <meshStandardMaterial
                color="#6b7f8f"
                roughness={1.0}
                metalness={0.0}
                transparent
                opacity={0.3}
                emissive={0x000000}
              />
            </mesh>
          );
        }

        return (
          <AnimatedProvinceMesh
            key={key}
            shape={shape}
            provinceName={provinceName}
            provinceData={provinceData}
            isHovered={hoveredProvince === provinceName}
            isSelected={selectedProvince === provinceName}
            onHover={setHoveredProvince}
            onClick={handleProvinceClick}
          />
        );
      };

      if (feature.geometry.type === 'Polygon') {
        const coords = feature.geometry.coordinates as number[][][];
        const mesh = createProvinceMesh(coords, `province-${featureIndex}`);
        if (mesh) meshes.push(mesh);
      } else if (feature.geometry.type === 'MultiPolygon') {
        const coords = feature.geometry.coordinates as number[][][][];
        coords.forEach((polygon, polyIndex) => {
          const mesh = createProvinceMesh(polygon, `province-${featureIndex}-${polyIndex}`);
          if (mesh) meshes.push(mesh);
        });
      }
    });

    return { meshes, borderLines };
  }, [geoJson, projection, hoveredProvince, selectedProvince]);

  if (!provinceMeshes) return null;

  return (
    <>
      {/* Province fill meshes - positioned slightly below borders */}
      <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
        {provinceMeshes.meshes}
      </group>

      {/* Border lines - positioned above fills */}
      <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.4, 0]}>
        {provinceMeshes.borderLines}
      </group>
    </>
  );
}

// Animated province mesh component with hover and selection effects
interface AnimatedProvinceMeshProps {
  shape: THREE.Shape;
  provinceName: string;
  provinceData: any;
  isHovered: boolean;
  isSelected: boolean;
  onHover: (name: string | null) => void;
  onClick: (name: string) => void;
}

function AnimatedProvinceMesh({
  shape,
  provinceName,
  provinceData,
  isHovered,
  isSelected,
  onHover,
  onClick,
}: AnimatedProvinceMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  // Animate color and elevation on hover/select
  useFrame(() => {
    if (!meshRef.current || !materialRef.current) return;

    // Target elevation
    const targetZ = isSelected ? 0.3 : isHovered ? 0.15 : 0;
    meshRef.current.position.z += (targetZ - meshRef.current.position.z) * 0.15;

    // Target opacity - invisible by default, shows only on hover/select
    const targetOpacity = isSelected ? 0.3 : isHovered ? 0.2 : 0;
    const currentOpacity = materialRef.current.opacity;
    materialRef.current.opacity += (targetOpacity - currentOpacity) * 0.1;
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHover(provinceName);
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'auto';
    onHover(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onClick(provinceName);
  };

  const geometry = useMemo(() => new THREE.ShapeGeometry(shape), [shape]);

  // Use province-specific color if available, otherwise use default muted gray
  const baseColor = provinceData?.color || '#b0b0b0';

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <meshStandardMaterial
        ref={materialRef}
        color={baseColor}
        transparent
        opacity={0.08}
        roughness={1.0}
        metalness={0.0}
        emissive={0x000000}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default ProvincialBorders;
