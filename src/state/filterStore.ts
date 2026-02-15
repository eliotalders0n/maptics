import { create } from "zustand";
import { persist } from "zustand/middleware";

export const PROVINCES = [
  "Lusaka", "Copperbelt", "Southern", "Eastern", "Northern",
  "Luapula", "Central", "North-Western", "Western", "Muchinga"
] as const;

export type Province = typeof PROVINCES[number];

// Electoral-specific filters
export interface ElectoralFilters {
  votingPatterns: string[];
  minVoters: number | null;
  maxVoters: number | null;
  minTurnout: number | null;
  maxTurnout: number | null;
}

// Economic-specific filters
export interface EconomicFilters {
  minerals: string[];
  zoneTypes: string[];
  energyTypes: string[];
  mineStatus: 'all' | 'operational' | 'closed';
}

// Political-specific filters
export interface PoliticalFilters {
  institutionTypes: string[];
}

export interface FilterState {
  // Global filters
  selectedProvinces: string[];
  searchQuery: string;

  // Domain-specific filters
  electoral: ElectoralFilters;
  economic: EconomicFilters;
  political: PoliticalFilters;
}

interface FilterActions {
  // Province actions
  setSelectedProvinces: (provinces: string[]) => void;
  toggleProvince: (province: string) => void;
  clearProvinces: () => void;

  // Search
  setSearchQuery: (query: string) => void;

  // Electoral filter actions
  setElectoralFilter: <K extends keyof ElectoralFilters>(key: K, value: ElectoralFilters[K]) => void;
  toggleVotingPattern: (pattern: string) => void;
  clearElectoralFilters: () => void;

  // Economic filter actions
  setEconomicFilter: <K extends keyof EconomicFilters>(key: K, value: EconomicFilters[K]) => void;
  toggleMineral: (mineral: string) => void;
  toggleZoneType: (type: string) => void;
  toggleEnergyType: (type: string) => void;
  clearEconomicFilters: () => void;

  // Political filter actions
  setPoliticalFilter: <K extends keyof PoliticalFilters>(key: K, value: PoliticalFilters[K]) => void;
  toggleInstitutionType: (type: string) => void;
  clearPoliticalFilters: () => void;

  // Global actions
  resetAllFilters: () => void;
  hasActiveFilters: () => boolean;
  getActiveFilterCount: () => number;
}

const defaultElectoralFilters: ElectoralFilters = {
  votingPatterns: [],
  minVoters: null,
  maxVoters: null,
  minTurnout: null,
  maxTurnout: null,
};

const defaultEconomicFilters: EconomicFilters = {
  minerals: [],
  zoneTypes: [],
  energyTypes: [],
  mineStatus: 'all',
};

const defaultPoliticalFilters: PoliticalFilters = {
  institutionTypes: [],
};

const defaultState: FilterState = {
  selectedProvinces: [],
  searchQuery: '',
  electoral: defaultElectoralFilters,
  economic: defaultEconomicFilters,
  political: defaultPoliticalFilters,
};

export const useFilterStore = create<FilterState & FilterActions>()(
  persist(
    (set, get) => ({
      ...defaultState,

      // Province actions
      setSelectedProvinces: (provinces) => set({ selectedProvinces: provinces }),

      toggleProvince: (province) => {
        const current = get().selectedProvinces;
        if (current.includes(province)) {
          set({ selectedProvinces: current.filter(p => p !== province) });
        } else {
          set({ selectedProvinces: [...current, province] });
        }
      },

      clearProvinces: () => set({ selectedProvinces: [] }),

      // Search
      setSearchQuery: (query) => set({ searchQuery: query }),

      // Electoral filter actions
      setElectoralFilter: (key, value) => set((state) => ({
        electoral: { ...state.electoral, [key]: value }
      })),

      toggleVotingPattern: (pattern) => {
        const current = get().electoral.votingPatterns;
        const updated = current.includes(pattern)
          ? current.filter(p => p !== pattern)
          : [...current, pattern];
        set((state) => ({
          electoral: { ...state.electoral, votingPatterns: updated }
        }));
      },

      clearElectoralFilters: () => set({ electoral: defaultElectoralFilters }),

      // Economic filter actions
      setEconomicFilter: (key, value) => set((state) => ({
        economic: { ...state.economic, [key]: value }
      })),

      toggleMineral: (mineral) => {
        const current = get().economic.minerals;
        const updated = current.includes(mineral)
          ? current.filter(m => m !== mineral)
          : [...current, mineral];
        set((state) => ({
          economic: { ...state.economic, minerals: updated }
        }));
      },

      toggleZoneType: (type) => {
        const current = get().economic.zoneTypes;
        const updated = current.includes(type)
          ? current.filter(t => t !== type)
          : [...current, type];
        set((state) => ({
          economic: { ...state.economic, zoneTypes: updated }
        }));
      },

      toggleEnergyType: (type) => {
        const current = get().economic.energyTypes;
        const updated = current.includes(type)
          ? current.filter(t => t !== type)
          : [...current, type];
        set((state) => ({
          economic: { ...state.economic, energyTypes: updated }
        }));
      },

      clearEconomicFilters: () => set({ economic: defaultEconomicFilters }),

      // Political filter actions
      setPoliticalFilter: (key, value) => set((state) => ({
        political: { ...state.political, [key]: value }
      })),

      toggleInstitutionType: (type) => {
        const current = get().political.institutionTypes;
        const updated = current.includes(type)
          ? current.filter(t => t !== type)
          : [...current, type];
        set((state) => ({
          political: { ...state.political, institutionTypes: updated }
        }));
      },

      clearPoliticalFilters: () => set({ political: defaultPoliticalFilters }),

      // Global actions
      resetAllFilters: () => set(defaultState),

      hasActiveFilters: () => {
        const state = get();
        return (
          state.selectedProvinces.length > 0 ||
          state.searchQuery !== '' ||
          state.electoral.votingPatterns.length > 0 ||
          state.electoral.minVoters !== null ||
          state.electoral.maxVoters !== null ||
          state.electoral.minTurnout !== null ||
          state.electoral.maxTurnout !== null ||
          state.economic.minerals.length > 0 ||
          state.economic.zoneTypes.length > 0 ||
          state.economic.energyTypes.length > 0 ||
          state.economic.mineStatus !== 'all' ||
          state.political.institutionTypes.length > 0
        );
      },

      getActiveFilterCount: () => {
        const state = get();
        let count = 0;
        if (state.selectedProvinces.length > 0) count++;
        if (state.searchQuery !== '') count++;
        if (state.electoral.votingPatterns.length > 0) count++;
        if (state.electoral.minVoters !== null || state.electoral.maxVoters !== null) count++;
        if (state.electoral.minTurnout !== null || state.electoral.maxTurnout !== null) count++;
        if (state.economic.minerals.length > 0) count++;
        if (state.economic.zoneTypes.length > 0) count++;
        if (state.economic.energyTypes.length > 0) count++;
        if (state.economic.mineStatus !== 'all') count++;
        if (state.political.institutionTypes.length > 0) count++;
        return count;
      },
    }),
    {
      name: 'maptics-filters',
    }
  )
);
