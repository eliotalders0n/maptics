/**
 * Data Service for ZambiaLens 3D
 *
 * Loads and aggregates real geospatial data from GeoJSON files
 */

interface FeatureCollection {
  type: string;
  features: Array<{
    type: string;
    geometry: any;
    properties: Record<string, any>;
  }>;
}

interface DataStats {
  mining: {
    totalMines: number;
    operational: number;
    byMineral: Record<string, number>;
    byProvince: Record<string, number>;
  };
  energy: {
    totalFacilities: number;
    totalCapacity: number;
    byType: Record<string, number>;
    byProvince: Record<string, number>;
  };
  agriculture: {
    totalFacilities: number;
    byType: Record<string, number>;
    byProvince: Record<string, number>;
  };
  protectedAreas: {
    totalParks: number;
    totalArea: number;
    byProvince: Record<string, number>;
  };
  political: {
    totalInstitutions: number;
    byType: Record<string, number>;
    provincialCapitals: number;
  };
  electoral: {
    totalConstituencies: number;
    totalRegisteredVoters: number;
    averageTurnout: number;
    byPattern: Record<string, number>;
  };
  economicZones: {
    totalZones: number;
    totalArea: number;
    byType: Record<string, number>;
  };
  transportation: {
    totalFacilities: number;
    borderCrossings: number;
    railways: number;
    bridges: number;
  };
  cities: {
    totalCities: number;
    totalPopulation: number;
    byProvince: Record<string, number>;
  };
  provinces: {
    totalProvinces: number;
    names: string[];
  };
}

class DataService {
  private cache: Map<string, FeatureCollection> = new Map();
  private stats: DataStats | null = null;

  async loadGeoJSON(path: string): Promise<FeatureCollection> {
    if (this.cache.has(path)) {
      return this.cache.get(path)!;
    }

    try {
      const response = await fetch(path);
      if (!response.ok) {
        throw new Error(`Failed to load ${path}: ${response.statusText}`);
      }
      const data = await response.json();
      this.cache.set(path, data);
      return data;
    } catch (error) {
      console.error(`Error loading GeoJSON from ${path}:`, error);
      throw error;
    }
  }

  async getStats(): Promise<DataStats> {
    if (this.stats) {
      return this.stats;
    }

    try {
      // Load all data files
      const [
        mines,
        energy,
        agriculture,
        protectedAreas,
        political,
        electoral,
        economicZones,
        transportation,
        cities,
        provinces,
      ] = await Promise.all([
        this.loadGeoJSON('/mines.geojson'),
        this.loadGeoJSON('/energy.geojson'),
        this.loadGeoJSON('/agriculture.geojson'),
        this.loadGeoJSON('/protected_areas.geojson'),
        this.loadGeoJSON('/political.geojson'),
        this.loadGeoJSON('/electoral.geojson'),
        this.loadGeoJSON('/economic_zones.geojson'),
        this.loadGeoJSON('/transportation.geojson'),
        this.loadGeoJSON('/cities.geojson'),
        this.loadGeoJSON('/provincial_boundaries.geojson'),
      ]);

      // Aggregate mining data
      const miningStats = {
        totalMines: mines.features.length,
        operational: mines.features.filter(f => f.properties.status !== 'Closed').length,
        byMineral: this.countByProperty(mines, 'mineral'),
        byProvince: this.countByProperty(mines, 'province'),
      };

      // Aggregate energy data
      const energyStats = {
        totalFacilities: energy.features.length,
        totalCapacity: energy.features.reduce((sum, f) => sum + (parseFloat(f.properties.capacity_mw) || 0), 0),
        byType: this.countByProperty(energy, 'type'),
        byProvince: this.countByProperty(energy, 'province'),
      };

      // Aggregate agriculture data
      const agricultureStats = {
        totalFacilities: agriculture.features.length,
        byType: this.countByProperty(agriculture, 'type'),
        byProvince: this.countByProperty(agriculture, 'province'),
      };

      // Aggregate protected areas data
      const protectedAreasStats = {
        totalParks: protectedAreas.features.length,
        totalArea: protectedAreas.features.reduce((sum, f) => sum + (parseFloat(f.properties.area_km2) || 0), 0),
        byProvince: this.countByProperty(protectedAreas, 'province'),
      };

      // Aggregate political data
      const politicalStats = {
        totalInstitutions: political.features.length,
        byType: this.countByProperty(political, 'type'),
        provincialCapitals: political.features.filter(f => f.properties.category === 'Provincial Government').length,
      };

      // Aggregate electoral data
      const electoralVoters = electoral.features.reduce((sum, f) => sum + (parseInt(f.properties.registered_voters) || 0), 0);
      const electoralTurnout = electoral.features.reduce((sum, f) => sum + (parseFloat(f.properties.turnout_percent) || 0), 0);
      const electoralStats = {
        totalConstituencies: electoral.features.length,
        totalRegisteredVoters: electoralVoters,
        averageTurnout: electoral.features.length > 0 ? electoralTurnout / electoral.features.length : 0,
        byPattern: this.countByProperty(electoral, 'voting_pattern'),
      };

      // Aggregate economic zones data
      const economicZonesStats = {
        totalZones: economicZones.features.length,
        totalArea: economicZones.features.reduce((sum, f) => sum + (parseFloat(f.properties.size_hectares) || 0), 0),
        byType: this.countByProperty(economicZones, 'type'),
      };

      // Aggregate transportation data
      const transportationStats = {
        totalFacilities: transportation.features.length,
        borderCrossings: transportation.features.filter(f => f.properties.type === 'border_crossing').length,
        railways: transportation.features.filter(f => f.properties.type === 'railway_station').length,
        bridges: transportation.features.filter(f => f.properties.type === 'bridge').length,
      };

      // Aggregate cities data
      // Map cities to provinces based on known mappings (since cities.geojson doesn't have province field)
      const cityProvinceMap: Record<string, string> = {
        'Lusaka': 'Lusaka', 'Chilanga': 'Lusaka', 'Chongwe': 'Lusaka', 'Kafue': 'Lusaka', 'Chisamba': 'Lusaka',
        'Ndola': 'Copperbelt', 'Kitwe': 'Copperbelt', 'Chingola': 'Copperbelt', 'Luanshya': 'Copperbelt', 'Kalulushi': 'Copperbelt', 'Mufulira': 'Copperbelt', 'Chambishi': 'Copperbelt', 'Chililabombwe': 'Copperbelt',
        'Livingstone': 'Southern', 'Choma': 'Southern', 'Monze': 'Southern', 'Kalomo': 'Southern', 'Zimba': 'Southern', 'Pemba': 'Southern', 'Muzoka': 'Southern', 'Kaleya': 'Southern', 'Chirundu': 'Southern',
        'Chipata': 'Eastern', 'Lundazi': 'Eastern', 'Petauke': 'Eastern', 'Katete': 'Eastern',
        'Kasama': 'Northern', 'Mbala': 'Northern', 'Mpulungu': 'Northern', 'Mporokoso': 'Northern', 'Isoka': 'Northern', 'Luwingu': 'Northern',
        'Mansa': 'Luapula', 'Samfya': 'Luapula', 'Nchelenge': 'Luapula', 'Kawambwa': 'Luapula',
        'Kabwe': 'Central', 'Kapiri Mposhi': 'Central', 'Mkushi': 'Central', 'Serenje': 'Central', 'Mumbwa': 'Central', 'Chibombo': 'Central',
        'Solwezi': 'North-Western', 'Mwinilunga': 'North-Western', 'Zambezi': 'North-Western', 'Kabompo': 'North-Western', 'Kasempa': 'North-Western', 'Chavuma': 'North-Western',
        'Mongu': 'Western', 'Senanga': 'Western', 'Kaoma': 'Western', 'Limulunga': 'Western', 'Lukulu': 'Western',
        'Chinsali': 'Muchinga', 'Mpika': 'Muchinga', 'Nakonde': 'Muchinga', 'Isoka': 'Muchinga'
      };

      const citiesPopulation = cities.features.reduce((sum, f) => sum + (parseInt(f.properties.population) || 0), 0);
      const citiesByProvince: Record<string, number> = {};

      cities.features.forEach(city => {
        const cityName = city.properties.name;
        const province = cityProvinceMap[cityName] || 'Unknown';
        citiesByProvince[province] = (citiesByProvince[province] || 0) + 1;
      });

      const citiesStats = {
        totalCities: cities.features.length,
        totalPopulation: citiesPopulation,
        byProvince: citiesByProvince,
      };

      // Aggregate provinces data
      const provincesStats = {
        totalProvinces: provinces.features.length,
        names: provinces.features.map(f => f.properties.NAME_1 || f.properties.name).filter(Boolean),
      };

      this.stats = {
        mining: miningStats,
        energy: energyStats,
        agriculture: agricultureStats,
        protectedAreas: protectedAreasStats,
        political: politicalStats,
        electoral: electoralStats,
        economicZones: economicZonesStats,
        transportation: transportationStats,
        cities: citiesStats,
        provinces: provincesStats,
      };

      return this.stats;
    } catch (error) {
      console.error('Error aggregating stats:', error);
      throw error;
    }
  }

  private countByProperty(data: FeatureCollection, property: string): Record<string, number> {
    const counts: Record<string, number> = {};
    data.features.forEach(feature => {
      const value = feature.properties[property];
      if (value) {
        counts[value] = (counts[value] || 0) + 1;
      }
    });
    return counts;
  }

  async getMiningData() {
    return this.loadGeoJSON('/mines.geojson');
  }

  async getEnergyData() {
    return this.loadGeoJSON('/energy.geojson');
  }

  async getAgricultureData() {
    return this.loadGeoJSON('/agriculture.geojson');
  }

  async getProtectedAreasData() {
    return this.loadGeoJSON('/protected_areas.geojson');
  }

  async getPoliticalData() {
    return this.loadGeoJSON('/political.geojson');
  }

  async getElectoralData() {
    return this.loadGeoJSON('/electoral.geojson');
  }

  async getEconomicZonesData() {
    return this.loadGeoJSON('/economic_zones.geojson');
  }

  async getTransportationData() {
    return this.loadGeoJSON('/transportation.geojson');
  }

  async getCitiesData() {
    return this.loadGeoJSON('/cities.geojson');
  }

  async getProvincesData() {
    return this.loadGeoJSON('/provincial_boundaries.geojson');
  }

  clearCache() {
    this.cache.clear();
    this.stats = null;
  }
}

export const dataService = new DataService();
export type { DataStats };
