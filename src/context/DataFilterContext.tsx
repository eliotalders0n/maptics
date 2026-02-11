import { createContext, useContext, useState, ReactNode } from 'react';

export interface DataFilters {
  dateRange: {
    start: Date;
    end: Date;
  };
  provinces: string[];
  dataTypes: string[];
  domains: string[];
}

interface DataFilterContextType {
  filters: DataFilters;
  updateFilters: (filters: Partial<DataFilters>) => void;
  resetFilters: () => void;
}

const defaultFilters: DataFilters = {
  dateRange: {
    start: new Date(new Date().getFullYear(), 0, 1), // January 1st of current year
    end: new Date(), // Today
  },
  provinces: [],
  dataTypes: [],
  domains: [],
};

const DataFilterContext = createContext<DataFilterContextType | undefined>(undefined);

export function DataFilterProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<DataFilters>(defaultFilters);

  const updateFilters = (newFilters: Partial<DataFilters>) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
    }));
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
  };

  return (
    <DataFilterContext.Provider value={{ filters, updateFilters, resetFilters }}>
      {children}
    </DataFilterContext.Provider>
  );
}

export function useDataFilters() {
  const context = useContext(DataFilterContext);
  if (context === undefined) {
    throw new Error('useDataFilters must be used within a DataFilterProvider');
  }
  return context;
}
