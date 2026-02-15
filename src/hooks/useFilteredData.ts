import { useState, useEffect, useMemo } from 'react';
import { dataService } from '@/services/dataService';
import { useFilterStore } from '@/state/filterStore';

interface Feature {
  type: string;
  geometry: any;
  properties: Record<string, any>;
}

interface FeatureCollection {
  type: string;
  features: Feature[];
}

// Electoral data hook
export function useFilteredElectoralData() {
  const [rawData, setRawData] = useState<FeatureCollection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { selectedProvinces, searchQuery, electoral } = useFilterStore();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await dataService.getElectoralData();
        setRawData(data);
      } catch (err) {
        setError('Failed to load electoral data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredData = useMemo(() => {
    if (!rawData) return null;

    let features = rawData.features;

    // Filter by province
    if (selectedProvinces.length > 0) {
      features = features.filter(f =>
        selectedProvinces.includes(f.properties.province)
      );
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      features = features.filter(f =>
        f.properties.name?.toLowerCase().includes(query) ||
        f.properties.constituency?.toLowerCase().includes(query)
      );
    }

    // Filter by voting pattern
    if (electoral.votingPatterns.length > 0) {
      features = features.filter(f =>
        electoral.votingPatterns.includes(f.properties.voting_pattern)
      );
    }

    // Filter by voter count
    if (electoral.minVoters !== null) {
      features = features.filter(f =>
        (parseInt(f.properties.registered_voters) || 0) >= electoral.minVoters!
      );
    }
    if (electoral.maxVoters !== null) {
      features = features.filter(f =>
        (parseInt(f.properties.registered_voters) || 0) <= electoral.maxVoters!
      );
    }

    // Filter by turnout
    if (electoral.minTurnout !== null) {
      features = features.filter(f =>
        (parseFloat(f.properties.turnout_percent) || 0) >= electoral.minTurnout!
      );
    }
    if (electoral.maxTurnout !== null) {
      features = features.filter(f =>
        (parseFloat(f.properties.turnout_percent) || 0) <= electoral.maxTurnout!
      );
    }

    return { ...rawData, features };
  }, [rawData, selectedProvinces, searchQuery, electoral]);

  const stats = useMemo(() => {
    if (!filteredData) return null;

    const features = filteredData.features;
    const totalVoters = features.reduce((sum, f) => sum + (parseInt(f.properties.registered_voters) || 0), 0);
    const avgTurnout = features.length > 0
      ? features.reduce((sum, f) => sum + (parseFloat(f.properties.turnout_percent) || 0), 0) / features.length
      : 0;

    const byPattern: Record<string, number> = {};
    features.forEach(f => {
      const pattern = f.properties.voting_pattern;
      if (pattern) byPattern[pattern] = (byPattern[pattern] || 0) + 1;
    });

    return {
      totalConstituencies: features.length,
      totalRegisteredVoters: totalVoters,
      averageTurnout: avgTurnout,
      byPattern,
    };
  }, [filteredData]);

  // Get available filter options from raw data
  const filterOptions = useMemo(() => {
    if (!rawData) return { votingPatterns: [], provinces: [] };

    const votingPatterns = new Set<string>();
    const provinces = new Set<string>();

    rawData.features.forEach(f => {
      if (f.properties.voting_pattern) votingPatterns.add(f.properties.voting_pattern);
      if (f.properties.province) provinces.add(f.properties.province);
    });

    return {
      votingPatterns: Array.from(votingPatterns).sort(),
      provinces: Array.from(provinces).sort(),
    };
  }, [rawData]);

  return { data: filteredData, stats, loading, error, filterOptions };
}

// Economic data hook (combines mining, energy, economic zones)
export function useFilteredEconomicData() {
  const [miningData, setMiningData] = useState<FeatureCollection | null>(null);
  const [energyData, setEnergyData] = useState<FeatureCollection | null>(null);
  const [zonesData, setZonesData] = useState<FeatureCollection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { selectedProvinces, searchQuery, economic } = useFilterStore();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [mines, energy, zones] = await Promise.all([
          dataService.getMiningData(),
          dataService.getEnergyData(),
          dataService.getEconomicZonesData(),
        ]);
        setMiningData(mines);
        setEnergyData(energy);
        setZonesData(zones);
      } catch (err) {
        setError('Failed to load economic data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredMining = useMemo(() => {
    if (!miningData) return null;

    let features = miningData.features;

    // Filter by province
    if (selectedProvinces.length > 0) {
      features = features.filter(f => selectedProvinces.includes(f.properties.province));
    }

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      features = features.filter(f =>
        f.properties.name?.toLowerCase().includes(query) ||
        f.properties.mineral?.toLowerCase().includes(query)
      );
    }

    // Filter by mineral
    if (economic.minerals.length > 0) {
      features = features.filter(f => economic.minerals.includes(f.properties.mineral));
    }

    // Filter by status
    if (economic.mineStatus === 'operational') {
      features = features.filter(f => f.properties.status !== 'Closed');
    } else if (economic.mineStatus === 'closed') {
      features = features.filter(f => f.properties.status === 'Closed');
    }

    return { ...miningData, features };
  }, [miningData, selectedProvinces, searchQuery, economic.minerals, economic.mineStatus]);

  const filteredEnergy = useMemo(() => {
    if (!energyData) return null;

    let features = energyData.features;

    if (selectedProvinces.length > 0) {
      features = features.filter(f => selectedProvinces.includes(f.properties.province));
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      features = features.filter(f =>
        f.properties.name?.toLowerCase().includes(query) ||
        f.properties.type?.toLowerCase().includes(query)
      );
    }

    if (economic.energyTypes.length > 0) {
      features = features.filter(f => economic.energyTypes.includes(f.properties.type));
    }

    return { ...energyData, features };
  }, [energyData, selectedProvinces, searchQuery, economic.energyTypes]);

  const filteredZones = useMemo(() => {
    if (!zonesData) return null;

    let features = zonesData.features;

    if (selectedProvinces.length > 0) {
      features = features.filter(f => selectedProvinces.includes(f.properties.province));
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      features = features.filter(f =>
        f.properties.name?.toLowerCase().includes(query) ||
        f.properties.type?.toLowerCase().includes(query)
      );
    }

    if (economic.zoneTypes.length > 0) {
      features = features.filter(f => economic.zoneTypes.includes(f.properties.type));
    }

    return { ...zonesData, features };
  }, [zonesData, selectedProvinces, searchQuery, economic.zoneTypes]);

  const stats = useMemo(() => {
    const miningFeatures = filteredMining?.features || [];
    const energyFeatures = filteredEnergy?.features || [];
    const zoneFeatures = filteredZones?.features || [];

    const byMineral: Record<string, number> = {};
    miningFeatures.forEach(f => {
      const mineral = f.properties.mineral;
      if (mineral) byMineral[mineral] = (byMineral[mineral] || 0) + 1;
    });

    const byEnergyType: Record<string, number> = {};
    energyFeatures.forEach(f => {
      const type = f.properties.type;
      if (type) byEnergyType[type] = (byEnergyType[type] || 0) + 1;
    });

    const byZoneType: Record<string, number> = {};
    zoneFeatures.forEach(f => {
      const type = f.properties.type;
      if (type) byZoneType[type] = (byZoneType[type] || 0) + 1;
    });

    return {
      mining: {
        totalMines: miningFeatures.length,
        operational: miningFeatures.filter(f => f.properties.status !== 'Closed').length,
        byMineral,
      },
      energy: {
        totalFacilities: energyFeatures.length,
        totalCapacity: energyFeatures.reduce((sum, f) => sum + (parseFloat(f.properties.capacity_mw) || 0), 0),
        byType: byEnergyType,
      },
      zones: {
        totalZones: zoneFeatures.length,
        totalArea: zoneFeatures.reduce((sum, f) => sum + (parseFloat(f.properties.size_hectares) || 0), 0),
        byType: byZoneType,
      },
    };
  }, [filteredMining, filteredEnergy, filteredZones]);

  const filterOptions = useMemo(() => {
    const minerals = new Set<string>();
    const energyTypes = new Set<string>();
    const zoneTypes = new Set<string>();

    miningData?.features.forEach(f => {
      if (f.properties.mineral) minerals.add(f.properties.mineral);
    });
    energyData?.features.forEach(f => {
      if (f.properties.type) energyTypes.add(f.properties.type);
    });
    zonesData?.features.forEach(f => {
      if (f.properties.type) zoneTypes.add(f.properties.type);
    });

    return {
      minerals: Array.from(minerals).sort(),
      energyTypes: Array.from(energyTypes).sort(),
      zoneTypes: Array.from(zoneTypes).sort(),
    };
  }, [miningData, energyData, zonesData]);

  return {
    mining: filteredMining,
    energy: filteredEnergy,
    zones: filteredZones,
    stats,
    loading,
    error,
    filterOptions,
  };
}

// Political data hook
export function useFilteredPoliticalData() {
  const [rawData, setRawData] = useState<FeatureCollection | null>(null);
  const [provincesData, setProvincesData] = useState<FeatureCollection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { selectedProvinces, searchQuery, political } = useFilterStore();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [politicalData, provinces] = await Promise.all([
          dataService.getPoliticalData(),
          dataService.getProvincesData(),
        ]);
        setRawData(politicalData);
        setProvincesData(provinces);
      } catch (err) {
        setError('Failed to load political data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredData = useMemo(() => {
    if (!rawData) return null;

    let features = rawData.features;

    if (selectedProvinces.length > 0) {
      features = features.filter(f => selectedProvinces.includes(f.properties.province));
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      features = features.filter(f =>
        f.properties.name?.toLowerCase().includes(query) ||
        f.properties.type?.toLowerCase().includes(query)
      );
    }

    if (political.institutionTypes.length > 0) {
      features = features.filter(f => political.institutionTypes.includes(f.properties.type));
    }

    return { ...rawData, features };
  }, [rawData, selectedProvinces, searchQuery, political.institutionTypes]);

  const filteredProvinces = useMemo(() => {
    if (!provincesData) return null;

    if (selectedProvinces.length === 0) return provincesData;

    const features = provincesData.features.filter(f => {
      const name = f.properties.NAME_1 || f.properties.name;
      return selectedProvinces.includes(name);
    });

    return { ...provincesData, features };
  }, [provincesData, selectedProvinces]);

  const stats = useMemo(() => {
    const features = filteredData?.features || [];
    const provinces = filteredProvinces?.features || [];

    const byType: Record<string, number> = {};
    features.forEach(f => {
      const type = f.properties.type;
      if (type) byType[type] = (byType[type] || 0) + 1;
    });

    return {
      totalInstitutions: features.length,
      provincialCapitals: features.filter(f => f.properties.category === 'Provincial Government').length,
      byType,
      totalProvinces: provinces.length,
      provinceNames: provinces.map(f => f.properties.NAME_1 || f.properties.name).filter(Boolean),
    };
  }, [filteredData, filteredProvinces]);

  const filterOptions = useMemo(() => {
    if (!rawData) return { institutionTypes: [] };

    const institutionTypes = new Set<string>();
    rawData.features.forEach(f => {
      if (f.properties.type) institutionTypes.add(f.properties.type);
    });

    return {
      institutionTypes: Array.from(institutionTypes).sort(),
    };
  }, [rawData]);

  return {
    data: filteredData,
    provinces: filteredProvinces,
    stats,
    loading,
    error,
    filterOptions,
  };
}
