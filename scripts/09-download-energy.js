import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data', 'raw');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

console.log('⚡ Phase 4.3: Energy & Power Infrastructure\n');

// Power generation facilities in Zambia
const ZAMBIA_ENERGY = {
  type: 'FeatureCollection',
  features: [
    // Hydroelectric Dams
    {
      type: 'Feature',
      properties: {
        name: 'Kariba Dam',
        type: 'hydroelectric',
        capacity_mw: 1080,
        operator: 'ZESCO',
        province: 'Southern',
        river: 'Zambezi',
        status: 'operational',
        size: 'major'
      },
      geometry: { type: 'Point', coordinates: [28.7750, -16.5167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kafue Gorge Lower',
        type: 'hydroelectric',
        capacity_mw: 750,
        operator: 'ZESCO',
        province: 'Southern',
        river: 'Kafue',
        status: 'operational',
        size: 'major'
      },
      geometry: { type: 'Point', coordinates: [27.7500, -15.9667] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kafue Gorge Upper',
        type: 'hydroelectric',
        capacity_mw: 990,
        operator: 'ZESCO',
        province: 'Southern',
        river: 'Kafue',
        status: 'operational',
        size: 'major'
      },
      geometry: { type: 'Point', coordinates: [27.7000, -15.9000] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Itezhi-Tezhi Dam',
        type: 'hydroelectric',
        capacity_mw: 120,
        operator: 'ZESCO',
        province: 'Southern',
        river: 'Kafue',
        status: 'operational',
        size: 'medium'
      },
      geometry: { type: 'Point', coordinates: [26.0333, -15.7500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Victoria Falls',
        type: 'hydroelectric',
        capacity_mw: 108,
        operator: 'ZESCO',
        province: 'Southern',
        river: 'Zambezi',
        status: 'operational',
        size: 'medium'
      },
      geometry: { type: 'Point', coordinates: [25.8333, -17.9167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Lunzua',
        type: 'hydroelectric',
        capacity_mw: 2.4,
        operator: 'ZESCO',
        province: 'Northern',
        status: 'operational',
        size: 'small'
      },
      geometry: { type: 'Point', coordinates: [31.4500, -9.3333] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Musonda Falls',
        type: 'hydroelectric',
        capacity_mw: 5,
        operator: 'ZESCO',
        province: 'Northern',
        status: 'operational',
        size: 'small'
      },
      geometry: { type: 'Point', coordinates: [30.9167, -11.5500] }
    },

    // Thermal Power Stations
    {
      type: 'Feature',
      properties: {
        name: 'Maamba Collieries Power',
        type: 'coal',
        capacity_mw: 300,
        operator: 'Maamba Collieries',
        province: 'Southern',
        fuel: 'coal',
        status: 'operational',
        size: 'major'
      },
      geometry: { type: 'Point', coordinates: [27.1500, -17.3667] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Ndola Energy',
        type: 'thermal',
        capacity_mw: 50,
        operator: 'Ndola Energy',
        province: 'Copperbelt',
        fuel: 'heavy_fuel_oil',
        status: 'operational',
        size: 'small'
      },
      geometry: { type: 'Point', coordinates: [28.6333, -12.9833] }
    },

    // Solar Power
    {
      type: 'Feature',
      properties: {
        name: 'Bangweulu Solar',
        type: 'solar',
        capacity_mw: 54,
        operator: 'IDC/GCL',
        province: 'Northern',
        status: 'operational',
        size: 'medium'
      },
      geometry: { type: 'Point', coordinates: [29.8333, -11.3333] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Ngonye Solar',
        type: 'solar',
        capacity_mw: 34,
        operator: 'IDC',
        province: 'Western',
        status: 'operational',
        size: 'small'
      },
      geometry: { type: 'Point', coordinates: [23.2667, -16.0833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Scaling Solar - Lusaka',
        type: 'solar',
        capacity_mw: 47,
        operator: 'Various',
        province: 'Lusaka',
        status: 'operational',
        size: 'small'
      },
      geometry: { type: 'Point', coordinates: [28.5500, -15.6500] }
    }
  ]
};

const energyPath = path.join(DATA_DIR, 'energy.geojson');
fs.writeFileSync(energyPath, JSON.stringify(ZAMBIA_ENERGY, null, 2));
console.log(`✓ Saved ${ZAMBIA_ENERGY.features.length} energy facilities`);

const publicPath = path.join(__dirname, '..', 'public', 'energy.geojson');
fs.copyFileSync(energyPath, publicPath);
console.log('✓ Copied to public/energy.geojson\n');
