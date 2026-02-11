import { useState, useEffect, useMemo, useContext } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { MapContext } from './MapContext';
import CityDot from './CityDot';

/**
 * ZambiaLens 3D — Cities & Towns Layer
 *
 * Renders settlements as simple flat dots - ultra minimal design.
 * Uses LOD (Level of Detail) - shows more cities when zoomed in.
 */

interface City {
  name: string;
  fclass: 'city' | 'town';
  population: number | null;
  coordinates: [number, number];
}

interface GeoJSONFeature {
  type: string;
  properties: {
    name: string;
    fclass: string;
    population: number | null;
  };
  geometry: {
    type: string;
    coordinates: number[];
  };
}

interface GeoJSON {
  type: string;
  features: GeoJSONFeature[];
}

function CitiesLayer({ visible = true }: { visible?: boolean }) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const [airports, setAirports] = useState<GeoJSON | null>(null);
  const { projection } = useContext(MapContext);

  useEffect(() => {
    // Load cities
    fetch('/cities.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('✓ Cities loaded:', data.features?.length, 'settlements');
        setGeoJson(data);
      })
      .catch((error) => {
        console.warn('⚠ Cities data not found');
        console.error(error);
      });

    // Load airports
    fetch('/airports.geojson')
      .then((response) => response.json())
      .then((data) => {
        console.log('✓ Airports loaded:', data.features?.length, 'airports');
        setAirports(data);
      })
      .catch((error) => {
        console.warn('⚠ Airports data not found');
        console.error(error);
      });
  }, []);

  const cityMarkers = useMemo(() => {
    if (!geoJson || !projection) return null;

    const markers: JSX.Element[] = [];
    const { center, scale } = projection;

    // Parse and sort cities by population
    const cities: City[] = geoJson.features.map((feature) => ({
      name: feature.properties.name,
      fclass: feature.properties.fclass as 'city' | 'town',
      population: feature.properties.population,
      coordinates: [feature.geometry.coordinates[0], feature.geometry.coordinates[1]],
    }));

    // Sort by population (highest first) for rendering priority
    cities.sort((a, b) => (b.population || 0) - (a.population || 0));

    cities.forEach((city, index) => {
      const [lon, lat] = city.coordinates;
      const x = (lon - center[0]) * scale;
      const y = (lat - center[1]) * scale;

      const population = city.population || 1000;

      // Show labels for cities and larger towns
      const showLabel = city.fclass === 'city' || population > 500;

      markers.push(
        <CityDot
          key={`city-${index}`}
          position={[x, y, 0.45]}
          name={city.name}
          population={population}
          fclass={city.fclass}
          showLabel={showLabel}
        />
      );
    });

    console.log(`📍 Rendered ${markers.length} city markers`);

    return markers;
  }, [geoJson, projection]);

  const airportMarkers = useMemo(() => {
    if (!airports || !projection) return null;

    const markers: JSX.Element[] = [];
    const { center, scale } = projection;

    airports.features.forEach((feature, index) => {
      const [lon, lat] = feature.geometry.coordinates;
      const x = (lon - center[0]) * scale;
      const y = (lat - center[1]) * scale;
      const name = feature.properties.name;

      markers.push(
        <group key={`airport-${index}`} position={[x, y, 0.65]}>
          {/* Runway base (crosshair pattern) */}
          <group>
            {/* Horizontal runway */}
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <boxGeometry args={[0.15, 0.03, 0.01]} />
              <meshStandardMaterial
                color="#546e7a"
                roughness={0.9}
                metalness={0.0}
              />
            </mesh>

            {/* Vertical runway */}
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
              <boxGeometry args={[0.15, 0.03, 0.01]} />
              <meshStandardMaterial
                color="#546e7a"
                roughness={0.9}
                metalness={0.0}
              />
            </mesh>
          </group>

          {/* Airport control tower (center pillar) */}
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.02, 0.025, 0.12, 6]} />
            <meshStandardMaterial
              color="#5dade2"
              roughness={0.9}
              metalness={0.0}
            />
          </mesh>

          {/* Tower top (beacon) */}
          <mesh position={[0, 0.15, 0]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial
              color="#5dade2"
              roughness={0.9}
              metalness={0.0}
            />
          </mesh>

          {/* Subtle base circle */}
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.12, 16]} />
            <meshBasicMaterial
              color="#5dade2"
              transparent
              opacity={0.2}
            />
          </mesh>

          {/* HTML label for airports */}
          <Html
            position={[0, 0.22, 0]}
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
                fontSize: '9px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
              }}
            >
              ✈ {name}
            </div>
          </Html>
        </group>
      );
    });

    console.log(`✈ Rendered ${markers.length} airport markers`);
    return markers;
  }, [airports, projection]);

  if (!visible) return null;

  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      {cityMarkers}
      {airportMarkers}
    </group>
  );
}

export default CitiesLayer;
