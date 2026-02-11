import { useState, useEffect, useMemo, useContext } from 'react';
import { MapContext } from './MapContext';
import CityDot from './CityDot';

/**
 * ZambiaLens 3D — Cities & Towns Layer
 *
 * Renders settlements as simple flat dots - ultra minimal design.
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

    // Sort by population (highest first)
    cities.sort((a, b) => (b.population || 0) - (a.population || 0));

    cities.forEach((city, index) => {
      const [lon, lat] = city.coordinates;
      const x = (lon - center[0]) * scale;
      const y = (lat - center[1]) * scale;

      const population = city.population || 1000;

      // Show labels for major cities only
      const showLabel = city.fclass === 'city' || population > 100000;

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

      // Simple small blue dot for airports - ultra minimal
      markers.push(
        <group key={`airport-${index}`} position={[x, y, 0.45]}>
          {/* Simple flat circle */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.04, 32]} />
            <meshBasicMaterial
              color="#6c9bcf"
              transparent
              opacity={0.6}
            />
          </mesh>

          {/* Subtle shadow ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
            <ringGeometry args={[0.04, 0.05, 32]} />
            <meshBasicMaterial
              color="#161b1d"
              transparent
              opacity={0.08}
            />
          </mesh>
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
