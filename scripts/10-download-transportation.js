import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data', 'raw');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

console.log('🚂 Phase 4.4: Transportation Infrastructure\n');

// Railway stations and border crossings in Zambia
const ZAMBIA_TRANSPORTATION = {
  type: 'FeatureCollection',
  features: [
    // Major Railway Stations
    {
      type: 'Feature',
      properties: {
        name: 'Lusaka Railway Station',
        type: 'railway_station',
        railway: 'TAZARA',
        province: 'Lusaka',
        importance: 'major'
      },
      geometry: { type: 'Point', coordinates: [28.2833, -15.4167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kapiri Mposhi Railway Station',
        type: 'railway_station',
        railway: 'TAZARA/Zambia Railways',
        province: 'Central',
        importance: 'major',
        notes: 'TAZARA terminus'
      },
      geometry: { type: 'Point', coordinates: [28.6833, -13.9667] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Ndola Railway Station',
        type: 'railway_station',
        railway: 'Zambia Railways',
        province: 'Copperbelt',
        importance: 'major'
      },
      geometry: { type: 'Point', coordinates: [28.6333, -12.9667] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kitwe Railway Station',
        type: 'railway_station',
        railway: 'Zambia Railways',
        province: 'Copperbelt',
        importance: 'major'
      },
      geometry: { type: 'Point', coordinates: [28.2167, -12.8167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Livingstone Railway Station',
        type: 'railway_station',
        railway: 'Zambia Railways',
        province: 'Southern',
        importance: 'medium'
      },
      geometry: { type: 'Point', coordinates: [25.8500, -17.8500] }
    },

    // Border Crossings
    {
      type: 'Feature',
      properties: {
        name: 'Chirundu Border',
        type: 'border_crossing',
        connects: 'Zimbabwe',
        importance: 'major',
        province: 'Southern'
      },
      geometry: { type: 'Point', coordinates: [28.8500, -15.9833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kazungula Border',
        type: 'border_crossing',
        connects: 'Botswana/Zimbabwe/Namibia',
        importance: 'major',
        province: 'Southern',
        notes: 'Kazungula Bridge'
      },
      geometry: { type: 'Point', coordinates: [25.2667, -17.7833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Victoria Falls Border',
        type: 'border_crossing',
        connects: 'Zimbabwe',
        importance: 'major',
        province: 'Southern'
      },
      geometry: { type: 'Point', coordinates: [25.8333, -17.9333] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Nakonde Border',
        type: 'border_crossing',
        connects: 'Tanzania',
        importance: 'major',
        province: 'Muchinga'
      },
      geometry: { type: 'Point', coordinates: [32.7500, -9.3333] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Chanida Border',
        type: 'border_crossing',
        connects: 'Malawi',
        importance: 'medium',
        province: 'Eastern'
      },
      geometry: { type: 'Point', coordinates: [32.7167, -13.6500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Jimbe Border',
        type: 'border_crossing',
        connects: 'Angola',
        importance: 'medium',
        province: 'North-Western'
      },
      geometry: { type: 'Point', coordinates: [24.1167, -11.1667] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Mokambo Border',
        type: 'border_crossing',
        connects: 'DRC',
        importance: 'medium',
        province: 'Copperbelt'
      },
      geometry: { type: 'Point', coordinates: [27.5500, -12.4167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Katima Mulilo Border',
        type: 'border_crossing',
        connects: 'Namibia',
        importance: 'medium',
        province: 'Western'
      },
      geometry: { type: 'Point', coordinates: [24.2667, -17.5000] }
    },

    // Major Bridges
    {
      type: 'Feature',
      properties: {
        name: 'Kazungula Bridge',
        type: 'bridge',
        spans: 'Zambezi River',
        length_m: 923,
        importance: 'major',
        completed: 2021
      },
      geometry: { type: 'Point', coordinates: [25.2667, -17.7833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Chirundu Bridge',
        type: 'bridge',
        spans: 'Zambezi River',
        importance: 'major',
        province: 'Southern'
      },
      geometry: { type: 'Point', coordinates: [28.8500, -15.9833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Victoria Falls Bridge',
        type: 'bridge',
        spans: 'Zambezi River',
        length_m: 198,
        importance: 'major',
        completed: 1905,
        heritage: true
      },
      geometry: { type: 'Point', coordinates: [25.8333, -17.9250] }
    }
  ]
};

const transportPath = path.join(DATA_DIR, 'transportation.geojson');
fs.writeFileSync(transportPath, JSON.stringify(ZAMBIA_TRANSPORTATION, null, 2));
console.log(`✓ Saved ${ZAMBIA_TRANSPORTATION.features.length} transportation sites`);

const publicPath = path.join(__dirname, '..', 'public', 'transportation.geojson');
fs.copyFileSync(transportPath, publicPath);
console.log('✓ Copied to public/transportation.geojson\n');
