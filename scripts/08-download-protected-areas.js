import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data', 'raw');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

console.log('🦁 Phase 4.2: Protected Areas & Wildlife\n');

// National Parks and Game Reserves in Zambia
const ZAMBIA_PROTECTED_AREAS = {
  type: 'FeatureCollection',
  features: [
    // Major National Parks
    {
      type: 'Feature',
      properties: {
        name: 'Kafue National Park',
        type: 'national_park',
        area_km2: 22400,
        established: 1950,
        province: 'Central/Southern/North-Western',
        wildlife: 'lion, leopard, elephant, buffalo',
        popularity: 'major'
      },
      geometry: { type: 'Point', coordinates: [25.9167, -15.0833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'South Luangwa National Park',
        type: 'national_park',
        area_km2: 9050,
        established: 1972,
        province: 'Eastern',
        wildlife: 'elephant, leopard, hippo, Thornicroft giraffe',
        popularity: 'major'
      },
      geometry: { type: 'Point', coordinates: [31.7333, -13.0833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Lower Zambezi National Park',
        type: 'national_park',
        area_km2: 4092,
        established: 1983,
        province: 'Lusaka',
        wildlife: 'elephant, buffalo, leopard, lion',
        popularity: 'major'
      },
      geometry: { type: 'Point', coordinates: [29.4167, -15.6333] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'North Luangwa National Park',
        type: 'national_park',
        area_km2: 4636,
        established: 1972,
        province: 'Muchinga',
        wildlife: 'elephant, buffalo, lion',
        popularity: 'medium'
      },
      geometry: { type: 'Point', coordinates: [32.0000, -11.7500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Mosi-oa-Tunya National Park',
        type: 'national_park',
        area_km2: 66,
        established: 1972,
        province: 'Southern',
        wildlife: 'white rhino, elephant, giraffe',
        popularity: 'major',
        unesco: 'Victoria Falls'
      },
      geometry: { type: 'Point', coordinates: [25.8500, -17.9250] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Liuwa Plain National Park',
        type: 'national_park',
        area_km2: 3660,
        established: 1972,
        province: 'Western',
        wildlife: 'wildebeest migration, hyena, lion',
        popularity: 'medium'
      },
      geometry: { type: 'Point', coordinates: [22.7000, -14.4500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kasanka National Park',
        type: 'national_park',
        area_km2: 390,
        established: 1972,
        province: 'Central',
        wildlife: 'bat migration, sitatunga, puku',
        popularity: 'medium'
      },
      geometry: { type: 'Point', coordinates: [30.2167, -12.5667] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Blue Lagoon National Park',
        type: 'national_park',
        area_km2: 450,
        established: 1976,
        province: 'Lusaka',
        wildlife: 'lechwe, zebra, wildebeest',
        popularity: 'small'
      },
      geometry: { type: 'Point', coordinates: [27.5000, -15.5000] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Lochinvar National Park',
        type: 'national_park',
        area_km2: 410,
        established: 1972,
        province: 'Southern',
        wildlife: 'lechwe, birds',
        popularity: 'small'
      },
      geometry: { type: 'Point', coordinates: [27.2667, -15.9833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Bangweulu Wetlands',
        type: 'game_management_area',
        area_km2: 6000,
        province: 'Northern',
        wildlife: 'shoebill stork, black lechwe, sitatunga',
        popularity: 'medium'
      },
      geometry: { type: 'Point', coordinates: [29.9500, -11.2500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Nsumbu National Park',
        type: 'national_park',
        area_km2: 2020,
        established: 1972,
        province: 'Northern',
        wildlife: 'elephant, hippo, crocodile',
        popularity: 'small'
      },
      geometry: { type: 'Point', coordinates: [30.5000, -8.6333] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Lavushi Manda National Park',
        type: 'national_park',
        area_km2: 1500,
        established: 1972,
        province: 'Northern',
        wildlife: 'antelope, birds',
        popularity: 'small'
      },
      geometry: { type: 'Point', coordinates: [31.2500, -11.1667] }
    }
  ]
};

const protectedPath = path.join(DATA_DIR, 'protected_areas.geojson');
fs.writeFileSync(protectedPath, JSON.stringify(ZAMBIA_PROTECTED_AREAS, null, 2));
console.log(`✓ Saved ${ZAMBIA_PROTECTED_AREAS.features.length} protected areas`);

const publicPath = path.join(__dirname, '..', 'public', 'protected_areas.geojson');
fs.copyFileSync(protectedPath, publicPath);
console.log('✓ Copied to public/protected_areas.geojson\n');
