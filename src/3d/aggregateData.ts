/**
 * Aggregate national statistics for Zambia
 */

export interface ElectoralStats {
  dominantParty: string;
  voteShare: number;
  voterTurnout: number;
  apathy: 'Low' | 'Moderate' | 'High';
}

export interface NationalStats {
  totalPopulation: number;
  totalArea: number;
  totalGDP: number;
  provinces: number;
  cities: number;
  gdpGrowth: number;
  urbanizationRate: number;
  literacyRate: number;
  miningContribution: number;
  agricultureContribution: number;
}

export const zambiaStats: NationalStats = {
  totalPopulation: 19610769,
  totalArea: 752612,
  totalGDP: 29800, // USD millions
  provinces: 10,
  cities: 89,
  gdpGrowth: 4.2,
  urbanizationRate: 45.2,
  literacyRate: 86.7,
  miningContribution: 12.3,
  agricultureContribution: 3.2,
};

export interface ProvinceStats {
  name: string;
  population: number;
  area: number;
  gdp: number;
  gdpGrowth: number;
  unemployment: number;
  literacy: number;
  urbanization: number;
  mainSectors: Array<{ name: string; percentage: number; color: string }>;
  keyMetrics: Array<{ label: string; value: string; trend: number }>;
}

export const provinceStatsMap: Record<string, ProvinceStats> = {
  Lusaka: {
    name: 'Lusaka',
    population: 3079964,
    area: 21896,
    gdp: 8500,
    gdpGrowth: 5.8,
    unemployment: 12.3,
    literacy: 92.1,
    urbanization: 78.4,
    mainSectors: [
      { name: 'Services', percentage: 42, color: '#FFB162' },
      { name: 'Finance', percentage: 28, color: '#A35139' },
      { name: 'Manufacturing', percentage: 18, color: '#FFB162' },
      { name: 'Trade', percentage: 12, color: '#A35139' },
    ],
    keyMetrics: [
      { label: 'GDP per capita', value: '$2,761', trend: 4.2 },
      { label: 'Employment rate', value: '87.7%', trend: 2.1 },
      { label: 'Investment growth', value: '+12.4%', trend: 8.3 },
    ],
  },
  Copperbelt: {
    name: 'Copperbelt',
    population: 2362789,
    area: 31328,
    gdp: 7200,
    gdpGrowth: 3.2,
    unemployment: 15.8,
    literacy: 88.3,
    urbanization: 72.1,
    mainSectors: [
      { name: 'Mining', percentage: 52, color: '#FFB162' },
      { name: 'Manufacturing', percentage: 24, color: '#A35139' },
      { name: 'Trade', percentage: 14, color: '#FFB162' },
      { name: 'Services', percentage: 10, color: '#A35139' },
    ],
    keyMetrics: [
      { label: 'Copper production', value: '820K tons', trend: -2.3 },
      { label: 'Industrial output', value: '+8.2%', trend: 5.1 },
      { label: 'Export value', value: '$4.2B', trend: 3.8 },
    ],
  },
  Southern: {
    name: 'Southern',
    population: 1907584,
    area: 85823,
    gdp: 3800,
    gdpGrowth: 6.1,
    unemployment: 11.2,
    literacy: 85.6,
    urbanization: 38.7,
    mainSectors: [
      { name: 'Tourism', percentage: 38, color: '#FFB162' },
      { name: 'Agriculture', percentage: 32, color: '#A35139' },
      { name: 'Energy', percentage: 20, color: '#FFB162' },
      { name: 'Trade', percentage: 10, color: '#A35139' },
    ],
    keyMetrics: [
      { label: 'Tourist arrivals', value: '1.2M/year', trend: 12.5 },
      { label: 'Power generation', value: '2,400 MW', trend: 0.8 },
      { label: 'Crop yield index', value: '142', trend: 7.2 },
    ],
  },
  Eastern: {
    name: 'Eastern',
    population: 1892996,
    area: 51476,
    gdp: 2400,
    gdpGrowth: 4.8,
    unemployment: 18.3,
    literacy: 81.2,
    urbanization: 28.4,
    mainSectors: [
      { name: 'Agriculture', percentage: 48, color: '#FFB162' },
      { name: 'Trade', percentage: 28, color: '#A35139' },
      { name: 'Manufacturing', percentage: 14, color: '#FFB162' },
      { name: 'Services', percentage: 10, color: '#A35139' },
    ],
    keyMetrics: [
      { label: 'Cotton exports', value: '$180M', trend: 8.4 },
      { label: 'Border trade', value: '$420M', trend: 15.2 },
      { label: 'Food production', value: '890K tons', trend: 6.1 },
    ],
  },
  Central: {
    name: 'Central',
    population: 1543454,
    area: 94394,
    gdp: 2100,
    gdpGrowth: 3.9,
    unemployment: 16.7,
    literacy: 83.8,
    urbanization: 35.2,
    mainSectors: [
      { name: 'Agriculture', percentage: 42, color: '#FFB162' },
      { name: 'Mining', percentage: 28, color: '#A35139' },
      { name: 'Manufacturing', percentage: 18, color: '#FFB162' },
      { name: 'Services', percentage: 12, color: '#A35139' },
    ],
    keyMetrics: [
      { label: 'Maize production', value: '620K tons', trend: 4.7 },
      { label: 'Mining output', value: '$240M', trend: -1.2 },
      { label: 'Road network', value: '4,200 km', trend: 2.8 },
    ],
  },
  Northern: {
    name: 'Northern',
    population: 1310559,
    area: 77650,
    gdp: 1600,
    gdpGrowth: 3.5,
    unemployment: 19.2,
    literacy: 79.4,
    urbanization: 24.8,
    mainSectors: [
      { name: 'Agriculture', percentage: 52, color: '#FFB162' },
      { name: 'Fishing', percentage: 24, color: '#A35139' },
      { name: 'Forestry', percentage: 14, color: '#FFB162' },
      { name: 'Trade', percentage: 10, color: '#A35139' },
    ],
    keyMetrics: [
      { label: 'Fish production', value: '45K tons', trend: 5.3 },
      { label: 'Forest reserves', value: '28,400 km²', trend: -0.8 },
      { label: 'Crop diversity', value: '24 species', trend: 3.1 },
    ],
  },
  Luapula: {
    name: 'Luapula',
    population: 1156661,
    area: 50567,
    gdp: 1400,
    gdpGrowth: 4.1,
    unemployment: 21.4,
    literacy: 77.9,
    urbanization: 22.3,
    mainSectors: [
      { name: 'Fishing', percentage: 44, color: '#FFB162' },
      { name: 'Agriculture', percentage: 36, color: '#A35139' },
      { name: 'Trade', percentage: 12, color: '#FFB162' },
      { name: 'Services', percentage: 8, color: '#A35139' },
    ],
    keyMetrics: [
      { label: 'Lake fisheries', value: '52K tons', trend: 6.8 },
      { label: 'Cassava output', value: '380K tons', trend: 4.2 },
      { label: 'Border crossings', value: '420K/year', trend: 9.1 },
    ],
  },
  'North-Western': {
    name: 'North-Western',
    population: 892056,
    area: 125826,
    gdp: 3200,
    gdpGrowth: 7.8,
    unemployment: 14.2,
    literacy: 82.1,
    urbanization: 32.6,
    mainSectors: [
      { name: 'Mining', percentage: 58, color: '#FFB162' },
      { name: 'Agriculture', percentage: 22, color: '#A35139' },
      { name: 'Forestry', percentage: 12, color: '#FFB162' },
      { name: 'Services', percentage: 8, color: '#A35139' },
    ],
    keyMetrics: [
      { label: 'Copper reserves', value: '42M tons', trend: 0.0 },
      { label: 'Mining investment', value: '$1.8B', trend: 18.4 },
      { label: 'Employment growth', value: '+6.2%', trend: 12.1 },
    ],
  },
  Western: {
    name: 'Western',
    population: 1060189,
    area: 126386,
    gdp: 1200,
    gdpGrowth: 3.2,
    unemployment: 22.8,
    literacy: 76.3,
    urbanization: 18.9,
    mainSectors: [
      { name: 'Agriculture', percentage: 48, color: '#FFB162' },
      { name: 'Fishing', percentage: 26, color: '#A35139' },
      { name: 'Forestry', percentage: 16, color: '#FFB162' },
      { name: 'Tourism', percentage: 10, color: '#A35139' },
    ],
    keyMetrics: [
      { label: 'Flood plain area', value: '12,000 km²', trend: 0.0 },
      { label: 'Cattle population', value: '280K head', trend: 2.4 },
      { label: 'Rice production', value: '42K tons', trend: 8.7 },
    ],
  },
  Muchinga: {
    name: 'Muchinga',
    population: 885927,
    area: 87806,
    gdp: 900,
    gdpGrowth: 4.5,
    unemployment: 20.1,
    literacy: 78.6,
    urbanization: 21.4,
    mainSectors: [
      { name: 'Agriculture', percentage: 54, color: '#FFB162' },
      { name: 'Forestry', percentage: 24, color: '#A35139' },
      { name: 'Tourism', percentage: 14, color: '#FFB162' },
      { name: 'Trade', percentage: 8, color: '#A35139' },
    ],
    keyMetrics: [
      { label: 'National parks', value: '4 parks', trend: 0.0 },
      { label: 'Wildlife tourism', value: '$24M', trend: 14.2 },
      { label: 'Forest coverage', value: '62%', trend: -1.4 },
    ],
  },
};

// Electoral statistics by province
export const electoralStatsMap: Record<string, ElectoralStats> = {
  Lusaka: {
    dominantParty: 'UPND',
    voteShare: 52.3,
    voterTurnout: 74.2,
    apathy: 'Low',
  },
  Copperbelt: {
    dominantParty: 'UPND',
    voteShare: 48.7,
    voterTurnout: 68.5,
    apathy: 'Moderate',
  },
  Southern: {
    dominantParty: 'PF',
    voteShare: 51.2,
    voterTurnout: 65.3,
    apathy: 'Moderate',
  },
  Eastern: {
    dominantParty: 'PF',
    voteShare: 53.1,
    voterTurnout: 62.8,
    apathy: 'Moderate',
  },
  Central: {
    dominantParty: 'PF',
    voteShare: 54.6,
    voterTurnout: 59.4,
    apathy: 'High',
  },
  Northern: {
    dominantParty: 'UPND',
    voteShare: 49.8,
    voterTurnout: 61.2,
    apathy: 'Moderate',
  },
  Luapula: {
    dominantParty: 'UPND',
    voteShare: 51.5,
    voterTurnout: 58.6,
    apathy: 'High',
  },
  'North-Western': {
    dominantParty: 'UPND',
    voteShare: 55.2,
    voterTurnout: 71.3,
    apathy: 'Low',
  },
  Western: {
    dominantParty: 'PF',
    voteShare: 50.4,
    voterTurnout: 56.7,
    apathy: 'High',
  },
  Muchinga: {
    dominantParty: 'PF',
    voteShare: 52.9,
    voterTurnout: 60.1,
    apathy: 'Moderate',
  },
};
