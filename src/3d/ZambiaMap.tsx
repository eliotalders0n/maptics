import { useState, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { TextureLoader } from 'three';
import * as THREE from 'three';
import { MapProjection } from './MapContext';
import ProvincialBorders from './ProvincialBorders';
import { createFlatTerrainMaterial } from './shaders/flatTerrainMaterial';

/**
 * ZambiaLens 3D — Main Terrain Component
 *
 * Renders the 3D base map of Zambia with integrated water rendering.
 * Water (rivers, lakes) is drawn directly onto the terrain surface.
 */

interface GeoJSONFeature {
  type: string;
  geometry: {
    type: string;
    coordinates: number[][] | number[][][] | number[][][][];
  };
  properties: Record<string, any>;
}

interface GeoJSON {
  type: string;
  features: GeoJSONFeature[];
}

/**
 * Calculate bounding box from GeoJSON coordinates
 */
function calculateBounds(geoJson: GeoJSON): [number, number, number, number] {
  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;

  const processCoords = (coords: number[][]) => {
    coords.forEach((coord) => {
      const lon = coord[0] ?? 0;
      const lat = coord[1] ?? 0;
      minLon = Math.min(minLon, lon);
      minLat = Math.min(minLat, lat);
      maxLon = Math.max(maxLon, lon);
      maxLat = Math.max(maxLat, lat);
    });
  };

  geoJson.features.forEach((feature) => {
    if (feature.geometry.type === 'Polygon') {
      const coords = feature.geometry.coordinates as number[][][];
      coords.forEach((ring) => processCoords(ring));
    } else if (feature.geometry.type === 'MultiPolygon') {
      const coords = feature.geometry.coordinates as number[][][][];
      coords.forEach((polygon) => polygon.forEach((ring) => processCoords(ring)));
    }
  });

  return [minLon, minLat, maxLon, maxLat];
}

/**
 * Create a boundary mask texture from GeoJSON polygon
 */
function createBoundaryMask(
  geoJson: GeoJSON,
  bounds: [number, number, number, number],
  resolution = 512
): THREE.Texture {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, resolution, resolution);
  ctx.fillStyle = 'white';

  const lonToX = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * resolution;
  const latToY = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * resolution;

  geoJson.features.forEach((feature) => {
    const drawPolygon = (coords: number[][]) => {
      ctx.beginPath();
      coords.forEach((coord, i) => {
        const x = lonToX(coord[0] ?? 0);
        const y = latToY(coord[1] ?? 0);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
    };

    if (feature.geometry.type === 'Polygon') {
      (feature.geometry.coordinates as number[][][]).forEach(drawPolygon);
    } else if (feature.geometry.type === 'MultiPolygon') {
      (feature.geometry.coordinates as number[][][][]).forEach((polygon) =>
        polygon.forEach(drawPolygon)
      );
    }
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Create water mask texture from rivers and lakes GeoJSON
 * Red channel = rivers, Green channel = lakes
 */
function createWaterMask(
  rivers: GeoJSON | null,
  lakes: GeoJSON | null,
  bounds: [number, number, number, number],
  resolution = 2048
): THREE.Texture {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d')!;

  // Clear to black (no water)
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, resolution, resolution);

  const lonToX = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * resolution;
  const latToY = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * resolution;

  // Draw lakes first (green channel) - they're underneath rivers
  if (lakes) {
    ctx.fillStyle = 'rgb(0, 255, 0)';
    ctx.strokeStyle = 'rgb(0, 255, 0)';

    lakes.features.forEach((feature) => {
      const drawLakePolygon = (coords: number[][]) => {
        ctx.beginPath();
        coords.forEach((coord, i) => {
          const x = lonToX(coord[0] ?? 0);
          const y = latToY(coord[1] ?? 0);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fill();
      };

      if (feature.geometry.type === 'Polygon') {
        const coords = feature.geometry.coordinates as number[][][];
        coords.forEach(drawLakePolygon);
      } else if (feature.geometry.type === 'MultiPolygon') {
        const coords = feature.geometry.coordinates as number[][][][];
        coords.forEach((polygon) => polygon.forEach(drawLakePolygon));
      }
    });
  }

  // Draw rivers (red channel) - on top of lakes
  if (rivers) {
    ctx.strokeStyle = 'rgb(255, 0, 0)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    rivers.features.forEach((feature) => {
      const drawRiverLine = (coords: number[][]) => {
        if (coords.length < 2) return;

        // Vary line width based on river properties or default
        const riverWidth = 8; // pixels in texture
        ctx.lineWidth = riverWidth;

        ctx.beginPath();
        coords.forEach((coord, i) => {
          const x = lonToX(coord[0] ?? 0);
          const y = latToY(coord[1] ?? 0);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      };

      if (feature.geometry.type === 'LineString') {
        drawRiverLine(feature.geometry.coordinates as number[][]);
      } else if (feature.geometry.type === 'MultiLineString') {
        (feature.geometry.coordinates as number[][][]).forEach(drawRiverLine);
      }
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Create roads mask texture from roads GeoJSON
 * Red channel = major roads, Green channel = minor roads
 */
function createRoadsMask(
  roads: GeoJSON | null,
  bounds: [number, number, number, number],
  resolution = 2048
): THREE.Texture {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d')!;

  // Clear to black (no roads)
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, resolution, resolution);

  const lonToX = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * resolution;
  const latToY = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * resolution;

  if (roads) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Sort features so major roads are drawn last (on top)
    const sortedFeatures = [...roads.features].sort((a, b) => {
      const getImportance = (f: GeoJSONFeature) => {
        const type = f.properties?.fclass || f.properties?.highway || '';
        if (type.includes('motorway') || type.includes('trunk') || type.includes('primary')) return 3;
        if (type.includes('secondary') || type.includes('tertiary')) return 2;
        return 1;
      };
      return getImportance(a) - getImportance(b);
    });

    sortedFeatures.forEach((feature) => {
      const roadType = feature.properties?.fclass || feature.properties?.highway || '';

      // Determine road category and styling
      let isMajor = false;
      let lineWidth = 3;

      if (roadType.includes('motorway') || roadType.includes('trunk') || roadType.includes('primary')) {
        isMajor = true;
        lineWidth = 6;
      } else if (roadType.includes('secondary')) {
        isMajor = true;
        lineWidth = 4;
      } else if (roadType.includes('tertiary')) {
        lineWidth = 3;
      } else {
        lineWidth = 2;
      }

      // Set color based on road type
      ctx.strokeStyle = isMajor ? 'rgb(255, 0, 0)' : 'rgb(0, 255, 0)';
      ctx.lineWidth = lineWidth;

      const drawRoadLine = (coords: number[][]) => {
        if (coords.length < 2) return;

        ctx.beginPath();
        coords.forEach((coord, i) => {
          const x = lonToX(coord[0] ?? 0);
          const y = latToY(coord[1] ?? 0);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      };

      if (feature.geometry.type === 'LineString') {
        drawRoadLine(feature.geometry.coordinates as number[][]);
      } else if (feature.geometry.type === 'MultiLineString') {
        (feature.geometry.coordinates as number[][][]).forEach(drawRoadLine);
      }
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Create agriculture mask texture from agriculture GeoJSON
 * Red channel = crops/grains, Green channel = livestock/pasture, Blue channel = commercial
 */
function createAgricultureMask(
  agriculture: GeoJSON | null,
  bounds: [number, number, number, number],
  resolution = 2048
): THREE.Texture {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d')!;

  // Clear to black (no agriculture)
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, resolution, resolution);

  const lonToX = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * resolution;
  const latToY = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * resolution;

  if (agriculture) {
    agriculture.features.forEach((feature) => {
      const sector = feature.properties?.sector || '';
      const agriType = feature.properties?.type || '';
      const sectorLower = sector.toLowerCase();
      const typeLower = agriType.toLowerCase();

      // Determine color channel based on agriculture type
      let color: string;

      if (sectorLower === 'livestock' || sectorLower === 'dairy') {
        // Green channel for pasture/livestock
        color = 'rgb(0, 255, 0)';
      } else if (typeLower.includes('farm') || typeLower.includes('zone') || sectorLower === 'commercial_farming') {
        // Blue channel for commercial farming
        color = 'rgb(0, 0, 255)';
      } else {
        // Red channel for crops (grains, sugar, cotton, tobacco)
        color = 'rgb(255, 0, 0)';
      }

      ctx.fillStyle = color;

      // For point features, draw as circular agricultural areas
      if (feature.geometry.type === 'Point') {
        const coords = feature.geometry.coordinates as unknown as number[];
        const x = lonToX(coords[0] ?? 0);
        const y = latToY(coords[1] ?? 0);

        // Larger radius for commercial farms and zones
        const isLarge = typeLower.includes('zone') || typeLower.includes('farm');
        const radius = isLarge ? 40 : 25;

        // Draw main circular area with gradient effect
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.7, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Create mines mask texture from mines GeoJSON
 * Red channel = copper/common, Green channel = precious gems, Blue channel = coal/industrial
 */
function createMinesMask(
  mines: GeoJSON | null,
  bounds: [number, number, number, number],
  resolution = 2048
): THREE.Texture {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, resolution, resolution);

  const lonToX = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * resolution;
  const latToY = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * resolution;

  if (mines) {
    mines.features.forEach((feature) => {
      const mineral = (feature.properties?.mineral || '').toLowerCase();
      const production = (feature.properties?.production || '').toLowerCase();

      // Determine color channel based on mineral type
      let color: string;
      if (mineral === 'coal') {
        color = 'rgb(0, 0, 255)'; // Blue for coal
      } else if (['emerald', 'diamond', 'amethyst', 'gold'].includes(mineral)) {
        color = 'rgb(0, 255, 0)'; // Green for precious
      } else {
        color = 'rgb(255, 0, 0)'; // Red for copper and common minerals
      }

      // Size based on production level
      let radius = 25;
      if (production === 'major') radius = 40;
      else if (production === 'medium') radius = 32;
      else if (production === 'artisanal') radius = 18;

      if (feature.geometry.type === 'Point') {
        const coords = feature.geometry.coordinates as unknown as number[];
        const x = lonToX(coords[0] ?? 0);
        const y = latToY(coords[1] ?? 0);

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.6, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Create energy mask texture from energy GeoJSON
 * Red channel = hydroelectric, Green channel = solar, Blue channel = coal/thermal
 */
function createEnergyMask(
  energy: GeoJSON | null,
  bounds: [number, number, number, number],
  resolution = 2048
): THREE.Texture {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, resolution, resolution);

  const lonToX = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * resolution;
  const latToY = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * resolution;

  if (energy) {
    energy.features.forEach((feature) => {
      const fuel = (feature.properties?.fuel || feature.properties?.type || '').toLowerCase();
      const capacity = feature.properties?.capacity_mw || 100;

      // Determine color channel based on fuel type
      let color: string;
      if (fuel.includes('hydro') || fuel.includes('water')) {
        color = 'rgb(255, 0, 0)'; // Red for hydro
      } else if (fuel.includes('solar')) {
        color = 'rgb(0, 255, 0)'; // Green for solar
      } else {
        color = 'rgb(0, 0, 255)'; // Blue for coal/thermal
      }

      // Size based on capacity
      let radius = 20 + Math.min(30, capacity / 50);

      if (feature.geometry.type === 'Point') {
        const coords = feature.geometry.coordinates as unknown as number[];
        const x = lonToX(coords[0] ?? 0);
        const y = latToY(coords[1] ?? 0);

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.6, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Create parks mask texture from protected_areas GeoJSON
 * Red channel = national parks, Green channel = game management areas
 */
function createParksMask(
  parks: GeoJSON | null,
  bounds: [number, number, number, number],
  resolution = 2048
): THREE.Texture {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, resolution, resolution);

  const lonToX = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * resolution;
  const latToY = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * resolution;

  if (parks) {
    parks.features.forEach((feature) => {
      const type = (feature.properties?.type || '').toLowerCase();

      // Determine color channel based on park type
      let color: string;
      if (type.includes('national') || type.includes('park')) {
        color = 'rgb(255, 0, 0)'; // Red for national parks
      } else {
        color = 'rgb(0, 255, 0)'; // Green for game management areas
      }

      // National parks are larger
      const radius = type.includes('national') ? 50 : 40;

      if (feature.geometry.type === 'Point') {
        const coords = feature.geometry.coordinates as unknown as number[];
        const x = lonToX(coords[0] ?? 0);
        const y = latToY(coords[1] ?? 0);

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.7, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Create transport mask texture from transportation GeoJSON
 * Red channel = railway stations, Green channel = border crossings, Blue channel = bridges
 */
function createTransportMask(
  transport: GeoJSON | null,
  bounds: [number, number, number, number],
  resolution = 2048
): THREE.Texture {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, resolution, resolution);

  const lonToX = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * resolution;
  const latToY = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * resolution;

  if (transport) {
    transport.features.forEach((feature) => {
      const type = (feature.properties?.type || '').toLowerCase();

      // Determine color channel based on transport type
      let color: string;
      let radius = 22;

      if (type.includes('railway') || type.includes('station')) {
        color = 'rgb(255, 0, 0)'; // Red for railway
        radius = 25;
      } else if (type.includes('border') || type.includes('crossing')) {
        color = 'rgb(0, 255, 0)'; // Green for borders
        radius = 28;
      } else {
        color = 'rgb(0, 0, 255)'; // Blue for bridges
        radius = 20;
      }

      if (feature.geometry.type === 'Point') {
        const coords = feature.geometry.coordinates as unknown as number[];
        const x = lonToX(coords[0] ?? 0);
        const y = latToY(coords[1] ?? 0);

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.6, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Create zones mask texture from economic_zones GeoJSON
 * Red channel = MFEZ, Green channel = industrial parks, Blue channel = tech parks
 */
function createZonesMask(
  zones: GeoJSON | null,
  bounds: [number, number, number, number],
  resolution = 2048
): THREE.Texture {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, resolution, resolution);

  const lonToX = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * resolution;
  const latToY = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * resolution;

  if (zones) {
    zones.features.forEach((feature) => {
      const type = (feature.properties?.type || '').toLowerCase();

      // Determine color channel based on zone type
      let color: string;
      let radius = 30;

      if (type.includes('mfez') || type.includes('free')) {
        color = 'rgb(255, 0, 0)'; // Red for MFEZ
        radius = 40;
      } else if (type.includes('industrial')) {
        color = 'rgb(0, 255, 0)'; // Green for industrial
        radius = 35;
      } else {
        color = 'rgb(0, 0, 255)'; // Blue for tech parks
        radius = 32;
      }

      if (feature.geometry.type === 'Point') {
        const coords = feature.geometry.coordinates as unknown as number[];
        const x = lonToX(coords[0] ?? 0);
        const y = latToY(coords[1] ?? 0);

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.65, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Create admin mask texture from political GeoJSON
 * Red channel = national (state house, parliament), Green channel = provincial, Blue channel = diplomatic
 */
function createAdminMask(
  admin: GeoJSON | null,
  bounds: [number, number, number, number],
  resolution = 2048
): THREE.Texture {
  const [minLon, minLat, maxLon, maxLat] = bounds;
  const canvas = document.createElement('canvas');
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, resolution, resolution);

  const lonToX = (lon: number) => ((lon - minLon) / (maxLon - minLon)) * resolution;
  const latToY = (lat: number) => ((maxLat - lat) / (maxLat - minLat)) * resolution;

  if (admin) {
    admin.features.forEach((feature) => {
      const type = (feature.properties?.type || '').toLowerCase();
      const category = (feature.properties?.category || '').toLowerCase();

      // Determine color channel based on admin type
      let color: string;
      let radius = 20;

      if (type.includes('state') || type.includes('parliament') || category.includes('national')) {
        color = 'rgb(255, 0, 0)'; // Red for national
        radius = 35;
      } else if (type.includes('embassy') || category.includes('diplomatic')) {
        color = 'rgb(0, 0, 255)'; // Blue for diplomatic
        radius = 22;
      } else {
        color = 'rgb(0, 255, 0)'; // Green for provincial/regional
        radius = 26;
      }

      if (feature.geometry.type === 'Point') {
        const coords = feature.geometry.coordinates as unknown as number[];
        const x = lonToX(coords[0] ?? 0);
        const y = latToY(coords[1] ?? 0);

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.6, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

interface ZambiaMapProps {
  showTerrain?: boolean;
  showProvincialBorders?: boolean;
  showWater?: boolean;
  showRoads?: boolean;
  showAgriculture?: boolean;
  showMines?: boolean;
  showEnergy?: boolean;
  showParks?: boolean;
  showTransport?: boolean;
  showZones?: boolean;
  showAdmin?: boolean;
  onProvinceSelect?: (provinceName: string | null) => void;
}

function ZambiaMap({
  showTerrain = true,
  showProvincialBorders = true,
  showWater = true,
  showRoads = true,
  showAgriculture = false,
  showMines = false,
  showEnergy = false,
  showParks = false,
  showTransport = false,
  showZones = false,
  showAdmin = false,
  onProvinceSelect,
}: ZambiaMapProps) {
  const [geoJson, setGeoJson] = useState<GeoJSON | null>(null);
  const [heightmap, setHeightmap] = useState<THREE.Texture | null>(null);
  const [rivers, setRivers] = useState<GeoJSON | null>(null);
  const [lakes, setLakes] = useState<GeoJSON | null>(null);
  const [roads, setRoads] = useState<GeoJSON | null>(null);
  const [agriculture, setAgriculture] = useState<GeoJSON | null>(null);
  const [mines, setMines] = useState<GeoJSON | null>(null);
  const [energy, setEnergy] = useState<GeoJSON | null>(null);
  const [parks, setParks] = useState<GeoJSON | null>(null);
  const [transport, setTransport] = useState<GeoJSON | null>(null);
  const [zones, setZones] = useState<GeoJSON | null>(null);
  const [admin, setAdmin] = useState<GeoJSON | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  // Load heightmap
  useEffect(() => {
    const loader = new TextureLoader();
    loader.load(
      '/zambia_heightmap.png',
      (texture) => {
        console.log('✓ Heightmap loaded');
        setHeightmap(texture);
      },
      undefined,
      (error) => {
        console.warn('⚠ Heightmap not found');
        console.error(error);
      }
    );
  }, []);

  // Load GeoJSON data
  useEffect(() => {
    // National boundary
    fetch('/national_boundary.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Boundary loaded:', data.features?.length, 'features');
        setGeoJson(data);
      })
      .catch((err) => console.error('✗ Failed to load boundary:', err));

    // Rivers
    fetch('/rivers.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Rivers loaded:', data.features?.length, 'features');
        setRivers(data);
      })
      .catch((err) => console.warn('⚠ Rivers not found:', err));

    // Lakes
    fetch('/lakes.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Lakes loaded:', data.features?.length, 'features');
        setLakes(data);
      })
      .catch((err) => console.warn('⚠ Lakes not found:', err));

    // Roads
    fetch('/roads.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Roads loaded:', data.features?.length, 'features');
        setRoads(data);
      })
      .catch((err) => console.warn('⚠ Roads not found:', err));

    // Agriculture
    fetch('/agriculture.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Agriculture loaded:', data.features?.length, 'features');
        setAgriculture(data);
      })
      .catch((err) => console.warn('⚠ Agriculture not found:', err));

    // Mines
    fetch('/mines.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Mines loaded:', data.features?.length, 'features');
        setMines(data);
      })
      .catch((err) => console.warn('⚠ Mines not found:', err));

    // Energy
    fetch('/energy.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Energy loaded:', data.features?.length, 'features');
        setEnergy(data);
      })
      .catch((err) => console.warn('⚠ Energy not found:', err));

    // Protected Areas (Parks)
    fetch('/protected_areas.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Protected areas loaded:', data.features?.length, 'features');
        setParks(data);
      })
      .catch((err) => console.warn('⚠ Protected areas not found:', err));

    // Transportation
    fetch('/transportation.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Transportation loaded:', data.features?.length, 'features');
        setTransport(data);
      })
      .catch((err) => console.warn('⚠ Transportation not found:', err));

    // Economic Zones
    fetch('/economic_zones.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Economic zones loaded:', data.features?.length, 'features');
        setZones(data);
      })
      .catch((err) => console.warn('⚠ Economic zones not found:', err));

    // Political/Admin
    fetch('/political.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('✓ Political/Admin loaded:', data.features?.length, 'features');
        setAdmin(data);
      })
      .catch((err) => console.warn('⚠ Political not found:', err));
  }, []);

  // Animate water shader
  useFrame((state) => {
    if (materialRef.current?.uniforms?.time && showWater) {
      materialRef.current.uniforms.time.value = state.clock.elapsedTime;
    }
  });

  const { geometry, material } = useMemo(() => {
    if (!geoJson) return { geometry: null, projection: null, material: null };

    // Calculate bounds
    const bounds = calculateBounds(geoJson);
    const [minLon, minLat, maxLon, maxLat] = bounds;

    console.log('Zambia bounds:', { minLon, minLat, maxLon, maxLat });

    const lonSpan = maxLon - minLon;
    const latSpan = maxLat - minLat;

    const scale = 0.8;
    const width = lonSpan * scale;
    const height = latSpan * scale;

    // Moderate geometry density - detail comes from heightmap sampling in shader
    const widthSegments = 256;
    const heightSegments = 256;

    const planeGeometry = new THREE.PlaneGeometry(width, height, widthSegments, heightSegments);

    // Create masks for all layers
    const boundaryMask = createBoundaryMask(geoJson, bounds, 2048);
    const waterMask = showWater ? createWaterMask(rivers, lakes, bounds, 2048) : null;
    const roadsMask = showRoads ? createRoadsMask(roads, bounds, 2048) : null;
    const agricultureMask = showAgriculture ? createAgricultureMask(agriculture, bounds, 2048) : null;
    const minesMask = showMines ? createMinesMask(mines, bounds, 2048) : null;
    const energyMask = showEnergy ? createEnergyMask(energy, bounds, 2048) : null;
    const parksMask = showParks ? createParksMask(parks, bounds, 2048) : null;
    const transportMask = showTransport ? createTransportMask(transport, bounds, 2048) : null;
    const zonesMask = showZones ? createZonesMask(zones, bounds, 2048) : null;
    const adminMask = showAdmin ? createAdminMask(admin, bounds, 2048) : null;

    // Create terrain material with all integrated layers
    const terrainMaterial = createFlatTerrainMaterial(
      heightmap,
      boundaryMask,
      waterMask,
      roadsMask,
      agricultureMask,
      minesMask,
      energyMask,
      parksMask,
      transportMask,
      zonesMask,
      adminMask
    );
    materialRef.current = terrainMaterial;

    console.log('Terrain mesh:', widthSegments * heightSegments, 'vertices');

    return {
      geometry: planeGeometry,
      material: terrainMaterial,
    };
  }, [
    geoJson, heightmap, rivers, lakes, roads, agriculture, mines, energy, parks, transport, zones, admin,
    showWater, showRoads, showAgriculture, showMines, showEnergy, showParks, showTransport, showZones, showAdmin
  ]);

  if (!geoJson) return null;

  return (
    <>
      {showTerrain && geometry && material && (
        <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} material={material} />
      )}
      {showProvincialBorders && <ProvincialBorders onProvinceSelect={onProvinceSelect} />}
    </>
  );
}

// Export projection hook
export function useZambiaProjection() {
  const [projection, setProjection] = useState<MapProjection | null>(null);

  useEffect(() => {
    fetch('/national_boundary.geojson')
      .then((res) => res.json())
      .then((data) => {
        const bounds = calculateBounds(data);
        const [minLon, minLat, maxLon, maxLat] = bounds;
        const centerLon = (minLon + maxLon) / 2;
        const centerLat = (minLat + maxLat) / 2;

        setProjection({
          center: [centerLon, centerLat],
          scale: 0.8,
        });
      });
  }, []);

  return projection;
}

export default ZambiaMap;
