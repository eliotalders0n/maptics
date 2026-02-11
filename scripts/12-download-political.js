import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data', 'raw');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

console.log('🏛️  Phase 5: Political Landscape\n');

// Political and administrative infrastructure in Zambia
const ZAMBIA_POLITICAL = {
  type: 'FeatureCollection',
  features: [
    // National Government Buildings - Lusaka
    {
      type: 'Feature',
      properties: {
        name: 'State House',
        type: 'state_house',
        category: 'executive',
        importance: 'national',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.2636, -15.4194] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'National Assembly',
        type: 'parliament',
        category: 'legislative',
        importance: 'national',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.2869, -15.4178] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Supreme Court of Zambia',
        type: 'supreme_court',
        category: 'judicial',
        importance: 'national',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.2900, -15.4200] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Ministry of Finance',
        type: 'ministry',
        category: 'executive',
        importance: 'national',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.2850, -15.4160] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Cabinet Office',
        type: 'ministry',
        category: 'executive',
        importance: 'national',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.2880, -15.4180] }
    },

    // Provincial Capitals & Administrative Centers
    {
      type: 'Feature',
      properties: {
        name: 'Lusaka Provincial Administration',
        type: 'provincial_capital',
        category: 'provincial_admin',
        importance: 'provincial',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.2833, -15.4167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Copperbelt Provincial Administration',
        type: 'provincial_capital',
        category: 'provincial_admin',
        importance: 'provincial',
        province: 'Copperbelt',
        capital: 'Ndola'
      },
      geometry: { type: 'Point', coordinates: [28.6333, -12.9583] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Southern Provincial Administration',
        type: 'provincial_capital',
        category: 'provincial_admin',
        importance: 'provincial',
        province: 'Southern',
        capital: 'Choma'
      },
      geometry: { type: 'Point', coordinates: [26.9833, -16.8083] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Eastern Provincial Administration',
        type: 'provincial_capital',
        category: 'provincial_admin',
        importance: 'provincial',
        province: 'Eastern',
        capital: 'Chipata'
      },
      geometry: { type: 'Point', coordinates: [32.6500, -13.6333] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Northern Provincial Administration',
        type: 'provincial_capital',
        category: 'provincial_admin',
        importance: 'provincial',
        province: 'Northern',
        capital: 'Kasama'
      },
      geometry: { type: 'Point', coordinates: [31.1833, -10.2167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'North-Western Provincial Administration',
        type: 'provincial_capital',
        category: 'provincial_admin',
        importance: 'provincial',
        province: 'North-Western',
        capital: 'Solwezi'
      },
      geometry: { type: 'Point', coordinates: [26.3833, -12.1833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Western Provincial Administration',
        type: 'provincial_capital',
        category: 'provincial_admin',
        importance: 'provincial',
        province: 'Western',
        capital: 'Mongu'
      },
      geometry: { type: 'Point', coordinates: [23.1333, -15.2667] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Central Provincial Administration',
        type: 'provincial_capital',
        category: 'provincial_admin',
        importance: 'provincial',
        province: 'Central',
        capital: 'Kabwe'
      },
      geometry: { type: 'Point', coordinates: [28.4461, -14.4469] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Luapula Provincial Administration',
        type: 'provincial_capital',
        category: 'provincial_admin',
        importance: 'provincial',
        province: 'Luapula',
        capital: 'Mansa'
      },
      geometry: { type: 'Point', coordinates: [28.8833, -11.2000] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Muchinga Provincial Administration',
        type: 'provincial_capital',
        category: 'provincial_admin',
        importance: 'provincial',
        province: 'Muchinga',
        capital: 'Chinsali'
      },
      geometry: { type: 'Point', coordinates: [32.0833, -10.5500] }
    },

    // Major Embassies & Diplomatic Missions - Lusaka
    {
      type: 'Feature',
      properties: {
        name: 'US Embassy',
        type: 'embassy',
        category: 'diplomatic',
        importance: 'diplomatic',
        country: 'United States',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.3000, -15.4250] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'UK High Commission',
        type: 'embassy',
        category: 'diplomatic',
        importance: 'diplomatic',
        country: 'United Kingdom',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.3100, -15.4200] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Chinese Embassy',
        type: 'embassy',
        category: 'diplomatic',
        importance: 'diplomatic',
        country: 'China',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.3150, -15.4300] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'South African High Commission',
        type: 'embassy',
        category: 'diplomatic',
        importance: 'diplomatic',
        country: 'South Africa',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.3050, -15.4350] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'EU Delegation',
        type: 'embassy',
        category: 'diplomatic',
        importance: 'diplomatic',
        country: 'European Union',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.3200, -15.4280] }
    },

    // Key Government Institutions
    {
      type: 'Feature',
      properties: {
        name: 'Electoral Commission of Zambia',
        type: 'government_institution',
        category: 'electoral',
        importance: 'national',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.2920, -15.4150] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Anti-Corruption Commission',
        type: 'government_institution',
        category: 'oversight',
        importance: 'national',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.2950, -15.4220] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Bank of Zambia',
        type: 'government_institution',
        category: 'financial',
        importance: 'national',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.2800, -15.4140] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Zambia Revenue Authority HQ',
        type: 'government_institution',
        category: 'revenue',
        importance: 'national',
        province: 'Lusaka'
      },
      geometry: { type: 'Point', coordinates: [28.2870, -15.4190] }
    },

    // District Administrative Centers (Selected Major Districts)
    {
      type: 'Feature',
      properties: {
        name: 'Livingstone District Administration',
        type: 'district_admin',
        category: 'district_admin',
        importance: 'district',
        province: 'Southern'
      },
      geometry: { type: 'Point', coordinates: [25.8500, -17.8500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kitwe District Administration',
        type: 'district_admin',
        category: 'district_admin',
        importance: 'district',
        province: 'Copperbelt'
      },
      geometry: { type: 'Point', coordinates: [28.2167, -12.8167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Monze District Administration',
        type: 'district_admin',
        category: 'district_admin',
        importance: 'district',
        province: 'Southern'
      },
      geometry: { type: 'Point', coordinates: [27.4833, -16.2833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Mpika District Administration',
        type: 'district_admin',
        category: 'district_admin',
        importance: 'district',
        province: 'Muchinga'
      },
      geometry: { type: 'Point', coordinates: [31.4500, -11.8333] }
    }
  ]
};

const politicalPath = path.join(DATA_DIR, 'political.geojson');
fs.writeFileSync(politicalPath, JSON.stringify(ZAMBIA_POLITICAL, null, 2));
console.log(`✓ Saved ${ZAMBIA_POLITICAL.features.length} political sites`);

const publicPath = path.join(__dirname, '..', 'public', 'political.geojson');
fs.copyFileSync(politicalPath, publicPath);
console.log('✓ Copied to public/political.geojson');

console.log('\n📊 Political Landscape Summary:');
const byCategory = {};
ZAMBIA_POLITICAL.features.forEach(site => {
  const category = site.properties.category;
  byCategory[category] = (byCategory[category] || 0) + 1;
});
console.log(byCategory);

console.log('\n✅ Phase 5 political landscape data ready!');
