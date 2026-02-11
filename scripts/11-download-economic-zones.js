import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data', 'raw');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

console.log('🏭 Phase 4.5: Economic Zones & Industrial Areas\n');

// Economic zones and industrial hubs in Zambia
const ZAMBIA_ECONOMIC_ZONES = {
  type: 'FeatureCollection',
  features: [
    // Multi-Facility Economic Zones (MFEZ)
    {
      type: 'Feature',
      properties: {
        name: 'Lusaka South MFEZ',
        type: 'mfez',
        province: 'Lusaka',
        size_ha: 2145,
        focus: 'manufacturing, logistics, agro-processing',
        status: 'operational'
      },
      geometry: { type: 'Point', coordinates: [28.2833, -15.5500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Chambishi MFEZ',
        type: 'mfez',
        province: 'Copperbelt',
        size_ha: 2400,
        focus: 'copper, manufacturing',
        status: 'operational'
      },
      geometry: { type: 'Point', coordinates: [28.0667, -12.6500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Lumwana MFEZ',
        type: 'mfez',
        province: 'North-Western',
        size_ha: 500,
        focus: 'mining support, manufacturing',
        status: 'operational'
      },
      geometry: { type: 'Point', coordinates: [25.8500, -12.1833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Lusaka East MFEZ',
        type: 'mfez',
        province: 'Lusaka',
        size_ha: 2100,
        focus: 'light manufacturing, warehousing',
        status: 'operational'
      },
      geometry: { type: 'Point', coordinates: [28.4500, -15.3500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Sub-Sahara Gemstone Exchange',
        type: 'mfez',
        province: 'Copperbelt',
        focus: 'gemstone processing, trading',
        status: 'operational'
      },
      geometry: { type: 'Point', coordinates: [28.2833, -12.8000] }
    },

    // Industrial Parks
    {
      type: 'Feature',
      properties: {
        name: 'Mukuba Mall Industrial Area',
        type: 'industrial_park',
        province: 'Copperbelt',
        focus: 'manufacturing, retail',
        status: 'operational'
      },
      geometry: { type: 'Point', coordinates: [28.2167, -12.8000] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Heavy Industrial Zone - Ndola',
        type: 'industrial_park',
        province: 'Copperbelt',
        focus: 'heavy industry, smelting',
        status: 'operational'
      },
      geometry: { type: 'Point', coordinates: [28.6500, -12.9500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kafue Industrial Area',
        type: 'industrial_park',
        province: 'Lusaka',
        focus: 'textiles, chemicals, manufacturing',
        status: 'operational'
      },
      geometry: { type: 'Point', coordinates: [28.1833, -15.7667] }
    },

    // Technology Parks
    {
      type: 'Feature',
      properties: {
        name: 'Lusaka Technology Park',
        type: 'technology_park',
        province: 'Lusaka',
        focus: 'ICT, innovation',
        status: 'planned'
      },
      geometry: { type: 'Point', coordinates: [28.3500, -15.4000] }
    },

    // Free Trade Zones
    {
      type: 'Feature',
      properties: {
        name: 'Livingstone Free Trade Zone',
        type: 'free_trade_zone',
        province: 'Southern',
        focus: 'tourism, services, light manufacturing',
        status: 'operational'
      },
      geometry: { type: 'Point', coordinates: [25.8500, -17.8500] }
    },

    // Manufacturing Hubs
    {
      type: 'Feature',
      properties: {
        name: 'Makeni Industrial Area',
        type: 'industrial_area',
        province: 'Lusaka',
        focus: 'manufacturing, warehousing',
        status: 'operational'
      },
      geometry: { type: 'Point', coordinates: [28.3167, -15.3833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Luanshya Industrial Area',
        type: 'industrial_area',
        province: 'Copperbelt',
        focus: 'copper processing, manufacturing',
        status: 'operational'
      },
      geometry: { type: 'Point', coordinates: [28.4167, -13.1333] }
    }
  ]
};

const economicPath = path.join(DATA_DIR, 'economic_zones.geojson');
fs.writeFileSync(economicPath, JSON.stringify(ZAMBIA_ECONOMIC_ZONES, null, 2));
console.log(`✓ Saved ${ZAMBIA_ECONOMIC_ZONES.features.length} economic zones`);

const publicPath = path.join(__dirname, '..', 'public', 'economic_zones.geojson');
fs.copyFileSync(economicPath, publicPath);
console.log('✓ Copied to public/economic_zones.geojson\n');
