/**
 * Province data for ZambiaLens 3D
 * Contains detailed information about each province
 */

export interface ProvinceData {
  name: string;
  capital: string;
  population: number;
  area: number; // in km²
  gdp: number; // in USD millions
  mainIndustries: string[];
  keyFacts: string[];
  color: string; // Highlight color for the province
}

export const provinceDataMap: Record<string, ProvinceData> = {
  Lusaka: {
    name: 'Lusaka',
    capital: 'Lusaka',
    population: 3079964,
    area: 21896,
    gdp: 8500,
    mainIndustries: ['Finance', 'Retail', 'Manufacturing', 'Services'],
    keyFacts: [
      'National capital and largest city',
      'Economic and administrative center',
      'Fastest growing province',
    ],
    color: '#3498db',
  },
  Copperbelt: {
    name: 'Copperbelt',
    capital: 'Ndola',
    population: 2362789,
    area: 31328,
    gdp: 7200,
    mainIndustries: ['Mining', 'Manufacturing', 'Trade'],
    keyFacts: [
      'Copper mining heartland',
      'Second most populous province',
      'Industrial powerhouse',
    ],
    color: '#e67e22',
  },
  'Southern': {
    name: 'Southern',
    capital: 'Livingstone',
    population: 1907584,
    area: 85823,
    gdp: 3800,
    mainIndustries: ['Tourism', 'Agriculture', 'Hydropower'],
    keyFacts: [
      'Home to Victoria Falls',
      'Major agricultural region',
      'Tourism hub',
    ],
    color: '#2ecc71',
  },
  Eastern: {
    name: 'Eastern',
    capital: 'Chipata',
    population: 1892996,
    area: 51476,
    gdp: 2400,
    mainIndustries: ['Agriculture', 'Cross-border Trade'],
    keyFacts: [
      'Gateway to Malawi and Mozambique',
      'Cotton and tobacco production',
      'Rich in wildlife',
    ],
    color: '#9b59b6',
  },
  Central: {
    name: 'Central',
    capital: 'Kabwe',
    population: 1543454,
    area: 94394,
    gdp: 2100,
    mainIndustries: ['Agriculture', 'Mining'],
    keyFacts: [
      'Historic mining town',
      'Agricultural breadbasket',
      'Strategic location',
    ],
    color: '#f39c12',
  },
  Northern: {
    name: 'Northern',
    capital: 'Kasama',
    population: 1310559,
    area: 77650,
    gdp: 1600,
    mainIndustries: ['Agriculture', 'Fishing'],
    keyFacts: [
      'Lake Tanganyika access',
      'Rich in forests',
      'Cultural heritage',
    ],
    color: '#1abc9c',
  },
  Luapula: {
    name: 'Luapula',
    capital: 'Mansa',
    population: 1156661,
    area: 50567,
    gdp: 1400,
    mainIndustries: ['Fishing', 'Agriculture'],
    keyFacts: [
      'Lake Mweru fishing industry',
      'Border with DR Congo',
      'Cassava production hub',
    ],
    color: '#16a085',
  },
  'North-Western': {
    name: 'North-Western',
    capital: 'Solwezi',
    population: 892056,
    area: 125826,
    gdp: 3200,
    mainIndustries: ['Mining', 'Agriculture'],
    keyFacts: [
      'Emerging copper province',
      'Large scale mining investments',
      'Vast forest reserves',
    ],
    color: '#d35400',
  },
  Western: {
    name: 'Western',
    capital: 'Mongu',
    population: 1060189,
    area: 126386,
    gdp: 1200,
    mainIndustries: ['Agriculture', 'Fishing', 'Forestry'],
    keyFacts: [
      'Barotseland cultural region',
      'Zambezi floodplains',
      'Kuomboka ceremony',
    ],
    color: '#8e44ad',
  },
  Muchinga: {
    name: 'Muchinga',
    capital: 'Chinsali',
    population: 885927,
    area: 87806,
    gdp: 900,
    mainIndustries: ['Agriculture', 'Forestry'],
    keyFacts: [
      'Youngest province (created 2011)',
      'North Luangwa National Park',
      'Mountainous terrain',
    ],
    color: '#27ae60',
  },
};

// Helper function to get province data
export function getProvinceData(provinceName: string): ProvinceData | null {
  return provinceDataMap[provinceName] || null;
}

// Format numbers with commas
export function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}
