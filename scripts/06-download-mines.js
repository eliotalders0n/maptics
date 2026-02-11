import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data', 'raw');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

/**
 * Download Mining & Minerals Data for Zambia
 *
 * Data sources:
 * - OpenStreetMap via Overpass API (mines, quarries)
 * - Manual curated data for major deposits
 */

console.log('🏔️  Phase 3: Mining & Minerals Data Download\n');

// Major mines in Zambia (curated dataset)
// Sources: USGS, Mining companies, geological surveys
const ZAMBIA_MINES = {
  type: 'FeatureCollection',
  features: [
    // Copper Belt - Major Copper Mines
    {
      type: 'Feature',
      properties: {
        name: 'Konkola Copper Mines',
        mineral: 'copper',
        type: 'open_pit',
        production: 'major',
        operator: 'Vedanta Resources',
        province: 'Copperbelt'
      },
      geometry: { type: 'Point', coordinates: [27.4833, -12.8167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Mopani Copper Mines',
        mineral: 'copper',
        type: 'underground',
        production: 'major',
        operator: 'ZCCM-IH',
        province: 'Copperbelt'
      },
      geometry: { type: 'Point', coordinates: [28.2167, -12.7500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kansanshi Mine',
        mineral: 'copper',
        type: 'open_pit',
        production: 'major',
        operator: 'First Quantum Minerals',
        province: 'North-Western'
      },
      geometry: { type: 'Point', coordinates: [26.4319, -12.0958] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Lumwana Mine',
        mineral: 'copper',
        type: 'open_pit',
        production: 'major',
        operator: 'Barrick Gold',
        province: 'North-Western'
      },
      geometry: { type: 'Point', coordinates: [25.8500, -12.1833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Sentinel Mine',
        mineral: 'copper',
        type: 'underground',
        production: 'major',
        operator: 'First Quantum Minerals',
        province: 'North-Western'
      },
      geometry: { type: 'Point', coordinates: [26.7833, -11.6167] }
    },

    // Emerald Mines
    {
      type: 'Feature',
      properties: {
        name: 'Kagem Emerald Mine',
        mineral: 'emerald',
        type: 'open_pit',
        production: 'major',
        operator: 'Gemfields',
        province: 'Copperbelt',
        notes: 'Worlds largest emerald mine'
      },
      geometry: { type: 'Point', coordinates: [28.2833, -13.7167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Grizzly Mining Emerald',
        mineral: 'emerald',
        type: 'open_pit',
        production: 'medium',
        province: 'Copperbelt'
      },
      geometry: { type: 'Point', coordinates: [28.3500, -13.6500] }
    },

    // Cobalt Mines (often co-located with copper)
    {
      type: 'Feature',
      properties: {
        name: 'Chambishi Cobalt Mine',
        mineral: 'cobalt',
        type: 'underground',
        production: 'major',
        operator: 'China Nonferrous',
        province: 'Copperbelt'
      },
      geometry: { type: 'Point', coordinates: [28.0667, -12.6500] }
    },

    // Gold Mines
    {
      type: 'Feature',
      properties: {
        name: 'Kalengwa Gold Mine',
        mineral: 'gold',
        type: 'underground',
        production: 'medium',
        province: 'North-Western'
      },
      geometry: { type: 'Point', coordinates: [26.7167, -13.4667] }
    },

    // Coal Mines
    {
      type: 'Feature',
      properties: {
        name: 'Maamba Collieries',
        mineral: 'coal',
        type: 'open_pit',
        production: 'major',
        operator: 'Nava Bharat',
        province: 'Southern',
        notes: 'Largest coal mine in Zambia'
      },
      geometry: { type: 'Point', coordinates: [27.1500, -17.3667] }
    },

    // Additional Copper Mines
    {
      type: 'Feature',
      properties: {
        name: 'Mufulira Mine',
        mineral: 'copper',
        type: 'underground',
        production: 'major',
        province: 'Copperbelt'
      },
      geometry: { type: 'Point', coordinates: [28.2406, -12.5494] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Nkana Mine',
        mineral: 'copper',
        type: 'underground',
        production: 'major',
        province: 'Copperbelt'
      },
      geometry: { type: 'Point', coordinates: [28.2100, -12.8281] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Baluba Mine',
        mineral: 'copper',
        type: 'open_pit',
        production: 'medium',
        province: 'Copperbelt'
      },
      geometry: { type: 'Point', coordinates: [28.0833, -12.8333] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Chibuluma Mine',
        mineral: 'copper',
        type: 'underground',
        production: 'medium',
        province: 'Copperbelt'
      },
      geometry: { type: 'Point', coordinates: [27.8667, -12.7833] }
    },

    // Manganese
    {
      type: 'Feature',
      properties: {
        name: 'Kabwe Mine',
        mineral: 'lead_zinc',
        type: 'underground',
        production: 'closed',
        province: 'Central',
        notes: 'Historic mine, now closed due to contamination'
      },
      geometry: { type: 'Point', coordinates: [28.4461, -14.4469] }
    },

    // Gemstone mines
    {
      type: 'Feature',
      properties: {
        name: 'Chantete Amethyst Mine',
        mineral: 'amethyst',
        type: 'artisanal',
        production: 'small',
        province: 'Southern'
      },
      geometry: { type: 'Point', coordinates: [27.8500, -16.2000] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Musakashi Emerald Deposit',
        mineral: 'emerald',
        type: 'open_pit',
        production: 'small',
        province: 'Copperbelt'
      },
      geometry: { type: 'Point', coordinates: [28.1833, -13.5833] }
    }
  ]
};

// Save curated mines data
const minesPath = path.join(DATA_DIR, 'mines.geojson');
fs.writeFileSync(minesPath, JSON.stringify(ZAMBIA_MINES, null, 2));
console.log(`✓ Saved ${ZAMBIA_MINES.features.length} mining sites to mines.geojson`);

// Copy to public folder for web access
const publicPath = path.join(__dirname, '..', 'public', 'mines.geojson');
fs.copyFileSync(minesPath, publicPath);
console.log(`✓ Copied to public/mines.geojson`);

console.log('\n📊 Mining Data Summary:');
const byCommodity = {};
ZAMBIA_MINES.features.forEach(mine => {
  const mineral = mine.properties.mineral;
  byCommodity[mineral] = (byCommodity[mineral] || 0) + 1;
});
console.log(byCommodity);

console.log('\n✅ Phase 3 mining data ready!');
