import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data', 'raw');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

console.log('🌾 Phase 4.1: Agriculture & Land Use Data\n');

// Agricultural zones and processing facilities in Zambia
const ZAMBIA_AGRICULTURE = {
  type: 'FeatureCollection',
  features: [
    // Major Agricultural Processing Facilities
    {
      type: 'Feature',
      properties: {
        name: 'Zambeef Products',
        type: 'meat_processing',
        province: 'Lusaka',
        sector: 'livestock'
      },
      geometry: { type: 'Point', coordinates: [28.3168, -15.4167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Zambia Sugar Company',
        type: 'sugar_mill',
        province: 'Southern',
        sector: 'sugar'
      },
      geometry: { type: 'Point', coordinates: [26.8333, -16.7833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'National Milling Corporation',
        type: 'grain_mill',
        province: 'Lusaka',
        sector: 'grains'
      },
      geometry: { type: 'Point', coordinates: [28.2833, -15.4167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Cotton Development Trust',
        type: 'cotton_ginnery',
        province: 'Eastern',
        sector: 'cotton'
      },
      geometry: { type: 'Point', coordinates: [31.9500, -13.6333] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Tobacco Board of Zambia',
        type: 'tobacco_processing',
        province: 'Central',
        sector: 'tobacco'
      },
      geometry: { type: 'Point', coordinates: [28.6333, -14.2500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Parmalat Zambia',
        type: 'dairy_processing',
        province: 'Lusaka',
        sector: 'dairy'
      },
      geometry: { type: 'Point', coordinates: [28.3500, -15.4500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Tiger Animal Feeds',
        type: 'feed_mill',
        province: 'Copperbelt',
        sector: 'livestock'
      },
      geometry: { type: 'Point', coordinates: [28.2833, -12.8000] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'York Farm',
        type: 'commercial_farm',
        province: 'Central',
        sector: 'mixed_farming',
        crops: 'maize, soya, wheat'
      },
      geometry: { type: 'Point', coordinates: [28.5000, -14.5833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Mkushi Farming Block',
        type: 'agricultural_zone',
        province: 'Central',
        sector: 'commercial_farming',
        crops: 'maize, soya, wheat'
      },
      geometry: { type: 'Point', coordinates: [29.3833, -13.6167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Nansanga Farm Block',
        type: 'agricultural_zone',
        province: 'Northern',
        sector: 'commercial_farming',
        crops: 'cassava, beans'
      },
      geometry: { type: 'Point', coordinates: [31.1667, -10.5000] }
    }
  ]
};

const agriPath = path.join(DATA_DIR, 'agriculture.geojson');
fs.writeFileSync(agriPath, JSON.stringify(ZAMBIA_AGRICULTURE, null, 2));
console.log(`✓ Saved ${ZAMBIA_AGRICULTURE.features.length} agricultural sites`);

const publicPath = path.join(__dirname, '..', 'public', 'agriculture.geojson');
fs.copyFileSync(agriPath, publicPath);
console.log('✓ Copied to public/agriculture.geojson\n');
