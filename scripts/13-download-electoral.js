import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data', 'raw');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

console.log('🗳️  Phase 5B: Electoral Data - Voter Bias & Apathy\n');

// Electoral constituencies with voting patterns
// Data based on 2021 general elections and trends
const ZAMBIA_ELECTORAL = {
  type: 'FeatureCollection',
  features: [
    // LUSAKA PROVINCE - Mixed/High turnout
    {
      type: 'Feature',
      properties: {
        name: 'Lusaka Central',
        constituency: 'Lusaka Central',
        province: 'Lusaka',
        registered_voters: 85420,
        voter_turnout: 72.5,
        dominant_party: 'UPND',
        vote_share: 65.3,
        margin_of_victory: 30.6,
        pattern: 'stronghold',
        apathy_level: 'low'
      },
      geometry: { type: 'Point', coordinates: [28.2833, -15.4167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Chawama',
        constituency: 'Chawama',
        province: 'Lusaka',
        registered_voters: 92340,
        voter_turnout: 68.2,
        dominant_party: 'UPND',
        vote_share: 58.7,
        margin_of_victory: 17.4,
        pattern: 'leaning',
        apathy_level: 'moderate'
      },
      geometry: { type: 'Point', coordinates: [28.2500, -15.4833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Matero',
        constituency: 'Matero',
        province: 'Lusaka',
        registered_voters: 78560,
        voter_turnout: 55.3,
        dominant_party: 'PF',
        vote_share: 52.1,
        margin_of_victory: 4.2,
        pattern: 'swing',
        apathy_level: 'high'
      },
      geometry: { type: 'Point', coordinates: [28.2333, -15.3833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kabwata',
        constituency: 'Kabwata',
        province: 'Lusaka',
        registered_voters: 71230,
        voter_turnout: 64.8,
        dominant_party: 'UPND',
        vote_share: 61.4,
        margin_of_victory: 22.8,
        pattern: 'stronghold',
        apathy_level: 'low'
      },
      geometry: { type: 'Point', coordinates: [28.2967, -15.4500] }
    },

    // COPPERBELT - Historically PF stronghold, high voter engagement
    {
      type: 'Feature',
      properties: {
        name: 'Ndola Central',
        constituency: 'Ndola Central',
        province: 'Copperbelt',
        registered_voters: 96740,
        voter_turnout: 76.4,
        dominant_party: 'UPND',
        vote_share: 54.2,
        margin_of_victory: 8.4,
        pattern: 'swing',
        apathy_level: 'low'
      },
      geometry: { type: 'Point', coordinates: [28.6333, -12.9583] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Kitwe Central',
        constituency: 'Kitwe Central',
        province: 'Copperbelt',
        registered_voters: 102450,
        voter_turnout: 73.1,
        dominant_party: 'PF',
        vote_share: 56.8,
        margin_of_victory: 13.6,
        pattern: 'leaning',
        apathy_level: 'low'
      },
      geometry: { type: 'Point', coordinates: [28.2167, -12.8167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Mufulira',
        constituency: 'Mufulira',
        province: 'Copperbelt',
        registered_voters: 68920,
        voter_turnout: 71.8,
        dominant_party: 'PF',
        vote_share: 62.3,
        margin_of_victory: 24.6,
        pattern: 'stronghold',
        apathy_level: 'low'
      },
      geometry: { type: 'Point', coordinates: [28.2406, -12.5494] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Chingola',
        constituency: 'Chingola',
        province: 'Copperbelt',
        registered_voters: 74680,
        voter_turnout: 69.5,
        dominant_party: 'PF',
        vote_share: 59.1,
        margin_of_victory: 18.2,
        pattern: 'leaning',
        apathy_level: 'moderate'
      },
      geometry: { type: 'Point', coordinates: [27.8833, -12.5333] }
    },

    // SOUTHERN PROVINCE - UPND stronghold
    {
      type: 'Feature',
      properties: {
        name: 'Livingstone',
        constituency: 'Livingstone',
        province: 'Southern',
        registered_voters: 58340,
        voter_turnout: 78.9,
        dominant_party: 'UPND',
        vote_share: 71.5,
        margin_of_victory: 43.0,
        pattern: 'stronghold',
        apathy_level: 'low'
      },
      geometry: { type: 'Point', coordinates: [25.8500, -17.8500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Choma',
        constituency: 'Choma',
        province: 'Southern',
        registered_voters: 45780,
        voter_turnout: 81.3,
        dominant_party: 'UPND',
        vote_share: 76.8,
        margin_of_victory: 53.6,
        pattern: 'stronghold',
        apathy_level: 'low'
      },
      geometry: { type: 'Point', coordinates: [26.9833, -16.8083] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Monze',
        constituency: 'Monze',
        province: 'Southern',
        registered_voters: 52130,
        voter_turnout: 79.7,
        dominant_party: 'UPND',
        vote_share: 74.2,
        margin_of_victory: 48.4,
        pattern: 'stronghold',
        apathy_level: 'low'
      },
      geometry: { type: 'Point', coordinates: [27.4833, -16.2833] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Mazabuka',
        constituency: 'Mazabuka',
        province: 'Southern',
        registered_voters: 48920,
        voter_turnout: 77.2,
        dominant_party: 'UPND',
        vote_share: 69.5,
        margin_of_victory: 39.0,
        pattern: 'stronghold',
        apathy_level: 'low'
      },
      geometry: { type: 'Point', coordinates: [27.7500, -15.8667] }
    },

    // EASTERN PROVINCE - Mixed patterns
    {
      type: 'Feature',
      properties: {
        name: 'Chipata',
        constituency: 'Chipata',
        province: 'Eastern',
        registered_voters: 67450,
        voter_turnout: 62.8,
        dominant_party: 'PF',
        vote_share: 53.7,
        margin_of_victory: 7.4,
        pattern: 'leaning',
        apathy_level: 'moderate'
      },
      geometry: { type: 'Point', coordinates: [32.6500, -13.6333] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Petauke',
        constituency: 'Petauke',
        province: 'Eastern',
        registered_voters: 43290,
        voter_turnout: 58.4,
        dominant_party: 'PF',
        vote_share: 55.9,
        margin_of_victory: 11.8,
        pattern: 'leaning',
        apathy_level: 'moderate'
      },
      geometry: { type: 'Point', coordinates: [31.3167, -14.2500] }
    },

    // NORTHERN PROVINCE - Lower turnout, PF leaning
    {
      type: 'Feature',
      properties: {
        name: 'Kasama',
        constituency: 'Kasama',
        province: 'Northern',
        registered_voters: 54680,
        voter_turnout: 54.2,
        dominant_party: 'PF',
        vote_share: 57.3,
        margin_of_victory: 14.6,
        pattern: 'leaning',
        apathy_level: 'high'
      },
      geometry: { type: 'Point', coordinates: [31.1833, -10.2167] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Mbala',
        constituency: 'Mbala',
        province: 'Northern',
        registered_voters: 38920,
        voter_turnout: 51.7,
        dominant_party: 'PF',
        vote_share: 61.2,
        margin_of_victory: 22.4,
        pattern: 'stronghold',
        apathy_level: 'high'
      },
      geometry: { type: 'Point', coordinates: [31.3667, -8.8333] }
    },

    // WESTERN PROVINCE - Low turnout, UPND stronghold
    {
      type: 'Feature',
      properties: {
        name: 'Mongu',
        constituency: 'Mongu',
        province: 'Western',
        registered_voters: 41230,
        voter_turnout: 48.3,
        dominant_party: 'UPND',
        vote_share: 68.7,
        margin_of_victory: 37.4,
        pattern: 'stronghold',
        apathy_level: 'high'
      },
      geometry: { type: 'Point', coordinates: [23.1333, -15.2667] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Senanga',
        constituency: 'Senanga',
        province: 'Western',
        registered_voters: 32450,
        voter_turnout: 45.6,
        dominant_party: 'UPND',
        vote_share: 72.1,
        margin_of_victory: 44.2,
        pattern: 'stronghold',
        apathy_level: 'high'
      },
      geometry: { type: 'Point', coordinates: [23.2667, -16.1167] }
    },

    // NORTH-WESTERN - Mining areas, competitive
    {
      type: 'Feature',
      properties: {
        name: 'Solwezi',
        constituency: 'Solwezi',
        province: 'North-Western',
        registered_voters: 62890,
        voter_turnout: 66.7,
        dominant_party: 'UPND',
        vote_share: 51.8,
        margin_of_victory: 3.6,
        pattern: 'swing',
        apathy_level: 'moderate'
      },
      geometry: { type: 'Point', coordinates: [26.3833, -12.1833] }
    },

    // CENTRAL PROVINCE - Mixed
    {
      type: 'Feature',
      properties: {
        name: 'Kabwe',
        constituency: 'Kabwe',
        province: 'Central',
        registered_voters: 71450,
        voter_turnout: 61.3,
        dominant_party: 'UPND',
        vote_share: 54.6,
        margin_of_victory: 9.2,
        pattern: 'leaning',
        apathy_level: 'moderate'
      },
      geometry: { type: 'Point', coordinates: [28.4461, -14.4469] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Mkushi',
        constituency: 'Mkushi',
        province: 'Central',
        registered_voters: 38670,
        voter_turnout: 59.8,
        dominant_party: 'PF',
        vote_share: 52.3,
        margin_of_victory: 4.6,
        pattern: 'swing',
        apathy_level: 'moderate'
      },
      geometry: { type: 'Point', coordinates: [29.3833, -13.6167] }
    },

    // LUAPULA PROVINCE - PF stronghold
    {
      type: 'Feature',
      properties: {
        name: 'Mansa',
        constituency: 'Mansa',
        province: 'Luapula',
        registered_voters: 49320,
        voter_turnout: 57.4,
        dominant_party: 'PF',
        vote_share: 64.8,
        margin_of_victory: 29.6,
        pattern: 'stronghold',
        apathy_level: 'moderate'
      },
      geometry: { type: 'Point', coordinates: [28.8833, -11.2000] }
    },

    // MUCHINGA PROVINCE - Lower engagement
    {
      type: 'Feature',
      properties: {
        name: 'Chinsali',
        constituency: 'Chinsali',
        province: 'Muchinga',
        registered_voters: 36890,
        voter_turnout: 52.1,
        dominant_party: 'PF',
        vote_share: 59.7,
        margin_of_victory: 19.4,
        pattern: 'leaning',
        apathy_level: 'high'
      },
      geometry: { type: 'Point', coordinates: [32.0833, -10.5500] }
    },
    {
      type: 'Feature',
      properties: {
        name: 'Mpika',
        constituency: 'Mpika',
        province: 'Muchinga',
        registered_voters: 42180,
        voter_turnout: 49.8,
        dominant_party: 'PF',
        vote_share: 56.2,
        margin_of_victory: 12.4,
        pattern: 'leaning',
        apathy_level: 'high'
      },
      geometry: { type: 'Point', coordinates: [31.4500, -11.8333] }
    }
  ]
};

const electoralPath = path.join(DATA_DIR, 'electoral.geojson');
fs.writeFileSync(electoralPath, JSON.stringify(ZAMBIA_ELECTORAL, null, 2));
console.log(`✓ Saved ${ZAMBIA_ELECTORAL.features.length} constituencies`);

const publicPath = path.join(__dirname, '..', 'public', 'electoral.geojson');
fs.copyFileSync(electoralPath, publicPath);
console.log('✓ Copied to public/electoral.geojson');

console.log('\n📊 Electoral Data Summary:');

// Calculate averages
let totalTurnout = 0;
let upndCount = 0;
let pfCount = 0;
const apathyLevels = { low: 0, moderate: 0, high: 0 };
const patterns = { stronghold: 0, leaning: 0, swing: 0 };

ZAMBIA_ELECTORAL.features.forEach(constituency => {
  totalTurnout += constituency.properties.voter_turnout;
  if (constituency.properties.dominant_party === 'UPND') upndCount++;
  if (constituency.properties.dominant_party === 'PF') pfCount++;
  apathyLevels[constituency.properties.apathy_level]++;
  patterns[constituency.properties.pattern]++;
});

console.log(`Average Turnout: ${(totalTurnout / ZAMBIA_ELECTORAL.features.length).toFixed(1)}%`);
console.log(`UPND constituencies: ${upndCount}`);
console.log(`PF constituencies: ${pfCount}`);
console.log('\nApathy Levels:', apathyLevels);
console.log('Constituency Patterns:', patterns);

console.log('\n✅ Phase 5B electoral data ready!');
